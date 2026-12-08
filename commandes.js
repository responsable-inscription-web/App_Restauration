/* Popote — Commandes (étapes 5 à 7b), dans l'ordre de passage. */
(function () {
  const DRIVE = [['Pain burger sans gluten — 2 paquets', true], ['Tortillas sans gluten — 3 paquets', true], ['Levure chimique — 4 sachets', false]];
  const SMS = 'Bonjour Madame Ledru,\npour la livraison du vendredi 18/12 :\n- Epinards 7,1 kg\n- Pommes de terre 10,5 kg\n- Poireaux 6 kg\nMerci ! Prénom — Centre de Méditation Kadampa';
  const CADENCIER = [['Lait de coco 400 ml', 'carton de 12', 4], ['Oignons jaunes', 'filet de 12 kg', 1], ['Carottes vrac', 'colis de 10 kg', 2]];
  const QR = '<svg width="112" height="112" viewBox="0 0 21 21" role="img" aria-label="QR code SMS à scanner" style="background: #fff; border: 1px solid var(--trait)"><rect x="1" y="1" width="6" height="6" fill="none" stroke="#1E2329"/><rect x="3" y="3" width="2" height="2" fill="#1E2329"/><rect x="14" y="1" width="6" height="6" fill="none" stroke="#1E2329"/><rect x="16" y="3" width="2" height="2" fill="#1E2329"/><rect x="1" y="14" width="6" height="6" fill="none" stroke="#1E2329"/><rect x="3" y="16" width="2" height="2" fill="#1E2329"/><path d="M9 2h2v2H9zM10 6h2v2h-2zM9 9h3v1H9zM13 9h2v3h-2zM16 10h3v2h-3zM9 12h2v3H9zM12 14h3v2h-3zM16 14h2v4h-2zM10 17h4v2h-4zM18 18h2v2h-2z" fill="#1E2329"/></svg>';

  const chip = (txt, fond, coul) => `<span style="background: ${fond}; color: ${coul}; font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 999px; white-space: nowrap">${txt}</span>`;
  const section = (bord, contenu, label) => `<section ${label ? `aria-label="${label}" ` : ''}style="background: #fff; border-radius: 8px; padding: 18px 20px; display: flex; flex-direction: column; gap: 10px; border-left: 4px solid ${bord}">${contenu}</section>`;
  const entete = (titre, badge) => `<div style="display: flex; justify-content: space-between; align-items: center; gap: 8px"><h2>${titre}</h2>${badge}</div>`;

  Popote.ecran('commandes', {
    titre: 'Commandes',
    formes: [['grille', 'Grille 2 colonnes'], ['empile', 'Étapes empilées']],
    etat: () => ({ ajout: false, drive: DRIVE.map(d => d[1]), smsCopie: false, gmail: false, nouveau: '' }),
    actions: {
      ouvrir(e) { e.ajout = true; },
      fermer(e) { e.ajout = false; e.nouveau = ''; },
      nom(e, d) { e.nouveau = d.valeur; },
      cocher(e, d) { e.drive[Number(d.i)] = d.coche; },
      pdf(e, d, el, ev, P) { P.message('Démo : la ' + d.quoi + ' serait téléchargée en PDF.'); return false; },
      copier(e, d, el, ev, P) {
        try { navigator.clipboard && navigator.clipboard.writeText(SMS); } catch (err) { /* sans presse-papiers */ }
        e.smsCopie = true; P.message('Texte du SMS copié : colle-le dans un SMS à Mme Ledru.');
      },
      gmail(e, d, el, ev, P) { e.gmail = true; P.message('Démo : le brouillon Gmail serait créé, à relire puis envoyer soi-même.'); }
    },
    rendu(e, P) {
      const h = P.h, col = P.forme('commandes') === 'empile' ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))';
      const neutre = t => chip(t, '#EEF0F2', '#3C444C');

      const drive = section('var(--vert)', entete('5 · Drive Hyper U', chip('Passée · jeu. 21:05', 'var(--vert-fond)', 'var(--vert)')) + `
        <div style="display: flex; flex-direction: column; gap: 4px">${DRIVE.map((l, i) =>
          `<label style="display: flex; gap: 8px; align-items: center"><input type="checkbox" data-change="cocher" data-i="${i}"${e.drive[i] ? ' checked' : ''}> ${h(l[0])}</label>`).join('')}</div>
        <div class="actions"><button type="button" class="btn btn-sombre" data-action="pdf" data-quoi="liste Drive">Télécharger la liste PDF</button></div>`);

      const ledru = section('var(--accent)', entete('6 · Mme Ledru', e.smsCopie ? chip('Texte copié', 'var(--vert-fond)', 'var(--vert)') : chip('À envoyer', '#FDE7D3', 'var(--orange)')) + `
        <div style="display: flex; gap: 16px; align-items: flex-start; flex-wrap: wrap">
          <div style="flex: 1 1 220px; min-width: 0; background: var(--fond); border-radius: 8px; padding: 12px; font-size: 13px; white-space: pre-line">${h(SMS)}</div>
          <div style="flex: 0 0 120px; display: flex; flex-direction: column; align-items: center; gap: 6px">${QR}<span style="font-size: 12px; color: var(--gris); text-align: center">Scanner pour ouvrir le SMS</span></div>
        </div>
        <div class="actions"><button type="button" class="btn btn-sombre" data-action="copier">Copier le texte</button><span style="font-size: 12px; color: var(--gris)">2 SMS (caractères simples)</span></div>`);

      const cadencier = section('var(--orange-vif)', entete('7 · Cadencier Hyper U', e.gmail ? chip('Brouillon créé · à envoyer', 'var(--vert-fond)', 'var(--vert)') : neutre('Brouillon à préparer')) + `
        <table class="t">
          <thead><tr><th scope="col" style="width: 50%">Désignation</th><th scope="col" style="width: 30%">Conditionnement</th><th scope="col" class="nb" style="width: 20%">Qté</th></tr></thead>
          <tbody>${CADENCIER.map(c => `<tr><th scope="row" style="font-weight: 500">${h(c[0])}</th><td>${h(c[1])}</td><td class="nb" style="font-weight: 700">${c[2]}</td></tr>`).join('')}</tbody>
        </table>
        <div class="actions"><button type="button" class="btn btn-sombre" data-action="gmail">Créer le brouillon Gmail</button><button type="button" class="btn" data-action="pdf" data-quoi="bon du cadencier">Voir le bon PDF</button></div>`);

      const autre = (nom, detail) => `<div style="display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: 10px; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--trait)">
          <div style="display: flex; flex-direction: column"><span style="font-weight: 600">${nom}</span><span style="font-size: 12px; color: var(--gris)">${detail}</span></div>
          ${neutre('À faire')}
          <button type="button" class="btn" style="padding: 8px 12px" data-action="pdf" data-quoi="commande ${nom}">Bon PDF</button>
        </div>`;
      const autres = section('#8A939C', `<h2>Autres fournisseurs</h2>
        ${autre('Promocash', '6 lignes · bon PDF · commande à la main')}
        ${autre('Manjushri', '2 lignes · bon PDF')}
        <div style="background: #FDE7D3; color: var(--orange); border-radius: 6px; padding: 8px 12px; font-weight: 600">2 lignes « À classer » ne partent dans aucune commande. <a href="#/besoins" style="color: inherit">Les classer</a></div>`);

      const sans = section('#8A939C', entete('Sans fournisseur', neutre('Vide')) + `
        <span style="font-size: 13px; color: var(--gris)">Lignes rattachées à aucun fournisseur · aucune ligne pour l'instant</span>
        <div class="actions"><button type="button" class="btn" data-action="pdf" data-quoi="liste Sans fournisseur">Bon PDF</button></div>`);

      const nouveau = e.ajout ? section('var(--accent)', entete(e.nouveau ? h(e.nouveau) : 'Nouveau fournisseur', neutre(e.nouveau ? 'Nouveau' : 'À nommer')) + `
        <div class="champ"><label for="nouveau-fourn">Nom du fournisseur</label>
          <input id="nouveau-fourn" placeholder="Nom du fournisseur" value="${h(e.nouveau)}" data-change="nom"></div>
        <span style="font-size: 13px; color: var(--gris)">Liste PDF à cocher, comme le Drive · aucune ligne pour l'instant : rattache-lui des ingrédients dans Besoins.</span>
        <div class="actions"><button type="button" class="btn btn-sombre" data-action="pdf" data-quoi="liste du nouveau fournisseur">Télécharger la liste PDF</button><button type="button" class="btn" data-action="fermer">Annuler</button></div>`, 'Nouveau fournisseur') : '';

      return `
      <div class="tete">
        <div style="display: flex; flex-direction: column">
          <span class="sur-titre">Semaine ${h(P.semaine().num)} · étapes 5 à 7b</span>
          <h1>Commandes</h1>
        </div>
        <div class="actions">
          <a class="btn" href="#/fournisseurs">Gérer les fournisseurs</a>
          <button type="button" class="btn btn-accent" data-action="ouvrir">Ajouter un fournisseur</button>
        </div>
      </div>
      <div class="grille-cmd" style="display: grid; grid-template-columns: ${col}; gap: 16px; align-items: start">
        ${drive}${ledru}${cadencier}${autres}${sans}${nouveau}
      </div>
      <style>@media (max-width: 900px){ .grille-cmd{ grid-template-columns: minmax(0, 1fr) !important; } }</style>`;
    }
  });
})();
