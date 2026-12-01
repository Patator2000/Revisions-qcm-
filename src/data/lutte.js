// Lutte (L1 STAPS) : préparation du CCI théorique, 20 questions ouvertes.
// Corrigés rédigés à partir de la copie corrigée de Thomas (CCI 1 du 21/10, 9,25/20) et du règlement UWW.
const LUTTE_PARTS = {
  L: "Le CCI théorique (20 questions)"
};
const LUTTE_THEMES = {
  L1: "Sports de combat : définition, finalités, règles",
  L2: "Arts martiaux et histoire des luttes",
  L3: "Règlement de la lutte olympique",
  L4: "Technique et vocabulaire",
  L5: "Cours : classification, luttes du monde, Jeux olympiques"
};

// Questions ouvertes : [partie, thème, question, éléments attendus]
const LUTTE_OPEN = [
["L","L1","1. Quelles sont les 5 finalités des sports de combat permettant la domination de son adversaire ? Donne un sport en exemple pour chacune.",[
  "La mise à terre de l'adversaire (ex. judo, lutte sénégalaise : faire toucher le sol)",
  "Le maintien au sol (ex. lutte : le tombé ; judo : l'immobilisation)",
  "La conquête et la préservation du territoire (ex. sumo : faire sortir l'adversaire du cercle)",
  "La soumission de l'adversaire par une clé ou un étranglement (ex. judo, où la clé ne se fait qu'au coude ; jiu-jitsu brésilien)",
  "La mise hors combat de l'adversaire : le K.-O. (ex. boxe)",
  "Ce sont les 5 finalités de ton cours. Ta copie avait « amenée de l'adversaire » sans « à terre » et la « supériorité technique » à la place de la conquête du territoire"]],
["L","L1","2. Donnez une définition des sports de combat.",[
  "Définition du cours : « des pratiques individuelles d'affrontement, face à face, dans lesquelles il y a constamment contre-communication entre les adversaires »",
  "« Ces pratiques se distinguent entre elles par un certain rapport de distance, avec la médiation ou non d'une arme »",
  "Combattre, c'est imposer physiquement à l'adversaire un état corporel qu'il refuse activement, l'empêcher d'atteindre le même but, en respectant son intégrité physique",
  "Il faut une opposition réelle : sans opposition (catch, capoeira, aïkido, compétition de kata), c'est une activité simulacre, pas un sport de combat",
  "C'est une opposition réglementée et codifiée, qui se gagne aux points ou par différents moyens"]],
["L","L1","3. Quel est le double intérêt des règles dans les sports de combat ?",[
  "Protéger les combattants : préserver leur intégrité physique (coups et prises interdits, catégories de poids, arbitrage)",
  "Donner un sens à l'affrontement : fixer ce qui est autorisé et comment on gagne (les finalités), ce qui rend le combat équitable et comparable",
  "Formule à retenir : la règle sécurise et elle définit le jeu"]],
["L","L2","4. Qu'est-ce qu'un kata en judo et en karaté ?",[
  "Une « forme » : un enchaînement codifié et préétabli de techniques, toujours exécuté dans le même ordre",
  "En karaté : exécuté seul, contre un ou plusieurs adversaires imaginaires",
  "En judo : exécuté à deux, un qui exécute la technique (tori) et un qui la subit (uke)",
  "Il sert à apprendre, mémoriser et transmettre les techniques et les principes de l'art martial",
  "Il peut être jugé en compétition (précision, rythme, puissance, attitude)",
  "Le cours le définit comme un répertoire de techniques codifiées et répertoriées ; une compétition de kata n'est pas un sport de combat, faute d'opposition réelle"]],
["L","L2","5. Quel est l'art martial ancestral japonais qui est à l'origine du judo et du karaté ?",[
  "Le ju-jitsu (jujutsu), l'art martial des samouraïs",
  "Jigoro Kano a fondé le judo en 1882 à partir du ju-jitsu, en retirant les techniques les plus dangereuses"]],
["L","L2","6. Quelle est la particularité de la lutte turque ? Comment s'appellent les pratiquants de sumo ?",[
  "Lutte turque (yağlı güreş) : les lutteurs sont enduits d'huile d'olive",
  "Ils portent un pantalon de cuir, le kispet ; on peut saisir l'adversaire par ce pantalon",
  "Le plus célèbre tournoi est celui de Kırkpınar, à Edirne, l'un des plus anciens du monde",
  "Elle servait à entraîner les soldats ; la culotte en peau de buffle pèse environ 13 kg ; le but est de mettre l'adversaire sur le dos",
  "Les pratiquants de sumo sont les sumotoris, ou rikishis (« homme fort »), qui portent le mawashi, une bande de tissu nouée à la taille"]],
["L","L2","7. Quels étaient les trois activités de combat pratiquées par les Grecs aux Jeux olympiques antiques ? De quels sports modernes étaient-ils les ancêtres ?",[
  "La lutte, appelée palè ; la lutte debout s'appelle l'orthopalè",
  "Le pugilat, combat avec les poings protégés par des lanières de cuir",
  "Le pancrace, qui mélange lutte et coups (attention à l'orthographe : pancrace, pas « pancréas »)",
  "Ils sont les ancêtres (et non « originaires ») de la lutte, de la boxe et des arts martiaux mixtes (MMA)"]],
["L","L2","8. À quelle époque fut créée la lutte gréco-romaine ? Quelle est sa caractéristique principale ?",[
  "Au XIXe siècle, en France : on l'appelait d'abord la « lutte française », avant de la baptiser « gréco-romaine » en référence à l'Antiquité",
  "Elle est au programme des premiers Jeux olympiques modernes, à Athènes en 1896 (1896 n'est pas sa date de création)",
  "Caractéristique : on lutte uniquement avec le haut du corps",
  "Interdiction de saisir l'adversaire sous la ceinture et d'utiliser les jambes pour attaquer (pas de crocs-en-jambe ni de ceinturage des jambes)"]],
["L","L2","9. Comment s'appelait le fondateur du judo ? Que veut dire « judo » ?",[
  "Jigoro Kano (1860-1938), qui fonde le judo en 1882 au Kodokan, à Tokyo",
  "Judo signifie « la voie de la souplesse » : ju = souplesse, do = la voie",
  "Ta copie ne donnait que « M. Kano » sans le prénom, et pas le sens du mot"]],
["L","L4","10. Quelles sont les différences essentielles entre la lutte libre et le judo ?",[
  "Tenue : maillot (justaucorps) en lutte ; judogi (kimono) en judo, qui sert aux saisies",
  "Saisies : en lutte libre, on peut saisir et attaquer les jambes avec les mains ; en judo, c'est interdit",
  "Victoire : en lutte, par tombé (deux omoplates au tapis) ou aux points ; en judo, par ippon (projection sur le dos avec force, vitesse et contrôle, immobilisation, clé ou étranglement)",
  "Clés et étranglements : autorisés en judo (clé au coude uniquement), interdits en lutte",
  "Surface : tapis circulaire en lutte ; tatami (à l'origine en paille de riz) en judo",
  "Durée : 2 x 3 min en lutte ; 4 min en judo, où le combat au sol est court"]],
["L","L3","11. Comment s'appelle la surface de combat en lutte ? Quelle est sa dimension ?",[
  "Le tapis",
  "La surface de combat est un cercle de 9 m de diamètre",
  "Il comprend la zone centrale de lutte (7 m de diamètre) et une bande rouge de 1 m de large, la zone de passivité",
  "La surface de protection totale mesure 12 m x 12 m",
  "Le cercle central fait 1 m de diamètre : c'est là que commence le combat (ta copie donnait seulement ce cercle, d'où le 0)"]],
["L","L3","12. Quelle est la durée d'un combat de lutte olympique ?",[
  "Deux périodes de 3 minutes",
  "Séparées par une pause de 30 secondes",
  "Le temps est arrêté à chaque interruption de l'arbitre (sorties, consultations)",
  "Le combat peut s'arrêter avant la fin : tombé, supériorité technique, disqualification"]],
["L","L3","13. Donnez la cotation des actions en lutte debout.",[
  "2 points : amenée au sol (takedown), l'attaquant passe derrière l'adversaire et le contrôle au sol ; c'est l'oubli relevé sur ta copie (« 2 points ? »)",
  "4 points : amenée au sol directement en position de danger, ou projection de grande amplitude",
  "5 points : projection de grande amplitude qui envoie l'adversaire directement en position de danger",
  "1 point : sortie de tapis, quand l'adversaire met un pied hors de la surface de combat",
  "1 point aussi à l'adversaire sur certaines fautes (passivité sanctionnée, refus de prise)"]],
["L","L3","14. Donnez la cotation des actions en lutte au sol.",[
  "Tombé : fin du combat, victoire",
  "2 points : mise en danger de l'adversaire, par exemple par un retournement (le croisillon donne 2 points à chaque tour complet)",
  "Renversement : le lutteur dessous passe dessus et prend le contrôle ; ta copie le comptait 1 point, ton prof a noté 2 points : retiens la valeur de ton cours",
  "Le passage dans le dos (passage arrière) est une action debout, pas au sol : c'est la correction « debout ! » de ta copie"]],
["L","L3","15. Que vérifie l'arbitre sur les deux lutteurs avant le combat ? Comment s'appelle ce protocole ?",[
  "Les ongles (coupés courts)",
  "La transpiration et l'absence de produit gras ou glissant sur le corps",
  "La tenue : maillot rouge ou bleu, chaussures sans boucle ni partie métallique",
  "L'absence de bijoux, d'objets métalliques ou rigides ; les bandages et les genouillères",
  "Le nom du protocole : reprends celui de ton cours (ta copie a eu les points avec « START »)"]],
["L","L3","16. Donnez la définition de la mise en danger.",[
  "Le dos du défenseur est tourné vers le tapis",
  "La ligne du dos (ou des épaules) du défenseur forme un angle de moins de 90° avec le tapis",
  "Le défenseur résiste avec la tête, les épaules ou les coudes pour ne pas être tombé",
  "Ta copie parlait de l'adversaire « qui attaque » : c'est le dos du DÉFENSEUR qui compte"]],
["L","L3","17. Donnez la définition du tombé.",[
  "Les deux omoplates du défenseur touchent le tapis en même temps",
  "Elles sont maintenues le temps que l'arbitre constate le tombé (il compte mentalement)",
  "L'arbitre frappe alors le tapis et siffle : le tombé met fin au combat, quel que soit le score",
  "Ta copie donnait « 2 secondes » : le prof a corrigé par « mentalement »"]],
["L","L4","18. Donnez la définition de la garde en lutte. Distinguez deux gardes au sol en lutte libre.",[
  "Définition : la garde est la position de base du lutteur, prête à attaquer et à se défendre (ta copie oubliait la définition)",
  "Appuis écartés, genoux fléchis, buste penché vers l'avant, bras devant, centre de gravité bas",
  "Garde au sol à quatre pattes : mains et genoux au tapis, utile pour se relever ou contre-attaquer",
  "Garde au sol à plat ventre : bras et jambes écartés pour se protéger, il est plus difficile pour l'adversaire de retourner le lutteur"]],
["L","L4","19. Quelle est la différence entre une saisie et un contrôle ?",[
  "La saisie : une prise de main sur une partie du corps de l'adversaire (poignet, bras, nuque, jambe) ; ce n'est pas une clé articulaire",
  "Le contrôle : un ensemble de saisies qui maîtrise l'adversaire et limite ses mouvements (ex. verrouiller le bras et la tête ensemble)",
  "La saisie est un moyen, le contrôle une maîtrise de l'adversaire"]],
["L","L4","20. Qu'est-ce qu'une préaction en lutte ? Donnez des exemples.",[
  "Une action préparatoire qui crée une opportunité d'attaque : déséquilibrer, provoquer une réaction, ouvrir la garde de l'adversaire",
  "Exemples : tirer sur le bras",
  "Le « snap » : tirer la nuque vers le bas",
  "Pousser-tirer pour déséquilibrer",
  "Fléchir les jambes comme une feinte d'attaque"]]
];

// Bonus tiré du cours (définition de Parlebas, classification, 3 voies)
LUTTE_OPEN.push(
["L","L5","Bonus. Donnez la définition de la lutte (Pierre Parlebas).",[
  "« Un sport de combat où le contact corporel est direct, dans lequel la maîtrise de l'adversaire passe nécessairement par la préhension et la manipulation de celui-ci »",
  "C'est donc un sport de combat de préhension : prises, saisies et contrôles sur l'adversaire",
  "Opposition directe, entre adversaires de poids voisins, sur une surface qui autorise les chutes, dans un espace (le cercle) et un temps limités",
  "La victoire avant la fin du temps : par tombé ou par supériorité ; sinon aux points, debout et au sol"]],
["L","L5","Bonus. Comment classe-t-on les sports de combat ? Donnez des exemples.",[
  "Ils se différencient par le but (mettre K.-O., soumettre, faire un tombé...) et par la manière (préhension ou percussion)",
  "Percussion : boxe anglaise, boxe française, karaté, taekwondo",
  "Préhension : judo, sumo, lutte, sambo",
  "Mixtes : MMA",
  "Ils se distinguent aussi par la tenue, les traditions (saluer) et la surface de combat (tapis, tatami, cage)"]],
["L","L5","Bonus. Quelle différence entre art de la guerre, art martial et sport de combat ?",[
  "L'art de la guerre : destiné à la préparation militaire, tout est permis ; c'est la voie externe",
  "L'art martial : ajoute une dimension spirituelle et méditative ; c'est la voie interne",
  "Le sport de combat : la troisième voie, codifiée et réglementée, tournée vers la compétition"]]
);

// Quelques vrai/faux pour réviser vite
const LUTTE_Q = [
["L","L1","Les règles des sports de combat servent à la fois à protéger les combattants et à définir comment on gagne.",1,"C'est le double intérêt des règles : sécurité et sens de l'affrontement."],
["L","L1","Le K.-O. en boxe est un exemple de mise hors d'état de combattre.",1,"Le K.-O. est l'exemple type de cette finalité."],
["L","L1","Le tombé en lutte est un exemple de soumission de l'adversaire.",0,"Le tombé est un maintien au sol. La soumission passe par une clé ou un étranglement (judo, jiu-jitsu)."],
["L","L2","Le judo et le karaté viennent du ju-jitsu.",1,"Le ju-jitsu, art martial des samouraïs, est à l'origine des deux."],
["L","L2","Judo signifie « la voie de la souplesse ».",1,"Ju = souplesse, do = la voie."],
["L","L2","Le fondateur du judo est Jigoro Kano.",1,"Il le fonde en 1882, au Kodokan."],
["L","L2","En lutte turque, les lutteurs sont enduits d'huile d'olive.",1,"C'est la yağlı güreş ; ils portent aussi un pantalon de cuir, le kispet."],
["L","L2","Le pancrace des Jeux antiques est l'ancêtre de la boxe.",0,"Le pancrace (lutte + coups) est l'ancêtre des arts martiaux mixtes ; la boxe descend du pugilat."],
["L","L2","La lutte gréco-romaine a été créée en 1896.",0,"Elle naît au XIXe siècle en France (« lutte française »). 1896, c'est son entrée aux premiers JO modernes."],
["L","L2","En lutte gréco-romaine, il est interdit de saisir l'adversaire sous la ceinture.",1,"On lutte uniquement avec le haut du corps, sans utiliser les jambes."],
["L","L3","Un combat de lutte olympique dure deux périodes de 3 minutes, séparées par 30 secondes de pause.",1,"2 x 3 min, 30 s de pause."],
["L","L3","La surface de combat en lutte est un cercle de 1 m de diamètre.",0,"Le cercle de 1 m est le cercle central. La surface de combat fait 9 m de diamètre, bande de passivité comprise."],
["L","L3","Une amenée au sol (takedown) debout rapporte 2 points.",1,"2 points ; 4 si l'adversaire est amené directement en position de danger."],
["L","L3","Une projection de grande amplitude qui envoie directement l'adversaire en position de danger vaut 5 points.",1,"C'est la cotation la plus haute en lutte debout."],
["L","L3","Une sortie de tapis rapporte 1 point à l'adversaire.",1,"Un pied hors de la surface de combat suffit."],
["L","L3","La mise en danger se définit par le dos de l'attaquant tourné vers le tapis.",0,"C'est le dos du DÉFENSEUR, à moins de 90° du tapis."],
["L","L3","Le tombé correspond au contact simultané des deux omoplates du défenseur avec le tapis.",1,"Maintenu le temps que l'arbitre le constate : le combat s'arrête."],
["L","L4","Une saisie est une clé articulaire.",0,"Une saisie est une prise de main (poignet, nuque, bras). Un contrôle est un ensemble de saisies."],
["L","L4","Tirer la nuque de l'adversaire vers le bas (« snap ») est une préaction.",1,"Une préaction prépare l'attaque en déséquilibrant ou en provoquant une réaction."],
["L","L4","En lutte libre, on peut attaquer les jambes avec les mains, contrairement au judo.",1,"Différence majeure avec le judo actuel, où c'est interdit."],
["L","L1","La conquête et la préservation du territoire fait partie des finalités des sports de combat.",1,"Exemple : le sumo, où l'on fait sortir l'adversaire du cercle."],
["L","L1","Le catch, l'aïkido et la compétition de kata sont des sports de combat.",0,"Sans opposition réelle, ce sont des activités simulacres."],
["L","L1","En judo, la soumission par clé articulaire ne se fait qu'au coude.",1,"Seules les clés au coude sont autorisées."],
["L","L5","Le judo, le sumo et le sambo sont des sports de combat de préhension.",1,"Avec la lutte. La boxe, le karaté et le taekwondo sont de percussion ; le MMA est mixte."],
["L","L5","Selon Parlebas, en lutte, la maîtrise de l'adversaire passe nécessairement par la préhension et la manipulation.",1,"C'est la définition de la lutte du cours."],
["L","L5","L'art martial correspond à la voie externe, tournée vers la préparation militaire.",0,"La voie externe, c'est l'art de la guerre. L'art martial ajoute la dimension spirituelle : la voie interne."],
["L","L5","La lutte libre est entrée aux Jeux olympiques en 1904, la lutte féminine en 2004.",1,"Gréco-romaine 1896, libre 1904, féminine 2004."],
["L","L5","Le judo est olympique depuis 1972 pour les hommes et 1992 pour les femmes.",1,"Karaté : 2021 ; taekwondo : 2000 ; boxe : 1904 et 2012 pour les femmes."],
["L","L5","Le gouren est la lutte bretonne, rattachée à la Fédération française de lutte.",1,"Le but est de mettre l'adversaire sur le dos ; le vainqueur gagnait autrefois un bélier."],
["L","L5","En lutte mongole, le perdant passe sous le bras du vainqueur, qui imite un oiseau.",1,"La bökh servait à préparer les guerriers mongols."],
["L","L5","Le sambo a été créé aux États-Unis.",0,"Il a été créé en URSS, en mélangeant lutte et judo."],
["L","L5","Le judo est arrivé en France vers 1935.",1,"Le Kodokan, fondé par Jigoro Kano en 1882, est la salle d'origine du judo."]
];

const LUTTE_COURS = {
  titre: "Fiche CCI lutte",
  type: "fiches",
  chapitres: [
  {
    id: "CCI", titre: "Les 20 questions du CCI et ce qu'il faut écrire", fmt: "open", sujets: true,
    themes: ["L1", "L2", "L3", "L4", "L5"],
    sections: [
      {h: "Méthode", pts: [
        "Chaque question vaut environ 1 point : réponds à **toutes les parties** de la question (beaucoup en ont deux : « Que veut dire judo ? », « Quelle est sa dimension ? »).",
        "Commence par la **définition** quand on te demande « qu'est-ce que », puis donne un **exemple**.",
        "Soigne le **vocabulaire** : pancrace, amenée **au sol**, dos du **défenseur**, ancêtre (pas « originaire »).",
        "Pour les cotations, donne la **valeur en points** et une phrase qui décrit l'action.",
        "Ta copie du 21/10 : 9,25/20. Les points perdus viennent surtout d'oublis (2e partie de question, définition manquante) plus que d'erreurs."
      ]}
    ]
  }
  ]
};
