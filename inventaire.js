/* Popote — Inventaire (étape 2c) : avancement par zone et derniers comptages. */
(function () {
  const ZONES = [['Réserve sèche', 38, 52], ['Chambre froide', 21, 34], ['Légumes', 40, 40], ['Congélateur', 18, 24], ['Sans zone', 25, 38]];

  /* [ingrédient, emplacement, dernier comptage, besoin, verdict, note]
     verdict : ['manque'|'couvre'|'inconnu', texte] ; note : ['', 'dlc', 'postit'] */
  const LIGNES = [
    ['Lait de coco', 'Chambre froide · C2', '12 boîtes · 20:31', '46 boîtes', ['manque', 'Manque 34 boîtes'], ['postit', 'carton entamé']],
    ['Feta', 'Chambre froide · C1', '2,0 kg · 20:28', '1,8 kg', ['couvre', 'Couvre'], ['dlc', 'DLC courte']],
    ['Tofu ferme', 'Chambre froide · C1', null, '4 kg', ['inconnu', 'inconnu'], null],
    ['Tofu soyeux', 'Chambre froide · C3', '0 · épuisé', '0,42 kg', ['manque', 'Manque 0,42 kg'], null],
    ['Riz basmati', 'Réserve sèche · A3', '8 kg · 19:55', '6 kg', ['couvre', 'Couvre'], null],
    ['Lentilles corail', 'Réserve sèche · A2', '2 kg · 19:52', '4,5 kg', ['manque', 'Manque 2,5 kg'], null],
    ['Épinards', 'Légumes · L1', '2 kg · 19:40', '8,1 kg', ['manque', 'Manque 6,1 kg'], ['dlc', 'DLC courte']],
    ['Pois chiches secs', null, null, '3 kg', ['inconnu', 'inconnu'], null]
  ];

  function zones() {
    return ZONES.map(z => {
      const p = Math.round(z[1] / z[2] * 100);
      return {
        nom: z[0], fait: z[1] + ' / ' + z[2], pct: p + '%',
        etat: p === 100 ? 'terminé' : (z[2] - z[1]) + ' à compter',
        couleur: p === 100 ? 'var(--vert)' : (z[0] === 'Sans zone' ? 'var(--orange-vif)' : 'var(--accent)')
      };
    });
  }

  function verdict(v, h) {
    if (v[0] === 'manque') return `<span style="color: var(--rouge); font-weight: 700; white-space: nowrap">${h(v[1])}</span>`;
    if (v[0] === 'couvre') return `<span style="color: var(--vert); font-weight: 700">${h(v[1])}</span>`;
    return `<span class="inconnu">${h(v[1])}</span>`;
  }
  function note(n, h) {
    if (!n) return '';
    if (n[0] === 'dlc') return `<span style="background: #FDE7D3; color: var(--orange); font-weight: 700; padding: 2px 6px; border-radius: 4px; font-size: 12px">${h(n[1])}</span>`;
    return `<span style="background: #FFF3C4; padding: 2px 6px; border-radius: 4px; font-size: 12px">${h(n[1])}</span>`;
  }

  Popote.ecran('inventaire', {
    titre: 'Inventaire',
    formes: [['barres', 'Zones en barres'], ['cartes', 'Zones en cartes']],
    rendu(e, P) {
      const h = P.h, z = zones(), forme = P.forme('inventaire');
      const barres = `<div style="display: flex; flex-direction: column; gap: 10px">${z.map(x => `
        <div style="display: grid; grid-template-columns: 160px minmax(0, 1fr) 90px; gap: 12px; align-items: center">
          <span style="font-weight: 600">${h(x.nom)}</span>
          <div style="height: 10px; border-radius: 5px; background: var(--trait); overflow: hidden" role="progressbar" aria-label="${h(x.nom)}" aria-valuenow="${parseInt(x.pct, 10)}" aria-valuemin="0" aria-valuemax="100"><div style="height: 10px; width: ${x.pct}; background: ${x.couleur}"></div></div>
          <span style="text-align: right; color: #3C444C">${h(x.fait)}</span>
        </div>`).join('')}</div>`;
      const cartes = `<div class="grille-5" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px">${z.map(x => `
        <div style="border: 1px solid var(--trait); border-top: 4px solid ${x.couleur}; border-radius: 8px; padding: 12px; display: flex; flex-direction: column; gap: 2px">
          <span style="font-weight: 600">${h(x.nom)}</span>
          <span style="font-family: var(--titre); font-size: 24px; font-weight: 700">${h(x.fait)}</span>
          <span style="font-size: 12px; color: var(--gris)">${h(x.etat)}</span>
        </div>`).join('')}</div>`;

      const lignes = LIGNES.map(l => `<tr>
        <th scope="row" style="font-weight: 600">${h(l[0])}</th>
        <td>${l[1] ? h(l[1]) : '<span style="color: var(--orange)">sans zone</span>'}</td>
        <td class="nb">${l[2] ? h(l[2]) : '<span style="color: var(--orange); font-weight: 700">non compté</span>'}</td>
        <td class="nb">${h(l[3])}</td>
        <td>${verdict(l[4], h)}</td>
        <td>${note(l[5], h)}</td>
      </tr>`).join('');

      return `
      <div class="tete">
        <div style="display: flex; flex-direction: column">
          <span class="sur-titre">Semaine ${h(P.semaine().num)} · étape 2c</span>
          <h1>Inventaire</h1>
        </div>
        <div class="actions"><a class="btn btn-accent" href="#/comptage">Ouvrir l'appli téléphone</a></div>
      </div>

      <section class="carte" style="display: flex; flex-direction: column; gap: 14px">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px; flex-wrap: wrap">
          <h2>Avancement par zone</h2><span class="muet">142 / 188 comptés · ordre des étagères</span>
        </div>
        ${forme === 'cartes' ? cartes : barres}
      </section>

      <div class="carte defile" style="padding: 0">
        <table class="t" style="min-width: 620px">
          <thead><tr>
            <th scope="col" style="width: 24%">Ingrédient</th>
            <th scope="col" style="width: 16%">Emplacement</th>
            <th scope="col" class="nb" style="width: 16%">Dernier comptage</th>
            <th scope="col" class="nb" style="width: 14%">Besoin</th>
            <th scope="col" style="width: 14%">Verdict</th>
            <th scope="col" style="width: 16%">Note</th>
          </tr></thead>
          <tbody>${lignes}</tbody>
        </table>
      </div>`;
    }
  });
})();
