/* Popote — Ingrédients (référentiel commun). Données de démonstration, fictives. */
(function () {
  'use strict';
  /* nom, unité, synonymes, zone · emplacement, sécurité, fournisseur, produit, remplacé en VSG par */
  const INGREDIENTS = [
    ['Lait de coco', 'L', 'crème de coco', 'Réserve · C2', '2 L', 'Cadencier Hyper U', 'carton 12 × 400 ml = 4,8 L', '—'],
    ['Persil', 'kg', 'persil plat', 'Chambre froide · F1', '', 'Mme Ledru', 'botte ≈ 0,1 kg', '—'],
    ['Feuilles de lasagne', 'kg', 'pâtes à lasagne', 'Réserve · A3', '1 kg', 'Promocash', 'boîte de 3 kg', 'Feuilles de lasagne sans gluten'],
    ['Ricotta', 'kg', '—', 'Chambre froide · F3', '0,5 kg', 'Cadencier Hyper U', 'pot de 1 kg', 'Tofu soyeux'],
    ['Lait', 'L', 'lait demi-écrémé', 'Réserve · B1', '6 L', 'Promocash', 'pack 6 × 1 L', 'Boisson soja nature'],
    ['Riz basmati', 'kg', 'riz', '', '2 kg', 'Promocash', 'sac de 5 kg', '—'],
    ['Oignons', 'kg', 'oignon jaune', 'Légumes · L1', '2 kg', 'Cadencier Hyper U', 'filet de 12 kg', '—'],
    ['Épinards', 'kg', "pousses d'épinard", 'Chambre froide · F2', '0,5 kg', 'Mme Ledru', 'au kg', '—'],
    ['Tofu soyeux', 'kg', '—', 'Chambre froide · F3', '', '', '', '—']
  ];
  const FUSIONS = [
    ['Pommes de terre', 'Pommes de terre · Pomme de terre · Pommes de terre à chair ferme (3 lignes, 11 recettes)'],
    ['Riz', 'Riz · Riz basmati · Riz long · Riz thaï (4 lignes) — garder basmati à part ?'],
    ['Persil', 'Persil · Persil plat (2 lignes, cadencier sur « Persil »)']
  ];
  const NON_ALIMENTS = [['Utiliser papier cuisson', 'Déplacer en phase'], ['Eau', 'Retirer'], ['Cuillère à soupe de moutarde', 'Renommer : Moutarde']];

  const cmp = (a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' });
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const ORANGE = 'color:var(--orange);font-weight:600';

  Popote.ecran('ingredients', {
    titre: 'Ingrédients',
    formes: [['droite', 'Nettoyage à droite'], ['dessous', 'Nettoyage en dessous']],
    etat: () => ({ col: 'nom', sens: 1, q: '', fusions: {}, nonAliments: {} }),
    rendu(e, P) {
      const q = norm(e.q || '');
      const lignes = INGREDIENTS.map(r => ({
        nom: r[0], unite: r[1], syn: r[2], zone: r[3], zoneK: r[3] || '￿', secu: r[4],
        fourn: r[5], fournK: r[5] || '￿', produit: r[6], rempl: r[7]
      })).filter(r => !q || norm(r.nom + ' ' + r.syn).includes(q))
        .sort((a, b) => e.sens * (cmp(a[e.col], b[e.col]) || cmp(a.nom, b.nom)));

      const fl = c => e.col === c ? (e.sens === 1 ? 'A → Z' : 'Z → A') : '↕';
      const ar = c => e.col === c ? (e.sens === 1 ? 'ascending' : 'descending') : 'none';
      const entete = (c, lib, w) => `<th scope="col" aria-sort="${ar(c)}" style="width:${w}"><button type="button" data-action="trier" data-col="${c}" style="background:none;border:0;padding:4px 0;cursor:pointer;display:inline-flex;gap:6px;align-items:center;text-align:left;font-weight:600;color:inherit">${lib} <span style="color:var(--encre)">${fl(c)}</span></button></th>`;

      const corps = lignes.length ? lignes.map(r => `<tr>
          <th scope="row" style="font-weight:600">${P.h(r.nom)}</th><td>${P.h(r.unite)}</td>
          <td class="muet">${P.h(r.syn)}</td>
          <td>${r.zone ? P.h(r.zone) : `<span style="${ORANGE}">sans zone</span>`}</td>
          <td class="nb">${r.secu ? P.h(r.secu) : `<span style="${ORANGE}">non renseignée</span>`}</td>
          <td>${r.fourn ? P.h(r.fourn) : `<span style="${ORANGE}">aucun fournisseur</span>`}<span style="display:block;color:var(--gris)">${P.h(r.produit)}</span></td>
          <td style="${r.rempl === '—' ? 'color:var(--gris)' : ''}">${P.h(r.rempl)}</td></tr>`).join('')
        : `<tr><td colspan="7" class="muet">Aucun ingrédient ne correspond à « ${P.h(e.q)} ».</td></tr>`;

      const fusions = FUSIONS.map((f, i) => {
        const etat = e.fusions[i];
        return `<div style="border:1px solid var(--trait);border-radius:6px;padding:10px 12px;display:flex;flex-direction:column;gap:6px;${etat ? 'background:var(--fond)' : ''}">
          <span style="font-weight:600">${P.h(f[0])}</span>
          <span style="font-size:13px;color:var(--gris)">${P.h(f[1])}</span>
          ${etat ? `<span class="chip ${etat === 'fusionne' ? 'ok' : ''}" style="align-self:flex-start">${etat === 'fusionne' ? 'Fusionnés' : 'Gardés séparés'}</span>
              <button type="button" class="btn" style="align-self:flex-start;padding:5px 10px;font-size:13px" data-action="annulerFusion" data-i="${i}">Annuler</button>`
            : `<div class="actions"><button type="button" class="btn btn-sombre" style="padding:7px 12px;font-size:13px" data-action="fusion" data-i="${i}" data-choix="fusionne">Fusionner</button>
              <button type="button" class="btn" style="padding:7px 12px;font-size:13px;font-weight:400" data-action="fusion" data-i="${i}" data-choix="separe">Garder séparés</button></div>`}
        </div>`;
      }).join('');

      const nonAliments = NON_ALIMENTS.map((n, i) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--trait)">
          <span style="${e.nonAliments[i] ? 'text-decoration:line-through;color:var(--gris)' : ''}">${P.h(n[0])}</span>
          ${e.nonAliments[i] ? '<span class="chip ok">Fait</span>' : `<button type="button" data-action="nonAliment" data-i="${i}" style="background:none;border:0;cursor:pointer;font-size:12px;color:var(--rouge);font-weight:600;text-decoration:underline">${P.h(n[1])}</button>`}
        </div>`).join('');

      const dessous = P.forme('ingredients') === 'dessous';
      return `
      <div class="tete" style="align-items:center">
        <div style="display:flex;flex-direction:column">
          <h1>Ingrédients</h1>
          <span style="font-size:13px;color:var(--gris)">Fiche commune : une modification ici s'applique à toutes les recettes qui utilisent l'ingrédient.</span>
        </div>
        <form class="actions" data-action="chercher" role="search">
          <label for="qi" style="position:absolute;left:-9999px">Chercher un ingrédient</label>
          <input id="qi" class="saisie" style="min-width:240px" placeholder="Chercher, synonyme compris…" value="${P.h(e.q)}" data-change="chercher">
          <button type="button" class="btn btn-accent" data-action="nouveau">Nouvel ingrédient</button>
        </form>
      </div>

      <div class="empile-tel" style="display:flex;flex-direction:${dessous ? 'column' : 'row'};gap:18px;align-items:flex-start">
        <div style="flex:${dessous ? '0 0 auto' : '3 1 0'};width:100%;min-width:0;background:#fff;border-radius:8px" class="defile">
          <table class="t" style="min-width:780px">
            <thead><tr>
              ${entete('nom', 'Ingrédient', '17%')}<th scope="col" style="width:7%">Unité</th><th scope="col" style="width:15%">Synonymes</th>
              ${entete('zoneK', 'Zone · emplacement', '14%')}<th scope="col" class="nb" style="width:11%">Sécurité</th>
              ${entete('fournK', 'Fournisseur · produit', '20%')}<th scope="col" style="width:16%">Remplacé en VSG par</th>
            </tr></thead>
            <tbody>${corps}</tbody>
          </table>
        </div>
        <aside style="flex:${dessous ? '0 0 auto' : '1 1 0'};width:100%;min-width:260px;background:#fff;border-radius:8px;padding:16px;display:flex;flex-direction:column;gap:12px;border-top:3px solid var(--accent)">
          <div style="display:flex;flex-direction:column;gap:2px">
            <h2>Nettoyage</h2>
            <span style="font-size:13px;color:var(--gris)">À faire avant d'attribuer les identifiants définitifs.</span>
          </div>
          <span style="font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--gris)">Fusions proposées</span>
          ${fusions}
          <span style="font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--gris);margin-top:4px">Ce ne sont pas des aliments</span>
          ${nonAliments}
        </aside>
      </div>`;
    },
    actions: {
      trier(e, d) { if (e.col === d.col) e.sens = -e.sens; else { e.col = d.col; e.sens = 1; } },
      chercher(e, d, el) { const c = el.tagName === 'FORM' ? el.querySelector('#qi') : el; e.q = c ? c.value.trim() : ''; },
      nouveau(e, d, el, ev, P) { P.message('Démo : un nouvel ingrédient demande son unité, sa zone et son fournisseur.'); return false; },
      fusion(e, d, el, ev, P) {
        e.fusions[d.i] = d.choix;
        P.message(d.choix === 'fusionne' ? 'Fusion faite : recettes, stocks et produits fournisseur suivent (démo).' : 'Ces ingrédients restent séparés.');
      },
      annulerFusion(e, d) { delete e.fusions[d.i]; },
      nonAliment(e, d, el, ev, P) { e.nonAliments[d.i] = true; P.message('Ligne traitée (démo).'); }
    }
  });
})();
