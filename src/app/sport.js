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
  // Salle (Hevy, relevé du 13 déc. 2026) : meilleur 1RM estimé par mois (Epley, kg ; tractions = charge ajoutée), séances par mois
  gym: {at: "2026-12-13", bw: 62.3, height: 180, // poids de corps (kg) et taille (cm) donnés par Thomas le 13 déc.
    bench: {"2025-12":77.3,"2026-01":71.5,"2026-02":75.2,"2026-03":81,"2026-04":77.5,"2026-05":80,"2026-06":76.7,"2026-07":76,"2026-08":78,"2026-09":80,"2026-10":78,"2026-11":76},
    pull: {"2025-12":18,"2026-01":20,"2026-02":34,"2026-03":24,"2026-04":40,"2026-05":6.7,"2026-06":6.5,"2026-07":20,"2026-08":20,"2026-09":33,"2026-10":32.5,"2026-11":35,"2026-12":19},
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
function sportRender(){
  const box = $("sportBody"); if (!box || view !== "sport") return;
  const c = sportCalc(), P = c.p100;
  const z = (a, b) => `${spT(P + a)} à ${spT(P + b)}`;
  const fGoal = 29.4 * (1 + SPORT.grp.f50x4.med / 100);
  box.innerHTML = `
  <div class="sp-sec"><h4>Ton moteur aérobie : la vitesse critique</h4>
    <p>À partir de ton 50, ton 100 et ton 200, on trace la distance en fonction du temps : la pente donne la vitesse que tu peux tenir longtemps sans exploser (proche de ton seuil), et l'ordonnée ta « réserve » de distance au-dessus.</p>
    <div class="sp-kpi"><div><b>${spN(c.cs, 2)} m/s</b><span>vitesse critique, soit ${spT(P)} au 100</span>${spRank("cs", "", 2)}</div>
    <div><b>${spN(c.dp, 1)} m</b><span>réserve anaérobie (D')</span>${spRank("dp")}</div>
    <div><b>${spT(c.t400)}</b><span>400 m prédit</span>${spRank("t400", "t")}</div>
    <div><b>${spT(c.t800)}</b><span>800 m prédit (indicatif)</span></div></div>
    <p class="muted small">Calcul sur 3 tests de jours différents (7 et 10 déc.) : c'est une estimation, à refaire avec un 400 m réel pour vérifier. Le meilleur du groupe est à ${spN(SPORT.grp.cs.best, 2)} m/s, soit ${spT(100 / SPORT.grp.cs.best)} au 100.</p></div>
  <div class="sp-sec"><h4>Tes allures d'entraînement</h4>
    <table class="sp-tab"><tr><th>Zone</th><th>Allure au 100</th><th>Exemple de série</th></tr>
    <tr><td>Récupération, technique</td><td>${z(12, 16)}</td><td>400 souple entre les séries</td></tr>
    <tr><td>Endurance de base</td><td>${z(6, 9)}</td><td>4 x 300, 20 s de récup</td></tr>
    <tr><td>Seuil (vitesse critique)</td><td>${z(-1, 1)}</td><td>8 x 100, départ ${spT(Math.ceil((P + 15) / 5) * 5)}</td></tr>
    <tr><td>VO2max</td><td>${z(-5, -3)}</td><td>6 x 100, récup 30 à 40 s</td></tr>
    <tr><td>Vitesse</td><td>50 en ${spT(c.t50 + 0.6)} à ${spT(c.t50 + 1.5)}</td><td>8 x 25 vite, récup 40 s</td></tr></table>
    <p class="muted small">Repères classiques autour de la vitesse critique, à adapter avec ton coach.</p></div>
  <div class="sp-sec"><h4>Résistance à la répétition des efforts</h4>
    <p>Combien tu perds entre la première et la dernière répétition quand la récup est courte.</p>
    <div class="sp-kpi"><div><b>+${spN(c.f50x4, 1)} %</b><span>4 x 50 récup 30 s (29,4 puis 33,6)</span>${spRank("f50x4", "%")}</div>
    <div><b>+${spN(c.f25x6, 1)} %</b><span>6 x 25 départ 40 s</span>${spRank("f25x6", "%")}</div>
    <div><b>+${spN(c.f15, 1)} %</b><span>4 x 15 récup 60 s</span>${spRank("f15", "%")}</div></div>
    <p>C'est ton point faible le plus net : avec une récup longue (15 m, 60 s) tu ne perds presque rien, avec une récup courte tu perds beaucoup plus que la moyenne. Pour rejoindre la médiane du groupe sur le 4 x 50, ton dernier 50 devrait tomber vers ${spT(fGoal)} au lieu de 33,6. Ça se travaille avec des séries courtes à récup incomplète (ex. 8 à 12 x 50 récup 20 s) et en montant la vitesse critique.</p></div>
  <div class="sp-sec"><h4>Gestion de course</h4>
    <div class="sp-kpi"><div><b>+${spN(c.ps, 0)} s</b><span>2e 100 du 200 moins le 1er (${c.s.join(" / ")})</span>${spRank("ps")}</div>
    <div><b>${spN(c.cv, 1)} %</b><span>irrégularité des 50 sur le 200</span>${spRank("cv", "%")}</div>
    <div><b>${spN(c.d100, 1)} s</b><span>écart entre les deux 50 du 100</span>${spRank("d100", "", 1)}</div>
    <div><b>${spN(c.res, 2)}</b><span>vitesse sur 50 / vitesse critique</span>${spRank("res", "", 2)}</div></div>
    <p>Sur une seule distance, tu gères bien ton effort (2<sup>e</sup> du groupe pour l'écart entre les deux moitiés du 200, 1<sup>er</sup> sur le 100). Ce qui te coûte du temps, c'est le moteur aérobie et la récupération entre efforts, pas la gestion de course. Un rapport de ${spN(c.res, 2)} veut dire que ton 50 est ${spN((c.res - 1) * 100, 0)} % plus rapide que ton allure seuil : profil équilibré, dans la moyenne du groupe.</p></div>
  ${sportGym()}
  <div class="sp-sec"><h4>Tes tests</h4><table class="sp-tab"><tr><th>Date</th><th>Test</th><th>Temps</th></tr>
    ${SPORT.tests.map(t => `<tr><td>${new Date(t.d).toLocaleDateString("fr-FR", {day: "numeric", month: "short"})}</td><td>${t.label}</td><td>${(t.s || t.t).map(x => spN(x, 2)).join(" / ")}${t.s ? " = " + spT(t.t[0]) : ""}</td></tr>`).join("")}</table>
    <p class="muted small">Le groupe n'apparaît ici qu'en repères anonymes (rang, médiane, meilleur).</p></div>`;
}
// Phrases calculées à partir des données : la tâche planifiée n'a qu'à remplacer SPORT.gym
function gymTrend(G){
  const ks = Object.keys(G.bench), last = ks.slice(-3), before = ks.slice(0, -3);
  if (!before.length) return "Pas encore assez de mois pour dégager une tendance.";
  const lmax = Math.max(...last.map(k => G.bench[k])), lmin = Math.min(...last.map(k => G.bench[k]));
  const pk = before.reduce((a, k) => G.bench[k] > G.bench[a] ? k : a, before[0]), pmax = G.bench[pk];
  const per = Object.values(G.n).reduce((a, b) => a + b, 0) / Object.keys(G.n).length * 12 / 52;
  const mo = k => new Date(k + "-15").toLocaleDateString("fr-FR", {month: "long"});
  if (lmax > pmax + 2) return `Ça progresse : sur les 3 derniers mois, ton 1RM estimé au développé couché monte à ${spN(lmax, 0)} kg, au-dessus de ton ancien record (${spN(pmax, 0)} kg en ${mo(pk)}). Garde la même logique tant que la charge monte.`;
  return `Ce que ça montre : depuis ${mo(pk)} (${spN(pmax, 0)} kg), ton développé couché ne progresse plus (entre ${spN(lmin, 0)} et ${spN(lmax, 0)} kg sur les 3 derniers mois). ${per < 1.8 ? `Avec environ ${spN(per, 1)} séance par semaine qui mélange beaucoup d'exercices, c'est logique : tu ne répètes pas assez le même mouvement pour progresser en force. Deux pistes : passer à 2 séances par semaine, ou suivre un cycle de 4 à 6 semaines sur le développé couché et les tractions lestées (même exercice, charge qui monte un peu chaque semaine), puis retester.` : "Change de stimulus : un cycle de 4 à 6 semaines avec charge qui monte chaque semaine, puis une semaine plus légère avant de retester."}`;
}
function gymRel(G, b, p){
  const rb = b / G.bw, rp = (G.bw + p) / G.bw, bmi = G.height ? G.bw / (G.height / 100) ** 2 : 0;
  return `Rapporté à ton poids (${spN(G.bw, 1)} kg${G.height ? ", " + (G.height / 100).toFixed(2).replace(".", ",") + " m" : ""}), ta traction est ton point fort : tirer ${spN(rp, 2)} fois ton poids de corps, c'est un niveau élevé. Au développé couché, ${spN(rb, 2)} fois ton poids, c'est correct sans plus${rb < 1.5 ? ` : pour atteindre 1,5 fois ton poids il faudrait environ ${spN(1.5 * G.bw, 0)} kg` : ""}. ${bmi && bmi < 20 ? `Avec un IMC de ${spN(bmi, 1)}, tu es léger pour ta taille : une partie du gain en force passera aussi par la prise de masse musculaire (manger assez les jours d'entraînement).` : ""}`;
}
function sportGym(){
  const G = SPORT.gym; if (!G) return "";
  const ms = Object.keys(G.n), per = ms.reduce((a, m) => a + G.n[m], 0) / ms.length * 12 / 52;
  const best = o => Object.entries(o).reduce((a, e) => e[1] > a[1] ? e : a);
  const bB = best(G.bench), bP = best(G.pull);
  const first = G.bench[Object.keys(G.bench)[0]], last3 = Object.keys(G.bench).slice(-3).map(k => G.bench[k]);
  const mo = k => new Date(k + "-15").toLocaleDateString("fr-FR", {month: "short", year: "2-digit"});
  const bar = (o, mx) => Object.entries(o).map(([k, v]) => `<div class="sp-bar"><span>${mo(k)}</span><i style="width:${Math.max(3, v / mx * 100)}%"></i><b>${spN(v, 0)}</b></div>`).join("");
  return `<div class="sp-sec"><h4>Salle (Hevy)</h4>
    <div class="sp-kpi"><div><b>${spN(per, 1)} / semaine</b><span>séances en moyenne depuis déc. 2025</span></div>
    <div><b>${spN(bB[1], 0)} kg</b><span>meilleur 1RM estimé au développé couché (${mo(bB[0])})</span></div>
    <div><b>+${spN(bP[1], 0)} kg</b><span>meilleure charge ajoutée aux tractions (${mo(bP[0])})</span></div>
    <div><b>${spN(Math.max(...last3) - first, 0)} kg</b><span>gain au développé couché depuis ${mo(Object.keys(G.bench)[0])} (meilleur des 3 derniers mois)</span></div>
    ${G.bw ? `<div><b>${spN(bB[1] / G.bw, 2)} x</b><span>ton poids de corps au développé couché</span></div>
    <div><b>${spN((G.bw + bP[1]) / G.bw, 2)} x</b><span>ton poids de corps soulevé aux tractions lestées</span></div>` : ""}</div>
    ${G.bw ? `<p>${gymRel(G, bB[1], bP[1])}</p>` : ""}
    <p>Développé couché, meilleur 1RM estimé par mois (formule d'Epley à partir de tes séries) :</p>${bar(G.bench, 85)}
    <p>${gymTrend(G)}</p>
    <p>Pour le water-polo, la force du haut du corps compte, mais tes tests dans l'eau montrent que ce qui te limite, c'est la récupération entre les efforts. Une séance de salle en plus ne doit pas prendre la place d'une séance d'endurance dans l'eau.</p>
    <p class="muted small">Relevé fait le ${new Date(G.at).toLocaleDateString("fr-FR", {day: "numeric", month: "long"})}. 1RM estimé = charge x (1 + répétitions / 30). Force relative = 1RM estimé / poids de corps (tractions : (poids de corps + charge ajoutée) / poids de corps).</p></div>`;
}
function sportOnView(){ sportRender(); }
