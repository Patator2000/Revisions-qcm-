// Physio : on ne révise plus en vrai/faux mais en QCM type CT (5 propositions, 1 point par question, -1 / (nombre de fausses) par proposition fausse cochée).
// Les vrais/faux de la banque sont regroupés ici, par thème (et par schéma), en QCM « Sont des propositions exactes ».
// Les justes sont répartis entre les questions pour qu'il y en ait au moins un par question.
(function(){
  const groups = new Map();
  PHYSIO_Q.forEach((q, i) => {
    const img = typeof q[5] === "string" && /^img\//.test(q[5]) ? q[5] : "";
    const k = q[1] + "|" + img;
    if (!groups.has(k)) groups.set(k, {th: q[1], img, items: []});
    groups.get(k).items.push({q, i});
  });
  const LET = "ABCDEFG";
  for (const g of groups.values()) {
    const n = g.items.length, k = Math.max(1, Math.ceil(n / 5)), chunks = [...Array(k)].map(() => []);
    // les justes d'abord, puis les faux, distribués à tour de rôle ; chaque question garde l'ordre du cours
    let c = 0;
    for (const it of g.items.filter(x => x.q[3] === 1).concat(g.items.filter(x => x.q[3] !== 1))) { chunks[c % k].push(it); c++; }
    const lab = String(PHYSIO_THEMES[g.th] || g.th).replace(/^.*?\s-\s/, "");
    // chaque question a toujours 5 propositions : on complète avec d'autres affirmations du même thème,
    // puis, si le thème en a moins de 5, avec celles du thème voisin (même type : CM ou TD)
    const pool = g.items.slice();
    if (g.img) [...groups.values()].filter(h => !h.img && h.th === g.th).forEach(h => h.items.forEach(it => pool.push(it)));
    if (pool.length < 5) {
      const fam = g.th[0], num = +g.th.slice(1);
      [...groups.values()].filter(h => !h.img && h !== g && h.th[0] === fam).sort((a, b) => Math.abs(+a.th.slice(1) - num) - Math.abs(+b.th.slice(1) - num))
        .forEach(h => h.items.forEach(it => pool.push(it)));
    }
    chunks.forEach(ch => { let j = 0; const have = new Set(ch.map(x => x.i));
      const others = pool.filter(x => !have.has(x.i)); while (ch.length < 5 && j < others.length) ch.push(others[j++]); });
    chunks.forEach((ch, ci) => {
      ch.sort((a, b) => a.i - b.i);
      const props = ch.map(x => { const t = g.img ? x.q[2].replace(/^Schéma\s*:\s*/, "") : x.q[2]; return t.charAt(0).toUpperCase() + t.slice(1); });
      const good = ch.map((x, j) => x.q[3] === 1 ? j : -1).filter(j => j >= 0);
      let expl = ch.map((x, j) => `${LET[j]} : ${x.q[3] === 1 ? "vrai" : "faux"}. ${x.q[4]}`);
      // schéma avec une seule proposition, ou sans proposition juste : on ajoute « aucune n'est exacte » pour garder un vrai QCM
      if (props.length < 2 || !good.length) { props.push("Aucune des propositions ci-dessus n'est exacte"); if (!good.length) { good.push(props.length - 1); expl.push(`${LET[props.length - 1]} : vrai.`); } else expl.push(`${LET[props.length - 1]} : faux.`); }
      const stem = (g.img ? `${lab}, schéma « ${g.img.replace(/^.*\/|\.\w+$/g, "").replace(/^c\d+_/, "").replace(/_/g, " ")} » : sont des propositions exactes` : `${lab} : sont des propositions exactes`) + (k > 1 ? ` (lot ${ci + 1} sur ${k})` : "") + " :";
      const row = [ch[0].q[0], g.th, stem, props, good, expl.join(" ")];
      row.src = "lot";
      if (g.img) row.push(g.img);
      PHYSIO_MCQ.push(row);
    });
  }
  PHYSIO_Q.length = 0;
})();
