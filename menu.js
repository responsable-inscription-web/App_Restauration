/* Popote — écran « Menu » : grille de la semaine, vue d'une journée, changement d'une recette, menus types. */
(function () {
  const IMPRIMANTE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/></svg>';
  const MENUS_TYPES = ['Automne 1', 'Hiver 1', 'Hiver 2', 'Pic 100 couverts', 'Printemps 1'];
  const slug = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  function services(e, P) {
    const svc = (moment, i, x) => {
      const brut = x[0] === 'Repas complet' ? [['Repas complet', x[1]]] : [['Entrée', x[0]], ['Plat', x[1]]];
      const plats = brut.map((b, pos) => {
        const cle = moment + '-' + i + '-' + pos;
        return { cle, role: b[0], nom: e.changes[cle] || b[1], on: e.edit && e.edit.cle === cle,
          service: P.D.jours[i] + ' · ' + (moment === 'midi' ? 'déjeuner' : 'dîner') + ' · ' + b[0] };
      });
      const chef = P.D.chefs[moment][i];
      return { moment: moment === 'midi' ? 'Déjeuner' : 'Dîner', plats, chef: chef || 'manquant', chefC: chef ? '#3C444C' : '#B42318' };
    };
    return { midi: P.D.menu.midi.map((x, i) => svc('midi', i, x)), soir: P.D.menu.soir.map((x, i) => svc('soir', i, x)) };
  }

  const bouton = (p, h) => `<button type="button" data-action="changer" data-cle="${h(p.cle)}" data-nom="${h(p.nom)}" data-service="${h(p.service)}" style="text-align: left; cursor: pointer; background: ${p.on ? 'var(--accent-doux)' : '#fff'}; border: 1.5px solid ${p.on ? 'var(--accent)' : '#E6E8EB'}; border-radius: 6px; padding: 6px 8px; display: flex; flex-direction: column; gap: 1px"><span style="font-size: 11px; color: #6B747D">${h(p.role)}</span><span style="font-size: 13px; font-weight: 600">${h(p.nom)}</span></button>`;
  const pied = (s, h) => `<div style="margin-top: auto; display: flex; flex-direction: column; gap: 2px; font-size: 12px"><span style="color: #6B747D">[N] repas</span><span style="font-weight: 600; color: ${s.chefC}">Chef : ${h(s.chef)}</span></div>`;

  Popote.ecran('menu', {
    titre: 'Menu',
    etat: () => ({ changes: {}, edit: null, jour: null, filtre: '', mtCharger: 'Hiver 1', mtEnregistrer: 'Nouveau menu type…', mtNom: '' }),
    rendu(e, P) {
      const h = P.h;
      const { midi, soir } = services(e, P);

      const grille = `
      <div class="defile" style="background: #fff; border-radius: 8px">
        <div style="display: grid; grid-template-columns: 80px repeat(7, minmax(120px, 1fr)); min-width: 980px">
          <span style="padding: 12px; background: #FAFAFB; border-bottom: 1px solid #E6E8EB"></span>
          ${P.D.jours.map((j, i) => `
          <div style="background: #FAFAFB; border-bottom: 1px solid #E6E8EB; border-left: 1px solid #E6E8EB; padding: 12px 10px; display: flex; flex-direction: column; gap: 8px; align-items: flex-start">
            <button type="button" data-action="ouvrirJour" data-i="${i}" style="text-align: left; cursor: pointer; background: none; border: 0; padding: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-weight: 700">${h(j)}</span><span style="font-size: 12px; color: #6B747D">${h(P.D.themes[i])}</span><span style="font-size: 12px; font-weight: 600; text-decoration: underline">Voir la journée</span></button>
            <button type="button" data-action="imprimerJour" data-jour="${h(j)}" aria-label="Imprimer la journée du ${h(j)}" style="background: #fff; border: 1px solid #C9CED4; border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 600; cursor: pointer; display: inline-flex; gap: 6px; align-items: center">${IMPRIMANTE}Imprimer</button>
          </div>`).join('')}
          <span style="padding: 12px; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #6B747D; border-bottom: 1px solid #E6E8EB">Midi</span>
          ${midi.map(s => `<div style="padding: 10px; min-height: 140px; border-bottom: 1px solid #E6E8EB; border-left: 1px solid #E6E8EB; display: flex; flex-direction: column; gap: 6px">${s.plats.map(p => bouton(p, h)).join('')}${pied(s, h)}</div>`).join('')}
          <span style="padding: 12px; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #6B747D">Soir</span>
          ${soir.map(s => `<div style="padding: 10px; min-height: 140px; border-left: 1px solid #E6E8EB; display: flex; flex-direction: column; gap: 6px">${s.plats.map(p => bouton(p, h)).join('')}${pied(s, h)}</div>`).join('')}
        </div>
      </div>`;

      let vueJour = '';
      if (e.jour !== null) {
        const i = e.jour;
        vueJour = `
        <div style="display: flex; flex-direction: column; gap: 12px">
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
            <button type="button" class="btn" data-action="retour" style="padding: 8px 12px">← Toute la semaine</button>
            <h2 style="font-size: 22px">${h(P.D.jours[i])} <span style="font-size: 14px; font-weight: 500; color: #A15C00">${h(P.D.themes[i])}</span></h2>
            <button type="button" class="btn" data-action="imprimerJour" data-jour="${h(P.D.jours[i])}" style="margin-left: auto; padding: 8px 12px">${IMPRIMANTE}Imprimer la journée</button>
          </div>
          <div class="grille-2" style="gap: 12px">
            ${[midi[i], soir[i]].map(s => `
            <div style="background: #fff; border-radius: 8px; border-top: 3px solid var(--accent); padding: 16px; display: flex; flex-direction: column; gap: 10px">
              <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px"><span style="font-family: var(--titre); font-weight: 700; font-size: 18px">${h(s.moment)}</span><span style="font-size: 13px; color: #6B747D">[N] repas · <span style="font-weight: 600; color: ${s.chefC}">Chef : ${h(s.chef)}</span></span></div>
              ${s.plats.map(p => `
              <div style="border: 1.5px solid ${p.on ? 'var(--accent)' : '#E6E8EB'}; background: ${p.on ? 'var(--accent-doux)' : '#fff'}; border-radius: 6px; padding: 10px 12px; display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: 10px; align-items: center">
                <div style="display: flex; flex-direction: column"><span style="font-size: 11px; color: #6B747D">${h(p.role)}</span><span style="font-weight: 600">${h(p.nom)}</span></div>
                <a href="#/recette/${h(slug(p.nom))}" style="font-size: 13px; font-weight: 600">Voir la recette</a>
                <button type="button" data-action="changer" data-cle="${h(p.cle)}" data-nom="${h(p.nom)}" data-service="${h(p.service)}" class="btn" style="padding: 6px 10px; font-size: 13px">Changer</button>
              </div>`).join('')}
            </div>`).join('')}
          </div>
        </div>`;
      }

      let panneau = '';
      if (e.edit) {
        const f = e.filtre.trim().toLowerCase();
        const choix = P.D.recettesValidees.filter(r => !f || r.toLowerCase().includes(f));
        panneau = `
        <aside style="flex: 1 1 280px; min-width: 0; background: #fff; border-radius: 8px; border-top: 3px solid var(--accent); padding: 16px; display: flex; flex-direction: column; gap: 8px">
          <span style="font-size: 12px; color: #6B747D">${h(e.edit.service)}</span>
          <h2 style="font-size: 17px">Changer : ${h(e.edit.nom)}</h2>
          <label for="cherche-recette" style="font-size: 12px; color: #6B747D">Recettes validées</label>
          <input id="cherche-recette" class="saisie" placeholder="Chercher une recette…" value="${h(e.filtre)}" data-change="filtrer">
          ${choix.length ? choix.map(r => `<button type="button" data-action="choisirRecette" data-nom="${h(r)}" style="text-align: left; cursor: pointer; background: #fff; border: 1px solid #E6E8EB; border-radius: 6px; padding: 8px 10px; font-weight: 600">${h(r)}</button>`).join('') : '<span class="muet">Aucune recette validée ne correspond.</span>'}
          <button type="button" data-action="annuler" style="margin-top: 4px; background: none; border: 0; color: #6B747D; text-decoration: underline; cursor: pointer; align-self: flex-start">Annuler</button>
        </aside>`;
      }

      return `
      <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; align-content: flex-start">
        <section style="flex: 999 1 640px; min-width: 0; display: flex; flex-direction: column; gap: 14px">
          <div class="tete" style="align-items: center">
            <h1>Menu · semaine ${h(P.semaine().num)}</h1>
            <div class="actions">
              <button type="button" class="btn" data-action="hasard">Compléter au hasard</button>
              <button type="button" class="btn btn-accent" data-action="valider">Valider le menu</button>
            </div>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 12px">
            <form data-action="chargerMT" style="flex: 1 1 380px; min-width: 0; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; background: #fff; border: 1px solid #C9CED4; border-radius: 8px; padding: 10px 14px">
              <label for="mt-charger" style="font-weight: 600">Charger un menu type</label>
              <select id="mt-charger" class="saisie" data-change="mtCharger" style="flex: 1 1 160px; min-width: 0">${MENUS_TYPES.map(m => `<option${m === e.mtCharger ? ' selected' : ''}>${h(m)}</option>`).join('')}</select>
              <button type="submit" class="btn">Charger</button>
            </form>
            <form data-action="enregistrerMT" style="flex: 1 1 480px; min-width: 0; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; background: #fff; border: 1px solid #C9CED4; border-radius: 8px; padding: 10px 14px">
              <label for="mt-enregistrer" style="font-weight: 600">Enregistrer ce menu comme menu type</label>
              <select id="mt-enregistrer" class="saisie" data-change="mtEnregistrer" style="flex: 1 1 200px; min-width: 0">${['Nouveau menu type…'].concat(MENUS_TYPES.map(m => 'Mettre à jour « ' + m + ' »')).map(o => `<option${o === e.mtEnregistrer ? ' selected' : ''}>${h(o)}</option>`).join('')}</select>
              <label for="mt-nom" style="position: absolute; left: -9999px">Nom du nouveau menu type</label>
              <input id="mt-nom" class="saisie" placeholder="Nom, ex. Hiver 3" value="${h(e.mtNom)}" data-change="mtNom" style="flex: 1 1 140px; min-width: 0">
              <button type="submit" class="btn btn-sombre">Enregistrer</button>
            </form>
          </div>
          ${e.jour === null ? grille : vueJour}
        </section>
        ${panneau}
      </div>`;
    },
    actions: {
      ouvrirJour(e, d) { e.jour = Number(d.i); e.edit = null; },
      retour(e) { e.jour = null; e.edit = null; },
      changer(e, d) { e.edit = { cle: d.cle, nom: d.nom, service: d.service }; e.filtre = ''; },
      annuler(e) { e.edit = null; },
      filtrer(e, d) { e.filtre = d.valeur; },
      choisirRecette(e, d, el, ev, P) { if (e.edit) { e.changes[e.edit.cle] = d.nom; P.message('« ' + d.nom + ' » placé dans le menu.'); } e.edit = null; },
      imprimerJour(e, d, el, ev, P) { P.message('Démo : impression de la journée du ' + d.jour + ' (menu, allergènes et fiches).'); return false; },
      hasard(e, d, el, ev, P) { P.message('Démo : les cases vides seraient complétées avec des recettes validées.'); return false; },
      valider(e, d, el, ev, P) { P.message('Démo : menu validé — fiches, allergènes et dossier de secours recréés.'); return false; },
      mtCharger(e, d) { e.mtCharger = d.valeur; return false; },
      mtEnregistrer(e, d) { e.mtEnregistrer = d.valeur; return false; },
      mtNom(e, d) { e.mtNom = d.valeur; return false; },
      chargerMT(e, d, el, ev, P) { P.message('Démo : « ' + e.mtCharger + ' » remplace tout le menu de la semaine (rien n’arrive validé).'); return false; },
      enregistrerMT(e, d, el, ev, P) {
        const nom = e.mtEnregistrer === 'Nouveau menu type…' ? (e.mtNom.trim() || 'sans nom') : e.mtEnregistrer.replace('Mettre à jour ', '');
        P.message('Démo : menu enregistré comme menu type ' + (nom.startsWith('«') ? nom : '« ' + nom + ' »') + '.');
        return false;
      }
    }
  });
})();
