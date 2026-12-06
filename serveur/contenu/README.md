# Paquet de contenu de Quizzle (version 1.5.0 et suivantes)

L'appli télécharge ce contenu au démarrage (`GET https://api.occitangames.com/v1/paquet`), seulement s'il a changé (ETag),
puis le garde sur le téléphone pour jouer hors ligne. Le contenu livré dans l'appli reste la base et le secours.
Les versions 1.4 et avant ne lisent pas ce paquet.

Pas de BackOffice : Claude modifie ces fichiers, lance le contrôle, puis publie avec le « go » de Julien
(fusion sur `v1.3`, la branche de production du serveur, qui se déploie seule).

## Fichiers

| Fichier | Contenu |
| --- | --- |
| `enigmes.json` | Nouvelles énigmes (aventure, Sprint, et mystère du jour via le calendrier). Un `id` qui existe déjà dans l'appli = **correction** de cette énigme. Forme : `{ id, publics?, fr: { categorie, reponse, alias, indices[6], anecdote }, en: { c, r, a, i[6], n } }` |
| `vrai-faux.json` | Nouvelles affirmations : `{ id: "vf-s-…", vrai, fr: { categorie, texte, explication }, en: { … } }` |
| `images.json` | Nouvelles images mystères : `{ id: "img-…", url (https, .jpg, Cloudflare R2), fr: { categorie, reponse, alias, anecdote }, en: { … }, credit: { auteur, licence, lien } }` |
| `masques.json` | Ids retirés du jeu : `{ enigmes: [], vraiFaux: [], images: [] }`. On masque, on ne supprime jamais. |
| `calendrier.json` | Mystère du jour choisi à la main : `{ "AAAA-MM-JJ": "id" }` ou `{ "AAAA-MM-JJ": { "tous": "id", "ado": "id", … } }`. Les jours absents suivent l'ordre historique, le même dans toutes les versions. |
| `version-min.json` | `{ "rappel": "1.5.0", "blocage": "0.0.0" }` : en dessous de `rappel`, message « nouvelle version » (fermable, une fois par jour) ; en dessous de `blocage`, écran avec un seul bouton vers le store. Champ facultatif `"message": { "fr": "…", "en": "…" }` (300 caractères au plus) pour remplacer le texte de la fenêtre. Marche pour toutes les versions à partir de la 1.5.0. |

## Règles

- Un `id` n'est jamais réutilisé ni changé : progression, collection et défis en dépendent.
- Une nouvelle énigme entre tout de suite dans l'aventure et le Sprint. Dans le mystère du jour, seulement si on la met au calendrier.
- Ne pas mettre au calendrier une énigme déjà publiée sur le site (pages /enigmes/).
- Le mystère du jour des jours au calendrier diffère pour les joueurs restés en 1.4 : préférer peu de jours, bien choisis.
- Images : JPEG d'environ 1080 px, moins de 400 Ko, déposé dans le bucket R2 avant de l'ajouter ici. L'appli ne propose une image qu'une fois téléchargée.

## Avant chaque publication

```
npx tsx scripts/verifier-contenu.ts --plan 30
```

Le contrôle refuse : indices manquants, traduction absente ou recopiée du français, réponse déjà dans le jeu,
réponse écrite dans un indice, id en double, calendrier vers une énigme inconnue, masquée ou d'une autre tranche d'âge.
Il tourne aussi sur chaque pull request (GitHub Actions, « Contrôle du contenu »).
