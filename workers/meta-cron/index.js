// meta-cron : lance chaque jour les workflows GitHub de publication (Instagram n'a pas de
// programmation dans l'API, et les passages programmés de GitHub partent mal ou pas du tout).
// Cloudflare appelle scheduled() toutes les 5 minutes ; on lance un workflow quand l'heure
// de PARIS est dans sa liste "at" (heure d'été / d'hiver gérée ici, rien à changer en mars).
// Secret du Worker : GH_DISPATCH_TOKEN = jeton GitHub « fine-grained », permission
// Actions: Read and write sur les dépôts listés. Il n'est jamais affiché.
const JOBS = [
  // Quizzle : Reel Instagram de 12h10 (l'outil attend 12h10 pour publier).
  { repo: "Aerodynamic911/quizzle-app", workflow: "meta-publish.yml", ref: "main", at: ["11:55"] },
];

const parisHM = (d) =>
  new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit", hour12: false }).format(d);

async function dispatch(job, env) {
  const url = `https://api.github.com/repos/${job.repo}/actions/workflows/${job.workflow}/dispatches`;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const r = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.GH_DISPATCH_TOKEN}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "meta-cron-worker",
      },
      body: JSON.stringify({ ref: job.ref }),
    });
    if (r.status === 204) { console.log(`ok ${job.repo} ${job.workflow}`); return true; }
    console.log(`échec ${job.repo} ${job.workflow} : HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
    if (r.status < 500) return false;
    await new Promise((s) => setTimeout(s, 5000 * attempt));
  }
  return false;
}

export default {
  async scheduled(event, env, ctx) {
    const hm = parisHM(new Date(event.scheduledTime));
    const due = JOBS.filter((j) => j.at.includes(hm));
    if (!env.GH_DISPATCH_TOKEN) { if (due.length) console.log("GH_DISPATCH_TOKEN manquant"); return; }
    for (const j of due) ctx.waitUntil(dispatch(j, env));
  },
  // Page de contrôle : liste ce qui est prévu, jamais le jeton.
  async fetch() {
    return Response.json({ worker: "meta-cron", now_paris: parisHM(new Date()), jobs: JOBS });
  },
};
