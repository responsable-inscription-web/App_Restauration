/* Popote — Santé du système. Données de démonstration, fictives. */
(function () {
  'use strict';
  const E = {
    ok: ['OK', 'var(--vert-fond)', 'var(--vert)', 'var(--vert)'],
    att: ['À surveiller', '#FDF1E7', 'var(--orange)', 'var(--orange-vif)'],
    inc: ['Inconnu', 'var(--rouge-fond)', 'var(--rouge)', 'var(--rouge)']
  };
  const SOURCES = [
    ['Nombre de repas (PDF KBS)', 'ok', 'Dernier import : jeu. 17/12 à 14:02', 'PDF importé, 7 jours sur 7 lus'],
    ['Appli de comptage', 'ok', 'Dernière synchro : il y a 12 min', '142 / 188 comptés · aucune synchro en échec'],
    ['ROTA du mois', 'att', 'Décembre lue le 17/12', 'Janvier pas encore collée — utile dès la semaine 01/27'],
    ['Bibliothèque de recettes', 'ok', 'Dernière modification : hier 18:40', '52 validées · 4 en brouillon'],
    ['Alerte du matin', 'inc', 'Dernière preuve d’envoi : il y a 3 jours', 'Le statut « envoyé » du script ne suffit pas'],
    ['Sauvegarde', 'ok', 'Cette nuit à 03:00', 'Copie hors du serveur vérifiée dimanche'],
    ['Dossier de secours', 'ok', 'Généré jeu. 10/12 à 16:21', 'Enregistré sur le Drive : menu, allergènes, fiches, liste de courses']
  ];
  const INCIDENTS = [
    ['il y a 3 j', 'Alerte du matin', 'le script dit « envoyé », aucune trace côté messagerie. Statut passé à « inconnu ».'],
    ['exemple', 'Import des repas bloqué', "PDF KBS sans couche texte (imprimante différente). Ce cas reste possible avec l'import du PDF : il reste listé comme garde-fou."],
    ['exemple', 'Inventaire effacé par une synchro', "(23/10 dans l'outil Sheets). Dans Popote, une synchro ne remplace que les produits comptés : rien ne s'efface."],
    ['exemple', 'Appli de comptage en panne', 'droits de la bibliothèque. Popote vérifie les accès chaque heure.']
  ];
  const CANAUX = [['bandeau', 'Bandeau dans Popote'], ['notif', 'Notification sur le téléphone'], ['email', 'E-mail (jamais seul)']];

  Popote.ecran('sante', {
    titre: 'Santé du système',
    formes: [['tuiles', 'Tuiles'], ['liste', 'Liste']],
    etat: () => ({ env: 'prod', canaux: { bandeau: true, notif: true, email: true } }),
    rendu(e, P) {
      const liste = P.forme('sante') === 'liste';
      const tuiles = SOURCES.map(s => {
        const x = E[s[1]];
        return `<div style="background:#fff;border-radius:8px;padding:14px 16px;display:flex;flex-direction:column;gap:4px;border-top:${liste ? '0' : '4px solid ' + x[3]};border-bottom:${liste ? '1px solid var(--trait)' : '0'}">
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline">
            <span style="font-weight:700">${P.h(s[0])}</span>
            <span style="font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;background:${x[1]};color:${x[2]}">${x[0]}</span>
          </div>
          <span style="font-size:13px;color:#3C444C">${P.h(s[2])}</span>
          <span style="font-size:12px;color:var(--gris)">${P.h(s[3])}</span></div>`;
      }).join('');
      const envBtn = (v, lib) => `<button type="button" data-action="env" data-v="${v}" aria-pressed="${e.env === v}" style="background:${e.env === v ? 'var(--ardoise)' : 'transparent'};color:${e.env === v ? '#fff' : 'var(--encre)'};border:0;border-radius:6px;padding:9px 14px;font-weight:${e.env === v ? 700 : 600};cursor:pointer">${lib}</button>`;

      return `
      <div class="tete" style="align-items:center">
        <div style="display:flex;flex-direction:column">
          <span class="sur-titre">Vérifié il y a 3 min · prochaine vérification automatique dans 12 min</span>
          <h1 style="font-size:28px">Santé du système</h1>
        </div>
        <div role="group" aria-label="Environnement" style="display:flex;background:#fff;border:1px solid var(--trait-fort);border-radius:8px;padding:3px">
          ${envBtn('prod', 'Production')}${envBtn('test', 'Test (copie des données)')}
        </div>
      </div>
      ${e.env === 'test' ? '<div style="background:var(--orange-fond);color:#7A5600;border-radius:8px;padding:10px 14px;font-weight:600">Environnement de test : ce que tu fais ici ne touche pas la cuisine.</div>' : ''}

      <div style="display:${liste ? 'flex' : 'grid'};grid-template-columns:repeat(3,minmax(0,1fr));flex-direction:column;gap:${liste ? '0' : '12px'};background:${liste ? '#fff' : 'transparent'};border-radius:8px;padding:${liste ? '4px' : '0'}" class="${liste ? '' : 'grille-sante'}">
        ${tuiles}
      </div>
      <style>@media (max-width:900px){.grille-sante{grid-template-columns:minmax(0,1fr)!important}}</style>

      <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start">
        <section class="carte" style="flex:2 1 460px;min-width:0;padding:20px;display:flex;flex-direction:column;gap:4px">
          <h2 style="margin-bottom:6px">Journal des incidents</h2>
          ${INCIDENTS.map((i, k) => `<div style="display:grid;grid-template-columns:90px minmax(0,1fr);gap:12px;padding:10px 0;${k < INCIDENTS.length - 1 ? 'border-bottom:1px solid var(--trait)' : ''}"><span class="muet">${P.h(i[0])}</span><span><b>${P.h(i[1])}</b> — ${P.h(i[2])}</span></div>`).join('')}
        </section>
        <aside style="flex:1 1 280px;min-width:0;display:flex;flex-direction:column;gap:12px">
          <div style="background:var(--ardoise);color:#E6E8EB;border-radius:8px;padding:18px;display:flex;flex-direction:column;gap:8px">
            <h2 style="font-size:17px;color:#fff">Règle : inconnu ≠ 0</h2>
            <span>Quand une donnée manque, Popote affiche <b style="color:#FFB49C">inconnu</b> et bloque le calcul concerné. Un 0 affiché est toujours un vrai zéro : stock épuisé, aucun repas.</span>
          </div>
          <div class="carte" style="display:flex;flex-direction:column;gap:10px">
            <h2 style="font-size:17px">Qui est prévenu, et comment</h2>
            ${CANAUX.map(c => `<label style="display:flex;gap:10px;align-items:center"><input type="checkbox" style="width:18px;height:18px" data-change="canal" data-c="${c[0]}"${e.canaux[c[0]] ? ' checked' : ''}>${c[1]}</label>`).join('')}
            <span style="font-size:12px;color:var(--gris)">Une alerte e-mail qui annonce que l'e-mail est en panne n'arrive jamais : d'où au moins deux canaux.</span>
          </div>
        </aside>
      </div>`;
    },
    actions: {
      env(e, d, el, ev, P) {
        if (e.env === d.v) return false;
        e.env = d.v; P.message(d.v === 'test' ? 'Bascule sur l’environnement de test (démo).' : 'Retour en production (démo).');
      },
      canal(e, d, el, ev, P) {
        const prochain = Object.assign({}, e.canaux, { [d.c]: el.checked });
        const actifs = Object.keys(prochain).filter(k => prochain[k]);
        if (actifs.length < 2) { P.message('Il faut au moins deux canaux d’alerte, dont un autre que l’e-mail.'); return; }
        if (actifs.length === 1 && actifs[0] === 'email') return;
        e.canaux = prochain;
      }
    }
  });
})();
