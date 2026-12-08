/* Popote — socle du prototype : navigation, état, rendu, événements.
 *
 * Chaque écran s'enregistre ainsi (fichier prototype/ecrans/<id>.js) :
 *
 *   Popote.ecran('menu', {
 *     titre: 'Menu',                        // titre de l'onglet du navigateur
 *     nav: 'menu',                          // entrée du menu latéral à surligner (défaut : id)
 *     formes: [['grille', 'Grille'], ['liste', 'Liste']],   // facultatif : choix « Affichage »
 *     sansNav: false,                       // true = écran plein (appli téléphone)
 *     etat: () => ({ ... }),                // état initial propre à l'écran
 *     rendu: (e, P, param) => '<html>',     // e = état de l'écran, P = Popote, param = suite de l'adresse
 *     actions: { nom(e, data, el, ev, P) { ...; } }   // déclenchées par data-action="nom"
 *   });
 *
 * Dans le HTML rendu :
 *   data-action="nom"            → clic (ou envoi de formulaire)
 *   data-change="nom"            → changement d'un champ (input/select)
 *   data-x="…" (n'importe quel data-*) → transmis dans `data` à l'action
 *   href="#/recette/lasagnes"    → navigation
 * Après chaque action l'écran est redessiné (sauf si l'action renvoie false).
 * Toujours échapper le texte variable avec P.h(…).
 */
(function () {
  'use strict';
  const CLE = 'popote-demo-v1';
  const ecrans = {};
  let etat = null;

  function etatInitial() {
    return { semaine: (window.POPOTE_DONNEES || {}).semaineParDefaut || '51/26', formes: {}, ecrans: {} };
  }
  function charger() {
    try { const t = localStorage.getItem(CLE); etat = t ? JSON.parse(t) : etatInitial(); }
    catch (e) { etat = etatInitial(); }
  }
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* navigation privée */ } }

  const P = {
    D: window.POPOTE_DONNEES || {},
    ecran(id, def) { ecrans[id] = def; },
    h(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
    nombre(v, dec) {
      if (v == null || v === '' || Number.isNaN(v)) return '<span class="inconnu">inconnu</span>';
      return Number(v).toLocaleString('fr-FR', { maximumFractionDigits: dec == null ? 2 : dec });
    },
    semaine() { return (P.D.semaines || []).find(s => s.num === etat.semaine) || (P.D.semaines || [])[0] || { num: etat.semaine }; },
    choisirSemaine(num) { etat.semaine = num; sauver(); rendre(); },
    forme(id) {
      const def = ecrans[id]; if (!def || !def.formes) return null;
      return etat.formes[id] || def.formes[0][0];
    },
    etatEcran(id) {
      if (!etat.ecrans[id]) etat.ecrans[id] = ecrans[id] && ecrans[id].etat ? ecrans[id].etat() : {};
      return etat.ecrans[id];
    },
    aller(chemin) { location.hash = '#/' + chemin; },
    message(txt) {
      const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = txt;
      document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
    },
    rendre: () => rendre(),
    sauver: () => sauver(),
    demarrer
  };
  window.Popote = P;

  function route() {
    const brut = (location.hash || '').replace(/^#\/?/, '');
    const [id, ...reste] = brut.split('/');
    return { id: ecrans[id] ? id : 'semaine', param: decodeURIComponent(reste.join('/')) };
  }

  const MENU = [
    ['La semaine', [['semaine', 'Semaine'], ['menu', 'Menu'], ['repas', 'Repas et chefs'], ['inventaire', 'Inventaire'], ['besoins', 'Besoins'], ['commandes', 'Commandes'], ['impressions', 'Impressions']]],
    ['Bibliothèque', [['recettes', 'Recettes'], ['ingredients', 'Ingrédients'], ['menus-types', 'Menus types']]],
    ['Système', [['sante', 'Santé du système'], ['maintenance', 'Maintenance / Dev']]]
  ];
  const LOGO = '<svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z"/><path d="M2 11h20"/><path d="M9 7c0-1.5 1-2 1-3.5M13 7c0-1.5 1-2 1-3.5"/></svg>';

  function rendreNav(actif) {
    const nav = document.getElementById('nav');
    const sem = (P.D.semaines || []).map(s => `<option value="${P.h(s.num)}"${s.num === etat.semaine ? ' selected' : ''}>${P.h(s.num)} · ${P.h(s.etiquette)}</option>`).join('');
    nav.innerHTML = `
      <a class="logo" href="#/semaine">${LOGO}<span><b>Popote</b><small>Cuisine de Segrais</small></span></a>
      <button type="button" class="burger" data-global="burger" aria-expanded="${nav.classList.contains('ouvert')}">Menu</button>
      <div class="liens">
        <div style="display:flex;flex-direction:column;gap:6px;padding:0 4px 8px">
          <label for="semaine-choisie">Semaine travaillée</label>
          <select id="semaine-choisie" data-global="semaine">${sem}</select>
        </div>
        ${MENU.map(g => `<span class="groupe">${g[0]}</span>` + g[1].map(i =>
          `<a class="lien${i[0] === actif ? ' actif' : ''}" href="#/${i[0]}"${i[0] === actif ? ' aria-current="page"' : ''}>${i[1]}</a>`).join('')).join('')}
        <div class="pied">Connecté : responsable restauration</div>
      </div>`;
  }

  function rendreForme(id) {
    const barre = document.getElementById('barre-forme');
    const def = ecrans[id];
    if (!def.formes) { barre.hidden = true; barre.innerHTML = ''; return; }
    const f = P.forme(id);
    barre.hidden = false;
    barre.innerHTML = `<span>Affichage</span><div class="seg" role="group" aria-label="Affichage">${def.formes.map(o =>
      `<button type="button" data-global="forme" data-valeur="${P.h(o[0])}" aria-pressed="${o[0] === f}">${P.h(o[1])}</button>`).join('')}</div>`;
  }

  let dernierId = null;
  function rendre() {
    const { id, param } = route();
    const def = ecrans[id];
    document.getElementById('app').classList.toggle('plein', !!def.sansNav);
    rendreNav(def.nav || id);
    rendreForme(id);
    const main = document.getElementById('ecran');
    let html;
    try { html = def.rendu(P.etatEcran(id), P, param); }
    catch (err) { console.error(err); html = `<div class="carte"><h1>Écran indisponible</h1><p class="muet">${P.h(err.message)}</p></div>`; }
    main.innerHTML = html;
    document.title = (def.titre || 'Popote') + ' — Popote';
    if (dernierId !== id) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); dernierId = id; }
  }

  function trouverAction(ev, attr) {
    const el = ev.target.closest('[' + attr + ']');
    if (!el || !document.getElementById('app').contains(el)) return null;
    return el;
  }

  function lancer(el, nom, ev) {
    const { id } = route();
    const def = ecrans[id];
    const fn = def.actions && def.actions[nom];
    if (!fn) { console.warn('Action inconnue', id, nom); return; }
    const r = fn(P.etatEcran(id), Object.assign({}, el.dataset, { valeur: el.value, coche: el.checked }), el, ev, P);
    sauver();
    if (r !== false) rendre();
  }

  function global(el, ev) {
    const g = el.dataset.global;
    if (g === 'burger') { document.getElementById('nav').classList.toggle('ouvert'); el.setAttribute('aria-expanded', document.getElementById('nav').classList.contains('ouvert')); return; }
    if (g === 'reinit') { etat = etatInitial(); sauver(); P.message('Démo remise à zéro'); rendre(); return; }
    if (g === 'forme') { etat.formes[route().id] = el.dataset.valeur; sauver(); rendre(); return; }
  }

  function demarrer() {
    charger();
    P.D = window.POPOTE_DONNEES || {};
    document.addEventListener('click', ev => {
      const g = trouverAction(ev, 'data-global');
      if (g && g.tagName !== 'SELECT') { ev.preventDefault(); global(g, ev); return; }
      const el = trouverAction(ev, 'data-action');
      if (el && el.tagName !== 'SELECT' && el.tagName !== 'FORM') { ev.preventDefault(); lancer(el, el.dataset.action, ev); }
    });
    document.addEventListener('submit', ev => {
      const f = ev.target.closest('form[data-action]'); if (!f) return;
      ev.preventDefault(); lancer(f, f.dataset.action, ev);
    });
    document.addEventListener('change', ev => {
      if (ev.target.dataset.global === 'semaine') { P.choisirSemaine(ev.target.value); return; }
      const el = trouverAction(ev, 'data-change'); if (el) lancer(el, el.dataset.change, ev);
    });
    window.addEventListener('hashchange', () => { document.getElementById('nav').classList.remove('ouvert'); rendre(); });
    rendre();
  }
})();
