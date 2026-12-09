# Publication Facebook + Instagram (Quizzle) par l'API Meta

Sans Metricool. TikTok reste sur Metricool ; YouTube a son propre outil (`.github/publish/`).

- `jobs/*.json` : un fichier par post. Format : en haut de `publish.py`. Workflow : `.github/workflows/meta-publish.yml` (sur `main` et les branches `claude/*`).
- `results/*.json` : écrit par le workflow (id du post, lien, état ou erreur). Une tâche qui a un résultat n'est jamais renvoyée.
- `staging/*.json` : tâches prêtes, PAS envoyées. Déplacer un fichier dans `jobs/` pour l'envoyer.
- Facebook : programmé chez Facebook dès que la tâche est poussée (de 11 min à 29 jours à l'avance). Instagram : pas de programmation dans l'API ; le workflow tente plusieurs passages entre 11:05 et 12:07 (Paris) ; le premier qui démarre attend 12:10 et publie à l'heure exacte. Un nouveau créneau = une nouvelle ligne cron.
- `publish_at` est en UTC (12:10 Paris = 11:10Z en hiver, 10:10Z en été : décaler les crons le 28/03/2027).
- Secret : `META_PUBLISH_TOKEN_OG`, jeton de page Quizzle (appli Meta « Channel Publisher », permanent). Le script vérifie que le jeton est celui de la page reliée à @quizzle.app avant tout envoi.
- Ne jamais mettre la même tâche sur deux branches (elle partirait deux fois).
