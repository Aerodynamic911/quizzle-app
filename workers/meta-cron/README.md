# meta-cron (Worker Cloudflare)

Lance chaque jour le workflow `meta-publish.yml` à 11h55 (heure de Paris), pour que le Reel Instagram Quizzle sorte à 12h10. Les passages programmés de GitHub sont trop irréguliers (09 et 10/12/2026 : aucun n'est parti).

- Code : `index.js` (liste `JOBS` : dépôt, workflow, heures de Paris). Une autre marque = une ligne de plus, et le dépôt ajouté au jeton GitHub.
- Minuteur : toutes les 5 minutes (`wrangler.toml`) ; heure d'été/hiver gérée dans le code.
- Secret du Worker : `GH_DISPATCH_TOKEN`, jeton GitHub fine-grained, « Actions : Read and write » sur les dépôts listés. Rangé par Julien dans Cloudflare (Worker meta-cron → Settings → Variables and Secrets). Jamais dans le dépôt ni dans le chat.
- L'adresse du Worker (`https://meta-cron.<compte>.workers.dev`) montre la liste prévue et l'heure de Paris, jamais le jeton.
- Un créneau peut avoir un champ `date` (AAAA-MM-JJ, heure de Paris) pour ne partir qu'un seul jour. Ex. : 20/12/2026 à 17h10, pour le Reel « Défie un ami » de 18h10.
