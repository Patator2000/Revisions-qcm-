// ================= Notes (TOMUSS) =================
// TOMUSS publie un flux RSS des dernières notes saisies (les 10 plus récentes par semestre).
// Le flux ne se lit pas depuis un autre site : la base Supabase va le chercher (rpc tomuss_feed).
// Le jeton du flux est rangé dans la table « tomuss », lisible par son seul propriétaire.
// Les notes reçues sont gardées sur l'appareil : l'historique dépasse ainsi les 10 du flux.
MODULE_EXTRA.notes = {id: "notes", name: "Notes", desc: "Tes notes TOMUSS dès qu'elles sont saisies.",
  icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5h7.5L19 8v12.5H7z"/><path d="M14.5 3.5V8H19"/><path d="M10 13h6M10 16.5h4"/></svg>'};
const NOTES = {list: null, seen: 0, has: null, busy: false, err: "", at: 0};
function notesKey(){ return "kinesis-notes-" + (typeof SB_USER !== "undefined" && SB_USER ? SB_USER.id : "local"); }
function notesLoad(){
  if (NOTES.list) return;
  try { const r = JSON.parse(localStorage.getItem(notesKey()) || "null"); NOTES.list = (r && r.list) || []; NOTES.seen = (r && r.seen) || 0; }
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
    out.push({k: sem + "|" + ue + "|" + col, ue, col, val, nom: desc[0] || ue, prof, date, sem});
  });
  return out;
}
async function notesFetch(force){
  notesLoad();
  if (NOTES.busy || typeof SB === "undefined" || !SB || !SB_USER) return;
  if (!force && Date.now() - NOTES.at < 10 * 60e3) return; // au plus toutes les 10 min sans demande
  NOTES.busy = true; NOTES.err = ""; notesRender();
  try {
    const t = await SB.from("tomuss").select("user_id").eq("user_id", SB_USER.id).maybeSingle();
    NOTES.has = !!(t.data);
    if (NOTES.has) {
      const got = [];
      for (const sem of notesSems()) {
        const r = await SB.rpc("tomuss_feed", {sem});
        if (r.error) throw new Error(r.error.message);
        if (r.data) got.push(...notesParse(r.data, sem));
      }
      const by = new Map(NOTES.list.map(n => [n.k, n]));
      got.forEach(n => { const o = by.get(n.k); if (!o || o.date < n.date || o.val !== n.val) by.set(n.k, n); });
      NOTES.list = [...by.values()].sort((a, b) => b.date - a.date);
      if (!NOTES.seen) NOTES.seen = NOTES.list.length ? NOTES.list[0].date : 1; // première fois : rien n'est « nouveau »
      notesSave(); NOTES.at = Date.now();
    }
  } catch(e) { NOTES.err = "TOMUSS ne répond pas pour l'instant"; console.warn("notes", e); }
  NOTES.busy = false; notesRender();
  if (view === "home") { const c = $("subjects").querySelector('[data-mod-open="notes"]'); if (c) c.outerHTML = notesCard(); bindNotesCard(); }
}
function notesNew(){ notesLoad(); return NOTES.list.filter(n => n.date > NOTES.seen); }
function notesFmt(v){ return String(v).replace(/(\d)\.(\d)/g, "$1,$2"); }
function notesWhen(t){ const d = new Date(t); return d.toLocaleDateString("fr-FR", {day: "numeric", month: "short"}); }
// Bloc « Notes » sur le tableau de bord
function notesCard(){
  notesLoad();
  const nv = notesNew(), last = NOTES.list[0];
  const foot = NOTES.has === false ? `<span>à connecter</span><span></span>`
    : last ? `<span>${esc(last.ue.replace(/^UE-/, ""))} : ${esc(notesFmt(last.val))}</span><span>${nv.length ? nv.length + " nouvelle" + (nv.length > 1 ? "s" : "") : notesWhen(last.date)}</span>`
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
  const groups = new Map();
  NOTES.list.forEach(n => { if (!groups.has(n.ue)) groups.set(n.ue, []); groups.get(n.ue).push(n); });
  const head = `<div class="notes-head"><span class="small muted">${NOTES.busy ? "Mise à jour…" : NOTES.err ? esc(NOTES.err) : NOTES.at ? "À jour" : ""}</span>
    <button class="mail-ico${NOTES.busy ? " spin" : ""}" id="notesRefresh" title="Actualiser" aria-label="Actualiser"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg></button></div>`;
  const body = !NOTES.list.length ? `<p class="muted">${NOTES.busy ? "Chargement…" : "Aucune note publiée pour l'instant."}</p>`
    : [...groups.values()].map(g => `<div class="notes-ue"><div class="notes-ue-h"><b>${esc(g[0].nom)}</b><span class="small muted">${esc(g[0].ue.replace(/^UE-/, ""))}</span></div>
      ${g.map(n => `<div class="notes-it${nv.has(n.k) ? " new" : ""}"><span class="notes-col">${esc(n.col.replace(/_+/g, " ").trim())}</span><b class="notes-val">${esc(notesFmt(n.val))}</b><span class="small muted">${notesWhen(n.date)}${n.prof ? " · " + esc(n.prof) : ""}</span></div>`).join("")}</div>`).join("");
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
