/* Popote — Recettes (bibliothèque). Données de démonstration, fictives. */
(function () {
  'use strict';
  const slug = t => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  /* vsg : [libellé, niveau] — niveau ok / attention / alerte. Pas de texte de dérivation :
     seulement l'état des lignes « VSG » qui servent au calcul des quantités. */
  const RECETTES = [
    { titre: 'Lasagnes aux épinards', type: 'Plat', regime: 'Végétarien', allergenes: 'gluten, lait', vsg: ['lignes VSG ✓', 'ok'], statut: 'Brouillon', validation: 'repassée en brouillon le 08/12', mots: 'épinards ricotta lasagne béchamel tofu' },
    { titre: 'Dahl de lentilles corail', type: 'Plat', regime: 'Vegan', allergenes: 'aucun', vsg: ['déjà VSG', 'ok'], statut: 'Validée', validation: 'Resp. recettes · 21/11', mots: 'lentilles lait de coco riz' },
    { titre: 'Couscous de légumes', type: 'Repas complet', regime: 'Végétarien', allergenes: 'gluten, céleri', vsg: ['lignes VSG ✓', 'ok'], statut: 'Validée', validation: 'Resp. recettes · 14/11', mots: 'semoule pois chiches carottes courgettes' },
    { titre: 'Tarte aux poireaux', type: 'Plat', regime: 'Végétarien', allergenes: 'gluten, lait, œufs', vsg: ['aucune ligne VSG', 'alerte'], statut: 'Validée', validation: 'Resp. recettes · 02/10', mots: 'poireaux pâte brisée crème œufs' },
    { titre: 'Risotto aux champignons', type: 'Plat', regime: 'Végétarien', allergenes: 'lait, céleri', vsg: ['à compléter', 'attention'], statut: 'Validée', validation: 'Resp. recettes · 28/10', mots: 'riz arborio champignons parmesan' },
    { titre: 'Wellington de légumes', type: 'Plat', regime: 'Végétarien', allergenes: '3 non répondus', allergenesAlerte: true, vsg: ['à compléter', 'attention'], statut: 'Brouillon', validation: 'importée le 06/12', mots: 'pâte feuilletée champignons lentilles' },
    { titre: 'Velouté de châtaignes', type: 'Entrée', regime: 'Vegan', allergenes: 'céleri', vsg: ['déjà VSG', 'ok'], statut: 'Brouillon', validation: 'importée le 06/12', mots: 'châtaignes céleri oignons' },
    { titre: 'Falafels, sauce tahini', type: 'Plat', regime: 'Vegan', allergenes: 'sésame', vsg: ['déjà VSG', 'ok'], statut: 'Validée', validation: 'Resp. recettes · 09/11', mots: 'pois chiches tahini sésame persil' }
  ].map(r => Object.assign(r, { slug: slug(r.titre) }));

  /* Partagé avec l'écran Fiche recette (recette.js). */
  window.POPOTE_RECETTES = { liste: RECETTES, slug };

  const COUL = { ok: 'var(--vert)', attention: 'var(--orange)', alerte: 'var(--rouge)' };
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  function filtrer(e) {
    const q = norm(e.q || '');
    return RECETTES.filter(r =>
      (!q || norm(r.titre + ' ' + r.mots).includes(q)) &&
      (e.type === 'Tous' || r.type === e.type) &&
      (e.regime === 'Tous' || r.regime === e.regime) &&
      (e.statut === 'Tous' || r.statut === e.statut) &&
      (!e.sansVsg || r.vsg[1] !== 'ok'));
  }

  const chipStatut = s => `<span class="chip ${s === 'Validée' ? 'ok' : 'attention'}">${s}</span>`;
  const select = (id, lib, cle, val, options) => `<div style="flex:1 1 130px;display:flex;flex-direction:column;gap:4px">
      <label for="${id}" style="font-size:12px;color:var(--gris)">${lib}</label>
      <select id="${id}" class="saisie" data-change="filtre" data-cle="${cle}">${options.map(o => `<option${o === val ? ' selected' : ''}>${o}</option>`).join('')}</select></div>`;

  Popote.ecran('recettes', {
    titre: 'Recettes',
    formes: [['tableau', 'Tableau'], ['cartes', 'Cartes']],
    etat: () => ({ q: '', type: 'Tous', regime: 'Tous', statut: 'Tous', sansVsg: false }),
    rendu(e, P) {
      const res = filtrer(e);
      const vue = P.forme('recettes');
      const lien = r => `#/recette/${r.slug}`;
      const lignes = res.map(r => `<tr>
          <th scope="row"><a href="${lien(r)}" style="font-weight:600">${P.h(r.titre)}</a></th>
          <td>${P.h(r.type)}</td>
          <td style="${r.allergenesAlerte ? 'color:var(--rouge);font-weight:600' : ''}">${P.h(r.allergenes)}</td>
          <td style="color:${COUL[r.vsg[1]]};font-weight:600">${P.h(r.vsg[0])}</td>
          <td>${chipStatut(r.statut)}</td>
          <td class="muet">${P.h(r.validation)}</td></tr>`).join('');
      const vide = `<div class="carte muet">Aucune recette ne correspond à ces filtres.</div>`;
      const tableau = res.length ? `<div class="defile" style="background:#fff;border-radius:8px">
        <table class="t" style="min-width:900px">
          <thead><tr><th scope="col" style="width:34%">Recette</th><th scope="col" style="width:12%">Type</th><th scope="col" style="width:15%">Allergènes</th><th scope="col" style="width:14%">Version VSG</th><th scope="col" style="width:10%">Statut</th><th scope="col" style="width:15%">Dernière validation</th></tr></thead>
          <tbody>${lignes}</tbody></table></div>` : vide;
      const cartes = res.length ? `<div class="grille-3">${res.map(r => {
          const bord = r.statut === 'Validée' ? 'var(--vert)' : 'var(--orange)';
          return `<a href="${lien(r)}" style="background:#fff;border-radius:8px;padding:14px 16px;display:flex;flex-direction:column;gap:6px;text-decoration:none;color:var(--encre);border-top:3px solid ${bord}">
            <div style="display:flex;justify-content:space-between;gap:8px"><span style="font-size:12px;color:var(--gris)">${P.h(r.type)}</span><span style="font-size:12px;font-weight:700;color:${bord}">${r.statut}</span></div>
            <span style="font-family:var(--titre);font-weight:700;font-size:17px">${P.h(r.titre)}</span>
            <span style="font-size:13px;color:${r.allergenesAlerte ? 'var(--rouge)' : 'var(--gris)'}">Allergènes : ${P.h(r.allergenes)}</span>
            <span style="font-size:13px;font-weight:600;color:${COUL[r.vsg[1]]}">Version VSG : ${P.h(r.vsg[0])}</span></a>`;
        }).join('')}</div>` : vide;

      return `
      <div class="tete" style="align-items:center">
        <div style="display:flex;flex-direction:column">
          <span class="sur-titre">Bibliothèque · 56 recettes · 52 validées · 4 en brouillon</span>
          <h1>Recettes</h1>
        </div>
        <div class="actions">
          <button type="button" class="btn" data-action="importer">Importer un Google Doc</button>
          <a class="btn btn-accent" href="#/recette/nouvelle">Nouvelle recette</a>
        </div>
      </div>

      <form class="carte" data-action="chercher" style="padding:14px 16px;display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end" role="search">
        <div style="flex:2 1 240px;display:flex;flex-direction:column;gap:4px">
          <label for="q" style="font-size:12px;color:var(--gris)">Chercher</label>
          <div style="display:flex;gap:6px">
            <input id="q" name="q" class="saisie" style="flex:1;min-width:0" placeholder="Titre ou ingrédient : lentilles, tofu…" value="${P.h(e.q)}" data-change="chercher">
            <button type="submit" class="btn">Chercher</button>
          </div>
        </div>
        ${select('ty', 'Type', 'type', e.type, ['Tous', 'Entrée', 'Plat', 'Repas complet'])}
        ${select('re', 'Régime', 'regime', e.regime, ['Tous', 'Végétarien', 'Vegan'])}
        ${select('st', 'Statut', 'statut', e.statut, ['Tous', 'Validée', 'Brouillon'])}
        <label style="display:flex;align-items:center;gap:8px;min-height:40px;font-weight:600"><input type="checkbox" style="width:18px;height:18px" data-change="sansVsg"${e.sansVsg ? ' checked' : ''}> Version VSG incomplète</label>
      </form>

      <div class="muet" role="status">${res.length} recette${res.length > 1 ? 's' : ''} affichée${res.length > 1 ? 's' : ''} sur ${RECETTES.length} de la démo
        ${(e.q || e.type !== 'Tous' || e.regime !== 'Tous' || e.statut !== 'Tous' || e.sansVsg) ? ` · <button type="button" class="btn" style="padding:4px 10px" data-action="effacer">Effacer les filtres</button>` : ''}</div>

      ${vue === 'cartes' ? cartes : tableau}`;
    },
    actions: {
      importer(e, d, el, ev, P) { P.message('Démo : l’import d’un Google Doc crée une recette en brouillon.'); return false; },
      filtre(e, d) { e[d.cle] = d.valeur; },
      sansVsg(e, d) { e.sansVsg = d.coche; },
      chercher(e, d, el) {
        const champ = el.tagName === 'FORM' ? el.querySelector('#q') : el;
        e.q = champ ? champ.value.trim() : '';
      },
      effacer(e) { Object.assign(e, { q: '', type: 'Tous', regime: 'Tous', statut: 'Tous', sansVsg: false }); }
    }
  });
})();
