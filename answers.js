/* =========================================================
   CALENDRIER DE L'AVENT MUSICAL — DONNÉES DES 24 JOURS
   ---------------------------------------------------------
   Pour modifier un jour, change simplement les textes ici.

   - spotify   : l'identifiant du morceau (la partie après /track/ dans le lien)
   - artist    : la réponse affichée pour l'artiste
   - artistAlt : autres réponses acceptées (fautes courantes, variantes)
   - title / titleAlt : idem pour le titre
   - lyrics    : le passage, avec les mots à trouver [entre crochets]
                 (\n = retour à la ligne)
   - culture   : la question bonus (q), la réponse (a),
                 les variantes acceptées (alt) et l'anecdote révélée après (fact)

   Les majuscules, accents, tirets, apostrophes et la ponctuation
   ne comptent pas, et une petite faute de frappe est tolérée.
   ========================================================= */

const CONFIG = {
  year: 2026,                 // année du calendrier (les cases s'ouvrent du 1er au 24 décembre)
  playerName: "Claire",
  maxAttempts: 8,
  storageKey: "avent-musical-claire-2026",
  // Message affiché à la toute fin du remix (tu peux le personnaliser !)
  finalMessage: "Joyeux Noël Claire ✦ Merci d'avoir joué jusqu'au bout.",
};

const DAYS = [
  {
    day: 1,
    spotify: "6MrLkXsMmHaYt680fhJUAq",
    artist: "sombr", artistAlt: ["sombre", "shane boose"],
    title: "12 to 12", titleAlt: ["twelve to twelve", "12 2 12"],
    lyrics: "We met in a Paris café\nI said, \"Can I sit with you? [Comment ça se fait?]\"",
    culture: {
      q: "Quelle influenceuse devenue chanteuse joue aux côtés de sombr dans le clip de « 12 to 12 » ?",
      a: "Addison Rae", alt: ["addison"],
      fact: "Le morceau fait partie de « I Barely Know Her », le premier album de sombr, sorti le 22 août 2025."
    }
  },
  {
    day: 2,
    spotify: "0GfXgvSrLCOWYFB4Z3doTZ",
    artist: "Ève", artistAlt: ["eve"],
    title: "Passion digitale", titleAlt: ["passion digital"],
    lyrics: "Je l'ai croisée dans le bus\nElle a pris [mon regard]\nUne beauté qui s'excuse\nCachée [dans des yeux noirs]",
    culture: {
      q: "Ève ne chante pas seule sur ce titre : avec quel artiste partage-t-elle « Passion digitale » ?",
      a: "Hunter", alt: ["samuel hunter", "hunter lauric"],
      fact: "« Passion digitale » a aussi donné son nom à un EP d'Ève sorti en 2026."
    }
  },
  {
    day: 3,
    spotify: "3y1EzRl5UEQxxd1f6Bv2aN",
    artist: "Phantogram", artistAlt: ["fantogram", "phantogramme"],
    title: "When I'm Small", titleAlt: ["when i am small"],
    lyrics: "Show me love\nYou've got your hand [on the button now]",
    culture: {
      q: "Phantogram est un duo de l'État de New York. Quel est le prénom de sa chanteuse ?",
      a: "Sarah", alt: ["sarah barthel", "sara"],
      fact: "Sarah Barthel et Josh Carter sont amis d'enfance. D'après Sarah, « When I'm Small » a été écrite en une heure seulement."
    }
  },
  {
    day: 4,
    spotify: "6GGtHZgBycCgGBUhZo81xe",
    artist: "Lana Del Rey", artistAlt: ["lana", "lana delrey", "del rey"],
    title: "Say Yes to Heaven", titleAlt: ["yes to heaven", "say yes to heavens"],
    lyrics: "Say yes [to Heaven]\nSay yes [to me]",
    culture: {
      q: "Enregistrée en 2013 puis restée cachée des années (avant de fuiter et de cartonner sur TikTok), en quelle année est-elle enfin sortie officiellement ?",
      a: "2023", alt: ["en 2023"],
      fact: "Elle était prévue pour l'album « Ultraviolence » (2014) mais n'a pas été retenue. Elle est finalement sortie par surprise le 19 mai 2023."
    }
  },
  {
    day: 5,
    spotify: "2KhrPRV0V1FS2l4eQMJUWt",
    artist: "Cigarettes After Sex", artistAlt: ["cigarette after sex", "cigarettes aftersex"],
    title: "Sweet", titleAlt: [],
    lyrics: "And I would gladly [break it]\nI would gladly break [my heart for you]",
    culture: {
      q: "Le groupe a été fondé en 2008 par Greg Gonzalez dans une ville du Texas. Laquelle ?",
      a: "El Paso", alt: ["elpaso"],
      fact: "Greg Gonzalez a enregistré le tout premier EP du groupe dans une cage d'escalier de son université, à El Paso."
    }
  },
  {
    day: 6,
    spotify: "21IYMdzTrzSe191Cy5eMap",
    artist: "Gigi Perez", artistAlt: ["gigi peres", "gigi"],
    title: "Sailor Song", titleAlt: ["sailor"],
    lyrics: "She took my fingers to [her mouth]\nThe kind of thing that makes [you proud]",
    culture: {
      q: "D'après Gigi Perez, la fille dont parle la chanson ressemblait à une actrice célèbre. Laquelle ?",
      a: "Anne Hathaway", alt: ["ann hathaway", "hathaway"],
      fact: "Gigi l'a écrite dans sa chambre en février 2024. En novembre 2024, elle était n°1 des ventes au Royaume-Uni."
    }
  },
  {
    day: 7,
    spotify: "1LzNfuep1bnAUR9skqdHCK",
    artist: "Mazzy Star", artistAlt: ["mazy star", "mazzystar"],
    title: "Fade Into You", titleAlt: ["fade in to you", "fade into u"],
    lyrics: "I look to you and I see nothing\nI look to you to see [the truth]",
    culture: {
      q: "La chanteuse de Mazzy Star porte un prénom qui veut dire « espoir » en anglais. Lequel ?",
      a: "Hope", alt: ["hope sandoval"],
      fact: "Hope Sandoval a écrit les paroles et David Roback a composé la musique. Le titre est sorti en 1993 sur l'album « So Tonight That I Might See »."
    }
  },
  {
    day: 8,
    spotify: "40x5K8xyIWVmSeUrYjj0os",
    artist: "LP", artistAlt: ["l p", "laura pergolizzi"],
    title: "Lost on You", titleAlt: ["lost on u"],
    lyrics: "To all the things I've lost on you, oh\nTell me, are they [lost on you?], oh",
    culture: {
      q: "Avant de percer en solo, LP a co-écrit le tube « Cheers (Drink to That) ». Pour quelle star ?",
      a: "Rihanna", alt: ["riri", "rihana"],
      fact: "LP est le surnom de Laura Pergolizzi. On l'appelait déjà comme ça en colonie de vacances quand elle était petite."
    }
  },
  {
    day: 9,
    spotify: "5E30LdtzQTGqRvNd7l6kG5",
    artist: "The Neighbourhood", artistAlt: ["the neighborhood", "neighbourhood", "neighborhood", "the nbhd", "nbhd"],
    title: "Daddy Issues", titleAlt: ["daddy issue"],
    lyrics: "You ask me what I'm thinking about\nI tell you that [I'm thinking about]",
    culture: {
      q: "Le plus gros tube du groupe associe un vêtement et la météo. Quel est son titre ?",
      a: "Sweater Weather", alt: ["sweather weather", "sweater wether"],
      fact: "Le groupe vient de Californie. « Daddy Issues » est sortie en 2015 sur l'album « Wiped Out! »."
    }
  },
  {
    day: 10,
    spotify: "7uDUb37h7Xdhza1eWMkoJv",
    artist: "Chase Atlantic", artistAlt: ["chase atlantique"],
    title: "Friends", titleAlt: ["friend"],
    lyrics: "All of your friends have been here [for too long]\nThey must be waiting for [you to move on]",
    culture: {
      q: "De quel pays vient Chase Atlantic ?",
      a: "Australie", alt: ["australia", "l australie", "en australie"],
      fact: "Le trio vient de Cairns, dans le Queensland. Il réunit les frères Mitchel et Clinton Cave et leur ami Christian Anthony. D'après le groupe, le nom « Chase Atlantic » ne veut rien dire : ce sont juste deux mots qu'ils aimaient."
    }
  },
  {
    day: 11,
    spotify: "70cHKK8bHAfJrOGVnfRG9J",
    artist: "ADÉLA", artistAlt: ["adela", "adela jergova"],
    title: "Nicole Kidman", titleAlt: ["nicole kidmann"],
    lyrics: "Moulin Rouge, my corset is so tight\nBabygirl in control, I feel [like Nicole]",
    culture: {
      q: "De quel pays vient la chanteuse ADÉLA ?",
      a: "Slovaquie", alt: ["slovakia", "la slovaquie", "en slovaquie"],
      fact: "Elle a eu l'idée de la chanson lors d'une soirée des Golden Globes : son corset était tellement serré qu'elle s'est sentie comme Nicole Kidman. L'actrice a même réagi à la chanson !"
    }
  },
  {
    day: 12,
    spotify: "5XeFesFbtLpXzIVDNQP22n",
    artist: "Arctic Monkeys", artistAlt: ["arctic monkey", "artic monkeys", "the arctic monkeys"],
    title: "I Wanna Be Yours", titleAlt: ["i want to be yours", "wanna be yours"],
    lyrics: "Are harder to hide than I thought\nMaybe I [just wanna be yours]",
    culture: {
      q: "Les paroles viennent d'un poème de 1982 écrit par un « poète punk » anglais. Qui est-il ?",
      a: "John Cooper Clarke", alt: ["john cooper clark", "cooper clarke"],
      fact: "Alex Turner a adapté le poème et ajouté ses propres paroles. Le morceau ferme l'album « AM » (2013)."
    }
  },
  {
    day: 13,
    spotify: "6VzcQuzTNTMFnJ6rBSaLH9",
    artist: "Harry Styles", artistAlt: ["harry style", "harry"],
    title: "Fine Line", titleAlt: ["fine lines"],
    lyrics: "You've got my devotion\nBut man, I can hate [you sometimes]",
    culture: {
      q: "Avant sa carrière solo, dans quel groupe chantait Harry Styles ?",
      a: "One Direction", alt: ["1d", "1 direction", "the one direction"],
      fact: "« Fine Line » est le dernier titre (et la chanson qui donne son nom) de son 2e album, sorti en 2019. Elle dure plus de 6 minutes."
    }
  },
  {
    day: 14,
    spotify: "1FEiijYPJtyswChfcpv3p0",
    artist: "Lana Del Rey", artistAlt: ["lana", "lana delrey", "del rey"],
    title: "Summertime Sadness", titleAlt: ["summer time sadness"],
    lyrics: "I just wanted you [to know]\nThat, baby, you the best",
    culture: {
      q: "Le remix de ce titre a gagné un Grammy Award en 2014. Quel DJ français l'a signé ?",
      a: "Cedric Gervais", alt: ["gervais", "cédric gervais"],
      fact: "Cedric Gervais est né à Marseille. Son remix a été un énorme tube de l'été 2013 dans le monde entier."
    }
  },
  {
    day: 15,
    spotify: "7BRD7x5pt8Lqa1eGYC4dzj",
    artist: "Billie Eilish", artistAlt: ["billie elish", "billy eilish", "billie"],
    title: "CHIHIRO", titleAlt: ["chihiro", "chiro"],
    lyrics: "Open up the door, can you [open up the door?]",
    culture: {
      q: "« CHIHIRO » est le nom de l'héroïne d'un film de Hayao Miyazaki. Quel est le titre de ce film ?",
      a: "Le Voyage de Chihiro", alt: ["voyage de chihiro", "spirited away", "le voyage de chiro"],
      fact: "Billie Eilish venait de revoir le film quand Finneas lui a fait écouter la musique. Elle dit que la chanson mélange le point de vue de Chihiro et le sien."
    }
  },
  {
    day: 16,
    spotify: "2MwjiadFEkqSigDAnMsWrb",
    artist: "Indochine", artistAlt: ["indo chine", "indo"],
    title: "Electrastar", titleAlt: ["electra star", "électrastar"],
    lyrics: "Je voudrais [te revoir]\nBriller d'electrastar\nJ'ai envie de te voir\nEt cracher [sur la gloire]",
    culture: {
      q: "« Electrastar » figure sur l'album de 2002 qui contient aussi « J'ai demandé à la lune ». Quel est son nom ?",
      a: "Paradize", alt: ["paradise", "paradis"],
      fact: "Les paroles sont de Nicola Sirkis, qui a composé la musique avec Olivier Gérard."
    }
  },
  {
    day: 17,
    spotify: "0TFTAtCYhp2tQ9KcJIZb55",
    artist: "sombr", artistAlt: ["sombre", "shane boose"],
    title: "Undressed", titleAlt: ["undress"],
    lyrics: "I don't wanna [get undressed]\nFor a new person all over again",
    culture: {
      q: "sombr est un nom de scène. Quel est le vrai prénom du chanteur ?",
      a: "Shane", alt: ["shane boose", "shane michael boose"],
      fact: "Il a choisi « sombr » parce que le mot reflétait une période triste de sa vie… et parce qu'il contient ses initiales : S.M.B."
    }
  },
  {
    day: 18,
    spotify: "5Y6nVaayzitvsD5F7nr3DV",
    artist: "Lana Del Rey", artistAlt: ["lana", "lana delrey", "del rey"],
    title: "West Coast", titleAlt: ["westcoast"],
    lyrics: "I can see my [baby swinging]\nHis Parliament's on fire and his hands are up",
    culture: {
      q: "Ce titre a été produit par le chanteur-guitariste des Black Keys. Comment s'appelle-t-il ?",
      a: "Dan Auerbach", alt: ["auerbach", "dan auerback"],
      fact: "C'est le premier single de l'album « Ultraviolence » (2014), enregistré en live avec un groupe à Nashville."
    }
  },
  {
    day: 19,
    spotify: "1PtQJZVZIdWIYdARpZRDFO",
    artist: "Kate Bush", artistAlt: ["kate busch", "kat bush"],
    title: "Running Up That Hill", titleAlt: ["running up that hill a deal with god", "running up the hill"],
    lyrics: "It doesn't [hurt me] (yeah, yeah, yo)\nDo you wanna feel how it feels?",
    culture: {
      q: "Sortie en 1985, la chanson est revenue en tête des classements en 2022 grâce à une série Netflix. Laquelle ?",
      a: "Stranger Things", alt: ["stranger thing", "strangers things"],
      fact: "Dans la saison 4, c'est la chanson préférée de Max. Elle lui sert littéralement à échapper à Vecna."
    }
  },
  {
    day: 20,
    spotify: "0t1fdMrn7JOg9DDsT95bxt",
    artist: "sombr", artistAlt: ["sombre", "shane boose"],
    title: "We Never Dated", titleAlt: ["we never date"],
    lyrics: "How come we never [even dated]\nBut I still find myself thinking of [you daily]?",
    culture: {
      q: "Comment s'appelle le premier album de sombr (2025), sur lequel figure ce morceau ?",
      a: "I Barely Know Her", alt: ["barely know her"],
      fact: "sombr a écrit lui-même toutes les chansons de l'album, ce qui est rare pour un jeune artiste pop aujourd'hui."
    }
  },
  {
    day: 21,
    spotify: "6Uj1ctrBOjOas8xZXGqKk4",
    artist: "Doja Cat", artistAlt: ["doja", "doja kat"],
    title: "Woman", titleAlt: ["women"],
    lyrics: "Woman\nLet me be [your woman]",
    culture: {
      q: "« Woman » ouvre un album de Doja Cat sorti en 2021. Quel est son titre ?",
      a: "Planet Her", alt: ["planete her", "planet hers"],
      fact: "Le clip met en scène Teyana Taylor en reine d'une autre planète. Il a gagné le prix de la meilleure chorégraphie aux MTV VMA 2022."
    }
  },
  {
    day: 22,
    spotify: "5nNNHAwXNpf8Nu7JgqizjJ",
    artist: "Still Corners", artistAlt: ["still corner", "stillcorners"],
    title: "The Trip", titleAlt: ["trip"],
    lyrics: "So many miles,\n[So many miles] away",
    culture: {
      q: "Tessa Murray et Greg Hughes se sont rencontrés par hasard, sur un quai de gare, à cause d'un train dévié. Dans quelle ville ?",
      a: "Londres", alt: ["london", "a londres"],
      fact: "Greg vient du Texas. Il était parti à Londres pour une fille : l'histoire n'a pas marché, mais il est resté… et a fondé le groupe."
    }
  },
  {
    day: 23,
    spotify: "33HucJaMg7OBQLqmaVx58p",
    artist: "Lana Del Rey", artistAlt: ["lana", "lana delrey", "del rey"],
    title: "Video Games", titleAlt: ["videogames", "video game"],
    lyrics: "It's you, [it's you], it's [all for you]\nEverything I do",
    culture: {
      q: "Lana Del Rey est un nom de scène. Quel est son vrai prénom et nom ?",
      a: "Elizabeth Grant", alt: ["lizzy grant", "elizabeth woolridge grant", "lizzie grant"],
      fact: "« Video Games » (2011) est la chanson qui l'a fait connaître. Elle avait monté le clip elle-même avec des images d'archives et sa webcam."
    }
  },
  {
    day: 24,
    spotify: "0AIpGG5dxEgnAymhdJRSZ0",
    artist: "Blood Orange", artistAlt: ["bloodorange", "dev hynes"],
    title: "Champagne Coast", titleAlt: ["champagne cost", "champagne coasts"],
    lyrics: "Finishing eight or nine?\nTell me, [what's the perfect time?]\nTold you I'll be waiting\nHiding from [the rainfall]",
    culture: {
      q: "Quel musicien anglais se cache derrière le projet Blood Orange ?",
      a: "Dev Hynes", alt: ["devonte hynes", "devonté hynes", "hynes", "dev hines"],
      fact: "Avant Blood Orange, il jouait dans Test Icicles puis sous le nom de Lightspeed Champion. « Champagne Coast » ferme son premier album « Coastal Grooves » (2011)."
    }
  }
];
