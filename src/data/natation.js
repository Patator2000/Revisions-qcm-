// ===================== NATATION (L1 STAPS) =====================
// Deux parties évaluées séparément : le règlement et l'histoire.
// Format des évals : QCM, propositions A à E, une ou plusieurs justes ;
// +0,4 par proposition juste cochée, -0,2 par proposition fausse cochée.
// [partie, thème, énoncé, [propositions A..E], [indices des justes], explication]
const NAT_PARTS = {
  R: "Partie 1 - Le règlement",
  H: "Partie 2 - L'histoire",
  A: "Partie 3 - Analyser la performance (calculs)"
};
const NAT_THEMES = {
  R1: "Règlement 1 - FFN, records et compétitions",
  R2: "Règlement 2 - Juges, séries et départ",
  R3: "Règlement 3 - La course, le matériel et le bassin",
  R4: "Règlement 4 - Les nages et le 4 nages",
  H1: "Histoire 1 - Des origines à la sportivisation",
  H2: "Histoire 2 - Les grandes dates olympiques",
  H3: "Histoire 3 - De la FINA à World Aquatics, les combinaisons",
  H4: "Histoire 4 - Disciplines et Paris 2024",
  A1: "Analyse - Vitesse, fréquence, amplitude, indice de nage"
};
// Quelques vrai/faux pour réviser vite les calculs d'analyse (2e chance) ; les évals restent en QCM A à E
const NAT_Q = [
["A","A1","Un 50 m nagé en 25 s correspond à une vitesse moyenne de 2 m/s.",1,"Vitesse = distance / temps = 50 / 25 = 2 m/s."],
["A","A1","En crawl, 60 coups de bras correspondent à 60 cycles.",0,"Un cycle = un coup de bras droit + un coup de bras gauche : 60 coups de bras = 30 cycles. Pareil en dos."],
["A","A1","En brasse, un coup de bras compte pour un cycle.",1,"Papillon et brasse : les deux bras travaillent ensemble, 1 coup = 1 cycle."],
["A","A1","Pour calculer l'amplitude, on garde la coulée dans la distance parcourue.",0,"On retire la coulée en temps ET en distance : amplitude, fréquence et indice se calculent sur la partie nagée."],
["A","A1","L'indice de nage se calcule en multipliant la vitesse de nage par l'amplitude.",1,"Indice = vitesse x amplitude : il mesure la capacité à aller vite avec peu de cycles."],
["A","A1","Au haut niveau, l'indice de nage est plus élevé en brasse qu'en crawl.",0,"Repères : crawl 4-4,5, dos 3,5-4, papillon 3,2-3,8, brasse 2,6-3. La brasse a l'indice le plus bas."],
["A","A1","Au haut niveau, la fréquence gestuelle est plus élevée en dos qu'en papillon.",0,"Repères : papillon 55-56, crawl 52-53, brasse 50, dos 46-47 cycles/min. Le dos est le plus lent."],
["A","A1","Sur un 200 m, passer en 1'00\"00 aux 100 m puis nager le second 100 m en 59\"00 est un negative split.",1,"Negative split : la seconde moitié de course est plus rapide que la première."],
["A","A1","Sur un 100 m papillon, le premier 50 m représente environ 46,8 % du temps total.",1,"Papillon 46,8 / 53,2 % : c'est la nage où l'on ralentit le plus en fin de course."],
["A","A1","Sur un 4 nages, la brasse est la partie qui prend le plus de temps.",1,"200 4N : papillon 22 %, dos 25 %, brasse 29 %, NL 24 %."]
];
const NAT_MCQ = [
// ===================== R1 - FFN, records, compétitions =====================
["R","R1","Le rôle de la FFN :",["Élaborer des règlements","Des règlements qui s'appliquent à tous les niveaux de compétition","Des règlements réservés aux compétitions internationales","Établir un programme de compétitions","Homologuer les records du monde à la place de World Aquatics"],[0,1,3],"La FFN élabore des règlements valables à tous les niveaux et établit un programme de compétitions. Les records du monde relèvent de World Aquatics."],
["R","R1","Le suivi des records :",["Jusqu'en 1957, ils pouvaient être établis dans tous les bassins","À partir de 1957, uniquement en bassin de 50 m","À partir de 1957, uniquement en bassin de 25 m","Depuis 1991, il existe des records en 50 m et en 25 m","Depuis 1972, ils sont homologués au centième de seconde"],[0,1,3,4],"Tous bassins jusqu'en 1957, puis 50 m seulement, puis 50 m et 25 m à partir de 1991 ; centième de seconde depuis 1972."],
["R","R1","Les compétitions mondiales :",["JO en bassin de 50 m, tous les 4 ans","Championnats du monde en 50 m créés en 1973, tous les 2 ans","Championnats du monde en 25 m créés en 1973","Championnats du monde en 25 m créés en 1993, l'hiver","Coupe du monde : circuit annuel en 25 m créé en 1989"],[0,1,3,4],"Les mondiaux en 25 m datent de 1993 (l'hiver, tous les 2 ans) ; c'est le 50 m qui date de 1973."],
["R","R1","Les compétitions européennes :",["Championnats d'Europe en 50 m créés en 1926","LEN fondée en 1927","LEN fondée avant les premiers championnats d'Europe","Championnats d'Europe en 25 m créés en 1991, l'hiver","Championnats d'Europe en 25 m tous les 4 ans"],[0,1,3],"Europe 50 m en 1926, LEN en 1927 (donc après), Europe 25 m en 1991, tous les 2 ans l'hiver."],
["R","R1","Les Jeux olympiques :",["Se nagent en bassin de 25 m","Ont lieu tous les 4 ans","Sont organisés avec un COJO depuis 1896","Ont lieu tous les 2 ans","Se nagent en bassin de 50 m"],[1,2,4],"JO : bassin de 50 m, tous les 4 ans, avec un COJO (comité d'organisation) depuis 1896."],
// ===================== R2 - Juges, séries, départ =====================
["R","R2","Les juges et officiels :",["Le juge-arbitre lance chaque série","Le starter donne le départ","Il y a des juges de virage et des juges de nage sur les côtés","Il y a 1 chronométreur par ligne","Les chronométreurs prennent les temps au centième"],[0,1,2,4],"3 chronométreurs par ligne, au centième ; le chronométrage électronique s'ajoute dans les grandes compétitions."],
["R","R2","Le chronométrage et la vidéo :",["3 chronométreurs par ligne","Ils prennent aussi les temps intermédiaires","Le chronométrage électronique est utilisé dans les grandes compétitions","La vidéo (VAR) est utilisée depuis 2023","La vidéo est interdite en natation"],[0,1,2,3],"VAR depuis 2023."],
["R","R2","L'organisation des séries :",["Les meilleurs temps nagent au centre, en ligne 4","Les meilleurs nagent en premier","Les meilleurs nagent en dernier","Les meilleurs ne nagent pas ensemble quand il y a des demi-finales ou une finale","Ces règles avantagent les meilleurs"],[0,2,3,4],"Les grandes règles avantagent les meilleurs : au centre, en dernier, et séparés dans les séries."],
["R","R2","Le bassin de 10 lignes et les ex-aequo :",["Le bassin de 10 lignes est possible depuis 2009","Dans un bassin de 10 lignes, les lignes 0 et 9 peuvent être utilisées","En cas d'ex-aequo, on organise un barrage","Le barrage est obligatoire quelle que soit la distance","Les ex-aequo sont départagés à la pièce"],[0,1,2],"Barrage en cas d'égalité, sauf au-delà de 200 m."],
["R","R2","Les départs :",["Départ dans l'eau en dos","Départ dans l'eau pour le relais 4 nages","Départ plongé du plot en brasse","Départ dans l'eau en papillon","Départ plongé du plot en nage libre"],[0,1,2,4],"Dos et relais 4 nages (premier nageur en dos) : dans l'eau. Brasse, papillon, nage libre et relais NL sont des nages ventrales : départ plongé."],
["R","R2","Les coups de sifflet avant le départ :",["Plusieurs coups brefs : enlever ses vêtements","Un long coup : monter sur le plot","Un long coup : prendre une position libre sur le plot","En dos, au long coup de sifflet, on saute dans l'eau et on se place","Un coup bref : le départ est donné"],[0,1,2,3],"Puis le « À vos marques » du starter, et le signal (bip ou sifflet)."],
["R","R2","Au « À vos marques » :",["Le nageur prend sa position de départ","Il doit avoir au moins un pied à l'avant du plot","Ses deux mains doivent toucher l'avant du plot","La position des mains est libre","Le signal n'est donné que quand tous les nageurs sont immobiles"],[0,1,3,4],"Au moins un pied à l'avant du plot ; mains libres ; immobilité avant le signal."],
["R","R2","Le faux départ :",["Un premier faux départ est toléré","Aucun faux départ n'est autorisé","Le signal peut être un bip ou un sifflet","Le signal peut être donné même si un nageur bouge","Le nageur qui part avant le signal est disqualifié"],[1,2,4],"Règle du départ unique : pas de faux départ autorisé."],
// ===================== R3 - Course, matériel, bassin =====================
["R","R3","Pendant la course :",["Les courses individuelles séparent filles et garçons","Il existe désormais des relais mixtes","Un nageur peut changer de couloir s'il ne gêne personne","Il doit rester dans le même couloir et terminer la course","Un nageur qui a fini doit quitter le bassin sans gêner les autres"],[0,1,3,4],"Même couloir du début à la fin ; interdiction de gêner intentionnellement."],
["R","R3","Ce qui est autorisé ou interdit dans l'eau :",["Toucher le fond en nage libre, sans s'en servir pour avancer","Pousser sur le fond en nage libre","Toucher la ligne d'eau","Tirer sur la ligne d'eau","Régler l'allure d'un nageur depuis le bord"],[0,2],"Toucher le fond ou la ligne : oui. Pousser, tirer, se faire aider ou régler l'allure : non."],
["R","R3","Les relais :",["La prise de relais se fait depuis le plot","Le temps du premier nageur est officiel","Les temps des trois autres nageurs sont officiels","On tolère un départ jusqu'à 0,03 s avant le toucher du nageur précédent","Le nageur suivant peut partir dans l'eau"],[0,1,3],"Seul le premier part au signal : son temps est officiel. Tolérance de -0,03 s sur la prise de relais."],
["R","R3","Le matériel :",["Aucun matériel ne doit augmenter la flottaison ou la vitesse","Les lunettes sont autorisées","Les straps sont autorisés sans restriction","Le bonnet peut être fixé au maillot","Le maillot porte le logo World Aquatics"],[0,1,4],"Pas de strap sauf avis médical ; bonnet non fixé au maillot et en forme de tête."],
["R","R3","Le bonnet :",["Il doit avoir la forme de la tête","Il peut être fixé au maillot","Il ne peut pas être fixé au maillot","Il est interdit en compétition","Il ne doit pas améliorer la vitesse"],[0,2,4],"Comme tout le matériel, il ne doit pas améliorer la flottaison ou la vitesse."],
["R","R3","Le bassin de compétition :",["50 m sur 25 m","10 lignes","Repères (flotteurs) à 5 m et à 15 m","Eau entre 25 et 28 °C","Eau entre 18 et 22 °C"],[0,1,2,3],"Profondeur indiquée dans le cours : 2,5 m. 5 m : repère des virages en dos ; 15 m : limite de coulée."],
// ===================== R4 - Les nages =====================
["R","R4","La nage libre :",["Le nageur peut nager n'importe quelle nage","Le crawl est obligatoire","Le virage peut se faire de n'importe quelle manière","La coulée est limitée à 15 m, jugée à la tête","La coulée est illimitée"],[0,2,3],"En pratique tout le monde nage le crawl, mais ce n'est pas obligatoire."],
["R","R4","La nage libre dans le 4 nages :",["Elle peut être nagée en dos","Elle ne peut pas être du dos, de la brasse ou du papillon","Elle doit être ventrale","Elle peut être nagée en brasse","La position ventrale peut être quittée pour le virage"],[1,2,4],"Dans le 4 nages, la NL est ventrale, sauf au moment du virage et de la reprise de nage."],
["R","R4","Les distances en nage libre :",["Femmes : 50, 100, 200, 400, 800 m","Le 1500 m femmes a longtemps été absent","Hommes : le 800 m a longtemps été absent","Hommes : pas de 1500 m","Relais 4 x 100 m et 4 x 200 m, femmes et hommes"],[0,1,2,4],"Hommes : 50 à 1500 m, avec longtemps pas de 800 m. Femmes : longtemps pas de 1500 m."],
["R","R4","La brasse, en nage :",["Nage sur le ventre","La tête coupe la surface à chaque cycle","Ordre d'un cycle : jambes puis bras","Bras simultanés","Coudes dans l'eau au retour des bras"],[0,1,3,4],"Ordre : bras puis jambes. Les coudes dans l'eau la distinguent du papillon."],
["R","R4","La brasse, bras et jambes :",["Les mains ne doivent pas dépasser les hanches","Les mains peuvent aller au-delà des hanches à chaque traction","Les jambes sont simultanées","Les pieds sont tournés vers l'extérieur","Une ondulation est autorisée à chaque cycle"],[0,2,3],"L'ondulation n'est autorisée qu'une fois, pendant la coulée."],
["R","R4","La brasse, coulées, virages et arrivée :",["Toucher le mur à deux mains en même temps","Toucher à une main suffit","La coulée enchaîne ondulation, traction plus bas que les hanches, puis ciseau","La coulée peut se faire sur n'importe quelle distance","La coulée de brasse est limitée à 15 m"],[0,2,3],"Pas de limite de 15 m en brasse, contrairement aux autres nages."],
["R","R4","Les distances olympiques en brasse, dos et papillon :",["100 m et 200 m, hommes et femmes","Un 50 m ajouté aux JO de 2028","Le 50 m existe déjà aux JO depuis 1988","400 m pour chacune de ces nages","Un 50 m ajouté seulement en brasse"],[0,1],"100 et 200 m dans les trois nages, plus un 50 m en 2028 dans les trois. Le 50 m de 1988 est en nage libre."],
["R","R4","Le dos :",["Nage dorsale","Roulis possible jusqu'à 90°","Au virage, le nageur peut passer sur le ventre","Départ plongé du plot","Distances olympiques : 100 et 200 m"],[0,1,2,4],"Départ dans l'eau ; 50 m ajouté en 2028."],
["R","R4","Le papillon :",["Nage ventrale","Le nageur reste à la surface","Retour des bras simultané au-dessus de l'eau","Les jambes peuvent faire un ciseau de brasse simultané","Arrivée à deux mains"],[0,1,2,4],"Jambes simultanées mais pas de mouvement de brasse : ondulation."],
["R","R4","La coulée en papillon :",["Elle est limitée à 15 m","Elle est jugée à la tête","Une traction de bras permet de sortir","Elle est illimitée","Elle est jugée aux pieds"],[0,1,2],"15 m maximum, jugée à la tête, puis une traction pour sortir."],
["R","R4","Le 4 nages individuel :",["Chaque nage couvre un quart de la distance","Ordre : papillon, dos, brasse, nage libre","Ordre : dos, brasse, papillon, nage libre","Distances olympiques : 200 et 400 m","Chaque virage de changement de nage suit la règle d'arrivée de la nage terminée"],[0,1,3,4],"Individuel : P-D-B-NL. L'ordre D-B-P-NL est celui du relais."],
["R","R4","Le relais 4 nages :",["Ordre : dos, brasse, papillon, nage libre","Ordre : papillon, dos, brasse, nage libre","Le premier nageur part dans l'eau","Il existe chez les femmes, les hommes et en mixte","Il n'existe que chez les hommes"],[0,2,3],"Le relais commence par le dos, d'où le départ dans l'eau."],
// ===================== H1 - Origines et sportivisation =====================
["H","H1","Les premières traces de la nage :",["Peintures rupestres vers -5000","Hiéroglyphe pour nager dans l'Égypte antique","La pratique sportive a environ 150 ans","Les activités aquatiques n'apparaissent qu'au Moyen Âge","Babyloniens et Assyriens ont laissé des traces de pratiques aquatiques"],[0,1,2,4],"Activités aquatiques depuis la Préhistoire ; pratique sportive récente (environ 150 ans)."],
["H","H1","Dans l'Antiquité et au Moyen Âge :",["Les thermes sont un lieu de pratique aquatique","On trouve des traces chez les Étrusques, les Grecs et les Romains","Les Vikings nagent aussi","Les Japonais pratiquent la nage au Moyen Âge","Les JO antiques comportent des épreuves de natation"],[0,1,2,3],"Le cours cite thermes, Étrusques, Grecs, Romains, Vikings et Japonais ; pas de natation aux JO antiques."],
["H","H1","Les finalités de la nage au fil de l'histoire :",["Militaires","Sécuritaires","Hygiéniques","Thérapeutiques","Uniquement sportives dès l'Antiquité"],[0,1,2,3],"S'y ajoutent les finalités ludiques, puis sportives."],
["H","H1","Les finalités sécuritaires et hygiéniques :",["Une loi de 1794 prévoit d'apprendre à nager à l'école si possible","Au début du XIXe siècle, les bains de mer se développent pour l'hygiène","La loi de 1794 rend la natation obligatoire en compétition","Les bains de mer ont d'abord une visée sportive","Savoir nager doit éviter la noyade"],[0,1,4],"1794 : nager à l'école si possible ; bains de mer pour l'hygiène et la santé."],
["H","H1","La sportivisation :",["1837 : création de la NSS en Grande-Bretagne","La NSS forme des maîtres de nage et des nageurs professionnels","1846 : premiers championnats nationaux","1899 : premiers championnats de France","1873 : premier club français, à Paris"],[0,1,2,3],"Le premier club français est créé au Havre en 1873."],
["H","H1","La traversée de la Manche :",["Première traversée en 1875","Environ 32 km","Environ 21 h 45 de nage","Moins de 10 heures","Première traversée en 1926"],[0,1,2],"1875 : environ 32 km en 21 h 45."],
["H","H1","Les premiers JO :",["1896 : épreuves en mer","1900 à Paris : épreuves dans la Seine","1904 aux États-Unis : lac artificiel","1904 : ajout du plongeon","1896 : piscine de 50 m"],[0,1,2,3],"Pas de piscine aux premiers JO ; le plongeon (10 m) arrive en 1904."],
["H","H1","Les institutions :",["FINA créée en 1908","FFNS créée en 1920","FFN en 1939","LEN fondée en 1927","Premiers championnats du monde en 1926"],[0,1,2,3],"1926 : championnats d'Europe. Mondiaux : 1973."],
["H","H1","Des repères chiffrés :",["1922 : le 100 m NL passe sous la minute (58\"6)","1926 : premiers championnats d'Europe","1973 : premiers championnats du monde","1937 : premiers championnats du monde","1846 : premiers championnats nationaux"],[0,1,2,4],"Mondiaux en 1973."],
// ===================== H2 - Grandes dates olympiques =====================
["H","H2","Brasse et papillon :",["En 1936 (Berlin), le papillon apparaît d'abord comme une façon de nager la brasse","En 1953, la FINA impose les coudes dans l'eau en brasse","Cette règle sépare le papillon de la brasse","Elle permet ensuite la création du 4 nages","Le papillon existe comme nage à part depuis 1896"],[0,1,2,3],"La règle des coudes dans l'eau (1953) crée le papillon comme nage à part."],
["H","H2","Les années 1950 et 1960 :",["Jean Boiteux, premier titre olympique français en natation, sur 400 m NL","1956 : domination de l'Australie face aux États-Unis","1956 : domination écrasante des États-Unis","1962 : Dawn Fraser, première femme sous la minute au 100 m NL","Jean Boiteux gagne sur 100 m dos"],[0,1,3],"Jean Boiteux, 400 m NL, Helsinki 1952."],
["H","H2","Les JO de Rome en 1960 :",["Premiers JO retransmis en direct à la télévision","Pire performance française : aucun titre","Apparition du virage culbute","Première participation des femmes","Introduction des demi-finales"],[0,1],"La culbute apparaît en 1964 ; les demi-finales en 2000."],
["H","H2","Tokyo 1964 et Mexico 1968 :",["1964 : apparition du virage culbute","1968 : JO à environ 2300 m d'altitude","1968 : l'entraînement doit s'adapter à l'altitude","1968 : plaques de touche donnant le millième de seconde","1968 : moins d'épreuves qu'en 1964"],[0,1,2,3],"En 1968, 11 courses de plus sont ajoutées."],
["H","H2","L'année 1972 :",["Un nageur gagne 7 médailles d'or avec des records du monde","28 records du monde et 39 records d'Europe dans l'année","Les nageurs sont départagés au centième, en dessous c'est l'ex-aequo","Les records passent au millième","Apparition du 50 m NL"],[0,1,2],"Mark Spitz à Munich. Le 50 m NL arrive en 1988."],
["H","H2","De 1988 à 2000 :",["1988 : apparition du 50 m NL hommes et femmes","1988 : époque des longues coulées","2000 (Sydney) : début des demi-finales","2000 : début des combinaisons","1998 : première championne du monde française"],[0,1,2,3,4],"Toutes ces dates figurent dans le cours."],
["H","H2","Michael Phelps :",["2004 (Athènes) : 6 médailles d'or et 2 de bronze","2008 : 8 titres olympiques","2008 : 7 records du monde","2004 : 8 titres olympiques","2012 : 8 titres olympiques"],[0,1,2],"8 titres à Pékin en 2008."],
["H","H2","La France aux JO :",["2004 : 6 médailles, notamment grâce à Laure Manaudou","2008 : Alain Bernard champion olympique du 100 m NL","2012 : 4 titres olympiques","2012 : Alain Bernard champion olympique du 100 m NL","1960 : la France ne gagne aucun titre"],[0,1,2,4],"Alain Bernard est sacré en 2008, à Pékin."],
// ===================== H3 - FINA, World Aquatics, combinaisons =====================
["H","H3","De la FINA à World Aquatics :",["1908 : Fédération Internationale de Natation Amateur","L'amateurisme garantissait l'accès aux JO selon l'idéal de Coubertin","2000 : abandon du mot « Amateur »","2023 : la FINA devient World Aquatics","2023 : retour au nom de 1908"],[0,1,2,3],"L'abandon d'« Amateur » suit l'acceptation du professionnalisme (Dream Team de 1992)."],
["H","H3","Le nom World Aquatics :",["Un nom anglais, universel","Il couvre tous les sports aquatiques, pas seulement la natation","Il marque le retour à l'amateurisme","World Aquatics s'appuie sur des fédérations continentales","Ces fédérations organisent par exemple les championnats d'Europe ou les Jeux pan-pacifiques"],[0,1,3,4],"Universalité linguistique et ensemble des sports aquatiques."],
["H","H3","L'ère des combinaisons :",["De 1999 à 2009","Course technologique entre grandes marques","Combinaisons à plus de 600 €","Combinaisons intégrales en polyuréthane","De 1980 à 1990"],[0,1,2,3],"La libéralisation des combinaisons déclenche une course technologique."],
["H","H3","Les effets des combinaisons en polyuréthane :",["Flottabilité accrue","Meilleure glisse","Explosion des records","43 records du monde aux mondiaux de Rome 2009, en une semaine","Aucun effet mesurable sur les records"],[0,1,2,3],"Rome 2009 : sommet de l'ère des combinaisons."],
["H","H3","Après 2009 :",["Les combinaisons sont interdites en 2010","Les records établis avec elles sont annulés","Les records restent homologués","2010 est une année « blanche » en records","Les athlètes recommencent progressivement à battre ces records sans aide technologique"],[0,2,3,4],"Records conservés : choix pragmatique pour éviter de les invalider après coup."],
// ===================== H4 - Disciplines et Paris 2024 =====================
["H","H4","Les disciplines encadrées par World Aquatics :",["Natation course","Eau libre","Water-polo","Sauvetage sportif","Nage avec palmes"],[0,1,2],"Aussi la natation artistique et le plongeon. Le sauvetage sportif et la nage avec palmes sont hors périmètre."],
["H","H4","Natation course et eau libre :",["Ce sont des activités de performance chronométrées","La natation course se fait en piscine","L'eau libre se fait en milieu naturel","En eau libre, l'orientation et le ravitaillement comptent","En eau libre, toutes les nages sont courantes"],[0,1,2,3],"En eau libre, le crawl est quasi exclusif."],
["H","H4","Le water-polo :",["Sport collectif de combat interpénétré","Opposition directe dans un espace partagé","4 périodes de 8 minutes","Domination historique des nations européennes","2 mi-temps de 20 minutes"],[0,1,2,3],"4 x 8 min."],
["H","H4","Plongeon et high diving :",["En plongeon, chaque plongeon a un coefficient de difficulté","Les juges évaluent l'exécution","High diving : environ 27 m chez les hommes","High diving : environ 20 m chez les femmes","High diving : 10 m pour tous"],[0,1,2,3],"Activités acrobatiques jugées."],
["H","H4","La natation artistique :",["On juge la synchronisation, la technique, la chorégraphie et l'expression","Les nageuses gèrent des apnées","Le duo peut être mixte","La musique est diffusée sous l'eau par des haut-parleurs","Les portés se font en prenant appui sur le fond"],[0,1,2,3],"Les portés se font sans appui au fond, grâce au rétropédalage. Épreuves : solo, duo, ballet."],
["H","H4","Paris 2024 :",["Natation course : duel États-Unis / Australie","Éclats individuels de Léon Marchand et Summer McIntosh","Water-polo hommes : finale Serbie / Croatie","Water-polo femmes : l'Australie bat l'Espagne","Plongeon : hégémonie chinoise"],[0,1,2,4],"Chez les femmes, c'est l'Espagne qui bat l'Australie."],
["H","H4","L'eau libre en compétition :",["L'orientation fait partie de la stratégie","Nager dans le sillage d'un autre (drafting) est un élément de stratégie","L'arrivée se fait à la plaque","Les contacts sont fréquents et peuvent mener à des disqualifications","Tout contact est impossible car chacun a son couloir"],[0,1,2,3],"Ex. : disqualification d'une Française à Rio 2016 pour gêne en zone d'arrivée."],
["H","H4","Le plongeon synchronisé chinois :",["La Chine domine le plongeon","Surtout en synchronisé","Des gabarits proches facilitent la synchronisation des rotations","Et des entrées dans l'eau","La Chine n'a jamais gagné en plongeon"],[0,1,2,3],"Hégémonie chinoise, notamment en synchronisé."]
];

// ===================== Fiche de cours : l'histoire de la natation =====================
// Reprend le cours, dans l'ordre chronologique. [repère, texte]

// ===================== A1 - Analyser la performance (calculs) =====================
NAT_MCQ.push(
["A","A1","Les formules de base :",["Vitesse = distance / temps","Amplitude = distance nagée / nombre de cycles","Fréquence = nombre de cycles / temps","Indice de nage = vitesse x amplitude","Indice de nage = fréquence x amplitude"],[0,1,2,3],"Vitesse = d / t ; amplitude = distance par cycle ; fréquence = cycles par unité de temps ; indice = vitesse x amplitude. Fréquence x amplitude donne la vitesse, pas l'indice."],
["A","A1","Compter les cycles :",["En crawl, 1 cycle = un coup de bras droit + un coup de bras gauche","En crawl, 60 coups de bras = 60 cycles","En dos, cycles = coups de bras / 2","En papillon, 1 coup de bras = 1 cycle","En brasse, 1 coup de bras = 1 cycle"],[0,2,3,4],"Crawl et dos : on divise les coups de bras par 2 (60 coups = 30 cycles). Papillon et brasse : les deux bras travaillent ensemble, 1 coup = 1 cycle."],
["A","A1","Un nageur parcourt 50 m en 31,25 s :",["Sa vitesse moyenne est de 1,6 m/s","Sa vitesse moyenne est de 1,56 m/s","On calcule 50 / 31,25","On calcule 31,25 / 50","Sa vitesse est de 96 m/min"],[0,2,4],"v = 50 / 31,25 = 1,6 m/s, soit 1,6 x 60 = 96 m/min."],
["A","A1","Un nageur fait 20 cycles en 24 s :",["Il faut convertir le temps en minutes : 24 s = 0,4 min","Sa fréquence est de 50 cycles/min","Sa fréquence est de 0,83 cycle/min","On peut aussi faire 20 / 24 x 60","Sa fréquence est de 48 cycles/min"],[0,1,3],"F = 20 / 0,4 = 50 cycles/min, ce qui revient à 20 / 24 x 60."],
["A","A1","Sur un 25 m, la coulée fait 5 m et le nageur fait ensuite 12 cycles :",["La distance nagée est de 20 m","L'amplitude est de 20 / 12 = 1,67 m par cycle","L'amplitude est de 25 / 12 = 2,08 m par cycle","On retire la coulée en distance pour calculer l'amplitude","On garde la coulée dans la distance pour l'amplitude"],[0,1,3],"Méthode du cours : amplitude, fréquence et indice se calculent sur la partie nagée, coulées retirées en temps ET en distance."],
["A","A1","La méthode de calcul validée en cours :",["Vitesse et pourcentages : sur les 25 m complets","Amplitude, fréquence et indice : sur la partie nagée seulement","Les coulées sont retirées en temps et en distance pour l'amplitude, la fréquence et l'indice","Les coulées sont retirées seulement en temps","Le départ et le virage (10 m) se comparent aux vitesses moyennes par nage"],[0,1,2,4],"La vitesse globale se prend sur les 25 m entiers ; les indicateurs de nage se calculent sans les coulées, en temps comme en distance."],
["A","A1","Indice de nage : vitesse de nage 1,8 m/s, amplitude 2 m/cycle :",["L'indice vaut 3,6","L'indice vaut 0,9","C'est un niveau correct en crawl (repère haut niveau 4 à 4,5)","Il reflète la capacité à aller vite avec peu de cycles","Un indice plus élevé indique un moins bon niveau"],[0,2,3],"Indice = 1,8 x 2 = 3,6. Plus il est élevé, meilleur est le nageur : vitesse obtenue avec de grands cycles."],
["A","A1","Le lien entre fréquence, amplitude et vitesse :",["Vitesse = fréquence x amplitude (avec des unités cohérentes)","50 cycles/min x 2 m = 100 m/min, soit environ 1,67 m/s","Fréquence et amplitude sont indépendantes, on peut les étudier séparément","On cherche le meilleur compromis entre fréquence et amplitude","En fin de course, la fatigue fait souvent baisser l'amplitude"],[0,1,3,4],"C'est un couple : pour garder la vitesse, si l'amplitude baisse (fatigue), la fréquence doit monter."],
["A","A1","Repères de fréquence au haut niveau (cycles/min) :",["Papillon 55-56","Crawl 52-53","Brasse 50","Dos 46-47","Le dos a la fréquence la plus élevée"],[0,1,2,3],"Le dos a la fréquence la plus basse ; le papillon la plus haute."],
["A","A1","Repères d'amplitude au haut niveau (m/cycle) :",["Crawl 2,1-2,2","Dos 2-2,1","Papillon 1,8-1,9","Brasse 1,7","La brasse a la plus grande amplitude"],[0,1,2,3],"Le crawl a la plus grande amplitude, la brasse la plus petite."],
["A","A1","Repères d'indice de nage au haut niveau :",["Crawl 4-4,5","Dos 3,5-4","Papillon 3,2-3,8","Brasse 2,6-3","La brasse a l'indice le plus élevé"],[0,1,2,3],"Le crawl a l'indice le plus élevé, la brasse le plus bas."],
["A","A1","Répartition du temps sur un 100 m (premier 50 / second 50) :",["Crawl 48 % / 52 %","Dos 48,5 % / 51,5 %","Brasse 47 % / 53 %","Papillon 46,8 % / 53,2 %","En papillon, le premier 50 représente la plus grande part du temps"],[0,1,2,3],"Le papillon a la plus PETITE part sur le premier 50 : c'est la nage où l'on ralentit le plus en fin de course."],
["A","A1","100 m crawl en 60 s, passage aux 50 m en 28,8 s :",["Le premier 50 représente 48 % du temps total","On calcule 28,8 / 60 x 100","Le second 50 a été nagé en 31,2 s","C'est une répartition typique du crawl","C'est un negative split"],[0,1,2,3],"28,8 / 60 = 48 % ; second 50 = 60 - 28,8 = 31,2 s, plus lent : ce n'est pas un negative split."],
["A","A1","Les temps de passage :",["Negative split : la seconde moitié est plus rapide que la première","200 m : 1'00\"00 aux 100 m puis 59\"00 sur le second 100 m = negative split","Une baisse de vitesse précoce peut révéler un départ trop rapide","Une baisse de vitesse précoce peut révéler un manque d'aérobie","On analyse seulement le temps final"],[0,1,2,3],"Analyser une performance, c'est comprendre comment le temps final a été obtenu : passages et gestuelle."],
["A","A1","Répartition du temps sur un 4 nages :",["200 4N : papillon 22 %, dos 25 %, brasse 29 %, NL 24 %","La brasse est la partie la plus longue","100 4N : papillon environ 20 % du temps","Le papillon est la partie la plus longue","100 4N : brasse environ 30 %"],[0,1,2,4],"La brasse, nage la plus lente, prend le plus de temps ; le papillon, nagé en premier, le moins."],
["A","A1","Comparer des performances :",["On peut calculer l'écart en % au record du monde","Cet écart permet de comparer un 50 m et un 1500 m","La table de cotation FFN attribue jusqu'à 1000 points","La table FFN permet de comparer entre épreuves et entre sexes","On ne peut comparer que des temps sur la même distance"],[0,1,2,3],"Pourcentage d'écart à un étalon ou points FFN : deux façons de comparer des courses différentes."]
);

const NAT_COURS = {
  titre: "Le cours : l'histoire de la natation",
  intro: "La pratique sportive de la natation n'a qu'environ 150 ans, mais l'homme nage depuis la Préhistoire. Lis la frise une fois en entier, puis passe aux QCM d'histoire.",
  themes: ["H1","H2","H3","H4"],
  parties: [
    {titre: "Des origines aux finalités de la nage", reperes: [
      ["-5000", "Peintures rupestres montrant des nageurs : les plus anciennes traces."],
      ["Égypte antique", "Un hiéroglyphe désigne l'action de nager."],
      ["-1000 à -600", "Traces chez les Babyloniens (vers -1000) et les Assyriens (-800 à -600)."],
      ["Antiquité", "Étrusques (vers -800), Grecs (vers -300), Romains (vers -50) : on nage, et les thermes deviennent des lieux de pratique."],
      ["800 et Moyen Âge", "Les Vikings, puis les Japonais au Moyen Âge."],
      ["Finalités", "Au fil des siècles, on nage pour des raisons militaires, sécuritaires, ludiques, hygiéniques, thérapeutiques, et seulement ensuite sportives."],
      ["1794", "Une loi prévoit d'apprendre à nager à l'école, si possible : finalité sécuritaire."],
      ["Début du XIXe siècle", "Essor des bains de mer, surtout pour l'hygiène."]
    ]},
    {titre: "La sportivisation (1837 - 1939)", reperes: [
      ["1837", "Grande-Bretagne : création de la NSS (National Swimming Society), avec des maîtres de nage et des nageurs professionnels."],
      ["1846", "Premiers championnats nationaux."],
      ["1873", "Premier club français, au Havre."],
      ["1875", "Première traversée de la Manche : environ 32 km en 21 h 45."],
      ["1896", "Premiers JO modernes : on nage en mer."],
      ["1899", "Premiers championnats de France."],
      ["1900", "JO de Paris : les épreuves se nagent dans la Seine."],
      ["1904", "JO aux États-Unis, dans un lac artificiel ; ajout du plongeon (10 m). Le journal L'Auto organise aussi des épreuves."],
      ["1908", "Création de la FINA, Fédération Internationale de Natation Amateur."],
      ["1920", "Création de la FFNS en France (qui devient la FFN en 1939)."],
      ["1922", "Le 100 m nage libre passe sous la minute : 58\"6."],
      ["1926 - 1927", "Premiers championnats d'Europe (1926), puis fondation de la LEN (1927)."]
    ]},
    {titre: "Les grandes dates olympiques", reperes: [
      ["1936 - Berlin", "Le papillon apparaît, d'abord comme une façon de nager la brasse."],
      ["1952 - Helsinki", "Jean Boiteux, premier champion olympique français de natation, sur 400 m nage libre."],
      ["1953", "La FINA impose les coudes dans l'eau en brasse : le papillon devient une nage à part, ce qui permettra le 4 nages."],
      ["1956 - Melbourne", "L'Australie domine les États-Unis."],
      ["1960 - Rome", "Premiers JO en direct à la télévision ; pire résultat français, aucun titre."],
      ["1962", "Dawn Fraser, première femme sous la minute au 100 m nage libre."],
      ["1964 - Tokyo", "Apparition du virage culbute."],
      ["1968 - Mexico", "Jeux à environ 2300 m d'altitude (entraînement adapté), plaques de touche au millième, 11 courses de plus."],
      ["1972 - Munich", "Mark Spitz : 7 titres avec records du monde. Année record (28 records du monde, 39 d'Europe). Départage au centième : en dessous, c'est l'ex-aequo."],
      ["1973", "Premiers championnats du monde."],
      ["1988 - Séoul", "Le 50 m nage libre entre au programme, hommes et femmes ; époque des longues coulées."],
      ["1998", "Première championne du monde française."],
      ["2000 - Sydney", "Arrivée des demi-finales et début des combinaisons."],
      ["2004 - Athènes", "Michael Phelps : 6 titres et 2 bronzes. La France gagne 6 médailles, notamment grâce à Laure Manaudou."],
      ["2008 - Pékin", "Phelps : 8 titres et 7 records du monde. Alain Bernard champion olympique du 100 m nage libre."],
      ["2012 - Londres", "La France remporte 4 titres."]
    ]},
    {titre: "De la FINA à World Aquatics", reperes: [
      ["1908", "FINA : Fédération Internationale de Natation Amateur. L'amateurisme garantissait l'accès aux JO, selon l'idéal de Coubertin."],
      ["2000", "Le mot « Amateur » disparaît : le professionnalisme est accepté (tournant symbolique de la Dream Team aux JO de 1992)."],
      ["2023", "La FINA devient World Aquatics : un nom anglais, universel, qui couvre tous les sports aquatiques."],
      ["Aujourd'hui", "World Aquatics s'appuie sur des fédérations continentales (championnats d'Europe, Jeux pan-pacifiques...)."]
    ]},
    {titre: "L'ère des combinaisons (1999 - 2009)", reperes: [
      ["1999 - 2009", "Les combinaisons sont libéralisées : course technologique entre grandes marques, modèles à plus de 600 €."],
      ["Polyuréthane", "Combinaisons intégrales : plus de flottabilité, meilleure glisse, explosion des records."],
      ["2009 - Rome", "Mondiaux : 43 records du monde en une semaine."],
      ["2010", "Interdiction des combinaisons. Les records restent homologués (choix pragmatique). 2010 est une année « blanche » en records, puis les nageurs les battent peu à peu sans aide technologique."]
    ]},
    {titre: "Les disciplines et Paris 2024", reperes: [
      ["Natation course et eau libre", "Performances chronométrées, en piscine ou en milieu naturel. En eau libre : orientation, ravitaillement, crawl quasi exclusif."],
      ["Water-polo", "Sport collectif de combat interpénétré, 4 périodes de 8 minutes, domination historique des nations européennes."],
      ["Plongeon et high diving", "Plongeons choisis dans un répertoire à coefficient de difficulté, exécution jugée. High diving : environ 27 m (hommes) et 20 m (femmes)."],
      ["Natation artistique", "Synchronisation, technique, chorégraphie, expression ; apnées ; duo mixte possible ; musique sous l'eau ; portés sans appui au fond grâce au rétropédalage."],
      ["Hors World Aquatics", "Le sauvetage sportif et la nage avec palmes."],
      ["Paris 2024", "Natation course : duel États-Unis / Australie, Léon Marchand et Summer McIntosh. Eau libre : drafting, arrivée à la plaque. Water-polo : finale hommes Serbie / Croatie, l'Espagne championne chez les femmes face à l'Australie. Plongeon : hégémonie chinoise, surtout en synchronisé."]
    ]},
    {titre: "Calculs d'analyse (2e chance)", reperes: [
      ["Vitesse", "distance / temps, sur les 25 m complets (ex. 50 m en 31,25 s = 1,6 m/s)"],
      ["Cycles", "crawl et dos : coups de bras / 2 ; papillon et brasse : 1 coup = 1 cycle"],
      ["Fréquence", "cycles / temps en minutes, sur la partie nagée (20 cycles en 24 s = 50 cycles/min)"],
      ["Amplitude", "distance nagée / cycles, coulées retirées (20 m en 12 cycles = 1,67 m/cycle)"],
      ["Indice de nage", "vitesse de nage x amplitude (1,8 m/s x 2 m = 3,6)"],
      ["Repères fréquence", "papillon 55-56, crawl 52-53, brasse 50, dos 46-47 cycles/min"],
      ["Repères amplitude", "crawl 2,1-2,2, dos 2-2,1, papillon 1,8-1,9, brasse 1,7 m/cycle"],
      ["Repères indice", "crawl 4-4,5, dos 3,5-4, papillon 3,2-3,8, brasse 2,6-3"],
      ["100 m : 1er / 2e 50", "crawl 48/52 %, dos 48,5/51,5 %, brasse 47/53 %, papillon 46,8/53,2 %"],
      ["4 nages (200 m)", "papillon 22 %, dos 25 %, brasse 29 %, NL 24 %"]
    ]}
  ]
};
