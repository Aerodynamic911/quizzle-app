#!/usr/bin/env python3
# Quizzle 1.5.0 : télécharge les 50 nouvelles images mystères depuis Wikimedia Commons (photos libres).
# À lancer sur le PC de Julien, dans ce dossier :   python3 telecharger-images-1-5.py
# Aucune installation nécessaire (Python 3 seul).
# Résultat : images/img-<id>.jpg (1080 px de large) + credits.json (auteur, licence, lien) + rapport.txt.
# Relancer ne retélécharge pas les images déjà là (sauf --force). Option : --seulement=id1,id2
import json, os, re, sys, time, html, urllib.request, urllib.parse, urllib.error

ICI = os.path.dirname(os.path.abspath(__file__))
DOSSIER = os.path.join(ICI, 'images')
CREDITS = os.path.join(ICI, 'credits.json')
RAPPORT = os.path.join(ICI, 'rapport.txt')
UA = 'QuizzleImages/1.5 (https://occitangames.com)'
LARGEUR = 1080

IMAGES = [
    # Monuments et lieux
    { "id": 'atomium', "recherche": 'Atomium Brussels', "mots": 'atomium' },
    { "id": 'tower-bridge', "recherche": 'Tower Bridge London', "mots": 'tower bridge' },
    { "id": 'arc-de-triomphe', "recherche": 'Arc de Triomphe Paris Etoile', "mots": 'arc de triomphe' },
    { "id": 'notre-dame-paris', "recherche": 'Notre-Dame de Paris cathedral facade', "mots": 'notre' },
    { "id": 'cite-interdite', "recherche": 'Hall of Supreme Harmony Forbidden City', "mots": 'supreme harmony|taihe|forbidden' },
    { "id": 'neuschwanstein', "recherche": 'Neuschwanstein Castle', "mots": 'neuschwanstein' },
    { "id": 'saint-basile', "recherche": "Saint Basil's Cathedral Moscow", "mots": 'basil' },
    { "id": 'pont-du-gard', "recherche": 'Pont du Gard', "mots": 'pont du gard|pont_du_gard' },
    { "id": 'chambord', "recherche": 'Château de Chambord', "mots": 'chambord' },
    { "id": 'mont-rushmore', "recherche": 'Mount Rushmore National Memorial', "mots": 'rushmore', "exclure": 'dean franklin|by-sa\\)' },
    { "id": 'burj-khalifa', "recherche": 'Burj Khalifa Dubai', "mots": 'burj', "portrait": True },
    { "id": 'empire-state-building', "recherche": 'Empire State Building', "mots": 'empire state', "portrait": True },
    { "id": 'fontaine-trevi', "recherche": 'Trevi Fountain Rome', "mots": 'trevi' },
    { "id": 'moulin-rouge', "recherche": 'Moulin Rouge Paris', "mots": 'moulin rouge|moulin_rouge' },
    { "id": 'ponte-vecchio', "recherche": 'Ponte Vecchio Florence', "mots": 'vecchio' },
    # Animaux
    { "id": 'toucan', "recherche": 'Toco toucan Ramphastos toco', "mots": 'toucan|ramphastos' },
    { "id": 'ara', "recherche": 'Scarlet macaw Ara macao', "mots": 'macaw|ara' },
    { "id": 'hippopotame', "recherche": 'Hippopotamus amphibius', "mots": 'hippo' },
    { "id": 'gorille', "recherche": 'Mountain gorilla', "mots": 'gorilla' },
    { "id": 'crocodile', "recherche": 'Nile crocodile', "mots": 'crocod' },
    { "id": 'ecureuil-roux', "recherche": 'Red squirrel Sciurus vulgaris', "mots": 'squirrel|sciurus' },
    { "id": 'herisson', "recherche": 'European hedgehog Erinaceus europaeus', "mots": 'hedgehog|erinaceus' },
    { "id": 'renard-roux', "recherche": 'Red fox Vulpes vulpes', "mots": 'fox|vulpes' },
    { "id": 'chameau', "recherche": 'Bactrian camel', "mots": 'camel|camelus' },
    { "id": 'paresseux', "recherche": 'Three-toed sloth Bradypus', "mots": 'sloth|bradypus' },
    { "id": 'axolotl', "recherche": 'Axolotl Ambystoma mexicanum', "mots": 'axolotl|ambystoma' },
    { "id": 'morse', "recherche": 'Walrus Odobenus rosmarus', "mots": 'walrus|odobenus' },
    # Tableaux et sculptures (domaine public)
    { "id": 'la-cene', "titre": ['File:Leonardo da Vinci (1452-1519) - The Last Supper (1495-1498).jpg'], "recherche": 'Leonardo Last Supper Santa Maria delle Grazie', "mots": 'supper|cena' },
    { "id": 'glaneuses', "titre": ['File:Jean-François Millet - Gleaners - Google Art Project 2.jpg'], "recherche": 'Millet The Gleaners', "mots": 'glean|glaneuses' },
    { "id": 'dejeuner-herbe', "recherche": "Manet Le Déjeuner sur l'herbe", "mots": 'manet' },
    { "id": 'creation-adam', "titre": ['File:Michelangelo - Creation of Adam (cropped).jpg', 'File:Michelangelo - Creation of Adam.jpg'], "recherche": 'Michelangelo Creation of Adam Sistine Chapel ceiling', "mots": 'michelangelo.*adam|adam.*michelangelo', "exclure": 'abel|eve|ivory|lyon' },
    { "id": 'american-gothic', "titre": ['File:Grant Wood - American Gothic - Google Art Project.jpg'], "recherche": 'Grant Wood American Gothic', "mots": 'gothic', "portrait": True },
    { "id": 'bal-moulin-galette', "recherche": 'Renoir Bal du moulin de la Galette', "mots": 'galette' },
    { "id": 'impression-soleil-levant', "titre": ['File:Monet - Impression, Sunrise.jpg'], "recherche": 'Monet Impression Sunrise', "mots": 'impression' },
    { "id": 'tour-de-babel', "recherche": 'Pieter Bruegel Tower of Babel Vienna', "mots": 'babel' },
    { "id": 'sacre-napoleon', "recherche": 'Jacques-Louis David Coronation of Napoleon', "mots": 'napol|sacre|coronation' },
    { "id": 'dame-licorne', "recherche": 'The Lady and the Unicorn tapestry A mon seul desir', "mots": 'licorne|unicorn' },
    # Paysages naturels
    { "id": 'aurore-boreale', "recherche": 'Aurora borealis night sky Norway', "mots": 'aurora|polarlicht|nordlys|northern lights', "exclure": 'church|painting|art project|poster|map' },
    { "id": 'uluru', "titre": ['File:Uluru, helicopter view, cropped.jpg', 'File:Uluru (Helicopter view)-crop.jpg'], "recherche": 'Uluru Ayers Rock sunset view', "mots": 'uluru|ayers', "exclure": 'kuniya|walk|detail|cave|waterhole|mutitjulu' },
    { "id": 'chutes-victoria', "recherche": 'Victoria Falls Zambezi', "mots": 'victoria' },
    { "id": 'baie-halong', "recherche": 'Ha Long Bay', "mots": 'long' },
    { "id": 'chutes-iguazu', "recherche": 'Iguazu Falls', "mots": 'iguaz' },
    { "id": 'salar-uyuni', "recherche": 'Salar de Uyuni', "mots": 'uyuni' },
    { "id": 'kilimandjaro', "recherche": 'Kilimanjaro', "mots": 'kiliman' },
    { "id": 'cervin', "recherche": 'Matterhorn Zermatt', "mots": 'matterhorn|cervin' },
    # Objets et inventions
    { "id": 'machine-a-ecrire', "recherche": 'typewriter antique', "mots": 'typewriter' },
    { "id": 'gramophone', "recherche": 'gramophone', "mots": 'gramophon|grammophon', "exclure": 'padmanabhapuram|gonsalves', "portrait": True, "souple": True },
    { "id": 'montgolfiere', "recherche": 'Cappadocia hot air balloons', "mots": 'balloon|montgolfi', "exclure": 'sponge|bob|mickey|disney|character' },
    { "id": 'locomotive-vapeur', "recherche": 'steam locomotive', "mots": 'steam|locomotive' },
    { "id": 'telephone-cadran', "recherche": 'rotary dial telephone', "mots": 'rotary|dial|telephone' },
]

args = sys.argv[1:]
force = '--force' in args
seulement = [x for a in args if a.startswith('--seulement=') for x in a.split('=', 1)[1].split(',') if x]

def appel(url, binaire=False):
    for essai in range(1, 7):
        req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': '*/*' if binaire else 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
                return data if binaire else json.loads(data)
        except urllib.error.HTTPError as e:
            if e.code == 429 or e.code >= 500:
                time.sleep(4 * essai); continue
            raise Exception('HTTP %d pour %s' % (e.code, url))
        except urllib.error.URLError:
            time.sleep(4 * essai); continue
    raise Exception('Trop de tentatives : ' + url)

API = 'https://commons.wikimedia.org/w/api.php'
PROP = 'imageinfo&iiprop=' + urllib.parse.quote('url|size|mime|extmetadata') + '&iiurlwidth=%d' % LARGEUR

def nettoie(h):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]*>', '', str(h or '')))).strip()

def licence_ok(licence):
    l = (licence or '').lower()
    if re.search(r'\b(nc|nd)\b|non-?commercial|no derivs', l): return False
    return bool(re.match(r'^(cc0|cc-zero|public domain|pd|cc by|cc-by|attribution)', l)) or 'public domain' in l

def candidat(page, souple=False):
    info = (page.get('imageinfo') or [None])[0]
    if not info or not re.match(r'^image/(jpeg|png|webp)$', info.get('mime', '')): return None
    meta = info.get('extmetadata') or {}
    licence = nettoie((meta.get('LicenseShortName') or {}).get('value'))
    if not licence_ok(licence): return None
    w, h = info.get('width', 0), info.get('height', 0)
    if (w < 600 or h < 600) if souple else (w < 1000 or h < 700): return None
    if w > 1.8 * h: return None  # pas de panoramas trop étirés
    if re.search(r'commercial', nettoie((meta.get('Artist') or {}).get('value')), re.I): return None
    return {'titre': page['title'], 'url': info.get('thumburl') or info['url'],
            'auteur': nettoie((meta.get('Artist') or {}).get('value')) or 'Auteur inconnu',
            'licence': licence, 'lien': info.get('descriptionurl'), 'paysage': w >= h * 0.9}

def par_recherche(requete, souple=False):
    data = appel(API + '?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=15&gsrsearch=' + urllib.parse.quote(requete) + '&prop=' + PROP)
    pages = sorted((data.get('query') or {}).get('pages', {}).values(), key=lambda p: p.get('index', 0))
    return [c for c in (candidat(p, souple) for p in pages) if c]

def par_titre(titre):
    data = appel(API + '?action=query&format=json&titles=' + urllib.parse.quote(titre) + '&prop=' + PROP)
    return [c for c in (candidat(p, True) for p in (data.get('query') or {}).get('pages', {}).values()) if c]

def choisir(item):
    for t in item.get('titre', []):
        d = par_titre(t)
        if d: return d[0]
    mots = re.compile(item['mots'], re.I) if item.get('mots') else None
    for q in [item['recherche'] + ' incategory:"Featured pictures on Wikimedia Commons"', item['recherche'] + ' incategory:"Quality images"', item['recherche'] + ' filetype:bitmap']:
        exclure = re.compile(item['exclure'], re.I) if item.get('exclure') else None
        bons = [c for c in par_recherche(q, item.get('souple', False)) if (c['paysage'] or item.get('portrait')) and (not mots or mots.search(c['titre'])) and not (exclure and exclure.search(c['titre']))]
        if bons: return bons[0]
        time.sleep(0.8)
    return None

def main():
    os.makedirs(DOSSIER, exist_ok=True)
    credits = json.load(open(CREDITS, encoding='utf-8')) if os.path.exists(CREDITS) else {}
    rapport, ok, rate = [], 0, 0
    for item in IMAGES:
        if seulement and item['id'] not in seulement: continue
        fichier = os.path.join(DOSSIER, 'img-' + item['id'] + '.jpg')
        if not force and os.path.exists(fichier) and item['id'] in credits:
            ok += 1; continue
        print(item['id'] + ' … ', end='', flush=True)
        try:
            c = choisir(item)
            if not c:
                print('AUCUNE photo libre trouvée'); rapport.append(item['id'] + ' : RIEN TROUVÉ'); rate += 1; continue
            octets = appel(c['url'], True)
            open(fichier, 'wb').write(octets)
            credits[item['id']] = {'auteur': c['auteur'], 'licence': c['licence'], 'lien': c['lien']}
            json.dump(credits, open(CREDITS, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
            ko = round(len(octets) / 1024)
            print('ok (%d Ko, %s)' % (ko, c['licence']))
            rapport.append('%s : %s | %s | %s | %d Ko' % (item['id'], c['titre'], c['licence'], c['auteur'], ko))
            ok += 1
        except Exception as e:
            print('ERREUR', e); rapport.append(item['id'] + ' : ERREUR ' + str(e)); rate += 1
        time.sleep(1.5)
    open(RAPPORT, 'w', encoding='utf-8').write('\n'.join(rapport) + '\n')
    print('\nTerminé : %d image(s) prête(s), %d à revoir. Dis-le à Claude : il vérifiera les photos.' % (ok, rate))

main()
