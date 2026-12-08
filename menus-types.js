/* Popote — écran « Menus types » : liste, aperçu 7 jours × 2 services, changement d'une recette. */
(function () {
  const MENUS = [['Automne 1', 'octobre 2026 · 52 couverts'], ['Hiver 1', 'décembre 2026 · 50 couverts'], ['Hiver 2', 'janvier 2026 · 48 couverts'], ['Pic 100 couverts', 'Célébration · 104 couverts'], ['Printemps 1', 'avril 2026 · 55 couverts']];
  const JOURS = ['Ven.', 'Sam.', 'Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.'];
  const MIDI = [['Velouté de potimarron', 'Dahl de lentilles corail'], ['Repas complet', 'Couscous de légumes'], ['Houmous, crudités', 'Gratin dauphinois'], ['Salade de lentilles', 'Chili sin carne'], ['Repas complet', 'Pizza maison'], ['Taboulé', 'Falafels, tahini'], ['Œufs mimosa', 'Hachis parmentier végétal']];
  const SOIR = [['Carottes au cumin', 'Lasagnes aux épinards'], ['Soupe de pois chiches', 'Tajine de légumes'], ['Velouté de poireaux', 'Risotto aux champignons'], ['Crème de courgettes', 'Pâtes au pesto'], ['Minestrone', 'Gratin de cardons', true], ['Soupe à l’oignon', 'Tarte aux poireaux'], ['Velouté de châtaignes', 'Wellington de légumes']];

  function cellules(e, moment, liste) {
    return liste.map((x, i) => {
      const brut = x[0] === 'Repas complet' ? [['Repas complet', x[1]]] : [['Entrée', x[0]], ['Plat', x[1]]];
      return brut.map((b, pos) => {
        const cle = e.choix + '-' + moment + '-' + i + '-' + pos;
        const absent = x[2] && pos === brut.length - 1 && !e.changes[cle];
        const nom = e.changes[cle] || (absent ? b[1] + ' — recette supprimée' : b[1]);
        const on = e.edit && e.edit.cle === cle;
        return { cle, role: b[0], nom, absent, on, service: JOURS[i] + ' · ' + (moment === 'midi' ? 'déjeuner' : 'dîner') + ' · ' + b[0] };
      });
    });
  }

  Popote.ecran('menus-types', {
    titre: 'Menus types',
    formes: [['liste', 'Liste à gauche'], ['onglets', 'Onglets en haut']],
    etat: () => ({ choix: 1, changes: {}, edit: null, filtre: '' }),
    rendu(e, P) {
      const h = P.h;
      const forme = P.forme('menus-types');
      const sel = MENUS[e.choix];
      const bouton = p => `<button type="button" data-action="changer" data-cle="${h(p.cle)}" data-nom="${h(p.nom)}" data-service="${h(p.service)}" style="text-align: left; cursor: pointer; background: ${p.on ? 'var(--accent-doux)' : (p.absent ? '#FCEDEB' : '#fff')}; border: 1.5px solid ${p.on ? 'var(--accent)' : (p.absent ? '#F3B8B0' : '#E6E8EB')}; border-radius: 6px; padding: 4px 6px; display: flex; flex-direction: column"><span style="font-size: 11px; color: #6B747D">${h(p.role)}</span><span style="font-size: 12px; font-weight: 600; color: ${p.absent ? '#B42318' : '#1E2329'}">${h(p.nom)}</span></button>`;
      const rangee = plats => plats.map(c => `<div style="padding: 6px; border-top: 1px solid #E6E8EB; border-left: 1px solid #E6E8EB; display: flex; flex-direction: column; gap: 4px; min-height: 70px">${c.map(bouton).join('')}</div>`).join('');

      const liste = forme === 'onglets'
        ? `<div style="display: flex; flex-wrap: wrap; gap: 6px; width: 100%">${MENUS.map((m, i) => `<button type="button" data-action="choisir" data-i="${i}" aria-pressed="${i === e.choix}" style="background: ${i === e.choix ? '#1E2329' : '#fff'}; color: ${i === e.choix ? '#fff' : '#1E2329'}; border: 1px solid #C9CED4; border-radius: 999px; padding: 9px 14px; font-weight: 600; cursor: pointer">${h(m[0])}</button>`).join('')}</div>`
        : `<div style="flex: 0 0 260px; display: flex; flex-direction: column; gap: 8px">${MENUS.map((m, i) => `<button type="button" data-action="choisir" data-i="${i}" aria-pressed="${i === e.choix}" style="text-align: left; background: #fff; border: 1.5px solid ${i === e.choix ? 'var(--accent)' : '#E6E8EB'}; border-radius: 8px; padding: 12px 14px; cursor: pointer; display: flex; flex-direction: column; gap: 2px"><span style="font-weight: 700">${h(m[0])}</span><span style="font-size: 12px; color: #6B747D">${h(m[1])}</span></button>`).join('')}</div>`;

      let panneau = '';
      if (e.edit) {
        const f = e.filtre.trim().toLowerCase();
        const choix = P.D.recettesValidees.filter(r => !f || r.toLowerCase().includes(f));
        panneau = `
        <aside style="flex: 1 1 260px; min-width: 0; background: #fff; border-radius: 8px; border-top: 3px solid var(--accent); padding: 16px; display: flex; flex-direction: column; gap: 8px">
          <span style="font-size: 12px; color: #6B747D">${h(e.edit.service)}</span>
          <h2 style="font-size: 17px">Changer : ${h(e.edit.nom)}</h2>
          <label for="cherche-mt" style="font-size: 12px; color: #6B747D">Recettes validées</label>
          <input id="cherche-mt" class="saisie" placeholder="Chercher une recette…" value="${h(e.filtre)}" data-change="filtrer">
          ${choix.length ? choix.map(r => `<button type="button" data-action="choisirRecette" data-nom="${h(r)}" style="text-align: left; cursor: pointer; background: #fff; border: 1px solid #E6E8EB; border-radius: 6px; padding: 8px 10px; font-weight: 600">${h(r)}</button>`).join('') : '<span class="muet">Aucune recette validée ne correspond.</span>'}
          <button type="button" data-action="annuler" style="margin-top: 4px; background: none; border: 0; color: #6B747D; text-decoration: underline; cursor: pointer; align-self: flex-start">Annuler</button>
        </aside>`;
      }

      return `
      <div class="tete" style="align-items: center">
        <div style="display: flex; flex-direction: column">
          <span class="sur-titre">Bibliothèque · menus de semaines déjà faites, à recharger</span>
          <h1>Menus types</h1>
        </div>
        <div class="actions">
          <button type="button" class="btn" data-action="nouveau">Nouveau menu type</button>
          <button type="button" class="btn btn-accent" data-action="enregistrer">Enregistrer les modifications</button>
        </div>
      </div>
      <div class="empile-tel" style="display: flex; flex-direction: ${forme === 'onglets' ? 'column' : 'row'}; flex-wrap: wrap; gap: 18px; align-items: flex-start">
        ${liste}
        <div style="flex: 1 1 0; width: 100%; min-width: 0; display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start">
          <section style="flex: 999 1 560px; min-width: 0; background: #fff; border-radius: 8px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
            <div style="display: flex; flex-direction: column"><h2 style="font-size: 20px">${h(sel[0])}</h2><span style="font-size: 13px; color: #6B747D">${h(sel[1])} · entrée et plat seulement · clique une recette pour la changer · le chargement se fait depuis l'écran <a href="#/menu">Menu</a></span></div>
            <div class="defile">
              <div style="display: grid; grid-template-columns: 56px repeat(7, minmax(104px, 1fr)); min-width: 800px; border: 1px solid #E6E8EB; border-radius: 6px">
                <span style="padding: 8px; background: var(--accent-doux)"></span>
                ${JOURS.map(j => `<span style="padding: 8px; font-weight: 700; border-left: 1px solid #E6E8EB; background: var(--accent-doux)">${h(j)}</span>`).join('')}
                <span style="padding: 8px; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #6B747D; border-top: 1px solid #E6E8EB">Midi</span>
                ${rangee(cellules(e, 'midi', MIDI))}
                <span style="padding: 8px; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #6B747D; border-top: 1px solid #E6E8EB">Soir</span>
                ${rangee(cellules(e, 'soir', SOIR))}
              </div>
            </div>
          </section>
          ${panneau}
        </div>
      </div>`;
    },
    actions: {
      choisir(e, d) { e.choix = Number(d.i); e.edit = null; },
      changer(e, d) { e.edit = { cle: d.cle, nom: d.nom, service: d.service }; e.filtre = ''; },
      annuler(e) { e.edit = null; },
      filtrer(e, d) { e.filtre = d.valeur; },
      choisirRecette(e, d) { if (e.edit) e.changes[e.edit.cle] = d.nom; e.edit = null; },
      nouveau(e, d, el, ev, P) { P.message('Démo : un menu type vide serait créé ; le plus simple est d’enregistrer un menu depuis l’écran Menu.'); return false; },
      enregistrer(e, d, el, ev, P) { P.message('Démo : modifications du menu type « ' + MENUS[e.choix][0] + ' » enregistrées.'); return false; }
    }
  });
})();
