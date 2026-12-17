// ================= Matières =================
const ICONS = {
  lutte: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="5" r="1.8"/><circle cx="17" cy="5" r="1.8"/><path d="M7 7.5v5l-3 6M7 12.5l3 6M17 7.5v5l3 6M17 12.5l-3 6M8.5 9.5l7 0"/></svg>',
  natation: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="16.5" cy="6" r="1.8"/><path d="M4 11.5l4.5-3 3.5 2.5 3-1.5"/><path d="M2 16c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0"/><path d="M2 20c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0"/></svg>',
  anat: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z"/></svg>',
  physio: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7.60 10.60 L11.67 12.95 L11.67 17.65 L7.60 20.00 L3.53 17.65 L3.53 12.95Z M11.67 12.95 L15.74 10.60 L19.81 12.95 L19.81 17.65 L15.74 20.00 L11.67 17.65 M4.75 16.95 L4.75 13.65 M10.45 16.95 L7.60 18.59 M15.74 12.01 L18.59 13.66 M18.59 16.95 L15.74 18.59 M15.74 10.60 L15.74 7.30"/><circle cx="15.74" cy="5.60" r="1.7"/></svg>'
};
const FMT_LABEL = {vf: "Vrai / Faux", qcm: "QCM type CT", open: "Questions ouvertes type CP"};
const FMT_HELP = {
  vf: "Révision rapide : une affirmation, VRAI ou FAUX.",
  qcm: "Comme au CT : 5 propositions, une ou plusieurs justes. Chaque bonne réponse cochée vaut 1 / (nombre de bonnes réponses), chaque mauvaise cochée enlève 1 / (nombre de mauvaises réponses).",
  open: "Comme au CP : tu rédiges ta réponse, puis tu la fais corriger par Claude ou tu la compares au corrigé type."
};
const SUBJECTS = {
  anat: {
    name: "Anatomie", desc: "Partie A : bassin, membre inférieur (os, articulations, muscles de la hanche, de la cuisse et de la jambe), colonne vertébrale",
    F: {vf: ANAT_Q, qcm: [], open: []}, THEMES: ANAT_THEMES, PARTS: ANAT_PARTS,
    FOCUS: ["Q5","Q6","T5","T6","C5","C6"], doc: "qcm-anat-A", ls: "qcm-anat-A-progress-v1",
    RATE: {vf: 37.5, qcm: 60},
    exam: "2 CCI (Partie A), 40 questions en 25 min : CCI 1 (CM et TD 1 à 3), CCI 2 (CM et TD 1 à 6) la semaine du 30 novembre, rattrapage la semaine du 7 décembre. Pas de CCI 3. CCI 2e chance facultatif sur les CM et TD 1 à 6 (100 questions en 45 min) : jeudi 7 janvier à 17 h 15, amphi Gouy (promo B), inscription sur Tomuss.",
    SCOPE: ["Q1","Q2","Q3","Q4","Q5","Q6","T1","T2","T3","T4","T5","T6","C1","C2","C3","C4","C5","C6","K2"],
    TARGETS: [
      {id:"cci1", label:"CCI 1", date:"2026-10-05", desc:"CM et TD 1 à 3", themes:["Q1","Q2","Q3","T1","T2","T3","C1","C2","C3"], sim:{n:40, sec:1500}},
      {id:"cci2r", label:"CCI 2", score: 85, desc:"CM et TD 1 à 6 · annulé le 8 décembre, nouvelle date à venir", themes:["Q1","Q2","Q3","Q4","Q5","Q6","T1","T2","T3","T4","T5","T6","C1","C2","C3","C4","C5","C6"], sim:{n:40, sec:1500}},
      {id:"second3", label:"CCI 2e chance", date:"2027-01-07", where:"17 h 15, amphi Gouy", score: 85, desc:"CM et TD 1 à 6, 100 questions en 45 min, facultatif (remplace la moins bonne note de CCI si meilleure ; obligatoire si tu n'as qu'une note), inscription sur Tomuss, apporter pièce d'identité et ordinateur ou tablette", themes:["Q1","Q2","Q3","Q4","Q5","Q6","T1","T2","T3","T4","T5","T6","C1","C2","C3","C4","C5","C6","K2"], sim:{n:100, sec:2700}}
    ]
  },
  physio: {
    name: "Physiologie", desc: "Physiologie de l'exercice L1 : généralités, homéostasie, molécules, cellule, transport membranaire, système nerveux, fonction musculaire, bioénergétique",
    F: {vf: PHYSIO_Q, qcm: PHYSIO_MCQ, open: PHYSIO_OPEN}, PLAN_FMT: "qcm", THEMES: PHYSIO_THEMES, PARTS: PHYSIO_PARTS, COURS: typeof PHYSIO_COURS !== "undefined" ? PHYSIO_COURS : null, ESS: typeof PHYSIO_ESS !== "undefined" ? PHYSIO_ESS : null,
    FOCUS: [], doc: "qcm-physio-A", ls: "qcm-physio-A-progress-v1",
    RATE: {vf: 27, qcm: 60},
    TARGETS: [
      {id:"ct", label:"CT (QCM)", date:"2027-01-20", where:"17 h 30, amphi Gouy", desc:"QCM sur tous les CM et TD", fmt:"qcm", themes:"all", sim:{n:60, sec:3600}},
      {id:"cp", label:"CP (écrit)", date:"2026-12-18", where:"9 h, amphi Thémis 10", desc:"CM 1 à 6 et TD 1 à 6, questions ouvertes ; compte pour 40 % seulement s'il est meilleur que le CT", fmt:"open", ess:true, themes:["AN","Q1","T1","T2","T3","T4","T5","T6","C1","C2","C3","C4","C5"]}
    ],
    exam: "CP : vendredi 18 décembre à 9 h (amphi Thémis 10), questions ouvertes sur les CM et TD 1 à 6 (40 % de la note si elle est supérieure à celle du CT). CT : mercredi 20 janvier à 17 h 30 (amphi Gouy), QCM d'1 h sur tous les CM et TD."
  },
  natation: {
    name: "Natation", desc: "Le règlement (FFN, juges, départs, nages) et l'histoire de la natation, des origines à Paris 2024",
    F: {vf: NAT_Q, qcm: NAT_MCQ, open: []}, THEMES: NAT_THEMES, PARTS: NAT_PARTS,
    FOCUS: [], doc: "qcm-natation", ls: "qcm-natation-progress-v1",
    RATE: {vf: 30, qcm: 60}, QCM: {ok: 0.4, ko: 0.2}, BAREME: "barème des évals (+0,4 par proposition juste cochée, -0,2 par fausse)",
    FMT_LABEL: {qcm: "QCM (A à E)", vf: "Vrai / Faux"}, FMT0: "qcm", COURS: NAT_COURS,
    FMT_HELP: {qcm: "Comme aux évals : propositions A à E, une ou plusieurs justes. +0,4 par proposition juste cochée, -0,2 par proposition fausse cochée."},
    TARGETS: [
      {id:"regles", label:"Éval règlement", desc:"tout le règlement", fmt:"qcm", themes:["R1","R2","R3","R4"], sim:{n:30, sec:1800}},
      {id:"histoire", label:"Éval histoire", desc:"l'histoire de la natation, des origines à Paris 2024", fmt:"qcm", themes:["H1","H2","H3","H4"], sim:{n:30, sec:1800}},
      {id:"second", label:"2e chance", date:"2026-12-07", where:"14 h, au bord du bassin", desc:"histoire et calculs d'analyse, 34 questions à 0,6 point", fmt:"qcm", perQ:0.6, themes:["H1","H2","H3","H4","A1"], sim:{n:34, sec:1800}}
    ],
    exam: "Deux évaluations séparées : l'une sur le règlement, l'autre sur l'histoire de la natation. 2e chance : histoire et calculs d'analyse de la performance."
  },
  lutte: {
    name: "Lutte", desc: "Le CCI théorique : sports de combat, arts martiaux, règlement et technique de la lutte",
    F: {vf: LUTTE_Q, qcm: [], open: LUTTE_OPEN}, THEMES: LUTTE_THEMES, PARTS: LUTTE_PARTS,
    FOCUS: [], doc: "qcm-lutte", ls: "qcm-lutte-progress-v1",
    RATE: {vf: 30, qcm: 60}, FMT0: "open", COURS: LUTTE_COURS,
    FMT_LABEL: {open: "Questions du CCI", vf: "Vrai / Faux"},
    TARGETS: [
      {id:"cci", label:"CCI théorique", date:"2026-12-02", desc:"les 20 questions du CCI, à l'écrit", fmt:"open", note: 16, themes:["L1","L2","L3","L4","L5"]},
      {id:"second", label:"2e chance", date:"2026-12-09", where:"11 h 30 - 13 h, salle de réunion du SIUAPS", desc:"théorie, à l'écrit (inscription par mail à M. Marzin)", fmt:"open", note: 16, themes:["L1","L2","L3","L4","L5"]}
    ],
    exam: "CCI théorique : 20 questions ouvertes sur 20 points."
  }
};
const PREFIX = {vf: "q", qcm: "m", open: "o"};
for (const id in SUBJECTS) {
  const S = SUBJECTS[id];
  S.id = id; S.FOCUSSET = new Set(S.FOCUS);
  S.K = {}; for (const f in S.F) S.K[f] = S.F[f].map(q => qLocked(q) ? q[2].lock : (f === "vf" ? "" : PREFIX[f]) + hkey(q[2]));
  if (S.F.qcm) S.F.qcm.forEach(q => { if (!qLocked(q)) mixMCQ(q); });
  S.mem = {}; S.ref = null; S.saving = false; S.dirty = false; S.timer = null;
  S.sel = new Set(Object.keys(S.THEMES)); S.fmt = (S.FMT0 && S.F[S.FMT0] && S.F[S.FMT0].length) ? S.FMT0 : ["vf","qcm","open"].find(f => S.F[f] && S.F[f].length) || "vf"; S.target = null; S.sess = null;
  S.TARGETS = S.TARGETS || []; S.RATE = S.RATE || {vf: 30, qcm: 60};
  S.ESSSET = S.ESS ? new Set(S.ESS.map(hkey)) : null; S.essOn = true;
}
// à l'ouverture d'une matière : le prochain contrôle (dans les 21 jours) est présélectionné, avec son format et ses thèmes
function autoTarget(x){
  if (x.autoDone) return; x.autoDone = true;
  const up = x.TARGETS.filter(t => t.date && daysTo(t.date) >= 0 && daysTo(t.date) <= 21 && !(typeof tOff === "function" && tOff(x, t))).sort((a, b) => a.date < b.date ? -1 : 1)[0];
  if (!up) return; x.target = up.id; if (up.fmt && x.F[up.fmt] && x.F[up.fmt].length) x.fmt = up.fmt;
  const all = Object.keys(x.THEMES); x.sel = new Set(up.themes === "all" ? all : up.themes.filter(z => all.includes(z)));
}
// Question Kinésis+ pas encore chargée : [partie, thème, {lock: clé}] (voir tools/contenu.js)
function qImg(q){ const v = fmt === "vf" ? q[5] : fmt === "qcm" ? q[6] : null; return typeof v === "string" && /^img\//.test(v) ? v : ""; }
function qLocked(q){ return !!q && q[2] !== null && typeof q[2] === "object" && !Array.isArray(q[2]); }
// Mélange des propositions de QCM : ordre stable dans la journée (une session reprise garde ses cases), différent chaque jour.
// « Aucune des propositions » reste en dernier ; les lettres citées dans l'explication suivent le mélange.
function mixMCQ(q){
  const n = q[3].length; if (n < 2 || !Array.isArray(q[4])) return;
  const last = /^(aucune|toutes les)/i.test(q[3][n - 1]) ? n - 1 : n;
  const idx = [...Array(last).keys()];
  let r = parseInt(hkey(new Date().toISOString().slice(0, 10) + q[2]).slice(1), 36) || 1;
  const rnd = () => { r = (r * 1103515245 + 12345) >>> 0; return r / 4294967296; };
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  if (last < n) idx.push(n - 1);
  const pos = []; idx.forEach((o, k) => pos[o] = k);
  q[3] = idx.map(o => q[3][o]); q[4] = q[4].map(o => pos[o]).sort((a, b) => a - b);
  if (typeof q[5] === "string") q[5] = q[5].replace(/(^|[\s(;,.])([A-E])(?=(\s*(:|\)|est |et [A-E]|ou [A-E]|vrai|faux|décrit|caractérise|sont|surlign))|(?<=(et|ou|seule|seules|les|propositions?) [A-E])\b)/g,
    (m, pre, L) => pre + "ABCDE"[pos["ABCDE".indexOf(L)]]);
}
// D'où vient la question : QCM posé par le prof sur Slido, lot assemblé à partir des vrai/faux du cours, ou rédigée par Kinésis
function qSource(q){
  if (q.src === "lot") return "Kinésis : lot d'affirmations vrai/faux du cours regroupées en QCM";
  if (/^Q\d/.test(q[1]) && /QCM/.test((S.THEMES[q[1]] || ""))) return "QCM d'entraînement du prof (Slido)";
  if (S.id === "anat" && /^K/.test(q[1])) return "CCI 2 corrigé et variantes";
  return "Rédigée par Kinésis d'après le cours";
}
function hkey(s){ let h = 5381; for (let i=0;i<s.length;i++) h = ((h<<5) + h + s.charCodeAt(i)) >>> 0; return "q" + h.toString(36); }

const $ = id => document.getElementById(id);
const LABEL = {1:"VRAI",0:"FAUX",2:"NE SAIS PAS"};
const LET = ["A","B","C","D","E"];
let S = null, fmt = "vf";
let deck = [], answers = [], luck = [], base = [], cur = 0, sim = null, T = null, paused = false;
let DB = null;
let opts = {mode:"train", count:20, weighted:false, shuffle:true, voice:false, auto:true};
let view = "home", storeReady = false, storeMode = "loading";
const fmtList = Sx => Object.keys(Sx.F).filter(f => Sx.F[f].length);
const items = () => S.F[fmt];
const keys = () => S.K[fmt];

// ================= Niveaux de maîtrise =================
const WEIGHT = [100, 40, 8, 2, 0.5, 0.15], W_UNSEEN = 4;
function levelK(Sx, k){ const m = Sx.mem[k]; return m ? m.l : null; }
function level(Sx, qi, f){ return levelK(Sx, Sx.K[f || fmt][qi]); }
function weight(qi){
  const l = level(S, qi); if (l === null) return W_UNSEEN;
  return WEIGHT[l];
}
// résultat d'une réponse : "ok" | "partial" | "ko" | "nsp" | null
// questions ouvertes : la note sur 20 que tu te mets donne la catégorie (14 et plus : su, 8 à 13,5 : à moitié, moins de 8 : pas su)
function noteCat(n){ return n >= 14 ? "ok" : n >= 8 ? "partial" : "ko"; }
// valeur entre 0 et 1 d'une question ouverte notée (null si pas de note chiffrée)
function openVal(i){ const a = answers[i]; return fmt === "open" && a && typeof a.note === "number" ? a.note / 20 : null; }
function resultOf(i){
  const q = items()[deck[i]], a = answers[i];
  if (a === null || a === undefined) return null;
  if (fmt === "vf") return a === 2 ? "nsp" : a === q[3] ? "ok" : "ko";
  if (fmt === "qcm") {
    if (a.nsp) return "nsp";
    if (!a.sel.length) return null;
    const s = mcqScore(q, a.sel);
    return s >= mcqMax(q) - 0.001 ? "ok" : s <= 0 ? "ko" : "partial";
  }
  return a.self || null;
}
function applyResult(prev, res, isLuck, val){
  const st = prev ? {...prev} : {l:1, s:0, g:0, p:0, k:0, n:0};
  st.s++; st.t = Date.now();
  if (res === "nsp") { st.n++; st.l = 0; }
  // une question ne monte d'un cran que si 4 h au moins sont passées depuis sa dernière montée :
  // la revoir le matin puis le soir compte, l'avoir bon trois fois de suite dans la même heure ne compte qu'une fois
  else if (res === "ok") { if (isLuck) { st.p++; st.l = Math.min(st.l, 1); } else { st.g++; const now = Date.now();
    if (!prev || typeof st.up !== "number" || now - st.up >= 4 * 36e5) { st.l = Math.min(5, st.l + 1); st.up = now; } } }
  else if (res === "partial") { st.k++; st.l = Math.min(st.l, 1); }
  else { st.k++; st.l = 0; }
  // questions ouvertes : les 3 dernières auto-évaluations (1 = je savais, 0,5 = à moitié, 0 = pas su) pour la note estimée
  if (fmt === "open") st.r = [...(st.r || []), typeof val === "number" ? val : res === "ok" ? 1 : res === "partial" ? 0.5 : 0].slice(-3);
  return st;
}
function commit(i){
  const key = keys()[deck[i]], res = resultOf(i);
  if (res === null) { if (base[i]) S.mem[key] = base[i]; else delete S.mem[key]; }
  else S.mem[key] = applyResult(base[i], res, luck[i], openVal(i));
  try { histRecord(i, res); } catch(e) {}
  saveSession(); scheduleSave(S);
}
function summary(Sx, f){
  let m=0,p=0,w=0,u=0,total=0;
  // Sx.SCOPE : thèmes qui comptent dans la complétion à 100 % (anatomie : CCI 1 et 2 seulement, il n'y a pas de CCI 3)
  for (const ff of (f ? [f] : fmtList(Sx))) Sx.K[ff].forEach((k, i) => {
    if (Sx.SCOPE && !Sx.SCOPE.includes(Sx.F[ff][i][1])) return;
    total++; const l = levelK(Sx,k); if (l===null) u++; else if (l>=4) m++; else if (l>=2) p++; else w++; });
  return {m,p,w,u,total};
}
// Barème QCM : par défaut celui du CT de physio (question sur 1 point, -1 / (nombre de fausses) par proposition fausse cochée) ;
// une matière peut avoir le sien (S.QCM = {ok, ko} : points par proposition juste / fausse cochée)
// Barème propre à un examen (ex. 2e chance natation : 0,6 point par question entièrement juste, rien sinon)
function qcmPerQ(){ const t = S && S.TARGETS && S.TARGETS.find(x => x.id === S.target); return t && t.perQ ? t.perQ : 0; }
function schemaHtml(q){ const c = q[4]; if (!c || !c.schema) return "";
  const src = c.src ? ` data-src="${esc(c.src.url)}" data-srcl="${esc(c.src.fig ? `Voir la figure du cours (TD${c.src.td}, page ${c.src.page})` : `Voir l'exercice dans le TD${c.src.td} (page ${c.src.page}, schéma à faire soi-même)`)}"` : "";
  return `<div class="schema" data-fk="${hkey(q[2])}"${src}>${c.schema}</div>`; }
// Figure du cours ajoutée par l'étudiant à la place du schéma redessiné : gardée seulement sur cet appareil (IndexedDB),
// jamais envoyée en ligne ni publiée (droits d'auteur des figures du cours)
const FIG = {
  db: null,
  open(){ return this.db || (this.db = new Promise((ok, ko) => { try { const r = indexedDB.open("kinesis-figures", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); } catch(e) { ko(e); } })); },
  async op(mode, fn){ const db = await this.open(); return new Promise((ok, ko) => { const tx = db.transaction("f", mode), st = tx.objectStore("f"); const r = fn(st); tx.oncomplete = () => ok(r && r.result); tx.onerror = () => ko(tx.error); }); },
  get(k){ return this.op("readonly", st => st.get(k)); }, set(k, v){ return this.op("readwrite", st => st.put(v, k)); }, del(k){ return this.op("readwrite", st => st.delete(k)); }
};
function figHydrate(root){
  if (!root || typeof indexedDB === "undefined") return;
  root.querySelectorAll(".schema[data-fk]").forEach(async el => {
    if (el.dataset.fh) return; el.dataset.fh = "1";
    const k = el.dataset.fk, svg = el.innerHTML;
    const bar = document.createElement("div"); bar.className = "fig-bar"; el.after(bar);
    const draw = async () => {
      let blob = null; try { blob = await FIG.get(k); } catch(e) {}
      const showOwn = blob && el.dataset.own !== "0";
      if (showOwn) { const url = URL.createObjectURL(blob); el.innerHTML = `<img src="${url}" alt="Figure du cours">`; el.classList.add("own"); }
      else { el.innerHTML = svg; el.classList.remove("own"); }
      const moodle = el.dataset.src ? `<a class="figbtn" href="${el.dataset.src}" target="_blank" rel="noopener">${el.dataset.srcl}</a>` : "";
      bar.innerHTML = moodle + (blob
        ? `<button class="figbtn" data-fa="sw">${showOwn ? "Voir le schéma Kinésis" : "Voir ma capture"}</button><label class="figbtn">Changer ma capture<input type="file" accept="image/*" hidden></label><button class="figbtn" data-fa="rm">Retirer ma capture</button>`
        : `<label class="figbtn">Remplacer par ma capture<input type="file" accept="image/*" hidden></label>`);
      const inp = bar.querySelector("input"); inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; try { await FIG.set(k, f); el.dataset.own = "1"; } catch(e) {} draw(); };
      const sw = bar.querySelector('[data-fa="sw"]'); if (sw) sw.onclick = () => { el.dataset.own = showOwn ? "0" : "1"; draw(); };
      const rm = bar.querySelector('[data-fa="rm"]'); if (rm) rm.onclick = async () => { try { await FIG.del(k); } catch(e) {} draw(); };
    };
    draw();
  });
}
function copieHtml(q){ const c = q[4]; if (!c || !c.ecrit) return "";
  return `<div class="copie"><div><b>Sur ta copie</b>${c.note ? ` <span class="copie-n">${esc(c.note)}</span>` : ""}</div><div class="copie-e">« ${esc(c.ecrit)} »</div><div class="copie-f">${esc(c.faux)}</div></div>`; }
function mcqExact(q, sel){ return sel.length === q[4].length && sel.every(j => q[4].includes(j)); }
function mcqScore(q, sel){ const P = qcmPerQ(); if (P) return mcqExact(q, sel) ? P : 0;
  const n = q[4].length, B = S && S.QCM; let s = 0; const nf = Math.max(1, q[3].length - n); for (const j of sel) s += q[4].includes(j) ? (B ? B.ok : 1/n) : (B ? -B.ko : -1/nf); return Math.round(s * 1000) / 1000; }
function mcqPositive(q, sel){ const P = qcmPerQ(); if (P) return mcqExact(q, sel) ? P : 0; const n = q[4].length, B = S && S.QCM; const c = sel.filter(j => q[4].includes(j)).length; return B ? c * B.ok : c / n; }
function mcqMax(q){ const P = qcmPerQ(); if (P) return P; const B = S && S.QCM; return B ? q[4].length * B.ok : 1; }
function fmtName(f, x){ x = x || S; return (x && x.FMT_LABEL && x.FMT_LABEL[f]) || FMT_LABEL[f]; }
const fr = (x, d=2) => (Math.round(x*100)/100).toFixed(d).replace(".", ",").replace(/,00$/, "").replace(/(,\d)0$/, "$1");

// ================= Sauvegarde =================
function lsLoad(Sx){ try { const r = localStorage.getItem(Sx.ls); return r ? JSON.parse(r) : null; } catch(e){ return null; } }
function lsSave(Sx){ try { localStorage.setItem(Sx.ls, JSON.stringify(Sx.mem)); localStorage.setItem(Sx.ls + "-sess", JSON.stringify(Sx.sess || null)); localStorage.setItem(Sx.ls + "-t", String(Date.now())); return true; } catch(e){ return false; } }
function lsLoadSess(Sx){ try { const r = localStorage.getItem(Sx.ls + "-sess"); return r ? JSON.parse(r) : null; } catch(e){ return null; } }
function setSave(){
  const el = $("save"), txt = el.querySelector("span");
  el.className = "save " + (storeMode === "account" ? "ok" : storeMode === "local" ? "local" : "");
  el.title = storeMode === "account" ? "Sauvegardé sur ton compte" : storeMode === "local" ? "Sauvegardé dans ce navigateur" : storeMode === "none" ? "Non sauvegardé" : "Chargement...";
  txt.textContent = storeMode === "account" ? "Sauvegardé sur ton compte" : storeMode === "local" ? "Sauvegardé dans ce navigateur" : storeMode === "none" ? "Non sauvegardé" : "Chargement...";
  $("saveLong").textContent = storeMode === "account" ? "Ta progression te suit sur tous tes appareils."
    : storeMode === "local" ? "Sauvegarde du compte indisponible : progression gardée dans ce navigateur uniquement."
    : storeMode === "none" ? "Aucune sauvegarde possible ici : progression perdue en fermant la page." : "";
}
// Remise à zéro ponctuelle (une seule fois par compte, synchronisée) : questions réécrites, l'ancienne maîtrise ne vaut plus.
const MEM_RESET = {physio: {id: "_r1", keys: ["mq1gfzd66","mqymx046","mqwudjhf","mqwqync","mqy3nyup","mq4er1if","mq1flwouv","mqrf2f07","mq1srgklh","mqxwsdag","mqvnd6sa","mq1uzk74o","mq1s34l03","mq65gff2","mqybjx54","mqt9uq6m","mqg1ldue","mq9pgxwb","mq4sx2x5","mq1766aob","mq75wdjr","mq1321r8n","mq17ndya1","mq1jvuy5l","mq1rijeq8","mqtmnuve","mq40b1pl","mqoqg39r","mq7c1k3c","mq18js7dr","mqjloj20","mq10rs1av","mqswvg3x","mqagirk0","mqujnm7b","mq1cjarxx","mqhcoi5i","mqk71scy","mq13ko2wa","mq6419h1","mq1rsduly","mqkhj0wp","mq1f0or7t","mq1owc47i","mq2pzgfc","mq121nm09","mqnbuhmu","mqy4oz9r","mq1nzkyo3","mqss0sos","mq1yrzrzz","mq1pwxu1s","mq1qeas7f","mqubavip","mq1q737kw","mqst19f4","mq1lv6oj6","mq1ehgukm","mq1fpk8s","mq1j7rl39","mq1f35jdh","mq1tohg7","mq1s0fh0s","mq1263h05","mq1u54tkn","mq1coqrin","mq174f4kk","mq4iywp8","mq1d9001a","mq9sgnks","mq8ivrmn","mq1egzvyy","mq134qbvj","mq1jfajk7","mq1n14rnw","mqml91rn","mqqvon5v","mq1mjphkg","mq1fsa4bm","mqw7845a","mqclsvki","mqi19rw0","mq1glhr04","mq17szqou","mq1d5sgfh","mq1w3qk63","mq163a6o6","mq5usm32","mq12f71up","mq1ys1d4z","mqz248b6","mq1ffyknn","mqj2982r","mq10spg55","mq1vo8nti","mq1qyf46u","mq5x44bw","mqpgrzoo","mq12112m2","mq1xannsg"]}};
function memReset(x){
  const R = MEM_RESET[x.id]; if (!R || !x.mem || x.mem[R.id]) return false;
  const t = Date.now(); let n = 0;
  for (const k of R.keys) { const m = x.mem[k]; if (m && m.l >= 4) { x.mem[k] = Object.assign({}, m, {l: 0, t}); n++; } }
  x.mem[R.id] = {t, n}; return true;
}
async function initStore(){
  const live = Object.values(SUBJECTS).filter(x => fmtList(x).length);
  const locals = {}; live.forEach(x => locals[x.id] = lsLoad(x));
  if (window.SUPA_URL && typeof supaStart === "function") {
    if (await supaStart(live, locals)) { storeMode = "account"; live.forEach(x => { if (memReset(x)) scheduleSave(x); }); live.forEach(lsSave); storeReady = true; setSave(); renderView(); return; }
  }
  let timer; const timeout = new Promise(r => { timer = setTimeout(() => r("timeout"), 10000); });
  try {
    if (!window.claude || !window.claude.use) throw new Error("no runtime");
    const go = (async () => {
      const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
      if (!db || !user) return null;
      const uid = await user.id(); if (!uid) return null;
      DB = db;
      const out = {};
      for (const x of live) { const ref = db.doc("data/users/" + uid + "/" + x.doc); const snap = await ref.get(); out[x.id] = {ref, data: snap.exists ? snap.data() : null}; }
      return out;
    })();
    const res = await Promise.race([go, timeout]); clearTimeout(timer);
    if (!res || res === "timeout") throw new Error("unavailable");
    for (const x of live) {
      x.ref = res[x.id].ref; const d = res[x.id].data;
      if (d && d.m) { x.mem = JSON.parse(JSON.stringify(d.m)); x.sess = d.sess ? JSON.parse(JSON.stringify(d.sess)) : null; }
      else if (locals[x.id]) { x.mem = locals[x.id]; x.sess = lsLoadSess(x); scheduleSave(x); }
    }
    storeMode = "account";
  } catch(e) {
    clearTimeout(timer);
    for (const x of live) { if (locals[x.id]) x.mem = locals[x.id]; x.sess = lsLoadSess(x); }
    storeMode = lsSave(live[0]) ? "local" : "none";
  }
  live.forEach(x => { if (memReset(x) && storeMode === "account") scheduleSave(x); });
  live.forEach(lsSave);
  storeReady = true; setSave(); renderView();
}
function scheduleSave(Sx){ lsSave(Sx); clearTimeout(Sx.timer); Sx.timer = setTimeout(() => flush(Sx), 700); }
async function flush(Sx){
  if (!Sx || !Sx.ref) return;
  if (Sx.saving) { Sx.dirty = true; return; }
  Sx.saving = true; Sx.dirty = false;
  try { await Sx.ref.set({v:1, m: Sx.mem, sess: Sx.sess || null}); }
  catch(e) {
    if (e && e.code === "unavailable") { setTimeout(() => { Sx.saving = false; flush(Sx); }, 1500 + Math.random()*1500); return; }
    if (e && ["invalid_argument","revoked","not_granted"].includes(e.code)) { Sx.ref = null; storeMode = "local"; setSave(); }
  }
  Sx.saving = false;
  if (Sx.dirty) flush(Sx);
}

// ================= Navigation =================
function go(v){ view = v; renderView(); window.scrollTo(0,0); saveRoute(); }
function renderView(){
  ["home","mails","notes","edt","sport","subject","quiz","result"].forEach(v => $("v-"+v).classList.toggle("hidden", v !== view));
  const c = $("crumb");
  const parts = [`<button data-go="home"><span class="cr-long">Tableau de bord</span><span class="cr-short">Accueil</span></button>`];
  if (view === "mails") parts.push(`<span class="sep">/</span><span class="here">Mails</span>`);
  else if (view === "notes") parts.push(`<span class="sep">/</span><span class="here">Notes</span>`);
  else if (view === "edt") parts.push(`<span class="sep">/</span><span class="here">Cours</span>`);
  else if (view === "sport") parts.push(`<span class="sep">/</span><span class="here">Sport</span>`);
  else if (view !== "home" && S) parts.push(`<span class="sep">/</span>`, view === "subject" ? `<span class="here">${S.name}</span>` : `<button data-go="subject">${S.name}</button>`);
  if (view === "quiz") parts.push(`<span class="sep">/</span><span class="here">${sim ? sim.label : fmtName(fmt)}</span>`);
  if (view === "result") parts.push(`<span class="sep">/</span><span class="here">Bilan</span>`);
  c.innerHTML = view === "home" ? "" : parts.join(""); // accueil : rien à côté du logo
  c.querySelectorAll("[data-go]").forEach(b => b.onclick = () => {
    if (view === "quiz") { pauseTimer(); saveSession(); voiceStop(); }
    if (S) flush(S); go(b.dataset.go);
  });
  if (view === "home") renderHome();
  if (view === "mails" && typeof mailOnHome === "function") mailOnHome();
  if (view === "subject") renderSubject();
  if (view === "notes" && typeof notesOnView === "function") notesOnView();
  if (view === "edt" && typeof edtOnView === "function") edtOnView();
  if (view === "sport" && typeof sportOnView === "function") sportOnView();
}

// ================= Accueil =================
function renderHome(){
  try { renderDash(); } catch(e) { console.warn("dash", e); }
  if (typeof renderPlan === "function") renderPlan();
  const mine = Object.values(SUBJECTS).filter(x => fmtList(x).length && modOn(x.id));
  $("homeEmpty").classList.toggle("hidden", mine.length > 0 || modOn("mails") || modOn("notes") || modOn("edt") || modOn("sport"));
  $("dash").classList.toggle("hidden", !mine.length); $("dashH2").classList.add("hidden");
  $("modPanelBox").innerHTML = modPanelOpen ? modulesPanel() : ""; bindModulesPanel($("modPanelBox"));
  $("subjects").innerHTML = mine.map(x => {
    const on = fmtList(x).length > 0, col = x.id;
    const sm = summary(x), pct = on ? Math.round(sm.m / sm.total * 100) : 0;
    const fl = fmtList(x).map(f => fmtName(f, x)).join(" · ");
    return `<button class="subj ${on ? "" : "off"}" data-s="${x.id}" style="--c:var(--${col});--cs:var(--${col}-soft)">
      <div class="ico">${ICONS[x.id]}</div>
      <h3>${x.name}</h3>
      ${on ? `<div class="meter"><i style="width:${pct}%"></i></div>
      <div class="foot"><span class="q-n">${sm.total} questions</span><span title="maîtrisé">${storeReady ? `${pct} %` : "..."}</span></div>
` : ""}
    </button>`;
  }).join("") + (modOn("sport") ? sportCard() : "") + (modOn("edt") ? edtCard() : "") + (modOn("notes") ? notesCard() : "") + (modOn("mails") ? mailsCard() : "");
  $("homeEmptyBtn").onclick = () => { modPanelOpen = true; renderHome(); };
  const mc = $("subjects").querySelector('[data-mod-open="mails"]'); if (mc) mc.onclick = () => go("mails");
  if (modOn("notes")) { bindNotesCard(); notesFetch(false); }
  if (modOn("edt")) { bindEdtCard(); edtFetch(false); }
  if (modOn("sport")) bindSportCard();
  if (typeof mailOnHome === "function") mailOnHome();
  $("subjects").querySelectorAll(".subj[data-s]").forEach(b => b.onclick = () => {
    const x = SUBJECTS[b.dataset.s]; if (!fmtList(x).length) return;
    S = x; fmt = S.fmt; go("subject");
  });
}

// ================= Matière =================
function renderSubject(){
  if (!S.autoDone) { autoTarget(S); fmt = S.fmt; }
  if (!fmtList(S).includes(fmt)) fmt = S.fmt = fmtList(S)[0]; // format disparu (ex. vrai/faux de physio devenus des QCM)
  $("s-title").textContent = S.name;
  $("s-lead").textContent = "";
  $("examInfo").classList.add("hidden");
  renderCours();
  // formats
  const fl = fmtList(S);
  $("fmtCard").classList.toggle("hidden", fl.length < 2);
  $("segFmt").innerHTML = fl.map(f => `<button data-v="${f}" class="${f===fmt?"on":""}">${fmtName(f)}</button>`).join("");
  $("segFmt").querySelectorAll("button").forEach(b => b.onclick = () => { fmt = S.fmt = b.dataset.v; renderSubject(); });
  $("fmtHelp").textContent = "";
  renderTargets();
  // un contrôle choisi impose son format (CP = écrit, CT = QCM) : inutile de proposer le choix
  const tg = S.TARGETS.find(x => x.id === S.target); if (tg && tg.fmt) $("fmtCard").classList.add("hidden");
  const cfg = simConfig();
  $("simCard").classList.toggle("hidden", !cfg || fmt === "open");
  if (cfg) { $("simTitle").textContent = cfg.label; $("simTxt").textContent = cfg.txt; }
  renderSessCard();
  renderReports();
  $("setMode").classList.toggle("hidden", fmt === "open");
  // progression
  const sm = summary(S, fmt);
  $("statsTitle").textContent = "Ta progression" + (fl.length > 1 ? " : " + fmtName(fmt) : "");
  $("stats").innerHTML = `<div class="stat m"><b>${sm.m}</b><span>maîtrisées</span></div><div class="stat p"><b>${sm.p}</b><span>en cours</span></div><div class="stat w"><b>${sm.w}</b><span>à revoir</span></div><div class="stat"><b>${sm.u}</b><span>jamais vues</span></div>`;
  // thèmes
  const Q = items();
  const box = $("parts"); box.innerHTML = "";
  for (const p of Object.keys(S.PARTS)) {
    const themes = Object.keys(S.THEMES).filter(t => Q.some(q => q[0]===p && q[1]===t));
    if (!themes.length) continue;
    const el = document.createElement("div"); el.className = "part";
    el.innerHTML = `<div class="part-head"><b>${S.PARTS[p]}</b><span class="links"><button data-all="${p}">Tout</button><button data-none="${p}">Aucun</button></span></div><div class="chips"></div>`;
    const chips = el.querySelector(".chips");
    for (const t of themes) {
      const idx = Q.map((q,i)=>i).filter(i => Q[i][1]===t);
      const seen = idx.some(i => level(S,i)!==null);
      const pct = Math.round(idx.filter(i => level(S,i)>=4).length / idx.length * 100);
      const b = document.createElement("button");
      const locked = idx.every(i => qLocked(Q[i]));
      b.className = "chip" + (S.sel.has(t) && !locked ? " on" : "") + (locked ? " locked" : ""); b.dataset.t = t;
      b.innerHTML = `<span class="dot"></span><span>${S.THEMES[t]}${S.FOCUSSET.has(t) ? ' <span class="star">*</span>' : ""}</span><span class="pct">${locked ? "🔒 Kinésis+" : idx.length + (seen ? ` · ${pct} %` : "")}</span>`;
      b.onclick = () => { if (locked) { if (typeof premiumOffer === "function") premiumOffer("contenu"); return; } S.sel.has(t) ? S.sel.delete(t) : S.sel.add(t); b.classList.toggle("on"); updCount(); };
      chips.appendChild(b);
    }
    el.querySelector("[data-all]").onclick = () => { themes.forEach(t => S.sel.add(t)); renderSubject(); };
    el.querySelector("[data-none]").onclick = () => { themes.forEach(t => S.sel.delete(t)); renderSubject(); };
    box.appendChild(el);
  }
  $("focusBtn").classList.toggle("hidden", !S.FOCUS.length);
  $("focusNote").classList.toggle("hidden", !S.FOCUS.length);
  setSave(); updCount();
}
function targetThemes(t){ const all = Object.keys(S.THEMES); return t.themes === "all" ? all : t.themes.filter(x => all.includes(x)); }
function daysTo(d){ // en jours de calendrier : 0 le jour même, -1 dès minuit passé
  const t = new Date(d + "T12:00:00"), n = new Date(); n.setHours(12, 0, 0, 0); return Math.round((t - n) / 86400000); }
// Fiche de cours (natation : l'histoire), à lire avant les QCM
function coursMd(t){ return esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }
function renderCours(){
  const C = S.COURS, card = $("coursCard");
  card.classList.toggle("hidden", !C); if (!C) return;
  if (card.dataset.s === S.id) return; card.dataset.s = S.id; card.open = false;
  $("coursTitle").textContent = C.titre; card.style.setProperty("--cc", `var(--${S.id})`);
  const train = (themes, f) => {
    const t = S.TARGETS.find(x => x.themes && x.themes.join && [...x.themes].sort().join() === [...themes].sort().join() && (!f || x.fmt === f))
      || (f && S.TARGETS.find(x => x.fmt === f && x.date && daysTo(x.date) >= 0 && x.themes.join && themes.every(z => x.themes.includes(z))));
    S.target = t ? t.id : null; S.sel = new Set(themes.filter(x => S.THEMES[x]));
    if (f && S.F[f] && S.F[f].length) fmt = S.fmt = f; else if (t && t.fmt) fmt = S.fmt = t.fmt; else if (C.type !== "fiches" && S.F.qcm.length) fmt = S.fmt = "qcm";
    card.open = false; renderSubject(); $("start").scrollIntoView({behavior: "smooth", block: "center"});
  };
  if (C.type === "fiches") {
    const sujets = ch => !ch.sujets ? "" : ch.themes.filter(t => S.THEMES[t]).map(t => {
      const qs = (S.F.open || []).filter(q => q[1] === t); if (!qs.length) return "";
      return `<h3>${esc(S.THEMES[t])}</h3>` + qs.map(q => `<p class="fiche-q">${esc(q[2])}</p>${schemaHtml(q)}${copieHtml(q)}<p class="small muted fiche-att">Ce qu'il fallait écrire :</p><ul class="fiche-l">${q[3].map(p => `<li>${esc(p)}</li>`).join("")}</ul>`).join("");
    }).join("");
    $("coursBody").innerHTML = C.chapitres.map((ch, n) => `<details class="fiche${ch.sujets ? " fiche-cp" : ""}"><summary>${esc(ch.titre)}</summary>
      ${ch.sections.map(sec => `<h3>${esc(sec.h)}</h3><ul class="fiche-l">${sec.pts.map(p => `<li>${coursMd(p)}</li>`).join("")}</ul>`).join("")}${sujets(ch)}
      <button class="btn primary small cours-go" data-ch="${n}">M'entraîner sur ce chapitre</button></details>`).join("");
    $("coursBody").querySelectorAll("[data-ch]").forEach(b => b.onclick = () => { const ch = C.chapitres[+b.dataset.ch]; train(ch.themes, ch.fmt); });
    figHydrate($("coursBody"));
    return;
  }
  $("coursBody").innerHTML = `<p class="cours-intro">${esc(C.intro)}</p>` + C.parties.map(p => `<h3>${esc(p.titre)}</h3><ul class="frise">${p.reperes.map(r => `<li><b>${esc(r[0])}</b>${esc(r[1])}</li>`).join("")}</ul>`).join("")
    + `<button class="btn primary cours-go" id="coursGo">M'entraîner sur les QCM d'histoire</button>`;
  $("coursGo").onclick = () => train(C.themes);
}
function renderTargets(){
  const card = $("targetCard");
  // les contrôles passés ou retirés des objectifs ne sont plus proposés
  const live = S.TARGETS.filter(t => !t.date || (daysTo(t.date) + (t.week ? 6 : 0) >= 0 && !(typeof tOff === "function" && tOff(S, t))));
  if (S.target && !live.some(t => t.id === S.target)) S.target = null;
  card.classList.toggle("hidden", !live.length);
  if (!live.length) return;
  const list = [{id:null, label:"Révision libre"}, ...live];
  $("segTarget").innerHTML = list.map(t => `<button data-v="${t.id || ""}" class="${(S.target || null) === t.id ? "on" : ""}">${t.label}</button>`).join("");
  $("segTarget").querySelectorAll("button").forEach(b => b.onclick = () => {
    const id = b.dataset.v || null; S.target = id;
    const t = S.TARGETS.find(x => x.id === id);
    if (t) { if (t.fmt) fmt = S.fmt = t.fmt; S.sel = new Set(targetThemes(t)); }
    renderSubject();
  });
  const t = S.TARGETS.find(x => x.id === S.target);
  if (!t) { $("targetInfo").textContent = ""; return; }
  let when = "";
  if (t.date) { const d = daysTo(t.date), j = (t.week ? "semaine du " : "") + new Date(t.date + "T08:00:00").toLocaleDateString("fr-FR", {weekday: t.week ? undefined : "long", day: "numeric", month: "long"});
    when = " · " + (d < 0 ? "passé" : j + (t.where ? ", " + t.where : "") + (d > 1 ? `, dans ${d} jours` : d === 1 ? ", demain" : ", aujourd'hui")); }
  $("targetInfo").textContent = `${t.desc}${when}`;
  const eb = $("essSeg");
  if (t.ess && S.ESSSET && fmt === "open") {
    const nAll = S.F.open.filter(q => targetThemes(t).includes(q[1])).length, nE = S.F.open.filter(q => targetThemes(t).includes(q[1]) && S.ESSSET.has(hkey(q[2]))).length;
    eb.classList.remove("hidden");
    eb.innerHTML = `<div class="seg"><button data-e="1" class="${S.essOn ? "on" : ""}">L'essentiel (${nE})</button><button data-e="0" class="${S.essOn ? "" : "on"}">Tout le programme (${nAll})</button></div><p class="small muted" style="margin:8px 0 0">${S.essOn ? "Les questions les plus probables, sans doublons : à maîtriser en priorité." : "Toutes les questions ouvertes du CP, y compris celles qui se recoupent."}</p>`;
    eb.querySelectorAll("[data-e]").forEach(b => b.onclick = () => { S.essOn = b.dataset.e === "1"; renderSubject(); });
  } else eb.classList.add("hidden");
}
// Examen blanc : toutes les questions des QCM d'entraînement (partie 1) que couvre le contrôle, dans le désordre,
// maîtrisées ou pas. Rien si la matière n'a pas de partie « QCM d'entraînement » (on garde alors la simulation classique).
function blancConfig(x, t, pref){
  const all = Object.keys(x.THEMES), th = !t || t.themes === "all" ? all : t.themes.filter(z => all.includes(z));
  for (const f of [pref, "qcm", "vf"].filter((f, i, a) => f && a.indexOf(f) === i && x.F[f] && x.F[f].length)) {
    const n = x.F[f].filter(q => q[0] === "P1" && th.includes(q[1]) && !qLocked(q)).length;
    if (!n) continue;
    const per = t && t.sim && t.sim.sec ? t.sim.sec / t.sim.n : f === "qcm" ? 60 : (x.RATE[f] || 20);
    // en parties d'environ 40 questions (la taille du vrai contrôle s'il est connue), corrigées une par une
    const size = t && t.sim && t.sim.n ? t.sim.n : 40, parts = Math.max(1, Math.round(n / size)), pn = Math.ceil(n / parts);
    const k = blancNext(x, t, n, parts), sec = Math.round(pn * per), lab = "Examen blanc" + (t ? " " + t.label : "");
    return {label: parts > 1 ? `${lab} · partie ${k + 1}/${parts}` : lab, fmt: f, n, sec, themes: th, p1: true, parts, pn, k, tid: t ? t.id : "",
      txt: parts > 1 ? `${n} questions des QCM d'entraînement en ${parts} parties de ${pn}, chacune corrigée · ${Math.round(sec / 60)} min par partie`
        : `${n} questions des QCM d'entraînement, mélangées · ${Math.round(sec / 60)} min`};
  }
  return null;
}
// ordre mélangé gardé d'une partie à l'autre (pas de question en double entre les parties), remélangé après la dernière
function blancKey(x, tid){ return "kinesis-blanc-" + x.id + "-" + (tid || "libre") + "-" + (typeof SB_USER !== "undefined" && SB_USER ? SB_USER.id : "local"); }
function blancGet(x, tid){ try { return JSON.parse(localStorage.getItem(blancKey(x, tid))); } catch(e) { return null; } }
function blancNext(x, t, n, parts){ const st = blancGet(x, t ? t.id : ""); return st && st.n === n && st.parts === parts && st.next < parts ? st.next : 0; }
// ---- Résultats des examens blancs, pour toutes les matières : gardés dans mem._b (synchronisé comme le reste) ----
// mem._b = {t, [tid]: {n, parts, at, est0, rec, res: {numéro de partie: {pts, max, wrong: [clés des questions ratées], at}}}}
// Le pourcentage obtenu sert à recaler l'objectif du contrôle, et les erreurs à une série « erreurs de l'examen blanc ».
function blancStore(x){ if (!x.mem._b || typeof x.mem._b !== "object") x.mem._b = {t: 0}; return x.mem._b; }
function blancRecord(x, tid, k, parts, n, pts, max, wrong, est0){
  const B = blancStore(x), id = tid || "libre", now = Date.now();
  let r = B[id]; if (!r || k === 0 || r.n !== n || r.parts !== parts || r.rec) r = {n, parts, res: {}}; // partie 1 : nouvel examen blanc
  r.res[k] = {pts: Math.round(pts * 100) / 100, max, wrong, at: now}; r.at = now; if (est0 !== null && est0 !== undefined) r.est0 = est0;
  B[id] = r; B.t = now;
}
// examen blanc fait avant que le site garde les résultats : reconstitué d'après l'ordre des parties et les dernières réponses
function blancRebuild(x, id){
  let st = null; try { st = JSON.parse(localStorage.getItem("kinesis-blanc-" + x.id + "-" + id + "-" + (typeof SB_USER !== "undefined" && SB_USER ? SB_USER.id : "local"))); } catch(e) {}
  if (!st || !st.order || !st.next) return null;
  const pn = Math.ceil(st.n / st.parts), res = {};
  for (let k = 0; k < Math.min(st.next, st.parts); k++) {
    const ks = st.order.slice(k * pn, (k + 1) * pn), wrong = ks.filter(q => { const m = x.mem[q]; return !m || m.l === 0 || (m.l <= 1 && (m.k || m.n)); });
    res[k] = {pts: ks.length - wrong.length, max: ks.length, wrong, at: Date.now()};
  }
  const B = blancStore(x); B[id] = {n: st.n, parts: st.parts, res, at: Date.now(), rec: true}; B.t = Date.now();
  if (typeof scheduleSave === "function") scheduleSave(x);
  return B[id];
}
// bilan d'un examen blanc : pourcentage sur toutes les parties faites, erreurs, nombre de parties
function blancSum(x, tid){
  const id = tid || "libre", B = x.mem && x.mem._b;
  const r = (B && B[id] && B[id].res) ? B[id] : blancRebuild(x, id); if (!r) return null;
  const P = Object.values(r.res); if (!P.length) return null;
  const pts = P.reduce((a, b) => a + b.pts, 0), max = P.reduce((a, b) => a + b.max, 0);
  return {pct: max ? Math.max(0, pts / max * 100) : 0, done: P.length, parts: r.parts, wrong: [...new Set(P.flatMap(z => z.wrong))], est0: r.est0, at: r.at, rec: !!r.rec};
}
// série d'entraînement sur les erreurs de l'examen blanc
function blancErrors(x, tid){
  const B = blancSum(x, tid); if (!B || !B.wrong.length) return;
  S = x; let f = null, list = [];
  for (const ff of ["qcm", "vf", "open"].filter(ff => x.F[ff] && x.F[ff].length)) { const L = x.K[ff].map((k, i) => B.wrong.includes(k) ? i : -1).filter(i => i >= 0); if (L.length > list.length) { list = L; f = ff; } }
  if (!f) return; fmt = S.fmt = f; sim = null; go("subject"); start(shuffle(list), null);
}
// examen blanc lancé depuis un objectif (à l'approche du contrôle)
function blancLaunch(x, t){
  S = x; S.target = t.id; fmt = S.fmt = (blancConfig(x, t) || {}).fmt || fmt; go("subject"); $("simStart").click();
}
function simConfig(){
  const tb = S.TARGETS.find(x => x.id === S.target), b = blancConfig(S, tb && !tOff(S, tb) ? tb : null, fmt);
  if (b) return b;
  const t = S.TARGETS.find(x => x.id === S.target && x.sim);
  if (t) {
    const f = t.fmt || "vf";
    const avail = S.F[f].filter(q => targetThemes(t).includes(q[1]) && !qLocked(q)).length;
    const n = Math.min(t.sim.n, avail), sec = t.sim.sec ? Math.round(t.sim.sec * n / t.sim.n) : n * S.RATE[f];
    const known = !!t.sim.sec;
    return {label: "Simulation " + t.label, fmt: f, n, sec, themes: targetThemes(t),
      txt: `${n} questions · ${Math.round(sec/60)} min`};
  }
  if (S.id === "physio" && fmt === "qcm") {
    const nq = S.F.qcm.length, n = Math.min(60, nq);
    return {label: "Simulation du CT", fmt: "qcm", n, sec: n * 60, themes: Object.keys(S.THEMES), txt: `${n} questions · ${n} min`};
  }
  return null;
}
function renderSessCard(){
  if (S.sess && !fmtList(S).includes(S.sess.fmt)) clearSession(); // série dans un format qui n'existe plus
  const s = S.sess, card = $("sessCard");
  card.classList.toggle("hidden", !s);
  if (!s) return;
  const done = s.answers.filter(x => x !== null).length;
  const when = new Date(s.at).toLocaleString("fr-FR", {weekday:"long", hour:"2-digit", minute:"2-digit"});
  $("sessTxt").textContent = `${s.label || fmtName(s.fmt)} : ${done} réponse${done>1?"s":""} sur ${s.keys.length}${s.left != null ? `, ${Math.ceil(s.left/60)} min restantes` : ""} (mise en pause ${when}).`;
}
function essActive(){ const t = S.TARGETS.find(x => x.id === S.target); return !!(S.ESSSET && S.essOn && fmt === "open" && t && t.ess); }
function selected(){ const Q = items(), ess = essActive(); return Q.map((q,i) => i).filter(i => S.sel.has(Q[i][1]) && !qLocked(Q[i]) && (!ess || S.ESSSET.has(hkey(Q[i][2])))); }
function updCount(){
  const n = selected().length, lim = opts.count ? Math.min(n, opts.count) : n;
  $("selCount").textContent = !storeReady ? "Chargement de ta progression..." : `${lim} question${lim>1?"s":""}${n > lim ? ` sur ${n}` : ""}`;
  $("start").disabled = !storeReady || lim === 0;
  const avail = [...new Set(items().map(q => q[1]))], on = avail.filter(t => S.sel.has(t)).length;
  if ($("themesSum")) $("themesSum").textContent = on === avail.length ? `tous les thèmes (${avail.length})` : `${on} sur ${avail.length} sélectionné${on > 1 ? "s" : ""}`;
}
function seg(id, key, cast){
  $(id).querySelectorAll("button").forEach(b => b.onclick = () => {
    $(id).querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
    opts[key] = cast(b.dataset.v);
    if (key === "mode") $("modeHelp").textContent = opts.mode === "train" ? "Correction à chaque question" : "Chronométré, correction à la fin";
    updCount();
  });
}
seg("segMode","mode",String); seg("segCount","count",Number);
function sw(id, key){ $(id).onclick = () => { opts[key] = !opts[key]; $(id).classList.toggle("on", opts[key]); }; }
sw("swWeighted","weighted"); sw("swShuffle","shuffle"); sw("swVoice","voice");
$("focusBtn").onclick = () => { S.sel = new Set(S.FOCUS); renderSubject(); };

function shuffle(a){ for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
// Priorité stricte sur 24 h : d'abord les questions pas vues depuis 24 h (jamais vues comprises), dans l'ordre pondéré ;
// celles déjà vues dans les dernières 24 h ne passent qu'une fois toutes les autres tirées.
function seen24(qi){ const st = S.mem[S.K[fmt][qi]]; return !!(st && st.t && Date.now() - st.t < 24 * 36e5); }
function weightedOrder(list){
  return list.map(i => ({i, r: seen24(i) ? 1 : 0, k: -Math.log(1 - Math.random()) / weight(i)}))
    .sort((a,b) => a.r - b.r || a.k - b.k).map(o => o.i);
}

$("start").onclick = () => {
  let list = selected();
  const lim = opts.count ? Math.min(list.length, opts.count) : list.length;
  if (opts.shuffle) {
    // vraiment aléatoire : tirage dans toute la sélection, ordre mélangé
    // en mode priorité, l'ordre du tirage est gardé : les questions pas vues depuis 24 h d'abord (utile quand on arrête la série à la fin du bloc)
    list = opts.weighted ? weightedOrder(list).slice(0, lim) : shuffle(list).slice(0, lim);
  } else {
    // QCM, puis TD, puis CM : la série se remplit d'abord avec les QCM d'entraînement et s'affiche dans cet ordre
    const its = items(), byPart = {};
    for (const i of list) { const pt = (its[i] && its[i][0]) || "P9"; (byPart[pt] = byPart[pt] || []).push(i); }
    list = Object.keys(byPart).sort().flatMap(pt => opts.weighted ? weightedOrder(byPart[pt]) : shuffle(byPart[pt])).slice(0, lim);
    list.sort((a,b) => a-b);
  }
  sim = null;
  start(list, (fmt !== "open" && opts.mode === "exam") ? list.length * S.RATE[fmt] : null);
};
$("simStart").onclick = () => {
  const cfg = simConfig(); if (!cfg) return;
  fmt = S.fmt = cfg.fmt;
  const inT = S.F[fmt].map((q,i) => i).filter(i => cfg.themes.includes(S.F[fmt][i][1]) && (!cfg.p1 || S.F[fmt][i][0] === "P1"));
  // une simulation qui porte sur des cours Kinésis+ non accessibles : on propose Kinésis+ plutôt qu'un examen tronqué
  if (inT.some(i => qLocked(S.F[fmt][i]))) { if (typeof premiumOffer === "function") premiumOffer("contenu"); return; }
  const pool = inT;
  let list = shuffle(pool).slice(0, cfg.n);
  if (cfg.p1 && cfg.parts > 1) {
    const ks = keys(), byK = new Map(pool.map(i => [ks[i], i]));
    let st = blancGet(S, cfg.tid);
    if (!st || st.n !== cfg.n || st.parts !== cfg.parts || st.next >= cfg.parts || !st.order.every(k => byK.has(k)))
      st = {n: cfg.n, parts: cfg.parts, next: 0, order: shuffle(pool.slice()).map(i => ks[i])};
    try { localStorage.setItem(blancKey(S, cfg.tid), JSON.stringify(st)); } catch(e) {}
    list = st.order.slice(cfg.k * cfg.pn, (cfg.k + 1) * cfg.pn).map(k => byK.get(k));
  }
  sim = {label: cfg.label, blanc: cfg.p1 ? {tid: cfg.tid, k: cfg.k, parts: cfg.parts, n: cfg.n} : null};
  start(list, cfg.sec);
};
// ---- chronomètre (mode examen et simulations uniquement)
function startTimer(sec){ stopTimer(); T = {left: sec, end: Date.now() + sec*1000, iv: setInterval(tick, 1000)}; tick(); }
function tick(){
  if (!T) return;
  const left = T.iv ? Math.max(0, Math.round((T.end - Date.now())/1000)) : T.left;
  T.left = left;
  $("clock").textContent = `${String(Math.floor(left/60)).padStart(2,"0")}:${String(left%60).padStart(2,"0")}`;
  $("clock").classList.toggle("late", left < 300);
  if (left <= 0 && T.iv) { stopTimer(); finish(true); }
}
function pauseTimer(){ if (T && T.iv) { T.left = Math.max(0, Math.round((T.end - Date.now())/1000)); clearInterval(T.iv); T.iv = null; } }
function resumeTimer(){ if (T && !T.iv) { T.end = Date.now() + T.left*1000; T.iv = setInterval(tick, 1000); tick(); } }
function stopTimer(){ if (T && T.iv) clearInterval(T.iv); T = null; }
// ---- pause et reprise
function saveSession(){
  if (!S || !deck.length || view !== "quiz") return;
  if (T && T.iv) T.left = Math.max(0, Math.round((T.end - Date.now())/1000));
  S.sess = {fmt, keys: deck.map(qi => keys()[qi]), answers, luck, base, cur, mode: opts.mode, label: sim ? sim.label : null, blanc: sim && sim.blanc || null, left: T ? T.left : null, at: Date.now()};
  scheduleSave(S);
}
function clearSession(){ if (S && S.sess) { S.sess = null; scheduleSave(S); } }
function setPaused(p){
  paused = p;
  $("quizCard").classList.toggle("paused", p);
  $("pauseOverlay").classList.toggle("hidden", !p);
  $("pauseBtn").textContent = p ? "Reprendre" : "Pause";
  if (p) { pauseTimer(); saveSession(); voiceStop(); $("pauseTime").textContent = T ? `Temps restant : ${Math.ceil(T.left/60)} min.` : ""; }
  else { resumeTimer(); }
}
$("pauseBtn").onclick = () => setPaused(!paused);
$("pauseResume").onclick = () => setPaused(false);
$("pauseQuit").onclick = () => { saveSession(); flush(S); setPaused(false); pauseTimer(); go("subject"); };
$("sessResume").onclick = () => {
  const s = S.sess; if (!s) return; histDone = {};
  if (!fmtList(S).includes(s.fmt)) { clearSession(); renderSubject(); return; }
  fmt = S.fmt = s.fmt;
  const idx = {}; keys().forEach((k,i) => idx[k] = i);
  const keep = s.keys.map((k,i) => idx[k] !== undefined ? i : -1).filter(i => i >= 0);
  if (!keep.length) { clearSession(); renderSubject(); return; }
  if (keep.some(i => qLocked(items()[idx[s.keys[i]]]))) { if (typeof premiumOffer === "function") premiumOffer("contenu"); return; } // série avec des questions Kinésis+ non accessibles
  opts.mode = s.mode || opts.mode;
  sim = s.label ? {label: s.label, blanc: s.blanc || null} : null;
  deck = keep.map(i => idx[s.keys[i]]); answers = keep.map(i => s.answers[i]); luck = keep.map(i => !!s.luck[i]); base = keep.map(i => s.base[i]);
  cur = Math.min(s.cur || 0, deck.length - 1);
  T = null; if (s.left != null) startTimer(s.left);
  $("clock").classList.toggle("hidden", !T);
  buildGrid(); go("quiz"); setPaused(false); render(); voiceStart();
};
$("sessDrop").onclick = () => { clearSession(); renderSubject(); };
let resetArmed = false;
$("reset").onclick = () => {
  const rb = $("reset"), lbl = rb.lastChild;
  if (!resetArmed) { resetArmed = true; rb.classList.add("armed"); lbl.textContent = "Confirmer l'effacement"; $("resetMsg").textContent = `Toute ta progression en ${S.name} (${fmtName(fmt)}) sera effacée.`; setTimeout(() => { resetArmed = false; rb.classList.remove("armed"); lbl.textContent = "Remettre à zéro"; $("resetMsg").textContent = ""; }, 4000); return; }
  resetArmed = false; rb.classList.remove("armed"); lbl.textContent = "Remettre à zéro"; for (const k of keys()) delete S.mem[k]; scheduleSave(S); renderSubject(); $("resetMsg").textContent = "Progression remise à zéro.";
};

// ================= Série =================
const examMode = () => sim ? true : (fmt !== "open" && opts.mode === "exam");
function start(list, timerSec){
  deck = list; answers = new Array(deck.length).fill(null); luck = new Array(deck.length).fill(false);
  histDone = {};
  base = deck.map(qi => { const m = S.mem[keys()[qi]]; return m ? {...m} : null; }); cur = 0;
  stopTimer(); if (timerSec) startTimer(timerSec);
  $("clock").classList.toggle("hidden", !T);
  buildGrid(); go("quiz"); setPaused(false); render(); saveSession(); voiceStart();
}
function render(){
  const q = items()[deck[cur]];
  $("qnum").textContent = `Question ${cur+1} sur ${deck.length}`;
  // sur téléphone, chaque nouvelle question repart du haut de la page (pas quand on corrige la même question)
  if (render.lastQ !== deck[cur] && window.innerWidth <= 700) window.scrollTo({top: 0, behavior: "instant"});
  render.lastQ = deck[cur];
  $("qtheme").textContent = S.THEMES[q[1]];
  $("prog").style.width = ((cur+1)/deck.length*100) + "%";
  $("qtext").textContent = q[2];
  { const so = $("qsrc"); if (so) so.textContent = qSource(q); }
  { const im = $("qimg"), src = qImg(q); im.classList.toggle("hidden", !src); if (src) im.src = src; else im.removeAttribute("src"); }
  $("askBox").innerHTML = ""; $("fb").innerHTML = "";
  if (fmt === "vf") renderVF(q); else if (fmt === "qcm") renderMCQ(q); else renderOpen(q);
  // bouton au pif (pas pour les questions ouvertes)
  const lb = $("luckBtn"), res = resultOf(cur), locked = isLocked();
  $("luckRow").classList.toggle("hidden", fmt === "open");
  lb.classList.toggle("on", luck[cur]);
  lb.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg><span>${luck[cur] ? "Au pif" : "Je réponds au pif"}</span>${luck[cur] && !locked ? '<span class="lk-x">×</span>' : ""}`;
  lb.disabled = res === "nsp" || locked;
  lb.classList.toggle("hidden", locked && !luck[cur]);
  lb.title = locked ? "" : luck[cur] ? "Annuler : je suis sûr de ma réponse" : "À cocher avant de répondre si tu n'es pas sûr : une bonne réponse compte dans le score, mais la question reviendra";
  $("luckNote").textContent = luck[cur] && locked ? (res === "ok" ? "Juste, mais elle reviendra" : "Elle reviendra") : "";
  $("hist").textContent = "";
  $("prev").disabled = cur === 0;
  $("next").textContent = cur === deck.length-1 ? "Voir le bilan" : "Suivante";
  $("live").textContent = liveText();
  updGrid();
  renderReportLink();
}
function isLocked(){
  const a = answers[cur];
  if (examMode()) return false;
  if (fmt === "vf") return a !== null;
  if (fmt === "qcm") return !!(a && a.done);
  return !!(a && a.shown);
}
function liveText(){
  const done = answers.map((a,i) => resultOf(i)).filter(r => r !== null).length;
  if (examMode()) return `${done} répondue${done>1?"s":""}`;
  if (fmt === "open") return `${done} auto-évaluée${done>1?"s":""}`;
  return `Note : ${fr(totalPoints())} / ${done}`;
}
function totalPoints(){
  let p = 0;
  answers.forEach((a,i) => {
    const q = items()[deck[i]];
    if (fmt === "vf") { if (a===null||a===2) return; p += a===q[3] ? 1 : -1; }
    else if (fmt === "qcm") { if (!a || a.nsp || !a.sel.length) return; if (!examMode() && !a.done) return; p += mcqScore(q, a.sel); }
  });
  return p;
}
// ---- Vrai / Faux
function renderVF(q){
  const a = answers[cur], locked = isLocked();
  const box = $("answers"); box.className = "answers"; box.innerHTML = "";
  for (const v of [1,0,2]) {
    const b = document.createElement("button"); b.className = "ans" + (v===2 ? " nsp" : ""); b.textContent = LABEL[v];
    if (a === v) b.classList.add("sel");
    if (locked) { b.disabled = true; if (v === q[3]) b.classList.add("good"); else if (a === v && v !== 2) b.classList.add("bad"); }
    b.onclick = () => answerVF(v);
    box.appendChild(b);
  }
  if (locked) {
    const good = LABEL[q[3]];
    const fix = examMode() ? "" : `<button class="linkbtn fb-fix" type="button" id="vfFixBtn">Mal compris ou mauvais clic ? Compter comme juste</button>`;
    $("fb").innerHTML = a === 2 ? `<div class="fb nsp"><b>Ne sait pas (0). Réponse correcte : ${good}</b>${esc(q[4])}${fix}</div>`
      : a === q[3] ? `<div class="fb ok"><b>Bonne réponse (+1) : ${good}${luck[cur] ? ", au pif : elle reviendra" : ""}</b>${esc(q[4])}</div>`
      : `<div class="fb ko"><b>Réponse incorrecte (-1). Réponse correcte : ${good}</b>${esc(q[4])}${fix}</div>`;
    if ($("vfFixBtn")) $("vfFixBtn").onclick = vfFix;
    renderAsk($("askBox"), deck[cur]);
  }
}
// La voix a mal compris ou mauvais clic : on remplace la réponse par la bonne (progression et note recalculées)
function vfFix(){
  if (fmt !== "vf" || !isLocked() || examMode()) return false;
  const q = S.F.vf[deck[cur]]; if (answers[cur] === q[3]) return false;
  answers[cur] = q[3]; luck[cur] = false;
  commit(cur); render(); return true;
}
// ---- QCM 5 propositions
function renderMCQ(q){
  const a = answers[cur] || {sel:[], nsp:false, done:false}, locked = isLocked();
  const box = $("answers"); box.className = "props"; box.innerHTML = "";
  q[3].forEach((txt, j) => {
    const b = document.createElement("button"); b.className = "prop";
    const on = a.sel.includes(j), right = q[4].includes(j);
    if (on) b.classList.add("sel");
    if (locked) { b.disabled = true; if (right && on) b.classList.add("good"); else if (right) b.classList.add("missed"); else if (on) b.classList.add("bad"); }
    b.innerHTML = `<span class="box">${LET[j]}</span><span>${esc(txt)}</span>${locked ? `<span class="mark">${right ? (on ? "juste, cochée" : "juste, oubliée") : (on ? "fausse, cochée" : "")}</span>` : ""}`;
    b.onclick = () => {
      if (isLocked()) return;
      const cur_ = answers[cur] || {sel:[], nsp:false, done:false};
      cur_.nsp = false;
      cur_.sel = cur_.sel.includes(j) ? cur_.sel.filter(x => x !== j) : [...cur_.sel, j].sort();
      answers[cur] = cur_;
      if (examMode()) commit(cur);
      render();
    };
    box.appendChild(b);
  });
  const act = document.createElement("div"); act.className = "row"; act.style.marginTop = "10px";
  if (!locked) {
    const nsp = document.createElement("button"); nsp.className = "btn" + (a.nsp ? " primary" : ""); nsp.textContent = a.nsp ? "Ne sait pas : oui" : "Je ne sais pas";
    nsp.onclick = () => answerMCQnsp();
    act.appendChild(nsp);
    {
      const val = document.createElement("button"); val.className = "btn primary"; val.textContent = "Valider";
      val.disabled = !a.sel.length; if (examMode()) val.textContent = "Valider et suivante";
      val.onclick = () => validateMCQ();
      act.appendChild(val);
    }
    const hint = document.createElement("span"); hint.className = "small muted"; hint.textContent = "Une ou plusieurs réponses justes.";
    act.appendChild(hint);
  }
  box.appendChild(act);
  if (locked) {
    const goodTxt = q[4].map(j => LET[j]).join(", ");
    if (a.nsp) $("fb").innerHTML = `<div class="fb nsp"><b>Ne sait pas (0). Bonnes réponses : ${goodTxt}</b>${esc(q[5])}</div>`;
    else {
      const s = mcqScore(q, a.sel), r = resultOf(cur);
      $("fb").innerHTML = `<div class="fb ${r === "ok" ? "ok" : r === "partial" ? "nsp" : "ko"}"><b>${r === "ok" ? "Tout juste" : r === "partial" ? "Partiellement juste" : "Raté"} : ${s >= 0 ? "+" : ""}${fr(s)} point. Bonnes réponses : ${goodTxt}</b>${esc(q[5])}</div>`;
    }
    renderAsk($("askBox"), deck[cur]);
  }
}
// ---- Questions ouvertes
function renderOpen(q){
  const a = answers[cur] || (answers[cur] = {text:"", shown:false, self:null, ai:null});
  const box = $("answers"); box.className = "openq"; box.innerHTML = schemaHtml(q);
  const ta = document.createElement("textarea"); ta.className = "answer"; ta.rows = 7;
  ta.placeholder = schemaHtml(q) ? "Écris une légende par numéro : 1. ... 2. ... 3. ..." : "Rédige ta réponse comme à l'écrit : phrases courtes, mots clés, valeurs chiffrées, exemples.";
  ta.value = a.text; ta.oninput = () => { a.text = ta.value; };
  ta.addEventListener("keydown", e => e.stopPropagation());
  box.appendChild(ta); figHydrate(box);
  const act = document.createElement("div"); act.className = "row"; act.style.marginTop = "10px";
  if (sampleFn && !sampleOff && !EXTERNAL_AI) {
    const c = document.createElement("button"); c.className = "btn primary"; c.textContent = a.ai ? "Recorriger avec Claude" : "Faire corriger par Claude";
    c.onclick = () => gradeOpen(q, a, c); act.appendChild(c);
  } else if (extOn()) {
    const c = document.createElement("button"); c.className = "btn primary"; c.textContent = "Faire corriger par Claude (nouvel onglet)";
    c.onclick = () => {
      if (!a.text.trim()) { $("aiOut").innerHTML = `<p class="small muted">Écris d'abord ta réponse.</p>`; return; }
      $("aiOut").innerHTML = "";
      openClaude(`Tu corriges la copie d'un étudiant de L1 STAPS (${S.name.toLowerCase()}) pour un contrôle écrit à questions ouvertes. Le corrigé type est tiré de son cours : corrige uniquement par rapport à lui, sans pénaliser une formulation différente si l'idée est juste, et signale toute erreur scientifique.

Question : ${q[2]}
Éléments attendus (corrigé type) :
${q[3].map((k,i) => `${i+1}. ${k}`).join("\n")}

Copie de l'étudiant :
"""${a.text.slice(0, 3500)}"""

Procède en deux temps, pour m'aider à retrouver moi-même ce que j'ai oublié :
1. D'abord, pour chaque élément important du corrigé absent ou incomplet dans ma copie (3 au maximum, les plus importants), pose-moi une relance courte : une question ou un indice qui me met sur la piste, sans jamais donner la réponse (par exemple « Que se passe-t-il pour le calcium à la fin de la contraction ? »). Signale aussi d'une phrase toute erreur scientifique, sans la corriger. Puis arrête-toi et attends ma réponse.
2. Quand j'ai répondu, donne : une note sur 20 de ma copie de départ, ce que j'ai retrouvé grâce aux relances, ce qui manque encore (avec la bonne réponse cette fois), les erreurs corrigées, et un conseil pour améliorer la copie.
Si je n'ai rien oublié, passe directement à l'étape 2. Réponds en français, sans tiret long, de façon brève.`, $("aiOut"));
      render();
    };
    act.appendChild(c);
  }
  const sh = document.createElement("button"); sh.className = "btn"; sh.textContent = a.shown ? "Corrigé affiché" : "Voir le corrigé type";
  sh.disabled = a.shown; sh.onclick = () => { a.shown = true; render(); };
  act.appendChild(sh); box.appendChild(act);
  const out = document.createElement("div"); out.id = "aiOut"; box.appendChild(out);
  if (a.ai) out.innerHTML = aiHtml(a.ai);
  if (a.shown) {
    $("fb").innerHTML = `${copieHtml(q)}<div class="fb ok"><b>Corrigé type : éléments attendus</b><ul class="kp">${q[3].map(k => `<li>${esc(k)}</li>`).join("")}</ul></div>
      <div class="selfeval"><label class="small" for="selfNote"><b>Ta note :</b></label>
      <input id="selfNote" type="text" inputmode="decimal" maxlength="5" placeholder="?" autocomplete="off" value="${typeof a.note === "number" ? fr(a.note) : ""}"><span class="small">/ 20</span>
      <span class="small muted" id="selfCat">${typeof a.note === "number" ? (a.self === "ok" ? "comptée comme sue" : a.self === "partial" ? "comptée à moitié" : "comptée comme pas sue") : "Compare avec le corrigé et mets-toi une note, puis Entrée"}</span></div>`;
    const ni = $("selfNote");
    const setNote = () => { const v = parseFloat(String(ni.value).replace(",", ".")); if (isNaN(v)) return;
      a.note = Math.max(0, Math.min(20, Math.round(v * 2) / 2)); a.self = noteCat(a.note); commit(cur); render(); };
    ni.onchange = setNote; ni.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); setNote(); } };
    renderAsk($("askBox"), deck[cur]);
  }
}
async function gradeOpen(q, a, btn){
  if (!a.text.trim()) { $("aiOut").innerHTML = `<p class="small muted">Écris d'abord ta réponse.</p>`; return; }
  btn.disabled = true; $("aiOut").innerHTML = `<p class="thinking">Claude corrige ta copie...</p>`;
  const prompt = `Tu corriges la copie d'un étudiant de L1 (physiologie de l'exercice) pour un contrôle écrit à questions ouvertes.
Question : ${q[2]}
Éléments attendus (corrigé type) :
${q[3].map((k,i) => `${i+1}. ${k}`).join("\n")}

Copie de l'étudiant :
"""${a.text.slice(0, 6000)}"""

Corrige avec bienveillance mais exigence, uniquement par rapport au corrigé type (ne pénalise pas une formulation différente si l'idée est juste ; signale toute erreur scientifique).
Aide aussi l'étudiant à retrouver lui-même ce qu'il a oublié : pour les éléments importants absents (3 au maximum), écris une relance courte, une question ou un indice qui le met sur la piste sans donner la réponse.
Réponds uniquement avec un objet JSON : {"note": nombre de 0 à 20, "relances": [questions-indices sans la réponse, liste vide si rien ne manque], "acquis": [éléments du corrigé présents, formulés court], "manquants": [éléments absents ou incomplets], "erreurs": [erreurs ou confusions, liste vide si aucune], "conseil": "une ou deux phrases pour améliorer la copie"}. Français, sans tiret long.`;
  try {
    const r = await sampleFn.json(prompt, {cache: false});
    if (!r || typeof r.note !== "number") throw {code: "invalid_json"};
    a.ai = r;
    if (typeof a.note !== "number") { a.note = Math.max(0, Math.min(20, Math.round(r.note * 2) / 2)); a.self = noteCat(a.note); }
    a.shown = !(r.relances && r.relances.length); commit(cur);
  } catch(e) {
    if (e && ["not_granted","sampling_disabled","not_declared","capability_disabled","capability_removed"].includes(e.code)) { sampleOff = true; }
    a.aiErr = e && e.code === "rate_limited" ? "Limite atteinte : réessaie dans un moment." : "La correction n'a pas pu arriver. Réessaie, ou utilise le corrigé type.";
  }
  render();
  if (a.aiErr && !a.ai) { $("aiOut").innerHTML = `<p class="msg err">${a.aiErr}</p>`; a.aiErr = null; }
}
function aiHtml(r){
  const li = arr => (arr && arr.length) ? `<ul>${arr.map(x => `<li>${esc(String(x))}</li>`).join("")}</ul>` : `<p class="small muted">Aucun.</p>`;
  return `<div class="aicor"><div class="row" style="justify-content:space-between"><b>Correction de Claude</b><span class="note20">${fr(Math.max(0,Math.min(20,r.note)),1)} / 20</span></div>
    ${(r.relances && r.relances.length) ? `<div class="relances"><span class="small"><b>Avant de regarder ce qui manque, essaie de répondre :</b></span>${li(r.relances)}<p class="small muted">Complète ta réponse au-dessus puis clique sur « Recorriger avec Claude ».</p></div>` : ""}
    <div class="cols"><div><span class="small ok-t">Acquis</span>${li(r.acquis)}</div><details class="manq"><summary class="small ko-t">Manquants (à ouvrir après les relances)</summary>${li(r.manquants)}</details></div>
    ${(r.erreurs && r.erreurs.length) ? `<div><span class="small ko-t">Erreurs</span>${li(r.erreurs)}</div>` : ""}
    ${r.conseil ? `<p class="small"><b>Conseil :</b> ${esc(String(r.conseil))}</p>` : ""}</div>`;
}
function esc(s){ return String(s).replace(/[&<>]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[c])); }
function toggleLuck(){
  if (fmt === "open" || resultOf(cur) === "nsp") return;
  luck[cur] = !luck[cur];
  if (resultOf(cur) !== null && (fmt !== "qcm" || examMode() || answers[cur].done)) commit(cur);
  render();
}
// ---- réponse et passage automatique à la question suivante
let autoT = null;
function autoNext(){
  if (!opts.auto || !examMode()) return; // en entraînement : pas de passage automatique
  clearTimeout(autoT);
  const i = cur, r = resultOf(i);
  const delay = 250;
  autoT = setTimeout(() => {
    if (view !== "quiz" || paused || cur !== i) return;
    if (cur < deck.length - 1) { cur++; saveSession(); render(); } else finish();
  }, delay);
}
function answerVF(v){
  if (fmt !== "vf" || isLocked() || paused) return;
  answers[cur] = v; if (v === 2) luck[cur] = false;
  commit(cur); render(); autoNext();
}
function answerMCQnsp(){
  if (fmt !== "qcm" || isLocked() || paused) return;
  answers[cur] = {sel:[], nsp:true, done: !examMode()}; luck[cur] = false;
  commit(cur); render(); autoNext();
}
function validateMCQ(){
  if (fmt !== "qcm" || isLocked() || paused) return;
  const x = answers[cur]; if (!x || !x.sel.length) return;
  x.done = true; commit(cur); render(); autoNext();
}
function buildGrid(){
  const g = $("grid"); g.innerHTML = "";
  deck.forEach((_,i) => { const b=document.createElement("button"); b.textContent=i+1; b.onclick=()=>{cur=i;render();}; g.appendChild(b); });
}
function updGrid(){
  [...$("grid").children].forEach((b,i) => {
    b.className = i===cur ? "cur" : "";
    const r = resultOf(i); if (r === null) return;
    if (fmt === "qcm" && !examMode() && !answers[i].done) return;
    if (examMode()) { b.classList.add("a"); return; }
    b.classList.add(r === "nsp" ? "n" : r === "partial" ? "n" : r === "ok" ? (luck[i] ? "l" : "g") : "k");
  });
}

// ================= Bilan =================
function finish(timeUp){
  if (typeof blocRecord === "function") blocRecord(); // série arrêtée avant la fin du bloc : on mesure quand même le rythme
  stopTimer(); voiceStop(); setPaused(false); clearSession();
  const per = {}, review = []; let g=0,k=0,n=0,p=0,part=0,blank=0, pts=0, ptsPos=0, mxAll=0, mxAns=0;
  deck.forEach((qi,i) => {
    const q = items()[qi], a = answers[i], mx = fmt === "qcm" ? mcqMax(q) : 1;
    mxAll += mx;
    let r = resultOf(i);
    if (fmt === "qcm" && r !== null && r !== "nsp" && !examMode() && !a.done) r = null; // non validée
    if (r === null) { blank++; return; }
    const t = per[q[1]] || (per[q[1]] = {g:0,k:0,n:0,p:0,part:0,pts:0,c:0,mx:0});
    t.c++; t.mx += mx; mxAns += mx;
    if (r === "nsp") { n++; t.n++; review.push(i); }
    else if (r === "ok") { g++; t.g++; if (luck[i]) { p++; t.p++; review.push(i); } }
    else if (r === "partial") { part++; t.part++; review.push(i); }
    else { k++; t.k++; review.push(i); }
    if (fmt === "vf") { const v = r === "ok" ? 1 : r === "ko" ? -1 : 0; pts += v; t.pts += v; }
    if (fmt === "qcm" && !a.nsp) { const v = mcqScore(q, a.sel); pts += v; t.pts += v; ptsPos += mcqPositive(q, a.sel); }
    if (fmt === "open") { const ov = openVal(i); const v = ov !== null ? ov : r === "ok" ? 1 : r === "partial" ? 0.5 : 0; pts += v; t.pts += v; }
  });
  const tot = sim ? mxAll : mxAns;
  $("score").textContent = tot ? `${fr(pts)} / ${fr(tot)}` : "Aucune réponse";
  $("score20").textContent = tot ? `soit ${fr(Math.max(pts,0)/tot*20,1)} / 20` + (fmt === "qcm" ? ` (sans points négatifs : ${fr(ptsPos/tot*20,1)} / 20)` : "") : "";
  const blankTxt = !blank ? "" : ` · ${blank} sans réponse${sim ? " (0 point)" : " (non comptée" + (blank > 1 ? "s" : "") + ")"}`;
  $("scoreDetail").textContent = (timeUp ? "Temps écoulé ! " : "") + (fmt === "open"
    ? `${g} sue${g>1?"s":""}, ${part} à moitié, ${k} pas sue${k>1?"s":""}`
    : `${g} juste${g>1?"s":""}${p ? ` (dont ${p} au pif)` : ""}${fmt === "qcm" && part ? `, ${part} partielle${part>1?"s":""}` : ""}, ${k} fausse${k>1?"s":""}${n ? `, ${n} « ne sais pas »` : ""}`) + blankTxt;
  $("thHead").innerHTML = fmt === "open" ? `<th>Thème</th><th class="n">Sues</th><th class="n">À moitié</th><th class="n">Pas sues</th><th class="n">Note</th>`
    : `<th>Thème</th><th class="n">Justes</th><th class="n">Au pif</th>${fmt === "qcm" ? `<th class="n">Partielles</th>` : ""}<th class="n">Fausses</th><th class="n">NSP</th><th class="n">Points</th>`;
  $("byTheme").innerHTML = Object.keys(S.THEMES).filter(t => per[t]).map(t => {
    const r = per[t];
    return fmt === "open" ? `<tr><td>${S.THEMES[t]}</td><td class="n">${r.g}</td><td class="n">${r.part}</td><td class="n">${r.k}</td><td class="n">${fr(r.pts)} / ${r.c}</td></tr>`
      : `<tr><td>${S.THEMES[t]}</td><td class="n">${r.g}</td><td class="n">${r.p}</td>${fmt === "qcm" ? `<td class="n">${r.part}</td>` : ""}<td class="n">${r.k}</td><td class="n">${r.n}</td><td class="n">${fr(r.pts)} / ${fr(r.mx)}</td></tr>`;
  }).join("");
  $("errors").innerHTML = review.length ? review.map(i => {
    const qi = deck[i], q = items()[qi], a = answers[i];
    let body = "";
    if (fmt === "vf") body = `<div class="small">Ta réponse : ${LABEL[a]}${luck[i] && a===q[3] ? " (juste, au pif)" : ""}. <b>Réponse correcte : ${LABEL[q[3]]}</b></div><div class="small muted">${esc(q[4])}</div>`;
    else if (fmt === "qcm") body = `<ul class="small plist">${q[3].map((t,j) => `<li class="${q[4].includes(j) ? "r" : ""}${a.sel.includes(j) ? " c" : ""}">${LET[j]}. ${esc(t)}${q[4].includes(j) ? " ✓" : ""}${a.sel.includes(j) ? " (cochée)" : ""}</li>`).join("")}</ul><div class="small">${a.nsp ? "Ne sait pas." : `Points : ${fr(mcqScore(q,a.sel))}.`} <b>Bonnes réponses : ${q[4].map(j => LET[j]).join(", ")}</b>${luck[i] ? " (au pif)" : ""}</div><div class="small muted">${esc(q[5])}</div>`;
    else body = `${copieHtml(q)}<div class="small muted">Éléments attendus :</div><ul class="small kp">${q[3].map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
    return `<div class="err"><span class="tag">${S.THEMES[q[1]]}</span><div class="q">${esc(q[2])}</div>${qImg(q) ? `<img class="qimg" src="${qImg(q)}" alt="Schéma">` : ""}${body}<button class="btn ghost small" data-ask="${qi}">Poser une question sur ce point</button><div data-askbox="${qi}"></div></div>`;
  }).join("") : `<div class="empty">${blank === deck.length ? "Aucune question répondue dans cette série." : "Rien à revoir. Bravo !"}</div>`;
  $("errors").querySelectorAll("[data-ask]").forEach(b => b.onclick = () => { b.remove(); renderAsk($("errors").querySelector(`[data-askbox="${b.dataset.ask}"]`), +b.dataset.ask); });
  const redo = review.map(i => deck[i]);
  $("redoErr").disabled = redo.length === 0;
  $("redoErr").onclick = () => { sim = null; start(shuffle(redo.slice()), (fmt !== "open" && opts.mode === "exam") ? redo.length * S.RATE[fmt] : null); };
  // examen blanc en parties : la partie est faite, on passe à la suivante (ou on remélange après la dernière)
  const bl = sim && sim.blanc, nb = $("blancNext");
  if (bl) { const st = blancGet(S, bl.tid); if (st && st.next === bl.k) { st.next = bl.k + 1; try { localStorage.setItem(blancKey(S, bl.tid), JSON.stringify(st)); } catch(e) {} }
    // résultat de la partie : pour recaler l'objectif et revoir les erreurs (toutes les matières)
    const tg = S.TARGETS.find(x => x.id === bl.tid), all = Object.keys(S.THEMES);
    const est0 = tg && tg.score && typeof scoreData === "function" ? scoreData(S, tg, new Set(tg.themes === "all" ? all : tg.themes.filter(z => all.includes(z))), true).est : null;
    blancRecord(S, bl.tid, bl.k, bl.parts, bl.n || deck.length, Math.max(0, pts), mxAll, review.map(i => keys()[deck[i]]), est0);
    const B = blancSum(S, bl.tid);
    if (B && B.done > 1) $("scoreDetail").textContent += ` · Examen blanc, ${B.done} partie${B.done > 1 ? "s" : ""} sur ${B.parts} : ${Math.round(B.pct)} % au total`;
  }
  nb.classList.toggle("hidden", !(bl && bl.k + 1 < bl.parts));
  if (bl && bl.k + 1 < bl.parts) { nb.textContent = `Partie ${bl.k + 2}/${bl.parts}`; nb.onclick = () => { const t = S.TARGETS.find(x => x.id === bl.tid); S.target = bl.tid || null; sim = null; go("subject"); $("simStart").click(); }; }
  flush(S); go("result");
}
$("luckBtn").onclick = toggleLuck;
$("prev").onclick = () => { if (cur>0){cur--;render();} };
$("next").onclick = () => { if (cur < deck.length-1){cur++; saveSession(); render();} else finish(); };
$("finish").onclick = () => finish();
$("again").onclick = () => { sim = null; go("subject"); };
document.addEventListener("keydown", e => {
  if (view !== "quiz" || e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;
  if (e.key === " " && e.target === document.body) { e.preventDefault(); setPaused(!paused); return; }
  if (paused) return;
  const k = e.key.toLowerCase();
  if (fmt === "vf") { const m = {v:1, f:0, n:2}; if (k in m) { answerVF(m[k]); return; } }
  if (fmt === "qcm" && "abcde".includes(k) && k.length === 1) { const bs = $("answers").querySelectorAll(".prop"); bs["abcde".indexOf(k)] && bs["abcde".indexOf(k)].click(); return; }
  if (k === "enter" && fmt === "qcm") { validateMCQ(); return; }
  if (k === "p") toggleLuck();
  else if (e.key === "ArrowRight") $("next").click(); else if (e.key === "ArrowLeft") $("prev").click();
});
window.addEventListener("pagehide", () => { if (view === "quiz") saveSession(); Object.values(SUBJECTS).forEach(x => { if (fmtList(x).length) { lsSave(x); flush(x); } }); });
/*EXTRAS*/
/*ASK*/
renderView(); setSave(); initStore().then(restoreRoute, restoreRoute); initSample();
