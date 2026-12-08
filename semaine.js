/* Popote — écran « Semaines » : choix de la semaine travaillée, chiffres clés et cycle. */
(function () {
  const ETAPES = [['0', 'Nouvelle'], ['1', 'Listes'], ['2b', 'Repas'], ['2c', 'Inventaire'], ['3', 'Besoins'], ['4', 'Courses'], ['8', 'Imprimer']];
  const ETATS = {
    service: ['Semaine en cours', '#E3F1E8', '#2E7D4F'], prepa: ['En préparation', '#FDEBDD', '#A14B12'],
    menu: ['Menu en cours', '#FFF4D6', '#7A5600'], vide: ['Pas commencée', '#EEF0F2', '#4A535C']
  };
  const K = (lib, val, note, c) => ({ lib, val, note, c: c === 'r' ? '#B42318' : (c === 'o' ? '#A15C00' : '#2E7D4F') });
  /* Avancement sur les 7 étapes affichées, et chiffres clés de chaque semaine. */
  const DETAIL = {
    '50/26': { fait: 7, kpi: [K('Repas prévus', '[N]', 'PDF KBS importé ce matin', 'v'), K('Restes signalés', '3', 'à passer demain', 'o'), K('Chefs', '14 / 14', 'complet', 'v')] },
    '51/26': { fait: 4, kpi: [K('Repas prévus', '[N]', 'PDF KBS importé il y a 2 h', 'v'), K('Inventaire', '142 / 188', '46 non comptés', 'o'), K('Chefs', '13 / 14', 'lundi soir vide', 'r')] },
    '52/26': { fait: 2, kpi: [K('Repas prévus', '[N]', 'PDF KBS : 3 jours sur 7', 'o'), K('Menu', '9 / 14', 'services remplis', 'o'), K('Chefs', 'inconnu', 'ROTA de janvier à coller', 'r')] },
    '01/27': { fait: 0, kpi: [K('Repas prévus', 'inconnu', 'PDF KBS pas encore importé', 'o'), K('Menu', '0 / 14', '', 'o'), K('Chefs', 'inconnu', 'ROTA de janvier à coller', 'o')] }
  };
  const A_CREER = ['02/27 · ven. 8 → jeu. 14 janv.', '03/27 · ven. 15 → jeu. 21 janv.', '04/27 · ven. 22 → jeu. 28 janv.'];

  Popote.ecran('semaine', {
    titre: 'Semaines',
    formes: [['cartes', 'Cartes de semaines'], ['onglets', 'Onglets compacts']],
    etat: () => ({ aCreer: A_CREER[0] }),
    rendu(e, P) {
      const h = P.h;
      const cur = P.semaine();
      const forme = P.forme('semaine');
      const semaines = P.D.semaines.map(s => {
        const d = DETAIL[s.num] || { fait: 0, kpi: [] };
        const et = ETATS[s.etat] || ETATS.vide;
        const on = s.num === cur.num;
        return { s, d, et, on, pct: Math.round(d.fait / ETAPES.length * 100) + '%', barre: s.etat === 'service' ? '#2E7D4F' : 'var(--accent)' };
      });
      const d = DETAIL[cur.num] || { fait: 0, kpi: [] };

      const cartes = `<div class="grille-4">${semaines.map(x => `
        <button type="button" data-action="choisir" data-num="${h(x.s.num)}" aria-pressed="${x.on}" style="text-align: left; cursor: pointer; background: #fff; border: 2px solid ${x.on ? 'var(--accent)' : 'transparent'}; border-radius: 8px; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px">
          <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; width: 100%"><span style="font-family: var(--titre); font-weight: 700; font-size: 20px">${h(x.s.num)}</span><span style="font-size: 12px; color: #6B747D">${h(x.s.dates)}</span></div>
          <span style="align-self: flex-start; font-size: 12px; font-weight: 700; padding: 3px 9px; border-radius: 999px; background: ${x.et[1]}; color: ${x.et[2]}">${h(x.et[0])}</span>
          <div style="height: 6px; width: 100%; border-radius: 3px; background: #E6E8EB; overflow: hidden"><div style="height: 6px; width: ${x.pct}; background: ${x.barre}"></div></div>
        </button>`).join('')}</div>`;

      const onglets = `<div role="tablist" aria-label="Semaines" style="display: flex; flex-wrap: wrap; gap: 4px; border-bottom: 1px solid #C9CED4">${semaines.map(x => `
        <button type="button" role="tab" aria-selected="${x.on}" data-action="choisir" data-num="${h(x.s.num)}" style="cursor: pointer; background: ${x.on ? '#fff' : 'transparent'}; border: 0; border-bottom: 3px solid ${x.on ? 'var(--accent)' : 'transparent'}; padding: 10px 16px; display: flex; gap: 8px; align-items: baseline"><b>${h(x.s.num)}</b><span style="font-size: 12px; color: #6B747D">${h(x.et[0])}</span></button>`).join('')}</div>`;

      const kpi = `<div class="grille-3">${d.kpi.map(k => `
        <div class="kpi"><span>${h(k.lib)}</span><b class="${k.val === 'inconnu' ? 'inconnu' : ''}">${h(k.val)}</b><span style="color: ${k.c}">${h(k.note)}</span></div>`).join('')}</div>`;

      const cycle = `<div class="carte" style="padding: 20px; display: flex; flex-direction: column; gap: 16px">
        <h2>Cycle de la semaine ${h(cur.num)}</h2>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); gap: 12px 6px">${ETAPES.map((n, i) => `
          <div style="display: flex; flex-direction: column; gap: 6px; align-items: flex-start">
            <div style="height: 6px; width: 100%; border-radius: 3px; background: ${i < d.fait ? '#2E7D4F' : (i === d.fait ? 'var(--accent)' : '#E6E8EB')}"></div>
            <span style="font-family: var(--titre); font-weight: 700; font-size: 15px; color: ${i <= d.fait ? '#1E2329' : '#8A939C'}">${h(n[0])}</span>
            <span style="font-size: 12px; line-height: 1.3; color: #3C444C">${h(n[1])}</span>
          </div>`).join('')}</div>
      </div>`;

      return `
      <div class="tete" style="align-items: center">
        <h1>Semaines</h1>
        <form data-action="creer" style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; background: #fff; border: 1px solid #C9CED4; border-radius: 8px; padding: 10px 14px">
          <label for="nouvelle-semaine" style="font-weight: 600">Préparer une autre semaine</label>
          <select id="nouvelle-semaine" class="saisie" data-change="aCreer">${A_CREER.map(o => `<option${o === e.aCreer ? ' selected' : ''}>${h(o)}</option>`).join('')}</select>
          <button type="submit" class="btn">Créer</button>
        </form>
      </div>
      ${forme === 'onglets' ? onglets : cartes}
      ${kpi}
      ${cycle}`;
    },
    actions: {
      choisir(e, data, el, ev, P) { P.choisirSemaine(data.num); return false; },
      aCreer(e, data) { e.aCreer = data.valeur; return false; },
      creer(e, data, el, ev, P) {
        P.message('Semaine ' + e.aCreer.split(' ·')[0] + ' créée en démo : le menu de la semaine précédente y est copié.');
        return false;
      }
    }
  });
})();
