// ================= Notes (TOMUSS) =================
// TOMUSS publie un flux RSS des dernières notes saisies (les 10 plus récentes par semestre).
// Le flux ne se lit pas depuis un autre site : la base Supabase va le chercher (rpc tomuss_feed).
// Le jeton du flux est rangé dans la table « tomuss », lisible par son seul propriétaire.
// Les notes reçues sont gardées sur l'appareil : l'historique dépasse ainsi les 10 du flux.
MODULE_EXTRA.notes = {id: "notes", name: "Notes", desc: "Tes notes TOMUSS dès qu'elles sont saisies.",
  icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5h7.5L19 8v12.5H7z"/><path d="M14.5 3.5V8H19"/><path d="M10 13h6M10 16.5h4"/></svg>'};
const NOTES = {list: null, seen: 0, has: null, busy: false, err: "", at: 0};
// Même épreuve écrite « CC4_théo2 » dans le flux et « CC4 théo2 » sur la page TOMUSS, « INTRO_/3 » et « INTRO »
// nom de colonne comparable : sans « /20 », sans accents, ponctuation ni espaces (« CCI_Lutte », « CCI - lutte » et « cci lutte » sont la même note)
function notesNorm(c){ return String(c || "").replace(/\s*\/\s*\d+\s*$/, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, ""); }
// doublons restants : même UE, même note, et soit un nom de colonne qui prolonge l'autre (« cci » et « ccilutte »),
// soit une note importée à la main sans date (« CCI théorique ») qui double une note datée du flux (« CCI 1 THEORIE ») : on garde la datée
// mots significatifs d'un nom d'épreuve (« CCI 1 THEORIE » et « CCI théorique » partagent « theor »)
function notesStems(c){ return new Set(String(c || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/[^a-z]+/).filter(w => w.length >= 4).map(w => w.slice(0, 5))); }
function notesStemOverlap(a, b){ const A = notesStems(a); return [...notesStems(b)].some(w => A.has(w)); }
function notesDedup(list){
  const out = [];
  for (const n of [...list].sort((a, b) => (b.date || 0) - (a.date || 0))) {
    const c = notesNorm(n.col), v = String(n.val).replace(",", ".").replace(/\s+/g, "");
    if (out.some(o => o.sem === n.sem && (o.ue === n.ue || !/^UE-/.test(o.ue) || !/^UE-/.test(n.ue)) && String(o.val).replace(",", ".").replace(/\s+/g, "") === v
      && ((!n.date && o.date && notesStemOverlap(o.col, n.col)) || notesNorm(o.col) === c || (c && notesNorm(o.col).startsWith(c)) || (notesNorm(o.col) && c.startsWith(notesNorm(o.col)))))) continue;
    out.push(n);
  }
  return out;
}
function notesK(n){ return n.sem + "|" + n.ue + "|" + notesNorm(n.col); }
function notesKey(){ return "kinesis-notes-" + (typeof SB_USER !== "undefined" && SB_USER ? SB_USER.id : "local"); }
function notesLoad(){
  if (NOTES.list) return;
  try { const r = JSON.parse(localStorage.getItem(notesKey()) || "null"); NOTES.list = notesDedup(((r && r.list) || []).map(n => ({...n, k: notesK(n)}))); NOTES.seen = (r && r.seen) || 0; }
  catch(e) { NOTES.list = []; }
}
function notesSave(){ try { localStorage.setItem(notesKey(), JSON.stringify({list: NOTES.list.slice(0, 300), seen: NOTES.seen})); } catch(e) {} }
// Semestres à lire : l'automne en cours (sept. à janv.) et le printemps qui suit
function notesSems(){
  const d = new Date(), y = d.getMonth() >= 7 ? d.getFullYear() : d.getFullYear() - 1;
  return [`${y}/Automne`, `${y + 1}/Printemps`];
}
// « UE-SPT1363L : CC4_théo2 : 9.4/20 » + « Analyser Et Diagnostiquer...,<br>Valeur modifiée par <b>prof</b>,<br>... »
function notesParse(xml, sem){
  const d = new DOMParser().parseFromString(xml, "text/xml"), out = [];
  d.querySelectorAll("item").forEach(it => {
    const title = (it.querySelector("title") || {}).textContent || "", parts = title.split(" : ");
    const desc = ((it.querySelector("description") || {}).textContent || "").split(/<br\s*\/?>/i).map(s => s.replace(/<[^>]+>/g, "").replace(/,\s*$/, "").trim());
    const date = Date.parse((it.querySelector("pubDate") || {}).textContent || "") || 0;
    const ue = (parts[0] || "").trim(), col = (parts[1] || "").trim(), val = parts.slice(2).join(" : ").trim();
    if (!ue) return;
    const prof = (desc.find(s => /modifiée par/i.test(s)) || "").replace(/.*modifiée par\s*/i, "");
    const n = {ue, col: col.replace(/_+/g, " ").replace(/\s*\/\s*\d+\s*$/, "").trim(), val, nom: desc[0] || ue, prof, date, sem}; n.k = notesK(n); out.push(n);
  });
  return out;
}
async function notesFetch(force){
  notesLoad();
  if (NOTES.busy || typeof SB === "undefined" || !SB || !SB_USER) return;
  if (!force && Date.now() - NOTES.at < 10 * 60e3) return; // au plus toutes les 10 min sans demande
  NOTES.busy = true; NOTES.err = ""; notesRender();
  try {
    const t = await SB.from("tomuss").select("user_id, notes").eq("user_id", SB_USER.id).maybeSingle();
    NOTES.has = !!(t.data);
    const srv = (t.data && Array.isArray(t.data.notes) ? t.data.notes : []).map(n => ({...n, k: notesK(n)}));
    if (NOTES.has) {
      const got = [];
      for (const sem of notesSems()) {
        const r = await SB.rpc("tomuss_feed", {sem});
        if (r.error) throw new Error(r.error.message);
        if (r.data) got.push(...notesParse(r.data, sem));
      }
      // historique : base (toutes les notes déjà reçues, sur tous les appareils) + appareil + flux du jour
      const by = new Map(), put = n => { const o = by.get(n.k); if (!o || (n.date || 0) > (o.date || 0) || (n.date === o.date && o.val !== n.val)) by.set(n.k, {...o, ...n, nom: n.nom && n.nom !== n.ue ? n.nom : (o && o.nom) || n.nom, prof: n.prof || (o && o.prof) || ""}); };
      srv.forEach(put); NOTES.list.forEach(put); got.forEach(put);
      NOTES.list = notesDedup([...by.values()]);
      const strip = l => JSON.stringify(l.map(({k, ...n}) => n).sort((a, b) => notesK(a) < notesK(b) ? -1 : 1));
      if (strip(NOTES.list) !== strip(srv)) SB.from("tomuss").update({notes: NOTES.list.map(({k, ...n}) => n)}).eq("user_id", SB_USER.id).then(x => { if (x.error) console.warn("notes", x.error.message); });
      if (!NOTES.seen) NOTES.seen = NOTES.list.length ? NOTES.list[0].date : 1; // première fois : rien n'est « nouveau »
      notesSave(); NOTES.at = Date.now();
    }
  } catch(e) { NOTES.err = "TOMUSS ne répond pas pour l'instant"; console.warn("notes", e); }
  NOTES.busy = false; notesRender();
  if (view === "home") { const c = $("subjects").querySelector('[data-mod-open="notes"]'); if (c) c.outerHTML = notesCard(); bindNotesCard(); }
}
// Moyennes indicatives, sans coefficients : moyenne simple des notes sur 20 de chaque UE
// (les notes sur un autre total sont le détail d'une épreuve, ex. INTRO /3 + PARTIE 2 /9 + PARTIE 3 /8 = le dossier sur 20),
// puis moyenne simple des UE
// TOMUSS donne parfois la note seule, sans « /20 » (ex. la 2nde chance de natation : « 11.25 ») : sur 20 si elle ne dépasse pas 20
function notesVal(v){ const s = String(v).trim(), m = s.match(/^(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)$/); if (m) return {a: +m[1].replace(",", "."), b: +m[2].replace(",", ".")};
  const n = s.match(/^\d+(?:[.,]\d+)?$/) ? +s.replace(",", ".") : NaN; return n >= 0 && n <= 20 ? {a: n, b: 20} : null; }
// Seconde chance (« 2e chance », « seconde chance », « rattrapage ») : elle remplace la pire note de l'UE si elle est meilleure ;
// moins bonne, elle ne compte pas (elle ne peut qu'aider)
const NOTES_2C = /(2[\s_]*e|2[\s_]*nde|seconde|deuxi[eè]me)[\s_-]*chance|rattrap/i;
function notesReplaced(list){
  const isN = n => { const v = notesVal(n.val); return v && (v.b === 20 || !list.some(m => (notesVal(m.val) || {}).b === 20)); };
  const out = new Set(), pool = list.filter(n => isN(n) && !NOTES_2C.test(n.col)), r = n => { const v = notesVal(n.val); return v.a / v.b; };
  list.filter(n => isN(n) && NOTES_2C.test(n.col)).sort((a, b) => (a.date || 0) - (b.date || 0)).forEach(c => {
    const left = pool.filter(n => !out.has(n));
    if (!left.length) { out.add(c); return; } // rien à remplacer : elle ne compte pas
    const worst = left.reduce((w, n) => r(n) < r(w) ? n : w);
    out.add(r(c) > r(worst) ? worst : c); // meilleure : elle prend la place de la pire ; sinon c'est elle qu'on écarte
  });
  return out;
}
function notesAvg(list){
  const rep = notesReplaced(list), kept = list.filter(n => !rep.has(n));
  const g = kept.map(n => notesVal(n.val)).filter(Boolean), s20 = g.filter(x => x.b === 20);
  const use = s20.length ? s20 : g; if (!use.length) return null;
  return use.reduce((t, x) => t + x.a / x.b * 20, 0) / use.length;
}
function notesGroups(){
  const gr = new Map();
  NOTES.list.forEach(n => { if (!gr.has(n.ue)) gr.set(n.ue, []); gr.get(n.ue).push(n); });
  return [...gr.values()].map(l => ({ue: l[0].ue, nom: (l.find(n => n.nom && n.nom !== n.ue) || l[0]).nom, list: l, avg: notesAvg(l)}));
}
function notesMean(){ const a = notesGroups().map(g => g.avg).filter(v => v !== null); return a.length ? a.reduce((s, v) => s + v, 0) / a.length : null; }
function notesR(v){ return (Math.round(v * 100) / 100).toFixed(2).replace(".", ",").replace(/,?0+$/, "").replace(/,$/, ""); }
// Calcul de l'année de L1 STAPS (parcours classique), d'après le fichier « Aide suivi résultats L1 » de l'UFR :
// note d'UE x ECTS ; MCCC : on passe si la moyenne de l'année est d'au moins 10 ET si aucun des blocs 6.1, 6.2 et 4 n'est à 8 ou moins (8 pile ne suffit pas).
// Une UE ou un bloc se valide à 10 ; 8 n'est qu'un seuil.
// Le bloc 1&3 est affiché sans compter dans le passage, comme dans le fichier. Codes TOMUSS des UE du semestre d'automne.
const L1_BLOCS = [
  {id: "6.1", label: "Bloc 6.1 · sciences", seuil: true, ues: [
    {n: "Anatomie A", e: 3, c: ["UE-SPT1335L"]}, {n: "Anatomie B", e: 3}, {n: "Physiologie A", e: 3, c: ["UE-SPT1336L"]}, {n: "Physiologie B", e: 3}, {n: "Psychologie", e: 6}]},
  {id: "6.2", label: "Bloc 6.2 · pratiques", seuil: true, ues: [
    {n: "Spé natation A", e: 6, c: ["UE-SPT1363L"]}, {n: "Spé B", e: 3}, {n: "Appro 1 · cirque", e: 6, c: ["UE-SPT1456L"]}, {n: "Appro 2 · lutte", e: 6, c: ["UE-SPT1517L"]}, {n: "Appro 3", e: 6}]},
  {id: "4", label: "Bloc 4 · histoire et projet", seuil: true, ues: [
    {n: "Histoire", e: 6, c: ["UE-SPT1210L"]}, {n: "C3P", e: 3, c: ["UE-SPT1544L"]}]},
  {id: "1&3", label: "Bloc 1&3 · outils", seuil: false, ues: [
    {n: "Informatique", e: 2}, {n: "Expression et communication", e: 2}, {n: "Anglais", e: 2, c: ["UE-SPT1340L"]}]}
];
function notesYear(){
  const avg = {}; notesGroups().forEach(g => { if (g.avg !== null) avg[g.ue] = g.avg; });
  let ys = 0, ye = 0;
  const blocs = L1_BLOCS.map(b => {
    let s = 0, e = 0, tot = 0;
    const ues = b.ues.map(u => { tot += u.e; const v = (u.c || []).map(c => avg[c]).find(v => v !== undefined); if (v !== undefined) { s += v * u.e; e += u.e; } return {...u, v}; });
    ys += s; ye += e;
    return {...b, ues, avg: e ? s / e : null, done: e, tot};
  });
  const tot = blocs.reduce((t, b) => t + b.tot, 0), avgY = ye ? ys / ye : null;
  const bad = blocs.filter(b => b.seuil && b.avg !== null && b.avg <= 8);
  return {blocs, avg: avgY, done: ye, tot, ok: avgY !== null && avgY >= 10 && !bad.length, bad};
}
// Statistiques de la promo lues sur la page TOMUSS (rang, moyenne, médiane), importées à la main : le flux RSS ne les donne pas
function notesStatHtml(n){
  const t = n.st; if (!t) return "";
  const f = x => String(Math.round(x * 100) / 100).replace(".", ","), b = (notesVal(n.val) || {}).b || 20, sur = b === 20 ? "" : "/" + b;
  const bits = [];
  if (t.m !== null && t.m !== undefined) bits.push(`moy. ${f(t.m)}${sur}`);
  if (t.med !== null && t.med !== undefined) bits.push(`méd. ${f(t.med)}${sur}`);
  if (t.r) bits.push(`${t.r[0]}${t.r[0] === 1 ? "er" : "e"} sur ${t.r[1]}` + (t.rg && t.rg[1] !== t.r[1] ? ` (${t.rg[0]}${t.rg[0] === 1 ? "er" : "e"} sur ${t.rg[1]} du groupe)` : ""));
  return bits.length ? `<span class="small muted notes-st">${bits.join(" · ")}</span>` : "";
}
function notesCol(v, seuil){ return v === null ? "" : v >= 10 ? "ok" : seuil && v <= 8 ? "ko" : "mid"; }
function notesYearHtml(){
  const Y = notesYear(); if (Y.avg === null) return "";
  const msg = Y.bad.length ? `${Y.bad.map(b => "le " + b.label.split(" ·")[0].toLowerCase()).join(" et ")} à 8 ou moins : en l'état, c'est le redoublement, quelle que soit la moyenne.`
    : Y.avg < 10 ? "Sous 10 : à remonter."
    : "Pour l'instant, tu passes.";
  return `<div class="notes-mean"><div><b>${notesR(Y.avg)}</b><span>/20</span></div><p class="small">Moyenne de l'année (${Y.done} ECTS notés sur ${Y.tot}). ${msg}<br><span class="muted" title="Moyenne simple des notes de chaque UE (TOMUSS ne donne pas les coefficients) ; une 2e chance remplace la pire note si elle est meilleure.">Estimation, non officielle.</span></p></div>
    <details class="notes-year"><summary class="small">Détail par bloc (passage : année ≥ 10 et blocs 6.1, 6.2, 4 au-dessus de 8 ; une UE se valide à 10)</summary>
    ${Y.blocs.map(b => `<div class="notes-bloc"><div class="notes-bloc-h"><b>${esc(b.label)}</b><span class="small muted">${b.done}/${b.tot} ECTS</span><span class="notes-pill ${notesCol(b.avg, b.seuil)}">${b.avg === null ? "-" : notesR(b.avg)}</span></div>
      ${b.ues.map(u => `<div class="notes-ects"><span>${esc(u.n)}</span><span class="small muted">${u.e} ECTS</span><span class="${notesCol(u.v === undefined ? null : u.v, false)}">${u.v === undefined ? `<span class="muted small">${u.c ? "à venir" : "printemps"}</span>` : notesR(u.v)}</span></div>`).join("")}</div>`).join("")}
    </details>${notesProjHtml(Y)}`;
}
// Projection de fin d'année : les ECTS déjà notés gardent leur note, les autres prennent une note hypothétique.
// L'écart à la médiane vient des statistiques TOMUSS de chaque note (n.st.med).
function notesProj(Y){
  const rest = Y.tot - Y.done, sum = Y.avg * Y.done, at = x => (sum + rest * x) / Y.tot;
  const gaps = NOTES.list.filter(n => n.st && n.st.med !== null && n.st.med !== undefined).map(n => { const v = notesVal(n.val); return v ? (v.a - n.st.med) / v.b * 20 : null; }).filter(g => g !== null);
  const gap = gaps.length ? gaps.reduce((t, g) => t + g, 0) / gaps.length : null;
  return {rest, at, gap, n: gaps.length, need: rest ? (10 * Y.tot - sum) / rest : null};
}
function notesProjHtml(Y){
  const P = notesProj(Y); if (!P.rest) return "";
  const sc = [10, 12, 14].map(x => `<div class="notes-ects"><span>${x} de moyenne sur le reste</span><span></span><span class="${notesCol(P.at(x), false)}">${notesR(P.at(x))}</span></div>`).join("");
  const gap = P.gap === null ? "" : `<p class="small">Sur tes ${P.n} notes avec statistiques, tu es en moyenne ${P.gap >= 0 ? "+" : ""}${notesR(P.gap)} point${Math.abs(P.gap) >= 2 ? "s" : ""} par rapport à la médiane de la promo.</p>`;
  const need = P.need <= 0 ? "Même avec 0 partout ailleurs, l'année resterait à 10." : `Pour finir à 10, il te faut au moins ${notesR(P.need)} de moyenne sur les ${P.rest} ECTS restants.`;
  return `<details class="notes-year"><summary class="small">Estimation de fin d'année (${P.rest} ECTS sans note)</summary>
    <p class="small">${need} Les blocs 6.1, 6.2 et 4 doivent aussi rester strictement au-dessus de 8.</p>${sc}${gap}
    <p class="small muted">Hypothèses, pas une prévision : les UE sans note n'ont pas encore de statistiques de promo.</p></details>`;
}
function notesNew(){ notesLoad(); return NOTES.list.filter(n => n.date > NOTES.seen); }
function notesFmt(v){ const x = notesVal(v); return x ? notesR(x.a) + "/" + x.b : String(v).replace(/(\d)\.(\d)/g, "$1,$2"); }
function notesWhen(t){ if (!t) return ""; const d = new Date(t); return d.toLocaleDateString("fr-FR", {day: "numeric", month: "short"}); }
// Bloc « Notes » sur le tableau de bord
function notesCard(){
  notesLoad();
  const nv = notesNew(), last = NOTES.list[0];
  const foot = NOTES.has === false ? `<span>à connecter</span><span></span>`
    : last ? `<span>${notesYear().avg !== null ? "moyenne " + notesR(notesYear().avg) : esc(notesFmt(last.val))}</span><span>${nv.length ? nv.length + " nouvelle" + (nv.length > 1 ? "s" : "") : NOTES.list.length + " notes"}</span>`
    : `<span>${NOTES.busy ? "..." : "aucune note"}</span><span></span>`;
  return `<button class="subj${nv.length ? " notes-new" : ""}" data-mod-open="notes" style="--c:var(--notes);--cs:var(--notes-soft)">
    <div class="ico">${MODULE_EXTRA.notes.icon}</div><h3>Notes</h3><div class="foot">${foot}</div></button>`;
}
function bindNotesCard(){ const c = $("subjects").querySelector('[data-mod-open="notes"]'); if (c) c.onclick = () => go("notes"); }
// Page des notes
function notesRender(){
  const box = $("notesBody"); if (!box || view !== "notes") return;
  notesLoad();
  if (typeof SB_USER === "undefined" || !SB_USER) { box.innerHTML = `<p class="muted">Connecte-toi à ton profil pour voir tes notes.</p>`; return; }
  const link = `<div class="notes-link"><p class="small muted">Colle le lien RSS de TOMUSS (bouton RSS de ta page TOMUSS, il finit par <code>/rss/…</code>). Il donne accès à tes notes sans mot de passe : ne le partage pas.</p>
    <div class="notes-row"><input id="notesUrl" type="url" placeholder="https://tomuss.univ-lyon1.fr/S/…/rss/…" autocomplete="off"><button class="btn small primary" id="notesSave">Connecter</button></div><p class="small" id="notesMsg"></p></div>`;
  if (NOTES.has === false) { box.innerHTML = link; bindNotesLink(); return; }
  const nv = new Set(notesNew().map(n => n.k));
  const groups = notesGroups().sort((a, b) => Math.max(...b.list.map(n => n.date || 0)) - Math.max(...a.list.map(n => n.date || 0)));
  const head = `<div class="notes-head"><span class="small muted">${NOTES.busy ? "Mise à jour…" : NOTES.err ? esc(NOTES.err) : NOTES.at ? "À jour" : ""}</span>
    <button class="mail-ico${NOTES.busy ? " spin" : ""}" id="notesRefresh" title="Actualiser" aria-label="Actualiser"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg></button></div>`;
  const body = !NOTES.list.length ? `<p class="muted">${NOTES.busy ? "Chargement…" : "Aucune note publiée pour l'instant."}</p>`
    : notesYearHtml()
      + groups.map(g => `<div class="notes-ue"><div class="notes-ue-h"><b>${esc(g.nom)}</b><span class="small muted">${esc(g.ue.replace(/^UE-/, ""))}</span>${g.avg !== null ? `<span class="notes-avg ${notesCol(g.avg, false)}">${notesR(g.avg)}</span>` : ""}</div>
      ${(rep => g.list.slice().sort((a, b) => a.col.localeCompare(b.col, "fr", {numeric: true})).map(n => { const v = notesVal(n.val), det = v && v.b !== 20 && g.list.some(m => (notesVal(m.val) || {}).b === 20);
        return `<div class="notes-it${nv.has(n.k) ? " new" : ""}${det || rep.has(n) ? " det" : ""}"><span class="notes-col">${esc(n.col.replace(/_+/g, " ").replace(/\s*\/\s*\d+\s*$/, "").trim())}${det ? ` <span class="small muted">détail</span>` : ""}${rep.has(n) ? ` <span class="small muted">${NOTES_2C.test(n.col) ? "moins bonne, ne compte pas" : "remplacée par la 2e chance"}</span>` : ""}</span><b class="notes-val">${esc(notesFmt(n.val))}</b>${n.date || n.prof ? `<span class="small muted">${[notesWhen(n.date), esc(n.prof || "")].filter(Boolean).join(" · ")}</span>` : ""}${notesStatHtml(n)}</div>`; }).join(""))(notesReplaced(g.list))}</div>`).join("");
  box.innerHTML = head + body + `<details class="notes-set"><summary class="small muted">Changer le lien TOMUSS</summary>${link}</details>`;
  $("notesRefresh").onclick = () => notesFetch(true);
  bindNotesLink();
  // tout ce qui est affiché est maintenant « vu » (le surlignage reste jusqu'à la prochaine visite)
  if (NOTES.list.length && NOTES.list[0].date > NOTES.seen) { NOTES.seen = NOTES.list[0].date; notesSave(); }
}
function bindNotesLink(){
  const b = $("notesSave"); if (!b) return;
  b.onclick = async () => {
    const m = ($("notesUrl").value || "").match(/\/rss\/([0-9a-f]{8,64})/i), msg = $("notesMsg");
    if (!m) { msg.textContent = "Ce n'est pas un lien RSS de TOMUSS (il doit finir par /rss/ suivi de lettres et chiffres)."; return; }
    b.disabled = true; msg.textContent = "Connexion…";
    const r = await SB.from("tomuss").upsert({user_id: SB_USER.id, token: m[1].toLowerCase(), updated_at: new Date().toISOString()});
    b.disabled = false;
    if (r.error) { msg.textContent = "Impossible d'enregistrer le lien : " + r.error.message; return; }
    NOTES.has = true; NOTES.list = []; NOTES.seen = 0; notesSave(); notesFetch(true);
  };
}
function notesOnView(){ notesRender(); notesFetch(false); }
