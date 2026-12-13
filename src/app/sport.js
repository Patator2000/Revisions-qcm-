// ================= Module « Sport » : tests de natation analysés =================
// Données : les temps de Thomas (fichiers de tests du groupe) et, pour le groupe, seulement des repères anonymes
// (nombre de nageurs, médiane, meilleur, rang de Thomas), calculés une fois à partir des fichiers. Aucun nom d'un autre nageur ici.
MODULE_EXTRA.sport = {id: "sport", name: "Sport", desc: "Tes tests de natation analysés : vitesse critique, allures d'entraînement, résistance à la fatigue, comparaison au groupe.",
  icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="15.5" cy="6" r="2"/><path d="M3 18c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1"/><path d="m6 14 4-4 3 2 3-3"/></svg>'};
const SPORT = {
  tests: [
    {d: "2026-11-05", k: "15", label: "4 x 15 m, récup 60 s", t: [8.2, 8.3, 8.4, 8.4]},
    {d: "2026-11-05", k: "50x4", label: "4 x 50 m, récup 30 s", t: [29.4, 31.6, 33.6, 33.6]},
    {d: "2026-11-19", k: "25x6", label: "6 x 25 m, départ 40 s", t: [13.05, 13.70, 14.24, 14.42, 14.29, 14.70]},
    {d: "2026-12-07", k: "50", label: "50 m", t: [28.34]},
    {d: "2026-12-07", k: "100", label: "100 m (passage 31,39)", t: [64.55], p: 31.39},
    {d: "2026-12-10", k: "200", label: "200 m (par 50)", t: [142], s: [32, 36, 38, 36]}
  ],
  // repères du groupe : v = Thomas, med = médiane, best = meilleur, n = nageurs, rank = rang de Thomas (1 = meilleur)
  grp: {"cs":{"med":1.318,"best":1.419,"n":9,"rank":6},"dp":{"med":13.413,"best":15.757,"n":9,"rank":4},"t400":{"med":293.724,"best":272.558,"n":9,"rank":5},"res":{"med":1.341,"best":1.395,"n":9,"rank":5},"f50x4":{"med":8.804,"best":1.329,"n":14,"rank":11},"f25x6":{"med":11.094,"best":1.499,"n":11,"rank":9},"f15":{"med":1.117,"best":-6.25,"n":14,"rank":10},"ps":{"med":7,"best":0,"n":9,"rank":2},"cv":{"med":7.756,"best":4.791,"n":9,"rank":3},"t200":{"med":142,"best":132,"n":9,"rank":5},"t100":{"med":64.55,"best":60.12,"n":11,"rank":6},"t50":{"med":29.03,"best":26.51,"n":11,"rank":5},"d100":{"med":3.565,"best":1.77,"n":10,"rank":1}},
  // Fiche d'analyse de pratique du 12 oct. 2026 (50 m papillon puis crawl, relevés du prof et vidéo) et références du cours
  tech: {d: "2026-10-12", fly: {t: 14.57, cyc: 12, amp: 2.5, f: 41.2, ix: 4.29, ref: {amp: [1.8, 1.9], f: [55, 56], ix: [3.2, 3.8]}},
    free: {t: 15.47, cyc: 13, amp: 1.92, f: 50.4, ix: 3.11, ref: {amp: [2.1, 2.2], f: [52, 53], ix: [4, 4.5]}}, dep10: 4.58, vir10: 6.28},
  // Repères publiés (haut niveau, départ plongé, 100 m NL) : 1er 50 = 47 à 48 % du temps, 2e 50 environ 1,5 à 2 s plus lent.
  ref100: {first: [47, 48], gap: [1.5, 2]},
  // Salle (Hevy, relevé du 13 déc. 2026) : meilleur 1RM estimé par mois (Epley, kg ; tractions = charge ajoutée), séances par mois
  gym: {at: "2026-12-13", bw: 62.3, height: 180, // poids de corps (kg) et taille (cm) donnés par Thomas le 13 déc.
    bench: {"2025-12":77.3,"2026-01":71.5,"2026-02":75.2,"2026-03":81,"2026-04":77.5,"2026-05":80,"2026-06":76.7,"2026-07":76,"2026-08":78,"2026-09":80,"2026-10":78,"2026-11":76},
    pull: {"2025-12":18,"2026-01":20,"2026-02":34,"2026-03":24,"2026-04":40,"2026-05":6.7,"2026-06":6.5,"2026-07":20,"2026-08":20,"2026-09":33,"2026-10":32.5,"2026-11":35,"2026-12":19},
    // séries de travail des 10 dernières séances (5 oct. au 11 déc.), par zone
    split: {from: "2026-10-05", to: "2026-12-11", push: 38, pull: 39, legs: 15, arms: 10, delts: 6},
    lifts: {mil: {k: "Développé militaire barre", best: "35 kg x 6", e: 42, sets: 3}, squat: {k: "Squat avant", best: "30 kg x 6", e: 36, sets: 2}, bulg: {k: "Split squat bulgare", best: "10 kg x 10 aux haltères", sets: 19}},
    n: {"2025-12":5,"2026-01":5,"2026-02":8,"2026-03":6,"2026-04":6,"2026-05":5,"2026-06":4,"2026-07":6,"2026-08":4,"2026-09":7,"2026-10":4,"2026-11":5}}
};
function spT(s){ s = Math.round(s * 10) / 10; const m = Math.floor(s / 60), r = s - m * 60; const rs = r.toFixed(Math.abs(r % 1) > 0.04 ? 1 : 0).replace(".", ","); return m ? `${m}'${r < 10 ? "0" : ""}${rs}` : rs + " s"; }
function spN(x, d){ return (Math.round(x * 10 ** (d || 0)) / 10 ** (d || 0)).toString().replace(".", ","); }
function spGet(k){ return SPORT.tests.find(t => t.k === k); }
function sportCalc(){
  const t50 = spGet("50").t[0], t100 = spGet("100").t[0], t200 = spGet("200").t[0];
  const T = [t50, t100, t200], X = [50, 100, 200], mt = T.reduce((a, b) => a + b) / 3, mx = X.reduce((a, b) => a + b) / 3;
  const cs = T.reduce((a, t, i) => a + (t - mt) * (X[i] - mx), 0) / T.reduce((a, t) => a + (t - mt) ** 2, 0), dp = mx - cs * mt;
  const drop = k => { const a = spGet(k).t; return (a[a.length - 1] - a[0]) / a[0] * 100; };
  const s = spGet("200").s, mean = s.reduce((a, b) => a + b) / 4;
  const cv = Math.sqrt(s.reduce((a, x) => a + (x - mean) ** 2, 0) / 4) / mean * 100;
  return {cs, dp, p100: 100 / cs, t400: (400 - dp) / cs, t800: (800 - dp) / cs, res: (50 / t50) / cs,
    f50x4: drop("50x4"), f25x6: drop("25x6"), f15: drop("15"), ps: (s[2] + s[3]) - (s[0] + s[1]), cv, s, mean,
    d100: (t100 - spGet("100").p) - spGet("100").p, t50, t100, t200};
}
function spRank(k, low, dg){ const g = SPORT.grp[k]; if (!g) return ""; return `<span class="sp-rk">${g.rank}<sup>${g.rank === 1 ? "er" : "e"}</sup> sur ${g.n} · médiane ${low === "t" ? spT(g.med) : spN(g.med, dg === undefined ? 1 : dg)}${low === "%" ? " %" : ""}</span>`; }
function sportCard(){
  const c = sportCalc();
  return `<button class="subj" data-mod-open="sport" style="--c:var(--sport);--cs:var(--sport-soft)">
    <div class="ico">${MODULE_EXTRA.sport.icon}</div><h3>Sport</h3>
    <div class="foot"><span>seuil ${spT(c.p100)} /100</span><span>400 ≈ ${spT(c.t400)}</span></div></button>`;
}
function bindSportCard(){ const c = $("subjects").querySelector('[data-mod-open="sport"]'); if (c) c.onclick = () => go("sport"); }
let SP_TAB = "nage";
function spBars(rows, mx, unit){ return rows.map(r => `<div class="sp-bar${r.ref ? " ref" : ""}"><span>${r.l}</span><i style="width:${Math.max(3, Math.min(100, r.v / mx * 100))}%"></i><b>${r.txt || spN(r.v, r.d === undefined ? 1 : r.d) + (unit || "")}</b></div>`).join(""); }
function spBox(title, inner, note){ return `<div class="sp-sec"><h4>${title}</h4>${inner}${note ? `<p class="muted small">${note}</p>` : ""}</div>`; }
function spKpi(items){ return `<div class="sp-kpi">${items.map(([b, l, x]) => `<div><b>${b}</b><span>${l}</span>${x || ""}</div>`).join("")}</div>`; }
function sportRender(){
  const box = $("sportBody"); if (!box || view !== "sport") return;
  box.innerHTML = `<div class="sp-tabs"><button class="${SP_TAB === "nage" ? "on" : ""}" data-sptab="nage">Natation</button><button class="${SP_TAB === "salle" ? "on" : ""}" data-sptab="salle">Salle</button></div>
    <div id="spIn">${SP_TAB === "nage" ? sportSwim() : sportGym()}</div>`;
  box.querySelectorAll("[data-sptab]").forEach(b => b.onclick = () => { SP_TAB = b.dataset.sptab; sportRender(); });
}
function sportSwim(){
  const c = sportCalc(), P = c.p100, T = SPORT.tech, R = SPORT.ref100;
  const z = (a, b) => `${spT(P + a)} à ${spT(P + b)}`;
  const fGoal = 29.4 * (1 + SPORT.grp.f50x4.med / 100);
  const h1 = spGet("100").p, h2 = c.t100 - h1, pc1 = h1 / c.t100 * 100;
  const dive = [0.7, 1.0], pcDive = [(h1 - dive[1]) / (c.t100 - dive[1]) * 100, (h1 - dive[0]) / (c.t100 - dive[0]) * 100];
  const s200 = c.s, sum = c.t200, gap50 = h1 - c.t50;
  const x = T.free, vF = 25 / x.t, ampGoal = x.ref.amp[0], tGoal = 25 / (ampGoal * x.f / 60);
  return spBox("Répartition de ton effort", `
    <p>Part de chaque moitié dans le temps total. Les meilleurs nageurs de 100 m partent un peu plus vite qu'ils ne finissent : 1<sup>er</sup> 50 autour de ${R.first[0]} à ${R.first[1]} % du temps, 2<sup>e</sup> 50 environ ${spN(R.gap[0], 1)} à ${R.gap[1]} s plus lent. Eux partent plongés ; toi, toujours dans l'eau, ce qui pénalise ton 1<sup>er</sup> 50 d'environ ${spN(dive[0], 1)} à ${spN(dive[1], 1)} s.</p>
    ${spBars([
      {l: "100 m : 1er 50", v: pc1, txt: `${spN(pc1, 1)} % (${spN(h1, 2)})`},
      {l: "100 m : 2e 50", v: 100 - pc1, txt: `${spN(100 - pc1, 1)} % (${spN(h2, 2)})`},
      {l: "Haut niveau", v: 47.5, txt: `${R.first[0]} à ${R.first[1]} % / ${100 - R.first[1]} à ${100 - R.first[0]} %`, ref: 1},
      {l: "200 m : 1er 100", v: (s200[0] + s200[1]) / sum * 100, txt: `${spN((s200[0] + s200[1]) / sum * 100, 1)} % (${s200[0] + s200[1]} s)`},
      {l: "200 m : 2e 100", v: (s200[2] + s200[3]) / sum * 100, txt: `${spN((s200[2] + s200[3]) / sum * 100, 1)} % (${s200[2] + s200[3]} s)`},
      {l: "50 m 2 nages", v: T.fly.t / (T.fly.t + T.free.t) * 100, txt: `${spN(T.fly.t / (T.fly.t + T.free.t) * 100, 1)} % pap. / ${spN(T.free.t / (T.fly.t + T.free.t) * 100, 1)} % crawl`}], 60)}
    <p>Sur ton 100, tu es à ${spN(pc1, 1)} / ${spN(100 - pc1, 1)} avec un écart de ${spN(h2 - h1, 1)} s entre les deux 50 : c'est déjà le profil du haut niveau. Corrigé du départ dans l'eau, ton 1<sup>er</sup> 50 « plongé » vaudrait ${spN(pcDive[0], 1)} à ${spN(pcDive[1], 1)} % : tu es dans la fourchette, pas trop prudent ni trop rapide.</p>
    <p>Par contre, ton 1<sup>er</sup> 50 du 100 (${spN(h1, 2)}) est ${spN(gap50, 1)} s plus lent que ton 50 seul (${spN(c.t50, 2)}). D'habitude, cet écart est plutôt de 1 à 2 s (ordre de grandeur, à vérifier avec ton coach). Ça confirme le reste : ton problème n'est pas la répartition, c'est de pouvoir partir plus vite sans exploser, donc ta capacité à répéter et tenir la vitesse.</p>
    ${spBars(s200.map((v, i) => ({l: `200 m : ${i + 1}<sup>e</sup> 50`.replace("1<sup>e</sup>", "1<sup>er</sup>"), v: v / sum * 100, txt: `${spN(v / sum * 100, 1)} % (${v} s)`})), 30)}`,
    "Repères haut niveau d'après des analyses de finales internationales (100 m nage libre). L'avantage du départ plongé est un ordre de grandeur : à mesurer toi-même (un 50 départ plongé et un 50 départ dans l'eau, même séance).")
  + spBox(`Technique en crawl (fiche du ${new Date(T.d).toLocaleDateString("fr-FR", {day: "numeric", month: "short"})})`, `
    ${spBars([
      {l: "Amplitude", v: x.amp / x.ref.amp[1] * 100, txt: `${spN(x.amp, 2)} m/cycle (réf. ${spN(x.ref.amp[0], 1)} à ${spN(x.ref.amp[1], 1)})`},
      {l: "Fréquence", v: x.f / x.ref.f[1] * 100, txt: `${spN(x.f, 1)} c/min (réf. ${x.ref.f[0]} à ${x.ref.f[1]})`},
      {l: "Indice de nage", v: x.ix / x.ref.ix[1] * 100, txt: `${spN(x.ix, 2)} (réf. ${x.ref.ix[0]} à ${spN(x.ref.ix[1], 1)})`}], 100)}
    <p>En % de la référence haut niveau : ta fréquence est presque au niveau (${spN(x.f / x.ref.f[0] * 100, 0)} %), ton amplitude non (${spN(x.amp / x.ref.amp[0] * 100, 0)} %). À fréquence égale, avec ${spN(ampGoal, 1)} m par cycle au lieu de ${spN(x.amp, 2)}, ton 25 m crawl passerait de ${spN(x.t, 2)} à environ ${spN(tGoal, 1)} s. C'est là que se trouve le gain le plus simple : allonger chaque cycle (prise d'appui loin devant, poussée jusqu'à la cuisse) sans ralentir.</p>`,
    "Mesures prises sur 25 m après un 25 m papillon : la fatigue réduit un peu l'amplitude.")
  + spBox("Ton moteur aérobie : la vitesse critique", `
    <p>La pente de la droite distance-temps de ton 50, 100 et 200 donne la vitesse que tu peux tenir longtemps (proche du seuil).</p>
    ${spKpi([[`${spN(c.cs, 2)} m/s`, `soit ${spT(P)} au 100`, spRank("cs", "", 2)], [`${spN(c.dp, 1)} m`, "réserve anaérobie (D')", spRank("dp")], [spT(c.t400), "400 m prédit", spRank("t400", "t")], [spT(c.t800), "800 m prédit (indicatif)"]])}`,
    `Estimation sur 3 tests de jours différents, à vérifier par un vrai 400 m. Meilleur du groupe : ${spN(SPORT.grp.cs.best, 2)} m/s (${spT(100 / SPORT.grp.cs.best)} au 100).`)
  + spBox("Tes allures d'entraînement", `<table class="sp-tab"><tr><th>Zone</th><th>Allure au 100</th><th>Exemple</th></tr>
    <tr><td>Récupération</td><td>${z(12, 16)}</td><td>400 souple</td></tr>
    <tr><td>Endurance</td><td>${z(6, 9)}</td><td>4 x 300, récup 20 s</td></tr>
    <tr><td>Seuil</td><td>${z(-1, 1)}</td><td>8 x 100, départ ${spT(Math.ceil((P + 15) / 5) * 5)}</td></tr>
    <tr><td>VO2max</td><td>${z(-5, -3)}</td><td>6 x 100, récup 30 à 40 s</td></tr>
    <tr><td>Vitesse</td><td>50 en ${spT(c.t50 + 0.6)} à ${spT(c.t50 + 1.5)}</td><td>8 x 25 vite, récup 40 s</td></tr></table>`, "Repères classiques autour de la vitesse critique, à adapter avec ton coach.")
  + spBox("Répéter les efforts : ton point faible", `
    ${spBars([{l: "4 x 50 r30", v: c.f50x4, txt: `+${spN(c.f50x4, 1)} % (médiane ${spN(SPORT.grp.f50x4.med, 1)} %)`}, {l: "6 x 25 d40", v: c.f25x6, txt: `+${spN(c.f25x6, 1)} % (médiane ${spN(SPORT.grp.f25x6.med, 1)} %)`}, {l: "4 x 15 r60", v: c.f15, txt: `+${spN(c.f15, 1)} % (médiane ${spN(SPORT.grp.f15.med, 1)} %)`}], 16)}
    <p>Perte entre la 1<sup>re</sup> et la dernière répétition. Récup longue : tu tiens. Récup courte : tu perds nettement plus que le groupe (${SPORT.grp.f50x4.rank}<sup>e</sup> sur ${SPORT.grp.f50x4.n} au 4 x 50). Objectif médiane : dernier 50 vers ${spT(fGoal)} au lieu de 33,6. Travail : 8 à 12 x 50 récup 20 s, et monter la vitesse critique.</p>`)
  + spBox("Tes tests", `<table class="sp-tab"><tr><th>Date</th><th>Test</th><th>Temps</th></tr>
    ${SPORT.tests.map(t => `<tr><td>${new Date(t.d).toLocaleDateString("fr-FR", {day: "numeric", month: "short"})}</td><td>${t.label}</td><td>${(t.s || t.t).map(x => spN(x, 2)).join(" / ")}${t.s ? " = " + spT(t.t[0]) : ""}</td></tr>`).join("")}</table>`,
    "Le groupe n'apparaît qu'en repères anonymes (rang, médiane, meilleur).");
}
// Phrases calculées à partir des données : la tâche planifiée n'a qu'à remplacer les chiffres
function gymTrend(G){
  const ks = Object.keys(G.bench), last = ks.slice(-3), before = ks.slice(0, -3);
  if (!before.length) return "Pas encore assez de mois pour dégager une tendance.";
  const lmax = Math.max(...last.map(k => G.bench[k])), lmin = Math.min(...last.map(k => G.bench[k]));
  const pk = before.reduce((a, k) => G.bench[k] > G.bench[a] ? k : a, before[0]), pmax = G.bench[pk];
  const mo = k => new Date(k + "-15").toLocaleDateString("fr-FR", {month: "long"});
  if (lmax > pmax + 2) return `Ça progresse : sur les 3 derniers mois, ton 1RM estimé monte à ${spN(lmax, 0)} kg, au-dessus de ton ancien record (${spN(pmax, 0)} kg en ${mo(pk)}).`;
  return `Depuis ${mo(pk)} (${spN(pmax, 0)} kg), ça ne progresse plus : entre ${spN(lmin, 0)} et ${spN(lmax, 0)} kg sur les 3 derniers mois.`;
}
function sportGym(){
  const G = SPORT.gym; if (!G) return "";
  const ms = Object.keys(G.n), per = ms.reduce((a, m) => a + G.n[m], 0) / ms.length * 12 / 52;
  const best = o => Object.entries(o).reduce((a, e) => e[1] > a[1] ? e : a);
  const bB = best(G.bench), bP = best(G.pull), bw = G.bw;
  const mo = k => new Date(k + "-15").toLocaleDateString("fr-FR", {month: "short", year: "2-digit"});
  const S = G.split, tot = S.push + S.pull + S.legs + S.arms + S.delts, pc = v => v / tot * 100;
  const rb = bB[1] / bw, rp = (bw + bP[1]) / bw, pp = (bw + bP[1]) / bB[1], bmi = bw / (G.height / 100) ** 2;
  const L = G.lifts;
  return spBox("Vue d'ensemble", spKpi([
      [`${spN(per, 1)} / sem.`, "séances en moyenne depuis déc. 2025"],
      [`${spN(rb, 2)} x`, `ton poids au développé couché (${spN(bB[1], 0)} kg)`],
      [`${spN(rp, 2)} x`, `ton poids aux tractions (toi + ${spN(bP[1], 0)} kg)`],
      [`${spN(pc(S.legs), 0)} %`, "de tes séries pour les jambes"]]),
      `Poids ${spN(bw, 1)} kg, taille ${(G.height / 100).toFixed(2).replace(".", ",")} m (IMC ${spN(bmi, 1)}). 1RM estimé = charge x (1 + répétitions / 30).`)
  + spBox("Où va ton travail", `<p>Répartition de tes séries de travail sur tes 10 dernières séances (${new Date(S.from).toLocaleDateString("fr-FR", {day: "numeric", month: "short"})} au ${new Date(S.to).toLocaleDateString("fr-FR", {day: "numeric", month: "short"})}, ${tot} séries).</p>
    ${spBars([{l: "Tirage (dos)", v: pc(S.pull), d: 0}, {l: "Poussée", v: pc(S.push), d: 0}, {l: "Jambes", v: pc(S.legs), d: 0}, {l: "Bras", v: pc(S.arms), d: 0}, {l: "Épaules (isolé)", v: pc(S.delts), d: 0}], 50, " %")}
    <p>Haut du corps : tirage et poussée sont équilibrés (${S.pull} contre ${S.push} séries), c'est bien pour tes épaules. Le vrai déséquilibre, ce sont les jambes : ${spN(pc(S.legs), 0)} % de tes séries, et en un an seulement ${L.squat.sets} séries de squat avant (${L.squat.best}) et ${L.bulg.sets} de split squat bulgare, très léger (${L.bulg.best}). Au water-polo, le batteur (rétropédalage), les sorties de l'eau et les départs viennent des jambes et des hanches : c'est le chantier le plus rentable.</p>`,
    "Comptage fait le " + new Date(G.at).toLocaleDateString("fr-FR", {day: "numeric", month: "long"}) + " à partir de Hevy.")
  + spBox("Développé couché : 1RM estimé par mois", spBars(Object.entries(G.bench).map(([k, v]) => ({l: mo(k), v, d: 0})), 90, " kg") + `<p>${gymTrend(G)} Pour atteindre 1,5 fois ton poids, il faudrait ${spN(1.5 * bw, 0)} kg.</p>`)
  + spBox("Tractions lestées : charge ajoutée (1RM estimé)", spBars(Object.entries(G.pull).map(([k, v]) => ({l: mo(k), v, d: 0})), 45, " kg") + `<p>Record : +${spN(bP[1], 0)} kg en ${mo(bP[0])}, soit ${spN(rp, 2)} fois ton poids de corps : c'est ton point fort. La courbe fait des montagnes russes (de +7 à +40 kg selon les mois) parce que tu alternes séries légères longues et essais lourds : pour suivre ta progression, garde un test fixe (par exemple 3 répétitions les plus lourdes possible) une fois par mois.</p>`)
  + spBox("Équilibre des forces", spKpi([
      [`${spN(pp, 2)}`, "tirage / poussée (tractions avec ton poids / développé couché)"],
      [`${spN(L.mil.e, 0)} kg`, `développé militaire estimé (${L.mil.best}), ${spN(L.mil.e / bB[1] * 100, 0)} % du couché`],
      [`${spN(L.squat.e, 0)} kg`, `squat avant estimé (${L.squat.best}), ${spN(L.squat.e / bw, 2)} x ton poids`]]) +
      `<p>Tu tires plus que tu ne pousses (rapport ${spN(pp, 2)}, au-dessus de 1) : bon pour les épaules d'un nageur. Le développé militaire est bas par rapport au couché (souvent 60 à 70 %), mais avec seulement ${L.mil.sets} séries en un an, c'est surtout qu'il n'est pas travaillé. Le squat avant ne vaut que ${spN(L.squat.e / bw, 2)} fois ton poids, alors que ton haut du corps est au-dessus de ton poids : c'est le chiffre qui résume le module.</p>`,
      "Militaire et squat : très peu de séries, valeurs à confirmer par un test.")
  + spBox("Ce que je te conseille", `<p>${bmi < 20 ? `Tu es léger pour ta taille (IMC ${spN(bmi, 1)}) : une partie du gain en force passera par la prise de muscle, donc manger assez les jours d'entraînement. ` : ""}Avec environ ${spN(per, 1)} séance par semaine qui mélange tout, tu ne répètes pas assez les mêmes mouvements pour progresser. Pistes : 2 séances par semaine dont une centrée jambes (squat avant ou bulgare lourd, fentes sautées, gainage), ou un cycle de 4 à 6 semaines sur 3 mouvements fixes (squat avant, développé couché, tractions lestées) avec une charge qui monte un peu chaque semaine, puis retest. La salle ne doit pas prendre la place d'une séance d'endurance dans l'eau, ton point faible là-bas étant la répétition des efforts.</p>`);
}
function sportOnView(){ sportRender(); }
