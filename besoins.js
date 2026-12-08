/* Popote — Besoins (étape 3) : besoin net par ingrédient, triable, avec « inconnu » jamais 0. */
(function () {
  /* [nom, besoin N, compté, note compté, reste N-1, sécurité, à commander, note commande, qté forcée, note forcée, fournisseur] */
  const R = [
    ['Épinards', '8,1 kg', '2,0 kg', '', '0,5 kg', '0,5 kg', '7,1 kg', '', '', '', 'Mme Ledru'],
    ['Lait de coco', '46 boîtes', '12 boîtes', '', '0', '4 boîtes', '38 boîtes', 'arrondi : 4 cartons de 12 (48)', '', '', 'Cadencier Hyper U'],
    ['Tofu ferme', '4,0 kg', 'inconnu', 'non compté', 'inconnu', '1 kg', '4,0 kg', 'besoin N entier', '', '', 'Promocash'],
    ['Feta', '1,8 kg', '2,0 kg', '', '0,3 kg', 'non renseignée', '0,1 kg', '', '', '', 'Promocash'],
    ['Oignons', '9,4 kg', '3,0 kg', '', '1,2 kg', '2 kg', '9,6 kg', '', '12 kg', 'filet de 12 kg · responsable · 17/12', 'Cadencier Hyper U'],
    ['Lentilles corail', '4,5 kg', '2,0 kg', '', '0,8 kg', '1 kg', '4,3 kg', 'arrondi : 1 sac de 5 kg', '', '', 'Promocash'],
    ['Tofu soyeux', '0,42 kg', '0 · épuisé', '', '0', '0', '0,42 kg', '', '', '', 'À classer'],
    ['Feuilles de lasagne SG', '0,36 kg', '1,0 kg', '', '0', '0,5 kg', '0', '', '', '', 'Drive Hyper U']
  ];
  const FOURNISSEURS = ['Drive Hyper U', 'Mme Ledru', 'Cadencier Hyper U', 'Promocash', 'Manjushri', 'Sans fournisseur'];
  const DEPUIS = ['lundi midi', 'dimanche soir', 'samedi midi'];
  const cmp = (a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' });

  Popote.ecran('besoins', {
    titre: 'Besoins',
    etat: () => ({ col: 'nom', sens: 1, depuis: 'lundi midi', fourn: {}, secu: {} }),
    actions: {
      trier(e, d) { if (e.col === d.col) e.sens = -e.sens; else { e.col = d.col; e.sens = 1; } },
      depuis(e, d) { e.depuis = d.valeur; },
      recalculer(e, d, el, ev, P) { P.message('Besoins recalculés à partir de ' + e.depuis + ' (démo : chiffres inchangés).'); },
      classer(e, d, el, ev, P) { e.fourn[d.nom] = d.valeur; P.message(d.nom + ' → ' + d.valeur); },
      securite(e, d) { e.secu[d.nom] = d.valeur; }
    },
    rendu(e, P) {
      const h = P.h, O = 'var(--orange)';
      const lignes = R.map(r => {
        const fourn = e.fourn[r[0]] || r[10];
        const secuSaisie = e.secu[r[0]];
        const nr = r[5] === 'non renseignée' && !secuSaisie;
        const sm = r[5].match(/^([\d,]+)\s*(.*)$/);
        return {
          nom: r[0], besoin: r[1], compte: r[2], compteNote: r[3], inc: r[2] === 'inconnu', reste: r[4],
          secuVal: secuSaisie != null ? secuSaisie : (sm ? sm[1] : ''), secuUnite: sm && sm[2] ? sm[2] : 'kg', nr,
          cmd: r[6], cmdNote: r[7], force: r[8], forceNote: r[9], fourn, classer: fourn === 'À classer'
        };
      }).sort((a, b) => e.sens * (cmp(a[e.col], b[e.col]) || cmp(a.nom, b.nom)));

      const fl = c => e.col === c ? (e.sens === 1 ? 'A → Z' : 'Z → A') : '↕';
      const ar = c => e.col === c ? (e.sens === 1 ? 'ascending' : 'descending') : 'none';
      const bTri = (c, lib) => `<button type="button" data-action="trier" data-col="${c}" style="font: inherit; color: inherit; background: none; border: 0; padding: 4px 0; cursor: pointer; display: inline-flex; gap: 6px; align-items: center">${lib} <span style="color: var(--encre)">${fl(c)}</span></button>`;

      const corps = lignes.map(r => `<tr>
        <th scope="row" style="font-weight: 600">${h(r.nom)}</th>
        <td class="nb">${h(r.besoin)}</td>
        <td class="nb"><span class="${r.inc ? 'inconnu' : ''}">${h(r.compte)}</span>${r.compteNote ? `<span style="display: block; font-size: 12px; color: var(--gris)">${h(r.compteNote)}</span>` : ''}</td>
        <td class="nb">${r.reste === 'inconnu' ? '<span class="inconnu">inconnu</span>' : h(r.reste)}</td>
        <td class="nb"><label style="display: inline-flex; gap: 4px; align-items: center"><input value="${h(r.secuVal)}" placeholder="à saisir" inputmode="decimal" aria-label="Stock de sécurité, ${h(r.nom)}" data-change="securite" data-nom="${h(r.nom)}" style="width: 72px; padding: 5px 6px; border: 1px ${r.nr ? 'dashed ' + O : 'solid var(--trait-fort)'}; border-radius: 6px; text-align: right; background: ${r.nr ? '#FDE7D3' : '#fff'}"><span class="muet">${h(r.secuUnite)}</span></label></td>
        <td class="nb" style="font-weight: 700; ${r.force ? 'color: var(--gris); text-decoration: line-through' : ''}">${h(r.cmd)}${r.cmdNote ? `<span style="display: block; font-weight: 400; font-size: 12px; color: var(--gris); text-decoration: none">${h(r.cmdNote)}</span>` : ''}</td>
        <td>${r.force ? `<span style="font-weight: 700">${h(r.force)}</span><span style="display: block; font-size: 12px; color: var(--gris)">${h(r.forceNote)}</span>` : ''}</td>
        <td>${r.classer
          ? `<select aria-label="Fournisseur pour ${h(r.nom)}" data-change="classer" data-nom="${h(r.nom)}" style="font-weight: 700; color: ${O}; background: #FDE7D3; border: 1px solid ${O}; border-radius: 6px; padding: 7px 8px; max-width: 100%"><option selected>À classer</option>${FOURNISSEURS.map(f => `<option>${h(f)}</option>`).join('')}</select>`
          : h(r.fourn)}</td>
      </tr>`).join('');

      return `
      <div class="tete">
        <div style="display: flex; flex-direction: column">
          <span class="sur-titre">Semaine ${h(P.semaine().num)} · étape 3</span>
          <h1>Besoins</h1>
        </div>
        <div class="actions">
          <label for="depuis" style="font-weight: 600">Reste de la semaine en cours à partir de</label>
          <select id="depuis" class="saisie" data-change="depuis">${DEPUIS.map(o => `<option${o === e.depuis ? ' selected' : ''}>${h(o)}</option>`).join('')}</select>
          <button type="button" class="btn btn-sombre" data-action="recalculer">Recalculer</button>
        </div>
      </div>

      <div class="carte defile" style="padding: 0">
        <table class="t" style="min-width: 900px">
          <thead><tr>
            <th scope="col" aria-sort="${ar('nom')}" style="width: 15%">${bTri('nom', 'Ingrédient')}</th>
            <th scope="col" class="nb" style="width: 9%">Besoin N</th>
            <th scope="col" class="nb" style="width: 11%">Compté</th>
            <th scope="col" class="nb" style="width: 9%">Reste N-1</th>
            <th scope="col" class="nb" style="width: 12%">Sécurité<span style="display: block; font-weight: 400">enregistrée dans Ingrédients</span></th>
            <th scope="col" class="nb" style="width: 14%">À commander</th>
            <th scope="col" style="width: 14%">Qté forcée</th>
            <th scope="col" aria-sort="${ar('fourn')}" style="width: 16%">${bTri('fourn', 'Fournisseur')}</th>
          </tr></thead>
          <tbody>${corps}</tbody>
        </table>
      </div>`;
    }
  });
})();
