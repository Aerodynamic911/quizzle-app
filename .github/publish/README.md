# Publication YouTube (Quizzle)

Vidéos longues et Shorts envoyés sur la chaîne Quizzle (UCFF7p57Bg7dU0GJUKPoAmIg) par l'API YouTube Data v3, sans Metricool. TikTok, Instagram et Facebook restent sur Metricool.

- `jobs/*.json` : un fichier par vidéo. Le workflow `youtube-publish.yml` traite chaque tâche qui n'a pas encore de fichier du même nom dans `results/` (toutes les heures à :17, ou « Run workflow »), sur `main` et sur les branches `claude/*`. Format : voir le haut de `upload.py`.
- `results/*.json` : écrit par le workflow (id de la vidéo, lien, heure programmée ou erreur).
- `staging/*.json` : tâches prêtes mais PAS envoyées. Déplacer un fichier dans `jobs/` pour l'envoyer.
- Toute vidéo programmée part en privée avec `publish_at` (UTC : 12h Paris = 11:00Z en hiver, 10:00Z en été).
- Le script refuse d'envoyer si le jeton n'est pas celui de la chaîne Quizzle.
- Secrets GitHub du dépôt : `YT_UPLOAD_CLIENT_ID`, `YT_UPLOAD_CLIENT_SECRET` (appli « Channel Publisher », projet Google Cloud video-publisher), `YT_UPLOAD_REFRESH_TOKEN` (jeton de la chaîne Quizzle).
- À faire à la main dans Studio : vidéo liée des Shorts, écrans de fin, fiches, tests A/B de miniatures.
