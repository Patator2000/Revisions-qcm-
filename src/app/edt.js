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
function edtCard(){
  edtLoad();
  const L = EDT.list.filter(e => !edtHidden(e)), now = Date.now(), cur = L.find(e => e.s <= now && e.e > now), next = L.find(e => e.s > now);
  const ev = cur || next;
  const foot = EDT.has === false ? `<span>à connecter</span><span></span>`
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
const EDT_UI = {week: 0, day: null, sel: null};
function edtMonday(t){ const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; }
function edtRender(){
  const box = $("edtBody"); if (!box || view !== "edt") return;
  edtLoad();
  if (typeof SB_USER === "undefined" || !SB_USER) { box.innerHTML = `<p class="muted">Connecte-toi à ton profil pour voir tes cours.</p>`; return; }
  const now = Date.now(), mob = window.innerWidth <= 700;
  const mon = edtMonday(now); mon.setDate(mon.getDate() + 7 * EDT_UI.week);
  const days = [...Array(6)].map((_, i) => { const d = new Date(mon); d.setDate(d.getDate() + i); return d; });
  const inDay = (e, d) => new Date(e.s).toDateString() === d.toDateString();
  const vis = EDT.list.filter(e => !edtHidden(e)), hid = EDT.list.filter(e => edtHidden(e) && e.e > now);
  let cols = days.filter((d, i) => i < 5 || vis.some(e => inDay(e, d)));
  if (mob) { // sur téléphone : un jour à la fois, aujourd'hui par défaut (ou lundi les autres semaines)
    let k = EDT_UI.day; const ti = days.findIndex(d => d.toDateString() === new Date(now).toDateString());
    if (k === null || k >= cols.length) k = EDT_UI.week === 0 && ti >= 0 && ti < cols.length ? ti : 0;
    EDT_UI.day = k;
  }
  const shown = mob ? [cols[EDT_UI.day]] : cols;
  const evs = vis.filter(e => shown.some(d => inDay(e, d)));
  const H0 = Math.min(8, ...evs.map(e => new Date(e.s).getHours())), H1 = Math.max(18, ...evs.map(e => Math.ceil((new Date(e.e).getHours() * 60 + new Date(e.e).getMinutes()) / 60)));
  const PX = 46, top = t => { const d = new Date(t); return ((d.getHours() - H0) * 60 + d.getMinutes()) / 60 * PX; };
  const fin = new Date(mon); fin.setDate(fin.getDate() + 5);
  const title = mob ? edtDay(shown[0].getTime()) : `Semaine du ${mon.getDate()} ${mon.toLocaleDateString("fr-FR", {month: "long"})}`;
  const nav = `<div class="edt-nav"><button class="mail-ico" id="edtPrev" aria-label="Semaine précédente" ${EDT_UI.week <= 0 ? "disabled" : ""}>‹</button>
    <b>${esc(title)}</b><button class="mail-ico" id="edtNext" aria-label="Semaine suivante" ${EDT_UI.week >= 3 ? "disabled" : ""}>›</button>
    <span class="edt-st small muted">${EDT.busy ? "Mise à jour…" : EDT.err ? esc(EDT.err) : ""}</span>
    <button class="mail-ico${EDT.busy ? " spin" : ""}" id="edtRefresh" title="Actualiser" aria-label="Actualiser"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg></button></div>`;
  const tabs = mob ? `<div class="edt-tabs">${cols.map((d, i) => `<button data-eday="${i}" class="${i === EDT_UI.day ? "on" : ""}${d.toDateString() === new Date(now).toDateString() ? " today" : ""}">${d.toLocaleDateString("fr-FR", {weekday: "short"}).replace(".", "")}<br><b>${d.getDate()}</b></button>`).join("")}</div>` : "";
  const hours = [...Array(H1 - H0 + 1)].map((_, i) => `<div class="edt-h" style="top:${i * PX}px">${H0 + i} h</div>`).join("");
  const nowLine = d => d.toDateString() === new Date(now).toDateString() && new Date(now).getHours() >= H0 && new Date(now).getHours() < H1 ? `<div class="edt-now" style="top:${top(now)}px"></div>` : "";
  const grid = `<div class="edt-grid" style="--cols:${shown.length}">
    ${mob ? "" : `<div></div>${shown.map(d => `<div class="edt-ch${d.toDateString() === new Date(now).toDateString() ? " today" : ""}">${d.toLocaleDateString("fr-FR", {weekday: "short"}).replace(".", "")} <b>${d.getDate()}</b></div>`).join("")}`}
    <div class="edt-hours" style="height:${(H1 - H0) * PX}px">${hours}</div>
    ${shown.map(d => `<div class="edt-col" style="height:${(H1 - H0) * PX}px">${[...Array(H1 - H0)].map((_, i) => `<i style="top:${i * PX}px"></i>`).join("")}${nowLine(d)}
      ${vis.filter(e => inDay(e, d)).map(e => `<button class="edt-ev${e.e <= now ? " past" : ""}${EDT_UI.sel === edtId(e) ? " sel" : ""}" data-eid="${esc(edtId(e))}" style="top:${top(e.s)}px;height:${Math.max(20, top(e.e) - top(e.s) - 2)}px;--ec:${edtColor(e.t)}">
        <b>${esc(e.t.replace(/\s*-\s*B\d+$/, ""))}</b><span>${edtH(e.s)} · ${esc(edtRoom(e.l) || "salle à venir")}</span></button>`).join("")}</div>`).join("")}
  </div>`;
  const s = EDT_UI.sel && vis.find(e => edtId(e) === EDT_UI.sel);
  const det = s ? `<div class="edt-det" style="--ec:${edtColor(s.t)}"><div><b>${esc(s.t)}</b><br><span class="small">${edtDay(s.s)}, ${edtH(s.s)} - ${edtH(s.e)}</span><br><span class="small muted">${esc(edtRoom(s.l) || "salle à venir")}${s.p ? " · " + esc(s.p.toLowerCase().replace(/(^|[\s,-])\S/g, c => c.toUpperCase())) : ""}</span></div>
    <button class="btn small ghost" id="edtOff">Retirer ce cours</button></div>` : "";
  const back = hid.length ? `<div class="plan-off small muted">Retiré${hid.length > 1 ? "s" : ""} : ${hid.map(e => `<button class="plan-back" data-eon="${esc(edtId(e))}" title="Remettre ce cours">${esc(e.t.replace(/\s*-\s*B\d+$/, ""))}, ${edtDay(e.s).toLowerCase()} ${edtH(e.s)} ↺</button>`).join(" ")}</div>` : "";
  box.innerHTML = nav + tabs + det + grid + back;
  $("edtRefresh").onclick = () => edtFetch(true);
  $("edtPrev").onclick = () => { EDT_UI.week--; EDT_UI.day = null; EDT_UI.sel = null; edtRender(); };
  $("edtNext").onclick = () => { EDT_UI.week++; EDT_UI.day = null; EDT_UI.sel = null; edtRender(); };
  box.querySelectorAll("[data-eday]").forEach(b => b.onclick = () => { EDT_UI.day = +b.dataset.eday; EDT_UI.sel = null; edtRender(); });
  box.querySelectorAll("[data-eid]").forEach(b => b.onclick = () => { EDT_UI.sel = EDT_UI.sel === b.dataset.eid ? null : b.dataset.eid; edtRender(); });
  const off = $("edtOff");
  if (off) off.onclick = () => {
    if (!off.classList.contains("sure")) { off.classList.add("sure"); off.textContent = "Confirmer le retrait"; setTimeout(() => { if (off.isConnected) { off.classList.remove("sure"); off.textContent = "Retirer ce cours"; } }, 4000); return; }
    const id = EDT_UI.sel; EDT_UI.sel = null; edtToggle(id, true);
  };
  box.querySelectorAll("[data-eon]").forEach(b => b.onclick = () => { const e = EDT.list.find(x => edtId(x) === b.dataset.eon); if (e) EDT.off.delete(e.s + "|" + e.t); edtToggle(b.dataset.eon, false); });
}
function edtOnView(){ edtRender(); edtFetch(false); }
