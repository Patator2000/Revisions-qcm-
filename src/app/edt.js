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
function edtVisible(){ return EDT.list.filter(e => !EDT.off.has(edtId(e))); }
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
  const L = edtVisible(), now = Date.now(), cur = L.find(e => e.s <= now && e.e > now), next = L.find(e => e.s > now);
  const ev = cur || next;
  const foot = EDT.has === false ? `<span>à connecter</span><span></span>`
    : ev ? `<span>${cur ? "en cours" : edtDay(ev.s).toLowerCase() + " " + edtH(ev.s)} · ${esc(ev.t)}</span><span></span>`
    : `<span>${EDT.busy ? "..." : "aucun cours à venir"}</span><span></span>`;
  return `<button class="subj" data-mod-open="edt" style="--c:var(--edt);--cs:var(--edt-soft)">
    <div class="ico">${MODULE_EXTRA.edt.icon}</div><h3>Cours</h3><div class="foot">${foot}</div></button>`;
}
function bindEdtCard(){ const c = $("subjects").querySelector('[data-mod-open="edt"]'); if (c) c.onclick = () => go("edt"); }
function edtRender(){
  const box = $("edtBody"); if (!box || view !== "edt") return;
  edtLoad();
  if (typeof SB_USER === "undefined" || !SB_USER) { box.innerHTML = `<p class="muted">Connecte-toi à ton profil pour voir tes cours.</p>`; return; }
  const now = Date.now(), all = EDT.list.filter(e => e.e > now), list = all.filter(e => !EDT.off.has(edtId(e))), hid = all.filter(e => EDT.off.has(edtId(e))), days = new Map();
  list.forEach(e => { const k = new Date(e.s).toDateString(); if (!days.has(k)) days.set(k, []); days.get(k).push(e); });
  const head = `<div class="notes-head"><span class="small muted">${EDT.busy ? "Mise à jour…" : EDT.err ? esc(EDT.err) : ""}</span>
    <button class="mail-ico${EDT.busy ? " spin" : ""}" id="edtRefresh" title="Actualiser" aria-label="Actualiser"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg></button></div>`;
  box.innerHTML = head + (!list.length ? `<p class="muted">${EDT.busy ? "Chargement…" : "Aucun cours dans les 15 prochains jours."}</p>`
    : [...days.values()].map(d => `<div class="edt-day"><b class="edt-dh">${edtDay(d[0].s)}</b>${d.map(e => `<div class="edt-it${e.s <= now ? " now" : ""}"><span class="edt-t">${edtH(e.s)}<br><span class="small muted">${edtH(e.e)}</span></span><span><b>${esc(e.t)}</b><br><span class="small muted">${esc(edtRoom(e.l))}${e.p ? " · " + esc(e.p.toLowerCase().replace(/(^|[\s,-])\S/g, c => c.toUpperCase())) : ""}</span></span><button class="plan-x" data-eoff="${esc(edtId(e))}" title="Retirer ce cours (annulé…)">×</button></div>`).join("")}</div>`).join(""))
    + (hid.length ? `<div class="plan-off small muted">Retiré${hid.length > 1 ? "s" : ""} : ${hid.map(e => `<button class="plan-back" data-eon="${esc(edtId(e))}" title="Remettre ce cours">${esc(e.t)}, ${edtDay(e.s).toLowerCase()} ${edtH(e.s)} ↺</button>`).join(" ")}</div>` : "");
  $("edtRefresh").onclick = () => edtFetch(true);
  // ×, en deux temps comme pour les contrôles : 1er clic « Retirer ? », 2e clic confirme
  box.querySelectorAll("[data-eoff]").forEach(b => b.onclick = () => {
    if (!b.classList.contains("sure")) { b.classList.add("sure"); b.textContent = "Retirer ?"; setTimeout(() => { if (b.isConnected) { b.classList.remove("sure"); b.textContent = "×"; } }, 4000); return; }
    edtToggle(b.dataset.eoff, true);
  });
  box.querySelectorAll("[data-eon]").forEach(b => b.onclick = () => edtToggle(b.dataset.eon, false));
}
function edtOnView(){ edtRender(); edtFetch(false); }
