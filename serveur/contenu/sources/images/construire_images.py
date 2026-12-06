# Construit serveur/contenu/images.json à partir de defs.py et credits.json (sortie du script de téléchargement).
import json, sys, os
ICI = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(ICI, 'defs.py'), encoding='utf-8').read())
credits = json.load(open(sys.argv[1], encoding='utf-8'))
exclus = set(sys.argv[3].split(',')) if len(sys.argv) > 3 and sys.argv[3] else set()
out = []
for (i, (cf, ce), rf, af, nf, re_, ae, ne) in D:
    if i not in credits or i in exclus: print('absente :', i); continue
    c = credits[i]
    out.append({"id": "img-" + i, "url": "https://images.occitangames.com/img-" + i + ".jpg",
                "fr": {"categorie": cf, "reponse": rf, "alias": af, "anecdote": nf},
                "en": {"categorie": ce, "reponse": re_, "alias": ae, "anecdote": ne},
                "credit": {"auteur": c["auteur"], "licence": c["licence"], "lien": c["lien"]}})
json.dump(out, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'images')
