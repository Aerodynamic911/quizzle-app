// Contenus publies par le serveur : l'appli les telecharge au demarrage, sans mise a jour sur les magasins.
// Pour ajouter un evenement : ajouter un objet a EVENEMENTS_SERVEUR, puis pousser sur la branche de production (deploiement automatique).
// Regles : `id` unique et jamais reutilise (la progression des joueurs y est rattachee), 20 etapes exactement,
// 6 indices par etape, `debut` et `fin` au format AAAA-MM-JJ (inclus, heure de l'appareil du joueur).
// Ne jamais retirer un evenement termine : les joueurs gardent leur progression et leur carte de collection.

/** Une etape d'evenement en francais (meme forme que `Mystere` dans l'appli). */
export interface EtapeFr {
  id: string;
  categorie: string;
  reponse: string;
  alias: string[];
  indices: [string, string, string, string, string, string];
  anecdote: string;
}

/** Sa traduction anglaise (meme forme que `MystereEn` dans l'appli). */
export interface EtapeEn {
  c: string;
  r: string;
  a: string[];
  i: [string, string, string, string, string, string];
  n: string;
}

export interface EvenementServeur {
  id: string;
  debut: string;
  fin: string;
  emoji: string;
  /** Couleur du titre, au format #RRGGBB. */
  couleur: string;
  titre: { fr: string; en: string };
  description: { fr: string; en: string };
  etapes: { fr: EtapeFr; en: EtapeEn }[];
}

// Noël autour du monde (décembre 2026)
const NOEL_2026 = {
  "id": "noel-2026",
  "debut": "2026-12-01",
  "fin": "2026-12-31",
  "emoji": "🎄",
  "couleur": "#E5484D",
  "titre": {
    "fr": "Noël autour du monde",
    "en": "Christmas Around the World"
  },
  "description": {
    "fr": "20 traditions, plats, personnages et lieux de Noël à deviner, de la Provence au Japon.",
    "en": "20 Christmas traditions, dishes, characters and places to guess, from Provence to Japan."
  },
  "etapes": [
    {
      "fr": {
        "id": "noel26-pere-noel",
        "categorie": "Personnage",
        "reponse": "Le Père Noël",
        "alias": [
          "Père Noël",
          "Pere Noel",
          "Santa Claus",
          "Santa"
        ],
        "indices": [
          "On me connaît sous des noms différents selon les pays.",
          "Je voyage une seule nuit par an, et je suis très pressé.",
          "Des rennes tirent mon traîneau.",
          "On dit que je passe par les cheminées.",
          "Mon habit est rouge, bordé de fourrure blanche.",
          "Je dépose des cadeaux au pied du sapin en riant « Ho ! Ho ! Ho ! »."
        ],
        "anecdote": "Le personnage s'inspire de saint Nicolas. Dans les années 1930, des publicités américaines ont beaucoup contribué à fixer son habit rouge et blanc."
      },
      "en": {
        "c": "Character",
        "r": "Santa Claus",
        "a": [
          "Father Christmas",
          "Santa",
          "Saint Nick",
          "Père Noël"
        ],
        "i": [
          "I go by many different names depending on the country.",
          "I travel for just one night a year, and I'm in a big hurry.",
          "Reindeer pull my sleigh.",
          "They say I come down the chimney.",
          "My outfit is red, trimmed with white fur.",
          "I leave gifts under the tree with a hearty “Ho! Ho! Ho!”."
        ],
        "n": "The character is inspired by Saint Nicholas. In the 1930s, American advertising did a lot to fix his red-and-white outfit in people's minds."
      }
    },
    {
      "fr": {
        "id": "noel26-sapin",
        "categorie": "Objet",
        "reponse": "Le sapin de Noël",
        "alias": [
          "Sapin",
          "Sapin de Noel",
          "Arbre de Noël",
          "Épicéa"
        ],
        "indices": [
          "Je viens de la forêt, mais on m'installe dans le salon.",
          "Je reste vert même en plein hiver.",
          "Mon usage dans les maisons vient d'Europe centrale, il y a plusieurs siècles.",
          "On me couvre de boules, de guirlandes et de petites lumières.",
          "Une étoile ou un ange brille tout en haut de moi.",
          "Les cadeaux s'entassent à mes pieds."
        ],
        "anecdote": "La plus ancienne mention écrite connue d'un sapin de Noël date de 1521, à Sélestat, en Alsace."
      },
      "en": {
        "c": "Object",
        "r": "The Christmas tree",
        "a": [
          "Christmas tree",
          "Tree",
          "Fir tree",
          "Fir"
        ],
        "i": [
          "I come from the forest, yet I stand in the living room.",
          "I stay green even in the depths of winter.",
          "My place in people's homes comes from central Europe, several centuries ago.",
          "I'm covered in baubles, garlands and tiny lights.",
          "A star or an angel shines at my very top.",
          "Presents pile up at my feet."
        ],
        "n": "The oldest known written mention of a Christmas tree dates from 1521, in Sélestat, Alsace."
      }
    },
    {
      "fr": {
        "id": "noel26-buche",
        "categorie": "Plat",
        "reponse": "La bûche de Noël",
        "alias": [
          "Bûche",
          "Buche",
          "Buche de Noel",
          "Bûche pâtissière"
        ],
        "indices": [
          "À l'origine, j'étais vraiment un morceau de bois.",
          "On me faisait brûler dans la cheminée pendant la veillée.",
          "Aujourd'hui, je suis un dessert que l'on mange à la fin du repas.",
          "Je suis roulée, comme un biscuit enroulé sur une crème.",
          "On me décore avec des champignons en meringue ou du houx en sucre.",
          "Mon nom désigne un gros morceau de bois qu'on jette au feu."
        ],
        "anecdote": "La bûche pâtissière en forme de tronc est apparue au XIXᵉ siècle, en souvenir de la vraie bûche que l'on brûlait à Noël."
      },
      "en": {
        "c": "Dish",
        "r": "Yule log",
        "a": [
          "Bûche de Noël",
          "Buche de Noel",
          "Yule log cake",
          "Christmas log",
          "Log cake"
        ],
        "i": [
          "Originally, I was really a piece of wood.",
          "I was burned in the fireplace during the evening gathering.",
          "Today I'm a dessert eaten at the end of the meal.",
          "I'm rolled up, like a sponge wrapped around cream.",
          "I'm decorated with meringue mushrooms or sugar holly.",
          "I'm named after a big chunk of wood that goes on the fire."
        ],
        "n": "The cake shaped like a log appeared in the 19th century, in memory of the real log once burned at Christmas."
      }
    },
    {
      "fr": {
        "id": "noel26-strasbourg",
        "categorie": "Lieu",
        "reponse": "Le marché de Noël de Strasbourg",
        "alias": [
          "Strasbourg",
          "Marché de Noël de Strasbourg",
          "Christkindelsmärik",
          "Christkindelsmaerik"
        ],
        "indices": [
          "Je suis installé dans une ville qui se dit « Capitale de Noël ».",
          "Mon nom en dialecte local évoque l'Enfant Jésus.",
          "J'existe depuis 1570, ce qui fait de moi l'un des plus anciens d'Europe.",
          "Je me tiens autour d'une cathédrale gothique à la flèche rose.",
          "On y boit du vin chaud et on y mange des bredele.",
          "Ma ville est la capitale de l'Alsace."
        ],
        "anecdote": "Le Christkindelsmärik de Strasbourg est organisé depuis 1570. Selon les organisateurs, il accueille environ deux millions de visiteurs chaque année."
      },
      "en": {
        "c": "Place",
        "r": "Strasbourg Christmas Market",
        "a": [
          "Strasbourg",
          "Christkindelsmärik",
          "Christkindelsmaerik",
          "Strasbourg market"
        ],
        "i": [
          "I'm set up in a city that calls itself the “Capital of Christmas”.",
          "My name in the local dialect refers to the Christ Child.",
          "I've existed since 1570, making me one of the oldest in Europe.",
          "I stand around a Gothic cathedral with a pink sandstone spire.",
          "People drink mulled wine and eat bredele biscuits here.",
          "My city is the capital of Alsace."
        ],
        "n": "Strasbourg's Christkindelsmärik has been held since 1570. According to its organisers, it welcomes around two million visitors every year."
      }
    },
    {
      "fr": {
        "id": "noel26-santons",
        "categorie": "Tradition",
        "reponse": "Les santons de Provence",
        "alias": [
          "Santons",
          "Santon",
          "Santons de Provence",
          "Crèche provençale"
        ],
        "indices": [
          "Nous sommes très petits, mais nous formons tout un village.",
          "On nous fabrique en argile, puis on nous peint à la main.",
          "Nous représentons un boulanger, un meunier, une lavandière, un berger…",
          "Notre nom vient du provençal et veut dire « petits saints ».",
          "Marseille nous consacre une grande foire chaque année depuis 1803.",
          "Nous entourons l'Enfant Jésus dans la crèche de Provence."
        ],
        "anecdote": "Les premiers santons d'argile sont attribués à Jean-Louis Lagnel, à Marseille, à la fin du XVIIIᵉ siècle."
      },
      "en": {
        "c": "Tradition",
        "r": "Provençal santons",
        "a": [
          "Santons",
          "Santon",
          "Provence nativity figurines",
          "Nativity figurines"
        ],
        "i": [
          "We are tiny, yet together we make up a whole village.",
          "We are made of clay, then painted by hand.",
          "We play the baker, the miller, the washerwoman, the shepherd…",
          "Our name comes from Provençal and means “little saints”.",
          "Marseille has held a big fair for us every year since 1803.",
          "We stand around the Baby Jesus in the Provençal nativity scene."
        ],
        "n": "The first clay santons are credited to Jean-Louis Lagnel, in Marseille, at the end of the 18th century."
      }
    },
    {
      "fr": {
        "id": "noel26-panettone",
        "categorie": "Plat",
        "reponse": "Le panettone",
        "alias": [
          "Panettone",
          "Panetone",
          "Pain de Milan"
        ],
        "indices": [
          "Je viens d'Italie, plus précisément du nord du pays.",
          "Selon une légende, je viendrais du « pain de Toni ».",
          "Je suis une brioche haute et moelleuse, en forme de dôme.",
          "Je suis garni de raisins secs et d'écorces d'orange et de cédrat confites.",
          "On me coupe en parts, souvent avec un vin doux ou de la crème mascarpone.",
          "Ma ville d'origine est Milan, et j'orne les tables italiennes à Noël."
        ],
        "anecdote": "Selon une légende milanaise, le panettone serait né du « pan de Toni », le pain de Toni, un marmiton du XVᵉ siècle."
      },
      "en": {
        "c": "Dish",
        "r": "Panettone",
        "a": [
          "Panetone",
          "Milanese Christmas bread"
        ],
        "i": [
          "I come from Italy, more precisely from the north of the country.",
          "According to a legend, my name comes from “Toni's bread”.",
          "I'm a tall, soft brioche shaped like a dome.",
          "I'm studded with raisins and candied orange and citron peel.",
          "I'm cut into slices, often served with sweet wine or mascarpone cream.",
          "My home city is Milan, and I decorate Italian tables at Christmas."
        ],
        "n": "According to a Milanese legend, panettone was born from “pan de Toni”, the bread of a kitchen boy named Toni in the 15th century."
      }
    },
    {
      "fr": {
        "id": "noel26-saint-nicolas",
        "categorie": "Personnage",
        "reponse": "Saint Nicolas",
        "alias": [
          "Nicolas",
          "Saint-Nicolas",
          "St Nicolas",
          "Sinterklaas"
        ],
        "indices": [
          "Je suis né il y a environ 1 700 ans, dans l'actuelle Turquie.",
          "J'étais évêque d'une ville nommée Myre.",
          "On raconte que je donnais en secret de l'argent aux familles pauvres.",
          "On me fête le 6 décembre, notamment en Lorraine et aux Pays-Bas.",
          "Mon compagnon, le Père Fouettard, punit les enfants désobéissants.",
          "On dit que je suis l'ancêtre du Père Noël, avec ma mitre, ma crosse et ma longue barbe."
        ],
        "anecdote": "Saint Nicolas est le patron des enfants, mais aussi de la Lorraine. Aux Pays-Bas, Sinterklaas a donné, par déformation, le nom « Santa Claus »."
      },
      "en": {
        "c": "Character",
        "r": "Saint Nicholas",
        "a": [
          "Nicholas",
          "St Nicholas",
          "Sinterklaas"
        ],
        "i": [
          "I was born around 1,700 years ago, in what is now Turkey.",
          "I was the bishop of a city called Myra.",
          "The story goes that I secretly gave money to poor families.",
          "I'm celebrated on 6 December, notably in Lorraine and the Netherlands.",
          "My companion, Black Peter or Père Fouettard, punishes naughty children.",
          "They say I'm the ancestor of Santa Claus, with my mitre, my crozier and my long beard."
        ],
        "n": "Saint Nicholas is the patron saint of children. In the Netherlands, Sinterklaas is the origin, through gradual alteration, of the name “Santa Claus”."
      }
    },
    {
      "fr": {
        "id": "noel26-befana",
        "categorie": "Personnage",
        "reponse": "La Befana",
        "alias": [
          "Befana",
          "La Befana",
          "Sorcière Befana"
        ],
        "indices": [
          "Je suis une vieille femme, et je ne suis pas très belle.",
          "Je voyage dans la nuit du 5 au 6 janvier.",
          "Je vole sur un balai, mais je ne suis pas vraiment méchante.",
          "Je remplis des chaussettes de bonbons pour les enfants sages.",
          "Pour les enfants pas sages, je laisse du charbon, en sucre ou non.",
          "Je suis une sorcière bienveillante, célèbre en Italie."
        ],
        "anecdote": "Selon la légende, la Befana a refusé de suivre les Rois mages vers Bethléem. Elle l'a regretté et cherche depuis l'Enfant Jésus en laissant des cadeaux."
      },
      "en": {
        "c": "Character",
        "r": "La Befana",
        "a": [
          "Befana"
        ],
        "i": [
          "I'm an old woman, and not a very pretty one.",
          "I travel in the night between 5 and 6 January.",
          "I fly on a broomstick, but I'm not really wicked.",
          "I fill stockings with sweets for good children.",
          "For naughty children, I leave coal, made of sugar or not.",
          "I'm a kind-hearted witch, famous in Italy."
        ],
        "n": "According to legend, the Befana refused to follow the Three Wise Men to Bethlehem. She regretted it and has been searching for the Christ Child ever since, leaving gifts along the way."
      }
    },
    {
      "fr": {
        "id": "noel26-posadas",
        "categorie": "Tradition",
        "reponse": "Les Posadas",
        "alias": [
          "Posadas",
          "Las Posadas",
          "Posada"
        ],
        "indices": [
          "Je dure neuf soirs, du 16 au 24 décembre.",
          "Je suis très célèbre au Mexique.",
          "On rejoue la recherche d'un logement par Marie et Joseph à Bethléem.",
          "Mon nom veut dire « auberges » en espagnol.",
          "On marche en procession avec des bougies et on chante devant les portes.",
          "Une piñata remplie de bonbons est cassée à la fin."
        ],
        "anecdote": "Chaque soir, la procession demande l'hospitalité à une maison, puis tout le monde fait la fête. La piñata traditionnelle a sept pointes."
      },
      "en": {
        "c": "Tradition",
        "r": "Las Posadas",
        "a": [
          "Posadas",
          "Posada"
        ],
        "i": [
          "I last nine evenings, from 16 to 24 December.",
          "I'm very famous in Mexico.",
          "People re-enact Mary and Joseph's search for lodging in Bethlehem.",
          "My name means “inns” in Spanish.",
          "People walk in procession with candles and sing at doors.",
          "A piñata filled with sweets is broken at the end."
        ],
        "n": "Each evening, the procession asks a house for shelter, then everyone celebrates. The traditional piñata has seven points."
      }
    },
    {
      "fr": {
        "id": "noel26-rockefeller",
        "categorie": "Lieu",
        "reponse": "Le sapin du Rockefeller Center",
        "alias": [
          "Rockefeller Center",
          "Rockefeller",
          "Sapin de New York",
          "Sapin de Rockefeller"
        ],
        "indices": [
          "Je suis un sapin immense, coupé et transporté chaque année.",
          "Je suis allumé lors d'une cérémonie retransmise à la télévision.",
          "Mon histoire commence en 1931, quand des ouvriers de chantier ont dressé un petit arbre.",
          "Je suis couvert de dizaines de milliers de lumières.",
          "Une étoile de cristal brille sur ma pointe.",
          "Je me dresse au pied d'un gratte-ciel de Manhattan, près d'une patinoire célèbre."
        ],
        "anecdote": "Le premier sapin a été dressé en 1931 par les ouvriers du chantier. La cérémonie officielle d'illumination date de 1933."
      },
      "en": {
        "c": "Place",
        "r": "The Rockefeller Center Christmas Tree",
        "a": [
          "Rockefeller Center",
          "Rockefeller",
          "New York Christmas tree",
          "Rockefeller tree"
        ],
        "i": [
          "I'm a huge fir tree, cut down and transported every year.",
          "I'm lit up during a ceremony shown on television.",
          "My story begins in 1931, when construction workers put up a small tree.",
          "I'm covered in tens of thousands of lights.",
          "A crystal star shines at my tip.",
          "I stand at the foot of a Manhattan skyscraper, beside a famous ice rink."
        ],
        "n": "The first tree was put up in 1931 by construction workers. The official lighting ceremony dates from 1933."
      }
    },
    {
      "fr": {
        "id": "noel26-poulet-japon",
        "categorie": "Tradition",
        "reponse": "Le poulet frit de Noël au Japon",
        "alias": [
          "Kentucky Fried Chicken",
          "KFC",
          "Poulet frit",
          "Poulet KFC",
          "Noël au Japon"
        ],
        "indices": [
          "Je suis une tradition de Noël assez inattendue, née dans les années 1970.",
          "Au Japon, Noël est surtout une fête entre amis ou en amoureux.",
          "Une campagne publicitaire de 1974 m'a lancée.",
          "Certaines familles me réservent des semaines à l'avance.",
          "Je suis servi dans un seau en carton.",
          "Je suis du poulet frit, et je viens d'une chaîne de restauration rapide américaine."
        ],
        "anecdote": "Au Japon, le poulet frit de Noël est devenu une habitude nationale après une campagne lancée en 1974. Beaucoup de familles le commandent longtemps à l'avance."
      },
      "en": {
        "c": "Tradition",
        "r": "Fried chicken at Christmas in Japan",
        "a": [
          "KFC",
          "Kentucky Fried Chicken",
          "Fried chicken",
          "Christmas in Japan"
        ],
        "i": [
          "I'm a rather unexpected Christmas tradition, born in the 1970s.",
          "In Japan, Christmas is mostly a celebration among friends or couples.",
          "An advertising campaign in 1974 launched me.",
          "Some families reserve me weeks in advance.",
          "I'm served in a cardboard bucket.",
          "I'm fried chicken, and I come from an American fast-food chain."
        ],
        "n": "In Japan, Christmas fried chicken became a national habit after a campaign launched in 1974. Many families order it long in advance."
      }
    },
    {
      "fr": {
        "id": "noel26-sainte-lucie",
        "categorie": "Fête",
        "reponse": "La fête de Sainte-Lucie",
        "alias": [
          "Sainte Lucie",
          "Sainte-Lucie",
          "Lucia",
          "Sankta Lucia",
          "Fête de la Sainte-Lucie"
        ],
        "indices": [
          "Je suis célébrée le 13 décembre.",
          "Je viens de Scandinavie, surtout de Suède.",
          "Je fête la lumière au cœur de l'hiver.",
          "Une jeune fille en robe blanche mène un cortège en chantant.",
          "Elle porte sur la tête une couronne de bougies.",
          "On mange des petits pains au safran en forme de S."
        ],
        "anecdote": "Les petits pains au safran s'appellent « lussekatter », les chats de Lucie. La fête honore sainte Lucie, dont le nom évoque la lumière."
      },
      "en": {
        "c": "Festival",
        "r": "Saint Lucia's Day",
        "a": [
          "Saint Lucia",
          "St Lucia",
          "Lucia",
          "Santa Lucia",
          "Lucia Day"
        ],
        "i": [
          "I'm celebrated on 13 December.",
          "I come from Scandinavia, especially Sweden.",
          "I celebrate light in the heart of winter.",
          "A young girl in a white gown leads a procession, singing.",
          "She wears a crown of candles on her head.",
          "People eat saffron buns shaped like an S."
        ],
        "n": "The saffron buns are called “lussekatter”, Lucia's cats. The festival honours Saint Lucy, whose name evokes light."
      }
    },
    {
      "fr": {
        "id": "noel26-christmas-pudding",
        "categorie": "Plat",
        "reponse": "Le Christmas pudding",
        "alias": [
          "Pudding de Noël",
          "Pudding",
          "Plum pudding",
          "Christmas pudding"
        ],
        "indices": [
          "Je suis un dessert britannique, sombre et très riche.",
          "On me prépare des semaines avant Noël, souvent le dernier dimanche avant l'Avent.",
          "Chaque membre de la famille me remue en faisant un vœu.",
          "Je suis plein de raisins secs, d'épices et de fruits confits.",
          "On cache parfois une pièce de monnaie dans ma pâte, pour porter chance.",
          "On m'arrose d'alcool et on me flambe, avec une branche de houx plantée dessus."
        ],
        "anecdote": "Le pudding de Noël se prépare traditionnellement plusieurs semaines à l'avance et se conserve très bien. Le remuer en famille fait partie de la tradition."
      },
      "en": {
        "c": "Dish",
        "r": "Christmas pudding",
        "a": [
          "Plum pudding",
          "Figgy pudding",
          "Pudding"
        ],
        "i": [
          "I'm a British dessert, dark and very rich.",
          "I'm made weeks before Christmas, often on the last Sunday before Advent.",
          "Every family member stirs me while making a wish.",
          "I'm full of raisins, spices and candied fruit.",
          "Sometimes a coin is hidden in my mixture, for good luck.",
          "I'm doused in spirits and set alight, with a sprig of holly on top."
        ],
        "n": "Christmas pudding is traditionally made several weeks ahead and keeps very well. Stirring it together as a family is part of the tradition."
      }
    },
    {
      "fr": {
        "id": "noel26-rovaniemi",
        "categorie": "Lieu",
        "reponse": "Rovaniemi",
        "alias": [
          "Village du Père Noël",
          "Laponie finlandaise",
          "Rovaniemi en Laponie"
        ],
        "indices": [
          "Je suis une ville du Grand Nord, en Europe.",
          "Je me trouve en Finlande, en Laponie.",
          "Une ligne imaginaire me traverse : le cercle polaire arctique.",
          "L'hiver, on peut m'admirer sous des aurores boréales.",
          "On y fait des balades en traîneau tiré par des rennes ou des chiens huskies.",
          "Un village y accueille le Père Noël toute l'année."
        ],
        "anecdote": "Le village du Père Noël de Rovaniemi est situé sur le cercle polaire arctique, qu'une ligne tracée au sol permet de franchir en un pas."
      },
      "en": {
        "c": "Place",
        "r": "Rovaniemi",
        "a": [
          "Santa Claus Village",
          "Lapland",
          "Finnish Lapland"
        ],
        "i": [
          "I'm a city in the far north of Europe.",
          "I'm in Finland, in Lapland.",
          "An imaginary line runs through me: the Arctic Circle.",
          "In winter, you can admire me under the northern lights.",
          "Visitors go on sleigh rides pulled by reindeer or huskies.",
          "A village here welcomes Santa Claus all year round."
        ],
        "n": "Rovaniemi's Santa Claus Village sits on the Arctic Circle, which a line marked on the ground lets visitors cross in a single step."
      }
    },
    {
      "fr": {
        "id": "noel26-douce-nuit",
        "categorie": "Chanson",
        "reponse": "Douce nuit",
        "alias": [
          "Douce Nuit",
          "Stille Nacht",
          "Silent Night",
          "Sainte nuit"
        ],
        "indices": [
          "Je suis un chant de Noël né dans un petit village autrichien.",
          "On m'a chantée pour la première fois en 1818, pendant la messe de minuit.",
          "Selon la légende, l'orgue de l'église était en panne ce soir-là.",
          "Un prêtre a écrit mes paroles, un instituteur ma musique.",
          "Je suis chantée dans plus de 300 langues et dialectes.",
          "Mon titre évoque le calme d'une nuit paisible."
        ],
        "anecdote": "Composé par Franz Xaver Gruber sur des paroles de Joseph Mohr, ce chant est inscrit au patrimoine culturel immatériel de l'UNESCO en Autriche depuis 2011."
      },
      "en": {
        "c": "Song",
        "r": "Silent Night",
        "a": [
          "Stille Nacht",
          "Douce nuit"
        ],
        "i": [
          "I'm a carol born in a small Austrian village.",
          "I was first sung in 1818, during midnight Mass.",
          "According to legend, the church organ was broken that evening.",
          "A priest wrote my words, a schoolteacher my music.",
          "I'm sung in over 300 languages and dialects.",
          "My title evokes the calm of a peaceful night."
        ],
        "n": "Composed by Franz Xaver Gruber to words by Joseph Mohr, this carol has been on UNESCO's intangible cultural heritage list in Austria since 2011."
      }
    },
    {
      "fr": {
        "id": "noel26-couronne-avent",
        "categorie": "Objet",
        "reponse": "La couronne de l'Avent",
        "alias": [
          "Couronne de l'Avent",
          "Couronne de l'avent",
          "Couronne d'Avent"
        ],
        "indices": [
          "Je suis un cercle de branches, posé sur une table ou suspendu.",
          "Je viens d'Allemagne et j'ai été imaginée en 1839.",
          "Un pasteur de Hambourg m'a créée pour des enfants impatients.",
          "Quatre bougies m'entourent.",
          "On en allume une de plus chaque dimanche.",
          "Je compte les quatre semaines avant Noël."
        ],
        "anecdote": "Johann Hinrich Wichern a imaginé la première couronne à Hambourg en 1839 : une grande roue de bois portant une bougie pour chaque jour de l'Avent."
      },
      "en": {
        "c": "Object",
        "r": "Advent wreath",
        "a": [
          "Advent crown",
          "Wreath"
        ],
        "i": [
          "I'm a circle of branches, placed on a table or hung up.",
          "I come from Germany and I was dreamed up in 1839.",
          "A pastor in Hamburg created me for impatient children.",
          "Four candles surround me.",
          "One more is lit each Sunday.",
          "I count the four weeks before Christmas."
        ],
        "n": "Johann Hinrich Wichern created the first wreath in Hamburg in 1839: a large wooden wheel carrying a candle for every day of Advent."
      }
    },
    {
      "fr": {
        "id": "noel26-calendrier-avent",
        "categorie": "Objet",
        "reponse": "Le calendrier de l'Avent",
        "alias": [
          "Calendrier de l'avent",
          "Calendrier de l'Avent",
          "Calendrier avent"
        ],
        "indices": [
          "Je suis né en Allemagne, au XIXᵉ siècle, d'abord sous forme de traits à la craie.",
          "Les premières versions imprimées datent du début du XXᵉ siècle.",
          "Je compte les jours qui séparent le 1er décembre de Noël.",
          "Je comporte 24 petites cases.",
          "Chaque jour, on ouvre une porte cachant parfois un chocolat.",
          "Les enfants m'adorent pour patienter jusqu'à Noël."
        ],
        "anecdote": "Le premier calendrier imprimé est attribué à Gerhard Lang, un imprimeur de Munich, vers 1908."
      },
      "en": {
        "c": "Object",
        "r": "Advent calendar",
        "a": [
          "The Advent calendar",
          "Calendar"
        ],
        "i": [
          "I was born in Germany in the 19th century, at first as chalk marks on a wall.",
          "The first printed versions date from the early 20th century.",
          "I count the days from 1 December to Christmas.",
          "I have 24 little doors.",
          "Each day, one door opens, sometimes hiding a chocolate.",
          "Children love me for waiting until Christmas."
        ],
        "n": "The first printed calendar is credited to Gerhard Lang, a Munich printer, around 1908."
      }
    },
    {
      "fr": {
        "id": "noel26-13-desserts",
        "categorie": "Tradition",
        "reponse": "Les 13 desserts de Provence",
        "alias": [
          "13 desserts",
          "Treize desserts",
          "Les treize desserts",
          "Les 13 desserts"
        ],
        "indices": [
          "Je me sers après le gros souper du 24 décembre.",
          "Je suis une tradition du sud de la France.",
          "On y trouve des fruits secs, appelés « les quatre mendiants ».",
          "Il y a aussi des nougats blanc et noir, de la pompe à l'huile et des fruits frais ou confits.",
          "Mon nombre fait penser à Jésus et ses douze apôtres.",
          "Mon nom donne le nombre de mes desserts : treize."
        ],
        "anecdote": "Le nombre treize évoque Jésus et les douze apôtres. Les quatre mendiants (amandes, noix, figues sèches, raisins secs) rappellent les ordres religieux mendiants."
      },
      "en": {
        "c": "Tradition",
        "r": "The 13 Desserts of Provence",
        "a": [
          "13 desserts",
          "Thirteen desserts",
          "The thirteen desserts"
        ],
        "i": [
          "I'm served after the big supper on 24 December.",
          "I'm a tradition from the south of France.",
          "I include dried fruits and nuts known as “the four beggars”.",
          "I also include white and black nougat, olive-oil flatbread, and fresh or candied fruit.",
          "My number recalls Jesus and his twelve apostles.",
          "My name tells you how many desserts I have: thirteen."
        ],
        "n": "The number thirteen evokes Jesus and the twelve apostles. The four beggars (almonds, walnuts, dried figs, raisins) recall the mendicant religious orders."
      }
    },
    {
      "fr": {
        "id": "noel26-krampus",
        "categorie": "Personnage",
        "reponse": "Le Krampus",
        "alias": [
          "Krampus"
        ],
        "indices": [
          "Je suis une créature de légende des régions alpines.",
          "Je sors de l'ombre dans la nuit du 5 décembre.",
          "J'ai des cornes, une longue langue rouge et une fourrure sombre.",
          "Je secoue des chaînes et des cloches pour faire peur.",
          "Je punis les enfants désobéissants, à l'inverse de celui qui offre des cadeaux.",
          "Je suis le compagnon sinistre de saint Nicolas."
        ],
        "anecdote": "Dans les villages alpins, des défilés de Krampus ont lieu début décembre : des gens en costumes effrayants courent dans les rues en agitant des cloches."
      },
      "en": {
        "c": "Character",
        "r": "Krampus",
        "a": [
          "The Krampus"
        ],
        "i": [
          "I'm a legendary creature from the Alpine regions.",
          "I come out of the shadows on the night of 5 December.",
          "I have horns, a long red tongue and dark fur.",
          "I rattle chains and bells to scare people.",
          "I punish naughty children, unlike the one who gives presents.",
          "I'm the sinister companion of Saint Nicholas."
        ],
        "n": "In Alpine villages, Krampus parades take place in early December: people in frightening costumes run through the streets ringing bells."
      }
    },
    {
      "fr": {
        "id": "noel26-gui",
        "categorie": "Objet",
        "reponse": "Le gui",
        "alias": [
          "Gui",
          "Branche de gui",
          "Boule de gui"
        ],
        "indices": [
          "Je suis une plante, mais je ne pousse pas dans le sol.",
          "Je vis accroché aux arbres, comme les pommiers ou les peupliers.",
          "Mes baies sont blanches et toxiques.",
          "Les druides gaulois me jugeaient sacré.",
          "On me suspend à Noël pour porter chance pendant l'année.",
          "Un baiser sous mon feuillage porte chance aux amoureux."
        ],
        "anecdote": "Le gui est une plante semi-parasite : il puise l'eau de son arbre hôte. Le cri « Au gui l'an neuf » est une très ancienne tradition du Nouvel An."
      },
      "en": {
        "c": "Object",
        "r": "Mistletoe",
        "a": [
          "Mistletoe branch",
          "A sprig of mistletoe"
        ],
        "i": [
          "I'm a plant, but I don't grow in the ground.",
          "I live attached to trees, such as apple trees or poplars.",
          "My berries are white and poisonous.",
          "The Gaulish druids considered me sacred.",
          "I'm hung up at Christmas to bring luck for the year.",
          "A kiss under my leaves brings lovers good luck."
        ],
        "n": "Mistletoe is a semi-parasitic plant: it draws water from its host tree. The French cry “Au gui l'an neuf” is a very old New Year tradition."
      }
    }
  ]
};

// Nouvel an autour du monde (31/12/2026 au 07/01/2027), sans skin
const NOUVEL_AN_2027 = {
  "id": "nouvel-an-2027",
  "debut": "2026-12-31",
  "fin": "2027-01-07",
  "emoji": "🎆",
  "couleur": "#F5B83D",
  "titre": {
    "fr": "Nouvel an autour du monde",
    "en": "New Year Around the World"
  },
  "description": {
    "fr": "20 traditions, fêtes et lieux du Nouvel an à deviner, des douze raisins espagnols au Japon.",
    "en": "20 New Year traditions, celebrations and places to guess, from Spain’s twelve grapes to Japan."
  },
  "etapes": [
    {
      "fr": {
        "id": "nan27-saint-sylvestre",
        "categorie": "Fête",
        "reponse": "La Saint-Sylvestre",
        "alias": [
          "Saint-Sylvestre",
          "Saint Sylvestre",
          "Le réveillon du 31",
          "Réveillon de la Saint-Sylvestre"
        ],
        "indices": [
          "Je porte le nom d’un pape du IVe siècle.",
          "Ce pape serait mort un 31 décembre.",
          "Je tombe le dernier jour de l’année.",
          "On me fête souvent en dansant jusqu’au bout de la nuit.",
          "À minuit, tout le monde se souhaite « bonne année ».",
          "Je suis le nom du réveillon du 31 décembre."
        ],
        "anecdote": "Le pape Sylvestre Ier serait mort le 31 décembre 335. C’est pour cela que le dernier jour de l’année porte son nom."
      },
      "en": {
        "c": "Holiday",
        "r": "New Year’s Eve",
        "a": [
          "Saint Sylvester’s Day",
          "Sylvester",
          "December 31st"
        ],
        "i": [
          "In France, I’m named after a 4th-century pope.",
          "That pope is said to have died on December 31st.",
          "I fall on the last day of the year.",
          "People often celebrate me by dancing all night.",
          "At midnight, everyone wishes each other a happy new year.",
          "I’m the night of December 31st."
        ],
        "n": "Pope Sylvester I is said to have died on December 31st, 335. That’s why, in France and many other countries, the last day of the year bears his name."
      }
    },
    {
      "fr": {
        "id": "nan27-douze-raisins",
        "categorie": "Tradition",
        "reponse": "Les douze raisins",
        "alias": [
          "12 raisins",
          "Douze raisins",
          "Les raisins de la chance",
          "Las uvas de la suerte"
        ],
        "indices": [
          "Je suis une tradition venue d’Espagne.",
          "À Madrid, on me suit en regardant l’horloge de la Puerta del Sol.",
          "Il faut aller vite pour ne pas prendre de retard.",
          "Je compte autant de fruits qu’il y a de mois dans l’année.",
          "On avale un fruit à chaque coup de minuit.",
          "Je suis faite de petits grains que l’on mange sur douze coups."
        ],
        "anecdote": "Réussir à manger les douze raisins avant la fin des douze coups de minuit porterait chance pour chacun des douze mois de l’année."
      },
      "en": {
        "c": "Tradition",
        "r": "The twelve grapes",
        "a": [
          "12 grapes",
          "Twelve grapes",
          "Grapes of luck",
          "Las uvas de la suerte"
        ],
        "i": [
          "I’m a tradition from Spain.",
          "In Madrid, people follow me while watching the clock of the Puerta del Sol.",
          "You have to be quick so you don’t fall behind.",
          "I count as many fruits as there are months in the year.",
          "You swallow one fruit at each stroke of midnight.",
          "I’m made of small round fruits eaten on twelve strokes."
        ],
        "n": "Managing to eat all twelve grapes before the twelve strokes of midnight are over is said to bring luck for each of the twelve months of the year."
      }
    },
    {
      "fr": {
        "id": "nan27-big-ben",
        "categorie": "Lieu",
        "reponse": "Big Ben",
        "alias": [
          "Big ben",
          "La tour Elizabeth",
          "Elizabeth Tower",
          "L’horloge de Westminster"
        ],
        "indices": [
          "Je suis en réalité le surnom d’une cloche, pas d’une tour.",
          "Ma cloche pèse plus de 13 tonnes.",
          "Je me dresse au bord de la Tamise.",
          "Depuis 2012, ma tour porte le nom d’une reine.",
          "À minuit le 31 décembre, mes coups lancent les feux d’artifice de Londres.",
          "Je suis la célèbre horloge du palais de Westminster."
        ],
        "anecdote": "Le vrai nom de la tour est « Elizabeth Tower » depuis 2012, en l’honneur des 60 ans de règne d’Elizabeth II. « Big Ben » désigne la grosse cloche."
      },
      "en": {
        "c": "Place",
        "r": "Big Ben",
        "a": [
          "Big ben",
          "Elizabeth Tower",
          "The Westminster clock"
        ],
        "i": [
          "I’m actually the nickname of a bell, not of a tower.",
          "My bell weighs more than 13 tonnes.",
          "I stand on the banks of the Thames.",
          "Since 2012, my tower has been named after a queen.",
          "At midnight on December 31st, my chimes start London’s fireworks.",
          "I’m the famous clock of the Palace of Westminster."
        ],
        "n": "Since 2012 the tower has officially been called “Elizabeth Tower”, for Elizabeth II’s 60 years on the throne. “Big Ben” is the name of the great bell."
      }
    },
    {
      "fr": {
        "id": "nan27-boule-times-square",
        "categorie": "Tradition",
        "reponse": "La boule de Times Square",
        "alias": [
          "Boule de Times Square",
          "Times Square",
          "Ball drop",
          "La descente de la boule"
        ],
        "indices": [
          "Je descends une seule fois par an.",
          "Je suis couverte de milliers de triangles en cristal.",
          "Ma première descente date du 31 décembre 1907.",
          "Je glisse le long d’un mât pendant les 60 dernières secondes de l’année.",
          "Des centaines de milliers de personnes me regardent depuis la rue à New York.",
          "Je suis la grosse boule lumineuse qui annonce minuit à Times Square."
        ],
        "anecdote": "La tradition est née en 1907, quand les feux d’artifice ont été interdits sur la place. Elle n’a été interrompue que pendant la Seconde Guerre mondiale."
      },
      "en": {
        "c": "Tradition",
        "r": "The Times Square Ball",
        "a": [
          "Times Square ball",
          "Times Square",
          "Ball drop",
          "The ball drop"
        ],
        "i": [
          "I come down only once a year.",
          "I’m covered in thousands of crystal triangles.",
          "My first descent took place on December 31st, 1907.",
          "I slide down a pole during the last 60 seconds of the year.",
          "Hundreds of thousands of people watch me from the street in New York.",
          "I’m the big glowing ball that marks midnight in Times Square."
        ],
        "n": "The tradition began in 1907, after fireworks were banned in the square. It has only been interrupted during the Second World War."
      }
    },
    {
      "fr": {
        "id": "nan27-hogmanay",
        "categorie": "Fête",
        "reponse": "Hogmanay",
        "alias": [
          "Hogmanay",
          "Le Nouvel an écossais",
          "Hogmanee"
        ],
        "indices": [
          "Mon nom ne ressemble à aucun autre mot anglais.",
          "Je dure souvent plusieurs jours.",
          "Chez moi, le premier visiteur après minuit apporte la chance.",
          "Ce premier visiteur offre parfois du charbon ou du pain.",
          "Édimbourg organise pour moi une immense fête dans la rue.",
          "Je suis le nom du Nouvel an en Écosse."
        ],
        "anecdote": "La coutume du « first-footing » veut que le premier invité qui franchit la porte après minuit porte chance, surtout s’il est grand et brun."
      },
      "en": {
        "c": "Holiday",
        "r": "Hogmanay",
        "a": [
          "Hogmanay",
          "Scottish New Year",
          "Hogmanai"
        ],
        "i": [
          "My name doesn’t look like any other English word.",
          "I often last several days.",
          "At my celebration, the first visitor after midnight brings luck.",
          "That first visitor sometimes brings coal or bread.",
          "Edinburgh throws a huge street party for me.",
          "I’m the name of New Year’s Eve in Scotland."
        ],
        "n": "The “first-footing” custom says the first guest to cross the threshold after midnight brings luck, especially if they are tall and dark-haired."
      }
    },
    {
      "fr": {
        "id": "nan27-auld-lang-syne",
        "categorie": "Chanson",
        "reponse": "Auld Lang Syne",
        "alias": [
          "Auld lang syne",
          "Ce n’est qu’un au revoir",
          "Ce n'est qu'un au revoir"
        ],
        "indices": [
          "Mon titre veut dire à peu près « le bon vieux temps ».",
          "Mes paroles ont été écrites par le poète Robert Burns.",
          "On me chante en se tenant par les bras croisés.",
          "En France, je suis devenue « Ce n’est qu’un au revoir ».",
          "Dans les pays anglophones, on me chante juste après minuit le 31 décembre.",
          "Je suis la chanson écossaise du Nouvel an."
        ],
        "anecdote": "Robert Burns a envoyé le texte en 1788 en disant l’avoir recueilli auprès d’un vieil homme. Les scouts l’ont fait connaître en France."
      },
      "en": {
        "c": "Song",
        "r": "Auld Lang Syne",
        "a": [
          "Auld lang syne",
          "Old Long Since"
        ],
        "i": [
          "My title roughly means “the good old days”.",
          "My lyrics were written by the poet Robert Burns.",
          "People sing me holding hands with crossed arms.",
          "In France, I became “Ce n’est qu’un au revoir”.",
          "In English-speaking countries, people sing me just after midnight on December 31st.",
          "I’m the Scottish New Year’s song."
        ],
        "n": "Robert Burns sent the text in 1788, saying he had taken it down from an old man. The scouts made it popular in France."
      }
    },
    {
      "fr": {
        "id": "nan27-nouvel-an-chinois",
        "categorie": "Fête",
        "reponse": "Le Nouvel An chinois",
        "alias": [
          "Nouvel an chinois",
          "Nouvel An lunaire",
          "La fête du Printemps",
          "Fête du printemps"
        ],
        "indices": [
          "Ma date change chaque année, entre fin janvier et fin février.",
          "On m’appelle aussi la fête du Printemps.",
          "Les enfants y reçoivent des enveloppes rouges remplies d’argent.",
          "Des dragons et des lions dansent dans les rues.",
          "Chaque année, je change d’animal parmi douze.",
          "Je suis le Nouvel an célébré en Chine."
        ],
        "anecdote": "Selon la légende, le monstre Nian avait peur du bruit et de la couleur rouge. D’où les pétards et les décorations rouges partout."
      },
      "en": {
        "c": "Holiday",
        "r": "Chinese New Year",
        "a": [
          "Lunar New Year",
          "Spring Festival",
          "Chinese new year"
        ],
        "i": [
          "My date changes every year, between late January and late February.",
          "I’m also called the Spring Festival.",
          "Children receive red envelopes filled with money.",
          "Dragons and lions dance in the streets.",
          "Every year, I change animal among twelve.",
          "I’m the New Year celebrated in China."
        ],
        "n": "According to legend, the monster Nian was afraid of noise and of the colour red. Hence firecrackers and red decorations everywhere."
      }
    },
    {
      "fr": {
        "id": "nan27-japon",
        "categorie": "Pays",
        "reponse": "Le Japon",
        "alias": [
          "Japon"
        ],
        "indices": [
          "Chez moi, le 31 décembre s’appelle « Ōmisoka ».",
          "Ce soir-là, on mange de longues nouilles de sarrasin pour une longue vie.",
          "Les cloches des temples y sonnent 108 fois à minuit.",
          "Le 1er janvier, on va prier au sanctuaire pour la première fois de l’année.",
          "On s’y envoie des cartes de vœux qui arrivent toutes le 1er janvier.",
          "Je suis le pays du soleil levant."
        ],
        "anecdote": "Les 108 coups de cloche du « joya no kane » chassent les 108 désirs qui, selon le bouddhisme, tourmentent les humains."
      },
      "en": {
        "c": "Country",
        "r": "Japan",
        "a": [
          "Japan"
        ],
        "i": [
          "In my country, December 31st is called “Ōmisoka”.",
          "That evening, people eat long buckwheat noodles for a long life.",
          "Temple bells ring 108 times at midnight.",
          "On January 1st, people visit a shrine to pray for the first time of the year.",
          "People send greeting cards that all arrive on January 1st.",
          "I’m the Land of the Rising Sun."
        ],
        "n": "The 108 bell strokes of “joya no kane” drive away the 108 worldly desires that, according to Buddhism, torment human beings."
      }
    },
    {
      "fr": {
        "id": "nan27-vienne",
        "categorie": "Lieu",
        "reponse": "Vienne",
        "alias": [
          "Vienne",
          "Wien",
          "Le concert de Vienne",
          "Concert du Nouvel An de Vienne"
        ],
        "indices": [
          "Mon orchestre philharmonique joue chaque 1er janvier.",
          "Ce concert est diffusé à la télévision dans des dizaines de pays.",
          "On y entend surtout des valses de la famille Strauss.",
          "Le public y tape dans ses mains sur la « Marche de Radetzky ».",
          "Le Danube traverse ma ville.",
          "Je suis la capitale de l’Autriche."
        ],
        "anecdote": "Le concert du Nouvel An se joue dans la grande salle dorée du Musikverein. Les billets sont tirés au sort, tant la demande est forte."
      },
      "en": {
        "c": "Place",
        "r": "Vienna",
        "a": [
          "Vienna",
          "Wien",
          "Vienna New Year’s Concert"
        ],
        "i": [
          "My philharmonic orchestra plays every January 1st.",
          "This concert is broadcast on TV in dozens of countries.",
          "You mostly hear waltzes by the Strauss family.",
          "The audience claps along to the “Radetzky March”.",
          "The Danube flows through my city.",
          "I’m the capital of Austria."
        ],
        "n": "The New Year’s Concert takes place in the golden hall of the Musikverein. Tickets are drawn by lot because demand is so high."
      }
    },
    {
      "fr": {
        "id": "nan27-galette-des-rois",
        "categorie": "Plat",
        "reponse": "La galette des rois",
        "alias": [
          "Galette des rois",
          "La galette",
          "Galette"
        ],
        "indices": [
          "On me partage au début du mois de janvier.",
          "Je fête l’Épiphanie, le 6 janvier.",
          "Le plus jeune se cache sous la table pour désigner les parts.",
          "Dans le Sud, je prends souvent la forme d’une brioche en couronne.",
          "Je cache une petite fève.",
          "Celui qui trouve la fève devient roi et porte une couronne."
        ],
        "anecdote": "Dans le nord de la France, la galette est fourrée à la frangipane. Dans le Sud, on préfère souvent la brioche des rois aux fruits confits."
      },
      "en": {
        "c": "Dish",
        "r": "King cake",
        "a": [
          "Galette des rois",
          "King’s cake",
          "Three Kings cake"
        ],
        "i": [
          "People share me at the start of January.",
          "I celebrate Epiphany, on January 6th.",
          "The youngest hides under the table to decide who gets each slice.",
          "In the south of France, I’m often a ring-shaped brioche.",
          "I hide a little charm called a “fève”.",
          "Whoever finds the charm becomes king and wears a crown."
        ],
        "n": "In northern France the cake is filled with frangipane. In the south, people often prefer a brioche ring topped with candied fruit."
      }
    },
    {
      "fr": {
        "id": "nan27-champagne",
        "categorie": "Boisson",
        "reponse": "Le champagne",
        "alias": [
          "Champagne"
        ],
        "indices": [
          "Je viens d’une région du nord-est de la France.",
          "Seuls les vins de cette région ont droit à mon nom.",
          "Je suis plein de petites bulles.",
          "Ma bouteille est sous une forte pression.",
          "Mon bouchon saute souvent au moment de trinquer.",
          "Je suis le vin pétillant des grandes fêtes."
        ],
        "anecdote": "Dans une bouteille de champagne, la pression est d’environ 6 bars, soit trois fois celle d’un pneu de voiture."
      },
      "en": {
        "c": "Drink",
        "r": "Champagne",
        "a": [
          "Champagne"
        ],
        "i": [
          "I come from a region in north-eastern France.",
          "Only wines from that region may bear my name.",
          "I’m full of tiny bubbles.",
          "My bottle is under high pressure.",
          "My cork often pops when it’s time to toast.",
          "I’m the sparkling wine of big celebrations."
        ],
        "n": "The pressure inside a champagne bottle is about 6 bar, roughly three times that of a car tyre."
      }
    },
    {
      "fr": {
        "id": "nan27-feu-artifice",
        "categorie": "Objet",
        "reponse": "Le feu d’artifice",
        "alias": [
          "Feu d'artifice",
          "Feux d’artifice",
          "Feux d'artifice",
          "Feu d’artifice"
        ],
        "indices": [
          "Je suis né en Chine, grâce à la poudre noire.",
          "Mes couleurs viennent de différents métaux.",
          "On me tire souvent au-dessus de l’eau.",
          "Sydney est l’une des premières grandes villes à m’allumer chaque année.",
          "J’éclaire le ciel au coup de minuit.",
          "Je suis le spectacle de fusées lumineuses des grandes fêtes."
        ],
        "anecdote": "Le rouge vient du strontium, le vert du baryum et le bleu du cuivre. Le bleu est la couleur la plus difficile à réussir."
      },
      "en": {
        "c": "Object",
        "r": "Fireworks",
        "a": [
          "Firework",
          "Fireworks display"
        ],
        "i": [
          "I was born in China, thanks to black powder.",
          "My colours come from different metals.",
          "I’m often launched over water.",
          "Sydney is one of the first big cities to set me off each year.",
          "I light up the sky at the stroke of midnight.",
          "I’m the show of glowing rockets at big celebrations."
        ],
        "n": "Red comes from strontium, green from barium and blue from copper. Blue is the hardest colour to get right."
      }
    },
    {
      "fr": {
        "id": "nan27-resolutions",
        "categorie": "Tradition",
        "reponse": "Les bonnes résolutions",
        "alias": [
          "Bonnes résolutions",
          "Résolutions",
          "Les résolutions"
        ],
        "indices": [
          "Les Babyloniens faisaient déjà des promesses à leurs dieux en début d’année.",
          "Je suis souvent oubliée dès la fin janvier.",
          "Faire plus de sport est l’une de mes plus célèbres.",
          "Arrêter de fumer en fait souvent partie.",
          "On me prend au moment de changer d’année.",
          "Je suis l’ensemble des engagements que l’on se fixe pour la nouvelle année."
        ],
        "anecdote": "Selon plusieurs enquêtes, une grande partie des bonnes résolutions sont abandonnées avant la fin du mois de janvier."
      },
      "en": {
        "c": "Tradition",
        "r": "New Year’s resolutions",
        "a": [
          "Resolutions",
          "New Year resolutions",
          "Resolution"
        ],
        "i": [
          "The Babylonians already made promises to their gods at the start of the year.",
          "I’m often forgotten by the end of January.",
          "Exercising more is one of my most famous kinds.",
          "Quitting smoking is often one of them.",
          "People make me when the year changes.",
          "I’m the set of commitments you make for the new year."
        ],
        "n": "According to several surveys, many New Year’s resolutions are given up before the end of January."
      }
    },
    {
      "fr": {
        "id": "nan27-calendrier-gregorien",
        "categorie": "Objet",
        "reponse": "Le calendrier grégorien",
        "alias": [
          "Calendrier grégorien",
          "Calendrier gregorien",
          "Le calendrier"
        ],
        "indices": [
          "Je porte le nom d’un pape.",
          "J’ai été adopté en 1582.",
          "Pour me mettre en place, on a sauté dix jours d’un coup.",
          "Je prévois une année bissextile presque tous les quatre ans.",
          "Je fais commencer l’année le 1er janvier.",
          "Je suis le calendrier utilisé dans la plupart des pays du monde."
        ],
        "anecdote": "En 1582, le jeudi 4 octobre a été suivi directement du vendredi 15 octobre, pour rattraper le retard du calendrier julien."
      },
      "en": {
        "c": "Object",
        "r": "The Gregorian calendar",
        "a": [
          "Gregorian calendar",
          "The calendar"
        ],
        "i": [
          "I’m named after a pope.",
          "I was adopted in 1582.",
          "To introduce me, ten days were skipped at once.",
          "I add a leap year almost every four years.",
          "I make the year start on January 1st.",
          "I’m the calendar used in most countries of the world."
        ],
        "n": "In 1582, Thursday October 4th was directly followed by Friday October 15th, to catch up with the drift of the Julian calendar."
      }
    },
    {
      "fr": {
        "id": "nan27-janus",
        "categorie": "Personnage",
        "reponse": "Janus",
        "alias": [
          "Janus"
        ],
        "indices": [
          "Je suis un dieu de la Rome antique.",
          "Je veille sur les portes et les passages.",
          "Les portes de mon temple restaient ouvertes en temps de guerre.",
          "J’ai deux visages : l’un regarde le passé, l’autre l’avenir.",
          "Je protège les commencements.",
          "Le mois de janvier porte mon nom."
        ],
        "anecdote": "Janvier vient du latin « Januarius », le mois de Janus. Il a été placé en tête de l’année par les Romains."
      },
      "en": {
        "c": "Character",
        "r": "Janus",
        "a": [
          "Janus"
        ],
        "i": [
          "I’m a god of ancient Rome.",
          "I watch over doors and passages.",
          "The doors of my temple stayed open in times of war.",
          "I have two faces: one looks to the past, the other to the future.",
          "I protect beginnings.",
          "The month of January is named after me."
        ],
        "n": "January comes from the Latin “Januarius”, the month of Janus. The Romans placed it at the start of the year."
      }
    },
    {
      "fr": {
        "id": "nan27-tet",
        "categorie": "Fête",
        "reponse": "Le Têt",
        "alias": [
          "Têt",
          "Tet",
          "Tết",
          "Le Nouvel an vietnamien",
          "Nouvel an vietnamien"
        ],
        "indices": [
          "Mon nom complet veut dire « fête du premier matin ».",
          "Je tombe presque toujours le même jour que le Nouvel an chinois.",
          "On décore les maisons de branches de pêcher ou d’abricotier jaune.",
          "On y prépare un gâteau de riz gluant carré, enveloppé de feuilles.",
          "Je suis la plus grande fête de l’année au Vietnam.",
          "Je suis le Nouvel an vietnamien."
        ],
        "anecdote": "Le bánh chưng, gâteau de riz carré, représenterait la Terre. Sa préparation peut demander une nuit entière de cuisson."
      },
      "en": {
        "c": "Holiday",
        "r": "Tết",
        "a": [
          "Tet",
          "Tết",
          "Vietnamese New Year"
        ],
        "i": [
          "My full name means “festival of the first morning”.",
          "I almost always fall on the same day as Chinese New Year.",
          "Homes are decorated with peach or yellow apricot blossom branches.",
          "People make a square sticky rice cake wrapped in leaves.",
          "I’m the biggest holiday of the year in Vietnam.",
          "I’m the Vietnamese New Year."
        ],
        "n": "The bánh chưng, a square rice cake, is said to represent the Earth. Cooking it can take a whole night."
      }
    },
    {
      "fr": {
        "id": "nan27-norouz",
        "categorie": "Fête",
        "reponse": "Norouz",
        "alias": [
          "Norouz",
          "Nowruz",
          "Nouruz",
          "Le Nouvel an perse",
          "Nouvel an iranien"
        ],
        "indices": [
          "Mon nom veut dire « nouveau jour ».",
          "Je tombe à l’équinoxe de printemps, vers le 20 ou 21 mars.",
          "On me fête depuis plus de 3 000 ans.",
          "Ma table porte sept choses dont le nom commence par la lettre S en persan.",
          "Je suis inscrit au patrimoine immatériel de l’UNESCO.",
          "Je suis le Nouvel an iranien."
        ],
        "anecdote": "La table « Haft-sin » réunit sept éléments, comme l’ail, la pomme ou le vinaigre. Elle est souvent complétée par un miroir et des poissons rouges."
      },
      "en": {
        "c": "Holiday",
        "r": "Nowruz",
        "a": [
          "Norouz",
          "Nowruz",
          "Persian New Year",
          "Iranian New Year"
        ],
        "i": [
          "My name means “new day”.",
          "I fall on the spring equinox, around March 20th or 21st.",
          "I’ve been celebrated for more than 3,000 years.",
          "My table holds seven things whose names start with the letter S in Persian.",
          "I’m on UNESCO’s list of intangible cultural heritage.",
          "I’m the Iranian New Year."
        ],
        "n": "The “Haft-sin” table brings together seven items, such as garlic, apples or vinegar. A mirror and goldfish are often added."
      }
    },
    {
      "fr": {
        "id": "nan27-kiribati",
        "categorie": "Lieu",
        "reponse": "Les Kiribati",
        "alias": [
          "Kiribati",
          "Kiritimati",
          "L’île Christmas",
          "Île Christmas"
        ],
        "indices": [
          "Je suis un pays fait d’îles, au milieu du Pacifique.",
          "Je suis à cheval sur l’équateur.",
          "En 1995, j’ai déplacé la ligne de changement de date chez moi.",
          "Mon île de Kiritimati est la première terre habitée à passer à la nouvelle année.",
          "Je fête minuit plus de dix heures avant la France.",
          "Je suis le pays qui entre le premier dans la nouvelle année."
        ],
        "anecdote": "Avant 1995, la ligne de changement de date coupait le pays en deux : ses îles n’étaient pas le même jour. Le pays a choisi de tout mettre du même côté."
      },
      "en": {
        "c": "Place",
        "r": "Kiribati",
        "a": [
          "Kiribati",
          "Kiritimati",
          "Christmas Island"
        ],
        "i": [
          "I’m a country made of islands, in the middle of the Pacific.",
          "I straddle the equator.",
          "In 1995, I moved the International Date Line around my territory.",
          "My island of Kiritimati is the first inhabited land to reach the new year.",
          "I celebrate midnight more than ten hours before France.",
          "I’m the country that enters the new year first."
        ],
        "n": "Before 1995, the date line cut the country in two: its islands were not on the same day. The country chose to put everything on the same side."
      }
    },
    {
      "fr": {
        "id": "nan27-roch-hachana",
        "categorie": "Fête",
        "reponse": "Roch Hachana",
        "alias": [
          "Roch Hachana",
          "Rosh Hashana",
          "Rosh Hashanah",
          "Le Nouvel an juif",
          "Nouvel an juif"
        ],
        "indices": [
          "Mon nom veut dire « tête de l’année » en hébreu.",
          "Je tombe en septembre ou en octobre.",
          "On y fait sonner une corne de bélier, le shofar.",
          "On y trempe des morceaux de pomme dans du miel.",
          "C’est pour souhaiter une année douce.",
          "Je suis le Nouvel an juif."
        ],
        "anecdote": "La pomme trempée dans le miel exprime le vœu d’une « année douce ». On mange aussi parfois une grenade, pour souhaiter beaucoup de bonnes actions."
      },
      "en": {
        "c": "Holiday",
        "r": "Rosh Hashanah",
        "a": [
          "Rosh Hashana",
          "Roch Hachana",
          "Jewish New Year"
        ],
        "i": [
          "My name means “head of the year” in Hebrew.",
          "I fall in September or October.",
          "A ram’s horn called the shofar is blown.",
          "People dip pieces of apple in honey.",
          "It’s to wish for a sweet year.",
          "I’m the Jewish New Year."
        ],
        "n": "Apple dipped in honey expresses the wish for a “sweet year”. Some people also eat a pomegranate, to wish for many good deeds."
      }
    },
    {
      "fr": {
        "id": "nan27-gui",
        "categorie": "Nature",
        "reponse": "Le gui",
        "alias": [
          "Gui",
          "Une branche de gui"
        ],
        "indices": [
          "Je pousse sur les branches d’autres arbres, sans toucher le sol.",
          "Mes petites boules sont blanches et collantes.",
          "Les druides me cueillaient avec une serpe d’or, raconte Pline l’Ancien.",
          "On m’accroche au-dessus des portes en fin d’année.",
          "En France, on s’embrasse sous moi à minuit le 31 décembre.",
          "On dit « Au … l’an neuf » pour me souhaiter une bonne année."
        ],
        "anecdote": "L’expression « Au gui l’an neuf » remonterait aux Gaulois. Le gui reste vert en hiver, ce qui en faisait un symbole de vie."
      },
      "en": {
        "c": "Nature",
        "r": "Mistletoe",
        "a": [
          "Mistletoe",
          "A sprig of mistletoe"
        ],
        "i": [
          "I grow on the branches of other trees, without touching the ground.",
          "My little berries are white and sticky.",
          "Druids picked me with a golden sickle, says Pliny the Elder.",
          "People hang me above doors at the end of the year.",
          "In France, people kiss under me at midnight on December 31st.",
          "The French say “Au gui l’an neuf” to wish a happy new year."
        ],
        "n": "The French saying “Au gui l’an neuf” is said to date back to the Gauls. Mistletoe stays green in winter, which made it a symbol of life."
      }
    }
  ]
};

// Le grand froid (janvier 2027) : skin « skieur » à gagner
const HIVER_2027 = {
  "id": "hiver-2027",
  "debut": "2027-01-08",
  "fin": "2027-01-31",
  "emoji": "❄️",
  "couleur": "#4FA3E0",
  "titre": {
    "fr": "Le grand froid",
    "en": "The Big Freeze"
  },
  "description": {
    "fr": "20 animaux, lieux, sports et plats de l’hiver à deviner, de la banquise aux pistes de ski. Termine-les tous pour gagner le skieur !",
    "en": "20 winter animals, places, sports and dishes to guess, from the sea ice to the ski slopes. Finish them all to win the skier!"
  },
  "etapes": [
    {
      "fr": {
        "id": "hiv27-banquise",
        "categorie": "Nature",
        "reponse": "La banquise",
        "alias": [
          "Banquise",
          "La glace de mer"
        ],
        "indices": [
          "Je suis faite d’eau salée, et pourtant je suis solide.",
          "Je flotte, mais je ne suis pas un bateau.",
          "Je grandis en hiver et je fonds en partie en été.",
          "Les phoques se reposent sur moi.",
          "L’ours polaire a besoin de moi pour chasser.",
          "Je suis la couche de mer gelée qui recouvre l’océan Arctique."
        ],
        "anecdote": "Contrairement aux icebergs, qui viennent des glaciers et sont faits d’eau douce, la banquise est de l’eau de mer gelée. Elle rétrécit avec le réchauffement du climat."
      },
      "en": {
        "c": "Nature",
        "r": "Sea ice",
        "a": [
          "Pack ice",
          "The ice pack"
        ],
        "i": [
          "I’m made of salt water, and yet I’m solid.",
          "I float, but I’m not a boat.",
          "I grow in winter and partly melt in summer.",
          "Seals rest on me.",
          "Polar bears need me to hunt.",
          "I’m the layer of frozen sea covering the Arctic Ocean."
        ],
        "n": "Unlike icebergs, which break off glaciers and are made of fresh water, sea ice is frozen seawater. It is shrinking as the climate warms."
      }
    },
    {
      "fr": {
        "id": "hiv27-igloo",
        "categorie": "Habitat",
        "reponse": "L’igloo",
        "alias": [
          "Igloo",
          "Un igloo",
          "Iglou"
        ],
        "indices": [
          "Mon nom veut simplement dire « maison » dans une langue du Grand Nord.",
          "On me construit en quelques heures seulement.",
          "Je suis fait de blocs taillés et posés en spirale.",
          "Dedans, il fait bien plus chaud que dehors.",
          "J’abritais les chasseurs inuits pendant leurs voyages.",
          "Je suis une maison ronde en blocs de neige."
        ],
        "anecdote": "Un igloo bien construit peut garder l’intérieur autour de 0 °C, voire plus, alors qu’il fait −40 °C dehors : la neige est un très bon isolant."
      },
      "en": {
        "c": "Home",
        "r": "The igloo",
        "a": [
          "Igloo",
          "An igloo",
          "Iglu"
        ],
        "i": [
          "My name simply means “house” in a language of the far North.",
          "I can be built in just a few hours.",
          "I’m made of cut blocks laid in a spiral.",
          "Inside, it’s much warmer than outside.",
          "I sheltered Inuit hunters on their journeys.",
          "I’m a round house made of snow blocks."
        ],
        "n": "A well-built igloo can stay around 0 °C or warmer inside while it’s −40 °C outside: snow is a very good insulator."
      }
    },
    {
      "fr": {
        "id": "hiv27-pole-nord",
        "categorie": "Lieu",
        "reponse": "Le pôle Nord",
        "alias": [
          "Pôle Nord",
          "Le pôle Nord géographique"
        ],
        "indices": [
          "Sous moi, il n’y a pas de terre, seulement de l’eau.",
          "Chez moi, le soleil ne se couche pas pendant des mois en été.",
          "Puis il ne se lève pas pendant des mois en hiver.",
          "De chez moi, toutes les directions mènent vers le sud.",
          "On dit que le Père Noël y a son atelier.",
          "Je suis le point le plus au nord de la Terre."
        ],
        "anecdote": "Le pôle Nord se trouve au milieu de l’océan Arctique, recouvert de glace qui dérive. Le pôle Sud, lui, est posé sur un continent : l’Antarctique."
      },
      "en": {
        "c": "Place",
        "r": "The North Pole",
        "a": [
          "North Pole",
          "The geographic North Pole"
        ],
        "i": [
          "Under me there’s no land, only water.",
          "Here, the sun doesn’t set for months in summer.",
          "Then it doesn’t rise for months in winter.",
          "From here, every direction leads south.",
          "Santa Claus is said to have his workshop here.",
          "I’m the northernmost point on Earth."
        ],
        "n": "The North Pole lies in the middle of the Arctic Ocean, covered with drifting ice. The South Pole, by contrast, sits on a continent: Antarctica."
      }
    },
    {
      "fr": {
        "id": "hiv27-inuits",
        "categorie": "Peuple",
        "reponse": "Les Inuits",
        "alias": [
          "Inuits",
          "Inuit",
          "Les Inuit"
        ],
        "indices": [
          "Nous vivons au Canada, au Groenland et en Alaska.",
          "Les mots « kayak » et « anorak » viennent de nos langues.",
          "Nous chassons le phoque et la baleine depuis des siècles.",
          "Nos chiens tiraient nos traîneaux sur la glace.",
          "Nos chasseurs construisaient des igloos pendant leurs voyages.",
          "Nous sommes le peuple du Grand Nord, de l’Arctique."
        ],
        "anecdote": "Notre nom veut dire « les êtres humains » dans notre langue, l’inuktitut. Au Canada, un territoire nous est réservé : le Nunavut, qui veut dire « notre terre »."
      },
      "en": {
        "c": "People",
        "r": "The Inuit",
        "a": [
          "Inuit",
          "Inuits"
        ],
        "i": [
          "We live in Canada, Greenland and Alaska.",
          "The words “kayak” and “anorak” come from our languages.",
          "We’ve hunted seals and whales for centuries.",
          "Our dogs pulled our sleds across the ice.",
          "Our hunters built igloos on their journeys.",
          "We’re the people of the far North, the Arctic."
        ],
        "n": "Our name means “the people” in our language, Inuktitut. In Canada we have our own territory, Nunavut, which means “our land”."
      }
    },
    {
      "fr": {
        "id": "hiv27-amundsen",
        "categorie": "Personnage",
        "reponse": "Roald Amundsen",
        "alias": [
          "Amundsen"
        ],
        "indices": [
          "Je suis né en Norvège en 1872.",
          "J’ai été le premier à traverser le passage du Nord-Ouest en bateau.",
          "J’ai fait confiance aux chiens de traîneau plutôt qu’aux poneys.",
          "J’ai gagné une course célèbre contre l’Anglais Robert Scott.",
          "Le 14 décembre 1911, j’ai planté mon drapeau au bout du monde.",
          "Je suis l’explorateur arrivé le premier au pôle Sud."
        ],
        "anecdote": "Amundsen a disparu en 1928 dans l’Arctique, en avion, alors qu’il partait au secours d’un autre explorateur, l’Italien Umberto Nobile."
      },
      "en": {
        "c": "Person",
        "r": "Roald Amundsen",
        "a": [
          "Amundsen"
        ],
        "i": [
          "I was born in Norway in 1872.",
          "I was the first to sail through the Northwest Passage.",
          "I trusted sled dogs rather than ponies.",
          "I won a famous race against Englishman Robert Scott.",
          "On 14 December 1911, I planted my flag at the bottom of the world.",
          "I’m the explorer who first reached the South Pole."
        ],
        "n": "Amundsen vanished in the Arctic in 1928, in a plane, while flying to rescue another explorer, the Italian Umberto Nobile."
      }
    },
    {
      "fr": {
        "id": "hiv27-renne",
        "categorie": "Animal",
        "reponse": "Le renne",
        "alias": [
          "Renne",
          "Les rennes",
          "Caribou",
          "Le caribou"
        ],
        "indices": [
          "En Amérique du Nord, on m’appelle caribou.",
          "Chez moi, même les femelles portent des bois.",
          "Mes sabots s’écartent pour ne pas m’enfoncer dans la neige.",
          "Les Samis de Laponie m’élèvent depuis très longtemps.",
          "Rodolphe, au nez rouge, est le plus célèbre d’entre nous.",
          "Je tire le traîneau du Père Noël."
        ],
        "anecdote": "Le renne est le seul cervidé dont les femelles ont aussi des bois. Ses yeux changent même de couleur avec les saisons : dorés en été, bleus en hiver."
      },
      "en": {
        "c": "Animal",
        "r": "The reindeer",
        "a": [
          "Reindeer",
          "Caribou",
          "The caribou"
        ],
        "i": [
          "In North America, I’m called a caribou.",
          "In my species, even the females have antlers.",
          "My hooves spread out so I don’t sink into the snow.",
          "The Sámi of Lapland have herded me for a very long time.",
          "Rudolph, with his red nose, is the most famous of us.",
          "I pull Santa’s sleigh."
        ],
        "n": "The reindeer is the only deer whose females also grow antlers. Its eyes even change colour with the seasons: golden in summer, blue in winter."
      }
    },
    {
      "fr": {
        "id": "hiv27-flocon",
        "categorie": "Nature",
        "reponse": "Le flocon de neige",
        "alias": [
          "Flocon de neige",
          "Flocon",
          "Un flocon"
        ],
        "indices": [
          "Je nais autour d’un minuscule grain de poussière, très haut dans le ciel.",
          "On dit que deux d’entre nous ne sont jamais tout à fait pareils.",
          "J’ai presque toujours six branches.",
          "Je fonds dès que je tombe sur ta main.",
          "Les enfants essaient de m’attraper avec la langue.",
          "Je tombe du ciel en hiver, tout blanc et tout léger."
        ],
        "anecdote": "Un fermier américain, Wilson Bentley, a été le premier à photographier un flocon au microscope, en 1885. Il en a photographié plus de 5 000 dans sa vie."
      },
      "en": {
        "c": "Nature",
        "r": "The snowflake",
        "a": [
          "Snowflake",
          "A snowflake"
        ],
        "i": [
          "I form around a tiny speck of dust, high up in the sky.",
          "They say no two of us are ever exactly alike.",
          "I almost always have six arms.",
          "I melt as soon as I land on your hand.",
          "Children try to catch me on their tongues.",
          "I fall from the sky in winter, all white and light."
        ],
        "n": "An American farmer, Wilson Bentley, was the first to photograph a snowflake under a microscope, in 1885. He photographed over 5,000 in his lifetime."
      }
    },
    {
      "fr": {
        "id": "hiv27-husky",
        "categorie": "Animal",
        "reponse": "Le husky",
        "alias": [
          "Husky",
          "Le husky sibérien",
          "Husky sibérien"
        ],
        "indices": [
          "Mes ancêtres vivaient avec un peuple de Sibérie.",
          "Mes yeux sont souvent bleus, parfois un de chaque couleur.",
          "Je supporte des froids de −50 °C.",
          "Je hurle plus souvent que j’aboie.",
          "En 1925, l’un d’entre nous, Balto, a aidé à apporter un médicament à une ville d’Alaska.",
          "Je suis un chien qui tire les traîneaux sur la neige."
        ],
        "anecdote": "En 1925, des équipes de chiens de traîneau ont parcouru plus de 1 000 kilomètres en cinq jours pour apporter un sérum à la ville de Nome, en Alaska, frappée par la diphtérie."
      },
      "en": {
        "c": "Animal",
        "r": "The husky",
        "a": [
          "Husky",
          "The Siberian husky",
          "Siberian husky"
        ],
        "i": [
          "My ancestors lived with a people in Siberia.",
          "My eyes are often blue, sometimes one of each colour.",
          "I can bear temperatures of −50 °C.",
          "I howl more often than I bark.",
          "In 1925, one of us, Balto, helped bring medicine to a town in Alaska.",
          "I’m a dog that pulls sleds over the snow."
        ],
        "n": "In 1925, sled dog teams covered over 1,000 kilometres in five days to bring serum to the town of Nome, Alaska, hit by diphtheria."
      }
    },
    {
      "fr": {
        "id": "hiv27-yeti",
        "categorie": "Légende",
        "reponse": "Le yéti",
        "alias": [
          "Yéti",
          "Yeti",
          "L’abominable homme des neiges"
        ],
        "indices": [
          "Personne n’a jamais pu prouver que j’existe.",
          "Des alpinistes ont photographié d’énormes empreintes qu’on m’a attribuées.",
          "Je vivrais dans les montagnes de l’Himalaya.",
          "Tintin part à ma recherche au Tibet.",
          "On m’imagine grand, poilu et tout blanc.",
          "On m’appelle aussi « l’abominable homme des neiges »."
        ],
        "anecdote": "Des scientifiques ont analysé des poils et des os présentés comme venant du yéti : ils appartenaient surtout à des ours de l’Himalaya."
      },
      "en": {
        "c": "Legend",
        "r": "The yeti",
        "a": [
          "Yeti",
          "The Abominable Snowman"
        ],
        "i": [
          "No one has ever proved I exist.",
          "Climbers have photographed huge footprints said to be mine.",
          "I’m said to live in the Himalayas.",
          "Tintin goes looking for me in Tibet.",
          "People imagine me tall, hairy and all white.",
          "I’m also called “the Abominable Snowman”."
        ],
        "n": "Scientists have analysed hair and bones said to come from the yeti: they mostly belonged to Himalayan bears."
      }
    },
    {
      "fr": {
        "id": "hiv27-harfang",
        "categorie": "Animal",
        "reponse": "Le harfang des neiges",
        "alias": [
          "Harfang des neiges",
          "Harfang",
          "La chouette des neiges"
        ],
        "indices": [
          "Je suis l’oiseau emblème du Québec.",
          "Je chasse aussi bien le jour que la nuit.",
          "Je me nourris surtout de lemmings.",
          "Mes plumes couvrent même mes pattes, comme des chaussons.",
          "Dans Harry Potter, je m’appelle Hedwige.",
          "Je suis une grande chouette blanche de l’Arctique."
        ],
        "anecdote": "L’été, dans l’Arctique, il fait jour presque tout le temps : le harfang a donc appris à chasser en plein jour, contrairement à la plupart des chouettes."
      },
      "en": {
        "c": "Animal",
        "r": "The snowy owl",
        "a": [
          "Snowy owl"
        ],
        "i": [
          "I’m the official bird of Quebec.",
          "I hunt by day as well as by night.",
          "I feed mainly on lemmings.",
          "Feathers cover even my feet, like slippers.",
          "In Harry Potter, my name is Hedwig.",
          "I’m a big white owl from the Arctic."
        ],
        "n": "In the Arctic summer, it’s light almost all the time, so the snowy owl learned to hunt in broad daylight, unlike most owls."
      }
    },
    {
      "fr": {
        "id": "hiv27-bonhomme-neige",
        "categorie": "Tradition",
        "reponse": "Le bonhomme de neige",
        "alias": [
          "Bonhomme de neige",
          "Un bonhomme de neige"
        ],
        "indices": [
          "Je ne vis que quelques jours, parfois quelques heures.",
          "On me fabrique en roulant des boules de plus en plus grosses.",
          "Mes yeux et mes boutons sont souvent des cailloux ou du charbon.",
          "Mon nez est une carotte.",
          "Dans « La Reine des neiges », je m’appelle Olaf.",
          "On me construit dans le jardin quand il a neigé."
        ],
        "anecdote": "Le record est une « bonne femme » de neige de plus de 37 mètres de haut, construite en 2008 dans le Maine, aux États-Unis."
      },
      "en": {
        "c": "Tradition",
        "r": "The snowman",
        "a": [
          "Snowman",
          "A snowman"
        ],
        "i": [
          "I only live a few days, sometimes a few hours.",
          "I’m made by rolling bigger and bigger balls.",
          "My eyes and buttons are often pebbles or coal.",
          "My nose is a carrot.",
          "In “Frozen”, my name is Olaf.",
          "People build me in the garden after it snows."
        ],
        "n": "The record is a snow-woman over 37 metres high, built in 2008 in Maine, in the United States."
      }
    },
    {
      "fr": {
        "id": "hiv27-luge",
        "categorie": "Sport",
        "reponse": "La luge",
        "alias": [
          "Luge",
          "Une luge"
        ],
        "indices": [
          "Je suis un sport olympique où l’on dépasse les 130 km/h.",
          "Dans ce sport, on descend couché sur le dos, les pieds en avant.",
          "On me dirige avec les jambes et les épaules.",
          "Je n’ai ni moteur ni pédales.",
          "Les enfants me tirent en haut de la pente avant de redescendre.",
          "Je suis un petit traîneau pour glisser sur la neige."
        ],
        "anecdote": "En compétition, les lugeurs descendent un couloir de glace en virages. Les meilleurs se départagent au millième de seconde."
      },
      "en": {
        "c": "Sport",
        "r": "The sledge",
        "a": [
          "Sled",
          "Sledge",
          "Luge",
          "Toboggan"
        ],
        "i": [
          "I’m an Olympic sport where riders top 130 km/h.",
          "In that sport, you go down lying on your back, feet first.",
          "I’m steered with the legs and shoulders.",
          "I have no engine and no pedals.",
          "Children drag me up the slope before sliding back down.",
          "I’m a small sled for sliding on snow."
        ],
        "n": "In competition, lugers race down an icy track full of bends. The best are separated by thousandths of a second."
      }
    },
    {
      "fr": {
        "id": "hiv27-raquettes",
        "categorie": "Objet",
        "reponse": "Les raquettes à neige",
        "alias": [
          "Raquettes à neige",
          "Raquettes",
          "Les raquettes"
        ],
        "indices": [
          "Les peuples amérindiens m’utilisaient bien avant le ski.",
          "Autrefois, j’étais faite de bois et de lanières tressées.",
          "Je répartis ton poids sur une grande surface.",
          "Grâce à moi, tu ne t’enfonces pas dans la neige fraîche.",
          "On m’attache sous les chaussures pour randonner en hiver.",
          "Je porte le même nom qu’un objet de tennis."
        ],
        "anecdote": "Plus la surface est grande, moins on s’enfonce : c’est le même principe que les larges pattes du lynx ou du lièvre variable."
      },
      "en": {
        "c": "Object",
        "r": "Snowshoes",
        "a": [
          "Snowshoe",
          "Snow shoes"
        ],
        "i": [
          "Native American peoples used me long before skis.",
          "In the past, I was made of wood and woven strips.",
          "I spread your weight over a large surface.",
          "Thanks to me, you don’t sink into fresh snow.",
          "I’m strapped under your boots for winter hikes.",
          "My shape looks a bit like a tennis racket."
        ],
        "n": "The bigger the surface, the less you sink: it’s the same idea as the wide paws of the lynx or the mountain hare."
      }
    },
    {
      "fr": {
        "id": "hiv27-biathlon",
        "categorie": "Sport",
        "reponse": "Le biathlon",
        "alias": [
          "Biathlon"
        ],
        "indices": [
          "Mon nom veut dire « deux épreuves ».",
          "Je viens de l’entraînement des soldats en Scandinavie.",
          "Il faut calmer son cœur très vite pour viser juste.",
          "Chaque cible ratée oblige à faire un tour de pénalité.",
          "Le Français Martin Fourcade en est une légende.",
          "Je mélange ski de fond et tir à la carabine."
        ],
        "anecdote": "Les biathlètes tirent sur des cibles à 50 mètres, couchés ou debout. Celles du tir couché ne font que 4,5 centimètres de diamètre."
      },
      "en": {
        "c": "Sport",
        "r": "Biathlon",
        "a": [
          "The biathlon"
        ],
        "i": [
          "My name means “two contests”.",
          "I come from soldiers’ training in Scandinavia.",
          "You have to calm your heart quickly to aim well.",
          "Every missed target means a penalty loop.",
          "Frenchman Martin Fourcade is one of my legends.",
          "I combine cross-country skiing and rifle shooting."
        ],
        "n": "Biathletes shoot at targets 50 metres away, lying down or standing. The prone targets are only 4.5 centimetres across."
      }
    },
    {
      "fr": {
        "id": "hiv27-patinage-artistique",
        "categorie": "Sport",
        "reponse": "Le patinage artistique",
        "alias": [
          "Patinage artistique",
          "Le patinage"
        ],
        "indices": [
          "Mes figures s’appellent axel, salchow ou lutz.",
          "Les juges notent la technique et la beauté.",
          "On s’y entraîne souvent dès l’âge de quatre ou cinq ans.",
          "Surya Bonaly y a fait un salto arrière aux Jeux de 1998.",
          "On le pratique seul, en couple ou en danse.",
          "On y danse et on y saute sur la glace, avec des patins."
        ],
        "anecdote": "Le salto arrière est interdit en compétition depuis 1976. Surya Bonaly l’a quand même fait aux Jeux olympiques de 1998, en le réussissant sur une seule lame."
      },
      "en": {
        "c": "Sport",
        "r": "Figure skating",
        "a": [
          "Figure skating",
          "Skating"
        ],
        "i": [
          "My moves are called axel, salchow or lutz.",
          "Judges score both technique and beauty.",
          "Many start training at four or five years old.",
          "Surya Bonaly did a backflip at the 1998 Games.",
          "It’s done solo, in pairs or as ice dance.",
          "You dance and jump on the ice, wearing skates."
        ],
        "n": "The backflip has been banned in competition since 1976. Surya Bonaly did one anyway at the 1998 Olympics, landing it on a single blade."
      }
    },
    {
      "fr": {
        "id": "hiv27-siberie",
        "categorie": "Lieu",
        "reponse": "La Sibérie",
        "alias": [
          "Sibérie"
        ],
        "indices": [
          "Je couvre une immense partie de la Russie, en Asie.",
          "Le lac Baïkal se trouve chez moi.",
          "Le train Transsibérien me traverse sur des milliers de kilomètres.",
          "Mon village d’Oïmiakon est l’un des plus froids du monde habité.",
          "On envoyait autrefois les prisonniers chez moi.",
          "Je suis la grande région glacée de la Russie, à l’est de l’Oural."
        ],
        "anecdote": "À Oïmiakon, on a mesuré environ −68 °C. Les élèves n’y restent chez eux que lorsqu’il fait moins de −52 °C."
      },
      "en": {
        "c": "Place",
        "r": "Siberia",
        "a": [
          "Siberia"
        ],
        "i": [
          "I cover a huge part of Russia, in Asia.",
          "Lake Baikal is here.",
          "The Trans-Siberian train crosses me for thousands of kilometres.",
          "My village of Oymyakon is one of the coldest inhabited places on Earth.",
          "Prisoners used to be sent here.",
          "I’m Russia’s great frozen region, east of the Urals."
        ],
        "n": "In Oymyakon, about −68 °C has been recorded. Pupils there only stay home when it drops below −52 °C."
      }
    },
    {
      "fr": {
        "id": "hiv27-chamonix",
        "categorie": "Lieu",
        "reponse": "Chamonix",
        "alias": [
          "Chamonix-Mont-Blanc"
        ],
        "indices": [
          "Je suis une ville de Haute-Savoie.",
          "Un téléphérique me relie à l’Aiguille du Midi.",
          "La Mer de Glace est tout près de chez moi.",
          "J’ai accueilli les tout premiers Jeux olympiques d’hiver, en 1924.",
          "Je suis au pied du plus haut sommet des Alpes.",
          "On me surnomme la capitale mondiale de l’alpinisme."
        ],
        "anecdote": "Les Jeux de 1924 ont d’abord été appelés « Semaine internationale des sports d’hiver ». C’est seulement après qu’ils ont été reconnus comme les premiers Jeux d’hiver."
      },
      "en": {
        "c": "Place",
        "r": "Chamonix",
        "a": [
          "Chamonix-Mont-Blanc"
        ],
        "i": [
          "I’m a town in the French Alps, in Haute-Savoie.",
          "A cable car links me to the Aiguille du Midi.",
          "The Mer de Glace glacier is close by.",
          "I hosted the very first Winter Olympics, in 1924.",
          "I’m at the foot of the highest peak in the Alps.",
          "I’m nicknamed the world capital of mountaineering."
        ],
        "n": "The 1924 Games were first called “International Winter Sports Week”. Only later were they recognised as the first Winter Olympics."
      }
    },
    {
      "fr": {
        "id": "hiv27-avalanche",
        "categorie": "Nature",
        "reponse": "L’avalanche",
        "alias": [
          "Avalanche",
          "Une avalanche"
        ],
        "indices": [
          "Un simple skieur peut suffire à me déclencher.",
          "On me provoque parfois exprès, avec des explosifs, pour éviter un accident.",
          "Un drapeau à damier jaune et noir prévient du danger que je représente.",
          "Un appareil, le DVA, aide à retrouver les personnes que j’ai ensevelies.",
          "Je peux dévaler une pente à plus de 100 km/h.",
          "Je suis une énorme masse de neige qui glisse de la montagne."
        ],
        "anecdote": "Sur les pistes, un risque d’avalanche est noté de 1 à 5. Les pisteurs déclenchent souvent de petites avalanches tôt le matin pour sécuriser le domaine."
      },
      "en": {
        "c": "Nature",
        "r": "The avalanche",
        "a": [
          "Avalanche",
          "An avalanche"
        ],
        "i": [
          "A single skier can be enough to set me off.",
          "I’m sometimes triggered on purpose, with explosives, to prevent accidents.",
          "A yellow and black chequered flag warns of my danger.",
          "A transceiver helps find the people I’ve buried.",
          "I can race down a slope at over 100 km/h.",
          "I’m a huge mass of snow sliding down a mountain."
        ],
        "n": "Avalanche risk is rated from 1 to 5. Ski patrollers often set off small avalanches early in the morning to make the slopes safe."
      }
    },
    {
      "fr": {
        "id": "hiv27-tartiflette",
        "categorie": "Cuisine",
        "reponse": "La tartiflette",
        "alias": [
          "Tartiflette"
        ],
        "indices": [
          "Mon nom vient d’un mot savoyard qui veut dire pomme de terre.",
          "Je suis une recette assez récente, inventée dans les années 1980.",
          "On m’a créée pour faire vendre plus de fromage.",
          "On me cuit au four dans un grand plat.",
          "Je contiens des pommes de terre, des lardons et des oignons.",
          "Je suis gratinée avec un reblochon entier."
        ],
        "anecdote": "La « tartifla » veut dire pomme de terre en savoyard. Le plat a été popularisé dans les années 1980 par les fabricants de reblochon."
      },
      "en": {
        "c": "Food",
        "r": "Tartiflette",
        "a": [
          "Tartiflette"
        ],
        "i": [
          "My name comes from a Savoyard word for potato.",
          "I’m a fairly recent recipe, created in the 1980s.",
          "I was invented to help sell more cheese.",
          "I’m baked in a big dish in the oven.",
          "I contain potatoes, bacon and onions.",
          "I’m topped with a whole Reblochon cheese."
        ],
        "n": "“Tartifla” means potato in the Savoyard dialect. The dish was popularised in the 1980s by Reblochon cheese makers."
      }
    },
    {
      "fr": {
        "id": "hiv27-vin-chaud",
        "categorie": "Boisson",
        "reponse": "Le vin chaud",
        "alias": [
          "Vin chaud"
        ],
        "indices": [
          "Les Romains me préparaient déjà avec des épices.",
          "En Allemagne, on m’appelle Glühwein.",
          "On me sert dans des tasses sur les marchés de Noël.",
          "Je contiens de la cannelle, de l’orange et de l’anis étoilé.",
          "Je suis une boisson pour adultes qui réchauffe en hiver.",
          "Je suis du vin rouge chauffé avec des épices."
        ],
        "anecdote": "En Suède, on boit le « glögg » avec des raisins secs et des amandes. En Alsace, il existe aussi une version au vin blanc."
      },
      "en": {
        "c": "Drink",
        "r": "Mulled wine",
        "a": [
          "Mulled wine",
          "Hot wine",
          "Glühwein"
        ],
        "i": [
          "The Romans already made me with spices.",
          "In Germany I’m called Glühwein.",
          "I’m served in mugs at Christmas markets.",
          "I contain cinnamon, orange and star anise.",
          "I’m a grown-up drink that warms you up in winter.",
          "I’m red wine heated with spices."
        ],
        "n": "In Sweden, people drink “glögg” with raisins and almonds. In Alsace, there’s also a white-wine version."
      }
    }
  ]
};

// Carnavals du monde (février 2027) : skin « arlequin » à gagner
const CARNAVAL_2027 = {
  "id": "carnaval-2027",
  "debut": "2027-02-01",
  "fin": "2027-02-28",
  "emoji": "🎭",
  "couleur": "#9B5DE5",
  "titre": {
    "fr": "Carnavals du monde",
    "en": "Carnivals of the World"
  },
  "description": {
    "fr": "20 carnavals, personnages et traditions à deviner, de Rio à Dunkerque. Termine-les tous pour gagner l’arlequin !",
    "en": "20 carnivals, characters and traditions to guess, from Rio to Dunkirk. Finish them all to win the harlequin!"
  },
  "etapes": [
    {
      "fr": {
        "id": "carn27-rio",
        "categorie": "Fête",
        "reponse": "Le carnaval de Rio",
        "alias": [
          "Carnaval de Rio",
          "Rio",
          "Le carnaval de Rio de Janeiro"
        ],
        "indices": [
          "Je suis souvent présenté comme le plus grand carnaval du monde.",
          "Mon grand défilé se tient dans le Sambodrome, dessiné par l’architecte Oscar Niemeyer.",
          "Des écoles de danse s’y affrontent pour gagner un titre.",
          "Les danseurs portent des costumes à plumes et à paillettes.",
          "On y danse la samba pendant des nuits entières.",
          "Je suis la grande fête du Brésil, au pied du Pain de Sucre."
        ],
        "anecdote": "Pendant le carnaval, plusieurs millions de personnes font la fête dans les rues de Rio. Les écoles de samba préparent leur défilé pendant toute l’année."
      },
      "en": {
        "c": "Festival",
        "r": "The Rio Carnival",
        "a": [
          "Rio Carnival",
          "Rio",
          "The Rio de Janeiro Carnival"
        ],
        "i": [
          "I’m often called the biggest carnival in the world.",
          "My grand parade takes place in the Sambadrome, designed by architect Oscar Niemeyer.",
          "Dance schools compete there for a title.",
          "The dancers wear costumes with feathers and sequins.",
          "People dance the samba for whole nights.",
          "I’m Brazil’s great festival, below Sugarloaf Mountain."
        ],
        "n": "During Carnival, several million people party in Rio’s streets. The samba schools prepare their parade all year long."
      }
    },
    {
      "fr": {
        "id": "carn27-venise",
        "categorie": "Fête",
        "reponse": "Le carnaval de Venise",
        "alias": [
          "Carnaval de Venise"
        ],
        "indices": [
          "Napoléon a fait cesser mes fêtes à la fin du XVIIIe siècle.",
          "Je n’ai vraiment repris vie qu’en 1979.",
          "Mon « vol de l’ange » descend du clocher de la place Saint-Marc.",
          "On se promène chez moi en costumes du XVIIIe siècle.",
          "Mes masques blancs ou dorés cachent tout le visage.",
          "Je suis le carnaval masqué d’une ville sur l’eau, en Italie."
        ],
        "anecdote": "Autrefois, le masque permettait aux Vénitiens de cacher leur rang : un noble et un domestique pouvaient se croiser sans se reconnaître."
      },
      "en": {
        "c": "Festival",
        "r": "The Venice Carnival",
        "a": [
          "Venice Carnival",
          "Carnival of Venice"
        ],
        "i": [
          "Napoleon put a stop to my festivities in the late 18th century.",
          "I only truly came back to life in 1979.",
          "My “Flight of the Angel” descends from the bell tower in St Mark’s Square.",
          "People stroll here in 18th-century costumes.",
          "My white or golden masks hide the whole face.",
          "I’m the masked carnival of an Italian city built on water."
        ],
        "n": "In the past, masks let Venetians hide their rank: a noble and a servant could pass each other without being recognised."
      }
    },
    {
      "fr": {
        "id": "carn27-nice",
        "categorie": "Fête",
        "reponse": "Le carnaval de Nice",
        "alias": [
          "Carnaval de Nice"
        ],
        "indices": [
          "On fête chez moi depuis le Moyen Âge.",
          "Mes chars sont décorés de « grosses têtes » en papier mâché.",
          "À la fin, le roi du carnaval est brûlé sur la plage.",
          "Mes batailles de fleurs ont lieu sur la promenade des Anglais.",
          "Je suis l’un des plus grands carnavals de France.",
          "Je suis la grande fête de février de la Côte d’Azur."
        ],
        "anecdote": "Chaque année, le carnaval de Nice a un thème différent. Les chars sont fabriqués pendant des mois par des familles de « carnavaliers »."
      },
      "en": {
        "c": "Festival",
        "r": "The Nice Carnival",
        "a": [
          "Nice Carnival",
          "Carnival of Nice"
        ],
        "i": [
          "People have celebrated here since the Middle Ages.",
          "My floats are decorated with papier-mâché “big heads”.",
          "At the end, the carnival king is burned on the beach.",
          "My flower battles take place on the Promenade des Anglais.",
          "I’m one of the biggest carnivals in France.",
          "I’m the great February festival of the French Riviera."
        ],
        "n": "Every year the Nice Carnival has a different theme. The floats are built over months by families of float-makers."
      }
    },
    {
      "fr": {
        "id": "carn27-dunkerque",
        "categorie": "Fête",
        "reponse": "Le carnaval de Dunkerque",
        "alias": [
          "Carnaval de Dunkerque"
        ],
        "indices": [
          "Je suis né d’une fête offerte aux pêcheurs avant leur départ pour l’Islande.",
          "Mes fêtards s’appellent les « carnavaleux ».",
          "Ils se serrent en foule pour un « chahut » joyeux.",
          "Les hommes s’y déguisent souvent en femmes, avec des parapluies.",
          "Le maire jette des harengs fumés du balcon de l’hôtel de ville.",
          "Je suis le grand carnaval du port le plus au nord de la France."
        ],
        "anecdote": "Les harengs lancés au carnaval sont emballés dans du plastique. Les attraper porte bonheur, et la foule se bouscule pour en avoir un."
      },
      "en": {
        "c": "Festival",
        "r": "The Dunkirk Carnival",
        "a": [
          "Dunkirk Carnival",
          "Dunkerque Carnival"
        ],
        "i": [
          "I began as a party for fishermen before they sailed for Iceland.",
          "My revellers are called “carnavaleux”.",
          "They squeeze together in a joyful crowd crush.",
          "Men often dress up as women, carrying umbrellas.",
          "The mayor throws smoked herrings from the town hall balcony.",
          "I’m the great carnival of France’s northernmost port."
        ],
        "n": "The herrings thrown at the carnival are wrapped in plastic. Catching one brings good luck, and the crowd jostles to get one."
      }
    },
    {
      "fr": {
        "id": "carn27-binche",
        "categorie": "Fête",
        "reponse": "Le carnaval de Binche",
        "alias": [
          "Carnaval de Binche"
        ],
        "indices": [
          "Je suis une petite ville de Belgique, dans le Hainaut.",
          "L’UNESCO a reconnu mon carnaval comme patrimoine culturel immatériel.",
          "Mes personnages s’appellent les Gilles.",
          "Ils portent des sabots et une ceinture de grelots.",
          "Ils dansent avec d’immenses chapeaux en plumes d’autruche.",
          "Ils lancent des oranges à la foule."
        ],
        "anecdote": "Il ne faut jamais renvoyer une orange lancée par un Gille : c’est un cadeau. Les Gilles portent aussi un masque de cire le matin du Mardi gras."
      },
      "en": {
        "c": "Festival",
        "r": "The Carnival of Binche",
        "a": [
          "Binche Carnival",
          "Carnival of Binche"
        ],
        "i": [
          "I’m a small town in Belgium, in Hainaut.",
          "UNESCO has recognised my carnival as intangible cultural heritage.",
          "My characters are called the Gilles.",
          "They wear clogs and a belt of bells.",
          "They dance in huge ostrich-feather hats.",
          "They throw oranges to the crowd."
        ],
        "n": "You must never throw back an orange given by a Gille: it’s a gift. The Gilles also wear wax masks on the morning of Shrove Tuesday."
      }
    },
    {
      "fr": {
        "id": "carn27-cologne",
        "categorie": "Fête",
        "reponse": "Le carnaval de Cologne",
        "alias": [
          "Carnaval de Cologne"
        ],
        "indices": [
          "Ma saison commence le 11 novembre à 11 h 11.",
          "Mon cri de fête est « Kölle Alaaf ! ».",
          "Un jour, les femmes y coupent les cravates des hommes.",
          "Des tonnes de bonbons sont lancées depuis mes chars.",
          "Mon grand défilé a lieu le lundi avant Mardi gras.",
          "Je suis le plus célèbre carnaval d’Allemagne, au bord du Rhin."
        ],
        "anecdote": "Le jeudi avant le carnaval, la « Weiberfastnacht », les femmes prennent le pouvoir : elles coupent les cravates des hommes qu’elles croisent."
      },
      "en": {
        "c": "Festival",
        "r": "The Cologne Carnival",
        "a": [
          "Cologne Carnival",
          "Carnival of Cologne"
        ],
        "i": [
          "My season starts on 11 November at 11:11.",
          "My party cry is “Kölle Alaaf!”.",
          "One day, women cut off men’s ties.",
          "Tons of sweets are thrown from my floats.",
          "My big parade is on the Monday before Shrove Tuesday.",
          "I’m Germany’s most famous carnival, on the Rhine."
        ],
        "n": "On the Thursday before Carnival, “Weiberfastnacht”, women take over: they cut off the ties of any men they meet."
      }
    },
    {
      "fr": {
        "id": "carn27-nouvelle-orleans",
        "categorie": "Fête",
        "reponse": "Le Mardi gras de La Nouvelle-Orléans",
        "alias": [
          "Mardi gras de La Nouvelle-Orléans",
          "La Nouvelle-Orléans",
          "Mardi gras à La Nouvelle-Orléans"
        ],
        "indices": [
          "Je me fête dans une ville fondée par des Français, aux États-Unis.",
          "Mes couleurs sont le violet, le vert et l’or.",
          "On y lance des colliers de perles depuis les chars.",
          "On y mange un « king cake », cousin de la galette des rois.",
          "Ma devise : « Laissez les bons temps rouler ».",
          "Je suis le grand carnaval de Louisiane, la ville du jazz."
        ],
        "anecdote": "Les défilés sont organisés par des clubs appelés « krewes ». Le violet représente la justice, le vert la foi et l’or le pouvoir."
      },
      "en": {
        "c": "Festival",
        "r": "New Orleans Mardi Gras",
        "a": [
          "Mardi Gras in New Orleans",
          "New Orleans"
        ],
        "i": [
          "I’m celebrated in a US city founded by the French.",
          "My colours are purple, green and gold.",
          "Bead necklaces are thrown from the floats.",
          "People eat “king cake”, a cousin of the French galette des rois.",
          "My motto: “Laissez les bons temps rouler”.",
          "I’m the great carnival of Louisiana, the city of jazz."
        ],
        "n": "The parades are run by clubs called “krewes”. Purple stands for justice, green for faith and gold for power."
      }
    },
    {
      "fr": {
        "id": "carn27-notting-hill",
        "categorie": "Fête",
        "reponse": "Le carnaval de Notting Hill",
        "alias": [
          "Carnaval de Notting Hill",
          "Notting Hill"
        ],
        "indices": [
          "Je suis né dans les années 1960.",
          "J’ai été créé par la communauté venue des Caraïbes.",
          "On y entend des steel drums, des tambours en métal.",
          "D’énormes sound systems font danser la foule.",
          "Je n’ai pas lieu en hiver, mais fin août.",
          "Je suis le grand carnaval des rues de Londres."
        ],
        "anecdote": "C’est l’une des plus grandes fêtes de rue d’Europe : plus d’un million de personnes y viennent certaines années."
      },
      "en": {
        "c": "Festival",
        "r": "The Notting Hill Carnival",
        "a": [
          "Notting Hill Carnival",
          "Notting Hill"
        ],
        "i": [
          "I was born in the 1960s.",
          "I was created by the Caribbean community.",
          "You can hear steel drums there.",
          "Huge sound systems get the crowd dancing.",
          "I don’t take place in winter, but at the end of August.",
          "I’m the great street carnival of London."
        ],
        "n": "It’s one of Europe’s biggest street festivals: over a million people attend in some years."
      }
    },
    {
      "fr": {
        "id": "carn27-quebec",
        "categorie": "Fête",
        "reponse": "Le carnaval de Québec",
        "alias": [
          "Carnaval de Québec",
          "Le Carnaval de Québec"
        ],
        "indices": [
          "Je suis l’un des plus grands carnavals d’hiver du monde.",
          "On y fait des courses en canot sur un fleuve couvert de glace.",
          "On y construit un palais de glace.",
          "Les plus courageux y prennent des bains de neige.",
          "Ma mascotte est un bonhomme de neige avec une ceinture fléchée.",
          "Je suis la grande fête d’hiver d’une ville francophone du Canada."
        ],
        "anecdote": "Ma mascotte, Bonhomme Carnaval, existe depuis 1955. Il habite pendant la fête dans son palais de glace."
      },
      "en": {
        "c": "Festival",
        "r": "The Quebec Winter Carnival",
        "a": [
          "Quebec Winter Carnival",
          "Quebec Carnival",
          "Carnaval de Québec"
        ],
        "i": [
          "I’m one of the biggest winter carnivals in the world.",
          "There are canoe races on a river covered in ice.",
          "An ice palace is built here.",
          "The bravest take snow baths.",
          "My mascot is a snowman with a colourful sash.",
          "I’m the great winter festival of a French-speaking city in Canada."
        ],
        "n": "The mascot, Bonhomme Carnaval, has existed since 1955. During the festival, he lives in his ice palace."
      }
    },
    {
      "fr": {
        "id": "carn27-arlequin",
        "categorie": "Personnage",
        "reponse": "Arlequin",
        "alias": [
          "Arlequin",
          "L’Arlequin"
        ],
        "indices": [
          "Je viens de la commedia dell’arte italienne.",
          "On dit que mes ancêtres venaient de Bergame.",
          "Je suis un valet malin, farceur et toujours affamé.",
          "Je porte un petit masque noir et une batte.",
          "Mon costume est fait de losanges de toutes les couleurs.",
          "Mon nom sert aussi à dire qu’un habit est très bariolé."
        ],
        "anecdote": "Une légende raconte que son costume était fait de bouts de tissu donnés par ses amis, car il était trop pauvre pour s’en acheter un."
      },
      "en": {
        "c": "Character",
        "r": "Harlequin",
        "a": [
          "Harlequin",
          "Arlecchino"
        ],
        "i": [
          "I come from Italian commedia dell’arte.",
          "My ancestors are said to come from Bergamo.",
          "I’m a clever, playful servant who’s always hungry.",
          "I wear a small black mask and carry a slapstick.",
          "My costume is made of diamonds of every colour.",
          "My name now describes anything brightly patchworked."
        ],
        "n": "A legend says his costume was made from scraps of fabric given by his friends, because he was too poor to buy one."
      }
    },
    {
      "fr": {
        "id": "carn27-pierrot",
        "categorie": "Personnage",
        "reponse": "Pierrot",
        "alias": [
          "Pierrot",
          "Le Pierrot"
        ],
        "indices": [
          "Je suis né en Italie, mais je suis devenu très français.",
          "Mon visage est blanc comme de la farine.",
          "Une larme est souvent dessinée sous mon œil.",
          "Je suis toujours amoureux, et toujours triste.",
          "Mon costume est blanc avec de gros boutons noirs.",
          "Dans une chanson, on m’emprunte une plume au clair de la lune."
        ],
        "anecdote": "Le mime Deburau a rendu Pierrot célèbre à Paris au XIXe siècle. Le film « Les Enfants du paradis » raconte son histoire."
      },
      "en": {
        "c": "Character",
        "r": "Pierrot",
        "a": [
          "Pierrot"
        ],
        "i": [
          "I was born in Italy but became very French.",
          "My face is white as flour.",
          "A tear is often painted under my eye.",
          "I’m always in love, and always sad.",
          "My costume is white with big black buttons.",
          "In an old French song, someone borrows my pen by the light of the moon."
        ],
        "n": "The mime Deburau made Pierrot famous in Paris in the 19th century. The film “Children of Paradise” tells his story."
      }
    },
    {
      "fr": {
        "id": "carn27-colombine",
        "categorie": "Personnage",
        "reponse": "Colombine",
        "alias": [
          "Colombine",
          "Columbine"
        ],
        "indices": [
          "Je viens de la commedia dell’arte.",
          "Je suis une servante vive et rusée.",
          "Mon nom veut dire « petite colombe ».",
          "Je porte souvent un tablier et un petit masque.",
          "Pierrot est amoureux de moi.",
          "Mais c’est souvent Arlequin que je préfère."
        ],
        "anecdote": "Colombine est l’un des rares personnages féminins de la commedia dell’arte qui joue sans masque sur scène. Elle se moque volontiers des hommes qui la courtisent."
      },
      "en": {
        "c": "Character",
        "r": "Columbine",
        "a": [
          "Columbine",
          "Colombina"
        ],
        "i": [
          "I come from commedia dell’arte.",
          "I’m a lively, cunning maid.",
          "My name means “little dove”.",
          "I often wear an apron and a small mask.",
          "Pierrot is in love with me.",
          "But Harlequin is often the one I prefer."
        ],
        "n": "Columbine is one of the few female commedia dell’arte characters who usually performed without a mask. She loves to tease the men who court her."
      }
    },
    {
      "fr": {
        "id": "carn27-confettis",
        "categorie": "Objet",
        "reponse": "Les confettis",
        "alias": [
          "Confettis",
          "Confetti",
          "Des confettis"
        ],
        "indices": [
          "En italien, mon nom désignait d’abord des dragées.",
          "Autrefois, on lançait des bonbons au lieu de papier.",
          "Je suis fait de petits ronds de papier.",
          "On me retrouve partout, même des semaines après la fête.",
          "Je tombe en pluie sur les mariés et les vainqueurs.",
          "On me lance en poignées pendant le carnaval."
        ],
        "anecdote": "À Nice, au XIXe siècle, on lançait encore des boulettes de plâtre ou des dragées. Les petits ronds de papier les ont remplacées car ils faisaient moins mal."
      },
      "en": {
        "c": "Object",
        "r": "Confetti",
        "a": [
          "Confetti"
        ],
        "i": [
          "In Italian, my name first meant sugared almonds.",
          "In the past, people threw sweets instead of paper.",
          "I’m made of small paper circles.",
          "I turn up everywhere, even weeks after the party.",
          "I rain down on newlyweds and winners.",
          "I’m thrown by the handful at carnival."
        ],
        "n": "In 19th-century Nice, people still threw plaster pellets or sugared almonds. Paper circles replaced them because they hurt less."
      }
    },
    {
      "fr": {
        "id": "carn27-samba",
        "categorie": "Danse",
        "reponse": "La samba",
        "alias": [
          "Samba"
        ],
        "indices": [
          "Mes racines viennent d’Afrique.",
          "Je suis née au Brésil, à la fin du XIXe siècle.",
          "Mes instruments s’appellent surdo, pandeiro ou cuíca.",
          "Mes « écoles » répètent toute l’année.",
          "Je fais bouger les hanches très vite.",
          "Je suis la danse du carnaval de Rio."
        ],
        "anecdote": "Les écoles de samba de Rio comptent plusieurs milliers de membres. Chacune défile sur un thème avec ses chars, ses danseurs et ses musiciens."
      },
      "en": {
        "c": "Dance",
        "r": "Samba",
        "a": [
          "The samba"
        ],
        "i": [
          "My roots come from Africa.",
          "I was born in Brazil in the late 19th century.",
          "My instruments are called surdo, pandeiro or cuíca.",
          "My “schools” rehearse all year round.",
          "I make your hips move very fast.",
          "I’m the dance of the Rio Carnival."
        ],
        "n": "Rio’s samba schools have several thousand members. Each parades on a theme with its floats, dancers and musicians."
      }
    },
    {
      "fr": {
        "id": "carn27-bal-masque",
        "categorie": "Fête",
        "reponse": "Le bal masqué",
        "alias": [
          "Bal masqué",
          "Un bal masqué"
        ],
        "indices": [
          "Verdi a écrit un opéra qui porte mon nom.",
          "À Venise, j’avais lieu dans de grands palais.",
          "Chez moi, on ne sait pas toujours avec qui on danse.",
          "On y porte un loup sur les yeux.",
          "À minuit, on enlève parfois son déguisement.",
          "Je suis une soirée dansante où tout le monde cache son visage."
        ],
        "anecdote": "Le « loup » est un petit masque qui ne cache que les yeux. Son nom viendrait du fait qu’il faisait peur aux enfants."
      },
      "en": {
        "c": "Party",
        "r": "The masked ball",
        "a": [
          "Masked ball",
          "Masquerade ball",
          "Masquerade"
        ],
        "i": [
          "Verdi wrote an opera named after me.",
          "In Venice, I took place in grand palaces.",
          "Here, you don’t always know who you’re dancing with.",
          "People wear eye masks.",
          "At midnight, the disguises sometimes come off.",
          "I’m a dance party where everyone hides their face."
        ],
        "n": "In French, a small eye mask is called a “loup” (wolf). It may have got that name because it frightened children."
      }
    },
    {
      "fr": {
        "id": "carn27-char",
        "categorie": "Objet",
        "reponse": "Le char de carnaval",
        "alias": [
          "Char de carnaval",
          "Char",
          "Les chars"
        ],
        "indices": [
          "Je suis parfois plus haut qu’une maison.",
          "Je suis fabriqué pendant des mois en papier mâché.",
          "Autrefois, des chevaux me tiraient.",
          "Je porte des personnages géants et des danseurs.",
          "J’avance très lentement au milieu de la foule.",
          "Je suis un véhicule décoré qui défile pendant le carnaval."
        ],
        "anecdote": "Les plus grands chars de Rio mesurent plus de 10 mètres de haut. Certains bougent grâce à des moteurs cachés et des acrobates."
      },
      "en": {
        "c": "Object",
        "r": "The carnival float",
        "a": [
          "Carnival float",
          "Float",
          "Parade float"
        ],
        "i": [
          "I’m sometimes taller than a house.",
          "I’m built over months out of papier-mâché.",
          "In the past, horses pulled me.",
          "I carry giant figures and dancers.",
          "I move very slowly through the crowd.",
          "I’m a decorated vehicle in the carnival parade."
        ],
        "n": "The biggest floats in Rio are over 10 metres tall. Some move thanks to hidden motors and acrobats."
      }
    },
    {
      "fr": {
        "id": "carn27-bataille-fleurs",
        "categorie": "Tradition",
        "reponse": "La bataille de fleurs",
        "alias": [
          "Bataille de fleurs",
          "Les batailles de fleurs"
        ],
        "indices": [
          "Je suis née à Nice à la fin du XIXe siècle.",
          "Je suis une bataille où personne n’est blessé.",
          "Mes munitions poussent dans les champs de la Côte d’Azur.",
          "On utilise du mimosa, des œillets ou des gerberas.",
          "Des personnes sur des chars lancent leurs munitions au public.",
          "Je suis un combat où l’on se lance des fleurs."
        ],
        "anecdote": "Pour une seule bataille de fleurs à Nice, on utilise plusieurs dizaines de milliers de fleurs, dont une grande partie est cultivée dans la région."
      },
      "en": {
        "c": "Tradition",
        "r": "The battle of flowers",
        "a": [
          "Battle of flowers",
          "Flower battle"
        ],
        "i": [
          "I was born in Nice in the late 19th century.",
          "I’m a battle where nobody gets hurt.",
          "My ammunition grows in the fields of the French Riviera.",
          "Mimosa, carnations or gerberas are used.",
          "People on floats throw their ammunition to the crowd.",
          "I’m a fight where people throw flowers at each other."
        ],
        "n": "A single battle of flowers in Nice uses tens of thousands of flowers, many of them grown in the region."
      }
    },
    {
      "fr": {
        "id": "carn27-beignets",
        "categorie": "Cuisine",
        "reponse": "Les beignets de carnaval",
        "alias": [
          "Beignets de carnaval",
          "Bugnes",
          "Merveilles",
          "Oreillettes",
          "Les bugnes",
          "Les merveilles",
          "Les oreillettes"
        ],
        "indices": [
          "On me mangeait pour finir les réserves de gras avant le carême.",
          "À Lyon, on m’appelle bugne.",
          "Dans le Sud-Ouest, je suis une merveille.",
          "En Languedoc et en Provence, on m’appelle oreillette.",
          "Je suis frit dans l’huile, puis saupoudré de sucre glace.",
          "Je suis une pâtisserie dorée et croustillante de Mardi gras."
        ],
        "anecdote": "Pendant le carême, on évitait autrefois le gras, les œufs et le beurre. Mardi gras était le dernier jour pour en profiter, d’où ces beignets."
      },
      "en": {
        "c": "Food",
        "r": "Carnival fritters",
        "a": [
          "Fritters",
          "Bugnes",
          "Oreillettes",
          "Merveilles"
        ],
        "i": [
          "People ate me to use up fat before Lent.",
          "In Lyon I’m called a bugne.",
          "In south-west France I’m a merveille.",
          "In Languedoc and Provence I’m called an oreillette.",
          "I’m fried in oil, then dusted with icing sugar.",
          "I’m a golden, crispy Shrove Tuesday pastry."
        ],
        "n": "During Lent, people used to avoid fat, eggs and butter. Shrove Tuesday was the last day to enjoy them, hence these fritters."
      }
    },
    {
      "fr": {
        "id": "carn27-roi-carnaval",
        "categorie": "Tradition",
        "reponse": "Le roi Carnaval",
        "alias": [
          "Roi Carnaval",
          "Caramantran",
          "Sa Majesté Carnaval",
          "Le bonhomme Carnaval"
        ],
        "indices": [
          "En Provence, on m’appelle Caramantran.",
          "Je suis un grand pantin de paille ou de carton.",
          "On m’accuse de tous les malheurs de l’année.",
          "On me fait un faux procès à la fin de la fête.",
          "Puis on me brûle ou on me jette à l’eau.",
          "Je suis le roi de la fête, qui règne jusqu’au Mardi gras."
        ],
        "anecdote": "Brûler le roi Carnaval, c’est chasser l’hiver et les soucis de l’année passée. À Nice, il brûle sur un bûcher au bord de la mer."
      },
      "en": {
        "c": "Tradition",
        "r": "King Carnival",
        "a": [
          "King Carnival",
          "Caramantran"
        ],
        "i": [
          "In Provence, I’m called Caramantran.",
          "I’m a big puppet made of straw or cardboard.",
          "I’m blamed for all the year’s misfortunes.",
          "I’m put on mock trial at the end of the festival.",
          "Then I’m burned or thrown into the water.",
          "I’m the king of the festival, reigning until Shrove Tuesday."
        ],
        "n": "Burning King Carnival means chasing away winter and the past year’s troubles. In Nice, he burns on a pyre by the sea."
      }
    },
    {
      "fr": {
        "id": "carn27-serpentins",
        "categorie": "Objet",
        "reponse": "Les serpentins",
        "alias": [
          "Serpentins",
          "Serpentin",
          "Un serpentin"
        ],
        "indices": [
          "Je suis une longue bande de papier enroulée.",
          "Tu me lances d’un coup, et je me déroule en l’air.",
          "Je finis souvent accroché aux cheveux et aux épaules.",
          "Je suis souvent de toutes les couleurs.",
          "On me lance aux fêtes, au carnaval et au Nouvel An.",
          "Mon nom fait penser à un petit serpent."
        ],
        "anecdote": "On lance aussi des serpentins depuis les paquebots au moment du départ : les passagers et ceux restés sur le quai tiennent chacun un bout."
      },
      "en": {
        "c": "Object",
        "r": "Paper streamers",
        "a": [
          "Streamers",
          "Streamer",
          "Paper streamer"
        ],
        "i": [
          "I’m a long strip of rolled-up paper.",
          "You throw me, and I unroll in the air.",
          "I often end up tangled in hair and on shoulders.",
          "I often come in every colour.",
          "I’m thrown at parties, carnivals and on New Year’s Eve.",
          "My French name sounds like a little snake."
        ],
        "n": "Streamers are also thrown from ocean liners as they leave: passengers and people on the quay each hold one end."
      }
    }
  ]
};

export const EVENEMENTS_SERVEUR: EvenementServeur[] = [
  NOEL_2026 as unknown as EvenementServeur,
  NOUVEL_AN_2027 as unknown as EvenementServeur,
  HIVER_2027 as unknown as EvenementServeur,
  CARNAVAL_2027 as unknown as EvenementServeur,
];
