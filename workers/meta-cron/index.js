// meta-cron : publie les Reels Instagram de Quizzle DIRECTEMENT depuis Cloudflare (API Meta Graph),
// sans passer par GitHub Actions (trop de retards). Cloudflare appelle scheduled() toutes les 5 minutes.
//
// Principe :
//  1. on lit les jobs Instagram (fichiers *_ig.json de .github/meta/jobs/) sur les branches BRANCHES
//     du dépôt (public, lecture seule) ; un job qui a déjà un fichier dans .github/meta/results/ est ignoré ;
//  2. LEAD_MIN minutes avant publish_at : création du conteneur Reel chez Meta, puis attente de son statut ;
//  3. à publish_at : media_publish. Chaque étape est notée dans un Durable Object (PublishState),
//     avec un verrou atomique : aucun doublon, même si deux passages se chevauchent ;
//  4. en cas de doute (réponse perdue pendant media_publish) le job passe en "uncertain" et n'est JAMAIS rejoué seul.
//
// Secrets du Worker (jamais affichés) :
//  - META_PUBLISH_TOKEN_OG : jeton Meta (app « Channel Publisher »), le même que le secret GitHub du même nom :
//    jeton utilisateur longue durée (le Worker en tire le jeton de la Page Quizzle) ou jeton de la Page ;
//  - GH_DISPATCH_TOKEN (facultatif) : jeton GitHub, sert seulement à lire le dépôt avec une meilleure limite.
// Le workflow GitHub meta-publish.yml reste disponible pour Facebook et en secours manuel pour Instagram.

const REPO = "Aerodynamic911/quizzle-app";
const BRANCHES = ["claude/meta-jobs", "main"]; // où chercher les jobs (le premier qui a le fichier gagne)
const JOBS_DIR = ".github/meta/jobs";
const RESULTS_DIR = ".github/meta/results";
const GRAPH = "https://graph.facebook.com/v26.0";
const PAGE_ID = "1465234773337619"; // Page Facebook « Quizzle »
const IG_USERNAME = "quizzle.app";
const LEAD_MS = 12 * 60 * 1000; // création du conteneur 12 min avant l'heure
const MAX_LATE_MS = 6 * 3600 * 1000; // au-delà de 6 h de retard on ne publie plus
const RUN_BUDGET_MS = 13 * 60 * 1000; // durée max d'un passage
const STALE_MS = 10 * 60 * 1000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const parisDate = (d) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(d); // AAAA-MM-JJ
const parisHM = (d) =>
  new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit", hour12: false }).format(d);

// ---------- Durable Object : l'état de chaque job (verrou atomique) ----------
export class PublishState {
  constructor(state) {
    this.s = state.storage;
  }
  async fetch(req) {
    const b = await req.json();
    if (b.op === "get") return Response.json((await this.s.get(b.key)) ?? null);
    if (b.op === "list") return Response.json(Object.fromEntries(await this.s.list()));
    if (b.op === "put") { await this.s.put(b.key, b.value); return Response.json({ ok: true }); }
    if (b.op === "claim") {
      // passe de l'étape actuelle à une nouvelle, seulement si l'étape actuelle est dans b.expect
      const cur = (await this.s.get(b.key)) ?? { stage: "new" };
      if (!b.expect.includes(cur.stage)) return Response.json({ ok: false, cur });
      const value = { ...cur, ...b.value, t: Date.now() };
      await this.s.put(b.key, value);
      return Response.json({ ok: true, cur: value });
    }
    return new Response("op?", { status: 400 });
  }
}
const store = (env) => {
  const stub = env.STATE.get(env.STATE.idFromName("quizzle-instagram"));
  const q = (body) => stub.fetch("https://state/", { method: "POST", body: JSON.stringify(body) }).then((r) => r.json());
  return {
    get: (key) => q({ op: "get", key }),
    list: () => q({ op: "list" }),
    put: (key, value) => q({ op: "put", key, value: { ...value, t: Date.now() } }),
    claim: (key, expect, value) => q({ op: "claim", key, expect, value }),
  };
};

// ---------- GitHub (lecture) ----------
async function gh(path, env, raw) {
  const headers = { Accept: raw ? "application/vnd.github.raw+json" : "application/vnd.github+json", "User-Agent": "meta-cron-worker", "X-GitHub-Api-Version": "2022-11-28" };
  if (env.GH_DISPATCH_TOKEN) headers.Authorization = `Bearer ${env.GH_DISPATCH_TOKEN}`;
  const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, { headers });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`GitHub ${r.status} ${path}`);
  return r.json();
}
const listNames = async (dir, branch, env) => {
  const l = await gh(`${dir}?ref=${encodeURIComponent(branch)}`, env);
  return Array.isArray(l) ? l.map((f) => f.name) : [];
};
// Jobs Instagram dont la date du nom est celle d'hier, d'aujourd'hui ou de demain (heure de Paris).
async function findJobs(env, now) {
  const days = [-1, 0, 1].map((d) => parisDate(new Date(now + d * 86400000)));
  const found = new Map();
  for (const br of BRANCHES) {
    const [jobs, results] = await Promise.all([listNames(JOBS_DIR, br, env), listNames(RESULTS_DIR, br, env)]);
    for (const name of jobs) {
      if (!name.endsWith("_ig.json") || !days.includes(name.slice(0, 10)) || found.has(name)) continue;
      found.set(name, { branch: br, hasResult: results.includes(name) });
    }
  }
  const out = [];
  for (const [name, v] of found) {
    if (v.hasResult) continue; // déjà publié (par le workflow, avant ce Worker)
    const f = await fetch(`https://raw.githubusercontent.com/${REPO}/${v.branch}/${JOBS_DIR}/${name}`, { headers: { "User-Agent": "meta-cron-worker" } });
    if (!f.ok) continue;
    try { out.push({ name, job: await f.json() }); } catch { console.log(`JSON illisible : ${name}`); }
  }
  return out;
}

// ---------- Meta Graph ----------
class GraphError extends Error {}
async function graph(method, path, token, params = {}) {
  const url = path.startsWith("http") ? new URL(path) : new URL(`${GRAPH}/${path}`);
  let init = { method };
  if (method === "GET") {
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    url.searchParams.set("access_token", token);
  } else {
    init.body = new URLSearchParams({ ...params, access_token: token });
  }
  let last;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(url, init);
      const body = await r.json().catch(() => ({}));
      if (r.ok) return body;
      const e = body.error || {};
      last = `HTTP ${r.status} code ${e.code}/${e.error_subcode}: ${e.message || JSON.stringify(body).slice(0, 200)}`;
      if (r.status < 500 && !e.is_transient) break;
    } catch (e) {
      last = `réseau : ${e.message}`;
    }
    await sleep(3000 * attempt);
  }
  throw new GraphError(String(last).split(token).join("***"));
}
// Jeton de la Page Quizzle + id du compte Instagram (refuse toute autre Page / tout autre compte).
async function identity(userToken) {
  let token = userToken;
  let accounts;
  try {
    accounts = await graph("GET", "me/accounts", userToken, { fields: "id,name,access_token", limit: "100" });
  } catch (e) {
    const me = await graph("GET", "me", userToken, { fields: "id" });
    if (me.id !== PAGE_ID) throw new GraphError("jeton refusé : ce n'est ni un jeton utilisateur gérant la Page Quizzle ni son jeton de Page");
    accounts = null;
  }
  while (accounts) {
    const acc = (accounts.data || []).find((a) => a.id === PAGE_ID);
    if (acc) { if (!acc.access_token) throw new GraphError("pas de jeton de Page dans /me/accounts"); token = acc.access_token; break; }
    const next = accounts.paging && accounts.paging.next;
    if (!next) throw new GraphError("le jeton ne gère pas la Page Quizzle");
    const u = new URL(next); u.searchParams.delete("access_token");
    accounts = await graph("GET", u.toString(), userToken);
  }
  const page = await graph("GET", "me", token, { fields: "id,name,instagram_business_account{id,username}" });
  const ig = page.instagram_business_account || {};
  if (page.id !== PAGE_ID) throw new GraphError(`Page ${page.id} ≠ Page Quizzle`);
  if (ig.username !== IG_USERNAME) throw new GraphError(`compte Instagram ${ig.username} ≠ @${IG_USERNAME}`);
  return { token, igId: ig.id };
}

async function createContainer(job, id) {
  if (job.type !== "reel") throw new GraphError(`type ${job.type} non géré par le Worker (seulement reel)`);
  const p = { media_type: "REELS", video_url: job.media_url, caption: job.caption || "", share_to_feed: String(job.share_to_feed !== false) };
  if (job.cover_url) p.cover_url = job.cover_url;
  if (job.thumb_offset != null) p.thumb_offset = String(job.thumb_offset);
  return (await graph("POST", `${id.igId}/media`, id.token, p)).id;
}

// ---------- un job ----------
async function handle(name, job, env, db, deadline) {
  const at = Date.parse(job.publish_at || "");
  if (!at || job.network !== "instagram") return;
  const now = Date.now();
  if (at - now > LEAD_MS) return; // pas encore l'heure de préparer
  const st = (await db.get(name)) || { stage: "new" };
  if (["done", "error", "uncertain", "skipped"].includes(st.stage)) return;
  if (now - at > MAX_LATE_MS && st.stage !== "container") {
    await db.put(name, { stage: "skipped", reason: "trop tard (plus de 6 h de retard)" });
    console.log(`${name} : ignoré, trop tard`);
    return;
  }
  if (!env.META_PUBLISH_TOKEN_OG) { console.log(`${name} : secret META_PUBLISH_TOKEN_OG manquant`); return; }
  const userToken = env.META_PUBLISH_TOKEN_OG.trim();
  let id;
  try {
    id = await identity(userToken);
    // 1) conteneur
    if (st.stage === "new" || (st.stage === "creating" && now - st.t > STALE_MS)) {
      const c = await db.claim(name, st.stage === "new" ? ["new"] : ["creating"], { stage: "creating", attempts: (st.attempts || 0) + 1 });
      if (!c.ok) return; // un autre passage s'en occupe
      const cid = await createContainer(job, id);
      await db.put(name, { stage: "container", cid, attempts: c.cur.attempts, started: new Date().toISOString() });
      console.log(`${name} : conteneur ${cid} créé`);
    } else if (st.stage === "creating") {
      return;
    } else if (st.stage === "publishing") {
      if (now - st.t > STALE_MS) { await db.put(name, { ...st, stage: "uncertain", reason: "publication sans réponse : vérifier Instagram avant tout nouvel essai" }); console.log(`${name} : INCERTAIN`); }
      return;
    }
    // 2) attente du statut puis publication à l'heure
    const cur = await db.get(name);
    if (!cur || cur.stage !== "container") return;
    while (Date.now() < deadline) {
      const s = await graph("GET", cur.cid, id.token, { fields: "status_code,status" });
      if (s.status_code === "ERROR" || s.status_code === "EXPIRED") {
        const retry = (cur.attempts || 1) < 3 && at - Date.now() > 3 * 60 * 1000;
        await db.put(name, retry ? { stage: "new", attempts: cur.attempts || 1, last_error: `${s.status_code} ${s.status}` } : { stage: "error", error: `conteneur ${s.status_code} : ${s.status}` });
        console.log(`${name} : conteneur ${s.status_code} ${s.status}${retry ? " (nouvel essai)" : ""}`);
        return;
      }
      if (s.status_code === "FINISHED") {
        const wait = at - Date.now();
        if (wait > deadline - Date.now()) return; // trop tôt pour ce passage, le suivant s'en charge
        if (wait > 0) { console.log(`${name} : attente de ${Math.round(wait / 1000)} s`); await sleep(wait); }
        const c = await db.claim(name, ["container"], { stage: "publishing" });
        if (!c.ok) return; // un autre passage publie déjà
        let mid;
        try {
          mid = (await graph("POST", `${id.igId}/media_publish`, id.token, { creation_id: cur.cid })).id;
        } catch (e) {
          await db.put(name, { stage: "uncertain", cid: cur.cid, error: String(e.message).slice(0, 300), reason: "media_publish en échec : vérifier Instagram avant tout nouvel essai" });
          console.log(`${name} : media_publish ÉCHEC ${e.message}`);
          return;
        }
        const out = { stage: "done", cid: cur.cid, ig_media_id: mid, published: new Date().toISOString(), late_s: Math.round((Date.now() - at) / 1000) };
        try { out.url = (await graph("GET", mid, id.token, { fields: "permalink" })).permalink; } catch (e) { out.url_error = e.message; }
        if (job.first_comment) {
          try { out.first_comment_id = (await graph("POST", `${mid}/comments`, id.token, { message: job.first_comment })).id; } catch (e) { out.first_comment_error = e.message; }
        }
        await db.put(name, out);
        console.log(`${name} : PUBLIÉ ${mid} (retard ${out.late_s} s)`);
        return;
      }
      await sleep(10000);
    }
  } catch (e) {
    console.log(`${name} : erreur ${e.message}`);
    const cur = await db.get(name);
    // une erreur AVANT la création du conteneur se réessaie au passage suivant
    if (cur && cur.stage === "creating") await db.put(name, { stage: "new", attempts: cur.attempts || 1, last_error: String(e.message).slice(0, 300) });
  }
}

async function run(env) {
  const started = Date.now();
  const db = store(env);
  let jobs;
  try { jobs = await findJobs(env, started); } catch (e) { console.log(`lecture du dépôt : ${e.message}`); return; }
  jobs.sort((a, b) => Date.parse(a.job.publish_at || 0) - Date.parse(b.job.publish_at || 0));
  for (const { name, job } of jobs) await handle(name, job, env, db, started + RUN_BUDGET_MS);
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(run(env));
  },
  // Page de contrôle : état des jobs, jamais de secret. ?run=1 est volontairement absent.
  async fetch(req, env) {
    return Response.json({
      worker: "meta-cron", now_paris: `${parisDate(new Date())} ${parisHM(new Date())}`, branches: BRANCHES,
      secret_meta: Boolean(env.META_PUBLISH_TOKEN_OG), jobs: await store(env).list(),
    });
  },
};
