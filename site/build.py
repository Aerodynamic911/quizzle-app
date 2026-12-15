#!/usr/bin/env python3
"""Génère les pages statiques du site Quizzle (français à la racine, anglais dans /en/).

Usage : python3 build.py
Les liens des boutiques sont à renseigner ci-dessous dès que l'appli est publiée.
"""
import json
import math
from datetime import date
import os
import html as _html
import urllib.parse

# ── À renseigner à la publication ────────────────────────────────────────────
LIEN_APP_STORE = 'https://apps.apple.com/fr/app/quizzle/id6826238020'
LIEN_GOOGLE_PLAY = 'https://play.google.com/store/apps/details?id=com.occitangames.quizzle'    # ex. https://play.google.com/store/apps/details?id=com.occitangames.quizzle
# Suivi des installations venues des réseaux (pages /jouer/<réseau>/) :
# - App Store : lien de campagne ?pt=<code fournisseur>&ct=<campagne>&mt=8, lu dans App Store Connect
#   (Analyses > Acquisition > Campagnes) et dans le rapport « App Downloads Detailed » (champ Campaign).
#   Le code fournisseur (pt) n'est pas secret : il figure dans tous les liens de campagne. Vide = pas de suivi Apple.
# - Google Play : &referrer=utm_source=<réseau>&utm_medium=social&utm_campaign=reseaux,
#   lu dans Play Console (Statistiques > Acquisition, canaux suivis UTM) et dans le rapport store_performance du bucket.
APPLE_PT = '129669221'  # code fournisseur Apple (lu dans App Store Connect le 10/12/2026)
SITE = 'https://occitangames.com'
CONTACT = 'contact@occitangames.com'
# ─────────────────────────────────────────────────────────────────────────────

ICI = os.path.dirname(os.path.abspath(__file__))
PALETTE = ['#F5B942', '#FF8A5B', '#FF6B9D', '#B58CFF', '#6CB4FF', '#3DDC97', '#F5B942']


def assombrir(hexa, f):
    f = max(0, min(1, f))
    return '#' + ''.join('%02x' % round(int(hexa[i:i + 2], 16) * f) for i in (1, 3, 5))


def mot_marque(texte='QUIZZLE'):
    """Logo : lettres sur un arc, épaisseur extrudée, contour sombre, couleurs de l'arc-en-ciel."""
    lettres = list(texte)
    n = len(lettres)
    taille = 112
    emplacement = taille * 0.84
    R = 720
    cx, cy = 320, 112 + R
    corps = []
    defs = []
    for i, l in enumerate(lettres):
        th = (i - (n - 1) / 2) * emplacement / R
        x = cx + R * math.sin(th)
        y = cy - R * math.cos(th)
        deg = math.degrees(th)
        couleur = PALETTE[i % len(PALETTE)]
        # la lettre n'est écrite qu'une fois (dans <defs>) : les 12 calques la réutilisent avec <use>,
        # pour que Google et les lecteurs d'écran lisent « QUIZZLE » et non « QQQQ… UUUU… » (04/12/2026)
        defs.append('<text id="qz-l%d">%s</text>' % (i, l))
        ref = '#qz-l%d' % i
        calques = []
        for dy in range(10, 0, -1):
            calques.append('<use href="%s" y="%d" fill="%s" stroke="%s" stroke-width="7" stroke-linejoin="round"/>' % (ref, dy, assombrir(couleur, 0.62 - dy * 0.012), '#1A0F4A'))
        calques.append('<use href="%s" fill="%s" stroke="#1A0F4A" stroke-width="7" stroke-linejoin="round" paint-order="stroke"/>' % (ref, couleur))
        calques.append('<use href="%s" fill="%s" stroke="none"/>' % (ref, couleur))
        corps.append(
            '<g transform="translate(%.1f %.1f) rotate(%.2f)"><g class="lettre" style="--i:%d" text-anchor="middle" font-family="Lilita One, sans-serif" font-size="%d">%s</g></g>'
            % (x, y, deg, i, taille, ''.join(calques)))
    return ('<svg class="mot-marque" viewBox="-24 0 688 190" role="img" aria-label="Quizzle"><defs>%s</defs>%s</svg>' % (''.join(defs), ''.join(corps)))


def html_attr(lien):
    return _html.escape(lien, quote=True) if lien else lien


def liens_suivis(source):
    """(lien App Store, lien Google Play) marqués avec le réseau d'origine, pour les pages /jouer/."""
    campagne = 'jouer-' + (source or 'general')
    apple = LIEN_APP_STORE
    if apple and APPLE_PT:
        apple += ('&' if '?' in apple else '?') + f'pt={APPLE_PT}&ct={campagne}&mt=8'
    play = LIEN_GOOGLE_PLAY
    if play:
        play += '&referrer=' + urllib.parse.quote(f'utm_source={source or "jouer"}&utm_medium=social&utm_campaign=reseaux', safe='')
    return apple, play


def boutiques(t, apple=None, play=None):
    apple = LIEN_APP_STORE if apple is None else apple
    play = LIEN_GOOGLE_PLAY if play is None else play

    def un(lien, nom, sous):
        if lien:
            return '<a class="boutique" href="%s" rel="noopener"><small>%s</small><strong>%s</strong></a>' % (lien, sous, nom)
        return '<span class="boutique" aria-disabled="true"><small>%s</small><strong>%s</strong></span>' % (t['bientot'], nom)
    return '<div class="boutiques">%s%s</div>' % (
        un(html_attr(apple), 'App Store', t['dispo_ios']),
        un(html_attr(play), 'Google Play', t['dispo_android']))


TEXTES = {
    'fr': dict(
        lang='fr', racine='', autre_lang='en/', autre_nom='EN', autre_label='English version',
        titre='Quizzle : quiz de culture générale gratuit, 6 indices',
        description='Quiz de culture générale gratuit : six indices, une réponse. Un mystère par jour, une aventure sans fin, des événements mensuels, un mode Image, un Sprint et plus de 300 énigmes pour tous les âges. Gratuit sur iPhone et Android.',
        aller='Aller au contenu', nav_jouer='Essayer', nav_modes='Modes de jeu', nav_dl='Télécharger',
        h1='Six indices. Une seule réponse.',
        chapeau='Chaque énigme commence vague et devient de plus en plus précise. Moins vous demandez d’indices, plus votre score monte. Un mystère par jour, une aventure sans fin et plus de 300 énigmes.',
        bientot='Bientôt', dispo_ios='Télécharger sur l’', dispo_android='Disponible sur',
        note_bientot='Quizzle arrive bientôt sur iPhone et Android. Les liens de téléchargement apparaîtront ici dès la publication.',
        note_dispo='Gratuit à télécharger sur iPhone et Android.',
        essai_intro='Une vraie énigme du jeu. Tapez votre réponse, ou demandez un indice.',
        modes_h='Trois façons de jouer… et plus encore',
        modes_p='Quelques minutes suffisent. Revenez chaque jour, ou enchaînez les niveaux. Il y a aussi le mode Image, le Sprint, Vrai ou Faux et les parties entre amis.',
        m1_h='Le mystère du jour', m1_p='Un mystère par jour, le même pour tout le monde. Trouvez-le trois jours de suite pour gagner un joker, puis la série continue de grandir.',
        m1_visuel='Mystère du jour', m1_n='n°',
        m2_h='L’aventure', m2_p='Une carte au trésor, huit décors et des niveaux sans fin. Tous les 30 niveaux, vous gagnez un nouveau titre.', m2_t='Nouveau titre',
        m3_h='Les événements', m3_p='Chaque mois, une aventure à thème en 20 étapes, avec une carte à collectionner à la clé.', m3_t='20 étapes',
        ages_h='Des énigmes pour chaque génération',
        nouv_tag='Nouveau', nouv_ban='Version 1.5 : amis, clans, sauvegarde et événements à thème', nouv_h='Nouveau dans la version 1.5', nouv_p='Jouez entre amis, créez votre clan, sauvegardez votre progression et profitez d’un événement à thème chaque mois.',
        n1_t='Un pseudo, un code ami', n1_p='Créez votre pseudo (facultatif) et partagez votre code ami. Ajoutez vos amis en quelques secondes.',
        n2_t='Le résultat du jour de vos amis', n2_p='Voyez qui a trouvé le mystère du jour, en combien d’essais, et réagissez avec un emoji.',
        n3_t='Défis, revanches et notifications', n3_p='Lancez un défi à un ami. En cas de revanche, vous jouez une autre énigme que celle que vous connaissez déjà. Des notifications vous préviennent d’une demande d’ami ou d’un défi ; vous les désactivez quand vous voulez.',
        n4_t='Les clans', n4_p='Réunissez votre famille, vos amis ou vos collègues dans un clan, partagez un code et comparez vos résultats du jour, de la semaine et du mois.',
        n5_t='Sauvegardez votre progression', n5_p='Liez votre compte Google ou Apple pour retrouver vos pièces, costumes, séries et collection si vous changez de téléphone, même d’Android à iPhone. C’est facultatif.',
        n6_t='Un événement à thème chaque mois', n6_p='De nouveaux événements arrivent sans mise à jour de l’application. Premier rendez-vous : « Noël autour du monde », dès le 1er décembre.',
        ages_p='Plus de 300 énigmes, de la tour Eiffel à Minecraft. Choisissez votre tranche d’âge dans les préférences : vous recevez les énigmes que tout le monde connaît, plus celles qui parlent à votre époque.',
        ages=[
            ('Tous publics', ['Tour Eiffel', 'Panda', 'Imprimerie', 'Cléopâtre']),
            ('Ados, 13 à 17 ans', ['Minecraft', 'Pokémon', 'Naruto', 'Usain Bolt']),
            ('18 à 30 ans', ['ChatGPT', 'Netflix', 'Daft Punk', 'Inception']),
            ('30 à 50 ans', ['Tamagotchi', 'Nokia 3310', 'France 98', 'Minitel']),
            ('50 ans et plus', ['Apollo 11', 'Édith Piaf', '2CV', 'Tintin']),
        ],
        ages_note='Le jeu est conçu pour les 13 ans et plus.',
        amis_h='Défiez vos amis',
        amis_p='Après chaque partie, envoyez un code à un ami : il joue la même énigme que vous et voit s’il fait mieux. Avec un pseudo (facultatif), retrouvez vos amis, comparez vos résultats du jour et lancez-vous des défis.',
        bulle1='🎯 Défi Quizzle ! J’ai trouvé en 3 essais. Saurez-vous faire mieux ?', bulle2='Code du défi :',
        p1_t='Une série à protéger', p1_p='Les victoires d’affilée rapportent des jokers.',
        p2_t='Des jokers', p2_p='Un indice offert, sans compter comme un essai.',
        p3_t='Des glaçons', p3_p='Ils gardent votre série au frais si vous manquez un jour.',
        p4_t='Des cartes à collectionner', p4_p='Elles récompensent votre progression.',
        fin_h='Prêt à deviner ?', fin_defi='<strong>Un mystère trop dur ? Défie un ami.</strong> Dans l’appli, touche « Défier un ami » : ton ami reçoit le même mystère et tu gagnes +1 joker.', fin_p='Quizzle est disponible sur iPhone et sur Android. Aucun compte n’est nécessaire pour jouer : le pseudo et la sauvegarde avec Google ou Apple sont facultatifs.',
        pied_pub='Quizzle est un jeu édité par Occitan Games.', conf='Confidentialité', ment='Mentions légales', contact='Contact',
        url_conf='confidentialite', url_ment='mentions-legales', url_home='',
        indice='Indice',
    ),
    'en': dict(
        lang='en', racine='../', autre_lang='../', autre_nom='FR', autre_label='Version française',
        titre='Quizzle: free trivia quiz, guess the mystery in 6 clues',
        description='Free trivia quiz: six clues, one answer. A daily mystery, an endless adventure, monthly events, a Picture mode, a Sprint and over 300 riddles for every age. Free on iPhone and Android.',
        aller='Skip to content', nav_jouer='Try it', nav_modes='Ways to play', nav_dl='Download',
        h1='Six clues. One answer.',
        chapeau='Every riddle starts vague and gets sharper with each clue. The fewer clues you ask for, the higher your score. A mystery every day, an endless adventure and over 300 riddles.',
        bientot='Coming soon', dispo_ios='Download on the ', dispo_android='Get it on',
        note_bientot='Quizzle is coming soon to iPhone and Android. Download links will appear here as soon as it is published.',
        note_dispo='Free to download on iPhone and Android.',
        essai_intro='A real riddle from the game. Type your answer, or ask for a clue.',
        modes_h='Three ways to play… and more',
        modes_p='A few minutes is all it takes. Come back every day, or chain levels together. There is also Picture mode, Sprint, True or False and games with friends.',
        m1_h='The daily mystery', m1_p='One mystery a day, the same for everyone. Solve it three days in a row to earn a joker, then your streak keeps growing.',
        m1_visuel='Daily mystery', m1_n='No.',
        m2_h='The adventure', m2_p='A treasure map, eight settings and endless levels. Every 30 levels, you earn a new title.', m2_t='New title',
        m3_h='The events', m3_p='Every month, a themed adventure in 20 steps, with a collectible card at the end.', m3_t='20 steps',
        ages_h='Riddles for every generation',
        nouv_tag='New', nouv_ban='Version 1.5: friends, clans, backup and themed events', nouv_h='New in version 1.5', nouv_p='Play with friends, create your clan, back up your progress and enjoy a themed event every month.',
        n1_t='A nickname, a friend code', n1_p='Create your nickname (optional) and share your friend code. Add your friends in a few seconds.',
        n2_t='Your friends’ daily results', n2_p='See who solved the daily mystery, in how many attempts, and react with an emoji.',
        n3_t='Challenges, rematches and notifications', n3_p='Challenge a friend. For a rematch, you get a different riddle from the one you already know. Notifications tell you about a friend request or a challenge; you can turn them off at any time.',
        n4_t='Clans', n4_p='Bring your family, friends or coworkers together in a clan, share a code and compare your results for the day, the week and the month.',
        n5_t='Back up your progress', n5_p='Link your Google or Apple account to get your coins, outfits, streaks and collection back if you change phones, even from Android to iPhone. It is optional.',
        n6_t='A themed event every month', n6_p='New events arrive without an app update. First up: “Christmas Around the World”, starting 1 December.',
        ages_p='Over 300 riddles, from the Eiffel Tower to Minecraft. Pick your age group in the settings: you get the riddles everyone knows, plus the ones that speak to your era.',
        ages=[
            ('All ages', ['Eiffel Tower', 'Panda', 'Printing press', 'Cleopatra']),
            ('Teens, 13 to 17', ['Minecraft', 'Pokémon', 'Naruto', 'Usain Bolt']),
            ('18 to 30', ['ChatGPT', 'Netflix', 'Daft Punk', 'Inception']),
            ('30 to 50', ['Tamagotchi', 'Nokia 3310', 'France 98', 'Minitel']),
            ('50 and over', ['Apollo 11', 'Édith Piaf', '2CV', 'Tintin']),
        ],
        ages_note='The game is designed for ages 13 and over.',
        amis_h='Challenge your friends',
        amis_p='After each game, send a code to a friend: they play the same riddle as you and see if they do better. With a nickname (optional), find your friends, compare your daily results and challenge each other.',
        bulle1='🎯 Quizzle challenge! I found it in 3 attempts. Can you do better?', bulle2='Challenge code:',
        p1_t='A streak to protect', p1_p='Winning in a row earns you jokers.',
        p2_t='Jokers', p2_p='A free clue that does not count as an attempt.',
        p3_t='Ice cubes', p3_p='They keep your streak on ice if you miss a day.',
        p4_t='Collectible cards', p4_p='They reward your progress.',
        fin_h='Ready to guess?', fin_defi='<strong>Stuck on a mystery? Challenge a friend.</strong> In the app, tap “Challenge a friend”: they get the same mystery and you win +1 joker.', fin_p='Quizzle is available on iPhone and Android. No account is needed to play: the nickname and the backup with Google or Apple are optional.',
        pied_pub='Quizzle is a game published by Occitan Games.', conf='Privacy', ment='Legal notice', contact='Contact',
        url_conf='privacy', url_ment='legal', url_home='',
        indice='Clue',
    ),
}


def avis_liens(t):
    """Petite phrase invitant à laisser un avis (sans contrepartie), avec liens directs vers les pages d'avis."""
    if not (LIEN_APP_STORE and LIEN_GOOGLE_PLAY):
        return ''
    avis_apple = LIEN_APP_STORE.split('?')[0] + '?action=write-review'
    if t['lang'] == 'fr':
        return (f'<p class="note" style="margin-top:14px">Vous aimez Quizzle ? Un avis nous aide beaucoup : '
                f'<a href="{avis_apple}" rel="noopener">sur l’App Store</a> · <a href="{LIEN_GOOGLE_PLAY}" rel="noopener">sur Google Play</a>.</p>')
    return (f'<p class="note" style="margin-top:14px">Enjoying Quizzle? A review helps us a lot: '
            f'<a href="{avis_apple}" rel="noopener">on the App Store</a> · <a href="{LIEN_GOOGLE_PLAY}" rel="noopener">on Google Play</a>.</p>')


def ouverture_page(t, titre, description, chemin_autre, canon, noindex=False):
    r = t['racine']
    autre = 'fr' if t['lang'] == 'en' else 'en'
    robots = '<meta name="robots" content="noindex">' if noindex else ''
    apple = '<meta name="apple-itunes-app" content="app-id=6826238020">\n' if canon in ('', 'en/') else ''
    jsonld = ''
    if canon in ('', 'en/'):
        import json as _j
        ld = {"@context": "https://schema.org", "@type": "MobileApplication", "name": "Quizzle",
              "applicationCategory": "GameApplication", "genre": "Trivia", "operatingSystem": "iOS, Android",
              "inLanguage": ["fr", "en"], "description": description, "url": SITE + "/" + canon,
              "image": SITE + "/img/og.png", "downloadUrl": LIEN_APP_STORE,
              "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"},
              "sameAs": [u for u in (LIEN_APP_STORE, LIEN_GOOGLE_PLAY) if u],
              "publisher": {"@type": "Organization", "name": "Occitan Games", "url": SITE,
                            "sameAs": ["https://www.youtube.com/channel/UCFF7p57Bg7dU0GJUKPoAmIg", "https://www.instagram.com/quizzle.app/",
                                       "https://www.tiktok.com/@quizzle.app", "https://www.facebook.com/1465234773337619"]}}
        site_ld = {"@context": "https://schema.org", "@type": "WebSite", "name": "Quizzle",
                   "alternateName": ["Quizzle par Occitan Games", "Quizzle quiz 6 indices"], "url": SITE + "/",
                   "inLanguage": t['lang'], "publisher": {"@type": "Organization", "name": "Occitan Games", "url": SITE}}
        jsonld = ('<script type="application/ld+json">' + _j.dumps(ld, ensure_ascii=False) + '</script>\n'
                  '<script type="application/ld+json">' + _j.dumps(site_ld, ensure_ascii=False) + '</script>\n')
    return f'''<!doctype html>
<html lang="{t['lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titre}</title>
<meta name="description" content="{description}">
<meta name="theme-color" content="#0F1224">
{robots}
<link rel="canonical" href="{SITE}/{canon}">
<link rel="alternate" hreflang="fr" href="{SITE}/{canon if t['lang'] == 'fr' else chemin_autre}">
<link rel="alternate" hreflang="en" href="{SITE}/{canon if t['lang'] == 'en' else chemin_autre}">
<link rel="alternate" hreflang="x-default" href="{SITE}/{canon if t['lang'] == 'fr' else chemin_autre}">
<meta property="og:type" content="website">
<meta property="og:title" content="{titre}">
<meta property="og:description" content="{description}">
<meta property="og:image" content="{SITE}/img/og.png">
<meta property="og:url" content="{SITE}/{canon}">
<meta property="og:site_name" content="Quizzle">
<meta property="og:locale" content="{'en_US' if t['lang'] == 'en' else 'fr_FR'}">
<meta property="og:image:alt" content="Quizzle">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{titre}">
<meta name="twitter:description" content="{description}">
<meta name="twitter:image" content="{SITE}/img/og.png">
{apple}{jsonld}<link rel="icon" type="image/png" href="{r}img/favicon.png">
<link rel="apple-touch-icon" href="{r}img/apple-touch-icon.png">
<link rel="preload" href="{r}fonts/lilita-one-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}assets/style.css">
</head>
<body>
<a class="saut" href="#contenu">{t['aller']}</a>
'''


def entete(t, url_autre, accueil=True):
    r = t['racine']
    nav = ''
    if accueil:
        nav = ('<a class="lien-nav" href="enigmes/">Énigmes</a>' if t['lang'] == 'fr' else '') + f'<a class="lien-nav" href="#essai">{t["nav_jouer"]}</a><a class="lien-nav" href="#modes">{t["nav_modes"]}</a><a class="lien-nav" href="#telecharger">{t["nav_dl"]}</a>'
    return f'''<header class="entete"><div class="conteneur">
<a class="marque" href="./"><img src="{r}img/favicon.png" alt="" width="34" height="34">Quizzle</a>
<nav class="nav" aria-label="Navigation">{nav}<a class="langue" href="{url_autre}" hreflang="{'fr' if t['lang'] == 'en' else 'en'}" lang="{'fr' if t['lang'] == 'en' else 'en'}" aria-label="{t['autre_label']}">{t['autre_nom']}</a></nav>
</div></header>
'''


def pied(t):
    r = t['racine']
    return f'''<footer class="pied"><div class="conteneur">
<p>© 2026 Occitan Games · {t['pied_pub']}</p>
<nav aria-label="{t['conf']}">{('<a href="' + r + 'enigmes/">Énigmes</a>') if t['lang'] == 'fr' else ''}<a href="{t['url_conf']}">{t['conf']}</a><a href="{t['url_ment']}">{t['ment']}</a><a href="mailto:{CONTACT}">{t['contact']}</a></nav>
</div></footer>
</body>
</html>
'''


def page_accueil(t):
    r = t['racine']
    n_sub = 'en/' if t['lang'] == 'en' else ''
    canon = 'en/' if t['lang'] == 'en' else ''
    autre = '' if t['lang'] == 'en' else 'en/'
    html = ouverture_page(t, t['titre'], t['description'], autre, canon)
    html += entete(t, t['autre_lang'])
    liens_dispo = bool(LIEN_APP_STORE or LIEN_GOOGLE_PLAY)
    note = t['note_dispo'] if liens_dispo else t['note_bientot']
    ages = ''.join(
        '<li><h3>%s</h3><p class="sujets">%s</p></li>' % (nom, '<span aria-hidden="true">/</span>'.join(s for s in [' ' + x + ' ' for x in sujets]))
        for nom, sujets in t['ages'])
    html += f'''<main id="contenu">
<a class="bandeau-nouv" href="#nouveautes"><span class="pastille-nouv">{t['nouv_tag']}</span><span>{t['nouv_ban']}</span><span aria-hidden="true">↓</span></a>
<section class="heros"><div class="conteneur">
<div>
{mot_marque()}
<h1>{t['h1']}</h1>
<p class="chapeau">{t['chapeau']}</p>
{boutiques(t)}
<p class="note-bientot">{note}</p>
</div>
<div class="essai" id="essai">
<img class="mascotte-coin" src="{r}img/mascotte.svg" alt="" width="132" height="123">
<p class="essai-intro">{t['essai_intro']}</p>
<div class="enigme" id="enigme">
<p class="enigme-cat"></p>
<ol class="indices" aria-live="polite"></ol>
<div class="pastilles"></div>
<form class="saisie" autocomplete="off"><label class="sr-only" for="reponse">{t['essai_intro']}</label><input id="reponse" name="reponse" type="text" enterkeyhint="send" autocapitalize="words" spellcheck="false"><button class="btn" type="submit"></button></form>
<div class="actions"><button class="btn btn-2" type="button" data-suivant></button></div>
<p class="message" role="status"></p>
<div class="resultat-zone"></div>
</div>
</div>
</div></section>

<section id="modes"><div class="conteneur">
<div class="intro-section"><h2>{t['modes_h']}</h2><p>{t['modes_p']}</p></div>
<div class="modes">
<article class="mode">
<div class="visuel"><div class="ticket"><div class="ticket-corps"><small>{t['m1_visuel']}</small><strong>{t['m1_n']}<span data-numero>1</span></strong><div class="ticket-pips" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div></div></div></div>
<h3>{t['m1_h']}</h3><p>{t['m1_p']}</p>
</article>
<article class="mode">
<div class="visuel">{svg_carte(t['m2_t'])}</div>
<h3>{t['m2_h']}</h3><p>{t['m2_p']}</p>
</article>
<article class="mode">
<div class="visuel">{svg_evenement(t['m3_t'])}</div>
<h3>{t['m3_h']}</h3><p>{t['m3_p']}</p>
</article>
</div>
</div></section>

<section id="nouveautes"><div class="conteneur">
<div class="intro-section"><h2>{t['nouv_h']}</h2><p>{t['nouv_p']}</p></div>
<div class="petits">
<div class="petit"><span class="emoji" aria-hidden="true">👥</span><div><strong>{t['n1_t']}</strong><span>{t['n1_p']}</span></div></div>
<div class="petit"><span class="emoji" aria-hidden="true">📅</span><div><strong>{t['n2_t']}</strong><span>{t['n2_p']}</span></div></div>
<div class="petit"><span class="emoji" aria-hidden="true">⚔️</span><div><strong>{t['n3_t']}</strong><span>{t['n3_p']}</span></div></div>
<div class="petit"><span class="emoji" aria-hidden="true">🛡️</span><div><strong>{t['n4_t']}</strong><span>{t['n4_p']}</span></div></div>
<div class="petit"><span class="emoji" aria-hidden="true">☁️</span><div><strong>{t['n5_t']}</strong><span>{t['n5_p']}</span></div></div>
<div class="petit"><span class="emoji" aria-hidden="true">🎄</span><div><strong>{t['n6_t']}</strong><span>{t['n6_p']}</span></div></div>
</div>
</div></section>

<section class="ages-fond"><div class="conteneur">
<div class="intro-section"><h2>{t['ages_h']}</h2><p>{t['ages_p']}</p></div>
<ul class="ages">{ages}</ul>
<p class="ages-note">{t['ages_note']}</p>
</div></section>

<section><div class="conteneur amis">
<div>
<h2>{t['amis_h']}</h2>
<p class="intro-section" style="color:var(--texte-2);margin-top:14px;font-size:1.1rem">{t['amis_p']}</p>
<div class="petits">
<div class="petit"><span class="emoji" aria-hidden="true">🔥</span><div><strong>{t['p1_t']}</strong><span>{t['p1_p']}</span></div></div>
<div class="petit"><span class="emoji" aria-hidden="true">✨</span><div><strong>{t['p2_t']}</strong><span>{t['p2_p']}</span></div></div>
<div class="petit"><span class="emoji" aria-hidden="true">🧊</span><div><strong>{t['p3_t']}</strong><span>{t['p3_p']}</span></div></div>
<div class="petit"><span class="emoji" aria-hidden="true">🃏</span><div><strong>{t['p4_t']}</strong><span>{t['p4_p']}</span></div></div>
</div>
</div>
<div class="bulle"><p>{t['bulle1']}</p><p>{t['bulle2']}</p><p><span class="code">485-194</span></p></div>
</div></section>

<section class="final" id="telecharger"><div class="conteneur"><div class="final-corps">
<div>
<h2>{t['fin_h']}</h2>
<p>{t['fin_p']}</p>
<p>{t['fin_defi']}</p>
{boutiques(t)}
{avis_liens(t)}
</div>
<img class="final-mascotte" src="{r}img/mascotte.svg" alt="" width="300" height="279" loading="lazy">
</div></div></section>
</main>
<script src="{r}assets/app.js" defer></script>
'''
    html += pied(t)
    return html


def svg_carte(titre):
    """Carte au trésor : un chemin sinueux, des niveaux, un trophée au niveau 30."""
    return f'''<svg viewBox="0 0 320 170" role="img" aria-label="{titre}" width="100%" height="170">
<path d="M18 138 C70 138 70 92 118 92 S170 132 214 108 S262 44 296 40" fill="none" stroke="#3DDC97" stroke-opacity=".55" stroke-width="5" stroke-dasharray="2 11" stroke-linecap="round"/>
<g font-family="Lilita One, sans-serif" font-size="15" text-anchor="middle" fill="#0F1224">
<circle cx="18" cy="138" r="14" fill="#3DDC97"/><text x="18" y="143">1</text>
<circle cx="118" cy="92" r="14" fill="#3DDC97"/><text x="118" y="97">12</text>
<circle cx="214" cy="108" r="14" fill="#3DDC97"/><text x="214" y="113">21</text>
<circle cx="296" cy="40" r="19" fill="#F5B942" stroke="#FFE08A" stroke-width="3"/><text x="296" y="46" font-size="17">30</text>
</g>
<text x="270" y="78" text-anchor="middle" fill="#F5B942" font-family="DM Sans, sans-serif" font-weight="700" font-size="13">{titre}</text>
</svg>'''


def svg_evenement(titre):
    """20 étapes : une grille de pastilles dont les premières sont gagnées."""
    pts = []
    for i in range(20):
        col, lig = i % 5, i // 5
        x, y = 34 + col * 62, 24 + lig * 36
        if i < 12:
            pts.append(f'<circle cx="{x}" cy="{y}" r="13" fill="#B58CFF"/><path d="M{x-5} {y} l4 4 l7 -8" fill="none" stroke="#0F1224" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>')
        elif i == 12:
            pts.append(f'<circle cx="{x}" cy="{y}" r="13" fill="#0F1224" stroke="#F5B942" stroke-width="3"/>')
        else:
            pts.append(f'<circle cx="{x}" cy="{y}" r="13" fill="none" stroke="#323963" stroke-width="3"/>')
    return f'<svg viewBox="0 0 320 170" role="img" aria-label="{titre}" width="100%" height="170">{"".join(pts)}<text x="160" y="166" text-anchor="middle" fill="#B58CFF" font-family="DM Sans, sans-serif" font-weight="700" font-size="13">{titre}</text></svg>'


PRIVACY = {
    'fr': dict(
        titre='Politique de confidentialité — Quizzle', desc='Comment Quizzle traite vos données : sur votre appareil, et sur nos serveurs uniquement si vous créez un profil en ligne.',
        h1='Politique de confidentialité', maj='Dernière mise à jour : 23 novembre 2026',
        corps="""
<p>Quizzle est un jeu mobile édité par Occitan Games. Cette page explique, simplement, ce que l’application fait de vos données.</p>

<h2>En résumé</h2>
<p>Vous pouvez jouer à Quizzle sans compte : dans ce cas, rien n’est envoyé à un serveur et votre progression reste sur votre téléphone. Si vous choisissez un pseudo pour jouer avec des amis, un profil en ligne anonyme est créé et certaines données sont alors enregistrées sur nos serveurs, comme décrit ci-dessous. Vous pouvez aussi, si vous le souhaitez, lier votre compte Google ou Apple pour sauvegarder votre progression et la retrouver sur un nouveau téléphone. Il n’y a ni publicité, ni suivi publicitaire, ni vente de données.</p>

<h2>Ce qui est enregistré sur votre appareil</h2>
<ul>
<li>votre progression (niveaux, étapes d’événements, cartes, jokers, glaçons, pièces) ;</li>
<li>vos statistiques de jeu (parties, victoires, séries) ;</li>
<li>vos préférences (langue, difficulté, tranche d’âge) ;</li>
<li>les événements à thème téléchargés depuis notre serveur, pour pouvoir jouer sans connexion.</li>
</ul>
<p>Ces informations sont stockées dans la mémoire de l’application, sur votre téléphone. Elles disparaissent si vous désinstallez l’application ou effacez ses données.</p>

<h2>Le profil en ligne (facultatif)</h2>
<p>Le profil en ligne est créé uniquement lorsque vous choisissez un pseudo dans l’écran « Mon profil ». Il n’y a ni adresse e-mail, ni numéro de téléphone, ni nom réel : un identifiant aléatoire est généré sur votre téléphone. Le serveur ne conserve de votre code secret qu’une empreinte (hachage). Sont alors enregistrés :</p>
<ul>
<li>votre pseudo, et un code ami à partager si vous le souhaitez ;</li>
<li>votre résultat au mystère du jour (nombre d’essais, réussite, score), visible de vos amis et des membres de vos clans ;</li>
<li>vos demandes d’amis, vos amis, vos clans, vos défis et vos réactions, ainsi que les personnes que vous bloquez ou signalez ;</li>
<li>si vous activez les notifications : un jeton de notification propre à votre téléphone et votre langue.</li>
</ul>
<p>Ces données servent uniquement à faire fonctionner ces fonctionnalités (voir vos amis, les défis, les classements, les notifications) et à modérer les pseudos : les pseudos peuvent être vérifiés par l’éditeur, et un pseudo signalé par plusieurs joueurs est masqué. Elles sont conservées tant que votre profil existe.</p>

<h2>Sauvegarde avec votre compte Google ou Apple (facultatif)</h2>
<p>Dans « Préférences », vous pouvez lier votre compte Google (Android et iPhone) ou Apple (iPhone) pour sauvegarder votre progression et la retrouver si vous changez de téléphone, même d’Android à iPhone. Cette fonction est facultative : sans elle, rien n’est sauvegardé en ligne.</p>
<p>Lorsque vous liez un compte, notre serveur reçoit de Google ou d’Apple un identifiant anonyme propre à Quizzle. Nous ne recevons ni votre adresse e-mail, ni votre nom, ni votre photo. Nous enregistrons cet identifiant, ainsi qu’une copie de votre progression (niveaux, étapes d’événements, collection, pièces, jokers, costumes, statistiques, quêtes et préférences de jeu), mise à jour automatiquement.</p>
<p>Lorsque vous restaurez votre progression sur un nouveau téléphone, ce téléphone devient le seul à pouvoir mettre à jour la sauvegarde ; l’ancien perd cet accès.</p>
<p>Ces données servent uniquement à la sauvegarde et à la restauration. Elles sont conservées tant que votre profil existe et sont effacées par le bouton « Supprimer mes données en ligne ».</p>

<h2>Événements à thème</h2>
<p>L’application télécharge les événements à thème depuis notre serveur à l’ouverture. Cette requête ne contient aucune donnée personnelle ; comme pour toute connexion, l’adresse IP est traitée techniquement par l’hébergeur.</p>

<h2>Notifications</h2>
<p>Les notifications (demande d’ami reçue, demande acceptée, défi reçu) sont facultatives : l’application demande votre autorisation et vous pouvez les couper à tout moment depuis « Mon profil » ou depuis les réglages de votre téléphone. Elles sont acheminées par le service de notifications d’Expo puis par les services de notification d’Apple (iPhone) ou de Google (Android).</p>

<h2>Supprimer vos données en ligne</h2>
<p>Le bouton « Supprimer mes données en ligne » de l’écran « Mon profil » efface immédiatement votre profil et toutes les données associées sur nos serveurs (pseudo, résultats, amis, clans, défis, réactions, jeton de notification, compte lié et sauvegarde). Vous pouvez aussi écrire à <a href="mailto:contact@occitangames.com">contact@occitangames.com</a>.</p>

<h2>Prestataires techniques</h2>
<ul>
<li>Cloudflare (hébergement du serveur et de la base de données, et de ce site) : comme tout hébergeur, il traite techniquement les adresses IP des connexions ;</li>
<li>Expo, Apple et Google, pour l’acheminement des notifications ;</li>
<li>Apple et Google, uniquement si vous choisissez de lier votre compte (connexion).</li>
</ul>
<p>Aucune donnée n’est vendue ni utilisée à des fins publicitaires.</p>

<h2>Ce que nous ne faisons pas</h2>
<ul>
<li>aucune publicité et aucun suivi publicitaire ;</li>
<li>aucun outil de mesure d’audience dans l’application ;</li>
<li>aucune lecture de votre carnet d’adresses, de votre position ou de vos photos.</li>
</ul>

<h2>Partage et notation</h2>
<p>Les boutons de partage ouvrent le menu de partage de votre téléphone : le message n’est envoyé que si vous choisissez une application et un destinataire. L’éventuelle invitation à noter l’application utilise la fenêtre fournie par l’App Store ou Google Play ; l’éditeur ne reçoit pas votre note comme donnée personnelle.</p>

<h2>Publicité et achats</h2>
<p>La version actuelle ne contient ni publicité ni achat avec de l’argent réel. Si cela change, cette politique sera mise à jour avant la mise en ligne de la nouvelle version, et les paiements passeront par l’App Store ou Google Play, qui gèrent eux-mêmes les informations de paiement.</p>

<h2>Âge minimum</h2>
<p>Quizzle s’adresse aux personnes de 13 ans et plus.</p>

<h2>Ce site</h2>
<p>Ce site n’utilise aucun cookie de suivi ni outil de mesure d’audience. Les polices de caractères sont hébergées sur le site lui-même.</p>

<h2>Vos droits</h2>
<p>Vous pouvez accéder à vos données, les corriger ou les supprimer : le pseudo se modifie dans l’application, et la suppression se fait depuis « Mon profil » ou en écrivant à <a href="mailto:contact@occitangames.com">contact@occitangames.com</a>. Vous pouvez aussi saisir la CNIL (<a href="https://www.cnil.fr">cnil.fr</a>).</p>

<h2>Modifications</h2>
<p>Cette politique peut évoluer avec l’application. La date de mise à jour figure en haut de cette page.</p>
"""),
    'en': dict(
        titre='Privacy policy — Quizzle', desc='How Quizzle handles your data: on your device, and on our servers only if you create an online profile.',
        h1='Privacy policy', maj='Last updated: 23 November 2026',
        corps="""
<p>Quizzle is a mobile game published by Occitan Games. This page explains, simply, what the app does with your data.</p>

<h2>In short</h2>
<p>You can play Quizzle without an account: in that case nothing is sent to a server and your progress stays on your phone. If you choose a nickname to play with friends, an anonymous online profile is created and some data is then stored on our servers, as described below. You can also, if you wish, link your Google or Apple account to back up your progress and get it back on a new phone. There are no ads, no advertising tracking and no sale of data.</p>

<h2>What is stored on your device</h2>
<ul>
<li>your progress (levels, event steps, cards, jokers, ice cubes, coins);</li>
<li>your game statistics (games, wins, streaks);</li>
<li>your preferences (language, difficulty, age group);</li>
<li>themed events downloaded from our server, so you can play offline.</li>
</ul>
<p>This information is stored in the app’s storage, on your phone. It disappears if you uninstall the app or clear its data.</p>

<h2>The online profile (optional)</h2>
<p>The online profile is created only when you choose a nickname in the “My profile” screen. There is no e-mail address, phone number or real name: a random identifier is generated on your phone. The server keeps only a hash of your secret code. The following is then stored:</p>
<ul>
<li>your nickname, and a friend code you may share;</li>
<li>your result for the daily mystery (number of tries, success, score), visible to your friends and to the members of your clans;</li>
<li>your friend requests, friends, clans, challenges and reactions, and the players you block or report;</li>
<li>if you turn on notifications: a notification token specific to your phone, and your language.</li>
</ul>
<p>This data is used only to make these features work (seeing your friends, challenges, leaderboards, notifications) and to moderate nicknames: nicknames may be reviewed by the publisher, and a nickname reported by several players is hidden. It is kept as long as your profile exists.</p>

<h2>Backup with your Google or Apple account (optional)</h2>
<p>In “Settings”, you can link your Google account (Android and iPhone) or Apple account (iPhone) to back up your progress and get it back if you change phones, even from Android to iPhone. This is optional: without it, nothing is backed up online.</p>
<p>When you link an account, our server receives from Google or Apple an anonymous identifier specific to Quizzle. We do not receive your e-mail address, your name or your photo. We store this identifier and a copy of your progress (levels, event steps, collection, coins, jokers, outfits, statistics, quests and game settings), updated automatically.</p>
<p>When you restore your progress on a new phone, that phone becomes the only one able to update the backup; the old one loses this access.</p>
<p>This data is used only for backup and restore. It is kept as long as your profile exists and is erased by the “Delete my online data” button.</p>

<h2>Themed events</h2>
<p>The app downloads themed events from our server when it opens. This request contains no personal data; as with any connection, the IP address is technically processed by the host.</p>

<h2>Notifications</h2>
<p>Notifications (friend request received, request accepted, challenge received) are optional: the app asks for your permission and you can turn them off at any time from “My profile” or from your phone’s settings. They are delivered through Expo’s notification service and then through Apple’s (iPhone) or Google’s (Android) notification services.</p>

<h2>Deleting your online data</h2>
<p>The “Delete my online data” button in the “My profile” screen immediately erases your profile and all associated data on our servers (nickname, results, friends, clans, challenges, reactions, notification token, linked account and backup). You can also write to <a href="mailto:contact@occitangames.com">contact@occitangames.com</a>.</p>

<h2>Technical providers</h2>
<ul>
<li>Cloudflare (hosting of the server, the database and this website): like any host, it technically processes connection IP addresses;</li>
<li>Expo, Apple and Google, to deliver notifications;</li>
<li>Apple and Google, only if you choose to link your account (sign-in).</li>
</ul>
<p>No data is sold or used for advertising.</p>

<h2>What we do not do</h2>
<ul>
<li>no ads and no advertising tracking;</li>
<li>no analytics tool in the app;</li>
<li>no reading of your address book, your location or your photos.</li>
</ul>

<h2>Sharing and rating</h2>
<p>The share buttons open your phone’s share menu: a message is sent only if you choose an app and a recipient. The optional prompt to rate the app uses the window provided by the App Store or Google Play; the publisher does not receive your rating as personal data.</p>

<h2>Ads and purchases</h2>
<p>The current version contains no ads and no purchases with real money. If this changes, this policy will be updated before the new version is released, and payments will go through the App Store or Google Play, which handle payment information themselves.</p>

<h2>Minimum age</h2>
<p>Quizzle is intended for people aged 13 and over.</p>

<h2>This website</h2>
<p>This website uses no tracking cookies and no analytics. Fonts are hosted on the site itself.</p>

<h2>Your rights</h2>
<p>You can access, correct or delete your data: the nickname can be changed in the app, and deletion is done from “My profile” or by writing to <a href="mailto:contact@occitangames.com">contact@occitangames.com</a>. You may also contact the French data protection authority, the CNIL (<a href="https://www.cnil.fr/en">cnil.fr</a>).</p>

<h2>Changes</h2>
<p>This policy may change as the app evolves. The update date is shown at the top of this page.</p>
"""),
}

LEGAL = {
    'fr': dict(
        titre='Mentions légales — Quizzle', desc='Mentions légales du site Quizzle / Occitan Games.',
        h1='Mentions légales',
        corps=f'''
<h2>Éditeur du site</h2>
<p>Le jeu Quizzle est édité sous la marque Occitan Games par <strong>Solauw Sound</strong>, entrepreneur individuel.<br>
Entrepreneur individuel : Julien Benichou<br>
SIRET : 452 394 174 00034<br>
Adresse : Limoux (Aude), France<br>
Contact : <a href="mailto:{CONTACT}">{CONTACT}</a></p>
<p>Directeur de la publication : Julien Benichou.</p>

<h2>Hébergeur</h2>
<p>Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis — <a href="https://www.cloudflare.com">cloudflare.com</a></p>

<h2>Propriété intellectuelle</h2>
<p>Le jeu Quizzle, son nom, son logo, sa mascotte et les contenus de ce site sont la propriété d’Occitan Games. Toute reproduction sans autorisation est interdite.</p>

<h2>Données personnelles</h2>
<p>Voir la <a href="confidentialite">politique de confidentialité</a>.</p>
'''),
    'en': dict(
        titre='Legal notice — Quizzle', desc='Legal notice for the Quizzle / Occitan Games website.',
        h1='Legal notice',
        corps=f'''
<h2>Publisher</h2>
<p>The game Quizzle is published under the Occitan Games brand by <strong>Solauw Sound</strong>, sole proprietor (France).<br>
Sole proprietor: Julien Benichou<br>
SIRET: 452 394 174 00034<br>
Address: Limoux (Aude), France<br>
Contact: <a href="mailto:{CONTACT}">{CONTACT}</a></p>
<p>Publication director: Julien Benichou.</p>

<h2>Hosting</h2>
<p>Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, USA — <a href="https://www.cloudflare.com">cloudflare.com</a></p>

<h2>Intellectual property</h2>
<p>The game Quizzle, its name, logo, mascot and the content of this site are the property of Occitan Games. Reproduction without permission is prohibited.</p>

<h2>Personal data</h2>
<p>See the <a href="privacy">privacy policy</a>.</p>
'''),
}


def page_texte(t, contenu, canon, chemin_autre):
    html = ouverture_page(t, contenu['titre'], contenu['desc'], chemin_autre, canon, noindex=False)
    html += entete(t, ('../' + chemin_autre) if t['lang'] == 'en' else chemin_autre, accueil=False)
    maj = f'<p class="maj">{contenu["maj"]}</p>' if 'maj' in contenu else ''
    html += f'<main id="contenu" class="page"><div class="conteneur"><h1>{contenu["h1"]}</h1>{maj}{contenu["corps"]}</div></main>\n'
    html += pied(t)
    return html


def page_404():
    """Page 404 générique (servie par Cloudflare pour toute adresse inconnue) : chemins absolus, car l'adresse demandée peut être à n'importe quelle profondeur."""
    t = dict(TEXTES['fr'], racine='/', url_conf='/confidentialite', url_ment='/mentions-legales')
    html = ouverture_page(t, 'Page introuvable — Quizzle', 'Cette page n’existe pas (ou plus). Retrouvez Quizzle, le quiz de culture générale en six indices.', 'en/', '404', noindex=True)
    html = html.replace('<link rel="canonical" href="%s/404">\n' % SITE, '').replace(
        '<link rel="alternate" hreflang="fr" href="%s/404">\n' % SITE, '').replace(
        '<link rel="alternate" hreflang="en" href="%s/en/">\n' % SITE, '').replace(
        '<link rel="alternate" hreflang="x-default" href="%s/404">\n' % SITE, '')
    html += '''<header class="entete"><div class="conteneur">
<a class="marque" href="/"><img src="/img/favicon.png" alt="" width="34" height="34">Quizzle</a>
<nav class="nav" aria-label="Navigation"><a class="lien-nav" href="/enigmes/">Énigmes</a><a class="langue" href="/en/" hreflang="en" lang="en" aria-label="English version">EN</a></nav>
</div></header>
<main id="contenu" class="page page-404"><div class="conteneur">
<img class="mascotte-404" src="/img/mascotte.svg" alt="" width="180" height="168">
<p class="code-404" aria-hidden="true">404</p>
<h1>Cette page est introuvable</h1>
<p>Même avec six indices, impossible de la trouver : elle n’existe pas, ou plus. Retournez à l’accueil ou lancez une énigme.</p>
<div class="actions-404"><a class="btn" href="/">Retour à l’accueil</a><a class="btn btn-2" href="/enigmes/">Voir les énigmes</a></div>
<p class="en-404" lang="en">Page not found. <a href="/en/">Back to the English home page</a>.</p>
</div></main>
'''
    html += pied(t)
    return html


def page_lien():
    """Lien universel /quizzle : envoie chacun vers son store (iPhone, Android) ; sinon, page avec les deux boutons.
    C'est cette adresse que l'appli met dans ses messages de partage : elle ne change jamais, seule cette page évolue."""
    t = dict(TEXTES['fr'], racine='../', url_conf='../confidentialite', url_ment='../mentions-legales')
    t_en = TEXTES['en']
    titre = 'Quizzle : téléchargez le jeu des mystères, gratuit'
    desc = 'Six indices, une seule réponse. Quizzle est gratuit, sans pub, et créé en famille. Téléchargez-le sur iPhone et Android.'
    html = ouverture_page(t, titre, desc, 'en/', 'quizzle/', noindex=True)  # lien de partage : doublon de l'accueil, hors Google
    html += entete(t, '../en/', accueil=False)
    html += f'''<main id="contenu" class="page lien"><div class="conteneur" style="text-align:center">
{mot_marque()}
<h1><span data-l="fr">Téléchargez Quizzle</span><span data-l="en" hidden>Download Quizzle</span></h1>
<p class="chapeau" style="margin:14px auto 22px"><span data-l="fr">Six indices, une seule réponse. Gratuit, sans pub, créé en famille.</span><span data-l="en" hidden>Six clues, one answer. Free, no ads, made by a family.</span></p>
<div id="telecharger">{boutiques(t)}</div>
<p class="note" style="margin-top:16px"><span data-l="fr">{t['note_dispo'] if (LIEN_APP_STORE or LIEN_GOOGLE_PLAY) else t['note_bientot']}</span><span data-l="en" hidden>{t_en['note_dispo'] if (LIEN_APP_STORE or LIEN_GOOGLE_PLAY) else t_en['note_bientot']}</span></p>
</div></main>
<script>
(function () {{
  var ua = navigator.userAgent || '';
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var langue = ((navigator.language || 'fr') + '').slice(0, 2) === 'fr' ? 'fr' : 'en';
  var nodes = document.querySelectorAll('[data-l]');
  for (var i = 0; i < nodes.length; i++) nodes[i].hidden = nodes[i].getAttribute('data-l') !== langue;
  var apple = {json.dumps(LIEN_APP_STORE)}, play = {json.dumps(LIEN_GOOGLE_PLAY)};
  var cible = ios && apple ? apple : (android && play ? play : '');
  if (cible) location.replace(cible);
}})();
</script>
'''
    html += pied(t)
    return html


def page_jouer(source=''):
    """Pages « /jouer » pour les réseaux sociaux (vouvoiement) : même logique que /quizzle (iPhone -> App Store,
    Android -> Google Play, sinon boutons), mais une adresse par réseau (/jouer/facebook/, etc.) afin de mesurer
    d'où viennent les visiteurs dans le tableau de bord (qui compte les pages vues par chemin)."""
    prof = 2 if source else 1
    racine = '../' * prof
    t = dict(TEXTES['fr'], racine=racine, url_conf=racine + 'confidentialite', url_ment=racine + 'mentions-legales')
    t_en = TEXTES['en']
    chemin = 'jouer/' + (source + '/' if source else '')
    apple, play = liens_suivis(source)
    titre = 'Quizzle : téléchargez le jeu des mystères, gratuit'
    desc = 'Six indices, une seule réponse. Quizzle est gratuit, sans pub, et créé en famille. Téléchargez-le sur iPhone et Android.'
    html = ouverture_page(t, titre, desc, 'en/', chemin, noindex=True)
    html += entete(t, racine + 'en/', accueil=False)
    html += f'''<main id="contenu" class="page lien"><div class="conteneur" style="text-align:center">
{mot_marque()}
<h1><span data-l="fr">Téléchargez Quizzle</span><span data-l="en" hidden>Download Quizzle</span></h1>
<p class="chapeau" style="margin:14px auto 22px"><span data-l="fr">Six indices, une seule réponse. Gratuit, sans pub, créé en famille.</span><span data-l="en" hidden>Six clues, one answer. Free, no ads, made by a family.</span></p>
<div id="telecharger" style="display:flex;justify-content:center">{boutiques(t, apple, play)}</div>
<p class="note" style="margin-top:16px"><span data-l="fr">{t['note_dispo']}</span><span data-l="en" hidden>{t_en['note_dispo']}</span></p>
</div></main>
<script>
(function () {{
  var ua = navigator.userAgent || '';
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var langue = ((navigator.language || 'fr') + '').slice(0, 2) === 'fr' ? 'fr' : 'en';
  var nodes = document.querySelectorAll('[data-l]');
  for (var i = 0; i < nodes.length; i++) nodes[i].hidden = nodes[i].getAttribute('data-l') !== langue;
  var apple = {json.dumps(apple)}, play = {json.dumps(play)};
  var cible = ios && apple ? apple : (android && play ? play : '');
  if (cible) location.replace(cible);
}})();
</script>
'''
    html += pied(t)
    return html



# Pages d'ouverture des liens profonds de l'appli (voir src/game/liens.ts de l'appli, version 1.4.1).
# Android : ouvre l'appli (intent://), ou Google Play si elle n'est pas installée.
# iPhone : bouton « Ouvrir dans Quizzle » (quizzle://) et bouton App Store ; le code reste affiché pour le saisir à la main.
ROUTES_OUVRIR = {
    'evenement': dict(fr="L’événement du mois", en='Event of the month', dfr="Ouvrez l’événement du mois dans Quizzle.", den='Open the event of the month in Quizzle.'),
    'boutique': dict(fr='La boutique Quizzle', en='The Quizzle shop', dfr='Ouvrez la boutique de Quizzle : skins, jokers et promotions.', den='Open the Quizzle shop: skins, jokers and deals.'),
    'jour': dict(fr='Le mystère du jour', en='Today’s mystery', dfr='Six indices, une seule réponse : à vous de jouer !', den='Six clues, one answer: your turn!'),
    'defi': dict(fr='Un ami vous défie !', en='A friend challenges you!', dfr='Même mystère, mêmes indices : ferez-vous mieux ?', den='Same mystery, same clues: can you do better?',
                 cfr='Dans Quizzle, touchez « Entre amis » et entrez le code :', cen='In Quizzle, tap “With friends” and enter the code:'),
    'ami': dict(fr='Un ami vous invite', en='A friend invites you', dfr='Ajoutez votre ami dans Quizzle pour comparer vos résultats et vous défier.', den='Add your friend in Quizzle to compare results and challenge each other.',
                cfr='Dans Quizzle, ouvrez votre profil, onglet Amis, et entrez le code :', cen='In Quizzle, open your profile, Friends tab, and enter the code:'),
    'clan': dict(fr='Rejoignez un clan', en='Join a clan', dfr='Rejoignez le clan de vos amis ou de votre famille dans Quizzle.', den='Join your friends’ or family’s clan in Quizzle.',
                 cfr='Dans Quizzle, ouvrez votre profil, onglet Clans, et entrez le code :', cen='In Quizzle, open your profile, Clans tab, and enter the code:'),
}

SCRIPT_OUVRIR = """<script>
(function () {
  var ua = navigator.userAgent || '';
  var android = /Android/.test(ua);
  var langue = ((navigator.language || 'fr') + '').slice(0, 2) === 'fr' ? 'fr' : 'en';
  var nodes = document.querySelectorAll('[data-l]');
  for (var i = 0; i < nodes.length; i++) nodes[i].hidden = nodes[i].getAttribute('data-l') !== langue;
  var m = /[?&]c=([^&#]*)/.exec(location.search);
  var code = m ? decodeURIComponent(m[1]).toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 16) : '';
  var chemin = ROUTE + (code ? '/' + code : '');
  document.getElementById('ouvrir').href = 'quizzle://' + chemin;
  var bloc = document.getElementById('bloc-code');
  if (bloc && code) { document.getElementById('code').textContent = code; bloc.hidden = false; }
  if (android) {
    location.replace('intent://' + chemin + '#Intent;scheme=quizzle;package=com.occitangames.quizzle;S.browser_fallback_url=' + encodeURIComponent(PLAY) + ';end');
  }
})();
</script>
"""


def page_ouvrir(route):
    r = ROUTES_OUVRIR[route]
    t = dict(TEXTES['fr'], racine='../', url_conf='../confidentialite', url_ment='../mentions-legales')
    html = ouverture_page(t, 'Quizzle : ' + r['fr'], r['dfr'], 'en/', route + '/', noindex=True)
    html += entete(t, '../en/', accueil=False)
    bloc_code = ''
    if 'cfr' in r:
        bloc_code = ('<div id="bloc-code" hidden style="margin-top:22px"><p class="note"><span data-l="fr">%s</span><span data-l="en" hidden>%s</span></p>\n'
                     '<p id="code" style="font-size:30px;font-weight:800;letter-spacing:4px;margin:8px 0 0"></p></div>') % (r['cfr'], r['cen'])
    html += '''<main id="contenu" class="page lien"><div class="conteneur" style="text-align:center">
%s
<h1><span data-l="fr">%s</span><span data-l="en" hidden>%s</span></h1>
<p class="chapeau" style="margin:14px auto 22px"><span data-l="fr">%s</span><span data-l="en" hidden>%s</span></p>
<p><a id="ouvrir" class="boutique" style="display:inline-block" href="quizzle://%s"><strong><span data-l="fr">Ouvrir dans Quizzle</span><span data-l="en" hidden>Open in Quizzle</span></strong></a></p>
<p class="note" style="margin:22px 0 10px"><span data-l="fr">Pas encore Quizzle ? Gratuit, sans pub :</span><span data-l="en" hidden>No Quizzle yet? Free, no ads:</span></p>
<div style="display:flex;justify-content:center">%s</div>
%s
</div></main>
''' % (mot_marque(), r['fr'], r['en'], r['dfr'], r['den'], route, boutiques(t), bloc_code)
    html += SCRIPT_OUVRIR.replace('ROUTE', json.dumps(route)).replace('PLAY', json.dumps(LIEN_GOOGLE_PLAY))
    html += pied(t)
    return html


def ecrire(chemin, contenu):
    complet = os.path.join(ICI, chemin)
    os.makedirs(os.path.dirname(complet), exist_ok=True)
    with open(complet, 'w', encoding='utf-8') as f:
        f.write(contenu)


# ---------------------------------------------------------------------------
# Pages « Énigmes » (SEO) : énigmes de l'aventure, choisies par scripts/export-enigmes-site.ts
# (jamais les événements ni les prochains mystères du jour). Français seulement, pour l'instant.
# ---------------------------------------------------------------------------
THEMES = [
    # (adresse, titre court, H1, intro, catégories de l'appli)
    ('personnages', 'Personnages célèbres', 'Devinettes « Qui suis-je ? » : personnages célèbres',
     'Savants, artistes, sportifs, héros de légende : chaque énigme décrit une personne célèbre en six indices, du plus vague au plus précis. Combien d’indices vous faut-il pour trouver ?',
     ['Personnage', 'Héros']),
    ('animaux', 'Animaux', 'Devinettes sur les animaux',
     'Des animaux de la ferme aux créatures des abysses : devinez l’animal mystère grâce à six indices. Parfait pour jouer en famille, avec les réponses et une anecdote pour chaque animal.',
     ['Animal', 'Animaux']),
    ('pays-et-villes', 'Pays, villes et lieux', 'Devinettes de géographie : pays, villes et lieux',
     'Un pays, une ville, un lieu célèbre se cache derrière six indices. Un quiz de géographie pour voyager sans quitter son canapé.',
     ['Pays', 'Ville', 'Lieu']),
    ('musique', 'Musique', 'Devinettes sur la musique',
     'Chanteurs, groupes, instruments et grands classiques : trouvez la réponse avant le sixième indice.',
     ['Musique', 'Chanson']),
    ('cinema-series-bd', 'Cinéma, séries et BD', 'Devinettes cinéma, séries, manga et BD',
     'Films cultes, sagas, héros de BD et de manga : six indices pour retrouver l’œuvre ou le personnage.',
     ['Cinéma', 'Série', 'Saga', 'Manga', 'BD', 'Œuvre']),
    ('sciences-et-espace', 'Sciences, espace et nature', 'Devinettes de sciences : espace, nature et corps humain',
     'Planètes, découvertes, phénomènes naturels et corps humain : des énigmes de culture scientifique, avec les réponses expliquées.',
     ['Espace', 'Science', 'Sciences', 'Corps humain', 'Découverte', 'Nature']),
    ('inventions-et-technologie', 'Inventions et technologie', 'Devinettes sur les inventions et la technologie',
     'Qui a inventé quoi ? Objets du quotidien, grandes inventions et culture internet en six indices.',
     ['Invention', 'Technologie', 'Internet', 'Objet', 'Transport']),
    ('histoire-et-monuments', 'Histoire et monuments', 'Devinettes d’histoire et de monuments',
     'Grands événements, monuments célèbres et moments qui ont marqué le monde : un quiz d’histoire en six indices.',
     ['Histoire', 'Événement', 'Monument', 'Société', 'Économie', 'Culture', 'Tradition', 'Fête']),
    ('cuisine', 'Cuisine', 'Devinettes sur la cuisine et les plats',
     'Plats du monde, desserts et spécialités régionales : saurez-vous deviner ce qu’il y a dans l’assiette ?',
     ['Cuisine', 'Plat']),
    ('sport-et-jeux', 'Sport et jeux', 'Devinettes sur le sport et les jeux',
     'Sports, champions, jeux de société et jeux vidéo : six indices pour trouver la réponse.',
     ['Sport', 'Jeu', 'Jeu vidéo']),
]
THEMES_PRESENTS = set()


def charger_enigmes_site():
    chemin = os.path.join(ICI, 'data', 'enigmes-site.json')
    if not os.path.exists(chemin):
        return {}
    with open(chemin, encoding='utf-8') as f:
        donnees = json.load(f)
    par_theme = {}
    for th in THEMES:
        liste = [e for e in donnees['enigmes'] if e['categorie'] in th[4]]
        if liste:
            par_theme[th[0]] = sorted(liste, key=lambda e: e['id'][::-1])  # ordre stable qui ne trahit pas les réponses
    return par_theme


def esc(x):
    return x.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def ld_fil(elements):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": nom, "item": SITE + '/' + url} for i, (nom, url) in enumerate(elements)]}


def tete_enigmes(titre, desc, canon, ld):
    r = '../' * canon.count('/')
    t = dict(TEXTES['fr'], racine=r, url_conf=r + 'confidentialite', url_ment=r + 'mentions-legales')
    html = ouverture_page(t, titre, desc, 'en/', canon)
    # pas de version anglaise : on retire les hreflang
    html = '\n'.join(l for l in html.split('\n') if 'hreflang=' not in l)
    html = html.replace('</head>', '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>\n</head>')
    html += ('<header class="entete"><div class="conteneur">\n'
             f'<a class="marque" href="{r}"><img src="{r}img/favicon.png" alt="" width="34" height="34">Quizzle</a>\n'
             f'<nav class="nav" aria-label="Navigation"><a class="lien-nav" href="{r}enigmes/">Énigmes</a>'
             f'<a class="lien-nav" href="{r}#telecharger">Télécharger</a></nav>\n</div></header>\n')
    return html, t


def bloc_appli(t):
    return ('<aside class="appel-appli">\n<h2>Un nouveau mystère chaque jour</h2>\n'
            '<p>Ces énigmes viennent de <strong>Quizzle</strong>, le quiz de culture générale en six indices. '
            'Dans l’appli : un mystère du jour, une aventure de plus de 300 énigmes, des défis entre amis '
            'et des événements à thème. Gratuit, sans pub.</p>\n'
            '<p><strong>Tu as trouvé ? Défie un ami dans Quizzle :</strong> même énigme, mêmes indices, et +1 joker pour toi.</p>\n' + boutiques(t) + '\n</aside>\n')


def carte_enigme(e, n):
    indices = ''.join(f'<li>{esc(i)}</li>' for i in e['indices'])
    return (f'<article class="enigme-carte" id="{e["id"]}">\n'
            f'<h2><span class="num">Énigme {n}</span> {esc(e["categorie"])} : qui suis-je ?</h2>\n'
            f'<ol class="liste-indices">{indices}</ol>\n'
            f'<details><summary>Voir la réponse</summary>\n<p class="la-reponse">{esc(e["reponse"])}</p>\n'
            f'<p><strong>Le saviez-vous ?</strong> {esc(e["anecdote"])}</p>\n</details>\n</article>\n')


def page_theme(theme, liste):
    adr, court, h1, intro, _ = theme
    n = len(liste)
    titre = f'Devinettes {court[0].lower() + court[1:]} : {n} énigmes avec réponses'
    base = f'{n} devinettes en six indices, avec réponses et anecdotes. '
    # phrases complètes seulement (plus de coupure au milieu d'une phrase dans Google)
    desc = base.strip()
    for phrase in [p.strip() + '.' for p in intro.replace('?', '?.').split('.') if p.strip()]:
        phrase = phrase.replace('?.', '?')
        if len(base) + len(phrase) <= 160:
            desc = base + phrase
            break
    canon = f'enigmes/{adr}/'
    ld = ld_fil([('Quizzle', ''), ('Énigmes', 'enigmes/'), (court, canon)])
    html, t = tete_enigmes(esc(titre), esc(desc), canon, ld)
    autres = ''.join(f'<li><a href="../{th[0]}/">{th[1]}</a></li>' for th in THEMES if th[0] != adr and th[0] in THEMES_PRESENTS)
    html += ('<main id="contenu" class="page enigmes"><div class="conteneur">\n'
             f'<nav class="fil" aria-label="Fil d’Ariane"><a href="../../">Accueil</a> › <a href="../">Énigmes</a> › {court}</nav>\n'
             f'<h1>{h1}</h1>\n<p class="chapeau-page">{intro}</p>\n'
             '<p class="regle">Le principe : lisez les indices un par un et essayez de trouver la réponse le plus tôt possible. '
             'La réponse est cachée sous chaque énigme.</p>\n'
             + ''.join(carte_enigme(e, i + 1) for i, e in enumerate(liste))
             + bloc_appli(t)
             + f'<h2>Autres thèmes</h2>\n<ul class="themes-liens">{autres}</ul>\n</div></main>\n')
    html += pied(t)
    return html


GUIDES = [
    # (adresse, titre court, titre de page, description, H1)
    ('regles-qui-suis-je', 'Règles du « Qui suis-je ? »',
     'Qui suis-je ? Règles du jeu et variantes pour jouer à plusieurs',
     'Comment jouer à « Qui suis-je ? » avec des indices : règles, décompte des points, variantes pour la famille, les amis ou la classe.',
     'Jouer à « Qui suis-je ? » : règles et variantes'),
    ('devinettes-pour-enfants', 'Devinettes pour enfants',
     'Devinettes pour enfants : bien choisir et bien animer',
     'Conseils pour proposer des devinettes aux enfants : quels thèmes, combien d’indices, comment aider sans donner la réponse. Exemples avec réponses.',
     'Devinettes pour enfants : bien choisir et bien animer'),
    ('jeux-culture-generale-en-famille', 'Jeux de culture générale en famille',
     'Jeux de culture générale en famille : 5 idées faciles à organiser',
     'Cinq façons de jouer à un jeu de culture générale en famille, de 8 à 99 ans : équipes, tours de parole, énigmes à indices. Sans matériel.',
     'Jeux de culture générale en famille : 5 idées'),
    ('quiz-de-noel', 'Quiz de Noël',
     'Quiz de Noël : jouer aux énigmes en famille pendant les fêtes',
     'Idées pour animer un quiz de Noël en famille : énigmes à indices, équipes, lots symboliques, thèmes de fête et de table. Exemples avec réponses.',
     'Quiz de Noël : jouer aux énigmes en famille pendant les fêtes'),
]

EXEMPLES_HUB = ['baleine-bleue', 'raclette', 'ampoule']


def trouver_enigme(par_theme, ident):
    for liste in par_theme.values():
        for e in liste:
            if e['id'] == ident:
                return e
    return None


def liste_guides(prefixe=''):
    return ''.join(f'<li><a href="{prefixe}{g[0]}/">{g[1]}</a></li>' for g in GUIDES)


def page_hub(par_theme):
    total = sum(len(v) for v in par_theme.values())
    titre = f'Devinettes avec réponses : {total} énigmes « Qui suis-je ? »'
    desc = (f'{total} devinettes avec réponses : énigmes « Qui suis-je ? » en six indices, du plus vague au plus précis. '
            'Animaux, cinéma, géographie, histoire… Jouez gratuitement.')
    ld = ld_fil([('Quizzle', ''), ('Énigmes', 'enigmes/')])
    html, t = tete_enigmes(esc(titre), esc(desc), 'enigmes/', ld)
    cartes = ''
    for th in THEMES:
        if th[0] not in par_theme:
            continue
        ex = esc(max(par_theme[th[0]], key=lambda e: len(e['indices'][0]))['indices'][0]).rstrip('.')
        cartes += (f'<li><a class="theme-carte" href="{th[0]}/"><strong>{th[1]}</strong>'
                   f'<span>{len(par_theme[th[0]])} énigmes</span><em>« {ex}… »</em></a></li>\n')
    exemples = ''.join(carte_enigme(e, i + 1) for i, e in enumerate(
        [x for x in (trouver_enigme(par_theme, i) for i in EXEMPLES_HUB) if x]))
    html += ('<main id="contenu" class="page enigmes"><div class="conteneur">\n'
             '<nav class="fil" aria-label="Fil d’Ariane"><a href="../">Accueil</a> › Énigmes</nav>\n'
             '<h1>Devinettes avec réponses : énigmes « Qui suis-je ? »</h1>\n'
             f'<p class="chapeau-page">{total} énigmes avec leurs réponses, à jouer seul, en famille ou entre amis. Chaque énigme se joue en six indices, '
             'du plus vague au plus précis : moins il vous en faut, plus vous êtes fort. Choisissez un thème.</p>\n'
             f'<ul class="themes">{cartes}</ul>\n'
             '<h2>Trois énigmes pour essayer</h2>\n<p class="regle">Lisez les indices un par un, puis ouvrez la réponse.</p>\n'
             + exemples +
             '<h2>Comment jouer ?</h2>\n'
             '<p>Lisez le premier indice et proposez une réponse. Pas trouvé ? Passez à l’indice suivant. Au sixième, '
             'la réponse devient presque évidente. Sous chaque énigme, un bouton « Voir la réponse » donne la solution et une anecdote.</p>\n'
             '<p>À plusieurs, chacun annonce sa réponse à voix haute : le premier qui trouve marque autant de points '
             'qu’il restait d’indices.</p>\n'
             '<h2>Questions fréquentes</h2>\n'
             '<h3>Où trouver des devinettes avec réponses ?</h3>\n'
             '<p>Sur cette page : chaque thème rassemble ses énigmes, et la réponse se trouve sous chacune, avec une anecdote. '
             'Dans l’appli Quizzle, un nouveau mystère vous attend chaque jour.</p>\n'
             '<h3>À quel âge peut-on jouer ?</h3>\n'
             '<p>Les énigmes vont des plus simples aux plus pointues. Pour les enfants, lisez notre '
             '<a href="devinettes-pour-enfants/">guide des devinettes pour enfants</a>.</p>\n'
             '<h3>Comment jouer à plusieurs ?</h3>\n'
             '<p>Les <a href="regles-qui-suis-je/">règles du « Qui suis-je ? »</a> expliquent le décompte des points et plusieurs variantes.</p>\n'
             f'<h2>Guides</h2>\n<ul class="themes-liens">{liste_guides()}</ul>\n'
             + bloc_appli(t) + '</div></main>\n')
    html += pied(t)
    return html


def page_guide(g, par_theme, corps, exemples_ids):
    adr, court, titre, desc, h1 = g
    canon = f'enigmes/{adr}/'
    ld = ld_fil([('Quizzle', ''), ('Énigmes', 'enigmes/'), (court, canon)])
    html, t = tete_enigmes(esc(titre), esc(desc), canon, ld)
    exemples = ''.join(carte_enigme(e, i + 1) for i, e in enumerate(
        [x for x in (trouver_enigme(par_theme, i) for i in exemples_ids) if x]))
    autres = ''.join(f'<li><a href="../{th[0]}/">{th[1]}</a></li>' for th in THEMES if th[0] in THEMES_PRESENTS)
    html += ('<main id="contenu" class="page enigmes"><div class="conteneur">\n'
             f'<nav class="fil" aria-label="Fil d’Ariane"><a href="../../">Accueil</a> › <a href="../">Énigmes</a> › {court}</nav>\n'
             f'<h1>{h1}</h1>\n' + corps
             + '<h2>Essayez avec trois énigmes</h2>\n' + exemples + bloc_appli(t)
             + f'<h2>Les énigmes par thème</h2>\n<ul class="themes-liens">{autres}</ul>\n</div></main>\n')
    html += pied(t)
    return html


TEXTE_REGLES = """<p class="chapeau-page">« Qui suis-je ? » est un jeu d’indices : une personne, un animal ou un objet se cache derrière quelques phrases, et il faut le deviner le plus vite possible. Voici les règles pour y jouer à deux ou en groupe, et quelques variantes.</p>
<h2>Le principe</h2>
<p>Un meneur lit les indices un par un, du plus vague au plus précis. Les joueurs peuvent proposer une réponse après chaque indice. Plus la réponse arrive tôt, plus elle rapporte de points : c’est ce qui rend le jeu intéressant, car il faut oser parier avant d’être sûr.</p>
<h2>Le décompte des points</h2>
<p>Pour jouer à la maison, une règle simple fonctionne bien avec six indices : une bonne réponse après le premier indice vaut 6 points, après le deuxième 5 points, et ainsi de suite jusqu’à 1 point pour le sixième.</p>
<p>Pour éviter de tout proposer au hasard, vous pouvez décider qu’un joueur qui se trompe doit attendre l’indice suivant avant de retenter.</p>
<h2>Jouer à plusieurs : trois variantes</h2>
<ul>
<li><strong>En équipes :</strong> chaque équipe a le droit à une seule réponse par indice. On se concerte à voix basse.</li>
<li><strong>Chacun son tour :</strong> à chaque indice, c’est un joueur différent qui a la parole. Pratique pour que les plus timides participent.</li>
<li><strong>Le meneur tournant :</strong> celui qui trouve devient le prochain meneur et choisit l’énigme suivante.</li>
</ul>
<h2>Jouer en classe ou en famille</h2>
<p>Choisissez un thème que tout le monde connaît : les animaux, la cuisine ou les personnages célèbres marchent bien avec des enfants. Pour des adultes, les thèmes histoire, sciences ou cinéma donnent des débats plus animés. Après chaque réponse, l’anecdote « Le saviez-vous ? » lance souvent une conversation.</p>
<h2>Besoin d’énigmes toutes prêtes ?</h2>
<p>Notre page <a href="../">devinettes avec réponses</a> propose plusieurs dizaines d’énigmes en six indices, rangées par thème. Et l’appli Quizzle vous donne un nouveau mystère chaque jour, avec des défis entre amis.</p>
"""

TEXTE_ENFANTS = """<p class="chapeau-page">Une devinette, c’est un petit jeu de logique qui plaît aux enfants dès qu’ils savent écouter une phrase et en tirer une idée. Voici comment les choisir, les poser, et aider sans donner la réponse.</p>
<h2>Choisir des thèmes proches des enfants</h2>
<p>Les animaux, les plats qu’ils connaissent et les objets du quotidien fonctionnent bien : l’enfant peut s’appuyer sur ce qu’il a déjà vu. Évitez au début les énigmes qui demandent des dates ou des noms de personnages historiques.</p>
<h2>Des indices un par un</h2>
<p>Le format « six indices » est adapté : le premier indice est volontairement vague, les derniers sont presque une réponse. L’enfant ne se retrouve jamais bloqué, puisqu’un nouvel indice arrive après chaque essai.</p>
<h2>Comment aider sans donner la réponse</h2>
<ul>
<li>Relisez l’indice lentement, en insistant sur le mot clé.</li>
<li>Posez une question : « Est-ce que ça vit dans l’eau, d’après toi ? »</li>
<li>Proposez deux possibilités et laissez l’enfant choisir.</li>
<li>Valorisez la tentative, même quand la réponse est fausse.</li>
</ul>
<h2>Jouer ensemble plutôt que tester</h2>
<p>Le plus agréable est de jouer en équipe : l’adulte et l’enfant cherchent ensemble, ou deux enfants s’associent. Les règles complètes sont dans notre guide <a href="../regles-qui-suis-je/">Qui suis-je ? : règles et variantes</a>.</p>
<h2>Plus de devinettes avec réponses</h2>
<p>Retrouvez toutes nos <a href="../animaux/">devinettes sur les animaux</a>, nos <a href="../cuisine/">devinettes sur la cuisine</a> et l’ensemble des <a href="../">devinettes avec réponses</a>. Chaque réponse s’accompagne d’une anecdote à raconter à voix haute.</p>
<p>Quizzle est conseillé à partir de 13 ans : pour les plus jeunes, jouez avec eux et lisez les indices à voix haute.</p>
"""


TEXTE_FAMILLE = """<p class="chapeau-page">Un jeu de culture générale réunit facilement plusieurs générations autour de la table : pas de plateau, pas de règles compliquées, juste des questions. Voici cinq façons d’y jouer en famille, avec ou sans appli.</p>
<h2>1. Les énigmes à indices</h2>
<p>Un joueur lit des indices un par un, du plus vague au plus précis. Les autres cherchent la réponse. Ce format convient à tous les âges : un enfant peut deviner dès le troisième indice, un adulte dès le premier. Retrouvez des exemples dans nos <a href="../">devinettes avec réponses</a> et les <a href="../regles-qui-suis-je/">règles du « Qui suis-je ? »</a>.</p>
<h2>2. Équipes mélangées</h2>
<p>Formez des équipes qui mélangent les âges : un enfant avec un grand-parent, un ado avec un parent. Chacun apporte ce qu’il connaît, et les générations découvrent leurs domaines respectifs : jeux vidéo d’un côté, cinéma ou chansons d’autrefois de l’autre.</p>
<h2>3. Un thème par manche</h2>
<p>Choisissez un thème à chaque manche : animaux, cuisine, musique, géographie… Chacun peut ainsi briller sur son sujet préféré. Nos pages par thème sont faites pour ça, par exemple les <a href="../animaux/">animaux</a>, la <a href="../musique/">musique</a> ou le <a href="../sport-et-jeux/">sport et les jeux</a>.</p>
<h2>4. Le tour de table</h2>
<p>À chaque indice, c’est une personne différente qui a le droit de répondre. Les plus timides ou les plus jeunes participent sans être devancés par les plus rapides.</p>
<h2>5. Le défi entre amis ou entre cousins</h2>
<p>Chacun joue la même énigme de son côté, puis on compare qui a trouvé avec le moins d’indices. L’appli Quizzle propose un mode « Défier un ami » qui fait exactement cela.</p>
<h2>Quelques conseils</h2>
<ul>
<li>Lisez l’anecdote qui suit chaque réponse : elle donne souvent lieu à une discussion.</li>
<li>Gardez un ton léger : l’objectif est de passer un bon moment, pas de départager.</li>
<li>Faites des manches courtes, de 5 à 10 énigmes, pour que tout le monde reste attentif.</li>
</ul>
"""

TEXTE_NOEL = """<p class="chapeau-page">Entre le repas et le dessert, un quiz de Noël est une façon simple d’occuper toute la tablée. Pas besoin de matériel : quelques énigmes, une feuille pour les points et une bonne dose de bonne humeur.</p>
<h2>Préparer le jeu en 10 minutes</h2>
<ul>
<li>Choisissez 10 à 15 énigmes de thèmes variés, pour que chaque génération ait sa chance.</li>
<li>Désignez un meneur qui lit les indices un par un. Il peut changer à chaque manche.</li>
<li>Notez les scores sur une feuille : points pour celui qui trouve, d’autant plus nombreux qu’il y avait peu d’indices lus.</li>
</ul>
<h2>Des thèmes qui marchent bien pendant les fêtes</h2>
<p>La table de fête invite aux sujets gourmands : nos <a href="../cuisine/">devinettes sur la cuisine</a> (raclette, fondue, chocolat, macaron…) sont un bon point de départ. Pour les cinéphiles, les <a href="../cinema-series-bd/">énigmes cinéma, séries et BD</a> lancent des discussions sans fin. Et pour les plus jeunes, les <a href="../animaux/">animaux</a> restent un classique.</p>
<h2>Jouer en équipes autour de la table</h2>
<p>Deux ou trois équipes de composition mixte, une réponse par indice et par équipe : le jeu reste vif et personne ne reste sur la touche. Les enfants peuvent être « secrétaires » et noter les scores.</p>
<h2>Des lots, mais symboliques</h2>
<p>Une papillote, une clémentine ou le privilège de choisir le film du soir suffisent. Le but est de rire ensemble.</p>
<h2>Un événement dans l’appli</h2>
<p>Si vous préférez jouer sur téléphone, l’appli Quizzle propose en décembre un événement « Noël autour du monde », en plus du mystère du jour. Les énigmes de l’événement sont à découvrir dans l’appli. Pour jouer sans écran, tout ce dont vous avez besoin se trouve dans nos <a href="../">devinettes avec réponses</a>.</p>
<p>Pour aller plus loin, lisez aussi nos idées de <a href="../jeux-culture-generale-en-famille/">jeux de culture générale en famille</a>.</p>
"""

EXEMPLES_GUIDES = {
    'regles-qui-suis-je': (TEXTE_REGLES, ['cleopatre', 'microscope', 'macaron']),
    'jeux-culture-generale-en-famille': (TEXTE_FAMILLE, ['mario', 'raclette', 'dauphin']),
    'quiz-de-noel': (TEXTE_NOEL, ['chocolat', 'fondue-savoyarde', 'macaron']),
    'devinettes-pour-enfants': (TEXTE_ENFANTS, ['hérisson'.replace('é', 'e'), 'chocolat', 'dauphin']),
}


if __name__ == '__main__':
    fr, en = TEXTES['fr'], TEXTES['en']
    ecrire('index.html', page_accueil(fr))
    ecrire('en/index.html', page_accueil(en))
    ecrire('quizzle/index.html', page_lien())
    ecrire('jouer/index.html', page_jouer())
    for _src in ('facebook', 'instagram', 'tiktok', 'youtube'):
        ecrire(f'jouer/{_src}/index.html', page_jouer(_src))
    # Liens profonds de l'appli (événements intégrés et promotions de l'App Store, défis, invitations, mystère du jour).
    for _route in ROUTES_OUVRIR:
        ecrire(f'{_route}/index.html', page_ouvrir(_route))
    ecrire('.well-known/apple-app-site-association', json.dumps({'applinks': {'details': [{
        'appIDs': ['SCS33T25YR.com.occitangames.quizzle'],
        'components': [c for _r in ROUTES_OUVRIR for c in ({'/': f'/{_r}'}, {'/': f'/{_r}/*'})],
    }]}}, indent=2) + '\n')
    ecrire('_headers', '/.well-known/apple-app-site-association\n  Content-Type: application/json\n'
           '/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n'
           '/img/*\n  Cache-Control: public, max-age=604800\n'
           '/assets/*\n  Cache-Control: public, max-age=86400\n')
    ecrire('404.html', page_404())
    ecrire('confidentialite.html', page_texte(fr, PRIVACY['fr'], 'confidentialite', 'en/privacy'))
    ecrire('en/privacy.html', page_texte(en, PRIVACY['en'], 'en/privacy', 'confidentialite'))
    ecrire('mentions-legales.html', page_texte(fr, LEGAL['fr'], 'mentions-legales', 'en/legal'))
    ecrire('en/legal.html', page_texte(en, LEGAL['en'], 'en/legal', 'mentions-legales'))
    # Pages « Énigmes »
    _themes = charger_enigmes_site()
    THEMES_PRESENTS.update(_themes)
    urls_enigmes = []
    if _themes:
        ecrire('enigmes/index.html', page_hub(_themes))
        urls_enigmes.append('enigmes/')
        for _th in THEMES:
            if _th[0] in _themes:
                ecrire(f'enigmes/{_th[0]}/index.html', page_theme(_th, _themes[_th[0]]))
                urls_enigmes.append(f'enigmes/{_th[0]}/')
        for _g in GUIDES:
            _corps, _ex = EXEMPLES_GUIDES[_g[0]]
            ecrire(f'enigmes/{_g[0]}/index.html', page_guide(_g, _themes, _corps, _ex))
            urls_enigmes.append(f'enigmes/{_g[0]}/')
    # sitemap et robots
    urls = ['', 'en/', 'confidentialite', 'en/privacy', 'mentions-legales', 'en/legal'] + urls_enigmes
    ecrire('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{SITE}/{u}</loc><lastmod>{date.today().isoformat()}</lastmod></url>\n' for u in urls) + '</urlset>\n')
    ecrire('robots.txt', f'User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n')
    print('Site généré.')
