/* Popote — écran « Repas et chefs » : nombre de repas (KBS), marge de sécurité, chefs lus dans la ROTA. */
(function () {
  const MOIS = [
    ['Décembre', 'décembre', 'docs.google.com/spreadsheets/d/…/ROTA MENSUELLE DÉCEMBRE 2026', 'lue 17/12'],
    ['Janvier', 'janvier', '', 'à coller'],
    ['Février', 'février', '', 'à coller']
  ];
  const MARGES = [['aucune', 'Aucune'], ['pct', 'Pourcentage'], ['tranche', 'Par tranche']];
  const champ = 'font-size: 14px; padding: 7px 8px; border: 1px solid #C9CED4; border-radius: 6px; text-align: right; background: #fff';

  Popote.ecran('repas', {
    titre: 'Repas et chefs',
    formes: [['colonnes', 'Jours en colonnes'], ['lignes', 'Jours en lignes']],
    etat: () => ({ mois: 0, marge: 'pct', pct: '', parTranche: '', tranche: '', liens: MOIS.map(m => m[2]), heure1: '', heure2: '', changementVu: false }),
    rendu(e, P) {
      const h = P.h;
      const sem = P.semaine();
      const jours = P.D.jours.map((n, i) => ({ nom: n, inconnu: i === 6 }));
      const forme = P.forme('repas');

      const marge = `
      <div style="display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center; padding: 12px 14px; background: #FAFAFB; border: 1px solid #E6E8EB; border-radius: 8px">
        <span style="font-weight: 600">Marge de sécurité</span>
        <div role="group" aria-label="Type de marge" style="display: flex; background: #fff; border: 1px solid #C9CED4; border-radius: 8px; padding: 3px">
          ${MARGES.map(m => `<button type="button" data-action="marge" data-mode="${m[0]}" aria-pressed="${e.marge === m[0]}" style="background: ${e.marge === m[0] ? '#1E2329' : 'transparent'}; color: ${e.marge === m[0] ? '#fff' : '#1E2329'}; border: 0; border-radius: 6px; padding: 8px 12px; font-weight: 600; cursor: pointer">${m[1]}</button>`).join('')}
        </div>
        ${e.marge === 'pct' ? `<label style="display: flex; gap: 6px; align-items: center">+ <input inputmode="decimal" placeholder="ex. 5" aria-label="Marge en pourcentage" value="${h(e.pct)}" data-change="champ" data-nom="pct" style="width: 64px; ${champ}"> % des repas de chaque service</label>` : ''}
        ${e.marge === 'tranche' ? `<span style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center">+ <input inputmode="numeric" placeholder="ex. 2" aria-label="Repas ajoutés par tranche" value="${h(e.parTranche)}" data-change="champ" data-nom="parTranche" style="width: 56px; ${champ}"> repas par tranche de <input inputmode="numeric" placeholder="ex. 20" aria-label="Taille de la tranche, en couverts" value="${h(e.tranche)}" data-change="champ" data-nom="tranche" style="width: 56px; ${champ}"> couverts entamée</span>` : ''}
        <span style="flex-basis: 100%; font-size: 12px; color: #6B747D">Ajoutée aux repas importés pour calculer les besoins et les quantités des fiches ; le chiffre KBS reste affiché tel quel.</span>
      </div>`;

      const diner = j => j.inconnu
        ? { total: '<span class="inconnu">inconnu</span>', detail: 'absent du PDF KBS', fond: '#FDF1E7' }
        : { total: '[N]', detail: '[N] végé · [N] VSG', fond: 'transparent' };

      const colonnes = `
      <div class="defile">
        <div style="display: grid; grid-template-columns: 110px repeat(7, minmax(100px, 1fr)); min-width: 900px; border-top: 1px solid #E6E8EB">
          <span style="padding: 10px 8px; border-bottom: 1px solid #E6E8EB"></span>
          ${jours.map(j => `<span style="padding: 10px 8px; border-bottom: 1px solid #E6E8EB; border-left: 1px solid #E6E8EB; font-weight: 700">${h(j.nom)}</span>`).join('')}
          <span style="padding: 10px 8px; border-bottom: 1px solid #E6E8EB; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #6B747D">Petit-déj.</span>
          ${jours.map(() => `<span style="padding: 10px 8px; border-bottom: 1px solid #E6E8EB; border-left: 1px solid #E6E8EB; font-family: var(--titre); font-weight: 700; font-size: 16px">[N]</span>`).join('')}
          <span style="padding: 10px 8px; border-bottom: 1px solid #E6E8EB; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #6B747D">Déjeuner</span>
          ${jours.map(() => `<div style="padding: 10px 8px; border-bottom: 1px solid #E6E8EB; border-left: 1px solid #E6E8EB; display: flex; flex-direction: column; gap: 2px"><span style="font-family: var(--titre); font-weight: 700; font-size: 16px">[N]</span><span style="font-size: 12px; color: #6B747D">[N] végé · [N] VSG</span></div>`).join('')}
          <span style="padding: 10px 8px; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #6B747D">Dîner</span>
          ${jours.map(j => { const d = diner(j); return `<div style="padding: 10px 8px; border-left: 1px solid #E6E8EB; background: ${d.fond}; display: flex; flex-direction: column; gap: 2px"><span style="font-family: var(--titre); font-weight: 700; font-size: 16px">${d.total}</span><span style="font-size: 12px; color: #6B747D">${d.detail}</span></div>`; }).join('')}
        </div>
      </div>`;

      const lignes = `
      <div style="display: flex; flex-direction: column">
        <div style="display: grid; grid-template-columns: 130px repeat(3, minmax(0, 1fr)); gap: 10px; padding: 8px 0; border-bottom: 1px solid #E6E8EB; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #6B747D"><span>Jour</span><span>Petit-déj.</span><span>Déjeuner</span><span>Dîner</span></div>
        ${jours.map(j => { const d = diner(j); return `
        <div style="display: grid; grid-template-columns: 130px repeat(3, minmax(0, 1fr)); gap: 10px; padding: 10px 0; border-bottom: 1px solid #E6E8EB; align-items: baseline">
          <span style="font-weight: 700">${h(j.nom)}</span>
          <span style="font-family: var(--titre); font-weight: 700">[N]</span>
          <span><b style="font-family: var(--titre)">[N]</b> <span style="font-size: 12px; color: #6B747D">[N] végé · [N] VSG</span></span>
          <span><b style="font-family: var(--titre)">${d.total}</b> <span style="font-size: 12px; color: #6B747D">${d.detail}</span></span>
        </div>`; }).join('')}
      </div>`;

      const m = MOIS[e.mois];
      const lien = e.liens[e.mois];
      const chefs = P.D.jours.map((j, i) => {
        const f = v => v ? `<span style="color: #1E2329">${h(v)}</span>` : '<span style="color: #B42318; font-weight: 700">chef manquant</span>';
        return `<div style="border: 1px solid #E6E8EB; border-radius: 8px; padding: 10px; display: flex; flex-direction: column; gap: 6px">
          <span style="font-weight: 700">${h(j)}</span>
          <div style="display: flex; flex-direction: column"><span style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #6B747D">Déjeuner</span>${f(P.D.chefs.midi[i])}</div>
          <div style="display: flex; flex-direction: column"><span style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #6B747D">Dîner</span>${f(P.D.chefs.soir[i])}</div>
        </div>`;
      }).join('');

      return `
      <div class="tete" style="align-items: center">
        <div style="display: flex; flex-direction: column">
          <span class="sur-titre">Semaine ${h(sem.num)} · ${h(sem.dates || '')} · étape 2b</span>
          <h1>Repas et chefs</h1>
        </div>
        <div class="actions">
          <span style="font-size: 13px; color: #2E7D4F; font-weight: 600">PDF KBS importé jeu. 17/12 à 14:02</span>
          <button type="button" class="btn btn-accent" data-action="importer" style="padding: 11px 16px">Importer depuis KBS</button>
        </div>
      </div>

      <section class="carte" style="padding: 20px; display: flex; flex-direction: column; gap: 14px">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 10px">
          <h2>Nombre de repas</h2>
          <span style="font-size: 12px; color: #6B747D">VSG = végétalien sans gluten · végétariens = total − VSG · petit-déjeuner : total seul</span>
        </div>
        ${marge}
        ${forme === 'lignes' ? lignes : colonnes}
      </section>

      <section class="carte" style="padding: 20px; display: flex; flex-direction: column; gap: 14px">
        <h2>Chefs de cuisine (ROTA)</h2>
        <div style="display: flex; flex-direction: column; gap: 12px">
          <div role="tablist" aria-label="Mois de la ROTA" style="display: flex; flex-wrap: wrap; gap: 6px">
            ${MOIS.map((x, i) => { const on = i === e.mois; const lu = !!e.liens[i]; return `<button type="button" role="tab" aria-selected="${on}" data-action="mois" data-i="${i}" style="background: ${on ? '#1E2329' : '#fff'}; color: ${on ? '#fff' : '#1E2329'}; border: 1px solid ${on ? '#1E2329' : '#C9CED4'}; border-radius: 999px; padding: 9px 14px; font-weight: 600; cursor: pointer; display: flex; gap: 8px; align-items: baseline">${x[0]}<span style="font-size: 12px; font-weight: 700; color: ${on ? '#C9CED4' : (lu ? '#2E7D4F' : '#A15C00')}">${lu ? (x[3] === 'à coller' ? 'collée' : x[3]) : 'à coller'}</span></button>`; }).join('')}
          </div>
          <form data-action="lire" style="display: flex; flex-direction: column; gap: 6px">
            <label for="rota-lien" style="font-weight: 600">ROTA de ${h(m[1])}</label>
            <div style="display: flex; gap: 8px">
              <input id="rota-lien" value="${h(lien)}" placeholder="Coller le lien de la ROTA du mois" data-change="lien" style="flex: 1; min-width: 0; padding: 10px 12px; border: 1px ${lien ? 'solid #C9CED4' : 'dashed var(--accent)'}; border-radius: 6px; background: ${lien ? '#F4F5F6' : '#fff'}">
              <button type="submit" class="btn btn-sombre">${lien ? 'Relire' : 'Lire'}</button>
            </div>
          </form>
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; background: #F4F5F6; border-radius: 8px; padding: 12px 14px">
            <span style="display: flex; align-items: center; gap: 8px; font-weight: 600"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2E7D4F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg>Mise à jour automatique des chefs : 2 fois par jour</span>
            <label style="display: flex; align-items: center; gap: 6px; font-size: 13px">à <input type="time" value="${h(e.heure1)}" aria-label="Première relecture" data-change="champ" data-nom="heure1" style="width: 110px; padding: 6px 8px; border: 1px solid #C9CED4; border-radius: 6px; background: #fff"></label>
            <label style="display: flex; align-items: center; gap: 6px; font-size: 13px">et <input type="time" value="${h(e.heure2)}" aria-label="Seconde relecture" data-change="champ" data-nom="heure2" style="width: 110px; padding: 6px 8px; border: 1px solid #C9CED4; border-radius: 6px; background: #fff"></label>
            <span style="font-size: 13px; color: #6B747D">Dernière lecture : [date heure] · prochaine : ${e.heure1 ? h(e.heure1) : '[heure]'}</span>
            <button type="button" class="btn" data-action="relire" style="margin-left: auto; padding: 8px 12px">Mettre à jour maintenant</button>
          </div>
          ${e.changementVu ? '' : `
          <div style="background: #FDF1E7; color: #7A3E0B; border-radius: 8px; padding: 10px 14px; font-size: 13px; display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: flex-start">
            <div style="flex: 1 1 320px; display: flex; flex-direction: column; gap: 2px">
              <b>1 changement à la dernière lecture</b>
              <span>Mar. 22, dîner : Prénom → Prénom. La fiche de ce service est déjà imprimée : la réimprimer ou corriger le nom à la main.</span>
            </div>
            <button type="button" class="btn" data-action="vu" style="padding: 6px 10px; font-size: 13px">C'est noté</button>
          </div>`}
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px">${chefs}</div>
      </section>`;
    },
    actions: {
      marge(e, d) { e.marge = d.mode; },
      champ(e, d) { e[d.nom] = d.valeur; },
      mois(e, d) { e.mois = Number(d.i); },
      lien(e, d) { e.liens[e.mois] = d.valeur.trim(); },
      lire(e, d, el, ev, P) {
        const champ = el.querySelector('#rota-lien');
        if (champ) e.liens[e.mois] = champ.value.trim();
        P.message(e.liens[e.mois] ? 'Démo : ROTA de ' + MOIS[e.mois][1] + ' relue, chefs mis à jour.' : 'Colle d’abord le lien de la ROTA.');
      },
      relire(e, d, el, ev, P) { P.message('Démo : ROTA relue, aucun nouveau changement.'); return false; },
      vu(e) { e.changementVu = true; },
      importer(e, d, el, ev, P) { P.message('Démo : import du PDF KBS — le chiffre importé reste affiché tel quel.'); return false; }
    }
  });
})();
