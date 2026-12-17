// Schémas à légender des TD1 à TD6 de physiologie, redessinés pour Kinésis (pas de reprise des figures du cours).
// Chaque question ouverte porte son schéma en q[4].schema ; le corrigé (q[3]) donne les légendes dans l'ordre des numéros.
const SCH = {
  svg: (h, body) => `<svg viewBox="0 0 360 ${h}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,-apple-system,sans-serif" font-size="10" role="img">${body}</svg>`,
  n: (x, y, k) => `<g><circle cx="${x}" cy="${y}" r="8.5" fill="#3b4bd8"/><text x="${x}" y="${y + 3.6}" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">${k}</text></g>`,
  l: (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#3b4bd8" stroke-width="1.1"/>`,
  t: (x, y, s, o) => `<text x="${x}" y="${y}" fill="#4a5060" ${o || ""}>${s}</text>`,
  arr: (x1, y1, x2, y2, c) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c || "#2b2f3a"}" stroke-width="1.6" marker-end="url(#ah)"/>`,
  defs: `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#2b2f3a"/></marker></defs>`
};
const PHYSIO_SCHEMAS = [];
{
  const {svg, n, l, t, arr, defs} = SCH;
  const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#fff" stroke="#2b2f3a" stroke-width="1.3"/>`;

  // TD1 : boucle de régulation homéostatique
  PHYSIO_SCHEMAS.push(["P2", "T1", "Schéma TD1 : légendez la boucle de régulation homéostatique (exemple de la température pendant l'exercice).",
    ["1. Perturbation (stimulus) : l'exercice fait monter la température, la variable réglée s'écarte de sa valeur",
     "2. Récepteurs (capteurs) : thermorécepteurs de la peau et du sang, ils détectent l'écart",
     "3. Voie afférente : le message nerveux remonte vers le centre",
     "4. Centre intégrateur : l'hypothalamus compare à la valeur de consigne (environ 37 °C) et décide",
     "5. Voie efférente : nerfs (et hormones) vers les effecteurs",
     "6. Effecteurs : glandes sudoripares (sudation) et vaisseaux de la peau (vasodilatation)",
     "7. Rétrocontrôle négatif : la réponse s'oppose à l'écart et ramène la température vers 37 °C"],
    {schema: svg(230, defs + box(20, 15, 110, 36) + box(230, 15, 110, 36) + box(230, 105, 110, 36) + box(230, 185, 110, 36) + box(20, 185, 110, 36)
      + `<ellipse cx="75" cy="108" rx="58" ry="22" fill="#eef1ff" stroke="#2b2f3a"/>` + t(75, 106, "Variable réglée", 'text-anchor="middle" font-weight="600"') + t(75, 119, "(température)", 'text-anchor="middle"')
      + arr(75, 51, 75, 84) + arr(133, 100, 228, 40) + arr(285, 51, 285, 103) + arr(285, 141, 285, 183) + arr(228, 203, 132, 203) + arr(75, 185, 75, 132)
      + t(18, 160, "−", 'font-size="22" font-weight="700" fill="#c0392b"')
      + n(75, 33, 1) + n(285, 33, 2) + n(190, 62, 3) + n(285, 123, 4) + n(300, 165, 5) + n(285, 203, 6) + n(60, 160, 7))}]);

  // TD1 : transports membranaires
  const lip = (x) => `<circle cx="${x}" cy="88" r="3.4" fill="#e3b04b"/><line x1="${x}" y1="91" x2="${x}" y2="104" stroke="#c9a14a"/><circle cx="${x}" cy="124" r="3.4" fill="#e3b04b"/><line x1="${x}" y1="108" x2="${x}" y2="121" stroke="#c9a14a"/>`;
  let bil = ""; for (let x = 12; x <= 350; x += 8) if (!(x > 120 && x < 146) && !(x > 190 && x < 222) && !(x > 268 && x < 300)) bil += lip(x);
  PHYSIO_SCHEMAS.push(["P2", "T1", "Schéma TD1 : légendez les différents types d'échanges à travers la membrane plasmique.",
    ["1. Milieu extracellulaire (liquide interstitiel)",
     "2. Bicouche de phospholipides (membrane plasmique)",
     "3. Cytoplasme (milieu intracellulaire)",
     "4. Diffusion simple : petites molécules liposolubles (O2, CO2) traversent directement la bicouche, du plus concentré au moins concentré, sans énergie",
     "5. Canal protéique : diffusion facilitée des ions et de l'eau (aquaporines), passive",
     "6. Transporteur (protéine porteuse) : diffusion facilitée d'une grosse molécule non liposoluble (glucose), passive mais saturable",
     "7. Pompe (ATPase) : transport actif primaire, contre le gradient de concentration, utilise l'ATP (ex. pompe Na+/K+)",
     "8. Gradient de concentration : sens spontané de la diffusion"],
    {schema: svg(200, defs + `<rect x="0" y="0" width="360" height="80" fill="#e8f4fb"/><rect x="0" y="132" width="360" height="68" fill="#fbf4e6"/>` + bil
      + `<rect x="122" y="84" width="22" height="44" rx="5" fill="#b38be0"/><rect x="128" y="84" width="10" height="44" fill="#e8f4fb" opacity=".8"/>`
      + `<rect x="192" y="82" width="28" height="48" rx="10" fill="#8fc7a0"/><rect x="270" y="82" width="28" height="48" rx="10" fill="#e08f8f"/>`
      + `<circle cx="60" cy="40" r="4" fill="#3b8bd8"/><circle cx="48" cy="56" r="4" fill="#3b8bd8"/><circle cx="72" cy="60" r="4" fill="#3b8bd8"/>` + arr(60, 66, 60, 150, "#3b8bd8")
      + `<circle cx="133" cy="40" r="3" fill="#c0392b"/><circle cx="120" cy="58" r="3" fill="#c0392b"/>` + arr(133, 66, 133, 150, "#c0392b")
      + `<rect x="200" y="40" width="10" height="10" fill="#2e8b57"/>` + arr(206, 60, 206, 150, "#2e8b57")
      + `<circle cx="284" cy="170" r="3" fill="#c0392b"/>` + arr(284, 160, 284, 60, "#c0392b") + t(302, 150, "ATP", 'font-weight="700" fill="#c0392b"')
      + arr(345, 20, 345, 70, "#888")
      + n(20, 20, 1) + n(20, 106, 2) + n(20, 180, 3) + n(80, 30, 4) + n(150, 52, 5) + n(232, 46, 6) + n(312, 110, 7) + n(330, 45, 8))}]);

  // TD1 : répartition des ions et potentiel de repos
  PHYSIO_SCHEMAS.push(["P2", "T1", "Schéma TD1 : complétez les concentrations ioniques de part et d'autre de la membrane et nommez les deux mécanismes qui entretiennent le potentiel de repos.",
    ["1. [Na+] extracellulaire : élevée, environ 150 mM",
     "2. [K+] extracellulaire : faible, environ 5 mM",
     "3. [Na+] intracellulaire : faible, environ 15 mM",
     "4. [K+] intracellulaire : élevée, environ 150 mM (avec les anions protéiques A-)",
     "5. Canaux de fuite : le K+ sort par diffusion (beaucoup), un peu de Na+ entre ; c'est surtout la fuite de K+ qui rend l'intérieur négatif",
     "6. Pompe Na+/K+ : 3 Na+ sortis et 2 K+ entrés pour 1 ATP, contre leurs gradients ; elle maintient les concentrations",
     "7. Potentiel de membrane de repos : environ -70 mV, intérieur négatif par rapport à l'extérieur"],
    {schema: svg(200, defs + `<rect x="0" y="0" width="360" height="86" fill="#e8f4fb"/><rect x="0" y="114" width="360" height="86" fill="#fbf4e6"/><rect x="0" y="86" width="360" height="28" fill="#e9d7b0"/>`
      + t(10, 14, "Extérieur", 'font-weight="600"') + t(10, 196, "Intérieur", 'font-weight="600"')
      + `<rect x="40" y="30" width="70" height="26" rx="5" fill="#fff" stroke="#2b2f3a"/>` + t(14, 47, "Na+", 'font-weight="700"')
      + `<rect x="160" y="30" width="70" height="26" rx="5" fill="#fff" stroke="#2b2f3a"/>` + t(135, 47, "K+", 'font-weight="700"')
      + `<rect x="40" y="140" width="70" height="26" rx="5" fill="#fff" stroke="#2b2f3a"/>` + t(14, 157, "Na+", 'font-weight="700"')
      + `<rect x="160" y="140" width="70" height="26" rx="5" fill="#fff" stroke="#2b2f3a"/>` + t(135, 157, "K+", 'font-weight="700"')
      + `<rect x="250" y="84" width="20" height="32" rx="4" fill="#8fc7a0"/>` + arr(260, 126, 260, 72, "#2e8b57")
      + `<ellipse cx="315" cy="100" rx="18" ry="20" fill="#e08f8f"/>` + arr(305, 118, 305, 70) + arr(326, 70, 326, 124) + t(300, 152, "ATP", 'font-weight="700" fill="#c0392b"')
      + t(150, 104, "+ + + + + + + +", 'fill="#c0392b"') + t(150, 128, "− − − − − − − −", 'fill="#3b4bd8"')
      + n(75, 43, 1) + n(195, 43, 2) + n(75, 153, 3) + n(195, 153, 4) + n(260, 60, 5) + n(345, 100, 6) + n(130, 100, 7))}]);

  // TD2 : structure de l'ATP
  const P = (x) => `<circle cx="${x}" cy="60" r="12" fill="#b56be0"/><text x="${x}" y="64" text-anchor="middle" fill="#fff" font-weight="700" font-size="11">P</text>`;
  PHYSIO_SCHEMAS.push(["P2", "T2", "Schéma TD2 : légendez la molécule d'ATP (constituants et noms des ensembles emboîtés). Où la trouve-t-on et quel est son rôle ?",
    ["1. Groupements phosphate (3 pour l'ATP)",
     "2. Liaisons phosphate riches en énergie (notées ~) : leur hydrolyse libère l'énergie",
     "3. Ribose : sucre à 5 carbones (pentose)",
     "4. Adénine : base azotée",
     "5. Adénosine = adénine + ribose",
     "6. AMP = adénosine monophosphate (1 phosphate)",
     "7. ADP = adénosine diphosphate (2 phosphates)",
     "8. ATP = adénosine triphosphate (3 phosphates)",
     "Où : dans toutes les cellules, produite surtout dans les mitochondries ; rôle : monnaie énergétique de la cellule (contraction musculaire, pompes, synthèses), ATP donne ADP + Pi + énergie"],
    {schema: svg(210, P(40) + `<text x="68" y="64" text-anchor="middle" font-size="16">~</text>` + P(96) + `<text x="124" y="64" text-anchor="middle" font-size="16">~</text>` + P(152)
      + `<line x1="164" y1="60" x2="190" y2="60" stroke="#2b2f3a" stroke-width="1.5"/><polygon points="190,50 215,40 240,52 232,78 198,78" fill="#5fd3e0" stroke="#2b2f3a"/>`
      + `<line x1="232" y1="50" x2="250" y2="30" stroke="#2b2f3a" stroke-width="1.5"/><polygon points="250,30 268,12 292,18 298,40 280,56 256,50" fill="#5fe08f" stroke="#2b2f3a"/><polygon points="298,40 318,30 330,46 316,62 300,56" fill="#5fe08f" stroke="#2b2f3a"/>`
      + `<path d="M190 112 H300 M190 106 V118 M300 106 V118" stroke="#2b2f3a" fill="none"/><path d="M150 134 H300 M150 128 V140 M300 128 V140" stroke="#2b2f3a" fill="none"/>`
      + `<path d="M95 156 H300 M95 150 V162 M300 150 V162" stroke="#2b2f3a" fill="none"/><path d="M30 178 H300 M30 172 V184 M300 172 V184" stroke="#2b2f3a" fill="none"/>`
      + n(40, 90, 1) + n(68, 40, 2) + n(214, 96, 3) + n(276, 76, 4) + n(320, 112, 5) + n(320, 134, 6) + n(320, 156, 7) + n(320, 178, 8))}]);

  // TD3 : la cellule eucaryote
  let mito = (x, y, r) => `<g transform="rotate(${r} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="17" ry="8" fill="#f0a35e" stroke="#8a4b16"/><path d="M${x - 12} ${y} q4 -6 8 0 t8 0 t8 0" stroke="#8a4b16" fill="none"/></g>`;
  let rib = ""; for (let i = 0; i < 9; i++) rib += `<circle cx="${226 + (i % 3) * 7}" cy="${120 + Math.floor(i / 3) * 9}" r="1.8" fill="#2b2f3a"/>`;
  PHYSIO_SCHEMAS.push(["P2", "T3", "Schéma TD3 : légendez les organites de la cellule eucaryote et donnez le rôle de chacun.",
    ["1. Membrane plasmique (cytoplasmique) : limite la cellule, contrôle les échanges",
     "2. Cytoplasme : milieu interne (cytosol) où baignent les organites",
     "3. Noyau : contient l'ADN (chromatine), siège de la transcription",
     "4. Enveloppe nucléaire percée de pores : échanges noyau-cytoplasme (sortie des ARNm)",
     "5. Nucléole : fabrication des ribosomes",
     "6. Réticulum endoplasmique rugueux (avec ribosomes) : synthèse des protéines",
     "7. Appareil de Golgi : maturation, tri et emballage des protéines dans des vésicules",
     "8. Mitochondrie : respiration cellulaire, production d'ATP",
     "9. Vésicule : transport, exocytose et endocytose",
     "10. Ribosomes libres : traduction de l'ARNm en protéine",
     "11. Cytosquelette : forme de la cellule et déplacement des organites"],
    {schema: svg(220, `<ellipse cx="180" cy="110" rx="170" ry="100" fill="#fdf3dc" stroke="#2b2f3a" stroke-width="2"/>`
      + `<circle cx="150" cy="110" r="46" fill="#cbb8e8" stroke="#5a3f8a" stroke-width="3" stroke-dasharray="14 3"/><circle cx="160" cy="104" r="13" fill="#7d5fb0"/>`
      + `<path d="M210 70 q20 -10 40 0 q-20 10 -40 0 M212 84 q20 -10 40 0 q-20 10 -40 0" stroke="#2f6f9a" stroke-width="3" fill="none"/>` + `<circle cx="218" cy="66" r="1.8"/><circle cx="232" cy="64" r="1.8"/><circle cx="246" cy="67" r="1.8"/><circle cx="224" cy="80" r="1.8"/><circle cx="240" cy="79" r="1.8"/>`
      + `<path d="M270 120 q22 -8 44 0 M272 132 q20 -8 40 0 M276 144 q16 -6 32 0" stroke="#c0392b" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="322" cy="118" r="4" fill="#e57373"/>`
      + mito(80, 60, -20) + mito(70, 165, 15) + mito(250, 175, 0) + rib
      + `<circle cx="118" cy="185" r="6" fill="#e57373" stroke="#2b2f3a"/><path d="M40 110 L300 40 M60 150 L330 160" stroke="#9aa0ae" stroke-width=".8" stroke-dasharray="3 3"/>`
      + n(20, 60, 1) + n(42, 120, 2) + n(110, 120, 3) + n(150, 56, 4) + n(176, 104, 5) + n(260, 54, 6) + n(330, 135, 7) + n(80, 40, 8) + n(132, 196, 9) + n(206, 130, 10) + n(300, 30, 11))}]);

  // TD3 : potentiel d'action
  PHYSIO_SCHEMAS.push(["P2", "T3", "Schéma TD3 : légendez le tracé du potentiel d'action et indiquez les échanges d'ions à chaque phase.",
    ["1. Potentiel de repos (environ -60 à -70 mV)",
     "2. Stimulation puis dépolarisation jusqu'au seuil (temps de latence)",
     "3. Dépolarisation : ouverture des canaux Na+ voltage-dépendants, entrée massive de Na+",
     "4. Pic (inversion de polarité, environ +30 à +40 mV) : les canaux Na+ se ferment",
     "5. Repolarisation : ouverture des canaux K+, sortie de K+",
     "6. Hyperpolarisation : les canaux K+ restent ouverts un peu trop longtemps",
     "7. Retour au repos grâce à la pompe Na+/K+ ; période réfractaire pendant le potentiel d'action",
     "Loi du tout ou rien : si le seuil est atteint, le potentiel d'action a toujours la même amplitude"],
    {schema: svg(210, defs + arr(40, 195, 40, 12) + arr(40, 195, 350, 195) + t(6, 16, "mV") + t(318, 208, "temps")
      + t(8, 54, "+30") + t(14, 108, "0") + t(6, 160, "−70") + `<line x1="40" y1="104" x2="350" y2="104" stroke="#bbb" stroke-dasharray="3 3"/><line x1="40" y1="142" x2="350" y2="142" stroke="#e08f8f" stroke-dasharray="4 3"/>` + t(300, 138, "seuil", 'fill="#c0392b"')
      + `<path d="M40 156 L110 156 L114 150 L118 156 Q128 154 136 142 C146 110 150 60 158 50 C166 60 172 120 182 160 C192 180 210 176 240 166 Q270 158 350 156" fill="none" stroke="#2b2f3a" stroke-width="2.2"/>`
      + arr(114, 185, 114, 162, "#c0392b")
      + n(70, 140, 1) + n(122, 178, 2) + n(134, 90, 3) + n(158, 34, 4) + n(192, 100, 5) + n(206, 190, 6) + n(290, 172, 7))}]);

  // TD3 : synapse chimique
  let ves = ""; [[150, 40], [170, 52], [190, 38], [205, 56], [162, 70], [186, 72]].forEach(([x, y]) => ves += `<circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="#2b2f3a"/><circle cx="${x - 2}" cy="${y - 1}" r="1.5" fill="#c0392b"/><circle cx="${x + 2}" cy="${y + 2}" r="1.5" fill="#c0392b"/>`);
  let nt = ""; [[160, 104], [175, 110], [190, 102], [205, 112], [220, 106]].forEach(([x, y]) => nt += `<circle cx="${x}" cy="${y}" r="2" fill="#c0392b"/>`);
  PHYSIO_SCHEMAS.push(["P2", "T3", "Schéma TD3 : légendez la synapse chimique et décrivez son fonctionnement dans l'ordre.",
    ["1. Neurone présynaptique : le potentiel d'action arrive par l'axone",
     "2. Bouton (terminaison) présynaptique",
     "3. Vésicules synaptiques remplies de neurotransmetteur",
     "4. Canaux Ca2+ voltage-dépendants : la dépolarisation fait entrer le Ca2+",
     "5. Exocytose : le Ca2+ déclenche la fusion des vésicules et la libération du neurotransmetteur",
     "6. Fente synaptique : le neurotransmetteur diffuse",
     "7. Récepteurs post-synaptiques (canaux ioniques) : fixation du neurotransmetteur, entrée d'ions, potentiel post-synaptique",
     "8. Élément post-synaptique (neurone, ou fibre musculaire à la jonction neuromusculaire)",
     "Fin du message : dégradation par une enzyme (acétylcholinestérase) ou recapture ; transmission à sens unique, avec un délai synaptique"],
    {schema: svg(210, defs + `<path d="M150 0 L150 10 Q100 30 110 70 Q120 95 180 95 Q240 95 250 70 Q260 30 210 10 L210 0 Z" fill="#dde6fb" stroke="#2b2f3a" stroke-width="1.5"/>` + ves
      + `<rect x="128" y="80" width="10" height="16" fill="#8fc7a0"/><rect x="222" y="80" width="10" height="16" fill="#8fc7a0"/>` + nt
      + `<path d="M60 125 H300 V210 H60 Z" fill="#fbe7e0" stroke="#2b2f3a" stroke-width="1.5"/>` + `<rect x="150" y="119" width="12" height="12" rx="2" fill="#e08f8f"/><rect x="182" y="119" width="12" height="12" rx="2" fill="#e08f8f"/><rect x="214" y="119" width="12" height="12" rx="2" fill="#e08f8f"/>`
      + arr(180, -2, 180, 18) + `<circle cx="141" cy="88" r="2" fill="#2e7d32"/>`
      + n(130, 12, 1) + n(98, 50, 2) + n(232, 32, 3) + n(115, 96, 4) + n(212, 74, 5) + n(270, 108, 6) + n(244, 140, 7) + n(180, 180, 8))}]);

  // TD4 : niveaux d'organisation du muscle
  PHYSIO_SCHEMAS.push(["P2", "T4", "Schéma TD4 : légendez les niveaux d'organisation du muscle squelettique, du muscle entier aux myofilaments, avec leurs enveloppes.",
    ["1. Tendon : relie le muscle à l'os",
     "2. Muscle (organe), entouré de l'épimysium",
     "3. Épimysium",
     "4. Faisceau (fascicule), entouré du périmysium (niveau tissulaire)",
     "5. Fibre musculaire = cellule multinucléée, entourée de l'endomysium (niveau cellulaire)",
     "6. Myofibrille (organite contractile), succession de sarcomères",
     "7. Myofilaments : actine (fin) et myosine (épais), niveau chimique"],
    {schema: svg(190, `<path d="M5 95 L40 95" stroke="#d9cbb0" stroke-width="10" stroke-linecap="round"/><ellipse cx="95" cy="95" rx="60" ry="55" fill="#e57373" stroke="#7a2020" stroke-width="3"/>`
      + [[80, 70], [110, 70], [70, 105], [100, 105], [125, 100], [90, 130], [118, 128]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#f28b82" stroke="#fff" stroke-width="1.5"/>`).join("")
      + `<line x1="113" y1="70" x2="190" y2="60" stroke="#999" stroke-dasharray="3 3"/><circle cx="205" cy="70" r="26" fill="#f28b82" stroke="#fff" stroke-width="2"/>`
      + [[196, 62], [212, 62], [204, 78], [192, 78], [218, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#e57373" stroke="#fff"/>`).join("")
      + `<line x1="218" y1="78" x2="250" y2="118" stroke="#999" stroke-dasharray="3 3"/><rect x="250" y="110" width="80" height="18" rx="9" fill="#e57373"/><circle cx="268" cy="112" r="2.5" fill="#5a3f8a"/>`
      + `<line x1="300" y1="128" x2="300" y2="150" stroke="#999" stroke-dasharray="3 3"/><rect x="262" y="150" width="70" height="9" rx="4" fill="#f5b7b1" stroke="#c0392b"/>`
      + `<line x1="262" y1="176" x2="340" y2="176" stroke="#2e86c1" stroke-width="2"/><line x1="275" y1="182" x2="325" y2="182" stroke="#c0392b" stroke-width="5"/>`
      + n(18, 80, 1) + n(95, 30, 2) + n(150, 50, 3) + n(232, 46, 4) + n(345, 112, 5) + n(345, 155, 6) + n(250, 180, 7))}]);

  // TD4 : sarcomère relâché et contracté
  const sarc = (y, ox) => { let s = `<line x1="${30 + ox}" y1="${y - 26}" x2="${30 + ox}" y2="${y + 26}" stroke="#2b2f3a" stroke-width="3"/><line x1="${330 - ox}" y1="${y - 26}" x2="${330 - ox}" y2="${y + 26}" stroke="#2b2f3a" stroke-width="3"/><line x1="180" y1="${y - 26}" x2="180" y2="${y + 26}" stroke="#888" stroke-dasharray="2 2"/>`;
    [-18, -6, 6, 18].forEach(d => { s += `<line x1="${30 + ox}" y1="${y + d}" x2="${140 + ox}" y2="${y + d}" stroke="#2e86c1" stroke-width="2"/><line x1="${330 - ox}" y1="${y + d}" x2="${220 - ox}" y2="${y + d}" stroke="#2e86c1" stroke-width="2"/>`; });
    [-12, 0, 12].forEach(d => { s += `<line x1="100" y1="${y + d}" x2="260" y2="${y + d}" stroke="#c0392b" stroke-width="5"/>`; }); return s; };
  PHYSIO_SCHEMAS.push(["P2", "T4", "Schéma TD4 : légendez le sarcomère relâché (en haut) et contracté (en bas), puis dites ce qui change et ce qui ne change pas.",
    ["1. Strie Z (limite du sarcomère, ancre l'actine)",
     "2. Ligne M (milieu du sarcomère, ancre la myosine)",
     "3. Myofilament fin : actine",
     "4. Myofilament épais : myosine",
     "5. Bande A (sombre) : longueur de la myosine, ne change pas",
     "6. Bande I (claire) : actine seule, raccourcit à la contraction",
     "7. Zone H : myosine seule, raccourcit voire disparaît",
     "8. Sarcomère : d'une strie Z à l'autre, raccourcit",
     "À la contraction, les stries Z se rapprochent : les filaments glissent sans changer de longueur"],
    {schema: svg(220, sarc(50, 0) + sarc(160, 30)
      + `<path d="M100 88 H260 M100 83 V93 M260 83 V93" stroke="#2b2f3a" fill="none"/><path d="M30 14 H100 M30 9 V19 M100 9 V19" stroke="#2b2f3a" fill="none"/><path d="M140 14 H220 M140 9 V19 M220 9 V19" stroke="#2b2f3a" fill="none"/><path d="M30 104 H330 M30 99 V109 M330 99 V109" stroke="#2b2f3a" fill="none"/>`
      + n(18, 50, 1) + n(180, 120, 2) + n(60, 34, 3) + n(200, 66, 4) + n(180, 88, 5) + n(65, 14, 6) + n(180, 14, 7) + n(345, 104, 8))}]);

  // TD5 : couplage excitation-contraction
  PHYSIO_SCHEMAS.push(["P2", "T5", "Schéma TD5 : légendez le couplage excitation-contraction, de la terminaison nerveuse aux myofilaments.",
    ["1. Bouton synaptique du motoneurone, avec le neurotransmetteur (acétylcholine)",
     "2. Plaque motrice : récepteurs à l'acétylcholine, entrée de Na+, potentiel d'action musculaire",
     "3. Sarcolemme : propagation du potentiel d'action",
     "4. Tubule transverse (tubule T) : amène le potentiel d'action en profondeur",
     "5. DHPR : capteur de voltage du tubule T, relié au canal du réticulum",
     "6. Réticulum sarcoplasmique : réserve de Ca2+, libéré dans le sarcoplasme",
     "7. Troponine (fixe le Ca2+) et tropomyosine (libère les sites actifs de l'actine)",
     "8. Actine (myofilament fin), ancrée à la ligne Z",
     "9. Myosine et têtes de myosine : formation des ponts, glissement"],
    {schema: svg(230, defs + `<rect x="0" y="40" width="360" height="190" fill="#fdf3dc"/><path d="M0 40 H60 V170 Q70 182 80 170 V40 H360" fill="none" stroke="#2b2f3a" stroke-width="3"/>`
      + `<path d="M190 0 V12 Q150 20 160 40 H260 Q270 20 230 12 V0 Z" fill="#dde6fb" stroke="#2b2f3a"/><path d="M165 40 q8 14 16 0 q8 14 16 0 q8 14 16 0 q8 14 16 0 q8 14 16 0" fill="none" stroke="#2b2f3a" stroke-width="2"/>`
      + `<circle cx="196" cy="22" r="2" fill="#c0392b"/><circle cx="210" cy="28" r="2" fill="#c0392b"/><circle cx="224" cy="22" r="2" fill="#c0392b"/>`
      + `<rect x="78" y="98" width="12" height="16" fill="#3b4bd8"/><path d="M90 106 q6 -8 12 0 t12 0 t12 0" stroke="#2b2f3a" fill="none"/><rect x="126" y="80" width="120" height="50" rx="22" fill="#e6e6f5" stroke="#2b2f3a" stroke-width="2"/>`
      + [[150, 95], [170, 110], [190, 92], [210, 112], [228, 98]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#2e8b57"/>`).join("")
      + `<line x1="110" y1="170" x2="330" y2="170" stroke="#e07b6b" stroke-width="6"/><path d="M110 170 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#2b5f7a" fill="none" stroke-width="1.5"/>`
      + [140, 190, 240, 290].map(x => `<circle cx="${x}" cy="163" r="4.5" fill="#f3e9a5" stroke="#2b2f3a"/><path d="M${x - 10} 212 L${x} 178" stroke="#2b2f3a"/><ellipse cx="${x}" cy="182" rx="6" ry="9" fill="#9b8fc7" stroke="#2b2f3a"/>`).join("")
      + `<rect x="40" y="208" width="270" height="12" fill="#b7b0d8" stroke="#2b2f3a"/><path d="M330 170 L345 155 M330 170 L345 190" stroke="#e07b6b" stroke-width="4"/>`
      + n(250, 10, 1) + n(290, 50, 2) + n(330, 30, 3) + n(45, 130, 4) + n(84, 82, 5) + n(186, 140, 6) + n(165, 150, 7) + n(320, 158, 8) + n(330, 214, 9))}]);

  // TD5 : cycle actine-myosine
  const cyc = (x, y, head, att, lab) => `<line x1="${x}" y1="${y}" x2="${x + 140}" y2="${y}" stroke="#7cb342" stroke-width="6"/><rect x="${x}" y="${y + 36}" width="140" height="10" fill="#e57373"/>`
    + `<line x1="${x + 70}" y1="${y + 36}" x2="${x + 70}" y2="${y + 24}" stroke="#2b2f3a" stroke-width="2"/>`
    + `<ellipse cx="${x + 70 + head}" cy="${att ? y + 8 : y + 18}" rx="7" ry="10" transform="rotate(${head * 3} ${x + 70 + head} ${att ? y + 8 : y + 18})" fill="#c0392b"/>`
    + (lab ? t(x + 96, y + 24, lab, 'font-weight="700" fill="#c0392b"') : "");
  PHYSIO_SCHEMAS.push(["P2", "T5", "Schéma TD5 : nommez les 4 étapes du cycle actine-myosine et dites ce que devient l'ATP.",
    ["1. Fixation : la tête de myosine armée (ADP + Pi) se lie au site actif de l'actine, formation du pont",
     "2. Coup de rame (pivotement) : libération du Pi puis de l'ADP, la tête bascule et tire l'actine vers la ligne M",
     "3. Détachement : un nouvel ATP se fixe sur la tête, qui lâche l'actine",
     "4. Réarmement : l'ATP est hydrolysé en ADP + Pi, la tête se redresse en position haute",
     "Myofilament du haut : actine (fin) ; du bas : myosine (épais)",
     "Énergie : l'ATP, hydrolysé par l'ATPase de la tête ; sans ATP la tête reste fixée (rigidité cadavérique)"],
    {schema: svg(200, defs + cyc(10, 20, 8, true, "ADP+Pi") + cyc(200, 20, -10, true, "") + cyc(200, 130, -10, false, "ATP") + cyc(10, 130, 8, false, "ADP+Pi")
      + arr(155, 45, 192, 45) + arr(270, 90, 270, 122) + arr(192, 155, 155, 155) + arr(80, 122, 80, 90)
      + n(14, 8, 1) + n(204, 8, 2) + n(204, 118, 3) + n(14, 118, 4))}]);

  // TD6 : secousse musculaire
  PHYSIO_SCHEMAS.push(["P2", "T6", "Schéma TD6 : nommez la réponse d'un muscle à une stimulation unique et légendez ses phases.",
    ["Nom : la secousse musculaire (réponse à un stimulus unique)",
     "1. Stimulus unique",
     "2. Période de latence : temps entre le stimulus et le début de la tension (couplage excitation-contraction)",
     "3. Phase de contraction : la tension monte jusqu'au maximum (ponts actine-myosine)",
     "4. Phase de relâchement : retour du Ca2+ dans le réticulum, la tension redescend",
     "5. Durée totale de la secousse : plus courte pour les fibres rapides que pour les fibres lentes"],
    {schema: svg(190, defs + arr(40, 170, 40, 10) + arr(40, 170, 350, 170) + t(4, 14, "Tension") + t(318, 185, "temps")
      + `<path d="M40 168 L70 168 C80 168 90 40 120 40 C160 40 210 150 300 166 L350 168" fill="none" stroke="#2b2f3a" stroke-width="2.2"/>` + arr(56, 188, 56, 172, "#c0392b")
      + `<line x1="70" y1="20" x2="70" y2="170" stroke="#999" stroke-dasharray="3 3"/><line x1="120" y1="20" x2="120" y2="170" stroke="#999" stroke-dasharray="3 3"/><line x1="300" y1="20" x2="300" y2="170" stroke="#999" stroke-dasharray="3 3"/>`
      + `<path d="M56 24 H300 M56 19 V29 M300 19 V29" stroke="#2b2f3a" fill="none"/>`
      + n(56, 150, 1) + n(62, 60, 2) + n(96, 120, 3) + n(210, 80, 4) + n(320, 24, 5))}]);

  // TD6 : sommation et tétanos
  const tr = (y, d) => `<path d="${d}" transform="translate(0 ${y})" fill="none" stroke="#2b2f3a" stroke-width="1.8"/>`;
  PHYSIO_SCHEMAS.push(["P2", "T6", "Schéma TD6 : nommez les profils de réponse d'un muscle quand la fréquence de stimulation augmente.",
    ["1. Secousses isolées : stimuli espacés, le muscle se relâche entièrement entre deux",
     "2. Sommation : un nouveau stimulus arrive avant le relâchement complet, les secousses s'additionnent",
     "3. Tétanos imparfait (incomplet) : tension élevée mais qui oscille",
     "4. Tétanos parfait (complet) : fréquence très élevée, plateau lisse de tension maximale",
     "Le processus qui maintient une tension constante est la sommation temporelle (augmentation de la fréquence de décharge) ; dans un mouvement volontaire, les unités motrices sont en tétanos imparfait, désynchronisées entre elles, ce qui lisse la force"],
    {schema: svg(230, tr(0, "M40 50 C50 10 60 10 75 50 L110 50 C120 10 130 10 145 50 L180 50 C190 10 200 10 215 50")
      + tr(55, "M40 50 C50 10 60 10 68 30 C76 -5 86 -5 100 50 L130 50")
      + tr(110, "M40 50 C48 20 54 12 60 20 C64 4 70 4 74 14 C78 0 84 0 88 10 C92 -2 98 -2 102 8 C106 -2 112 -2 116 8 C130 30 140 50 160 50")
      + tr(165, "M40 50 C46 0 52 -4 60 -4 L140 -4 C150 -4 156 30 170 50")
      + `<line x1="40" y1="52" x2="350" y2="52" stroke="#ccc"/><line x1="40" y1="107" x2="350" y2="107" stroke="#ccc"/><line x1="40" y1="162" x2="350" y2="162" stroke="#ccc"/><line x1="40" y1="217" x2="350" y2="217" stroke="#ccc"/>`
      + n(250, 32, 1) + n(250, 87, 2) + n(250, 142, 3) + n(250, 197, 4) + t(280, 225, "temps"))}]);

  // TD6 : principe de taille de Henneman
  let ums = ""; [[60, 180, 3], [70, 172, 3], [78, 176, 3.5], [88, 165, 4], [96, 170, 4], [110, 150, 6], [124, 142, 6.5], [138, 132, 7], [150, 120, 8], [170, 100, 10], [190, 88, 11], [212, 70, 13], [238, 55, 15], [266, 42, 16]].forEach(([x, y, r]) => ums += `<circle cx="${x}" cy="${y}" r="${r}" fill="${r < 5 ? "#5a6170" : r < 9 ? "#9aa0ae" : "#d5d8e0"}" stroke="#2b2f3a"/>`);
  PHYSIO_SCHEMAS.push(["P2", "T6", "Schéma TD6 : décrivez la relation entre seuil de recrutement et force, et énoncez le principe de taille de Henneman.",
    ["Axe vertical : seuil de recrutement des motoneurones alpha ; axe horizontal : force produite",
     "1. Petits motoneurones (petit corps cellulaire), bas seuil : unités motrices lentes (type I), recrutées en premier, pour les faibles forces (endurance, posture)",
     "2. Motoneurones intermédiaires : unités motrices de type IIa, recrutées quand la force augmente",
     "3. Gros motoneurones, haut seuil : unités motrices rapides (type IIx), recrutées en dernier, pour les forces maximales (1 à 5 RM)",
     "Principe de Henneman : les unités motrices sont recrutées de la plus petite à la plus grosse, selon l'intensité ; la force augmente aussi avec la fréquence de décharge",
     "Électrostimulation : recrutement synchrone, aléatoire et spatialement fixe, qui ne respecte pas cet ordre (fatigue rapide)"],
    {schema: svg(210, defs + arr(40, 195, 40, 10) + arr(40, 195, 350, 195) + t(46, 16, "Seuil de recrutement") + t(270, 208, "Force produite") + ums
      + n(60, 155, 1) + n(130, 112, 2) + n(270, 14, 3))}]);

  PHYSIO_OPEN.push(...PHYSIO_SCHEMAS);
}

// L'essentiel du CP : une question par notion, sans doublons (les questions qui se recoupent sont dans « Tout le programme »)
const PHYSIO_ESS = (() => {
  const pre = ["Définissez l'homéostasie", "Décrivez une boucle de régulation", "Comparez les différents types de transports", "Expliquez le fonctionnement de la pompe Na+/K+",
    "Décrivez le potentiel de repos et le potentiel d'action", "Quels facteurs influencent la vitesse", "Comparez la synapse chimique", "Comparez les effets des systèmes sympathique",
    "Décrivez les étapes de la synthèse d'une protéine", "Présentez les grandes familles de molécules", "Citez les principaux organites", "Expliquez les différences entre structures primaire",
    "Qu'est-ce qu'une hormone", "Décrivez l'organisation du muscle squelettique", "Décrivez les étapes du couplage excitation-contraction", "Définissez l'unité motrice",
    "Comparez les fibres lentes", "Décrivez la secousse musculaire", "TD4 : comparez un sarcomère", "TD5 : expliquez la théorie des filaments glissants", "TD5 : définissez le site actif",
    "TD5 : quelle est la source d'énergie", "Schéma TD1 : légendez la boucle", "Schéma TD3 : légendez le tracé du potentiel", "Schéma TD3 : légendez la synapse", "Schéma TD4 : légendez le sarcomère",
    "Schéma TD5 : légendez le couplage", "Schéma TD5 : nommez les 4 étapes", "Schéma TD6 : décrivez la relation entre seuil"];
  const out = PHYSIO_OPEN.filter(q => pre.some(p => q[2].startsWith(p))).map(q => q[2]);
  if (out.length !== pre.length) console.warn("PHYSIO_ESS : " + out.length + " questions trouvées pour " + pre.length + " attendues");
  return out;
})();

// Où trouver la figure d'origine : le sujet du TD sur Moodle (connexion Lyon 1 nécessaire), à la bonne page
{
  const TD = {1: "142817/mod_resource/content/1/TD1%20L1%202022.pdf", 2: "142869/mod_resource/content/1/TD2%20L1.pdf", 3: "142882/mod_resource/content/1/TD3%20L1.pdf",
    4: "215301/mod_resource/content/1/TD4%20L1.pdf", 5: "215316/mod_resource/content/1/TD5%20L1.pdf", 6: "215318/mod_resource/content/1/TD6%20L1.pdf"};
  const PAGE = [1, 2, 3, 3, 1, 2, 3, 1, 3, 2, 2, 1, 2, 2]; // dans l'ordre de PHYSIO_SCHEMAS
  PHYSIO_SCHEMAS.forEach((q, i) => { const n = +(q[2].match(/^Schéma TD(\d)/) || [])[1];
    if (TD[n]) q[4].src = {url: "https://moodle.univ-lyon1.fr/pluginfile.php/" + TD[n] + "#page=" + PAGE[i], td: n, page: PAGE[i], fig: !/synapse/.test(q[2])}; });
}
