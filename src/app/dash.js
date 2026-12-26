// ================= Historique quotidien (pour le tableau de bord) =================
// Stocké dans mem._h : { "AAAA-MM-JJ": {a: réponses, c: bonnes réponses, m: questions maîtrisées en fin de journée} }
let histDone = {};
function dayKey(d){ d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"); }
function histOf(x){ if (!x.mem._h || typeof x.mem._h !== "object") x.mem._h = {}; return x.mem._h; }
function histRecord(i, res){
  const h = histOf(S), d = dayKey(), prev = histDone[i];
  if (prev && h[prev.d]) { h[prev.d].a = Math.max(0, (h[prev.d].a||0) - 1); h[prev.d].c = Math.max(0, (h[prev.d].c||0) - prev.v); }
  if (res !== null) { const v = res === "ok" && !luck[i] ? 1 : 0; const e = h[d] || (h[d] = {a:0, c:0}); e.a = (e.a||0) + 1; e.c = (e.c||0) + v; histDone[i] = {d, v}; }
  else delete histDone[i];
  (h[d] || (h[d] = {a:0, c:0})).m = summary(S).m;
  const ds = Object.keys(h).filter(k => /^\d{4}-/.test(k)).sort();
  if (ds.length > 400) ds.slice(0, ds.length - 400).forEach(k => delete h[k]);
}

// ================= Tableau de bord de l'accueil =================
const DASH_COL = {m: "var(--ok)", p: "var(--accent)", w: "var(--warn)", u: "var(--line)"};
function dashDays(n){ const out = []; const t = new Date(); t.setHours(12,0,0,0); for (let i = n-1; i >= 0; i--) { const d = new Date(t); d.setDate(t.getDate() - i); out.push(dayKey(d)); } return out; }
function dashBefore(k, n){ const [y, m, d] = k.split("-").map(Number); const t = new Date(y, m-1, d, 12); t.setDate(t.getDate() - n); return dayKey(t); }
function dashSince(D, n){ // les n derniers jours, en partant de 2 jours avant le premier jour de révision
  const first = Object.keys(D.act).filter(d => D.act[d].a > 0).sort()[0] || dayKey();
  return dashDays(n).filter(d => d >= dashBefore(first, 2));
}
function dashFmtDay(k){ const [y,m,d] = k.split("-").map(Number); return new Date(y, m-1, d).toLocaleDateString("fr-FR", {day: "numeric", month: "short"}); }
function dashData(){
  const live = Object.values(SUBJECTS).filter(x => fmtList(x).length && modOn(x.id));
  let m=0,p=0,w=0,u=0,total=0,g=0,tries=0,answersAll=0;
  const act = {}, weak = [];
  for (const x of live) {
    const sm = summary(x); m+=sm.m; p+=sm.p; w+=sm.w; u+=sm.u; total+=sm.total;
    // forces et faiblesses : chaque question compte une fois, avec ta dernière réponse dessus
    // (niveau >= 2 = dernière réponse juste et pas au hasard ; une erreur, un « je ne sais pas » ou un coup de chance le font retomber)
    const th = {};
    for (const f of fmtList(x)) {
      x.F[f].forEach((q, i) => {
        if (qLocked(q)) return;
        const t = q[1], o = th[t] || (th[t] = {c:0, n:0, N:0}); o.N++;
        const st = x.mem[x.K[f][i]]; if (!st) return;
        const tr = (st.g||0) + (st.k||0) + (st.p||0) + (st.n||0);
        g += st.g||0; tries += tr; answersAll += st.s||0;
        if (tr) { o.n++; if ((st.l || 0) >= 2) o.c++; }
      });
    }
    for (const t in th) if (th[t].n >= 3) weak.push({x, t, ...th[t], ...wilson(th[t].c, th[t].n)});
    const h = x.mem._h || {};
    for (const d in h) if (/^\d{4}-/.test(d)) { const e = act[d] || (act[d] = {a:0, c:0}); e.a += h[d].a||0; e.c += h[d].c||0; }
  }
  // points faibles : anatomie seulement (choix de Thomas)
  for (let i = weak.length - 1; i >= 0; i--) if (weak[i].x.id !== "anat") weak.splice(i, 1);
  weak.forEach(z => z.r = z.c / z.n);
  // faibles : les plus sûrement mauvais (haut de la fourchette le plus bas) ; forts : les plus sûrement bons (bas de la fourchette le plus haut)
  const weakL = weak.slice().sort((a, b) => a.hi - b.hi || a.r - b.r).slice(0, 4);
  const strongL = weak.filter(z => !weakL.includes(z)).sort((a, b) => b.lo - a.lo || b.r - a.r).slice(0, 4);
  // courbe de maîtrise (30 jours), valeurs reportées d'un jour sur l'autre
  const days = dashDays(30);
  const recs = live.map(x => { const h = x.mem._h || {}; return Object.keys(h).filter(k => /^\d{4}-/.test(k) && h[k].m !== undefined).sort().map(k => [k, h[k].m]); });
  const first = recs.flat().map(r => r[0]).sort()[0];
  const pts = [];
  for (const d of days) {
    if (!first || d < dashBefore(first, 2)) continue;
    let tot = 0;
    live.forEach((x, n) => { const r = recs[n]; if (!r.length) { tot += summary(x).m; return; } const b = r.filter(z => z[0] <= d); tot += b.length ? b[b.length-1][1] : 0; /* avant le premier jour suivi : départ à 0 */ });
    pts.push({d, v: total ? tot / total * 100 : 0, n: tot});
  }
  if (!pts.length) pts.push({d: dayKey(), v: total ? m / total * 100 : 0, n: m});
  const wk = dashDays(8)[0];
  const subj = live.map((x, n) => { const r = recs[n], sm = summary(x); let ref = sm.m;
    if (r.length) { const b = r.filter(z => z[0] <= wk); ref = b.length ? b[b.length-1][1] : r[0][1]; }
    return {x, sm, gain: sm.m - ref}; });
  // série de jours
  const today = dayKey(); let streak = 0, best = 0, run = 0;
  { const t = new Date(); t.setHours(12); let i = 0; if (!(act[today] && act[today].a)) i = 1;
    for (;; i++) { const d = new Date(t); d.setDate(t.getDate() - i); const e = act[dayKey(d)]; if (e && e.a) streak++; else break; } }
  const all = Object.keys(act).sort(); let last = null;
  for (const d of all) { if (!act[d].a) continue; const cur = new Date(d + "T12:00"); if (last && (cur - last) / 864e5 < 1.5) run++; else run = 1; best = Math.max(best, run); last = cur; }
  const last7 = dashDays(8).slice(0, 7).map(d => (act[d] && act[d].a) || 0);
  return {live, subj, m, p, w, u, total, g, tries, answersAll, act, weak: weakL, strong: strongL, days, pts, streak, best: Math.max(best, streak),
    today: act[today] || {a:0, c:0}, avg7: last7.reduce((s, v) => s + v, 0) / 7};
}
function smoothPath(P){
  const n = P.length; if (n < 2) return ""; if (n === 2) return `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)} L${P[1][0].toFixed(1)} ${P[1][1].toFixed(1)}`;
  const dx = [], dy = [], m = [], t = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = P[i+1][0] - P[i][0]; dy[i] = P[i+1][1] - P[i][1]; m[i] = dy[i] / dx[i]; }
  t[0] = m[0]; t[n-1] = m[n-2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i-1] * m[i] <= 0 ? 0 : (m[i-1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (m[i] === 0) { t[i] = 0; t[i+1] = 0; continue; }
    const a = t[i] / m[i], b = t[i+1] / m[i], h = a * a + b * b; if (h > 9) { const k = 3 / Math.sqrt(h); t[i] = k * a * m[i]; t[i+1] = k * b * m[i]; } }
  let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) { const h = dx[i] / 3;
    d += ` C${(P[i][0] + h).toFixed(1)} ${(P[i][1] + t[i] * h).toFixed(1)} ${(P[i+1][0] - h).toFixed(1)} ${(P[i+1][1] - t[i+1] * h).toFixed(1)} ${P[i+1][0].toFixed(1)} ${P[i+1][1].toFixed(1)}`; }
  return d;
}
function dashArea(pts){
  if (!pts.length) return "";
  const W = 600, H = 170, vals = pts.map(p => p.v);
  let lo = Math.min(...vals), hi = Math.max(...vals); const pad = Math.max(2, (hi - lo) * .25); lo = Math.max(0, lo - pad); hi = Math.min(100, hi + pad); if (hi - lo < 4) { hi = Math.min(100, lo + 4); lo = Math.max(0, hi - 4); }
  const X = i => pts.length === 1 ? W : i / (pts.length - 1) * W, Y = v => H - 10 - (v - lo) / (hi - lo) * (H - 20);
  if (pts.length === 1) return `<div class="dash-plot dash-single"><i class="dash-dot now" style="left:97%;top:50%"></i></div><div class="dash-axis"><span></span><span>aujourd'hui · premier jour suivi</span><span></span></div>`;
  const P = pts.map((p, i) => [X(i), Y(p.v)]);
  const line = smoothPath(P);
  const data = JSON.stringify(pts.map((p, i) => ({x: X(i) / W * 100, y: Y(p.v) / H * 100, t: dashFmtDay(p.d), v: Math.round(p.v * 10) / 10, n: p.n})));
  return `<div class="dash-plot" data-pts='${data}'><svg class="dash-area" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
    <defs><linearGradient id="dashFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--ok)" stop-opacity=".35"/><stop offset="1" stop-color="var(--ok)" stop-opacity="0"/></linearGradient></defs>
    <path d="${line} L${W} ${H} L0 ${H} Z" fill="url(#dashFill)"/>
    <path d="${line}" fill="none" stroke="var(--ok)" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>
  </svg><i class="dash-dot now" style="left:${X(pts.length-1) / W * 100}%;top:${Y(vals[vals.length-1]) / H * 100}%"></i><i class="dash-dot hov"></i><div class="dash-tip"></div></div>
  <div class="dash-axis"><span>${dashFmtDay(pts[0].d)}</span><span>${lo.toFixed(0)} % - ${hi.toFixed(0)} %</span><span>aujourd'hui</span></div>`;
}
function dashPlotHover(root){
  root.querySelectorAll(".dash-plot").forEach(pl => {
    const pts = JSON.parse(pl.dataset.pts || "[]"), dot = pl.querySelector(".hov"), tip = pl.querySelector(".dash-tip");
    if (pts.length < 2) return;
    const show = e => { const r = pl.getBoundingClientRect(), x = ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width * 100;
      let b = pts[0]; for (const p of pts) if (Math.abs(p.x - x) < Math.abs(b.x - x)) b = p;
      dot.style.cssText = `left:${b.x}%;top:${b.y}%;display:block`; tip.style.cssText = `left:${Math.min(85, Math.max(15, b.x))}%;display:block`;
      tip.innerHTML = `<b>${String(b.v).replace(".", ",")} %</b> · ${b.n} maîtrisées<br><span>${b.t}</span>`; };
    pl.addEventListener("mousemove", show); pl.addEventListener("touchstart", show, {passive: true}); pl.addEventListener("touchmove", show, {passive: true});
    pl.addEventListener("mouseleave", () => { dot.style.display = "none"; tip.style.display = "none"; });
  });
}
function dashWeek(D){
  const byDay = {}; D.pts.forEach(p => byDay[p.d] = p.n);
  const ds = dashDays(8), today = dayKey();
  const cells = ds.slice(1).map((d, i) => {
    const prev = byDay[ds[i]], cur = byDay[d], a = D.act[d] && D.act[d].a;
    const g = cur !== undefined && prev !== undefined ? cur - prev : null;
    const lvl = g === null ? 0 : g <= 0 ? (a ? 1 : 0) : g < 5 ? 2 : g < 15 ? 3 : 4;
    const [y, mo, dd] = d.split("-").map(Number), wd = new Date(y, mo-1, dd).toLocaleDateString("fr-FR", {weekday: "short"}).replace(".", "");
    return `<div class="dw-day l${lvl}${d === today ? " today" : ""}" data-tip="<b>${dashFmtDay(d)}</b><br>${g === null ? "pas de suivi ce jour-là" : (g > 0 ? "+" : "") + g + " question" + (Math.abs(g) > 1 ? "s" : "") + " maîtrisée" + (Math.abs(g) > 1 ? "s" : "")}<br><span>${a || 0} réponse${a > 1 ? "s" : ""}</span>"><span>${d === today ? "auj." : wd}</span><b>${g === null ? "·" : (g > 0 ? "+" : "") + g}</b></div>`;
  }).join("");
  return `<div class="dash-week-h"><span>Questions maîtrisées gagnées chaque jour</span></div><div class="dash-week">${cells}</div>`;
}
function dashGoal(D){
  const pct = D.total ? D.m / D.total * 100 : 0, steps = [5, 10, 25, 50, 75, 90, 100];
  const next = steps.find(s => s > pct + 1e-9) || 100, prev = [0, ...steps].filter(s => s < next).pop();
  const need = Math.max(0, Math.ceil(next / 100 * D.total) - D.m), fill = (pct - prev) / (next - prev) * 100;
  return `<div class="dash-goal"><div class="dash-goal-h"><span>Prochain palier : <b>${next} %</b></span><span>${need ? `plus que <b>${need}</b> question${need > 1 ? "s" : ""} à maîtriser` : "atteint !"}</span></div>
    <div class="dash-goal-bar" data-tip="<b>${D.m} maîtrisées</b> sur ${D.total}<br>palier de ${next} % : ${Math.ceil(next / 100 * D.total)} questions"><i style="width:${Math.max(2, Math.min(100, fill))}%"></i></div></div>`;
}
function dashBars(D){
  const days = dashSince(D, 30), vals = days.map(d => D.act[d] || {a:0, c:0}), mx = Math.max(5, ...vals.map(v => v.a));
  const bars = vals.map((v, i) => {
    const hT = v.a / mx * 100, hC = v.c / mx * 100, f = v.a - v.c, tip = v.a ? `<b>${dashFmtDay(days[i])}</b> · ${v.a} réponse${v.a > 1 ? "s" : ""}<br><i class=t-ok></i>${v.c} juste${v.c > 1 ? "s" : ""} (${Math.round(v.c / v.a * 100)} %)<br><i class=t-ko></i>${f} fausse${f > 1 ? "s" : ""}` : `<b>${dashFmtDay(days[i])}</b><br>aucune réponse`;
    return `<div class="dash-bar" data-tip="${tip}"><i class="ko" style="height:${hT}%"></i><i class="ok" style="height:${hC}%"></i></div>`;
  }).join("");
  return `<div class="dash-bars">${bars}</div><div class="dash-axis"><span>${days.length > 1 ? dashFmtDay(days[0]) : ""}</span><span>max ${mx} / jour</span><span>aujourd'hui</span></div>`;
}
function dashDonut(D){
  const R = 42, C = 2 * Math.PI * R, segs = [["m","Maîtrisées"],["p","En cours"],["w","À revoir"],["u","Jamais vues"]];
  let off = 0; const arcs = segs.map(([k]) => { const v = D[k] / (D.total || 1) * C; const pc = Math.round(D[k] / (D.total || 1) * 100), s = `<circle data-tip="<b>${segs.find(z => z[0] === k)[1]}</b><br>${D[k]} question${D[k] > 1 ? "s" : ""} · ${pc} %" r="${R}" cx="55" cy="55" fill="none" stroke="${DASH_COL[k]}" stroke-width="13" stroke-dasharray="${v} ${C - v}" stroke-dashoffset="${-off}" transform="rotate(-90 55 55)"/>`; off += v; return s; }).join("");
  const leg = segs.map(([k, l]) => `<div class="dash-leg" data-tip="<b>${l}</b><br>${D[k]} question${D[k] > 1 ? "s" : ""} sur ${D.total} · ${Math.round(D[k] / (D.total || 1) * 100)} %"><i style="background:${DASH_COL[k]}"></i><span>${l}</span><b>${D[k]}</b></div>`).join("");
  const subs = D.subj.map(({x, sm, gain}) => {
    const t = sm.total || 1, lab = {m: "maîtrisées", p: "en cours", w: "à revoir"}, seg = k => `<i data-tip="<b>${x.name}</b><br>${sm[k]} ${lab[k]} sur ${sm.total} · ${Math.round(sm[k] / t * 100)} %" style="width:${sm[k] / t * 100}%;background:${DASH_COL[k]}"></i>`;
    return `<div class="dash-subj"><div class="ds-h"><span>${x.name}</span><span>${gain > 0 ? `<em class="dash-delta up">▲ +${gain} cette semaine</em>` : `<em class="ds-muted">${Math.round(sm.m / t * 100)} % maîtrisé</em>`}</span></div><div class="ds-bar">${seg("m")}${seg("p")}${seg("w")}</div></div>`;
  }).join("");
  const wkGain = D.subj.reduce((a, z) => a + Math.max(0, z.gain), 0);
  const pct = D.total ? D.m / D.total * 100 : 0, steps = [5, 10, 25, 50, 75, 90, 100], next = steps.find(s => s > pct + 1e-9) || 100;
  const need = Math.max(0, Math.ceil(next / 100 * D.total) - D.m), perDay = wkGain / 7, eta = perDay > 0 ? Math.ceil(need / perDay) : null;
  const pace = `<div class="dash-pace"><div class="dp-big">${wkGain > 0 ? "+" + wkGain : "0"}</div><div class="dp-txt"><b>questions maîtrisées cette semaine</b><span>${
    !need ? "Palier de " + next + " % atteint, bravo !" : eta ? `À ce rythme, ${next} % dans environ <b>${eta} jour${eta > 1 ? "s" : ""}</b>` : ""}</span></div></div>`;
  return pace + `<div class="dash-rep"><div class="dash-donut"><svg viewBox="0 0 110 110">${arcs}</svg><div class="dash-donut-c" title="${D.total - D.u} questions vues au moins une fois sur ${D.total}"><b>${(() => { const v = D.total ? (D.total - D.u) / D.total * 100 : 0; return v > 0 && v < 10 ? (Math.round(v * 10) / 10).toString().replace(".", ",") : Math.round(v); })()}<small> %</small></b><span>vu</span></div></div><div class="dash-legs">${leg}</div></div>`;
}
function dashSpark(arr, col, tips){
  if (arr.length < 2) return "";
  if (tips) { const mx0 = Math.max(1, ...arr); return `<div class="dash-sparkw" data-ys='${JSON.stringify(arr.map(v => Math.round((1 - (3 + v / mx0 * 22) / 28) * 1000) / 10))}' data-tips='${JSON.stringify(tips).replace(/'/g, "&#39;")}'>${dashSpark(arr, col)}<i class="dash-dot hov"></i></div>`; }
  const mx = Math.max(1, ...arr), W = 100, H = 28, P = arr.map((v, i) => [i / (arr.length - 1) * W, H - 3 - v / mx * (H - 6)]);
  return `<svg class="dash-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${smoothPath(P)}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
}
function dashDelta(v, unit){
  if (v === null || !isFinite(v)) return "";
  const r = Math.round(v * 10) / 10; if (r === 0) return "";
  return `<span class="dash-delta ${r > 0 ? "up" : "down"}">${r > 0 ? "▲ +" : "▼ "}${String(r).replace(".", ",")}${unit}</span>`;
}
function renderDash(){
  const el = $("dash"); if (!el) return;
  const h1 = document.querySelector("#v-home h1");
  const name = window.PROFILE_NAME && storeMode === "account" ? window.PROFILE_NAME : "";
  const hr = new Date().getHours();
  h1.textContent = new Date().toLocaleDateString("fr-FR", {weekday: "long", day: "numeric", month: "long"}).replace(/^./, c => c.toUpperCase());
  if (!storeReady) { el.innerHTML = `<div class="dash-card span12 dash-wait">Chargement de ta progression...</div>`; return; }
  const D = dashData();
  const pct = D.total ? D.m / D.total * 100 : 0;
  const ref = D.pts.length > 7 ? D.pts[D.pts.length - 8] : D.pts[0];
  const d7 = D.pts.length > 1 && ref ? pct - ref.v : null;
  const seenPct = D.total ? (D.total - D.u) / D.total * 100 : 0;
  const rate = D.tries ? D.g / D.tries * 100 : null, rateT = D.today.a ? D.today.c / D.today.a * 100 : null;
  const fmtP = v => (Math.round(v * 10) / 10).toFixed(v < 10 && v % 1 ? 1 : 0).replace(".", ",");
  const wRow = z => {
    const col = z.x.id, nm = String(z.x.THEMES[z.t] || z.t).replace(/</g, "&lt;");
    return `<button class="dash-weak" data-tip="<b>${nm.replace(/"/g, "&quot;")}</b><br>${z.c} question${z.c > 1 ? "s" : ""} réussie${z.c > 1 ? "s" : ""} sur ${z.n} vue${z.n > 1 ? "s" : ""} (${z.N} dans le thème)<br>niveau probable : entre ${Math.round(z.lo * 100)} et ${Math.round(z.hi * 100)} %<br><span>clique pour réviser ce thème</span>" data-s="${z.x.id}" data-t="${z.t}" style="--c:var(--${col})"><span class="dw-name"><i></i>${nm}</span><span class="dw-bar"><b style="width:${Math.round(z.r * 100)}%"></b></span><span class="dw-pct">${Math.round(z.r * 100)} %</span></button>`;
  };
  const none = `<p class="small muted" style="margin:6px 0 0">Rien pour l'instant.</p>`;
  const weak = D.weak.length ? D.weak.map(wRow).join("") : none, strong = D.strong.length ? D.strong.map(wRow).join("").replace(/class="dash-weak"/g, 'class="dash-weak dash-strong"') : none;
  el.innerHTML = `
  <div class="dash-card span4 dash-hero">
    <div class="dash-k">Maîtrise globale</div>
    <div class="dash-big">${fmtP(pct)}<small> %</small> ${dashDelta(d7, " pt" + (Math.abs(d7) >= 2 ? "s" : "") + " sur 7 j")}</div>
    <div class="dash-sub">${D.m} questions maîtrisées sur ${D.total}</div>
    ${D.pts.length >= 3 ? dashArea(D.pts) : ""}
  </div>
  <div class="dash-card span8">
    <div class="dash-k">Activité par jour <span class="dash-legend"><i class="ok"></i>justes <i class="ko"></i>fausses</span></div>
    <div class="dash-act"><span><b>${D.today.a}</b> réponse${D.today.a > 1 ? "s" : ""} aujourd'hui${rateT === null ? "" : ` · ${Math.round(rateT)} % justes`}</span>${rate === null ? "" : `<span>${fmtP(rate)} % de réussite au total</span>`}</div>
    <div class="${Object.values(D.act).some(v => v.a) ? "" : "dash-empty"}" data-empty="Tes réponses de chaque jour s'afficheront ici">${dashBars(D)}</div>
  </div>
  <div class="dash-card span12 dash-pts">
    <div><div class="dash-k">Points forts</div>${strong}</div>
    <div><div class="dash-k">Points faibles</div>${weak}</div>
  </div>`;
  dashPlotHover(el); dashTips(el);
  el.querySelectorAll(".dash-weak").forEach(b => b.onclick = () => {
    const x = SUBJECTS[b.dataset.s]; S = x; fmt = S.fmt; x.sel = new Set([b.dataset.t]); go("subject");
  });
}

// ================= Retour au même endroit après un rechargement =================
let routeRestoring = false;
function saveRoute(){ if (routeRestoring) return; try { localStorage.setItem("qcm-route", JSON.stringify({v: view, s: S ? S.id : null, at: Date.now()})); } catch(e) {} }
function restoreRoute(){
  let r = null; try { r = JSON.parse(localStorage.getItem("qcm-route") || "null"); } catch(e) {}
  if (!r || !r.s || !SUBJECTS[r.s] || r.v === "home" || r.v === "mails" || r.v === "notes" || r.v === "edt" || r.v === "sport") return;
  if (Date.now() - (r.at || 0) > 12 * 3600e3) return; // trop ancien : on repart de l'accueil
  const x = SUBJECTS[r.s]; if (!fmtList(x).length) return;
  routeRestoring = true;
  try {
    S = x; fmt = S.fmt;
    if (r.v === "quiz" && S.sess) { go("subject"); renderSubject(); $("sessResume").onclick(); }
    else go("subject");
  } finally { routeRestoring = false; saveRoute(); }
}
// avant de quitter ou recharger : on fige la série en cours (position, chrono) dans ce navigateur
function freezeNow(){ try { if (view === "quiz" && S) { saveSession(); lsSave(S); } } catch(e) {} }
addEventListener("pagehide", freezeNow);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { freezeNow(); if (S && S.ref) try { flush(S); } catch(e) {} } });

// ================= Classement entre profils =================
if (typeof escHtml !== "function") var escHtml = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// ================= Infobulles des graphiques (souris et doigt) =================
function dashTips(root){
  let tip = document.getElementById("dtip");
  if (!tip) { tip = document.createElement("div"); tip.id = "dtip"; tip.className = "dtip"; document.body.appendChild(tip); }
  let hideT = null;
  const place = (x, y) => { const w = tip.offsetWidth, h = tip.offsetHeight;
    let L = x - w / 2, T = y - h - 14; L = Math.max(6, Math.min(innerWidth - w - 6, L)); if (T < 6) T = y + 18;
    tip.style.left = L + "px"; tip.style.top = T + "px"; };
  const show = (html, x, y) => { tip.innerHTML = html; tip.style.display = "block"; place(x, y); };
  const hide = () => { tip.style.display = "none"; root.querySelectorAll(".dash-sparkw .hov").forEach(d => d.style.display = "none"); };
  const at = (e, el) => {
    const pt = e.touches ? e.touches[0] : e;
    if (el.classList.contains("dash-sparkw")) {
      const tips = JSON.parse(el.dataset.tips || "[]"), r = el.getBoundingClientRect();
      const i = Math.max(0, Math.min(tips.length - 1, Math.round((pt.clientX - r.left) / r.width * (tips.length - 1))));
      const dot = el.querySelector(".hov"); const ys = JSON.parse(el.dataset.ys || "[]"), sv = el.querySelector("svg").getBoundingClientRect();
      dot.style.cssText = `display:block;left:${i / (tips.length - 1) * 100}%;top:${sv.top - r.top + (ys[i] || 50) / 100 * sv.height}px`;
      return show(tips[i], pt.clientX, r.top + 10);
    }
    show(el.dataset.tip, pt.clientX, pt.clientY);
  };
  const find = t => t && t.closest ? t.closest("[data-tip], .dash-sparkw") : null;
  root.addEventListener("mousemove", e => { const el = find(e.target); if (el && root.contains(el)) at(e, el); else hide(); });
  root.addEventListener("mouseleave", hide);
  root.addEventListener("touchstart", e => { const el = find(e.target); if (!el) return hide(); at(e, el); clearTimeout(hideT); hideT = setTimeout(hide, 2500); }, {passive: true});
  root.addEventListener("touchmove", e => { const el = find(e.target); if (el) at(e, el); }, {passive: true});
}

// ================= Plan de révision =================
// Pour chaque examen daté à venir : ce qu'il reste à maîtriser, réparti sur les jours qui restent (la veille est gardée pour une simulation).
// Une question est maîtrisée au niveau 4 et une erreur la remet à 0 : il faut 4 - niveau bonnes réponses d'affilée
// (une question jamais vue part du niveau 1 : sa 1re bonne réponse la met au niveau 2, il en faut donc 3).
// Avec un taux de réussite p, le nombre moyen de réponses pour k succès d'affilée vaut (1/p^k - 1) / (1 - p).
// p = ton vrai taux de réussite dans la matière sur les 14 derniers jours (80 % tant qu'il y a moins de 20 réponses).
function planRate(x){
  const h = x.mem._h || {}, lim = Date.now() - 14 * 864e5; let a = 0, c = 0;
  for (const [d, v] of Object.entries(h)) if (new Date(d + "T12:00:00").getTime() >= lim) { a += v.a || 0; c += v.c || 0; }
  return {p: a >= 20 ? Math.min(0.99, Math.max(0.5, c / a)) : 0.8, real: a >= 20, raw: a ? c / a : null};
}
function planCost(k, p){ return k <= 0 ? 0 : p >= 0.999 ? k : (Math.pow(1 / p, k) - 1) / (1 - p); }
// Niveau visé : part du programme à maîtriser le jour J (50, 80 ou 100 %), réglable sur la carte
function planGoalKey(){ return "kinesis-plangoal-" + (typeof mailUserKey === "function" ? mailUserKey() : "local"); }
// « vu » = révision de surface : voir chaque question au moins une fois
function planGoal(){ try { const r = localStorage.getItem(planGoalKey()); if (r === "vu") return "vu"; const v = +r; return [50, 80, 100].includes(v) ? v : 100; } catch(e) { return 100; } }
// Note estimée sur 20 d'un contrôle de questions ouvertes : pour chaque question, moyenne de tes 3 dernières
// auto-évaluations (je savais 1, à moitié 0,5, pas su 0) ; une question jamais faite compte 0.
// Les vrai/faux n'entrent pas dans la note.
function qNote(x, k){
  const st = x.mem[k]; if (!st) return 0;
  if (st.r && st.r.length) return st.r.reduce((a, b) => a + b, 0) / st.r.length;
  return st.l >= 2 ? 1 : st.l === 1 ? 0.5 : 0;
}
function noteData(x, t){
  const qs = []; (x.F.open || []).forEach((q, i) => { if (t.themes.includes(q[1]) && /^\d+\./.test(q[2])) qs.push(qNote(x, x.K.open[i])); });
  if (!qs.length) return null;
  const est = qs.reduce((a, b) => a + b, 0) * 20 / qs.length, goal = t.note;
  // combien de questions remonter à 1 pour atteindre l'objectif, en commençant par les plus faibles
  let gap = (goal - est) * qs.length / 20, left = 0;
  for (const v of [...qs].sort((a, b) => a - b)) { if (gap <= 0.001) break; gap -= 1 - v; left++; }
  return {est: Math.round(est * 4) / 4, goal, left, n: qs.length, seen: qs.filter(v => v > 0).length};
}
// Contrôles retirés à la main (« j'ai assez révisé ») : mem._off = {t, ids}, synchronisé avec le reste de la progression
function tOff(x, t){ const o = x.mem && x.mem._off; return !!(o && o.ids && o.ids.includes(t.id)); }
function tOffSet(x, id, on){
  const o = x.mem._off || {ids: []}, ids = new Set(o.ids || []);
  on ? ids.add(id) : ids.delete(id);
  x.mem._off = {t: Date.now(), ids: [...ids]}; scheduleSave(x);
}
// Objectif du jour figé au premier calcul de la journée (travail restant ce matin-là / jours restants) :
// les réponses de la journée le font avancer sans le faire grossir ; le lendemain, il est recalculé sur ce qui reste.
function planNeed0(sig, need){
  if (typeof storeReady !== "undefined" && !storeReady) return need; // progression pas encore chargée : on ne fige rien
  const k = "kinesis-need1-" + (typeof SB_USER !== "undefined" && SB_USER ? SB_USER.id : "local");
  let o = {}; try { o = JSON.parse(localStorage.getItem(k)) || {}; } catch(e) {}
  const t = dayKey(); if (o.day !== t) o = {day: t};
  if (o[sig] === undefined) { o[sig] = need; try { localStorage.setItem(k, JSON.stringify(o)); } catch(e) {} }
  return o[sig];
}
// Révision d'une matière retirée du programme pour aujourd'hui (« pas besoin aujourd'hui » dans Cours) :
// l'objectif du jour passe à 0 et ce qui reste est réparti sur les jours suivants, recalculé tout de suite.
function planSkipToday(x){
  if (typeof edtProgOff !== "function") return false;
  try { return edtProgOff().skip.has(new Date().toDateString() + "|Réviser " + x.name.toLowerCase()); } catch(e) { return false; }
}
function planData(){
  const goalSet = planGoal(), SEEN = goalSet === "vu", G = SEEN ? 1 : goalSet / 100;
  const today = dayKey(), out = [];
  for (const x of Object.values(SUBJECTS)) {
    if (!fmtList(x).length || !modOn(x.id) || !x.TARGETS) continue;
    for (const t of x.TARGETS) {
      if (!t.date || tOff(x, t)) continue;
      const d = daysTo(t.date); if (d < 0) continue;
      const all = Object.keys(x.THEMES), th = new Set(t.themes === "all" ? all : t.themes.filter(z => all.includes(z)));
      let total = 0, m = 0, unseen = 0; const R = planRate(x), costs = [], perF = {};
      // tous les formats préparent à l'examen (vrai/faux, QCM, questions ouvertes), sauf pour un écrit (CP) : seulement ses questions ouvertes,
      // et seulement « L'essentiel » si la sélection est active (comme dans la page de la matière)
      const openOnly = t.fmt === "open" && !t.note && x.F.open && x.F.open.length, essOnly = openOnly && t.ess && x.ESSSET && x.essOn !== false;
      for (const f of (openOnly ? ["open"] : x.PLAN_FMT && !t.note ? [x.PLAN_FMT] : fmtList(x))) x.F[f].forEach((q, i) => {
        if (!th.has(q[1]) || qLocked(q) || (essOnly && !x.ESSSET.has(hkey(q[2])))) return;
        total++; const l = levelK(x, x.K[f][i]); if (l === null) unseen++;
        if (SEEN ? l === null : !(l !== null && l >= 4)) perF[f] = (perF[f] || 0) + 1;
        if (l !== null && l >= 4) m++; else costs.push(planCost(4 - (l === null ? 1 : l), R.p)); // jamais vue : la 1re bonne réponse la met déjà au niveau 2
      });
      if (!total) continue;
      if (t.note) { // objectif en note sur 20 (CCI de lutte) plutôt qu'en pourcentage de maîtrise
        const N = noteData(x, t);
        if (N) { const h = (x.mem._h || {})[today] || {};
          out.push({x, t, d, N, total: N.n, m: 0, left: N.left, goal: N.left, doneToday: h.a || 0, themes: [...th], R, sig: x.id + ":" + [...th].sort().join(), bestFmt: "open"});
          continue; }
      }
      if (t.score) { // objectif en score de réussite estimé (anatomie) plutôt qu'en maîtrise
        const Sc = scoreData(x, t, th), h = (x.mem._h || {})[today] || {}, days = Math.max(1, d - 1), dn = h.a || 0;
        const n0 = planNeed0("score:" + x.id + ":" + t.id, Sc.need);
        let goal = n0 ? Math.max(Math.ceil(n0 / days), Sc.need ? 0 : dn) : 15; // objectif atteint : 15 réponses par jour pour l'entretenir
        const skip = planSkipToday(x), next = skip ? (Sc.need ? Math.ceil(Sc.need / Math.max(1, days - 1)) : 15) : goal;
        if (skip) goal = 0;
        out.push({x, t, d, Sc, total, m, left: Sc.need, goal, next, skip, doneToday: dn, themes: [...th], R, sig: x.id + ":" + [...th].sort().join(), bestFmt: Sc.fmt});
        continue;
      }
      const sig = x.id + ":" + [...th].sort().join() + (essOnly ? ":ess" : openOnly ? ":open" : "");
      // on vise les questions les plus proches de la maîtrise en premier : c'est le chemin le plus court vers l'objectif
      const aim = Math.ceil(total * G), toDo = SEEN ? unseen : Math.max(0, aim - m);
      const need = SEEN ? unseen : openOnly ? toDo : costs.sort((a, b) => a - b).slice(0, toDo).reduce((a, b) => a + b, 0); // écrit : une rédaction par question à revoir
      const h = (x.mem._h || {})[today] || {}, doneToday = h.a || 0;
      const days = Math.max(1, d - 1); // la veille : simulation
      const n0 = planNeed0(sig + ":" + goalSet, need + doneToday);
      let goal = n0 ? Math.ceil(n0 / days) : 0;
      const skip = planSkipToday(x), next = skip ? Math.ceil(need / Math.max(1, days - 1)) : goal;
      if (skip) goal = 0;
      out.push({x, t, d, total, m, left: toDo, aim, goal, next, skip, doneToday, themes: [...th], R, seen: SEEN,
        sig, bestFmt: Object.keys(perF).sort((a, b) => perF[b] - perF[a])[0] || t.fmt || fmtList(x)[0]});
    }
  }
  return out.sort((a, b) => a.d - b.d);
}
// Dossiers à rendre (pas de questions de révision) : affichés avec leur compte à rebours sous les examens
const RENDUS = [
  // effort : heures de travail pour tout le dossier ; pct : part déjà faite (estimée d'après les conversations, modifiable sur le site)
  {id: "hist", label: "Dossier CT1 histoire", date: "2026-12-14", h: "12 h", rendu: "2026-12-13", effort: 15, pct: 35, pctWhy: "21 archives vérifiées et plan fait ; reste la rédaction (2 000 mots), le tableau des sources de l'intro, les notes et la relecture", sub: "histoire", note: "un PDF sur Moodle, avant 12 h",
    consignes: [
      "2 000 mots (± 10 %), sans compter la page de titre ni les notes de bas de page ; quelques illustrations possibles, légendées et référencées.",
      "Plan : introduction (termes du sujet, fil conducteur, présentation des sources : mots-clés, nombre de résultats, journaux choisis), développement en 2 parties, conclusion qui résume les évolutions.",
      "Times New Roman 12, interligne 1,5. En première page : titre, nom, prénom, numéro étudiant, groupe de TD (B03).",
      "Chaque archive en note de bas de page : Auteur, « Titre », Journal, date, p. X (Gallica : lien). Le lien est obligatoire, Wikipédia interdit.",
      "Citation mot pour mot entre « » avec note ; idée reformulée : note aussi. Sinon c'est du plagiat.",
      "Barème : au-dessus de 14, les évolutions, continuités et ruptures structurent le plan, le contexte des CM explique, les faits sont précis. Consignes non respectées : directement entre 0 et 5.",
      "Dépôt : un seul PDF dans la zone « Groupe TD B03 » du cours d'histoire. Hors délai, pas évalué. Pour un DA : même épreuve."
    ]},
  {id: "c3p", label: "Dossier CT1 C3P", date: "2026-12-25", h: "20 h", rendu: "2026-12-25", effort: 18, pct: 15, pctWhy: "mise en page prête, questionnaire des valeurs fait, BFI en cours, tableau commencé ; restent 5 questionnaires, les 2 entretiens, leur retranscription et les attestations, les 2 synthèses, le CV et la lettre", sub: "c3p", from: "2026-12-14", note: "un seul PDF, dépôt possible dès le lun. 14 déc.",
    consignes: [
      "Dépôt jusqu'au ven. 25 déc. 20 h (date repoussée sur Moodle, initialement le 18), en un seul PDF nommé nom_prénom_ct1. Word, plusieurs dépôts ou mauvais nom : 1 à 4 points de pénalité. Rien déposé : défaillant, l'année est invalidée.",
      "Partie 1 (note de CMP) : pourquoi ces deux professionnels, retranscription verbatim des deux entretiens, synthèse de 1 à 2 pages sur « En quoi les entretiens ont-ils fait évoluer mon projet ? », attestations tamponnées et signées, tableau « Mon parcours de formation ».",
      "Les professionnels doivent être extérieurs à l'UFR STAPS de Lyon et exercer un métier STAPS à temps plein (métier non STAPS : au cas par cas).",
      "Partie 2 (note de PPP) : synthèse de 3 pages maximum (TD 09 à 12) sur « Sur la base de mon profil professionnel, quelle stratégie d'orientation pour l'an prochain et pour mon insertion ? », intro, 2 ou 3 parties titrées, conclusion.",
      "Partie 2 : Times New Roman 11, interligne 1,15 à 1,5, titres en gras, texte justifié. Joindre un CV, une lettre de motivation et une annexe documentaire.",
      "Absence injustifiée aux tables rondes : -2 points sur chaque note de CT1.",
      "Session 2 si besoin : le dossier révisé se redépose du lun. 7 au ven. 11 juin, avec 2 pages qui expliquent les modifications."
    ]}
];
// avancement d'un dossier : celui choisi sur le site (« dos|id|pct », gardé avec l'emploi du temps), sinon l'estimation de départ
function renduPct(r){ if (typeof edtLoad === "function") edtLoad(); const k = [...(typeof EDT !== "undefined" ? EDT.off : [])].filter(x => x.startsWith("dos|" + r.id + "|")).pop(); return k ? +k.split("|")[2] : (r.pct || 0); }
function renduLeft(r){ if (r.rendu) return 0; return r.effort * (1 - renduPct(r) / 100); }
function rendusData(){
  if (!Object.values(SUBJECTS).some(x => fmtList(x).length && modOn(x.id))) return [];
  return RENDUS.filter(r => !r.rendu).map(r => ({r, d: daysTo(r.date)})).filter(o => o.d >= 0).sort((a, b) => a.d - b.d);
}
function planHtml(P){
  const RD = rendusData();
  if (!P.length && !RD.length && !planOffs().length) return "";
  const day = d => new Date(d + "T08:00:00").toLocaleDateString("fr-FR", {weekday: "short", day: "numeric", month: "short"});
  const rows = P.map((p, n) => {
    if (p.N) return noteRow(p, n, day);
    if (p.Sc) return scoreRow(p, n, day);
    const pct = Math.round(p.m / p.total * 100), todayPct = p.goal ? Math.min(100, Math.round(p.doneToday / p.goal * 100)) : 100;
    const msg = !p.left ? (p.seen ? "Tu as tout vu : passe à un objectif de maîtrise." : "Objectif atteint : garde le rythme avec une simulation.")
      : p.d === 0 ? "C'est aujourd'hui."
      : p.d === 1 && p.goal - p.doneToday <= 0 ? "Demain : relis tes erreurs, c'est tout."
      : planTime(p);
    return `<div class="plan-row" style="--c:var(--${p.x.id});--cs:var(--${p.x.id}-soft)">
      <div class="plan-h"><b>${esc(p.t.label)} ${esc(p.x.name.toLowerCase())}</b><button class="plan-x" data-off="${n}" title="Retirer ce contrôle des objectifs">×</button><span class="plan-d">${p.t.week ? "semaine du " + new Date(p.t.date + "T08:00:00").toLocaleDateString("fr-FR", {day: "numeric", month: "short"}) : day(p.t.date)} · ${p.d === 0 ? "aujourd'hui" : "J-" + p.d}</span></div>
      <div class="plan-bar" title="Réponses du jour"><i style="width:${todayPct}%"></i></div>
      <div class="plan-f"><span>${msg}</span><span>${pct} %</span></div>
      <button class="btn small${todayPct >= 100 ? " ghost" : " primary"}" data-plan="${n}">${todayPct >= 100 && p.left ? "Continuer" : "Réviser"}</button>${planBlanc(p, n)}
    </div>`;
  }).join("");
  const g = planGoal();
  const offs = planOffs(), back = offs.length ? `<div class="plan-off small muted">Retiré${offs.length > 1 ? "s" : ""} : ${offs.map((o, i) => `<button class="plan-back" data-back="${i}" title="Remettre dans les objectifs">${esc(o.t.label)} ${esc(o.x.name.toLowerCase())} ↺</button>`).join(" ")}</div>` : "";
  const rendus = RD.map(o => `<div class="plan-row rendu">
      <div class="plan-h"><b>${esc(o.r.label)}</b><span class="plan-d">${day(o.r.date)}, ${o.r.h} · ${o.d === 0 ? "aujourd'hui" : "J-" + o.d}</span></div>
      ${o.r.effort ? `<div class="plan-bar" title="${esc(o.r.pctWhy || "Avancement")}"><i style="width:${renduPct(o.r)}%"></i></div><div class="plan-f"><span>Fait : <select class="rendu-pct" data-dos="${o.r.id}">${[0,10,20,30,40,50,60,70,80,90,100].concat(renduPct(o.r) % 10 ? [renduPct(o.r)] : []).sort((a, b) => a - b).map(v => `<option value="${v}"${v === renduPct(o.r) ? " selected" : ""}>${v} %</option>`).join("")}</select> · reste ≈ ${Math.round(renduLeft(o.r))} h</span></div>` : ""}
      ${o.r.consignes ? `<details class="rendu-c"><summary class="small">Consignes</summary><ul>${o.r.consignes.map(c => `<li>${esc(c)}</li>`).join("")}</ul></details>` : ""}
    </div>`).join("");
  return `<div class="card plan">${P.length ? `<div class="plan-top"><span class="plan-t">Objectif du jour</span>
    <span class="plan-goal"><button class="${g === "vu" ? "on" : ""}" data-goal="vu">Tout voir</button>${[50, 80, 100].map(v => `<button class="${v === g ? "on" : ""}" data-goal="${v}">${v} %</button>`).join("")}</span></div>${rows}` : ""}${back}${rendus ? `<div class="plan-top plan-rendus"><span class="plan-t">Dossiers à rendre</span></div>${rendus}` : ""}</div>`;
}
// Temps estimé pour finir l'objectif du jour (secondes par réponse selon le format) ; au-delà de 4 h, hors de portée
const PLAN_SEC = {vf: 10, qcm: 25, open: 75};
function planTime(p){
  if (p.skip) return `pas aujourd'hui · ${p.next} réponses par jour ensuite`;
  const rest = Math.max(0, p.goal - p.doneToday), min = Math.round(rest * planSec(p.x.id, p.bestFmt) / 60);
  const t = min < 60 ? `${Math.max(1, min)} min` : `${Math.floor(min / 60)} h${min % 60 >= 5 ? String(min % 60).padStart(2, "0") : ""}`;
  if (!rest) return `${p.doneToday} / ${p.goal} réponses`;
  return min > 240 ? `${p.doneToday} / ${p.goal} réponses · <span class="plan-ko">≈ ${t}, hors de portée</span>` : `${p.doneToday} / ${p.goal} réponses · ≈ ${t}`;
}
// Score estimé à un CCI (QCM et vrai/faux) : chance de réussir chaque question d'après son niveau
// (jamais vue 40 %, ratée la dernière fois 35 %, puis 60, 80, 90, 95 % selon les bonnes réponses d'affilée), moyenne sur les thèmes.
// Pour atteindre l'objectif, on reprend d'abord les questions les plus faibles : une question revue monte à 85 % en 1,5 réponse en moyenne.
// raw = true : estimation brute d'après les niveaux, sans le recalage par l'examen blanc
function scoreData(x, t, th, raw){
  const P = l => l === null ? 0.4 : [0.35, 0.6, 0.8, 0.9, 0.95, 0.95][Math.min(5, l)], ps = [], perF = {};
  ["qcm", "vf"].filter(f => (x.F[f] || []).length).forEach(f => x.F[f].forEach((q, i) => {
    if (!th.has(q[1]) || qLocked(q)) return; const v = P(levelK(x, x.K[f][i])); ps.push(v); if (v < 0.85) perF[f] = (perF[f] || 0) + 1; }));
  const n = ps.length || 1, goal = t.score; let est = ps.reduce((a, b) => a + b, 0) / n * 100;
  // examen blanc fait : c'est la meilleure mesure du niveau réel. L'estimation est recalée de l'écart constaté le jour du blanc,
  // puis elle remonte au fil des révisions.
  const B = !raw && typeof blancSum === "function" ? (blancSum(x, t.id) || blancSum(x, "")) : null;
  const cal = B && B.done ? (B.est0 !== undefined && B.est0 !== null ? B.pct - B.est0 : B.pct - est) : null;
  if (cal !== null) est = Math.max(0, Math.min(100, est + Math.min(0, cal) + Math.max(0, cal) * 0.5)); // un blanc meilleur que prévu compte à moitié (part de chance)
  let gap = (goal - est) / 100 * n, k = 0;
  for (const v of ps.sort((a, b) => a - b)) { if (gap <= 0) break; gap -= Math.max(0, 0.85 - v); k++; }
  const fmt = Object.keys(perF).sort((a, b) => perF[b] - perF[a])[0] || "qcm";
  return {est, goal, need: est >= goal ? 0 : Math.ceil(k * 1.5), fmt, blanc: B};
}
function scoreRow(p, n, day){
  const S = p.Sc, ok = S.est >= S.goal, sec = planSec(p.x.id, p.bestFmt), mins = Math.round(S.need * sec / 60);
  const dur = m => m < 60 ? `${Math.max(1, m)} min` : `${Math.floor(m / 60)} h${m % 60 >= 5 ? String(m % 60).padStart(2, "0") : ""}`;
  const msg = `${p.doneToday} / ${p.goal} réponses${ok ? "" : ` · ≈ ${dur(mins)} au total`}`;
  return `<div class="plan-row" style="--c:var(--${p.x.id});--cs:var(--${p.x.id}-soft)">
      <div class="plan-h"><b>${esc(p.t.label)} ${esc(p.x.name.toLowerCase())}</b><button class="plan-x" data-off="${n}" title="Retirer ce contrôle des objectifs">×</button><span class="plan-d">${p.t.week ? "semaine du " + day(p.t.date).replace(/^\S+\s/, "") : day(p.t.date)} · ${p.d === 0 ? "aujourd'hui" : "J-" + p.d}</span></div>
      <div class="plan-bar plan-note" title="Score estimé"><i style="width:${Math.min(100, S.est)}%"></i><s style="left:${S.goal}%"></s></div>
      <div class="plan-f"><span>${msg}</span><span>${Math.round(S.est)} % → ${S.goal} %</span></div>
      <button class="btn small${ok ? " ghost" : " primary"}" data-plan="${n}">${ok ? "Continuer" : "Réviser"}</button>${planBlanc(p, n)}
    </div>`;
}
function noteRow(p, n, day){
  const N = p.N, fr2 = v => String(v).replace(".", ","), ok = N.est >= N.goal;
  const msg = ok ? `Objectif atteint : ${fr2(N.est)}/20. Refais un CCI blanc pour confirmer.`
    : !N.seen ? "Fais un CCI blanc : les 20 questions, rédigées comme à l'écrit."
    : `Encore ${N.left} question${N.left > 1 ? "s" : ""} à remonter pour viser ${N.goal}`;
  return `<div class="plan-row" style="--c:var(--${p.x.id});--cs:var(--${p.x.id}-soft)">
      <div class="plan-h"><b>${esc(p.t.label)} ${esc(p.x.name.toLowerCase())}</b><button class="plan-x" data-off="${n}" title="Retirer ce contrôle des objectifs">×</button><span class="plan-d">${day(p.t.date)} · ${p.d === 0 ? "aujourd'hui" : "J-" + p.d}</span></div>
      <div class="plan-bar plan-note" title="Note estimée"><i style="width:${Math.min(100, N.est / 20 * 100)}%"></i><s style="left:${N.goal / 20 * 100}%"></s></div>
      <div class="plan-f"><span>${msg}</span><span>note estimée <b>${fr2(N.est)}/20</b> · objectif ${N.goal}</span></div>
      <button class="btn small${ok ? " ghost" : " primary"}" data-plan="${n}">${!N.seen ? "CCI blanc" : ok ? "Continuer" : "Réviser"}</button>
    </div>`;
}
function planOffs(){
  const out = [];
  for (const x of Object.values(SUBJECTS)) {
    if (!fmtList(x).length || !x.TARGETS || !(MODS && MODS.has(x.id))) continue;
    for (const t of x.TARGETS) if (t.date && tOff(x, t) && daysTo(t.date) + (t.week ? 6 : 0) >= 0) out.push({x, t});
  }
  return out;
}
// À 3 jours ou moins du contrôle : bouton « Examen blanc » (toutes les questions des QCM d'entraînement, mélangées)
function planBlanc(p, n){
  const B = typeof blancSum === "function" ? (blancSum(p.x, p.t.id) || (p.t.score ? blancSum(p.x, "") : null)) : null;
  const info = B ? `<div class="plan-bl small">Examen blanc${B.done < B.parts ? ` (${B.done}/${B.parts} parties)` : ""} : <b>${Math.round(B.pct)} %</b>${B.rec ? " (reconstitué)" : ""}${B.wrong.length ? ` · ${B.wrong.length} erreur${B.wrong.length > 1 ? "s" : ""}` : ""}</div>` : "";
  const err = B && B.wrong.length ? ` <button class="btn small${p.d <= 1 ? " primary" : " ghost"}" data-blerr="${n}" title="Les questions ratées à l'examen blanc">Mes erreurs (${B.wrong.length})</button>` : "";
  const c = p.d <= 3 && typeof blancConfig === "function" ? blancConfig(p.x, p.t) : null;
  const bl = c ? `<button class="btn small ghost" data-blanc="${n}" title="${esc(c.txt)}">Examen blanc</button>` : "";
  return (bl || err ? `<div class="plan-more">${bl}${err}</div>` : "") + info;
}
function renderPlan(){
  const box = $("plan"); if (!box) return;
  let P = []; try { P = planData(); } catch(e) { console.warn("plan", e); }
  box.innerHTML = planHtml(P);
  // mails qui annoncent peut-être un changement de date ou de salle : à vérifier
  const EM = typeof examMails === "function" ? examMails() : [];
  if (EM.length) {
    const html = `<div class="exam-mails"><div class="plan-top"><span class="plan-t">À vérifier dans tes mails</span></div>${EM.slice(0, 4).map(x => `<div class="exam-mail"><div><b>${esc(x.s)}</b><br><span class="small muted">${esc(x.f)} · ${new Date(x.d).toLocaleDateString("fr-FR", {day: "numeric", month: "short"})} · ${esc(x.p)}</span></div><span class="exam-act">${x.u ? `<a class="btn small ghost" href="${esc(x.u)}" target="_blank" rel="noopener">Ouvrir</a>` : ""}<button class="btn small" data-emvu="${esc(x.id)}">Vu</button></span></div>`).join("")}</div>`;
    if (box.firstElementChild) box.firstElementChild.insertAdjacentHTML("afterbegin", html); else box.innerHTML = `<div class="card plan">${html}</div>`;
    box.querySelectorAll("[data-emvu]").forEach(b => b.onclick = () => { examMailVu(b.dataset.emvu); renderPlan(); });
  }
  // ×, en deux temps pour éviter un retrait par erreur : 1er clic « Retirer ? », 2e clic confirme
  box.querySelectorAll("[data-off]").forEach(b => b.onclick = e => {
    e.stopPropagation();
    if (!b.classList.contains("sure")) { b.classList.add("sure"); b.textContent = "Retirer ?"; setTimeout(() => { if (b.isConnected) { b.classList.remove("sure"); b.textContent = "×"; } }, 4000); return; }
    const p = P[+b.dataset.off]; tOffSet(p.x, p.t.id, true); renderView();
  });
  const offs = planOffs();
  box.querySelectorAll("[data-back]").forEach(b => b.onclick = () => { const o = offs[+b.dataset.back]; tOffSet(o.x, o.t.id, false); renderView(); });
  box.querySelectorAll("[data-goal]").forEach(b => b.onclick = () => { try { localStorage.setItem(planGoalKey(), b.dataset.goal); } catch(e) {} renderPlan(); });
  // « Réviser » lance tout de suite une série : entraînement, le nombre de réponses qu'il reste pour l'objectif du jour,
  // tirage par priorité (questions pas vues depuis 24 h d'abord), réponse à l'oral (sauf questions ouvertes)
  box.querySelectorAll("[data-plan]").forEach(b => b.onclick = () => planLaunch(P[+b.dataset.plan]));
  box.querySelectorAll("select.rendu-pct").forEach(sel => sel.onchange = () => {
    edtLoad(); [...EDT.off].filter(x => x.startsWith("dos|" + sel.dataset.dos + "|")).forEach(x => EDT.off.delete(x));
    edtToggle("dos|" + sel.dataset.dos + "|" + sel.value, true); renderView();
  });
  box.querySelectorAll("[data-blanc]").forEach(b => b.onclick = () => { const p = P[+b.dataset.blanc]; blancLaunch(p.x, p.t); });
  box.querySelectorAll("[data-blerr]").forEach(b => b.onclick = () => { const p = P[+b.dataset.blerr]; blancErrors(p.x, blancSum(p.x, p.t.id) ? p.t.id : ""); });
}
// Lance la série du jour d'un objectif (bouton Réviser, et blocs du programme dans « Cours »)
function planLaunch(p, mins){ {
    S = p.x; S.target = p.t.id; S.sel = new Set(p.themes);
    fmt = S.fmt = p.bestFmt;
    const rest = p.N ? (p.N.seen ? Math.max(p.N.left, 5) : p.x.F.open.filter(q => p.themes.includes(q[1])).length) : p.goal - p.doneToday;
    const open = fmt === "open"; // questions ouvertes : séries de 10 au plus, pas d'oral
    Object.assign(opts, {mode: "train", count: open ? Math.min(10, rest > 0 ? rest : 10) : rest > 0 ? rest : 20, weighted: true, shuffle: true, voice: !open});
    go("subject");
    $("segMode").querySelectorAll("button").forEach(x => x.classList.toggle("on", x.dataset.v === "train"));
    $("segCount").querySelectorAll("button").forEach(x => x.classList.toggle("on", +x.dataset.v === opts.count));
    $("swWeighted").classList.toggle("on", opts.weighted); $("swShuffle").classList.add("on"); $("swVoice").classList.toggle("on", opts.voice);
    if (typeof updCount === "function") updCount();
    if (!S.sess && !$("start").disabled) $("start").click(); // une série en pause : on ne l'écrase pas, la page propose de la reprendre
    if (!open) blocStart(p, mins); else { BLOC = null; blocRender(); } // pas de compte à rebours sur des questions ouvertes : on prend le temps de rédiger
  }
}
// ===== Bloc de révision lancé depuis le programme ou l'objectif du jour =====
// Un minuteur de la durée du bloc (ou du temps estimé pour finir l'objectif du jour) s'affiche pendant la série ;
// il ne tourne que quand la série est à l'écran et pas en pause. Il s'arrête au premier des deux : temps écoulé ou objectif atteint.
let BLOC = null;
// Rythme réel : à la fin de chaque bloc lancé depuis le programme, on mesure le temps passé par réponse
// (temps du minuteur écoulé / réponses données pendant le bloc), par matière et par format.
// Cette mesure remplace les durées par défaut (10 s un vrai/faux, 25 s un QCM, 75 s une question ouverte)
// pour le temps des objectifs, la taille des blocs du programme et la durée des prochains blocs.
// Gardé dans la progression de la matière (mem._pace), donc synchronisé avec ton compte.
function planSec(sub, f){
  const x = SUBJECTS[sub], d = PLAN_SEC[f] || 20, m = x && x.mem && x.mem._pace && x.mem._pace[f] || null;
  return m && m.n >= 15 ? Math.max(4, Math.min(240, m.sec)) : d;
}
function blocRecord(){
  if (!BLOC || BLOC.rec) return; BLOC.rec = true;
  const n = blocDone() - BLOC.n0, used = (BLOC.ms - Math.max(0, BLOC.left)) / 1000;
  if (n < 10 || used < 180) return; // trop court pour mesurer quelque chose de fiable
  const x = SUBJECTS[BLOC.sub]; if (!x || !x.mem) return;
  const P = x.mem._pace && typeof x.mem._pace === "object" ? x.mem._pace : {}, m = P[BLOC.fmt] || {sec: 0, n: 0};
  const w = Math.min(m.n, 300); // les anciennes mesures pèsent au plus 300 réponses : le rythme suit tes progrès
  x.mem._pace = {...P, [BLOC.fmt]: {sec: (m.sec * w + used) / (w + n), n: w + n}, t: Date.now()};
  if (typeof scheduleSave === "function") scheduleSave(x);
}
function blocDone(){ const h = (S && S.mem._h || {})[dayKey()] || {}; return h.a || 0; }
function blocStart(p, mins){
  const sec = planSec(p.x.id, p.bestFmt), rest = Math.max(0, p.goal - p.doneToday);
  if (!mins) mins = Math.max(10, Math.round(rest * sec / 60));
  BLOC = {sub: p.x.id, name: p.x.name, ms: mins * 6e4, left: mins * 6e4, goal: p.goal, last: Date.now(), at: Date.now(), end: null, n0: (((p.x.mem._h || {})[dayKey()] || {}).a || 0), fmt: p.bestFmt};
  blocRender();
}
function blocRender(){
  const el = $("bloc"); if (!el) return;
  if (!BLOC || !S || S.id !== BLOC.sub) { el.classList.add("hidden"); return; }
  el.classList.remove("hidden");
  const n = blocDone(), t = Math.max(0, Math.ceil(BLOC.left / 1000)), mm = Math.floor(t / 60), ss = String(t % 60).padStart(2, "0");
  if (BLOC.end) {
    // révision suivante du programme d'aujourd'hui (autre matière dont l'objectif n'est pas atteint)
    let nx = null;
    try { const d = new Date(); d.setHours(0, 0, 0, 0); const L = EDT.list ? EDT.list.filter(e => !edtHidden(e)) : [];
      nx = (edtProgram([d], L).get(d.toDateString()) || []).filter(b => b.sug && b.sug.kind === "rev" && b.sug.sub !== BLOC.sub).sort((a, b) => a.s - b.s)[0] || null; } catch(e) {}
    el.innerHTML = `<div class="bloc-end"><b>${BLOC.end === "goal" ? "Objectif du jour atteint" : "Temps du bloc écoulé"}</b><span class="small muted">${n} / ${BLOC.goal} réponses</span>
      <span class="row" style="gap:6px"><button class="btn small" id="blocMore">Continuer</button>${nx ? `<button class="btn small primary" id="blocNext">Suivant : ${esc(nx.sug.p.x.name.toLowerCase())}</button>` : `<button class="btn small primary" id="blocStop">Terminer la série</button>`}</span></div>`;
    $("blocMore").onclick = () => { blocRecord(); BLOC = null; blocRender(); };
    if (nx) $("blocNext").onclick = () => { const p = nx.sug.p, m = (nx.e - nx.s) / 6e4; BLOC = null; finish(false); setTimeout(() => planLaunch(p, m), 50); };
    if ($("blocStop")) $("blocStop").onclick = () => { BLOC = null; blocRender(); finish(false); };
    return;
  }
  el.innerHTML = `<div class="bloc-run"><span>${esc(BLOC.name)}</span><b>${mm}:${ss}</b><span class="small muted">${n} / ${BLOC.goal}</span></div><div class="bloc-bar"><i style="width:${Math.min(100, (1 - BLOC.left / BLOC.ms) * 100)}%"></i></div>`;
}
setInterval(() => {
  if (!BLOC) return;
  if (Date.now() - BLOC.at > 6 * 36e5) { BLOC = null; return; } // bloc oublié : on l'abandonne
  const now = Date.now(), live = typeof view !== "undefined" && view === "quiz" && S && S.id === BLOC.sub && !(typeof paused !== "undefined" && paused) && !document.hidden;
  if (live && !BLOC.end) BLOC.left -= now - BLOC.last;
  BLOC.last = now;
  if (!BLOC.end && BLOC.goal > 0 && blocDone() >= BLOC.goal) { BLOC.end = "goal"; blocRecord(); }
  else if (!BLOC.end && BLOC.left <= 0) { BLOC.end = "time"; blocRecord(); }
  if (typeof view !== "undefined" && view === "quiz") blocRender();
}, 1000);

// Intervalle de Wilson à 95 % : fourchette probable d'un taux de réussite, d'autant plus étroite qu'il y a de questions
function wilson(c, n){
  if (!n) return {lo: 0, hi: 1};
  const z = 1.96, p = c / n, z2 = z * z, den = 1 + z2 / n;
  const mid = (p + z2 / (2 * n)) / den, half = z * Math.sqrt(p * (1 - p) / n + z2 / (4 * n * n)) / den;
  return {lo: Math.max(0, mid - half), hi: Math.min(1, mid + half)};
}
