// ================= Emploi du temps (edt.univ-lyon1.fr) =================
// L'export agenda (iCal) de la fac est lu par la base (rpc edt_feed) : 15 jours de cours, gardés sur l'appareil.
MODULE_EXTRA.edt = {id: "edt", name: "Cours", desc: "Ton emploi du temps de la fac.",
  icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>'};
const EDT = {list: null, at: 0, busy: false, err: "", has: null, off: null};
function edtKey(){ return "kinesis-edt-" + (typeof SB_USER !== "undefined" && SB_USER ? SB_USER.id : "local"); }
function edtLoad(){
  if (EDT.list) return;
  try { const r = JSON.parse(localStorage.getItem(edtKey()) || "null"); EDT.list = (r && r.list) || []; EDT.at = (r && r.at) || 0; EDT.off = new Set((r && r.off) || []); } catch(e) { EDT.list = []; EDT.off = new Set(); }
}
function edtSave(){ try { localStorage.setItem(edtKey(), JSON.stringify({list: EDT.list, at: EDT.at, off: [...EDT.off]})); } catch(e) {} }
// identifiant d'un cours : UID de l'agenda, sinon début + intitulé
function edtId(e){ return e.u || (e.s + "|" + e.t); }
// retirer / remettre un cours (annulé…) ; gardé dans la base pour tous les appareils
function edtToggle(id, off){
  off ? EDT.off.add(id) : EDT.off.delete(id); edtSave();
  if (typeof SB !== "undefined" && SB && SB_USER) SB.from("tomuss").update({edt_off: [...EDT.off].slice(-300)}).eq("user_id", SB_USER.id).then(x => { if (x.error) console.warn("edt", x.error.message); });
  edtRender();
}
function edtParse(ics){
  const lines = ics.replace(/\r\n[ \t]/g, "").replace(/\n[ \t]/g, "").split(/\r?\n/), out = []; let ev = null;
  const dt = v => { const m = v.match(/(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)(Z?)/); if (!m) return 0;
    return m[7] ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) : new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]).getTime(); };
  const un = v => v.replace(/\\n/g, "\n").replace(/\\,/g, ",").replace(/\\;/g, ";").trim();
  for (const l of lines) {
    if (l === "BEGIN:VEVENT") ev = {};
    else if (l === "END:VEVENT") { if (ev && ev.s) out.push(ev); ev = null; }
    else if (ev) {
      const i = l.indexOf(":"); if (i < 0) continue;
      const k = l.slice(0, i).split(";")[0], v = l.slice(i + 1);
      if (k === "DTSTART") ev.s = dt(v); else if (k === "DTEND") ev.e = dt(v);
      else if (k === "UID") ev.u = v.trim();
      else if (k === "SUMMARY") ev.t = un(v); else if (k === "LOCATION") ev.l = un(v);
      else if (k === "DESCRIPTION") { const d = un(v).split("\n").map(x => x.trim()).filter(x => x && !/^\d{6,}$/.test(x) && !/^\(Export/.test(x)); ev.p = d.filter(x => /^[A-ZÉÈ' -]{3,}$/.test(x)).join(", "); }
    }
  }
  return out.sort((a, b) => a.s - b.s);
}
async function edtFetch(force){
  edtLoad();
  if (EDT.busy || typeof SB === "undefined" || !SB || !SB_USER) return;
  if (!force && Date.now() - EDT.at < 30 * 60e3) return;
  EDT.busy = true; EDT.err = ""; edtRender();
  try {
    const o = await SB.from("tomuss").select("edt_off").eq("user_id", SB_USER.id).maybeSingle();
    if (o.data && Array.isArray(o.data.edt_off)) { o.data.edt_off.forEach(id => EDT.off.add(id)); }
    const r = await SB.rpc("edt_feed");
    if (r.error) throw new Error(r.error.message);
    EDT.has = r.data !== null;
    if (r.data) { EDT.list = edtParse(r.data); EDT.at = Date.now();
      const ids = new Set(EDT.list.map(edtId)); EDT.off = new Set([...EDT.off].filter(id => ids.has(id) || !/^ADE/.test(id))); edtSave(); }
  } catch(e) { EDT.err = "L'emploi du temps ne répond pas pour l'instant"; console.warn("edt", e); }
  EDT.busy = false; edtRender();
  if (view === "home") { const c = $("subjects").querySelector('[data-mod-open="edt"]'); if (c) { c.outerHTML = edtCard(); bindEdtCard(); } }
}
const edtH = t => { const d = new Date(t); return d.getHours() + " h" + (d.getMinutes() ? String(d.getMinutes()).padStart(2, "0") : ""); };
function edtDay(t){
  const d = new Date(t), today = new Date(); today.setHours(0, 0, 0, 0);
  const n = Math.round((new Date(d).setHours(0, 0, 0, 0) - today) / 864e5);
  return n === 0 ? "Aujourd'hui" : n === 1 ? "Demain" : d.toLocaleDateString("fr-FR", {weekday: "long", day: "numeric", month: "short"}).replace(/^./, c => c.toUpperCase());
}
// Nom court : « Appro Lutte - Pratique B3 » reste tel quel, la salle sans le lien de carte
function edtRoom(l){ return String(l || "").split(/\s*https?:/)[0].replace(/\s*\\?,\s*$/, "").trim(); }
function edtTodayWork(){
  try { const d = new Date(); d.setHours(0, 0, 0, 0); const b = edtProgram([d], EDT.list.filter(e => !edtHidden(e))).get(d.toDateString()) || [];
    const m = b.reduce((t, x) => t + (x.e - x.s) / 6e4, 0); return m >= 20 ? edtDur(m) : ""; } catch(e) { return ""; }
}
function edtCard(){
  edtLoad();
  const L = EDT.list.filter(e => !edtHidden(e)), now = Date.now(), cur = L.find(e => e.s <= now && e.e > now), next = L.find(e => e.s > now);
  const ev = cur || next;
  const foot = EDT.has === false ? `<span>à connecter</span><span></span>`
    : !cur && (!next || new Date(next.s).toDateString() !== new Date(now).toDateString()) && edtTodayWork() ? `<span>${edtTodayWork()} prévues</span><span></span>`
    : ev ? `<span>${cur ? "en cours" : edtDay(ev.s).toLowerCase() + " " + edtH(ev.s)} · ${esc(ev.t)}</span><span></span>`
    : `<span>${EDT.busy ? "..." : "aucun cours à venir"}</span><span></span>`;
  return `<button class="subj" data-mod-open="edt" style="--c:var(--edt);--cs:var(--edt-soft)">
    <div class="ico">${MODULE_EXTRA.edt.icon}</div><h3>Cours</h3><div class="foot">${foot}</div></button>`;
}
function bindEdtCard(){ const c = $("subjects").querySelector('[data-mod-open="edt"]'); if (c) c.onclick = () => go("edt"); }
// Un cours est masqué si son UID ou son ancien identifiant (début + intitulé) a été retiré
function edtHidden(e){ return EDT.off.has(edtId(e)) || EDT.off.has(e.s + "|" + e.t); }
// Couleur d'un cours selon la matière
function edtColor(t){
  const m = [[/anat/i, "var(--anat)"], [/physio/i, "var(--physio)"], [/natation/i, "var(--natation)"], [/lutte/i, "var(--lutte)"],
    [/cirque/i, "#e8590c"], [/histoire/i, "#868e96"], [/c3p|ppp|cmp|parcours/i, "#5c7cfa"], [/anglais/i, "#c2255c"]].find(x => x[0].test(t));
  return m ? m[1] : "var(--edt)";
}
const EDT_UI = {week: 0, day: null, sel: null, mode: null};
// Contrôles (toutes les matières) et dossiers à rendre, pour les placer dans l'emploi du temps
const EDT_SUBJ = {anat: /anat/i, physio: /physio/i, natation: /natation/i, lutte: /lutte/i};
// Rendez-vous obligatoires hors emploi du temps de la fac (comptent comme des cours dans le programme)
const EDT_EXTRA = [{s: "2026-12-09T15:45", e: "2026-12-09T17:15", t: "Table ronde C3P (obligatoire, -2 pts si absent)", l: "Amphi Thémis 11"}];
function edtExtra(){ return EDT_EXTRA.map(x => ({s: new Date(x.s + ":00").getTime(), e: new Date(x.e + ":00").getTime(), t: x.t, l: x.l, u: "extra|" + x.s}))
  .filter(x => !EDT.list.some(e => e.s < x.e && x.s < e.e && /table/i.test(e.t))); }
function edtExams(){
  const at = (date, txt) => { const d = new Date(date + "T00:00:00"), m = String(txt || "").match(/(\d{1,2})\s*h\s*(\d{2})?/);
    return {day: d, s: m ? new Date(date + "T" + m[1].padStart(2, "0") + ":" + (m[2] || "00") + ":00").getTime() : null}; };
  const out = [];
  Object.values(SUBJECTS).forEach(x => (x.TARGETS || []).forEach(t => { // contrôles retirés à la main ou matière désactivée : pas affichés
    if (!t.date || (typeof tOff === "function" && tOff(x, t)) || (typeof modOn === "function" && !modOn(x.id))) return;
    out.push({...at(t.date, t.where), t: `${t.label} ${x.name.toLowerCase()}`, sub: x.id, week: !!t.week, where: (t.where || "").replace(/^[^,]*\d\s*h[^,]*,?\s*/, ""), kind: "exam"}); }));
  (typeof RENDUS !== "undefined" ? RENDUS : []).filter(r => !r.rendu).forEach(r => out.push({...at(r.date), t: r.label, h: r.h, kind: "rendu"}));
  return out;
}
// Cours qui se chevauchent (ou contrôle posé sur un cours) : côte à côte plutôt que l'un sur l'autre
function edtLanes(list){
  const L = list.map(e => ({...e})).sort((a, b) => a.s - b.s); let grp = [], end = 0;
  const close = () => { const lanes = []; grp.forEach(e => { let i = lanes.findIndex(t => t <= e.s); if (i < 0) { i = lanes.length; lanes.push(0); } lanes[i] = e.e; e.li = i; }); grp.forEach(e => e.ln = lanes.length); grp = []; };
  L.forEach(e => { if (grp.length && e.s >= end) close(); grp.push(e); end = Math.max(grp.length > 1 ? end : 0, e.e); });
  close(); return L;
}
function edtMonday(t){ const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; }

// ===== Programme : où caser les révisions et les dossiers dans les trous de l'emploi du temps =====
// Révisions : l'objectif du jour de chaque contrôle (Objectif du jour), converti en minutes, jusqu'au contrôle.
// Dossiers : l'effort estimé (RENDUS.effort, en heures) réparti sur les jours qui restent avant la date limite.
// Rythme de Thomas : entraînement du lundi au vendredi de 18 h à minuit par défaut (modifiable, voir edtTrain), pas de réveil avant 10 h (sauf cours plus tôt),
// coucher à 3 h au plus tard, et quand c'est possible 9 h 30 de sommeil : la soirée s'arrête 9 h 30 + 1 h de préparation
// avant le premier cours du lendemain, et après une soirée tardive, la journée suivante commence 9 h 30 après le coucher.
// Créneaux : en semaine 10 h-12 h, 13 h 30-19 h, 20 h 30 jusqu'à l'heure du coucher ; le week-end 10 h-12 h 30, 14 h-19 h,
// 20 h 30 jusqu'à l'heure du coucher ; moins l'entraînement du jour (avec 15 min de marge), comme un cours. Hors cours, avec 15 min de marge.
// Blocs de 90 min au plus, 15 min de pause entre deux, le plus urgent d'abord.
function edtTasks(){
  const T = [], now = Date.now();
  (typeof planData === "function" ? planData() : []).forEach((p, i) => {
    const sec = typeof planSec === "function" ? planSec(p.x.id, p.bestFmt) : 20, m = String(p.t.where || "").match(/(\d{1,2})\s*h\s*(\d{2})?/);
    // contrôle « dans la semaine du » sans jour précis : passé en TD, donc le jeudi pour Thomas (TD d'anatomie et de physio)
    const end = new Date(p.t.date + "T" + (m ? m[1].padStart(2, "0") + ":" + (m[2] || "00") : "08:00") + ":00").getTime() + (p.t.week ? 3 * 864e5 : 0);
    const q = m => Math.min(180, Math.max(0, Math.round(m / 15) * 15)); // au quart d'heure, 3 h max par jour et par matière
    const raw = (p.next || p.goal) * sec / 60, perDay = q(raw), today = p.skip ? 0 : q((p.goal - p.doneToday) * sec / 60);
    if (perDay < 10) return;
    // plusieurs contrôles de la même matière (CCI 2 puis 2e chance) : une seule tâche, qui suit le contrôle le plus proche,
    // puis le suivant une fois le premier passé (les jours entre les deux préparent le second)
    const seg = {p, end, raw, why: `${p.t.label} ${p.x.name.toLowerCase()}`, min: d => d === 0 ? today : perDay};
    const o = T.find(x => x.kind === "rev" && x.sub === p.x.id);
    if (o) { o.segs.push(seg); o.segs.sort((a, b) => a.end - b.end); Object.assign(o, o.segs[0]); return; }
    T.push({kind: "rev", t: "Réviser " + p.x.name.toLowerCase(), sub: p.x.id, segs: [seg], ...seg});
  });
  (typeof RENDUS !== "undefined" ? RENDUS : []).forEach(r => {
    const end = new Date(r.date + "T" + (String(r.h || "").match(/\d+/) || ["20"])[0].padStart(2, "0") + ":00:00").getTime();
    if (end <= now || !r.effort) return;
    // ce qui reste du dossier (effort x part non faite), réparti jusqu'à la date limite ; dossier fini : plus de bloc
    const left = typeof renduLeft === "function" ? renduLeft(r) : r.effort; if (left <= 0.1) return;
    const days = Math.max(1, Math.ceil((end - now) / 864e5)), per = Math.max(30, Math.min(180, Math.round(left * 60 / days / 15) * 15));
    T.push({kind: "dos", t: r.label, sub: r.sub, end, min: () => per, why: `à rendre ${edtDay(end).toLowerCase()} avant ${r.h}`});
  });
  return T.sort((a, b) => a.end - b.end);
}
// Blocs du programme retirés par Thomas (gardés avec les cours retirés, dans EDT.off) :
//  « skip|jour|tâche » : pas besoin de cette révision ce jour-là, le reste de la journée se décale pour combler ;
//  « away|début|fin|tâche » : pas disponible à cette heure, le bloc disparaît et rien d'autre ne bouge.
function edtProgOff(){
  edtLoad(); const skip = new Set(), away = [], pins = []; // « pin|début|fin|tâche » : bloc déplacé à la main
  [...EDT.off].forEach(id => { const a = id.split("|");
    if (a[0] === "skip") skip.add(a[1] + "|" + a.slice(2).join("|"));
    else if (a[0] === "away") away.push({s: +a[1], e: +a[2], t: a.slice(3).join("|"), id});
    else if (a[0] === "pin") pins.push({s: +a[1], e: +a[2], t: a.slice(3).join("|"), id}); });
  return {skip, away, pins};
}
// Réveil d'après la dernière activité sur le site : le dernier clic (ou touche) avant une pause d'au moins 4 h
// est pris comme l'heure du coucher, et la journée commence 11 h plus tard.
// Gardé sur l'appareil et dans la base (« last|heure » : dernière activité, « bed|heure » : coucher), pour tous les appareils.
// Une pause ne compte comme une nuit que si elle commence le soir ou la nuit (22 h - 10 h) et qu'on revient entre 5 h et 17 h :
// 4 h d'absence l'après-midi puis un retour à 2 h du matin, ce n'est pas une nuit de sommeil.
const EDT_GAP = 4 * 36e5, EDT_SLEEP = 11 * 36e5;
const edtBedOk = t => { const h = new Date(t).getHours(); return h >= 22 || h < 10; };
const edtUpOk = t => { const h = new Date(t).getHours(); return h >= 5 && h < 17; };
function edtSeenKey(){ return "kinesis-seen-" + (typeof SB_USER !== "undefined" && SB_USER ? SB_USER.id : "local"); }
function edtSeenGet(){
  let L = {}; try { L = JSON.parse(localStorage.getItem(edtSeenKey())) || {}; } catch(e) {}
  edtLoad(); const mx = p => Math.max(0, ...[...EDT.off].filter(x => x.startsWith(p)).map(x => +x.slice(p.length) || 0));
  return {last: Math.max(L.last || 0, mx("last|")), bed: Math.max(L.bed || 0, mx("bed|")), sync: L.sync || 0};
}
function edtSeen(){
  const now = Date.now(), o = edtSeenGet();
  if (o.last && now - o.last < 60e3) return; // au plus une fois par minute
  const bedNew = o.last && now - o.last >= EDT_GAP && o.last > o.bed && edtBedOk(o.last) && edtUpOk(now);
  if (bedNew) o.bed = o.last;
  o.last = now;
  const sync = bedNew || now - o.sync >= 10 * 60e3; if (sync) o.sync = now;
  try { localStorage.setItem(edtSeenKey(), JSON.stringify(o)); } catch(e) {}
  if (!sync) return;
  [...EDT.off].filter(x => x.startsWith("last|") || x.startsWith("bed|") || x.startsWith("start|")).forEach(x => EDT.off.delete(x));
  EDT.off.add("last|" + o.last); if (o.bed) EDT.off.add("bed|" + o.bed); edtSave();
  if (typeof SB !== "undefined" && SB && typeof SB_USER !== "undefined" && SB_USER) SB.from("tomuss").update({edt_off: [...EDT.off].slice(-300)}).eq("user_id", SB_USER.id).then(x => { if (x.error) console.warn("edt", x.error.message); });
  if (bedNew && view === "edt") edtRender();
}
["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => { try { edtSeen(); } catch(e) {} }, {capture: true, passive: true}));
// Heure de réveil d'aujourd'hui : coucher de la nuit dernière + 11 h (rien si pas de coucher connu depuis moins de 20 h)
function edtWake(){
  const o = edtSeenGet(), now = Date.now();
  // encore debout après minuit : la journée qui commence démarre 11 h après le dernier clic, recalculé à chaque clic
  if (new Date(now).getHours() < 5 && o.last && now - o.last < 36e5) return o.last + EDT_SLEEP;
  return o.bed && now - o.bed < 20 * 36e5 && edtBedOk(o.bed) ? o.bed + EDT_SLEEP : null;
}
function edtWakeHtml(){
  const w = edtWake(), o = edtSeenGet(); if (!w || w <= Date.now()) return "";
  const h = t => { const d = new Date(t); return d.getHours() + " h " + String(d.getMinutes()).padStart(2, "0"); };
  return `<p class="small muted edt-wake">Dernière activité sur le site vers ${h(w - EDT_SLEEP)} : 11 h de sommeil, le programme commence à ${h(w)}.</p>`;
}
// Entraînements : par défaut du lundi au vendredi, 18 h - minuit. Modifiables dans l'emploi du temps (clic sur le bloc) :
// « trainw|jour|début|fin » (chaque semaine ce jour-là, 0 = dimanche) ou « traind|AAAA-MM-JJ|début|fin » (ce jour-là seulement),
// en minutes depuis minuit (fin jusqu'à 1 620, soit 3 h du matin) ; début = fin : pas d'entraînement.
const edtYmd = d => { const x = new Date(d); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
function edtTrainRule(d){
  edtLoad(); const k = edtYmd(d); let w = null, o = null;
  [...EDT.off].forEach(id => { const a = id.split("|");
    if (a[0] === "traind" && a[1] === k) o = [+a[2], +a[3], "d"];
    if (a[0] === "trainw" && +a[1] === new Date(d).getDay()) w = [+a[2], +a[3], "w"]; });
  return o || w || (new Date(d).getDay() >= 1 && new Date(d).getDay() <= 5 ? [1080, 1440, "def"] : [0, 0, "def"]);
}
function edtTrain(d){ const r = edtTrainRule(d), z = new Date(d).setHours(0, 0, 0, 0); return r[1] > r[0] ? {s: z + r[0] * 6e4, e: z + r[1] * 6e4, day: d, train: true} : null; }
function edtTrainSet(d, a, b, every){
  edtLoad(); const k = edtYmd(d), wd = new Date(d).getDay();
  [...EDT.off].filter(id => every ? id.startsWith("trainw|" + wd + "|") || (id.startsWith("traind|") && new Date(id.split("|")[1] + "T12:00:00").getDay() === wd) : id.startsWith("traind|" + k + "|")).forEach(id => EDT.off.delete(id));
  edtToggle(every ? `trainw|${wd}|${a}|${b}` : `traind|${k}|${a}|${b}`, true);
}
function edtProgram(days, busy){
  const now = Date.now(), T = edtTasks(), out = new Map(), t0 = new Date(now); t0.setHours(0, 0, 0, 0);
  const OFF = edtProgOff();
  const at = (d, h, mi) => { const x = new Date(d); x.setHours(h, mi, 0, 0); return x.getTime(); };
  let lastBed = null; // heure du coucher la veille (fin du dernier bloc du soir), pour garder 9 h 30 de sommeil
  days.forEach(d => {
    const wk = d.getDay() === 0 || d.getDay() === 6, di = Math.round((new Date(d).setHours(0, 0, 0, 0) - t0) / 864e5);
    const sameD = (t, x) => new Date(t).toDateString() === x.toDateString();
    const first = busy.filter(e => sameD(e.s, d)).reduce((m, e) => Math.min(m, e.s), Infinity);
    const nd = new Date(d); nd.setDate(nd.getDate() + 1);
    const firstNext = busy.filter(e => sameD(e.s, nd)).reduce((m, e) => Math.min(m, e.s), Infinity);
    const tr = edtTrain(d);
    const SLEEP = 9.5 * 36e5;
    const bed = Math.min(at(d, 27, 0), firstNext - SLEEP - 36e5);   // 3 h au plus tard, et 9 h 30 de sommeil + 1 h avant le premier cours
    const up = Math.min(Math.max(at(d, 10, 0), lastBed ? lastBed + SLEEP : 0), first - 15 * 6e4); // pas avant 10 h ni avant 9 h 30 de sommeil, sauf cours plus tôt
    // créneaux de la journée (repas compris), puis on enlève l'entraînement comme un cours
    let free = (wk ? [[up, at(d, 12, 30)], [at(d, 14, 0), at(d, 19, 0)], [at(d, 20, 30), bed]]
                   : [[up, at(d, 12, 0)], [at(d, 13, 30), at(d, 19, 0)], [at(d, 20, 30), bed]]);
    const wake = di === 0 ? edtWake() : null;
    const start = di === 0 ? Math.max(Math.ceil(now / 9e5) * 9e5, wake ? Math.ceil(wake / 9e5) * 9e5 : 0) : 0; // aujourd'hui : pas avant maintenant ni avant le réveil (coucher + 11 h)
    // réveil dans un trou (pendant la pause de midi par exemple) : on commence vraiment à cette heure-là
    const st0 = wake && wake > now ? Math.ceil(wake / 9e5) * 9e5 : null;
    if (st0) { const w = free.find(([a, b]) => a > st0); if (w && !free.some(([a, b]) => a <= st0 && st0 < b)) w[0] = st0; }
    free = free.map(([a, b]) => [Math.max(a, start), b]).filter(([a, b]) => b - a >= 30 * 6e4);
    const awayD = OFF.away.filter(x => x.s >= at(d, 5, 0) && x.s < at(d, 29, 0));
    // blocs déplacés à la main : on oublie ceux déjà passés (le travail fait compte déjà dans tes réponses du jour)
    // et ceux d'une matière dont l'objectif du jour est atteint
    // tâche du jour : pour une matière à plusieurs contrôles, celui qui n'est pas encore passé ce jour-là
    const TD = T.map(t => { if (!t.segs) return t; const g = t.segs.find(z => z.end > at(d, 5, 0)); return g ? {...t, ...g} : null; }).filter(Boolean);
    const pinD = OFF.pins.filter(x => x.s >= at(d, 5, 0) && x.s < at(d, 29, 0) && x.e > now && !OFF.skip.has(d.toDateString() + "|" + x.t)
      && TD.some(t => t.t === x.t && t.min(di) > 0));
    busy.filter(e => sameD(e.s, d) || (sameD(e.s, nd) && e.s < at(d, 27, 0))).concat(awayD.map(x => ({s: x.s, e: x.e})), pinD, tr ? [tr] : []).forEach(e => {
      const a0 = e.s - 15 * 6e4, b0 = e.e + 15 * 6e4;
      free = free.flatMap(([a, b]) => b <= a0 || a >= b0 ? [[a, b]] : [[a, a0], [b0, b]].filter(([x, y]) => y - x >= 30 * 6e4));
    });
    const blocks = pinD.map(x => ({s: x.s, e: x.e, t: x.t, sug: TD.find(t => t.t === x.t), day: d, u: "sug|" + x.t + "|" + x.s, pin: x.id}));
    TD.forEach(task => {
      if (OFF.skip.has(d.toDateString() + "|" + task.t)) return;
      let left = Math.round(task.min(di) / 15) * 15 - awayD.concat(pinD).filter(x => x.t === task.t).reduce((m, x) => m + (x.e - x.s) / 6e4, 0); const dayEnd = at(d, 27, 0);
      for (let k = 0; k < free.length && left >= 15; k++) {
        let [a, b] = free[k]; b = Math.min(b, task.end - 15 * 6e4);
        while (left >= 15 && b - a >= Math.min(30, left) * 6e4) {
          const len = Math.min(left, 90, Math.floor((b - a) / 9e5) * 15); if (len < 15 || (len < 30 && left > len)) break;
          blocks.push({s: a, e: a + len * 6e4, t: task.t, sug: task, day: d, u: "sug|" + task.t + "|" + a});
          left -= len; a += (len + 15) * 6e4; free[k][0] = a;
        }
      }
      if (dayEnd < task.end && left >= 15) { blocks.miss = (blocks.miss || 0) + left; (blocks.missT = blocks.missT || []).push(task.t.replace(/^Réviser /, "")); }
    });
    out.set(d.toDateString(), blocks);
    const late = blocks.filter(b => b.e > at(d, 22, 0)).reduce((m, b) => Math.max(m, b.e), 0);
    lastBed = Math.max(late, tr ? Math.max(tr.e, at(d, 23, 0)) : at(d, 23, 0));
  });
  return out;
}
const edtDur = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? String(Math.round(m % 60)).padStart(2, "0") : ""}` : `${Math.round(m)} min`;
const edtSugColor = s => s.sug.sub && /^(anat|physio|natation|lutte)$/.test(s.sug.sub) ? `var(--${s.sug.sub})` : edtColor(s.sug.sub || s.t);
function edtRender(){
  const box = $("edtBody"); if (!box || view !== "edt") return;
  edtLoad();
  if (typeof SB_USER === "undefined" || !SB_USER) { box.innerHTML = `<p class="muted">Connecte-toi à ton profil pour voir tes cours.</p>`; return; }
  const now = Date.now(), mob = window.innerWidth <= 700;
  const inDay = (e, d) => new Date(e.s).toDateString() === d.toDateString();
  const vis = EDT.list.concat(edtExtra()).filter(e => !edtHidden(e)), hid = EDT.list.filter(e => edtHidden(e) && e.e > now);
  const visP = vis.filter(e => !edtFini(e));
  // 7 jours à partir d'aujourd'hui, week-end compris (les jours passés laissent la place à ceux de la semaine suivante)
  const work = [...Array(35)].map((_, i) => { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
  let cols = work.slice(EDT_UI.week * 7, EDT_UI.week * 7 + 7);
  if (mob) { // sur téléphone : un jour à la fois, aujourd'hui par défaut (ou lundi les autres semaines)
    let k = EDT_UI.day; const ti = cols.findIndex(d => d.toDateString() === new Date(now).toDateString());
    if (k === null || k >= cols.length) k = EDT_UI.week === 0 && ti >= 0 && ti < cols.length ? ti : 0;
    EDT_UI.day = k;
  }
  const shown = mob ? [cols[EDT_UI.day]] : cols;
  // contrôles : posés sur le cours de la matière à la même heure, sinon ajoutés comme un bloc ; sans heure, en bandeau du jour
  const EX = edtExams(), badge = new Map(), extra = [], banners = new Map();
  shown.forEach(d => EX.filter(x => x.day.toDateString() === d.toDateString()).forEach(x => {
    const ban = () => { const k = d.toDateString(); if (!banners.has(k)) banners.set(k, []); banners.get(k).push(x); };
    if (x.s === null) return ban();
    const c = vis.find(e => inDay(e, d) && e.s <= x.s && x.s < e.e && (!EDT_SUBJ[x.sub] || EDT_SUBJ[x.sub].test(e.t)));
    if (c) badge.set(edtId(c), x); else extra.push({s: x.s, e: x.s + 90 * 60e3, t: x.t, l: x.where, exam: x, u: "exam|" + x.t});
  }));
  const evs = vis.filter(e => shown.some(d => inDay(e, d))).concat(extra);
  // programme suggéré dans les trous (révisions, dossiers)
  const prog = edtProgram(shown, vis.concat(extra)), sugs = [].concat(...shown.map(d => prog.get(d.toDateString()) || []));
  // entraînements (lundi-vendredi 18 h-minuit), affichés en gris
  const d0 = d => new Date(d).setHours(0, 0, 0, 0);
  const train = shown.map(d => edtTrain(d)).filter(Boolean);
  const rel = (t, d) => (t - d0(d)) / 36e5; // heures depuis minuit du jour de la colonne (au-delà de 24 = nuit suivante)
  const all = evs.map(e => ({...e, day: new Date(e.s)})).concat(sugs, train);
  const H0 = Math.min(8, ...all.map(e => Math.floor(rel(e.s, e.day)))), H1 = Math.max(18, ...all.map(e => Math.ceil(rel(e.e, e.day))));
  const PX = 40, topD = (t, d) => (rel(t, d) - H0) * PX;
  const sd = d => d.toLocaleDateString("fr-FR", {weekday: "short", day: "numeric"}).replace(".", "");
  const title = mob ? edtDay(shown[0].getTime()) : `${sd(cols[0])} → ${sd(cols[cols.length - 1])} ${cols[cols.length - 1].toLocaleDateString("fr-FR", {month: "short"})}`;
  const nav = `<div class="edt-nav"><button class="mail-ico" id="edtPrev" aria-label="Semaine précédente" ${EDT_UI.week <= 0 ? "disabled" : ""}>‹</button>
    <b>${esc(title)}</b><button class="mail-ico" id="edtNext" aria-label="Semaine suivante" ${(EDT_UI.week + 1) * 7 >= work.length ? "disabled" : ""}>›</button>
    <span class="edt-st small muted">${EDT.busy ? "Mise à jour…" : EDT.err ? esc(EDT.err) : ""}</span>
    <button class="btn small ghost" id="edtTrAdd" title="Ajouter ou modifier un entraînement">+ Entraîn.</button>
    <button class="mail-ico${EDT.busy ? " spin" : ""}" id="edtRefresh" title="Actualiser" aria-label="Actualiser"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg></button></div>`;
  const tabs = mob ? `<div class="edt-tabs">${cols.map((d, i) => `<button data-eday="${i}" class="${i === EDT_UI.day ? "on" : ""}${d.toDateString() === new Date(now).toDateString() ? " today" : ""}">${d.toLocaleDateString("fr-FR", {weekday: "short"}).replace(".", "")}<br><b>${d.getDate()}</b></button>`).join("")}</div>` : "";
  const hours = [...Array(H1 - H0 + 1)].map((_, i) => `<div class="edt-h" style="top:${i * PX}px">${(H0 + i) % 24} h</div>`).join("");
  const nowLine = d => rel(now, d) >= H0 && rel(now, d) < H1 ? `<div class="edt-now" style="top:${topD(now, d)}px"></div>` : "";
  const grid = `<div class="edt-grid" style="--cols:${shown.length}">
    ${mob ? "" : `<div></div>${shown.map(d => `<div class="edt-ch${d.toDateString() === new Date(now).toDateString() ? " today" : ""}">${d.toLocaleDateString("fr-FR", {weekday: "short"}).replace(".", "")} <b>${d.getDate()}</b></div>`).join("")}`}
    ${banners.size ? `<div></div>${shown.map(d => `<div class="edt-bans">${(banners.get(d.toDateString()) || []).map(x => `<div class="edt-ban ${x.kind}"${x.sub ? ` style="--ec:var(--${x.sub})"` : ""}>${esc(x.t)}${x.week ? " (semaine)" : ""}${x.h ? ` · avant ${esc(x.h)}` : ""}</div>`).join("")}</div>`).join("")}` : ""}
    <div class="edt-hours" style="height:${(H1 - H0) * PX}px">${hours}</div>
    ${shown.map(d => `<div class="edt-col" style="height:${(H1 - H0) * PX}px">${[...Array(H1 - H0)].map((_, i) => `<i style="top:${i * PX}px"></i>`).join("")}${nowLine(d)}
      ${train.filter(t => t.day === d).map(t => `<button class="edt-train${EDT_UI.sel === "train|" + d.toDateString() ? " sel" : ""}" data-etrain="${d.toDateString()}" style="top:${topD(t.s, d)}px;height:${topD(t.e, d) - topD(t.s, d) - 2}px"><span>Entraînement · ${edtH(t.s)} - ${edtH(t.e)}</span></button>`).join("")}
      ${edtLanes(evs.filter(e => inDay(e, d))).map(e => { const x = e.exam || badge.get(edtId(e));
        return `<button class="edt-ev${e.e <= now ? " past" : ""}${edtFini(e) ? " fini" : ""}${x ? " exam" : ""}${EDT_UI.sel === edtId(e) ? " sel" : ""}" data-eid="${esc(edtId(e))}" style="top:${topD(e.s, d)}px;height:${Math.max(20, topD(e.e, d) - topD(e.s, d) - 2)}px;${e.ln > 1 ? `left:calc(${e.li * 100 / e.ln}% + 2px);right:auto;width:calc(${100 / e.ln}% - 4px);` : ""}--ec:${e.exam ? `var(--${e.exam.sub})` : edtColor(e.t)}">
        ${x ? `<em>${esc(x.t)}</em>` : ""}${e.exam ? "" : `<b>${esc(e.t.replace(/\s*-\s*B\d+$/, ""))}</b>`}<span>${edtH(x && x.s ? x.s : e.s)} · ${esc(edtRoom(e.l) || "salle à venir")}</span></button>`; }).join("")}
      ${(prog.get(d.toDateString()) || []).map(g => `<button class="edt-ev sug drag${g.pin ? " pinned" : ""}${g.e - g.s < 60 * 6e4 ? " sm" : ""}${g.e <= now ? " past" : ""}${EDT_UI.sel === g.u ? " sel" : ""}" data-eid="${esc(g.u)}" style="top:${topD(g.s, d)}px;height:${Math.max(20, topD(g.e, d) - topD(g.s, d) - 2)}px;--ec:${edtSugColor(g)}"><b>${esc(g.t)}</b><span>${edtH(g.s)} · ${edtDur((g.e - g.s) / 6e4)}</span></button>`).join("")}</div>`).join("")}
  </div>`;
  const g = EDT_UI.sel && sugs.find(x => x.u === EDT_UI.sel);
  const s = !g && EDT_UI.sel && evs.find(e => edtId(e) === EDT_UI.sel), sx = s && (s.exam || badge.get(edtId(s)));
  const det = s ? `<div class="edt-det" style="--ec:${edtColor(s.t)}"><div>${sx ? `<b class="edt-x">${esc(sx.t)}${sx.s ? " à " + edtH(sx.s) : ""}</b><br>` : ""}${s.exam ? "" : `<b>${esc(s.t)}</b><br>`}<span class="small">${edtDay(s.s)}, ${edtH(s.s)} - ${edtH(s.e)}</span><br><span class="small muted">${esc(edtRoom(s.l) || "salle à venir")}${s.p ? " · " + esc(s.p.toLowerCase().replace(/(^|[\s,-])\S/g, c => c.toUpperCase())) : ""}</span></div>
    ${s.exam ? "" : `<button class="btn small ghost" id="edtOff">Retirer ce cours</button>`}</div>` : "";
  const gdet = g ? `<div class="edt-det" style="--ec:${edtSugColor(g)}"><div><b>${esc(g.t)}</b><br><span class="small">${edtDay(g.s)}, ${edtH(g.s)} - ${edtH(g.e)} (${edtDur((g.e - g.s) / 6e4)})</span><br><span class="small muted">pour ${esc(g.sug.why)}</span></div>
    <span class="edt-dbtn"><span class="edt-len"><button class="btn small ghost" id="edtShort" aria-label="15 minutes de moins">−15</button><button class="btn small ghost" id="edtLong" aria-label="15 minutes de plus">+15</button></span>${g.sug.kind === "rev" ? `<button class="btn small primary" id="edtGo">Réviser</button>` : ""}<button class="btn small ghost" id="edtSugOff">Retirer</button></span></div>
    <div class="edt-why hidden" id="edtWhy"><span class="small">Pourquoi tu le retires ?</span><button class="btn small" id="edtSkip">Pas besoin de le faire aujourd'hui<br><span class="small muted">le reste de la journée se décale</span></button><button class="btn small" id="edtAway">Pas dispo à cette heure<br><span class="small muted">rien d'autre ne bouge</span></button></div>` : "";
  const trSel = EDT_UI.sel && EDT_UI.sel.startsWith("train|") ? shown.find(d => "train|" + d.toDateString() === EDT_UI.sel) : null;
  const trR = trSel ? edtTrainRule(trSel) : null, hm = m => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  const tdet = trSel ? `<div class="edt-det edt-tr" style="--ec:var(--muted)"><div><b>Entraînement</b> · <select id="trDayS">${shown.map(d => `<option value="${d.toDateString()}"${d === trSel ? " selected" : ""}>${edtDay(d.getTime())}</option>`).join("")}</select><br>
    <label class="small">de <input type="time" step="900" id="trA" value="${hm(trR[1] > trR[0] ? trR[0] : 1080)}"></label> <label class="small">à <input type="time" step="900" id="trB" value="${hm(trR[1] > trR[0] ? trR[1] : 1440)}"></label></div>
    <span class="edt-dbtn"><button class="btn small primary" id="trDay">Ce jour</button><button class="btn small" id="trWeek">Tous les ${trSel.toLocaleDateString("fr-FR", {weekday: "long"})}s</button><button class="btn small ghost" id="trNone">Pas d'entraînement ce jour</button></span></div>` : "";
  const pOff = [...EDT.off].filter(id => /^(skip|away)\|/.test(id)).map(id => { const a = id.split("|");
    return a[0] === "skip" ? {id, when: new Date(a[1]).getTime() + 864e5 - 1, txt: `${a.slice(2).join("|")}, ${edtDay(new Date(a[1]).getTime()).toLowerCase()}`}
      : {id, when: +a[2], txt: `${a.slice(3).join("|")}, ${edtDay(+a[1]).toLowerCase()} ${edtH(+a[1])}`}; }).filter(x => x.when > now);
  const pback = pOff.length ? `<div class="plan-off small muted">Retiré du programme : ${pOff.map(x => `<button class="plan-back" data-pon="${esc(x.id)}">${esc(x.txt)} ↺</button>`).join(" ")}</div>` : "";
  const back = pback + (hid.length ? `<div class="plan-off small muted">Retiré${hid.length > 1 ? "s" : ""} : ${hid.map(e => `<button class="plan-back" data-eon="${esc(edtId(e))}" title="Remettre ce cours">${esc(e.t.replace(/\s*-\s*B\d+$/, ""))}, ${edtDay(e.s).toLowerCase()} ${edtH(e.s)} ↺</button>`).join(" ")}</div>` : "");
  const mban = mob && banners.size ? `<div class="edt-bans m">${(banners.get(shown[0].toDateString()) || []).map(x => `<div class="edt-ban ${x.kind}"${x.sub ? ` style="--ec:var(--${x.sub})"` : ""}>${esc(x.t)}${x.week ? " (semaine)" : ""}${x.h ? ` · avant ${esc(x.h)}` : ""}</div>`).join("")}</div>` : "";
  // vue « Programme » : les 14 prochains jours d'un coup d'œil (par défaut quand il n'y a plus cours aujourd'hui)
  const restToday = vis.some(e => inDay(e, new Date(now)) && e.e > now);
  if (EDT_UI.mode === null) EDT_UI.mode = restToday ? "grid" : "prog";
  const modes = `<div class="edt-modes"><button class="${EDT_UI.mode === "grid" ? "on" : ""}" data-emode="grid">Emploi du temps</button><button class="${EDT_UI.mode === "prog" ? "on" : ""}" data-emode="prog">Programme</button></div>`;
  if (EDT_UI.mode === "prog") {
    box.innerHTML = modes + edtWakeHtml() + edtProgHtml(visP, extra, now) + back;
  } else box.innerHTML = modes + nav + tabs + det + gdet + tdet + mban + grid + back;
  box.querySelectorAll("[data-emode]").forEach(b => b.onclick = () => { EDT_UI.mode = b.dataset.emode; EDT_UI.sel = null; edtRender(); });
  box.querySelectorAll("[data-pon]").forEach(b => b.onclick = () => edtToggle(b.dataset.pon, false));
  box.querySelectorAll("[data-pgo]").forEach(b => b.onclick = () => { const t = edtTasks().find(x => x.kind === "rev" && x.p.x.id === b.dataset.pgo); if (t) planLaunch(t.p, +b.dataset.pmin || 0); });
  box.querySelectorAll("[data-pskip]").forEach(b => b.onclick = () => {
    const row = b.closest(".edt-pt"); if (row.nextElementSibling && row.nextElementSibling.classList.contains("edt-why")) { row.nextElementSibling.remove(); return; }
    row.insertAdjacentHTML("afterend", `<div class="edt-why"><span class="small">Pourquoi tu le retires ?</span><button class="btn small" data-w="skip">Pas besoin de le faire ce jour-là<br><span class="small muted">le reste se décale</span></button><button class="btn small" data-w="away">Pas dispo à ces heures<br><span class="small muted">rien d'autre ne bouge</span></button></div>`);
    const w = row.nextElementSibling;
    w.querySelector('[data-w="skip"]').onclick = () => edtToggle("skip|" + b.dataset.pskip, true);
    w.querySelector('[data-w="away"]').onclick = () => { JSON.parse(b.dataset.paway).forEach(id => EDT.off.add(id)); edtToggle(JSON.parse(b.dataset.paway)[0], true); };
  });
  if (EDT_UI.mode === "prog") { box.querySelectorAll("[data-eon]").forEach(b => b.onclick = () => { const e = EDT.list.find(x => edtId(x) === b.dataset.eon); if (e) EDT.off.delete(e.s + "|" + e.t); edtToggle(b.dataset.eon, false); }); return; }
  const go2 = $("edtGo"); if (go2) go2.onclick = () => planLaunch(g.sug.p, (g.e - g.s) / 6e4);
  // durée d'un bloc proposé : ±15 min (le bloc est épinglé ; le reste de la matière se recale ailleurs pour tenir l'objectif)
  const resize = dm => {
    const e2 = g.e + dm * 6e4; if (e2 - g.s < 15 * 6e4) return;
    const block = evs.filter(e => inDay(e, g.day)).concat(train.filter(t => t.day === g.day), sugs.filter(x => x.pin && x !== g && x.day === g.day));
    const st = box.querySelector(".edt-st");
    if (dm > 0 && (e2 > d0(g.day) + 27 * 36e5 || block.some(x => e2 + 15 * 6e4 > x.s && g.s < x.e + 15 * 6e4))) { if (st) st.textContent = "Pas de place pour allonger"; return; }
    if (g.pin) EDT.off.delete(g.pin);
    const id = "pin|" + g.s + "|" + e2 + "|" + g.t; EDT_UI.sel = "sug|" + g.t + "|" + g.s; edtToggle(id, true);
  };
  if ($("edtShort")) { $("edtShort").onclick = () => resize(-15); $("edtLong").onclick = () => resize(15); }
  box.querySelectorAll("[data-etrain]").forEach(b => b.onclick = () => { const k = "train|" + b.dataset.etrain; EDT_UI.sel = EDT_UI.sel === k ? null : k; edtRender(); });
  $("edtTrAdd").onclick = () => { const d = shown.find(x => !edtTrain(x)) || shown[0]; EDT_UI.sel = EDT_UI.sel && EDT_UI.sel.startsWith("train|") ? null : "train|" + (mob ? shown[0] : d).toDateString(); edtRender(); };
  if (trSel) {
    $("trDayS").onchange = e => { EDT_UI.sel = "train|" + e.target.value; edtRender(); };
    const mins = id => { const [h, m] = ($(id).value || "0:0").split(":").map(Number); return h * 60 + m; };
    const save = every => { let a = mins("trA"), b = mins("trB"); if (b <= a) b += 1440; if (b > 1620) b = 1620; if (b - a < 15) return; EDT_UI.sel = null; edtTrainSet(trSel, a, b, every); };
    $("trDay").onclick = () => save(false); $("trWeek").onclick = () => save(true);
    $("trNone").onclick = () => { EDT_UI.sel = null; edtTrainSet(trSel, 0, 0, false); };
  }
  edtDrag(box, {shown, d0, H0, PX, busyOf: d => evs.filter(e => inDay(e, d)).concat(train.filter(t => t.day === d)), sugs});
  const pinsHere = sugs.filter(x => x.pin);
  if (pinsHere.length) { box.querySelector(".edt-nav").insertAdjacentHTML("beforeend", `<button class="btn small ghost" id="edtUnpin" title="Annuler les déplacements faits à la main">Réinitialiser</button>`);
    $("edtUnpin").onclick = () => { pinsHere.forEach(x => EDT.off.delete(x.pin)); edtToggle(pinsHere[0].pin, false); }; }
  if ($("edtSugOff")) {
    $("edtSugOff").onclick = () => $("edtWhy").classList.toggle("hidden");
    $("edtSkip").onclick = () => { EDT_UI.sel = null; edtToggle("skip|" + g.day.toDateString() + "|" + g.t, true); };
    $("edtAway").onclick = () => { EDT_UI.sel = null; edtToggle("away|" + g.s + "|" + g.e + "|" + g.t, true); };
  }
  $("edtRefresh").onclick = () => edtFetch(true);
  $("edtPrev").onclick = () => { EDT_UI.week--; EDT_UI.day = null; EDT_UI.sel = null; edtRender(); };
  $("edtNext").onclick = () => { EDT_UI.week++; EDT_UI.day = null; EDT_UI.sel = null; edtRender(); };
  box.querySelectorAll("[data-eday]").forEach(b => b.onclick = () => { EDT_UI.day = +b.dataset.eday; EDT_UI.sel = null; edtRender(); });
  box.querySelectorAll("[data-eid]").forEach(b => b.onclick = () => { if (b.dataset.noclick) return; EDT_UI.sel = EDT_UI.sel === b.dataset.eid ? null : b.dataset.eid; edtRender(); });
  const off = $("edtOff");
  if (off) off.onclick = () => {
    if (!off.classList.contains("sure")) { off.classList.add("sure"); off.textContent = "Confirmer le retrait"; setTimeout(() => { if (off.isConnected) { off.classList.remove("sure"); off.textContent = "Retirer ce cours"; } }, 4000); return; }
    const id = EDT_UI.sel; EDT_UI.sel = null; edtToggle(id, true);
  };
  box.querySelectorAll("[data-eon]").forEach(b => b.onclick = () => { const e = EDT.list.find(x => edtId(x) === b.dataset.eon); if (e) EDT.off.delete(e.s + "|" + e.t); edtToggle(b.dataset.eon, false); });
}
function edtProgHtml(vis, extra, now){
  const days = [...Array(14)].map((_, i) => { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
  const EX = edtExams(), allEx = EX.filter(x => x.s !== null && !vis.some(e => e.s <= x.s && x.s < e.e)).map(x => ({s: x.s, e: x.s + 90 * 60e3, t: x.t}));
  const prog = edtProgram(days, vis.concat(allEx)), same = (a, d) => new Date(a).toDateString() === d.toDateString();
  const brief = []; // jours au-delà des 3 premiers : une ligne chacun
  // objectif qui demanderait plus de 3 h par jour dans une matière : le programme plafonne, on le dit
  const over = edtTasks().filter(t => t.kind === "rev").flatMap(t => (t.segs || [t]).filter(z => z.raw > 190).map(z => `${t.t.replace(/^Réviser /, "")} (${z.why}) : il faudrait ${edtDur(Math.round(z.raw / 15) * 15)} par jour, le programme en place 3 h au plus. Baisse l'objectif ou ajoute du temps.`));
  const full = `<div class="edt-prog">${days.map((d, i) => {
    const c = vis.filter(e => same(e.s, d)), ex = EX.filter(x => x.day.toDateString() === d.toDateString()), g = prog.get(d.toDateString()) || [];
    const tot = {}; g.forEach(b => { tot[b.t] = tot[b.t] || {m: 0, b}; tot[b.t].m += (b.e - b.s) / 6e4; });
    // aujourd'hui : où tu en es de chaque objectif du jour (mis à jour à chaque réponse)
    const done = same(now, d) ? edtTasks().filter(t => t.kind === "rev" && !t.p.skip).map(t => ({t: t.t, a: t.p.doneToday, g: t.p.goal, sub: t.sub})) : [];
    if (!c.length && !ex.length && !g.length && !done.length) return "";
    if (i >= 3) { brief.push(`<div class="edt-pb"><b>${edtDay(d.getTime())}</b>${g.miss ? `<span class="edt-miss small">il manque ${edtDur(g.miss)}</span>` : ""}${ex.map(x => `<span class="edt-ban ${x.kind}"${x.sub ? ` style="--ec:var(--${x.sub})"` : ""}>${esc(x.t)}${x.s ? " à " + edtH(x.s) : x.week ? " (semaine)" : ""}${x.h ? ` · avant ${esc(x.h)}` : ""}</span>`).join("")}<span class="small muted">${Object.values(tot).map(o => `${esc(o.b.t.replace(/^Réviser /, "").replace(/^Dossier CT1 /, "dossier "))} ${edtDur(o.m)}`).join(" · ") || "rien de prévu"}</span></div>`); return ""; }
    return `<div class="edt-pd${same(now, d) ? " today" : ""}"><div class="edt-pdh"><b>${edtDay(d.getTime())}</b><span class="small muted">${c.length ? `${c.length} cours, ${edtH(c[0].s)} - ${edtH(c[c.length - 1].e)}` : ""}</span></div>
      ${ex.map(x => `<div class="edt-ban ${x.kind}"${x.sub ? ` style="--ec:var(--${x.sub})"` : ""}>${esc(x.t)}${x.s ? " à " + edtH(x.s) : x.week ? " (semaine)" : ""}${x.h ? ` · avant ${esc(x.h)}` : ""}</div>`).join("")}
      ${g.miss ? `<div class="edt-miss small">Il manque ${edtDur(g.miss)} (${esc([...new Set(g.missT)].join(", "))}) : pas assez de créneaux libres ce jour-là.</div>` : ""}
      ${done.length ? `<div class="edt-done"><span class="small muted">Réponses du jour :</span>${done.map(x => `<span class="${x.a >= x.g ? "ok" : ""}" style="--ec:var(--${x.sub})">${esc(x.t.replace("Réviser ", ""))} ${x.a >= x.g ? "✓" : `${x.a}/${x.g}`}</span>`).join("")}</div>` : ""}
      ${Object.values(tot).map(o => `<div class="edt-pt" style="--ec:${edtSugColor(o.b)}"><span>${esc(o.b.t)}</span><span class="small muted">${edtDur(o.m)} · ${g.filter(b => b.t === o.b.t).map(b => edtH(b.s)).join(", ")}</span><span class="edt-pbtn">${o.b.sug.kind === "rev" && same(now, d) ? `<button class="btn small primary" data-pgo="${o.b.sug.p.x.id}" data-pmin="${Math.round(o.m)}">Réviser</button>` : ""}<button class="plan-x" data-pskip="${esc(d.toDateString() + "|" + o.b.t)}" data-paway="${escHtml(JSON.stringify(g.filter(b => b.t === o.b.t).map(b => "away|" + b.s + "|" + b.e + "|" + b.t)))}" title="Retirer">×</button></span></div>`).join("")}
    </div>`; }).join("")}</div>`;
  return (over.length ? `<div class="edt-miss small">${over.map(esc).join("<br>")}</div>` : "") + full + (brief.length ? `<details class="edt-pmore"><summary>Les ${brief.length} jours suivants</summary>${brief.join("")}</details>` : "")
    + `<p class="small muted edt-pn">Hors cours et entraînements, entre 10 h et 3 h.</p>`;
}
// UE finies (plus d'épreuve à passer) : leurs cours restent dans l'emploi du temps, grisés, sans compter dans le programme
const EDT_FINI = [{re: /arts? du cirque/i}, {re: /lutte/i, after: "2026-12-09"}];
function edtFini(e){ return EDT_FINI.some(f => f.re.test(e.t) && (!f.after || new Date(e.s) > new Date(f.after + "T23:59:59"))); }
// le programme suit tes réponses : recalcul toutes les minutes tant que la page est ouverte, et au retour sur l'onglet
setInterval(() => { if (typeof view !== "undefined" && view === "edt" && !document.hidden && !document.querySelector(".edt-why:not(.hidden)")) edtRender(); }, 60e3);
document.addEventListener("visibilitychange", () => { if (!document.hidden && typeof view !== "undefined" && view === "edt") edtRender(); });
// Glisser-déposer des blocs proposés : au quart d'heure, dans les trous seulement (15 min d'écart avec le reste),
// et lâché sur un autre bloc, les deux échangent leur place. Le bloc déplacé est épinglé (« pin »), le reste se recale autour.
function edtDrag(box, G){
  const SNAP = 15, slot = G.PX / 60 * SNAP;
  box.querySelectorAll(".edt-ev.drag").forEach(el => {
    el.onpointerdown = ev => {
      if (ev.button > 0) return;
      const col0 = el.parentElement, cols = [...box.querySelectorAll(".edt-col")], top0 = el.offsetTop, y0 = ev.clientY, x0 = ev.clientX;
      let moved = false, target = null, ci = cols.indexOf(col0), dy = 0;
      el.setPointerCapture(ev.pointerId);
      el.onpointermove = e => {
        if (!moved && Math.abs(e.clientY - y0) + Math.abs(e.clientX - x0) < 6) return;
        moved = true; el.classList.add("dragging");
        dy = Math.round((e.clientY - y0) / slot) * slot;
        const hit = cols.findIndex(c => { const r = c.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right; });
        if (hit >= 0) ci = hit;
        el.style.transform = `translate(${cols[ci].getBoundingClientRect().left - col0.getBoundingClientRect().left}px, ${dy}px)`;
        el.style.pointerEvents = "none"; const under = document.elementFromPoint(e.clientX, e.clientY); el.style.pointerEvents = "";
        const o = under && under.closest(".edt-ev.drag"); target = o && o !== el ? o : null;
        box.querySelectorAll(".edt-ev.swap").forEach(x => x.classList.remove("swap")); if (target) target.classList.add("swap");
        const st = G.d0(G.shown[ci]) + ((top0 + dy) / G.PX + G.H0) * 36e5; el.querySelector("span") && (el.querySelector("span").textContent = edtH(st));
      };
      el.onpointerup = () => {
        el.onpointermove = el.onpointerup = null;
        if (!moved) return; // simple clic : la fiche s'ouvre comme avant
        el.dataset.noclick = "1"; setTimeout(() => delete el.dataset.noclick, 50);
        const A = G.sugs.find(x => x.u === el.dataset.eid), len = A.e - A.s, day = G.shown[ci];
        let moves;
        if (target) { const B = G.sugs.find(x => x.u === target.dataset.eid); moves = [[A, B.s, B.s + len, B.day], [B, A.s, A.s + (B.e - B.s), A.day]]; }
        else { const s = Math.round((G.d0(day) + ((top0 + dy) / G.PX + G.H0) * 36e5) / 9e5) * 9e5; moves = [[A, s, s + len, day]]; }
        // seuls les cours, l'entraînement et les autres blocs déjà épinglés bloquent : les blocs automatiques se recalent autour
        const others = G.sugs.filter(x => x.pin && !moves.some(m => m[0] === x));
        const ok = moves.every(([b, s, e, d], i) => s >= G.d0(d) + 7 * 36e5 && e <= G.d0(d) + 27 * 36e5
          && G.busyOf(d).concat(others.filter(x => x.day === d), moves.filter((m, j) => j !== i).map(m => ({s: m[1], e: m[2]})))
               .every(x => e + 15 * 6e4 <= x.s || s >= x.e + 15 * 6e4));
        if (!ok) { el.style.transform = ""; el.classList.remove("dragging"); box.querySelectorAll(".swap").forEach(x => x.classList.remove("swap"));
          const st = box.querySelector(".edt-st"); if (st) { st.textContent = "Pas de place ici"; setTimeout(() => { if (st.isConnected) st.textContent = ""; }, 2500); } return; }
        moves.forEach(([b]) => { if (b.pin) EDT.off.delete(b.pin); });
        const ids = moves.map(([b, s, e]) => "pin|" + s + "|" + e + "|" + b.t);
        ids.slice(1).forEach(id => EDT.off.add(id)); EDT_UI.sel = null; edtToggle(ids[0], true);
      };
    };
  });
}
function edtOnView(){ edtRender(); edtFetch(false); }
