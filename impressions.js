/* Popote — Impressions (étape 8) et fiche cuisine A4 imprimable (#/impressions/fiche).
   Données de démonstration, fictives. */
(function () {
  'use strict';
  const JOURS_LONGS = ['Vendredi 18 déc.', 'Samedi 19 déc.', 'Dimanche 20 déc.', 'Lundi 21 déc.', 'Mardi 22 déc.', 'Mercredi 23 déc.', 'Jeudi 24 déc.'];

  /* Toutes les recettes du menu de la semaine, une fiche par recette. */
  function fichesSemaine(P) {
    const M = P.D.menu || { midi: [], soir: [] };
    const out = [];
    (P.D.jours || []).forEach((j, i) => {
      [['midi', 'déjeuner'], ['soir', 'dîner']].forEach(([m, lib]) => {
        const s = (M[m] || [])[i]; if (!s) return;
        const recettes = s[0] === 'Repas complet' ? [s[1]] : [s[0], s[1]];
        recettes.forEach(t => out.push({ titre: t, jour: i, service: `${JOURS_LONGS[i] || j} · ${lib}`, cle: `${i}-${m}-${t}` }));
      });
    });
    return out;
  }

  function selection(e, P) {
    const toutes = fichesSemaine(P);
    if (e.mode === 'jour') return toutes.filter(f => f.jour === e.jour);
    if (e.mode === 'choisir') return toutes.filter(f => e.choisies[f.cle]);
    return toutes;
  }

  const ligneCase = (cle, coche, titre, detail) => `<label style="display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--trait)">
      <input type="checkbox" data-change="cocher" data-cle="${cle}"${coche ? ' checked' : ''} style="margin-top:3px"><span style="display:flex;flex-direction:column"><b>${titre}</b><span style="font-size:13px;color:var(--gris)">${detail}</span></span></label>`;
  const pastille = (on, action, lib, extra) => `<button type="button" data-action="${action}" ${extra || ''} aria-pressed="${on}" style="border:1.5px solid ${on ? 'var(--ardoise)' : 'var(--trait-fort)'};background:${on ? 'var(--ardoise)' : '#fff'};color:${on ? '#fff' : 'var(--encre)'};border-radius:999px;padding:7px 14px;font-weight:${on ? 600 : 400};cursor:pointer">${lib}</button>`;

  /* ---------- fiche A4 ---------- */
  const LASAGNES = [
    ['Feuilles de lasagne', '60 g', '2,88 kg', '—'], ['Feuilles de lasagne sans gluten', '60 g', '—', '0,36 kg'],
    ['Épinards', '150 g', '7,20 kg', '0,90 kg'], ['Oignons', '40 g', '1,92 kg', '0,24 kg'], ['Ail', '1 gousse / 8', '6 gousses', '1 gousse'],
    ['Ricotta', '60 g', '2,88 kg', '—'], ['Tofu soyeux', '70 g', '—', '0,42 kg'], ['Beurre (béchamel)', '12 g', '0,58 kg', '—'],
    ['Farine de blé (béchamel)', '12 g', '0,58 kg', '—'], ['Lait (béchamel)', '0,12 L', '5,76 L', '—'],
    ["Huile d'olive (béchamel VSG)", '10 ml', '—', '0,06 L'], ['Fécule de maïs (béchamel VSG)', '10 g', '—', '0,06 kg'],
    ['Boisson soja nature (béchamel VSG)', '0,12 L', '—', '0,72 L'], ['Fromage râpé à présure végétale', '15 g', '0,72 kg', '—'],
    ['Sel, poivre, muscade', '2 g', '0,10 kg', '12 g']
  ];
  const PHASES = ['Émincer oignons et ail, faire suer 10 min.', "Ajouter les épinards, cuire jusqu'à évaporation de l'eau, assaisonner.",
    'Béchamel : beurre fondu + farine, puis le lait froid en fouettant ; muscade.', 'Mélanger la ricotta à la moitié des épinards.',
    'Monter : béchamel, feuilles, épinards, 3 couches ; finir béchamel + fromage.', 'Four 180 °C, 40 min ; vérifier la cuisson au couteau.'];

  function ficheA4(e, P) {
    const allerg = t => `<span style="border:1.5px solid #1E2329;border-radius:4px;padding:2px 8px;font-weight:700">${t}</span>`;
    return `
    <style>
      .a4{width:794px;min-height:1123px;box-sizing:border-box;padding:44px 48px;background:#fff;color:#1E2329;font-size:16px;line-height:1.35;display:flex;flex-direction:column;gap:12px;box-shadow:0 2px 12px rgba(0,0,0,.12)}
      .a4 .t th,.a4 .t td{border-bottom:1px solid #C9CED4;padding:3px 8px}
      .a4 .t thead th{border-bottom:2px solid #1E2329;font-size:13px;color:#1E2329;position:static}
      #barre-forme{display:none!important}
      @media print{ @page{size:A4;margin:0} .ecran{padding:0!important;max-width:none} .a4{box-shadow:none;width:auto;min-height:0} }
    </style>
    <div class="actions pas-imprimer" style="justify-content:space-between;width:794px;max-width:100%">
      <a href="#/impressions" style="font-size:13px;color:var(--gris)">← Impressions</a>
      <div class="actions">
        <label style="display:flex;gap:8px;align-items:center;font-size:13px"><input type="checkbox" data-change="cocher" data-cle="hygiene"${e.cases.hygiene ? ' checked' : ''}> Ligne hygiène</label>
        <button type="button" class="btn btn-accent" data-action="imprimer">Imprimer cette fiche</button>
      </div>
    </div>
    <div class="defile" style="max-width:100%"><article class="a4" aria-label="Fiche cuisine A4">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding-bottom:10px;border-bottom:3px solid #1E2329">
        <div style="display:flex;flex-direction:column;gap:2px">
          <span style="font-size:14px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#A14B12">Vendredi 18 décembre · dîner · plat</span>
          <h1 style="font-size:34px;line-height:1.1">Lasagnes aux épinards</h1>
          <span style="font-size:14px;color:#4A535C">Semaine ${P.h(P.semaine().num)} · recette validée · imprimée le jeu. 17/12</span>
        </div>
        <div style="border:2px solid #1E2329;border-radius:8px;padding:8px 12px;display:flex;flex-direction:column;align-items:flex-end;min-width:170px">
          <span style="font-family:var(--titre);font-weight:700;font-size:26px">[N] couverts</span>
          <span style="font-size:15px">[N] standard · [N] VSG</span>
          <span style="font-size:15px">Chef : [Prénom]</span>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:14px">
        <b>Allergènes</b>${allerg('Gluten')}${allerg('Lait')}<span style="margin-left:8px"><b>Version VSG :</b></span>${allerg('Soja')}
      </div>
      <table class="t" style="font-size:14px;background:transparent">
        <thead><tr><th scope="col" style="width:46%">Ingrédient</th><th scope="col" class="nb" style="width:18%">Par personne</th><th scope="col" class="nb" style="width:18%">Standard ([N])</th><th scope="col" class="nb" style="width:18%">VSG ([N])</th></tr></thead>
        <tbody>${LASAGNES.map(l => `<tr><th scope="row" style="font-weight:600">${P.h(l[0])}</th><td class="nb">${P.h(l[1])}</td><td class="nb" style="${l[2] !== '—' ? 'font-weight:700' : ''}">${P.h(l[2])}</td><td class="nb" style="${l[3] !== '—' ? 'font-weight:700' : ''}">${P.h(l[3])}</td></tr>`).join('')}</tbody>
      </table>
      <p style="margin:0;font-size:12px;color:#4A535C">Quantités calculées pour un exemple de [N] couverts : elles suivent le nombre de repas de la semaine.</p>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:24px;row-gap:6px;font-size:15px">
        ${PHASES.map((p, i) => `<span><b>${i + 1}.</b> ${P.h(p)}</span>`).join('')}
      </div>
      <div style="border:2px dashed #1E2329;border-radius:8px;padding:8px 14px;font-size:15px"><b>Reste(s) à passer :</b> ______________________________________________</div>
      ${e.cases.hygiene ? `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 16px;font-size:14px;border-top:2px solid #1E2329;padding-top:8px">
        <span>Plat témoin ☐</span><span>T° à cœur : ___ °C</span><span>Sortie four : ___ h ___</span><span>Refroid. : ___</span><span>Initiales : ___</span></div>` : ''}
    </article></div>`;
  }

  Popote.ecran('impressions', {
    titre: 'Impressions',
    formes: [['droite', 'Aperçu à droite'], ['dessous', 'Aperçu en dessous']],
    etat: () => ({ cases: { menu: true, allergenes: true, fiches: true, hygiene: true, courses: false, bons: false }, mode: 'toutes', jour: 4, choisies: {}, page: 0 }),
    rendu(e, P, param) {
      if (param === 'fiche') return ficheA4(e, P);

      const toutes = fichesSemaine(P);
      const fiches = e.cases.fiches ? selection(e, P) : [];
      const pages = (e.cases.menu ? 1 : 0) + (e.cases.allergenes ? 1 : 0) + fiches.length + (e.cases.courses ? 2 : 0) + (e.cases.bons ? 3 : 0);
      if (e.page >= fiches.length) e.page = Math.max(0, fiches.length - 1);
      const courante = fiches[e.page];
      const dessous = P.forme('impressions') === 'dessous';

      const sousChoix = !e.cases.fiches ? '' : e.mode === 'jour'
        ? `<div style="display:flex;flex-wrap:wrap;gap:6px;padding-left:30px" role="group" aria-label="Jour à imprimer">${(P.D.jours || []).map((j, i) => pastille(i === e.jour, 'jour', P.h(j), `data-i="${i}"`)).join('')}</div>`
        : e.mode === 'choisir'
          ? `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 16px;padding-left:30px;max-height:240px;overflow:auto">${toutes.map(f => `<label style="display:flex;gap:8px;align-items:flex-start;font-size:13px"><input type="checkbox" data-change="choisir" data-cle="${P.h(f.cle)}"${e.choisies[f.cle] ? ' checked' : ''}><span><b>${P.h(f.titre)}</b><br><span class="muet">${P.h(f.service)}</span></span></label>`).join('')}</div>`
          : '';

      const apercu = courante ? `
        <div style="background:#fff;border:1px solid var(--trait-fort);border-radius:4px;aspect-ratio:210/297;max-width:320px;padding:18px;display:flex;flex-direction:column;gap:8px;font-size:9px;line-height:1.3">
          <div style="border-bottom:2px solid var(--ardoise);padding-bottom:6px;display:flex;justify-content:space-between;gap:6px">
            <div style="display:flex;flex-direction:column"><span style="font-size:7px;font-weight:700;text-transform:uppercase;color:var(--gris)">${P.h(courante.service)}</span><b style="font-family:var(--titre);font-size:14px">${P.h(courante.titre)}</b></div>
            <span style="border:1px solid var(--ardoise);border-radius:3px;padding:2px 4px;align-self:flex-start;font-weight:700">[N] couv.</span>
          </div>
          <span><b>Allergènes</b> selon la fiche recette — <b>VSG</b> à part</span>
          <div style="display:flex;flex-direction:column;gap:3px">${'<div style="height:5px;background:var(--trait)"></div>'.repeat(7)}</div>
          <div style="display:flex;flex-direction:column;gap:3px"><div style="height:5px;width:90%;background:var(--trait)"></div><div style="height:5px;width:80%;background:var(--trait)"></div><div style="height:5px;width:85%;background:var(--trait)"></div></div>
          <div style="margin-top:auto;border:1px dashed var(--ardoise);border-radius:3px;padding:4px 6px"><b>Reste(s) à passer :</b> ________</div>
          ${e.cases.hygiene ? '<div style="border-top:1px solid var(--ardoise);padding-top:4px;display:flex;justify-content:space-between;gap:4px;font-size:8px"><span>Plat témoin</span><span>T° ___</span><span>Refroid. ___</span><span>Init. ___</span></div>' : ''}
        </div>
        <div class="actions">
          <button type="button" class="btn" data-action="page" data-d="-1" aria-label="Fiche précédente"${e.page === 0 ? ' disabled' : ''}>← Précédente</button>
          <button type="button" class="btn" data-action="page" data-d="1" aria-label="Fiche suivante"${e.page >= fiches.length - 1 ? ' disabled' : ''}>Suivante →</button>
        </div>
        <a href="#/impressions/fiche" class="btn" style="align-self:flex-start">Voir la fiche A4 (exemple : lasagnes)</a>`
        : `<div class="carte muet" style="max-width:320px">Aucune fiche sélectionnée.</div><a href="#/impressions/fiche" class="btn" style="align-self:flex-start">Voir la fiche A4 (exemple : lasagnes)</a>`;

      return `
      <div class="tete" style="align-items:center">
        <div style="display:flex;flex-direction:column">
          <span class="sur-titre">Semaine ${P.h(P.semaine().num)} · étape 8</span>
          <h1>Impressions</h1>
        </div>
        <button type="button" class="btn btn-accent" style="padding:12px 18px" data-action="generer"${pages ? '' : ' disabled'}>Générer le PDF (${pages} page${pages > 1 ? 's' : ''})</button>
      </div>

      <div style="display:flex;flex-wrap:wrap;flex-direction:${dessous ? 'column' : 'row'};gap:20px;align-items:flex-start">
        <section class="carte" style="flex:999 1 520px;min-width:0;width:${dessous ? '100%' : 'auto'};padding:20px;display:flex;flex-direction:column;gap:14px">
          <h2>Que veux-tu imprimer ?</h2>
          ${ligneCase('menu', e.cases.menu, 'Menu affiché', '1 page A4 paysage, pour la salle')}
          ${ligneCase('allergenes', e.cases.allergenes, 'Tableau des allergènes', '14 allergènes × 14 services, version standard et VSG')}
          <div style="display:flex;flex-direction:column;gap:8px;padding:10px 0;border-bottom:1px solid var(--trait)">
            <label style="display:flex;gap:12px;align-items:flex-start"><input type="checkbox" data-change="cocher" data-cle="fiches"${e.cases.fiches ? ' checked' : ''} style="margin-top:3px"><span style="display:flex;flex-direction:column"><b>Fiches cuisine</b><span style="font-size:13px;color:var(--gris)">une recette par page, titre en haut</span></span></label>
            ${e.cases.fiches ? `<div role="group" aria-label="Quelles fiches" style="display:flex;flex-wrap:wrap;gap:8px;padding-left:30px">
              ${pastille(e.mode === 'toutes', 'mode', `Toutes (${toutes.length})`, 'data-m="toutes"')}
              ${pastille(e.mode === 'jour', 'mode', 'Par jour', 'data-m="jour"')}
              ${pastille(e.mode === 'choisir', 'mode', 'Choisir les recettes', 'data-m="choisir"')}
            </div>
            ${sousChoix}
            <label style="display:flex;gap:10px;align-items:center;padding-left:30px;font-size:13px"><input type="checkbox" data-change="cocher" data-cle="hygiene"${e.cases.hygiene ? ' checked' : ''}>Ajouter la ligne hygiène (plat témoin, T°, refroidissement, initiales)</label>` : ''}
          </div>
          ${ligneCase('courses', e.cases.courses, 'Liste de courses', "par fournisseur, dans l'ordre de passage")}
          <label style="display:flex;gap:12px;align-items:flex-start;padding:10px 0"><input type="checkbox" data-change="cocher" data-cle="bons"${e.cases.bons ? ' checked' : ''} style="margin-top:3px"><span style="display:flex;flex-direction:column"><b>Bons fournisseurs</b><span style="font-size:13px;color:var(--gris)">Drive Hyper U (liste à cocher), Cadencier Hyper U, Promocash</span></span></label>
        </section>

        <section style="flex:1 1 300px;min-width:0;display:flex;flex-direction:column;gap:10px">
          <h2>Aperçu — fiche ${fiches.length ? e.page + 1 : 0} / ${fiches.length}</h2>
          ${apercu}
        </section>
      </div>

      <section style="background:var(--ardoise);color:#E6E8EB;border-radius:8px;padding:20px;display:flex;flex-wrap:wrap;gap:16px 28px;align-items:center">
        <div style="flex:999 1 420px;min-width:0;display:flex;flex-direction:column;gap:4px">
          <h2 style="color:#fff">Dossier de secours</h2>
          <span>Généré automatiquement à chaque validation du menu et enregistré directement sur le Drive : menu, tableau des allergènes, fiches de recettes des 14 services et liste de courses, en un seul PDF. Si Popote tombe, la semaine se tient avec ce dossier, sur le Drive ou imprimé.</span>
          <span style="font-size:13px;color:#7BD69B">Dernière génération : jeu. 10/12 à 16:21 · après « 2. Valider le menu » · enregistré dans Drive › [DOSSIER DRIVE]</span>
        </div>
        <div class="actions">
          <button type="button" class="btn" style="border:0" data-action="secours" data-quoi="ouvrir">Ouvrir dans le Drive</button>
          <button type="button" class="btn" style="background:transparent;color:#fff;border-color:#8A939C" data-action="secours" data-quoi="telecharger">Télécharger</button>
          <button type="button" class="btn" style="background:transparent;color:#fff;border-color:#8A939C" data-action="secours" data-quoi="regenerer">Régénérer</button>
        </div>
      </section>`;
    },
    actions: {
      cocher(e, d, el) { e.cases[d.cle] = el.checked; },
      mode(e, d) { e.mode = d.m; e.page = 0; },
      jour(e, d) { e.jour = +d.i; e.page = 0; },
      choisir(e, d, el) { if (el.checked) e.choisies[d.cle] = true; else delete e.choisies[d.cle]; e.page = 0; },
      page(e, d) { e.page = Math.max(0, e.page + Number(d.d)); },
      generer(e, d, el, ev, P) { P.message('Démo : le PDF serait généré ici, une recette par page.'); return false; },
      imprimer() { window.print(); return false; },
      secours(e, d, el, ev, P) {
        P.message({ ouvrir: 'Démo : ouvrirait le dossier de secours dans le Drive.', telecharger: 'Démo : téléchargerait le PDF du dossier de secours.', regenerer: 'Démo : dossier de secours régénéré pour la semaine ' + P.semaine().num + '.' }[d.quoi]);
        return false;
      }
    }
  });
})();
