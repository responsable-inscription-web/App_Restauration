/* Prototype cliquable — Restauration Segrais (données fictives, stockées dans ce navigateur). */
(function () {
  'use strict';
  const D = window.DEMO;
  const CLE = 'restauration-segrais-demo-v1';
  const JN = ['Vendredi', 'Samedi', 'Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi'];
  const JC = ['Ven.', 'Sam.', 'Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.'];
  const COMPTABLES = ['pièces', 'cubes', 'tiges', 'gousses'];
  const ING = Object.fromEntries(D.ingredients.map(i => [i.nom, i]));
  const FOURN = Object.fromEntries(D.fournisseurs.map(f => [f.nom, f]));
  const ZONES = [...new Set(D.ingredients.map(i => i.zone))];

  /* ---------- utilitaires ---------- */
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nb = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('fr-FR');
  const dateIso = (d0, i) => { const d = new Date(d0 + 'T12:00:00'); d.setDate(d.getDate() + i); return d.toISOString().slice(0, 10); };
  const jj = iso => iso.slice(8, 10) + '/' + iso.slice(5, 7);
  const JOURS = Array.from({ length: 7 }, (_, i) => dateIso(D.semaine.date_debut, i));
  const cleSvc = (j, m) => j + '|' + m;
  const svcRepas = m => (m === 'midi' ? 'dejeuner' : 'diner');
  const maintenant = () => new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

  /* ---------- état ---------- */
  function etatInitial() {
    const menu = {}, chefs = {};
    D.semaine.services.forEach(s => {
      const k = cleSvc(s.jour, s.moment), m = { entree: '', plat: '', complet: '', theme: s.theme || '' };
      s.recettes.forEach(r => { m[r.role] = r.recette; });
      menu[k] = m; chefs[k] = s.chef || '';
    });
    const couverts = {};
    D.repas_prevus.lignes.forEach(l => { couverts[l.jour + '|' + l.service] = { total: l.total, vsg: l.vsg || 0 }; });
    return {
      statuts: Object.fromEntries(D.recettes.map(r => [r.titre, r.statut])),
      menu, chefs, couverts,
      menuValideLe: 'le 01/10 à 10:12',
      inventaire: { compteLe: D.inventaire.compte_le.replace(' ', 'T').slice(0, 16), lignes: Object.fromEntries(D.inventaire.lignes.map(l => [l.ingredient, l.quantite])) },
      forcees: Object.fromEntries(D.quantites_forcees.map(q => [q.ingredient, q.quantite])),
      achete: {}, envois: {},
      rota: [{ annee: 2026, mois: 10, id: 'ID-FICTIF-ROTA-OCTOBRE', le: '01/10/2026' }]
    };
  }
  let S;
  function charger() { try { const t = localStorage.getItem(CLE); S = t ? JSON.parse(t) : etatInitial(); } catch (e) { S = etatInitial(); } }
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) { /* navigation privée : on continue en mémoire */ } }
  charger();

  /* ---------- règles de gestion ---------- */
  const REC = () => Object.fromEntries(D.recettes.map(r => [r.titre, Object.assign({}, r, { statut: S.statuts[r.titre] })]));
  const recettesDu = s => [s.complet, s.entree, s.plat].filter(Boolean);
  function allergenes(titres) { const R = REC(), a = []; titres.forEach(t => (R[t] ? R[t].allergenes : []).forEach(x => { if (!a.includes(x)) a.push(x); })); return a; }
  // R3 — salade : un service par jour, alternance midi/soir suivant la parité de la semaine
  function serviceSalade(i) {
    const d = new Date(D.semaine.date_debut + 'T00:00:00Z').getTime();
    const dec = Math.floor(d / 604800000) % 2;
    return (i + dec) % 2 === 0 ? 'midi' : 'soir';
  }
  const couvertsDe = (j, m) => (S.couverts[j + '|' + svcRepas(m)] || { total: 0, vsg: 0 });
  // R2 + R3 : besoins de la semaine préparée
  function besoinsSemaine() {
    const R = REC(), b = {}, conv = { g: 1000, cl: 100 };
    JOURS.forEach((j, i) => ['midi', 'soir'].forEach(m => {
      const n = couvertsDe(j, m).total, s = S.menu[cleSvc(j, m)];
      recettesDu(s).forEach(t => (R[t] ? R[t].ingredients : []).forEach(x => {
        b[x.ingredient] = (b[x.ingredient] || 0) + x.portion * n / (conv[x.unite_portion] || 1);
      }));
      if (serviceSalade(i) === m && recettesDu(s).length) b['Salade'] = (b['Salade'] || 0) + Math.ceil(n / 12);
    }));
    return b;
  }
  // R6 — besoin net, règle cible (inventaire après le dernier service de N-1 : consommation restante nulle)
  function besoinsNets() {
    const b = besoinsSemaine();
    return Object.keys(b).sort((x, y) => x.localeCompare(y, 'fr')).map(nom => {
      const ing = ING[nom] || { unite_totale: 'pièces', stock_securite: 0, prix_unitaire: 0, fournisseur: 'À classer' };
      const compte = Object.prototype.hasOwnProperty.call(S.inventaire.lignes, nom);
      const stock = compte ? S.inventaire.lignes[nom] : null;
      let cmd = compte ? Math.max(0, b[nom] + ing.stock_securite - stock) : b[nom];
      if (COMPTABLES.includes(ing.unite_totale)) cmd = Math.ceil(Math.round(cmd * 1e6) / 1e6);
      const force = Object.prototype.hasOwnProperty.call(S.forcees, nom);
      if (force) cmd = Number(S.forcees[nom]);
      return { nom, besoin: b[nom], unite: ing.unite_totale, secu: ing.stock_securite, stock, compte, force, cmd, four: ing.fournisseur, prix: ing.prix_unitaire };
    });
  }
  function totalSemaine(base) {
    const s = { petit_dejeuner: ['petit_dejeuner'], dejeuner: ['dejeuner'], diner: ['diner'], tous: ['petit_dejeuner', 'dejeuner', 'diner'] }[base];
    return JOURS.reduce((t, j) => t + s.reduce((u, x) => u + ((S.couverts[j + '|' + x] || {}).total || 0), 0), 0);
  }
  function listeCourses() {
    const lignes = besoinsNets().filter(r => r.cmd > 0).map(r => Object.assign({}, r, { perm: false }));
    D.courses_permanentes.forEach(p => {
      let q = p.qte_fixe;
      if (p.base_repas && p.qte_par_personne != null) {
        q = p.qte_par_personne * totalSemaine(p.base_repas);
        q = ['pièces'].includes(p.unite) ? Math.ceil(q) : Math.round(q * 10) / 10;
      }
      lignes.push({ nom: p.article, cmd: q, unite: p.unite, four: p.fournisseur, prix: 0, perm: true, detail: p.base_repas ? nb(p.qte_par_personne, 3) + ' par personne × ' + totalSemaine(p.base_repas) + ' repas' : 'quantité fixe' });
    });
    const g = {};
    lignes.forEach(l => { (g[l.four] = g[l.four] || []).push(l); });
    return g;
  }
  function servicesSansChef() { const out = []; JOURS.forEach((j, i) => ['midi', 'soir'].forEach(m => { if (!S.chefs[cleSvc(j, m)]) out.push(JN[i].toLowerCase() + ' ' + jj(j) + (m === 'midi' ? ', déjeuner' : ', dîner')); })); return out; }
  function servicesVides() { const out = []; JOURS.forEach((j, i) => ['midi', 'soir'].forEach(m => { if (!recettesDu(S.menu[cleSvc(j, m)]).length) out.push(JC[i] + ' ' + (m === 'midi' ? 'midi' : 'soir')); })); return out; }
  function recettesNonValidees() { const R = REC(), out = []; Object.values(S.menu).forEach(s => recettesDu(s).forEach(t => { if (R[t] && R[t].statut !== 'validee' && !out.includes(t)) out.push(t); })); return out; }
  function moisCouverts() { const a = new Date(JOURS[0]), b = new Date(JOURS[6]); const m = [[a.getFullYear(), a.getMonth() + 1]]; if (a.getMonth() !== b.getMonth()) m.push([b.getFullYear(), b.getMonth() + 1]); return m; }
  const NOMS_MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  /* ---------- rendu commun ---------- */
  const TITRE_SEM = 'Semaine du ven. ' + Number(JOURS[0].slice(8)) + ' au jeu. ' + Number(JOURS[6].slice(8)) + ' ' + NOMS_MOIS[Number(JOURS[6].slice(5, 7)) - 1] + ' ' + JOURS[6].slice(0, 4);
  const tete = (titre, actions = '') => `<div class="tete"><div><h1>${E(titre)}</h1><div class="sem">${E(TITRE_SEM)}</div></div><div class="actions">${actions}</div></div>`;

  /* ---------- écrans ---------- */
  const V = {};

  V.semaine = () => {
    const R = REC(), val = Object.values(R).filter(r => r.statut === 'validee').length, br = Object.values(R).length - val;
    const sansChef = servicesSansChef(), vides = servicesVides(), nv = recettesNonValidees();
    const nets = besoinsNets(), g = listeCourses();
    const nLignes = Object.values(g).reduce((t, l) => t + l.length, 0);
    const cout = nets.reduce((t, r) => t + r.cmd * (r.prix || 0), 0);
    const couvSem = totalSemaine('dejeuner') + totalSemaine('diner');
    const pic = Math.max(...JOURS.flatMap(j => ['dejeuner', 'diner'].map(s => S.couverts[j + '|' + s].total)));
    const zero = nets.filter(r => r.compte && r.stock === 0);
    const rotaManquante = moisCouverts().filter(([a, m]) => !S.rota.some(r => r.annee === a && r.mois === m));
    const et = [
      ['1', 'Listes de recettes', '#recettes', `${val} validées · ${br} en brouillon`, br ? 'action' : 'fait'],
      ['1b', 'Menu aléatoire', '#menu', 'Remplit les cases vides du menu', ''],
      ['2b', 'Nombre de repas (KBS2)', '#repas', 'Lu le 01/10 à 14:02 · 7/7 jours', 'fait'],
      ['2', 'Valider le menu', '#menu', S.menuValideLe ? 'Validé ' + S.menuValideLe + ' · dossier de secours prêt' : 'À valider', S.menuValideLe ? 'fait' : 'action'],
      ['·', 'Chefs (ROTA)', '#rota', sansChef.length ? `${14 - sansChef.length}/14 services · ${sansChef.length} sans chef` : '14/14 services', sansChef.length ? 'alerte' : 'fait'],
      ['3', 'Besoins', '#besoins', 'Inventaire du ' + new Date(S.inventaire.compteLe).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) + ' · ' + Object.keys(S.inventaire.lignes).length + ' comptés', 'fait'],
      ['4', 'Liste de courses', '#courses', `${nLignes} lignes · ${(g['À classer'] || []).length} à classer`, (g['À classer'] || []).length ? 'action' : 'fait'],
      ['5-6', 'Bon Hyper U', '#courses', S.envois.hyperu ? 'Envoyé ' + S.envois.hyperu : 'Prêt à envoyer', S.envois.hyperu ? 'fait' : 'action'],
      ['7', 'Maraîcher (SMS)', '#courses', S.envois.sms ? 'Préparé ' + S.envois.sms : 'À préparer', S.envois.sms ? 'fait' : 'action'],
      ['8', 'Impressions', '#fiches', 'Menu + allergènes · 14 fiches', '']
    ];
    const al = [];
    if (vides.length) al.push(['alerte', `${vides.length} service(s) sans recette : ${vides.join(', ')}.`, '#menu', 'Compléter le menu']);
    sansChef.forEach(s => al.push(['alerte', `Aucun chef dans la ROTA pour ${s}.`, '#rota', 'Voir la ROTA']));
    rotaManquante.forEach(([a, m]) => al.push(['alerte', `La ROTA de ${NOMS_MOIS[m - 1]} ${a} n'est pas enregistrée.`, '#rota', 'Coller le lien']));
    nv.forEach(t => al.push(['alerte', `« ${t} » est au menu mais n'est pas validée : ses allergènes ne sont pas vérifiés.`, '#recettes', 'Voir la recette']));
    zero.forEach(r => al.push(['action', `${r.nom} : stock compté à 0 — ${nb(r.cmd)} ${r.unite} à commander.`, '#besoins', 'Voir les besoins']));
    Object.values(R).filter(r => r.statut !== 'validee').forEach(r => { if (!nv.includes(r.titre)) al.push(['info', `${r.titre} est en brouillon : allergènes à valider avant de le proposer.`, '#recettes', 'Valider']); });
    if (!al.length) al.push(['ok', 'Rien à signaler pour cette semaine.']);
    return tete('Tableau de bord') + `<div class="grille-2"><div>
      <div class="chiffres"><div class="carte"><b>${couvSem}</b><span>couverts midi et soir</span></div><div class="carte"><b>${pic}</b><span>pic de la semaine</span></div>
      <div class="carte"><b>${Math.round(cout).toLocaleString('fr-FR')} €</b><span>commande estimée</span></div><div class="carte"><b>3</b><span>végétaliens sans gluten par service</span></div></div>
      <ul class="alertes">${al.map(a => `<li class="${a[0]}">${E(a[1])}${a[2] ? `<a href="${a[2]}">${E(a[3])}</a>` : ''}</li>`).join('')}</ul></div>
      <div><ol class="etapes">${et.map(e => `<li class="${e[4]}"><span class="num">${E(e[0])}</span><span class="lib"><a href="${e[2]}">${E(e[1])}</a></span><span class="etat">${E(e[3])}</span></li>`).join('')}</ol></div></div>`;
  };

  V.menu = () => {
    const R = REC();
    let h = tete('Menu de la semaine', `<button class="btn secondaire" data-action="aleatoire">1b · Menu aléatoire</button><button class="btn" data-action="valider">2 · Valider le menu</button><button class="btn secondaire" data-action="imprimer">8 · Imprimer menu + allergènes</button>`);
    h += `<p class="aide pas-imprimer">Cliquez sur une case pour choisir les recettes. Seules les recettes <b>validées</b> sont proposées. ${S.menuValideLe ? '<span class="tag ok">Menu validé ' + E(S.menuValideLe) + '</span>' : '<span class="tag urg">Menu modifié : à valider</span>'}</p>`;
    h += `<div class="defile"><table class="menu"><thead><tr><th></th>${JOURS.map((j, i) => `<th>${JC[i]} ${jj(j)}</th>`).join('')}</tr></thead><tbody>`;
    [['midi', 'Déjeuner'], ['soir', 'Dîner']].forEach(([m, lab]) => {
      h += `<tr><th class="moment">${lab}</th>`;
      JOURS.forEach((j, i) => {
        const s = S.menu[cleSvc(j, m)], c = couvertsDe(j, m), chef = S.chefs[cleSvc(j, m)], rs = recettesDu(s);
        h += `<td><button class="case" data-action="editer" data-svc="${cleSvc(j, m)}" aria-label="Modifier ${JN[i]} ${lab}">`;
        if (s.theme) h += `<div class="theme">Journée ${E(s.theme)}</div>`;
        h += `<div class="couv">${c.total} couverts · ${c.vsg} VSG</div>`;
        if (!rs.length) h += `<div class="vide">Choisir les recettes</div>`;
        if (s.complet) h += `<div class="plat c">${E(s.complet)}</div>`;
        if (s.entree) h += `<div class="plat e">${E(s.entree)}</div>`;
        if (s.plat) h += `<div class="plat p">${E(s.plat)}</div>`;
        rs.forEach(t => { if (R[t] && R[t].statut !== 'validee') h += `<div class="chef manque">« ${E(t)} » non validée</div>`; });
        h += `<div>${allergenes(rs).map(a => `<span class="chip">${E(a)}</span>`).join('')}</div>`;
        if (rs.length && serviceSalade(i) === m) h += `<div class="acc">+ salade (${Math.ceil(c.total / 12)})</div>`;
        if (rs.length && m === 'soir' && serviceSalade(i) !== 'soir') h += `<div class="acc">+ servir avec du pain</div>`;
        h += `<div class="chef ${chef ? '' : 'manque'}">${chef ? 'Chef : ' + E(chef) : 'Chef à trouver'}</div></button></td>`;
      });
      h += '</tr>';
    });
    return h + '</tbody></table></div>' + tableauAllergenes();
  };
  function tableauAllergenes() {
    const R = REC(), A = ['Gluten', 'Crustacés', 'Œufs', 'Poisson', 'Arachide', 'Soja', 'Lait', 'Fruits à coques', 'Céleri', 'Moutarde', 'Sésame', 'Sulfites', 'Lupin', 'Mollusques'];
    let h = `<h2>Allergènes de la semaine</h2><div class="defile"><table class="tableau"><thead><tr><th>Service</th><th>Recette</th>${A.map(a => `<th style="font-size:12px;writing-mode:vertical-rl;transform:rotate(180deg);padding:8px 4px">${a}</th>`).join('')}</tr></thead><tbody>`;
    JOURS.forEach((j, i) => ['midi', 'soir'].forEach(m => recettesDu(S.menu[cleSvc(j, m)]).forEach(t => {
      const al = R[t] ? R[t].allergenes : [];
      h += `<tr><td>${JC[i]} ${m === 'midi' ? 'midi' : 'soir'}</td><td>${E(t)}</td>${A.map(a => `<td style="text-align:center">${al.includes(a) ? '●' : ''}</td>`).join('')}</tr>`;
    })));
    return h + '</tbody></table></div>';
  }

  V.repas = () => {
    let h = tete('Nombre de repas (KBS2)') + `<p class="aide">Dans l'outil réel, ces chiffres sont lus directement dans KBS2. Ici, vous pouvez les modifier pour voir l'effet sur les fiches, les besoins et la liste de courses.</p>`;
    h += `<div class="defile"><table class="tableau"><thead><tr><th>Jour</th><th class="n">Petit-déjeuner</th><th class="n">Déjeuner</th><th class="n">dont VSG</th><th class="n">Dîner</th><th class="n">dont VSG</th></tr></thead><tbody>`;
    JOURS.forEach((j, i) => {
      const f = (s, champ) => `<input class="qte" type="number" min="0" step="1" value="${S.couverts[j + '|' + s][champ]}" data-couv="${j}|${s}|${champ}" aria-label="${JN[i]} ${s} ${champ}">`;
      h += `<tr><td>${JN[i]} ${jj(j)}</td><td class="n">${f('petit_dejeuner', 'total')}</td><td class="n">${f('dejeuner', 'total')}</td><td class="n">${f('dejeuner', 'vsg')}</td><td class="n">${f('diner', 'total')}</td><td class="n">${f('diner', 'vsg')}</td></tr>`;
    });
    return h + '</tbody></table></div>';
  };

  V.inventaire = (zone) => {
    const z = zone || ZONES[0], b = besoinsSemaine();
    const items = D.ingredients.filter(i => i.zone === z && (b[i.nom] || i.stock_securite > 0));
    const nbc = Object.keys(S.inventaire.lignes).length;
    let h = tete('Inventaire', `<button class="btn" data-action="enregistrer-inv">Enregistrer l'inventaire</button>`);
    h += `<p class="aide">À faire le jeudi J-1, après le dernier service. Un ingrédient non saisi reste « non compté » : on commande alors le besoin de la semaine, sans double achat. Un vrai zéro se tape 0.</p>`;
    h += `<div class="carte" style="max-width:420px;margin-bottom:14px"><label for="inv-date"><b>Date et heure de l'inventaire</b></label><br><input id="inv-date" type="datetime-local" value="${E(S.inventaire.compteLe)}" data-champ="inv-date" style="margin-top:6px;padding:6px 8px;border:1px solid #CFC7C8;border-radius:6px"></div>`;
    h += `<div class="zones" role="tablist">${ZONES.map(x => `<button role="tab" aria-selected="${x === z}" class="${x === z ? 'on' : ''}" data-action="zone" data-zone="${E(x)}">${E(x)}</button>`).join('')}</div>`;
    h += `<p class="aide">${nbc} ingrédient(s) comptés au total.</p>`;
    items.forEach(i => {
      const v = S.inventaire.lignes[i.nom];
      h += `<div class="inv-ligne ${v != null ? 'fait' : ''}"><div><b>${E(i.nom)}</b><small>besoin de la semaine : ${nb(b[i.nom] || 0)} ${E(i.unite_totale)} · sécurité ${nb(i.stock_securite)}</small></div>
        <input class="qte ${v != null ? 'saisi' : ''}" type="number" min="0" step="0.1" inputmode="decimal" placeholder="—" value="${v != null ? v : ''}" data-inv="${E(i.nom)}" aria-label="Stock de ${E(i.nom)}"><span>${E(i.unite_totale)}</span></div>`;
    });
    return h;
  };

  V.besoins = () => {
    const rows = besoinsNets();
    let h = tete('Besoins nets', `<a class="btn secondaire" href="#inventaire">Refaire l'inventaire</a><a class="btn" href="#courses">4 · Liste de courses</a>`);
    h += `<p class="aide">Règle : à commander = besoin de la semaine + stock de sécurité − stock compté après le dernier service de la semaine en cours. Les pièces sont arrondies au supérieur. Une quantité forcée remplace le calcul.</p>`;
    h += `<div class="defile"><table class="tableau"><thead><tr><th>Ingrédient</th><th class="n">Besoin</th><th class="n">Sécurité</th><th class="n">Stock compté</th><th class="n">À commander</th><th class="n">Qté forcée</th><th>Fournisseur</th></tr></thead><tbody>`;
    rows.forEach(r => {
      let tag = r.force ? '<span class="tag force">forcée</span>' : !r.compte ? '<span class="tag nc">non compté</span>' : r.stock === 0 ? '<span class="tag urg">stock à 0</span>' : '';
      h += `<tr><td>${E(r.nom)}</td><td class="n">${nb(r.besoin)} ${E(r.unite)}</td><td class="n">${nb(r.secu)}</td><td class="n">${r.compte ? nb(r.stock) : '—'}</td>
        <td class="n fort">${nb(r.cmd)} ${E(r.unite)} ${tag}</td><td class="n"><input class="qte ${r.force ? 'saisi' : ''}" type="number" min="0" step="0.1" value="${r.force ? r.cmd : ''}" placeholder="—" data-force="${E(r.nom)}" aria-label="Quantité forcée pour ${E(r.nom)}"></td><td>${E(r.four)}</td></tr>`;
    });
    return h + '</tbody></table></div>';
  };

  V.courses = () => {
    const g = listeCourses();
    let h = tete('Liste de courses', `<button class="btn secondaire" data-action="imprimer">Imprimer</button>`);
    h += `<p class="aide">Quantités = besoins nets. Cochez ce qui est déjà acheté ou en stock : la ligne sort du bon de commande et du SMS.</p>`;
    Object.keys(g).sort().forEach(f => {
      const four = FOURN[f] || {}, lignes = g[f].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
      const cout = lignes.reduce((t, l) => t + (S.achete[l.nom] ? 0 : l.cmd * (l.prix || 0)), 0);
      let bouton = '';
      if (four.mode_commande === 'email_pdf') bouton = `<button class="btn" data-action="bon" data-four="${E(f)}">5-6 · Envoyer le bon</button>`;
      else if (four.mode_commande === 'sms') bouton = `<button class="btn" data-action="sms" data-four="${E(f)}">7 · Préparer le SMS</button>`;
      else bouton = `<span class="aide">Commande passée à la main</span>`;
      h += `<section class="four"><div class="entete"><h3>${E(f)} (${lignes.length}) · ≈ ${Math.round(cout)} €</h3>${bouton}</div><div class="defile"><table class="tableau"><thead><tr><th style="width:60px">Acheté</th><th>Article</th><th class="n">Quantité</th><th>Détail</th><th class="n">Coût estimé</th></tr></thead><tbody>`;
      lignes.forEach(l => {
        const a = !!S.achete[l.nom];
        h += `<tr class="${a ? 'achete' : ''}"><td><input type="checkbox" ${a ? 'checked' : ''} data-achete="${E(l.nom)}" aria-label="${E(l.nom)} acheté"></td><td>${E(l.nom)}${l.perm ? ' <span class="tag nc">permanent</span>' : ''}</td><td class="n fort">${nb(l.cmd)} ${E(l.unite)}</td><td>${E(l.detail || '')}</td><td class="n">${l.prix ? nb(l.cmd * l.prix, 2) + ' €' : '—'}</td></tr>`;
      });
      h += '</tbody></table></div></section>';
    });
    return h;
  };

  V.recettes = () => {
    const R = REC();
    let h = tete('Bibliothèque de recettes') + `<p class="aide">Une recette importée arrive en <b>brouillon</b>. Le responsable recettes la valide après avoir vérifié ses 14 allergènes ; elle devient alors disponible dans le menu.</p>`;
    h += `<div class="defile"><table class="tableau"><thead><tr><th>Recette</th><th>Type</th><th>Régime</th><th>Origine</th><th>Allergènes</th><th>Statut</th></tr></thead><tbody>`;
    const T = { entree: 'Entrée', plat: 'Plat', repas_complet: 'Repas complet' };
    Object.values(R).sort((a, b) => a.titre.localeCompare(b.titre, 'fr')).forEach(r => {
      h += `<tr><td><button class="lien-ligne" data-action="recette" data-titre="${E(r.titre)}">${E(r.titre)}</button></td><td>${T[r.type]}</td><td>${r.regime === 'vegan' ? 'Vegan' : 'Végétarien'}</td><td>${E(r.origine)}</td><td>${E(r.allergenes.join(', ') || 'Aucun')}</td>
        <td>${r.statut === 'validee' ? '<span class="statut ok">Validée</span>' : '<span class="statut br">Brouillon — à valider</span>'}</td></tr>`;
    });
    return h + '</tbody></table></div>';
  };

  V.fiches = () => {
    const R = REC();
    let h = tete('Fiches de cuisine', `<button class="btn" data-action="imprimer">8b · Imprimer</button>`);
    h += `<p class="aide pas-imprimer">Une feuille par recette, quantités calculées pour le nombre de couverts du service. Choisissez un jour :</p><div class="zones pas-imprimer">${JOURS.map((j, i) => `<button class="${(S.jourFiche || 0) === i ? 'on' : ''}" data-action="jour-fiche" data-i="${i}">${JC[i]} ${jj(j)}</button>`).join('')}</div>`;
    const i = S.jourFiche || 0, j = JOURS[i];
    ['midi', 'soir'].forEach(m => {
      const s = S.menu[cleSvc(j, m)], c = couvertsDe(j, m), chef = S.chefs[cleSvc(j, m)];
      recettesDu(s).forEach((t, k) => {
        const r = R[t]; if (!r) return;
        const conv = { g: [1000, 'kg'], cl: [100, 'L'] };
        h += `<article class="feuille"><div class="ent"><span>${JN[i]} ${jj(j)} · ${m === 'midi' ? 'déjeuner' : 'dîner'}</span><span>${c.total} couverts · ${c.vsg} VSG</span><span>Chef : ${E(chef || 'à trouver')}</span></div>
          <h2>${E(t)}</h2><div class="allg">Allergènes : ${E(r.allergenes.join(', ') || 'aucun')}${r.statut !== 'validee' ? ' — <b style="color:#B3261E">recette non validée</b>' : ''}</div>
          <table class="tableau"><thead><tr><th class="n">Portion / pers.</th><th>Ingrédient</th><th class="n">Quantité pour ${c.total}</th><th>Précision</th></tr></thead><tbody>`;
        r.ingredients.forEach(x => {
          const cv = conv[x.unite_portion] || [1, (ING[x.ingredient] || {}).unite_totale || ''];
          const q = x.portion * c.total / cv[0];
          h += `<tr><td class="n">${nb(x.portion, 3)} ${E(x.unite_portion)}</td><td>${E(x.ingredient)}${x.section ? ' <span class="tag nc">' + E(x.section.replace(/\s*:\s*$/, '')) + '</span>' : ''}</td><td class="n fort">${nb(COMPTABLES.includes(cv[1]) ? Math.ceil(q) : q)} ${E(cv[1])}</td><td>${E(x.precision || '')}</td></tr>`;
        });
        if (k === recettesDu(s).length - 1 && serviceSalade(i) === m) h += `<tr><td class="n">1/12</td><td>Salade (accompagnement)</td><td class="n fort">${Math.ceil(c.total / 12)} pièces</td><td>1 pour 12, arrondi au supérieur</td></tr>`;
        h += `</tbody></table><h3 style="margin-top:14px">Phases de préparation</h3><ol>${r.phases.map(p => `<li>${E(p)}</li>`).join('')}</ol></article>`;
      });
    });
    return h;
  };

  V.rota = () => {
    let h = tete('ROTA — chefs de cuisine') + `<p class="aide">Chaque mois, à la création de la nouvelle ROTA, collez son lien ici : les chefs de cuisine (missions « Chef cuisine du déjeuner / du dîner ») des semaines de ce mois sont repris automatiquement. Une semaine à cheval sur deux mois a besoin des deux ROTA.</p>`;
    h += `<div class="grille-2"><div class="carte"><h3>Ajouter une ROTA</h3><label for="rota-lien"><b>Lien du classeur ROTA</b></label><input id="rota-lien" type="url" placeholder="https://docs.google.com/spreadsheets/d/…" style="width:100%;padding:8px 10px;border:1px solid #CFC7C8;border-radius:6px;margin:6px 0 10px">
      <div class="actions"><select id="rota-mois" aria-label="Mois" style="padding:8px;border:1px solid #CFC7C8;border-radius:6px">${NOMS_MOIS.map((n, i) => `<option value="${i + 1}" ${i === 10 ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <input id="rota-annee" type="number" value="2026" aria-label="Année" style="width:90px;padding:8px;border:1px solid #CFC7C8;border-radius:6px"><button class="btn" data-action="rota-ajouter">Enregistrer</button></div><div id="rota-msg"></div>
      <h3 style="margin-top:18px">ROTA enregistrées</h3><table class="tableau"><thead><tr><th>Mois</th><th>Identifiant</th><th>Ajoutée le</th></tr></thead><tbody>${S.rota.map(r => `<tr><td>${NOMS_MOIS[r.mois - 1]} ${r.annee}</td><td style="word-break:break-all">${E(r.id)}</td><td>${E(r.le)}</td></tr>`).join('')}</tbody></table></div>`;
    h += `<div class="carte"><h3>Chefs de la semaine</h3><p class="aide">Démonstration : dans l'outil réel, ces noms sont lus dans la ROTA. Ici vous pouvez les modifier.</p><table class="tableau"><thead><tr><th>Service</th><th>Chef</th></tr></thead><tbody>`;
    JOURS.forEach((j, i) => ['midi', 'soir'].forEach(m => {
      const k = cleSvc(j, m);
      h += `<tr><td>${JN[i]} ${jj(j)} · ${m === 'midi' ? 'déjeuner' : 'dîner'}</td><td><input type="text" value="${E(S.chefs[k])}" placeholder="à trouver" data-chef="${k}" style="width:100%;padding:5px 8px;border:1px solid ${S.chefs[k] ? '#CFC7C8' : '#B3261E'};border-radius:6px"></td></tr>`;
    }));
    return h + '</tbody></table></div></div>';
  };

  /* ---------- dialogues ---------- */
  const dlg = document.getElementById('dlg');
  function ouvrir(titre, corps, pied) { dlg.innerHTML = `<div class="dlg-tete">${titre}</div><div class="dlg-corps">${corps}</div><div class="dlg-pied">${pied}</div>`; dlg.showModal(); }
  function editerService(k) {
    const R = REC(), [j, m] = k.split('|'), i = JOURS.indexOf(j), s = S.menu[k];
    const val = Object.values(R).filter(r => r.statut === 'validee').sort((a, b) => a.titre.localeCompare(b.titre, 'fr'));
    const opt = (list, cur) => `<option value="">—</option>` + list.map(r => `<option ${r.titre === cur ? 'selected' : ''}>${E(r.titre)}</option>`).join('');
    const haut = val.filter(r => r.type !== 'plat'), bas = val.filter(r => r.type === 'plat');
    ouvrir(`${JN[i]} ${jj(j)} · ${m === 'midi' ? 'déjeuner' : 'dîner'}`,
      `<label for="d-haut">Entrée ou repas complet</label><select id="d-haut">${opt(haut, s.complet || s.entree)}</select>
       <label for="d-bas">Plat (laisser vide pour un repas complet)</label><select id="d-bas">${opt(bas, s.plat)}</select>
       <label for="d-theme">Journée thématique (facultatif)</label><input id="d-theme" type="text" value="${E(s.theme)}" placeholder="ex. Inde, Italie…">
       <div id="d-err"></div>`,
      `<button class="btn secondaire" data-action="fermer">Annuler</button><button class="btn secondaire" data-action="vider" data-svc="${k}">Vider</button><button class="btn" data-action="enregistrer-svc" data-svc="${k}">Enregistrer</button>`);
  }
  function detailRecette(t) {
    const r = REC()[t];
    const corps = `<p><b>${r.type === 'plat' ? 'Plat' : r.type === 'entree' ? 'Entrée' : 'Repas complet'}</b> · ${r.regime === 'vegan' ? 'Vegan' : 'Végétarien'} · ${E(r.origine)}</p>
      <p><b>Allergènes :</b> ${E(r.allergenes.join(', ') || 'aucun')}</p>
      <table class="tableau"><thead><tr><th class="n">Portion / pers.</th><th>Ingrédient</th></tr></thead><tbody>${r.ingredients.map(x => `<tr><td class="n">${nb(x.portion, 3)} ${E(x.unite_portion)}</td><td>${E(x.ingredient)}</td></tr>`).join('')}</tbody></table>
      ${r.statut !== 'validee' ? `<p style="margin-top:12px"><label><input type="checkbox" id="d-verif"> J'ai vérifié les 14 allergènes de cette recette.</label></p><div id="d-err"></div>` : ''}`;
    const pied = r.statut === 'validee'
      ? `<button class="btn secondaire" data-action="brouillon" data-titre="${E(t)}">Repasser en brouillon</button><button class="btn" data-action="fermer">Fermer</button>`
      : `<button class="btn secondaire" data-action="fermer">Fermer</button><button class="btn" data-action="valider-recette" data-titre="${E(t)}">Valider la recette</button>`;
    ouvrir(E(t), corps, pied);
  }

  /* ---------- actions ---------- */
  function menuModifie() { S.menuValideLe = ''; }
  function aleatoire() {
    const R = Object.values(REC()).filter(r => r.statut === 'validee');
    const utilises = new Set(Object.values(S.menu).flatMap(recettesDu));
    const tire = pool => { let l = pool.filter(r => !utilises.has(r.titre)); if (!l.length) l = pool; const c = l[Math.floor(Math.random() * l.length)]; utilises.add(c.titre); return c.titre; };
    let n = 0;
    Object.keys(S.menu).forEach(k => {
      const s = S.menu[k];
      if (recettesDu(s).length) return;
      const complets = R.filter(r => r.type === 'repas_complet');
      if (complets.length && Math.random() < 0.15) s.complet = tire(complets);
      else { s.entree = tire(R.filter(r => r.type === 'entree')); s.plat = tire(R.filter(r => r.type === 'plat')); }
      n++;
    });
    if (n) menuModifie();
    sauver(); rendre();
    ouvrir('Menu aléatoire', `<p>${n ? n + ' service(s) rempli(s). Les choix déjà faits ont été conservés.' : 'Rien à remplir : tous les services ont déjà leurs recettes. Videz une case pour la remettre en jeu.'}</p>`, `<button class="btn" data-action="fermer">OK</button>`);
  }
  function validerMenu() {
    const pb = [];
    const vides = servicesVides(); if (vides.length) pb.push('Services sans recette : ' + vides.join(', ') + '.');
    const nv = recettesNonValidees(); if (nv.length) pb.push('Recettes non validées au menu : ' + nv.join(', ') + '.');
    if (pb.length) { ouvrir('Validation impossible', pb.map(p => `<p class="erreur">${E(p)}</p>`).join(''), `<button class="btn" data-action="fermer">Compris</button>`); return; }
    S.menuValideLe = 'le ' + maintenant(); sauver(); rendre();
    const sc = servicesSansChef();
    ouvrir('Menu validé', `<p class="succes">Les 14 fiches, le tableau des allergènes et le dossier de secours sont prêts.</p>${sc.length ? `<p>À surveiller : ${sc.length} service(s) sans chef dans la ROTA.</p>` : ''}`, `<a class="btn secondaire" href="#fiches" data-action="fermer">Voir les fiches</a><button class="btn" data-action="fermer">OK</button>`);
  }
  function bon(f) {
    const l = (listeCourses()[f] || []).filter(x => !S.achete[x.nom]);
    const d = new Date(JOURS[0]).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    ouvrir('Bon de commande — ' + E(f), `<p>Livraison demandée : <b>${d}</b> (J0). Destinataire : ${E((FOURN[f] || {}).email_commande || '—')}</p>
      <table class="tableau"><thead><tr><th>Produit</th><th class="n">Quantité</th></tr></thead><tbody>${l.map(x => `<tr><td>${E(x.nom)}</td><td class="n">${nb(x.cmd)} ${E(x.unite)}</td></tr>`).join('')}</tbody></table>
      <p class="aide" style="margin-top:10px">Démonstration : aucun e-mail n'est réellement envoyé.</p>`,
      `<button class="btn secondaire" data-action="fermer">Annuler</button><button class="btn" data-action="envoyer" data-cle="hyperu">Envoyer (simulation)</button>`);
  }
  function sms(f) {
    const l = (listeCourses()[f] || []).filter(x => !S.achete[x.nom]);
    const txt = `Bonjour,\nVoici notre commande pour la semaine du ${jj(JOURS[0])} :\n` + l.map(x => `- ${x.nom} : ${nb(x.cmd)} ${x.unite}`).join('\n') + `\nMerci beaucoup !\nGyaltsèn — Centre de Méditation Kadampa`;
    ouvrir('Message pour ' + E(f), `<label for="d-sms">À copier dans un SMS ou WhatsApp</label><textarea id="d-sms">${E(txt)}</textarea>`,
      `<button class="btn secondaire" data-action="copier">Copier</button><button class="btn" data-action="envoyer" data-cle="sms">Marquer comme préparé</button>`);
  }

  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-action]'); if (!b) return;
    const a = b.dataset.action;
    if (a === 'fermer') { dlg.close(); return; }
    if (a === 'editer') editerService(b.dataset.svc);
    else if (a === 'enregistrer-svc') {
      const s = S.menu[b.dataset.svc], R = REC(), haut = dlg.querySelector('#d-haut').value, bas = dlg.querySelector('#d-bas').value;
      const estComplet = haut && R[haut].type === 'repas_complet';
      if (estComplet && bas) { dlg.querySelector('#d-err').innerHTML = '<p class="erreur">Un repas complet se sert seul : videz le plat, ou choisissez une entrée.</p>'; return; }
      s.complet = estComplet ? haut : ''; s.entree = estComplet ? '' : haut; s.plat = bas; s.theme = dlg.querySelector('#d-theme').value.trim();
      menuModifie(); sauver(); dlg.close(); rendre();
    } else if (a === 'vider') { Object.assign(S.menu[b.dataset.svc], { entree: '', plat: '', complet: '' }); menuModifie(); sauver(); dlg.close(); rendre(); }
    else if (a === 'aleatoire') aleatoire();
    else if (a === 'valider') validerMenu();
    else if (a === 'imprimer') window.print();
    else if (a === 'zone') { S.zone = b.dataset.zone; sauver(); rendre(); }
    else if (a === 'enregistrer-inv') { S.inventaire.compteLe = document.getElementById('inv-date').value || S.inventaire.compteLe; sauver(); ouvrir('Inventaire enregistré', `<p class="succes">${Object.keys(S.inventaire.lignes).length} ingrédient(s) comptés. Les besoins sont recalculés.</p>`, `<a class="btn" href="#besoins" data-action="fermer">Voir les besoins</a>`); }
    else if (a === 'recette') detailRecette(b.dataset.titre);
    else if (a === 'valider-recette') {
      if (!dlg.querySelector('#d-verif').checked) { dlg.querySelector('#d-err').innerHTML = '<p class="erreur">Cochez la case après avoir vérifié les 14 allergènes.</p>'; return; }
      S.statuts[b.dataset.titre] = 'validee'; sauver(); dlg.close(); rendre();
    } else if (a === 'brouillon') { S.statuts[b.dataset.titre] = 'brouillon'; menuModifie(); sauver(); dlg.close(); rendre(); }
    else if (a === 'bon') bon(b.dataset.four);
    else if (a === 'sms') sms(b.dataset.four);
    else if (a === 'copier') { const t = dlg.querySelector('#d-sms'); t.select(); try { navigator.clipboard.writeText(t.value); } catch (e) { document.execCommand('copy'); } b.textContent = 'Copié'; }
    else if (a === 'envoyer') { S.envois[b.dataset.cle] = 'le ' + maintenant(); sauver(); dlg.close(); rendre(); }
    else if (a === 'jour-fiche') { S.jourFiche = Number(b.dataset.i); sauver(); rendre(); }
    else if (a === 'rota-ajouter') {
      const lien = document.getElementById('rota-lien').value.trim(), m = lien.match(/\/spreadsheets\/d\/([A-Za-z0-9_-]{25,})/);
      const msg = document.getElementById('rota-msg');
      if (!m) { msg.innerHTML = '<p class="erreur">Ce lien n\'est pas celui d\'un classeur Google Sheets : copiez l\'adresse complète de la ROTA depuis la barre du navigateur.</p>'; return; }
      const mois = Number(document.getElementById('rota-mois').value), annee = Number(document.getElementById('rota-annee').value);
      S.rota = S.rota.filter(r => !(r.mois === mois && r.annee === annee)).concat([{ annee, mois, id: m[1], le: new Date().toLocaleDateString('fr-FR') }]).sort((x, y) => x.annee - y.annee || x.mois - y.mois);
      sauver(); rendre(); document.getElementById('rota-msg').innerHTML = `<p class="succes">ROTA de ${NOMS_MOIS[mois - 1]} ${annee} enregistrée.</p>`;
    } else if (a === 'reinit') {
      if (confirm('Remettre toutes les données de démonstration à zéro ?')) { S = etatInitial(); sauver(); location.hash = '#semaine'; rendre(); }
    }
  });

  document.addEventListener('change', ev => {
    const t = ev.target;
    if (t.dataset.inv) { const v = t.value.trim().replace(',', '.'); if (v === '') delete S.inventaire.lignes[t.dataset.inv]; else S.inventaire.lignes[t.dataset.inv] = Number(v); sauver(); t.classList.toggle('saisi', v !== ''); t.closest('.inv-ligne').classList.toggle('fait', v !== ''); }
    else if (t.dataset.force) { const v = t.value.trim().replace(',', '.'); if (v === '') delete S.forcees[t.dataset.force]; else S.forcees[t.dataset.force] = Number(v); sauver(); rendre(); }
    else if (t.dataset.achete) { if (t.checked) S.achete[t.dataset.achete] = true; else delete S.achete[t.dataset.achete]; sauver(); rendre(); }
    else if (t.dataset.couv) { const [j, s, c] = t.dataset.couv.split('|'); S.couverts[j + '|' + s][c] = Math.max(0, Number(t.value) || 0); sauver(); }
    else if (t.dataset.chef) { S.chefs[t.dataset.chef] = t.value.trim(); sauver(); }
    else if (t.dataset.champ === 'inv-date') { S.inventaire.compteLe = t.value; sauver(); }
  });

  /* ---------- routeur ---------- */
  function rendre() {
    const r = (location.hash || '#semaine').slice(1);
    const ecran = V[r] ? r : 'semaine';
    document.querySelectorAll('.barre nav a').forEach(a => { const on = a.getAttribute('href') === '#' + ecran; a.classList.toggle('actif', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const y = window.scrollY, act = document.activeElement;
    const garde = act && ['inv', 'force', 'couv', 'chef'].map(k => act.dataset && act.dataset[k] ? `[data-${k}="${CSS.escape(act.dataset[k])}"]` : '').find(Boolean);
    document.getElementById('app').innerHTML = ecran === 'inventaire' ? V.inventaire(S.zone) : V[ecran]();
    window.scrollTo(0, y);
    if (garde) { const el = document.querySelector(garde); if (el) el.focus(); }
  }
  window.addEventListener('hashchange', () => { if (dlg.open) dlg.close(); window.scrollTo(0, 0); rendre(); });
  rendre();
})();
