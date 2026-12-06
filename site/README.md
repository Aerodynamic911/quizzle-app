# Site vitrine Quizzle (occitangames.com)

Site statique : aucune dépendance, rien à installer sur l'hébergement.

- `index.html` (français) et `en/index.html` (anglais)
- pages obligatoires pour les stores : `confidentialite.html` / `en/privacy.html` (politique de confidentialité), `mentions-legales.html` / `en/legal.html`
- `assets/`, `fonts/` (polices hébergées localement, pas de Google Fonts), `img/`, `sitemap.xml`, `robots.txt`

## Mettre en ligne
Envoyer le contenu du dossier (sauf `build.py` et `README.md`, facultatifs) à la racine de l'hébergement du domaine occitangames.com. Rediriger occitangames.fr vers https://occitangames.com (redirection 301, chez le registrar).

## Après publication de l'appli
Dans `build.py`, renseigner `LIEN_APP_STORE` et `LIEN_GOOGLE_PLAY`, puis lancer `python3 build.py` : les boutons « Bientôt » deviennent des liens de téléchargement. Compléter aussi les champs surlignés des pages de mentions légales.

URL de la politique de confidentialité à donner aux stores : https://occitangames.com/confidentialite.html

## Pages « Énigmes » (/enigmes/)
Pages de contenu pour Google : 150 énigmes de l'aventure, rangées par thème, avec les réponses cachées sous un bouton.
Jamais les énigmes des événements, ni les prochains mystères du jour (choix de Julien, 06/12/2026).

1. `npx tsx scripts/export-enigmes-site.ts` (à la racine du dépôt) : choisit les énigmes dont le prochain passage en mystère du jour est le plus loin, et écrit `site/data/enigmes-site.json`.
2. `python3 site/build.py` : génère `site/enigmes/` et le sitemap.

Le mystère du jour finit par passer sur toutes les énigmes (un tour dure environ 350 jours) : relancer l'étape 1 tous les 3 mois environ. Le script affiche dans combien de jours la première énigme publiée deviendra mystère du jour.
`.assetsignore` empêche de servir `build.py`, `README.md` et `data/`.
