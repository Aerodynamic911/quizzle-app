# meta-cron (Worker Cloudflare)

Publie les Reels Instagram de Quizzle **directement** (API Meta Graph v26.0), sans GitHub Actions (retards trop fréquents). Depuis le 13/12/2026.

- Minuteur : toutes les 5 minutes (`wrangler.toml`). Le Worker lit les jobs `*_ig.json` de `.github/meta/jobs/` (branches `claude/meta-jobs` puis `main`, dépôt public, lecture seule) dont la date est hier/aujourd'hui/demain (Paris). Un job qui a déjà un fichier dans `.github/meta/results/` est ignoré.
- 12 min avant `publish_at` : création du conteneur Reel, attente du statut, puis `media_publish` à l'heure exacte. Pas de changement d'heure à gérer : `publish_at` est en UTC.
- Anti-doublon : l'état de chaque job (new → creating → container → publishing → done) est dans un Durable Object `PublishState` (verrou atomique). Un doute (réponse perdue pendant `media_publish`) donne `uncertain` : le job n'est JAMAIS rejoué seul, il faut vérifier Instagram.
- Reprise de la logique de `.github/meta/publish.py` : Page `1465234773337619`, IG @quizzle.app, refus d'un jeton d'une autre Page ou d'un autre compte IG. Seul le type `reel` est géré ; photo/carrousel : workflow de secours.
- Secrets du Worker (Cloudflare → Worker meta-cron → Settings → Variables and Secrets → type « Secret ») :
  - `META_PUBLISH_TOKEN_OG` : même valeur que le secret GitHub du même nom (jeton Meta, app « Channel Publisher »). Obligatoire.
  - `GH_DISPATCH_TOKEN` : jeton GitHub, facultatif maintenant (meilleure limite de lecture de l'API GitHub).
- L'adresse du Worker (`https://meta-cron.<compte>.workers.dev`) montre l'état de chaque job (stage, id Instagram, lien), jamais un secret.
- Secours manuel : GitHub → Actions → « Meta publish (Quizzle) » → Run workflow, champ `ig_job` = nom du fichier job. Sans ce champ le workflow ne publie plus rien sur Instagram. Facebook et YouTube sont inchangés.
- Le Worker n'écrit pas dans le dépôt : le résultat est dans le Durable Object (page de contrôle).
