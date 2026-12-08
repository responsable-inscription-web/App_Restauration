/* Popote — Fournisseurs (ouvert depuis Commandes) : réglages et produits de chaque fournisseur. */
(function () {
  const P_ = (d, i, k) => ({ d, i: i || '', k, prix: '[prix]' });
  const F = [
    { ordre: '1', nom: 'Drive Hyper U', mode: 'Liste PDF à cocher', contact: '[contact]', limite: '[heure limite]', livraison: 'vendredi',
      produits: [P_('Pâtes sans gluten 500 g', 'Pâtes sans gluten', 'paquet 500 g'), P_('Pain burger SG ×4', 'Pain burger SG', 'paquet de 4')] },
    { ordre: '2', nom: 'Mme Ledru', mode: 'SMS + QR code', contact: '[téléphone]', limite: '[heure limite]', livraison: 'vendredi',
      produits: [P_('Épinards', 'Épinards', 'au kg'), P_('Pommes de terre', 'Pommes de terre', 'sac de 12,5 kg')] },
    { ordre: '3', nom: 'Cadencier Hyper U', mode: 'Bon PDF + brouillon Gmail', contact: '[e-mail]', limite: '[heure limite]', livraison: 'vendredi',
      produits: [P_('LAIT COCO 400ML X12', 'Lait de coco', 'carton 12 × 400 ml'), P_('OIGNON JAUNE FILET 12KG', 'Oignons', 'filet 12 kg'), P_('PERSIL PLAT BOTTE', 'Persil', 'botte'), P_('EPINARD BRANCHE SURG 2,5KG', '', 'sachet 2,5 kg')] },
    { ordre: '4', nom: 'Promocash', mode: 'Bon PDF', contact: '[contact]', limite: '[heure limite]', livraison: '[jour]',
      produits: [P_('Riz basmati 5 kg', 'Riz basmati', 'sac 5 kg')] },
    { ordre: '5', nom: 'Manjushri', mode: 'Manuel', contact: '[contact]', limite: 'sans heure limite', livraison: '[jour]',
      produits: [P_('Tofu ferme 1 kg', 'Tofu ferme', 'bloc 1 kg')] },
    { ordre: '—', nom: 'Sans fournisseur', mode: 'Lignes à classer', contact: '—', limite: '—', livraison: '—', produits: [] }
  ];
  const MODES = ['Liste PDF à cocher', 'SMS + QR code', 'Bon PDF + brouillon Gmail', 'Bon PDF', 'Manuel'];

  Popote.ecran('fournisseurs', {
    titre: 'Fournisseurs',
    nav: 'commandes',
    formes: [['liste', 'Liste à gauche'], ['cartes', 'Cartes en haut']],
    etat: () => ({ sel: 2, modifs: {} }),
    actions: {
      choisir(e, d) { e.sel = Number(d.i); },
      champ(e, d) { (e.modifs[e.sel] = e.modifs[e.sel] || {})[d.champ] = d.valeur; },
      enregistrer(e, d, el, ev, P) { P.message('Démo : la fiche du fournisseur serait enregistrée.'); return false; },
      ajouter(e, d, el, ev, P) { P.etatEcran('commandes').ajout = true; P.sauver(); P.aller('commandes'); return false; },
      importer(e, d, el, ev, P) { P.message('Démo : choisir un cadencier PDF ou Excel à importer.'); return false; },
      pdf(e, d, el, ev, P) { P.message('Démo : la liste PDF du fournisseur serait téléchargée.'); return false; }
    },
    rendu(e, P) {
      const h = P.h, liste = P.forme('fournisseurs') === 'liste';
      const s = Object.assign({}, F[e.sel], e.modifs[e.sel] || {});
      const bord = i => i === e.sel ? 'var(--accent)' : 'var(--trait)';

      const enListe = `<div style="flex: 0 0 280px; display: flex; flex-direction: column; gap: 8px">${F.map((f, i) => `
        <button type="button" data-action="choisir" data-i="${i}" aria-pressed="${i === e.sel}" style="text-align: left; cursor: pointer; background: #fff; border: 1.5px solid ${bord(i)}; border-radius: 8px; padding: 12px 14px; display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 8px; align-items: center">
          <span style="font-family: var(--titre); font-weight: 700; color: var(--gris)">${h(f.ordre)}</span>
          <span style="display: flex; flex-direction: column"><b>${h(f.nom)}</b><span style="font-size: 12px; color: var(--gris)">${h(f.mode)}</span></span>
        </button>`).join('')}</div>`;
      const enCartes = `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; width: 100%">${F.map((f, i) => `
        <button type="button" data-action="choisir" data-i="${i}" aria-pressed="${i === e.sel}" style="text-align: left; cursor: pointer; background: #fff; border: 1.5px solid ${bord(i)}; border-radius: 8px; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px"><b>${h(f.ordre)} ${h(f.nom)}</b><span style="font-size: 12px; color: var(--gris)">${h(f.mode)} · ${h(f.limite)}</span></button>`).join('')}</div>`;

      const champ = (id, lib, val) => `<div class="champ"><label for="f-${id}">${lib}</label><input id="f-${id}" value="${h(val)}" data-change="champ" data-champ="${id}"></div>`;
      const produits = s.produits.length ? s.produits.map(p => `<tr><td>${h(p.d)}</td><td style="font-weight: 600; color: ${p.i ? 'var(--encre)' : 'var(--rouge)'}">${h(p.i || 'à relier')}</td><td>${h(p.k)}</td><td class="nb">${h(p.prix)}</td></tr>`).join('')
        : '<tr><td colspan="4" class="muet">Aucun produit : les lignes sans fournisseur arrivent ici depuis Besoins.</td></tr>';

      const fiche = `<section class="carte" style="flex: 1 1 0; width: 100%; min-width: 0; border-top: 3px solid var(--accent); padding: 20px; display: flex; flex-direction: column; gap: 16px">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap"><h2 style="font-size: 20px">${h(s.nom)}</h2><button type="button" class="btn btn-sombre" data-action="enregistrer">Enregistrer</button></div>
        <div class="grille-3">
          ${champ('nom', 'Nom', s.nom)}
          <div class="champ"><label for="f-mode">Mode de commande</label><select id="f-mode" data-change="champ" data-champ="mode">${MODES.map(m => `<option${m === s.mode ? ' selected' : ''}>${h(m)}</option>`).join('')}${MODES.includes(s.mode) ? '' : `<option selected>${h(s.mode)}</option>`}</select></div>
          ${champ('ordre', 'Ordre de passage', s.ordre)}
          ${champ('contact', 'Contact (téléphone ou e-mail)', s.contact)}
          ${champ('limite', 'Heure limite de commande', s.limite)}
          ${champ('livraison', 'Jour de livraison', s.livraison)}
        </div>
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 8px">
          <h3>Produits et conditionnements</h3>
          <div class="actions"><button type="button" class="btn" style="padding: 8px 12px" data-action="importer">Importer un cadencier (PDF ou Excel)</button><button type="button" class="btn" style="padding: 8px 12px" data-action="pdf">Télécharger la liste PDF</button></div>
        </div>
        <div class="defile"><table class="t">
          <thead><tr><th scope="col" style="width: 34%">Désignation chez le fournisseur</th><th scope="col" style="width: 24%">Ingrédient Popote</th><th scope="col" style="width: 26%">Conditionnement</th><th scope="col" class="nb" style="width: 16%">Prix</th></tr></thead>
          <tbody>${produits}</tbody>
        </table></div>
      </section>`;

      return `
      <div class="tete">
        <div style="display: flex; flex-direction: column">
          <a href="#/commandes" style="font-size: 13px; color: var(--gris)">← Commandes</a>
          <h1>Fournisseurs</h1>
        </div>
        <button type="button" class="btn btn-accent" data-action="ajouter">Ajouter un fournisseur</button>
      </div>
      <div class="fourn-corps" style="display: flex; flex-direction: ${liste ? 'row' : 'column'}; gap: 18px; align-items: flex-start">
        ${liste ? enListe : enCartes}
        ${fiche}
      </div>
      <style>@media (max-width: 900px){ .fourn-corps{ flex-direction: column !important; } .fourn-corps > div{ flex-basis: auto !important; width: 100%; } }</style>`;
    }
  });
})();
