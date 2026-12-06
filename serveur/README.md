# Quizzle : serveur (Cloudflare Worker)

API de la version 1.3 : pseudos, amis, groupes, resultats.
Deploiement automatique par Cloudflare (Workers Builds) a chaque envoi sur la branche de production, repertoire racine `/serveur`.

- URL : https://api.occitangames.com
- Test : `GET /v1/sante` doit repondre `{"ok":true,...}`
- Local : `npm install` puis `npx wrangler dev`

## Paquet de contenu (1.5.0)

- `GET /v1/paquet` : enigmes, Vrai ou faux, images, masques, calendrier du mystere du jour, version minimale. Donnees dans `contenu/` (voir `contenu/README.md`), controle : `npx tsx scripts/verifier-contenu.ts` a la racine du depot.
