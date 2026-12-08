'use strict';
/* ====================================================================
   PROGRAMME ADRIEN – Haut du corps (élastiques)
   Toutes les données sont ici : modifie les chiffres sans toucher à app.js.
   - Les listes de texte se séparent avec le caractère « | ».
   - r:[10,15] = fourchette de répétitions, s = nombre de séries.
   ==================================================================== */
const PROG_ADRIEN = {
  titre: "Programme Adrien – Haut du corps (élastiques)",

  /* 1) Profil (affiché en en-tête du programme) */
  profil: {
    prenom: "Adrien", age: 33, taille: "1,81 m", poids: "75 kg",
    objectif: "Prendre du muscle (épaules larges, dos développé, silhouette harmonieuse) en restant autour de 75 kg.",
    materiel: "Élastiques",
    activites: "Course 8 km lun/mer/ven · boxe 6 h/sem · JJB 3 h/sem"
  },

  /* 2) Semaine type : index = jour JS (0 = dimanche … 6 = samedi) */
  semaine: ["Repos", "Course", "A", "Course", "B", "Course", "C"],
  courseKm: 8,
  note: "Si une séance tombe un soir de boxe/JJB : muscu le matin ou au moins 6 h avant.",

  /* 4-5) Fonctionnement et progression */
  bandes: ["léger", "moyen", "fort", "très fort", "doublé"],
  reposDefaut: 90,            // secondes entre les séries (modifiable dans la séance)
  adaptSemaines: 2,           // semaines 1 à 2 : séries réduites
  adaptSeries: 2,             //   → 2 séries par exercice
  allegeeTous: 7,             // une semaine allégée toutes les 7 semaines (séries ÷ 2)
  tempo: { effort: 1, pause: 1, retour: 3 },   // secondes par phase du tempo guidé (réglable dans l'appli)
  regles: [
    "Arrête chaque série à 1–2 reps de l'échec.",
    "Tempo : 2–3 s au retour, 1 s de pause en tension max.",
    "Haut de la fourchette atteint sur toutes les séries : passe à l'élastique supérieur (ou double-le / raccourcis la prise) la prochaine fois.",
    "Semaines 1–2 : 2 séries par exercice, puis séries normales.",
    "Toutes les 7 semaines : semaine allégée (séries divisées par 2)."
  ],

  /* 3) Séances */
  seances: {
    A: { nom: "Séance A – Épaules larges", ex: [
      { id: "omil",    label: "Développé militaire debout (pieds sur l'élastique)", s: 3, r: [10, 15] },
      { id: "tirvert", label: "Tirage vertical (élastique ancré en haut de porte)", s: 3, r: [12, 15] },
      { id: "elat",    label: "Élévations latérales", s: 4, r: [15, 20] },
      { id: "rowpen",  label: "Rowing penché", s: 3, r: [12, 15] },
      { id: "efac",    label: "Face pulls", s: 3, r: [15, 20] },
      { id: "erot",    label: "Rotations externes d'épaule", s: 2, r: [15, 15], per: "bras" }
    ]},
    B: { nom: "Séance B – Épaisseur du dos + pectoraux", ex: [
      { id: "pompel",   label: "Pompes avec élastique dans le dos", s: 3, r: [8, 15] },
      { id: "row1",     label: "Rowing un bras", s: 3, r: [12, 15], per: "bras" },
      { id: "pullover", label: "Pull-over élastique (bras tendus, du haut vers les hanches)", s: 3, r: [12, 15] },
      { id: "ecart",    label: "Écartés élastique (ancré dans le dos)", s: 2, r: [15, 15] },
      { id: "yraise",   label: "Y-raises (penché, bras en Y)", s: 3, r: [15, 15] },
      { id: "curltri",  label: "Superset curl + extension triceps", s: 3, r: [12, 15] }
    ]},
    C: { nom: "Séance C – Mixte", ex: [
      { id: "pike",     label: "Pike push-ups", alt: "milsit", altLabel: "Développé militaire assis", s: 3, r: [8, 12] },
      { id: "erow",     label: "Rowing assis (élastique autour des pieds)", s: 3, r: [12, 15] },
      { id: "elatp",    label: "Élévations latérales partielles lourdes (élastique plus tendu)", s: 3, r: [15, 20] },
      { id: "tirvert1", label: "Tirage vertical un bras", s: 3, r: [12, 12], per: "bras" },
      { id: "efac",     label: "Face pulls", s: 3, r: [15, 20] },
      { id: "curlm",    label: "Curl marteau", s: 2, r: [12, 15] },
      { id: "bulg",     label: "Split squat bulgare (optionnel)", s: 2, r: [12, 12], per: "jambe", opt: true }
    ]}
  },

  /* 6) Nutrition */
  nutrition: {
    cible: "2 900–3 000 kcal et 155 g de protéines par jour",
    repasParJour: 3,
    repas: {                                   // quantités par repas (cru → cuit)
      boeuf:   { n: "Bœuf haché extra-maigre (10 % de gras max)", cru: 180, cuit: 135 },
      riz:     { n: "Riz blanc ou basmati", cru: 150, cruDim: 100, cuit: 375, kcal100: 360, prot100: 7 },
      legumes: { n: "Légumes surgelés (brocoli, haricots verts, poivrons)", cru: 250, cuit: 220 },
      kcal: 935, prot: 52                      // valeurs d'un repas avec 150 g de riz cru
    },
    huile: { label: "1 c. à soupe d'huile d'olive (15 ml)", kcal: 120 },
    joursRizReduit: [0],                       // dimanche (repos) : riz = cruDim
    prepJours: [0, 3],                         // dimanche et mercredi : préparation des repas
    courses: { boeuf: "environ 3,8 kg", riz: "environ 3,2 kg", legumes: "environ 5,3 kg", huile: "environ 105 ml" },
    coursesNote: "Avec le dimanche à 100 g de riz par repas, compte plutôt 3 kg de riz.",
    poids: { haut: 76.5, bas: 74, pas: 30, fenetreJours: 7 },   // moyenne des 7 derniers jours
    tips: [
      "Prépare tes repas 2 fois par semaine : dimanche et mercredi.",
      "Mange un repas 2–3 h avant la boxe ou le JJB.",
      "Assaisonnement libre : sel, poivre, épices, sauce soja.",
      "Dors 7 h 30 ou plus : c'est là que le muscle se construit.",
      "Remplace le bœuf par 200 g de poulet cru un repas sur deux pour limiter la viande rouge.",
      "Varie les légumes et ajoute un fruit par jour."
    ]
  },

  /* Fiches des exercices ajoutés (onglet Exercices). Les fiches déjà dans l'appli
     (élévations latérales, face pulls, rowing assis, rotations externes, curl, triceps)
     sont réutilisées. p = dessin (voir « poses » plus bas). */
  fiches: {
    omil: { n: "Développé militaire élastique", g: "push", p: "omil", mat: "Élastique", m: "Épaules, triceps, haut des pectoraux", s: 3, r: 12, rest: 90,
      tip: "Debout sur l'élastique, pousse les poignées au-dessus de la tête.",
      how: "Pieds sur l'élastique à largeur de bassin, poignées à hauteur d'épaules, coudes sous les poignets.|Ventre et fessiers gainés, pousse les bras vers le plafond sans cambrer le dos.|Redescends en 2–3 s jusqu'aux épaules, puis recommence.",
      tips: "Garde les côtes rentrées : ne creuse pas le bas du dos.|Expire en poussant, 1 s de pause bras tendus.|Arrête la série à 1–2 reps de l'échec.",
      up: "Élastique plus fort, ou double-le|Raccourcis la prise (poignées plus proches des pieds)|Fais-le sur une jambe pour travailler l'équilibre",
      down: "Prends un élastique plus léger, ou fais le développé militaire assis (élastique sous la chaise)." },
    tirvert: { n: "Tirage vertical élastique", g: "pull", p: "tirvert", mat: "Élastique ancré en haut d'une porte", m: "Grand dorsal, biceps", s: 3, r: 14, rest: 90,
      tip: "Tire les coudes vers les côtés, comme pour une traction.",
      how: "Ancre l'élastique en haut de la porte, place-toi face à elle (debout ou à genoux), bras tendus vers le haut.|Tire les coudes vers les côtés du corps en abaissant les omoplates.|Remonte en 2–3 s sans relâcher la tension.",
      tips: "Pense à tirer avec les coudes, pas avec les mains.|Poitrine sortie, épaules loin des oreilles.|1 s de pause mains près des épaules.",
      up: "Élastique plus fort, ou double-le|Recule d'un pas pour tendre davantage l'élastique|Passe au tirage vertical un bras",
      down: "Élastique plus léger, ou rapproche-toi de la porte." },
    rowpen: { n: "Rowing penché élastique", g: "pull", p: "rowpen", mat: "Élastique", m: "Milieu du dos, arrière d'épaules, biceps", s: 3, r: 14, rest: 90,
      tip: "Penché à 45°, dos plat, tire les coudes vers l'arrière.",
      how: "Pieds sur l'élastique, genoux souples, buste penché à 45° le dos plat, poignées bras tendus.|Tire les coudes vers l'arrière et les hanches en serrant les omoplates.|Redescends en 2–3 s sans arrondir le dos.",
      tips: "Regard vers le sol, nuque alignée avec le dos.|1 s de pause coudes en arrière.|Le buste reste fixe : pas d'élan.",
      up: "Élastique plus fort, ou double-le|Raccourcis la prise|Marque 2 s de contraction à chaque rep",
      down: "Élastique léger, ou rowing assis avec l'élastique autour des pieds." },
    pompel: { n: "Pompes avec élastique dans le dos", g: "push", p: "pompel", mat: "Élastique", m: "Pectoraux, triceps, épaules", s: 3, r: 12, rest: 90,
      tip: "L'élastique passe dans le dos : la résistance augmente en haut.",
      how: "Passe l'élastique dans le dos, sous les aisselles, et coince les extrémités sous les mains.|Corps gainé de la tête aux talons, descends la poitrine vers le sol en 2–3 s.|Pousse franchement jusqu'aux bras tendus : l'élastique se tend en haut.",
      tips: "Coudes à 45° du corps, pas écartés.|1 s de pause en bas avant de pousser.|Plus l'élastique est court, plus le haut du mouvement est dur.",
      up: "Élastique plus fort, ou double-le|Pieds surélevés sur une chaise|Descente de 4 s",
      down: "Pompes sur les genoux, ou élastique plus léger." },
    row1: { n: "Rowing un bras élastique", g: "pull", p: "row1", mat: "Élastique", m: "Grand dorsal, haut du dos, biceps", s: 3, r: 14, rest: 90,
      tip: "Un pied sur l'élastique, tire le coude vers la hanche.",
      how: "Pose un pied sur l'élastique, penche-toi dos plat, main libre sur le genou.|Tire le coude vers la hanche en serrant l'omoplate.|Redescends en 2–3 s, bras presque tendu. Fais toutes les reps d'un côté puis change.",
      tips: "Bassin et épaules restent face au sol : pas de rotation.|1 s de pause coude en arrière.|Garde la nuque dans l'alignement du dos.",
      up: "Élastique plus fort, ou double-le|Raccourcis la prise|Contraction de 2 s en haut",
      down: "Élastique plus léger, ou appuie la main libre sur une chaise." },
    pullover: { n: "Pull-over élastique", g: "pull", p: "pullover", mat: "Élastique ancré en haut", m: "Grand dorsal, triceps, pectoraux", s: 3, r: 14, rest: 90,
      tip: "Bras tendus, ramène les poignées du haut vers les hanches.",
      how: "Face à l'ancrage haut, bras tendus au-dessus de la tête, poignées en main.|Descends les bras tendus vers les hanches en gardant les coudes presque droits.|Remonte lentement en 2–3 s, ventre gainé.",
      tips: "C'est le dos qui travaille : imagine écraser les aisselles.|Ne cambre pas le bas du dos.|1 s de pause bras près des hanches.",
      up: "Élastique plus fort, ou double-le|Recule pour tendre l'élastique dès le départ|Descente et remontée en 3 s",
      down: "Élastique plus léger, ou coudes légèrement fléchis." },
    ecart: { n: "Écartés élastique", g: "push", p: "ecart", mat: "Élastique ancré dans le dos", m: "Pectoraux", s: 2, r: 15, rest: 60,
      tip: "Ramène les mains devant la poitrine en arc de cercle.",
      how: "Ancre l'élastique derrière toi (porte, poteau), poignées en main, bras écartés à hauteur d'épaules, coudes légèrement fléchis.|Rapproche les mains devant la poitrine en arc de cercle.|Reviens lentement en 2–3 s, poitrine ouverte.",
      tips: "Garde les coudes fixes et légèrement pliés.|Serre les pectoraux 1 s au centre.|Pas de balancement du buste.",
      up: "Élastique plus fort, ou double-le|Fais un pas en avant pour tendre l'élastique|Pause de 2 s au centre",
      down: "Élastique plus léger, ou rapproche-toi de l'ancrage." },
    yraise: { n: "Y-raises", g: "pull", p: "yraise", mat: "Élastique (ou sans matériel)", m: "Arrière d'épaules, bas des trapèzes", s: 3, r: 15, rest: 60,
      tip: "Penché, lève les bras en Y en serrant les omoplates.",
      how: "Penché à 45° le dos plat, bras pendants vers le sol, pouces vers le haut (pieds sur l'élastique si tu en utilises un).|Lève les bras en Y, à 45° vers l'avant, en serrant les omoplates.|Redescends en 2–3 s sans hausser les épaules.",
      tips: "Épaules loin des oreilles : tire les omoplates vers les poches arrière.|Petite résistance, mouvement propre.|1 s de pause en haut.",
      up: "Élastique plus fort|Pause de 2 s en haut|Tiens une petite bouteille d'eau dans chaque main en plus",
      down: "Fais-les sans élastique, bras seuls." },
    curltri: { n: "Superset curl + extension triceps", g: "pull", p: "ecurl", mat: "Élastique", m: "Biceps et triceps", s: 3, r: 14, rest: 90,
      tip: "Enchaîne curls puis extensions triceps, sans repos entre les deux.",
      how: "Fais 12–15 curls biceps (coudes collés au corps).|Enchaîne tout de suite 12–15 extensions triceps, sans repos.|Repose-toi seulement après les deux : c'est 1 série. Détails dans les fiches « Curl biceps » et « Triceps ».",
      tips: "Les coudes ne bougent pas, ni au curl ni à l'extension.|Tempo de 2–3 s au retour.|Si l'un des deux craque avant l'autre, prends un élastique différent pour chacun.",
      up: "Élastique plus fort, ou double-le|Pause de 1 s en tension max|Ajoute 3 s de descente",
      down: "Élastique plus léger, ou fais les deux mouvements en séries séparées." },
    pike: { n: "Pike push-ups", g: "push", p: "pike", mat: "Aucun matériel", m: "Épaules, triceps", s: 3, r: 10, rest: 90,
      tip: "Hanches hautes en V inversé, descends la tête entre les mains.",
      how: "Mains au sol à largeur d'épaules, hanches hautes en V inversé, jambes presque tendues.|Fléchis les coudes pour amener le sommet de la tête vers le sol entre les mains.|Pousse pour revenir en V, bras tendus.",
      tips: "Rapproche les pieds des mains pour rendre l'exercice plus dur.|Coudes à 45°, ne les ouvre pas.|Descente contrôlée de 2–3 s.",
      up: "Pieds surélevés sur une chaise|Descente de 4 s|Pause de 1 s en bas",
      down: "Écarte les pieds, ou fais le développé militaire assis." },
    milsit: { n: "Développé militaire assis", g: "push", p: "milsit", mat: "Élastique + chaise", m: "Épaules, triceps", s: 3, r: 10, rest: 90,
      tip: "Assis, élastique sous la chaise, pousse au-dessus de la tête.",
      how: "Assis sur une chaise, élastique passé sous la chaise (ou sous les pieds), poignées à hauteur d'épaules.|Dos droit, pousse les poignées vers le plafond.|Redescends en 2–3 s jusqu'aux épaules.",
      tips: "Ne cambre pas : le dos reste contre le dossier ou gainé.|1 s de pause bras tendus.|Arrête la série à 1–2 reps de l'échec.",
      up: "Élastique plus fort, ou double-le|Prise plus courte|Descente de 4 s",
      down: "Élastique plus léger." },
    elatp: { n: "Élévations latérales partielles lourdes", g: "push", p: "elat", mat: "Élastique", m: "Épaules (deltoïdes moyens)", s: 3, r: 18, rest: 60,
      tip: "Élastique plus tendu, petites amplitudes sans relâcher la tension.",
      how: "Prends un élastique plus fort ou plus court que pour les élévations classiques, pieds dessus.|Lève les bras sur les côtés de la hanche jusqu'à mi-hauteur seulement, en gardant la tension.|Redescends en 2–3 s sans relâcher complètement l'élastique.",
      tips: "Amplitude partielle, tempo contrôlé : la brûlure est normale.|Coudes légèrement fléchis, poignets droits.|Ne hausse pas les épaules.",
      up: "Élastique encore plus fort ou doublé|Raccourcis la prise|Ajoute 1 s de pause en haut",
      down: "Utilise l'élastique des élévations classiques." },
    tirvert1: { n: "Tirage vertical un bras", g: "pull", p: "tirvert1", mat: "Élastique ancré en haut", m: "Grand dorsal, biceps", s: 3, r: 12, rest: 90,
      tip: "Un bras à la fois, tire le coude vers la hanche.",
      how: "Ancre l'élastique en haut, tiens-le d'une main, bras tendu, genou au sol ou debout.|Tire le coude vers la hanche en abaissant l'omoplate.|Remonte en 2–3 s. Termine toutes les reps d'un côté puis change.",
      tips: "Épaule basse, loin de l'oreille.|Ne tourne pas le buste.|1 s de pause coude près de la hanche.",
      up: "Élastique plus fort, ou double-le|Recule pour tendre l'élastique|Descente de 4 s",
      down: "Élastique plus léger, ou tirage vertical à deux bras." },
    curlm: { n: "Curl marteau élastique", g: "pull", p: "curlm", mat: "Élastique", m: "Biceps, brachial, avant-bras", s: 2, r: 14, rest: 60,
      tip: "Paumes face à face, monte les poignées sans bouger les coudes.",
      how: "Pied(s) sur l'élastique, paumes face à face (prise marteau), coudes collés au corps.|Monte les poignées vers les épaules sans bouger les coudes.|Redescends en 2–3 s.",
      tips: "Poignets neutres, pas de balancement.|1 s de pause en haut.|Les avant-bras travaillent aussi : utile en boxe et en JJB.",
      up: "Élastique plus fort, ou double-le|Raccourcis la prise|Descente de 4 s",
      down: "Élastique plus léger." },
    bulg: { n: "Split squat bulgare", g: "legs", p: "bulg", mat: "Chaise ou banc", m: "Cuisses, fessiers, équilibre", s: 2, r: 12, rest: 90,
      tip: "Pied arrière sur une chaise, descends sur la jambe avant.",
      how: "Pied arrière posé sur une chaise, pied avant à environ 60 cm, buste droit.|Descends en fléchissant le genou avant jusqu'à la cuisse parallèle au sol (2–3 s).|Pousse dans le talon avant pour remonter. Toutes les reps d'un côté puis change.",
      tips: "Genou avant dans l'axe du pied.|Poids sur le talon avant.|Ajoute un élastique sous le pied avant pour charger.",
      up: "Tiens un élastique sous le pied avant, poignées aux épaules|Descente de 4 s|Pause de 1 s en bas",
      down: "Appuie-toi d'une main au mur, ou fais des fentes classiques." }
  },

  /* Dessins : [x tête, y tête, corps, décor] sur une grille 100 × 62 */
  poses: {
    omil:     [50, 12, "M50 18V40L44 58M50 40L56 58M50 22L38 18L40 4M50 22L62 18L60 4", "M44 57L40 4M56 57L60 4"],
    tirvert:  [50, 16, "M50 22V44L44 58M50 44L56 58M50 26L36 30L36 18M50 26L64 30L64 18", "M30 2H70M36 2L36 18M64 2L64 18"],
    rowpen:   [30, 20, "M36 26L62 40M62 40L56 58M62 40L70 58M42 30L46 44", "M56 58L46 44"],
    pompel:   [84, 30, "M12 52L76 34M76 34V55", "M42 46Q52 32 62 42"],
    row1:     [30, 22, "M36 28L62 40M62 40L54 58M62 40L70 58M44 32L58 34L50 42", "M54 58L50 42"],
    pullover: [46, 12, "M46 18V40L40 58M46 40L52 58M46 22L70 8", "M90 2L70 8M60 24V40M57 36L60 40L63 36"],
    ecart:    [50, 10, "M50 16V40L44 58M50 40L56 58M50 22L30 16L16 26M50 22L70 16L84 26", "M16 26Q50 42 84 26"],
    yraise:   [30, 40, "M40 38L64 44M64 44L58 58M64 44L70 58M42 38L22 20M42 38L34 12", "M60 57L22 20"],
    pike:     [34, 50, "M80 56L46 16L26 42L20 56", "M8 57H92"],
    milsit:   [38, 8, "M38 14V38H60V58M38 20L26 14V2M38 20L50 14V2", "M30 38H66M32 38V58M36 58H56"],
    tirvert1: [50, 16, "M50 22V44L44 58M50 44L56 58M50 26L64 30L62 18", "M54 2H72M62 2L62 18"],
    curlm:    [50, 10, "M50 16V40L44 58M50 40L56 58M50 22L47 36L58 30", "M46 57L58 30"],
    bulg:     [46, 8, "M46 14V34M46 34L62 42V58M46 34L30 48L20 42M46 20L58 26", "M12 42H28M16 42V58"]
  }
};
