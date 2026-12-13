#!/usr/bin/env python3
"""Quizzle: publish to the Facebook Page and Instagram with the Meta Graph API.

Run by .github/workflows/meta-publish.yml for every job in .github/meta/jobs/*.json
that has no result yet in .github/meta/results/.
Secret (GitHub Actions): META_PUBLISH_TOKEN_<CODE>, app "Channel Publisher". Never print it.
It can be either
  - a long-lived USER token shared by the 5 brands: the script calls /me/accounts,
    takes the entry of the Quizzle Page (PAGE_ID) and uses its Page token for every
    Facebook and Instagram call; or
  - a Page token of the Quizzle Page (no /me/accounts): used as it is.
The workflow passes the candidate names in TOKEN_CANDIDATES; the first one that is
set is used and its NAME (never the value) is written in the result.
A "check" job writes the Page found, the linked Instagram account, the kind of
token, its permissions and its expiry; never the token.

Instagram is NOT published from here any more (since 13/12/2026): the Cloudflare Worker
workers/meta-cron does it through the Graph API. Here an Instagram job only runs as a manual
backup: set IG_JOB to its file name (workflow_dispatch input "ig_job").

Facebook schedules natively (10 min to 29 days ahead): the job is sent as soon as
it is seen. Instagram has no scheduling in the API: the job waits until its time;
the workflow runs a few minutes before each posting slot and publishes on time.

Job file (JSON):
{
  "network": "facebook" | "instagram",
  "type": "reel" | "photo" | "carousel" | "check" | "update",   update (facebook): "fb_video_id" + "caption" (+ "title")
  "media_url": "https://...mp4",           reel (public URL)
  "image_urls": ["https://...jpg", ...],   photo (1) / carousel (2-20 on IG, JPEG on IG)
  "caption": "...",                        text of the post (FB: description of the reel / message)
  "title": "...",                          FB reel only, optional
  "publish_at": "2026-12-10T17:00:00Z",    UTC; omit = now
  "fb_state": "DRAFT",                     FB reel only, optional: DRAFT = not visible (test)
  "cover_url": "https://...jpg",           IG reel only, optional
  "thumb_offset": 1500,                    IG reel only, optional (ms)
  "share_to_feed": true,                   IG reel only, default true
  "first_comment": "..."                   IG only, optional comment posted right after
}
"""
import json, os, sys, time, pathlib, urllib.parse, datetime as dt
import requests

GRAPH = "https://graph.facebook.com/v26.0"
IG_USERNAME = "quizzle.app"
PAGE_ID = "1465234773337619"                       # Facebook Page "Quizzle"
ROOT = pathlib.Path(os.environ.get("PUBLISH_DIR") or pathlib.Path(__file__).resolve().parent)
JOBS, RESULTS = ROOT / "jobs", ROOT / "results"
IG_LEAD = int(os.environ.get("IG_LEAD_MIN", "25"))  # IG jobs due within this many minutes are handled now
FB_MIN, FB_MAX = 11 * 60, 29 * 86400               # FB scheduling window (seconds ahead)
NOW = lambda: dt.datetime.now(dt.timezone.utc)


class GraphError(RuntimeError):
    pass


PAGE_TASKS = []  # what the user may do on the Page (from /me/accounts)
SECRETS = []  # every token value seen (user + page): removed from any text written out


def mask(text):
    text = str(text)
    for v in SECRETS:
        if v:
            text = text.replace(v, "***")
    return text


def call(method, path, token, **params):
    url = path if path.startswith("http") else f"{GRAPH}/{path}"
    for attempt in range(4):
        r = requests.request(method, url, params={**params, "access_token": token} if method == "GET" else {"access_token": token},
                             data=None if method == "GET" else params, timeout=120)
        try:
            body = r.json()
        except ValueError:
            body = {"raw": r.text[:300]}
        if r.status_code < 400:
            return body
        err = body.get("error", {}) if isinstance(body, dict) else {}
        if r.status_code >= 500 or err.get("is_transient"):
            time.sleep(5 * (attempt + 1)); continue
        msg = f"HTTP {r.status_code} {err.get('type', '')} code {err.get('code', '')}/{err.get('error_subcode', '')}: {err.get('message', body)}"
        raise GraphError(mask(msg.replace(token, "***")))
    raise GraphError(f"HTTP {r.status_code} after retries")


def page_token(token):
    """Return (page_token, kind). kind = "user" (Page token taken from /me/accounts) or "page"."""
    try:
        res = call("GET", "me/accounts", token, fields="id,name,access_token,instagram_business_account,tasks", limit=100)
    except GraphError as e:
        # a Page token has no /me/accounts: use it as it is (identity() checks the Page)
        if call("GET", "me", token, fields="id").get("id") == PAGE_ID:
            return token, "page"
        raise GraphError(f"/me/accounts refused and the token is not a Quizzle Page token: {e}")
    while True:
        for acc in res.get("data", []):
            if acc.get("id") == PAGE_ID:
                if not acc.get("access_token"):
                    raise GraphError(f"/me/accounts gives no Page token for {acc.get('name')!r} (missing permission?)")
                SECRETS.append(acc["access_token"])
                PAGE_TASKS.extend(acc.get("tasks") or [])
                return acc["access_token"], "user"
        nxt = (res.get("paging") or {}).get("next")
        if not nxt:
            break
        u = urllib.parse.urlsplit(nxt)
        q = urllib.parse.urlencode([kv for kv in urllib.parse.parse_qsl(u.query) if kv[0] != "access_token"])
        res = call("GET", urllib.parse.urlunsplit(u._replace(query=q)), token)
    raise GraphError(f"the user token does not manage the Quizzle Page ({PAGE_ID}) in /me/accounts")


def token_info(token):
    """Kind, permissions and expiry of a token (debug_token); never the token itself."""
    try:
        d = call("GET", "debug_token", token, input_token=token).get("data", {})
    except GraphError as e:
        return {"error": str(e)[:300]}
    ts = lambda v: "never" if not v else dt.datetime.fromtimestamp(v, dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return {"type": d.get("type"), "app_id": d.get("app_id"), "is_valid": d.get("is_valid"),
            "scopes": d.get("scopes"), "expires_at": ts(d.get("expires_at")),
            "data_access_expires_at": ts(d.get("data_access_expires_at"))}


def identity(token):
    page = call("GET", "me", token, fields="id,name,instagram_business_account{id,username}")
    ig = page.get("instagram_business_account") or {}
    if ig.get("username") != IG_USERNAME:
        raise GraphError(f"token page {page.get('name')!r} is not linked to @{IG_USERNAME} (got {ig.get('username')!r})")
    if page.get("id") != PAGE_ID:
        raise GraphError(f"token page {page.get('name')!r} ({page.get('id')}) is not the Quizzle Page ({PAGE_ID})")
    return page["id"], page["name"], ig["id"]


def when(job):
    t = job.get("publish_at")
    return dt.datetime.fromisoformat(t.replace("Z", "+00:00")) if t else None


# ---------------- Facebook ----------------
def fb_reel(token, page_id, job, at):
    start = call("POST", f"{page_id}/video_reels", token, upload_phase="start")
    vid = start["video_id"]
    r = requests.post(f"https://rupload.facebook.com/video-upload/v26.0/{vid}", timeout=600,
                      headers={"Authorization": f"OAuth {token}", "file_url": job["media_url"]})
    if r.status_code >= 400 or not r.json().get("success"):
        raise GraphError(mask(f"reel upload failed: HTTP {r.status_code} {r.text[:300]}".replace(token, "***")))
    for _ in range(60):  # wait until Facebook has the file
        st = call("GET", vid, token, fields="status").get("status", {})
        up = (st.get("uploading_phase") or {}).get("status")
        if up == "complete":
            break
        if up == "error" or st.get("video_status") == "error":
            raise GraphError(f"reel upload error: {st}")
        time.sleep(5)
    fin = {"upload_phase": "finish", "video_id": vid, "description": job.get("caption", "")}
    if job.get("title"):
        fin["title"] = job["title"]
    if job.get("fb_state") == "DRAFT":
        fin["video_state"] = "DRAFT"
    elif at:
        fin.update(video_state="SCHEDULED", scheduled_publish_time=str(int(at.timestamp())))
    else:
        fin["video_state"] = "PUBLISHED"
    call("POST", f"{page_id}/video_reels", token, **fin)
    return {"fb_video_id": vid, "url": f"https://www.facebook.com/reel/{vid}", "state": fin["video_state"]}


def fb_photos(token, page_id, job, at):
    ids = []
    for u in job["image_urls"]:
        p = {"url": u, "published": "false"}
        if at:
            p["temporary"] = "true"
        ids.append(call("POST", f"{page_id}/photos", token, **p)["id"])
    feed = {"message": job.get("caption", "")}
    for i, x in enumerate(ids):
        feed[f"attached_media[{i}]"] = json.dumps({"media_fbid": x})
    if at:
        feed.update(published="false", scheduled_publish_time=str(int(at.timestamp())))
    post = call("POST", f"{page_id}/feed", token, **feed)
    return {"fb_post_id": post["id"], "url": f"https://www.facebook.com/{post['id']}", "state": "SCHEDULED" if at else "PUBLISHED"}


# ---------------- Instagram ----------------
def ig_wait(token, cid):
    for _ in range(90):
        s = call("GET", cid, token, fields="status_code,status").get("status_code")
        if s == "FINISHED":
            return
        if s in ("ERROR", "EXPIRED"):
            raise GraphError(f"instagram container {s}: {call('GET', cid, token, fields='status').get('status')}")
        time.sleep(10)
    raise GraphError("instagram container not ready after 15 min")


def ig_publish(token, ig_id, job, at):
    t = job["type"]
    if t == "reel":
        p = {"media_type": "REELS", "video_url": job["media_url"], "caption": job.get("caption", ""),
             "share_to_feed": str(job.get("share_to_feed", True)).lower()}
        if job.get("cover_url"):
            p["cover_url"] = job["cover_url"]
        if job.get("thumb_offset") is not None:
            p["thumb_offset"] = str(job["thumb_offset"])
        cid = call("POST", f"{ig_id}/media", token, **p)["id"]
    elif t == "photo":
        cid = call("POST", f"{ig_id}/media", token, image_url=job["image_urls"][0], caption=job.get("caption", ""))["id"]
    elif t == "carousel":
        kids = [call("POST", f"{ig_id}/media", token, image_url=u, is_carousel_item="true")["id"] for u in job["image_urls"]]
        for k in kids:
            ig_wait(token, k)
        cid = call("POST", f"{ig_id}/media", token, media_type="CAROUSEL", children=",".join(kids), caption=job.get("caption", ""))["id"]
    else:
        raise GraphError(f"unknown type {t}")
    ig_wait(token, cid)
    if at:  # Instagram cannot schedule: wait for the exact time
        delay = (at - NOW()).total_seconds()
        if delay > 0:
            print(f"  waiting {int(delay)} s until {at.isoformat()}", flush=True)
            time.sleep(delay)
    mid = call("POST", f"{ig_id}/media_publish", token, creation_id=cid)["id"]
    out = {"ig_media_id": mid, "state": "PUBLISHED",
           "published": NOW().strftime("%Y-%m-%dT%H:%M:%SZ")}
    try:
        out["url"] = call("GET", mid, token, fields="permalink").get("permalink")
    except GraphError as e:
        out["url_error"] = str(e)
    if job.get("first_comment"):
        try:
            out["first_comment_id"] = call("POST", f"{mid}/comments", token, message=job["first_comment"])["id"]
        except GraphError as e:
            out["first_comment_error"] = str(e)
    return out


# ---------------- driver ----------------
def due(job, name=""):
    """True if the job must be handled in this run."""
    # Instagram is published by the Cloudflare Worker (workers/meta-cron), not here.
    # Manual fallback only: IG_JOB=<job file name> (workflow_dispatch input ig_job).
    if job.get("network") == "instagram" and job.get("type") != "check" and os.environ.get("IG_JOB", "") != name:
        return False
    at = when(job)
    if job.get("type") == "check" or at is None:
        return True
    ahead = (at - NOW()).total_seconds()
    if job["network"] == "facebook":
        return ahead <= FB_MAX
    return ahead <= IG_LEAD * 60


def run(job_path, token, ident, kind=None, user_token=None):
    job = json.loads(job_path.read_text())
    res = {"job": job_path.name, "network": job.get("network"), "type": job.get("type"),
           "publish_at": job.get("publish_at"), "started": NOW().strftime("%Y-%m-%dT%H:%M:%SZ")}
    try:
        if isinstance(ident, Exception):
            raise ident
        page_id, page_name, ig_id = ident
        res["page"], res["instagram"] = page_name, "@" + IG_USERNAME
        at = when(job)
        if job["type"] == "check":
            lim = call("GET", f"{ig_id}/content_publishing_limit", token, fields="quota_usage,config")
            res.update(page_id=page_id, ig_user_id=ig_id, ig_quota=lim.get("data"), token_kind=kind)
            if kind == "user":
                res["user_token"] = token_info(user_token)
                perms = call("GET", "me/permissions", user_token).get("data", [])
                res["user_permissions"] = sorted(p["permission"] for p in perms if p.get("status") == "granted")
                res["page_tasks"] = PAGE_TASKS
            res["page_token"] = token_info(token)
        elif job["type"] == "list" and job["network"] == "facebook":
            # diagnostic: reels/posts of the Page and their state
            out = {}
            for edge in ("video_reels", "scheduled_posts", "videos"):
                try:
                    d = call("GET", f"{page_id}/{edge}", token, fields="id,description,created_time,scheduled_publish_time", limit="60")
                    out[edge] = [{"id": x.get("id"), "sched": x.get("scheduled_publish_time"), "created": x.get("created_time"), "d": (x.get("description") or "")[:60]} for x in d.get("data", [])]
                except Exception as e:  # noqa: BLE001
                    out[edge] = str(mask(e))[:200]
            res["listing"] = out
        elif job["type"] == "update" and job["network"] == "facebook":
            # change the text of a reel already sent (scheduled or published)
            params = {"description": job["caption"]}
            if job.get("title"):
                params["title"] = job["title"]
            call("POST", job["fb_video_id"], token, **params)
            res.update(fb_video_id=job["fb_video_id"], updated=True)
        elif job["network"] == "facebook":
            if at and (at - NOW()).total_seconds() < FB_MIN:
                at = None  # too close (or past): publish now
            res.update(fb_reel(token, page_id, job, at) if job["type"] == "reel" else fb_photos(token, page_id, job, at))
        elif job["network"] == "instagram":
            if at and at < NOW():
                res["late_by_s"] = int((NOW() - at).total_seconds())
                at = None
            res.update(ig_publish(token, ig_id, job, at))
        else:
            raise GraphError(f"unknown network {job.get('network')}")
        res["status"] = "ok"
    except Exception as e:  # noqa: BLE001 - a result file must always be written
        res["status"] = "error"
        res["error"] = mask(e)[:1500]
    res["finished"] = NOW().strftime("%Y-%m-%dT%H:%M:%SZ")
    return res


def main():
    RESULTS.mkdir(exist_ok=True)
    todo = []
    for jp in sorted(JOBS.glob("*.json")):
        if (RESULTS / jp.name).exists():
            continue
        job = json.loads(jp.read_text())
        if due(job, jp.name):
            todo.append(((job.get("network") == "instagram" and job.get("type") != "check"), when(job) or NOW(), jp.name, jp))
        else:
            print(f"later: {jp.name} ({job.get('publish_at')})")
    if not todo:
        print("nothing due"); return
    names = os.environ.get("TOKEN_CANDIDATES", "META_PUBLISH_TOKEN_OG").split()
    found = [n for n in names if os.environ.get(n, "").strip()]
    if not found:
        print("ERROR: no Meta token secret set (looked for: " + ", ".join(names) + ")")
        sys.exit(1)
    token_name = found[0]
    user_token = os.environ[token_name].strip()
    SECRETS.append(user_token)
    print(f"token secret: {token_name}")
    token, kind = user_token, None
    try:
        token, kind = page_token(user_token)
        print(f"token kind: {kind}")
        ident = identity(token)
    except Exception as e:  # noqa: BLE001
        ident = GraphError(mask(e))
    failed = False
    for *_, jp in sorted(todo):  # Facebook and checks first, then Instagram by time
        print(f"job {jp.name}", flush=True)
        res = run(jp, token, ident, kind, user_token)
        res["token_secret"] = token_name
        (RESULTS / jp.name).write_text(json.dumps(res, indent=2, ensure_ascii=False) + "\n")
        print(json.dumps({k: v for k, v in res.items() if k != "error"}, ensure_ascii=False), flush=True)
        if res["status"] != "ok":
            print("ERROR: " + mask(res.get("error", "")), flush=True)
            failed = True
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
