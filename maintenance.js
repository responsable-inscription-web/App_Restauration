/* Popote — Maintenance / Dev (réservé au développeur). Données de démonstration, fictives. */
(function () {
  'use strict';
  const JOURNAL = [
    ['info', 'Comptage', 'Synchro reçue : 12 lignes, 0 doublon'],
    ['avert.', 'Besoins', '46 ingrédients non comptés : besoin brut repris, pas de zéro'],
    ['erreur', 'Alerte du matin', 'Envoi non confirmé : état « inconnu »'],
    ['info', 'Dossier de secours', 'Semaine 51/26 enregistrée sur le Drive']
  ];
  const COUL = { info: 'var(--vert)', 'avert.': 'var(--orange)', erreur: 'var(--rouge)' };
  const NIVEAUX = { Tout: null, Erreurs: 'erreur', Avertissements: 'avert.' };
  const OUTILS = [
    ['fusion', 'Fusionner deux ingrédients', 'recettes, stocks et produits fournisseur suivent'],
    ['unite', "Changer l'unité d'un ingrédient", 'convertit portions, stocks et prix'],
    ['coherence', 'Contrôle de cohérence', 'valeurs manquantes affichées « inconnu », recettes sans allergènes, ingrédients sans fournisseur'],
    ['secours', 'Régénérer un dossier de secours', 'pour une semaine choisie']
  ];
  const MSG = {
    copier: 'Démo : la production serait copiée vers le test.',
    passer: 'Démo : passage en production refusé tant qu’un test n’est pas au vert — ici tout est au vert, passage simulé.',
    sauver: 'Démo : sauvegarde lancée.',
    restaurer: 'Démo : choisir une sauvegarde à restaurer (action protégée, demande confirmation).',
    import: 'Démo : import des Sheets relancé, anomalies listées à la fin.',
    fusion: 'Démo : choisir l’ingrédient gardé et celui qui disparaît.',
    unite: 'Démo : choisir l’ingrédient et la nouvelle unité ; tout est converti.',
    coherence: 'Démo : contrôle lancé — 46 ingrédients non comptés, 3 allergènes sans réponse.',
    secours: 'Démo : choisir la semaine dont on régénère le dossier de secours.'
  };
  const ligne = (a, b) => `<div style="display:flex;justify-content:space-between;gap:8px"><span>${a}</span><span>${b}</span></div>`;
  const MONO = 'font-family:var(--mono);font-weight:600';

  Popote.ecran('maintenance', {
    titre: 'Maintenance / Dev',
    formes: [['deux', 'Deux colonnes'], ['une', 'Une colonne']],
    etat: () => ({ env: 'prod', niveau: 'Tout' }),
    rendu(e, P) {
      const cols = P.forme('maintenance') === 'une' ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))';
      const filtre = NIVEAUX[e.niveau];
      const lignes = JOURNAL.filter(j => !filtre || j[0] === filtre);
      const envBtn = (v, lib) => `<button type="button" data-action="env" data-v="${v}" aria-pressed="${e.env === v}" style="font-weight:${e.env === v ? 700 : 600};background:${e.env === v ? 'var(--ardoise)' : 'transparent'};color:${e.env === v ? '#fff' : 'var(--encre)'};border:0;border-radius:6px;padding:8px 14px;cursor:pointer">${lib}</button>`;

      return `
      <div class="tete">
        <div style="display:flex;flex-direction:column">
          <span class="sur-titre">Réservé au développeur · rien ici ne sert au quotidien de la cuisine</span>
          <h1>Maintenance / Dev</h1>
        </div>
        <div role="group" aria-label="Environnement" style="display:flex;background:#fff;border:1px solid var(--trait-fort);border-radius:8px;padding:3px">
          ${envBtn('prod', 'Production')}${envBtn('test', 'Test')}
        </div>
      </div>

      <div class="grille-maint" style="display:grid;grid-template-columns:${cols};gap:16px;align-items:start">
        <section class="carte" style="display:flex;flex-direction:column;gap:10px">
          <h2 style="font-size:17px">Version et déploiement</h2>
          ${ligne('Version en production', `<span style="${MONO}">[version]</span>`)}
          ${ligne('Version en test', `<span style="${MONO}">[version]</span>`)}
          ${ligne('Dernier déploiement', '[date]')}
          ${ligne('Tests automatiques', '<span style="color:var(--vert);font-weight:700">[N] réussis · 0 échec</span>')}
          <div class="actions" style="margin-top:4px">
            <button type="button" class="btn" data-action="msg" data-m="copier">Copier la production vers le test</button>
            <button type="button" class="btn btn-accent" data-action="msg" data-m="passer">Passer le test en production</button>
          </div>
          <span style="font-size:12px;color:var(--gris)">Le passage en production demande que tous les tests soient au vert.</span>
        </section>

        <section class="carte" style="display:flex;flex-direction:column;gap:10px">
          <h2 style="font-size:17px">Sauvegardes</h2>
          ${ligne('Dernière sauvegarde de la base', '[date et heure]')}
          ${ligne('Copie hors du serveur', '[date]')}
          ${ligne('Dossiers de secours sur le Drive', '[N] semaines')}
          <div class="actions" style="margin-top:4px">
            <button type="button" class="btn" data-action="msg" data-m="sauver">Sauvegarder maintenant</button>
            <button type="button" class="btn btn-danger" data-action="msg" data-m="restaurer">Restaurer une sauvegarde…</button>
          </div>
        </section>

        <section class="carte" style="display:flex;flex-direction:column;gap:8px">
          <h2 style="font-size:17px;margin-bottom:4px">Outils sur les données</h2>
          ${OUTILS.map(o => `<button type="button" data-action="msg" data-m="${o[0]}" style="text-align:left;background:var(--fond);border:1px solid var(--trait);border-radius:6px;padding:10px 12px;cursor:pointer"><b>${o[1]}</b><br><span style="font-size:12px;color:var(--gris)">${o[2]}</span></button>`).join('')}
        </section>

        <section class="carte" style="display:flex;flex-direction:column;gap:10px">
          <h2 style="font-size:17px">Imports et connexions</h2>
          ${ligne('Import depuis les Sheets (export.gs)', '[date] · [N] anomalies')}
          ${ligne('KBS2 (nombre de repas)', "[mode d'accès à décider]")}
          ${ligne('Google Drive (dossier de secours)', '[compte connecté]')}
          ${ligne('Gmail (brouillons cadencier)', '[compte connecté]')}
          <button type="button" class="btn" style="align-self:flex-start;margin-top:4px" data-action="msg" data-m="import">Relancer l'import des Sheets</button>
        </section>
      </div>
      <style>@media (max-width:900px){.grille-maint{grid-template-columns:minmax(0,1fr)!important}}</style>

      <section class="carte" style="display:flex;flex-direction:column;gap:10px">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px">
          <h2 style="font-size:17px">Journal technique</h2>
          <label style="display:flex;gap:8px;align-items:center;font-size:13px;color:var(--gris)">Niveau
            <select class="saisie" style="padding:6px 8px" data-change="niveau">${Object.keys(NIVEAUX).map(n => `<option${n === e.niveau ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        </div>
        <div class="defile"><table class="t" style="font-size:13px;min-width:560px">
          <thead><tr><th scope="col" style="width:16%">Quand</th><th scope="col" style="width:12%">Niveau</th><th scope="col" style="width:18%">Module</th><th scope="col" style="width:54%">Message</th></tr></thead>
          <tbody>${lignes.length ? lignes.map(j => `<tr><td style="font-family:var(--mono)">[date heure]</td><td style="color:${COUL[j[0]]};font-weight:700">${j[0]}</td><td>${P.h(j[1])}</td><td>${P.h(j[2])}</td></tr>`).join('')
            : '<tr><td colspan="4" class="muet">Aucune ligne à ce niveau.</td></tr>'}</tbody>
        </table></div>
      </section>`;
    },
    actions: {
      env(e, d, el, ev, P) {
        if (e.env === d.v) return false;
        e.env = d.v; P.message(d.v === 'test' ? 'Tu travailles sur le test : la production n’est pas touchée (démo).' : 'Retour en production (démo).');
      },
      niveau(e, d, el) { e.niveau = el.value; },
      msg(e, d, el, ev, P) { P.message(MSG[d.m] || 'Démo.'); return false; }
    }
  });
})();
