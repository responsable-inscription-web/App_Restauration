// =====================================================================================
// COPIE DE RÉFÉRENCE — NE PAS DÉPLOYER DEPUIS CE DÉPÔT
// Section « APPLI DE COMPTAGE DES STOCKS » du script « Bibliothèque de recettes.gs »
// (projet Apps Script de la Bibliothèque de recettes), version v3 du 23/10/2026.
// Source : doc du projet Claude « Restauration » claude/evolutions-2026-10-23.md, § 3.
// Dépendances hors de cet extrait : REF_SHEET (= '_Référentiel ingrédients'),
// PAGE_COMPTAGE (= le HTML de comptage-page.html, encodé en template literal).
// =====================================================================================

// ================== APPLI DE COMPTAGE DES STOCKS (page HTML mobile) ==================
// À déployer UNE FOIS : Apps Script → Déployer → Nouveau déploiement → Application web
// (Exécuter en tant que : moi · Accès : toute personne disposant du lien). Ensuite, chaque
// modification du code demande « Déployer → Gérer les déploiements → ✎ → Nouvelle version ».
// La page liste les ingrédients par ZONE (base = besoins de la semaine préparée + reste de la
// semaine en cours, + stocks de sécurité), sauvegarde chaque saisie sur l'appareil
// (localStorage → rien n'est perdu sans réseau), et « Synchroniser » écrit dans l'onglet
// _Comptage du FICHIER SEMAINE ACTIF : A ingrédient · B stock compté · C date · D commentaire.
// Depuis le 23/10/2026 la synchronisation FUSIONNE : seules les lignes saisies sont remplacées
// ou ajoutées, le reste du comptage est conservé (avant, chaque synchro effaçait tout — un
// inventaire entier a été perdu ainsi). Remise à zéro uniquement par « 9. Nouvelle semaine ».
// Saisie possible en « n boîtes de x g » (ou bouteilles de x cl) : le poids de boîte vient de la
// colonne J « Conditionnement » du référentiel et y est réécrit quand quelqu'un en saisit un.
const COND_COL = 10;   // colonne J du référentiel : Conditionnement (g ou cl par boîte / bouteille)

function lienComptage() {
  const url = ScriptApp.getService().getUrl();
  const html = url
    ? '<p style="font-family:Arial">📱 Ouvre ce lien sur la tablette / le téléphone (puis « Ajouter à l\'écran d\'accueil ») :</p>' +
      '<p><a href="' + url + '" target="_blank" style="font-size:14px;word-break:break-all">' + url + '</a></p>'
    : '<p style="font-family:Arial">⚠ L\'application n\'est pas encore déployée :<br>Apps Script → <b>Déployer → Nouveau déploiement → Application web</b><br>· Exécuter en tant que : <b>moi</b><br>· Accès : <b>toute personne disposant du lien</b><br>Puis relance ce menu pour récupérer le lien.</p>';
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(480).setHeight(220), 'Appli de comptage des stocks');
}

function doGet() {
  return HtmlService.createHtmlOutput(PAGE_COMPTAGE)
    .setTitle('Comptage des stocks')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1');
}

// Fichier semaine « actif » : enregistré par le script du fichier semaine
// (boutons « Valider le menu » et « Nouvelle semaine ») dans _Config semaine.
function lireSemaineActive() {
  const cfg = SpreadsheetApp.getActive().getSheetByName('_Config semaine');
  if (!cfg) return null;
  const url = String(cfg.getRange('B1').getValue()).trim();
  if (!url) return null;
  try { return { ss: SpreadsheetApp.openByUrl(url), nom: String(cfg.getRange('B2').getValue()).trim() }; }
  catch (e) { return null; }
}

// Nom affiché d'un fichier semaine : sans le suffixe de version (« Semaine 44/26 NV » → « Semaine 44/26 »)
function nomSemaineCourt_(act) {
  return String(act.nom || act.ss.getName()).replace(/\s+NV\s*$/i, '').trim();
}

// Données pour la page : référentiel (nom, unité, sécurité, zone, conditionnement)
// + besoin de la semaine (préparée + reste en cours) et comptage déjà enregistré (fichier semaine actif)
function stockGetData() {
  const sh = SpreadsheetApp.getActive().getSheetByName(REF_SHEET);
  const items = [];
  if (sh && sh.getLastRow() > 5) {
    const nbCol = Math.max(6, Math.min(COND_COL - 1, sh.getLastColumn() - 1)); // B..J si la colonne existe
    sh.getRange(6, 2, sh.getLastRow() - 5, nbCol).getValues().forEach(function (r) { // B nom · C nb · D unité · E sécu · F prix · G zone · H fourn. · I recettes · J condit.
      if (!r[0]) return;
      const cond = (nbCol >= COND_COL - 1 && typeof r[COND_COL - 2] === 'number' && r[COND_COL - 2] > 0) ? r[COND_COL - 2] : null;
      items.push({ nom: String(r[0]), unite: String(r[2]), secu: (typeof r[3] === 'number' ? r[3] : 0),
        zone: String(r[5] || '').trim() || 'Sans zone', cond: cond, compte: null, com: '', besoin: null });
    });
  }
  const act = lireSemaineActive();
  let semaine = '';
  if (act) {
    semaine = nomSemaineCourt_(act);
    // comptage déjà enregistré cette semaine (_Comptage du fichier semaine actif : A nom · B valeur · C date · D commentaire)
    const prev = {};
    const c = act.ss.getSheetByName('_Comptage');
    if (c && c.getLastRow() > 1) {
      const nbc = Math.min(4, Math.max(2, c.getLastColumn()));
      c.getRange(2, 1, c.getLastRow() - 1, nbc).getValues().forEach(function (r) {
        if (!r[0]) return;
        prev[String(r[0]).toLowerCase()] = { v: (typeof r[1] === 'number' ? r[1] : null), com: nbc >= 4 ? String(r[3] || '').trim() : '' };
      });
    }
    // besoins = semaine préparée (14 fiches) + reste de la semaine EN COURS, compté à partir du
    // jour/service choisi au bouton 3 du fichier semaine (_Config!B2, ex. « Lu|M » ; défaut lundi midi)
    // → c'est cette liste qui sert de BASE au comptage (on ne compte que le nécessaire)
    const besoins = {};
    const JRS = ['Ve', 'Sa', 'Di', 'Lu', 'Ma', 'Me', 'Je'];
    function rangSvc(p, s) { return JRS.indexOf(p) * 2 + (s === 'S' ? 1 : 0); }
    function ajouterBesoins(classeur, depuis) {   // depuis = 'Lu|M' → à partir de ce service inclus ; vide → tout
      const m = String(depuis || '').match(/^(Ve|Sa|Di|Lu|Ma|Me|Je)\|(M|S)$/);
      const seuil = m ? rangSvc(m[1], m[2]) : -1;
      JRS.forEach(function (p) {
        ['M', 'S'].forEach(function (s) {
          if (rangSvc(p, s) < seuil) return;      // service déjà consommé ou déjà préparé
          const f = classeur.getSheetByName(p + s);
          if (!f || f.getLastRow() < 10) return;
          const vals = f.getRange(10, 2, f.getLastRow() - 9, 4).getValues();
          for (let i = 0; i < vals.length; i++) {
            const b = String(vals[i][0]).trim(), cc = String(vals[i][1]).trim();
            const d = vals[i][2], e = String(vals[i][3]).trim();
            if (!cc || cc.toUpperCase().indexOf('PHASES') === 0) continue;
            if (/^\d+\.$/.test(b) || /[:：]\s*$/.test(cc)) continue;
            if (typeof d === 'number' && e) besoins[cc.toLowerCase()] = (besoins[cc.toLowerCase()] || 0) + d;
          }
        });
      });
    }
    ajouterBesoins(act.ss, '');
    try { // semaine en cours (lien mémorisé dans le fichier semaine) : reste à partir de _Config!B2 (bouton 3)
      const c2 = act.ss.getSheetByName('_Config');
      const lienPrec = c2 ? String(c2.getRange('B1').getValue()).trim() : '';
      const depuis = c2 ? String(c2.getRange('B2').getValue()).trim() : '';
      if (lienPrec) ajouterBesoins(SpreadsheetApp.openByUrl(lienPrec), depuis || 'Lu|M');
    } catch (e) { /* pas bloquant : besoins = semaine préparée seule */ }
    items.forEach(function (it) {
      const k = it.nom.toLowerCase();
      if (prev[k]) { it.compte = prev[k].v; it.com = prev[k].com; }
      if (besoins[k] !== undefined) it.besoin = Math.round(besoins[k] * 10) / 10;
    });
  }
  return { items: items, semaine: semaine };
}

// Écrit les comptages dans l'onglet _Comptage du FICHIER SEMAINE ACTIF, en FUSION :
//   scope          = noms des ingrédients envoyés (saisie ou commentaire)
//   valeurs        = {nom minuscules: nombre}  — valeur en unité du référentiel (boîtes déjà converties)
//   commentaires   = {nom minuscules: texte}   — note post-it affichée dans l'onglet Besoins
//   conditionnements = {nom minuscules: g ou cl par boîte} — réécrits dans le référentiel (col. J)
// Une ligne existante est remplacée (valeur, date, commentaire) ; une nouvelle est ajoutée ;
// les autres ne bougent pas. Verrou : deux appareils peuvent synchroniser en même temps.
function stockSync(scope, valeurs, commentaires, conditionnements) {
  valeurs = valeurs || {}; commentaires = commentaires || {}; conditionnements = conditionnements || {};
  const act = lireSemaineActive();
  if (!act) {
    return { ok: false, message: '⚠ Aucun fichier semaine actif. Dans le fichier semaine : lance « 2. Valider le menu » (ou « 9. Nouvelle semaine ») pour l\'enregistrer, puis réessaie — tes saisies sont conservées sur l\'appareil.' };
  }
  const verrou = LockService.getScriptLock();
  if (!verrou.tryLock(20000)) return { ok: false, message: '⏳ Un autre appareil synchronise en ce moment — réessaie dans quelques secondes (tes saisies sont conservées).' };
  try {
    let sh = act.ss.getSheetByName('_Comptage');
    if (!sh) { sh = act.ss.insertSheet('_Comptage'); sh.hideSheet(); }
    sh.getRange(1, 1, 1, 4).setValues([['Ingrédient', 'Stock compté', 'Date', 'Commentaire']]);
    // existant (toutes colonnes, pour ne rien perdre)
    const rows = [];
    const index = {};
    if (sh.getLastRow() > 1) {
      sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues().forEach(function (r) {
        if (!r[0]) return;
        index[String(r[0]).toLowerCase()] = rows.length;
        rows.push([r[0], r[1], r[2], r[3]]);
      });
    }
    const auj = new Date();
    let nbVal = 0, nbCom = 0;
    (scope || []).forEach(function (nom) {
      const k = String(nom).toLowerCase();
      const v = valeurs[k], c = commentaires[k];
      const aVal = (typeof v === 'number' && isFinite(v));
      const aCom = (typeof c === 'string' && c.trim());
      if (!aVal && !aCom) return;
      if (aVal) nbVal++;
      if (aCom) nbCom++;
      if (index[k] !== undefined) {
        const r = rows[index[k]];
        if (aVal) { r[1] = v; r[2] = auj; }
        if (aCom) r[3] = c.trim();   // sans nouveau commentaire, l'ancien post-it reste (visible dans l'appli : « Déjà noté »)
      } else {
        index[k] = rows.length;
        rows.push([nom, aVal ? v : '', auj, aCom ? c.trim() : '']);
      }
    });
    if (rows.length) {
      sh.getRange(2, 1, rows.length, 4).setValues(rows);
      sh.getRange(2, 3, rows.length, 1).setNumberFormat('dd/mm/yyyy hh:mm');
    }
    const totalComptes = rows.filter(function (r) { return typeof r[1] === 'number'; }).length;

    // conditionnements → référentiel (colonne J), par nom
    let nbCond = 0;
    const cles = Object.keys(conditionnements).filter(function (k) { return typeof conditionnements[k] === 'number' && conditionnements[k] > 0; });
    if (cles.length) {
      const ref = SpreadsheetApp.getActive().getSheetByName(REF_SHEET);
      if (ref && ref.getLastRow() > 5) {
        if (ref.getMaxColumns() < COND_COL) ref.insertColumnsAfter(ref.getMaxColumns(), COND_COL - ref.getMaxColumns());
        const n = ref.getLastRow() - 5;
        const noms = ref.getRange(6, 2, n, 1).getValues();
        const col = ref.getRange(6, COND_COL, n, 1).getValues();
        let modif = false;
        noms.forEach(function (r, i) {
          const k = String(r[0]).toLowerCase();
          if (cles.indexOf(k) >= 0 && col[i][0] !== conditionnements[k]) { col[i][0] = conditionnements[k]; modif = true; nbCond++; }
        });
        if (modif) ref.getRange(6, COND_COL, n, 1).setValues(col);
        const enTete = ref.getRange(5, COND_COL);
        if (!String(enTete.getValue()).trim()) enTete.setValue('Conditionnement (g ou cl)').setFontWeight('bold').setBackground('#d9d9d9').setWrap(true);
      }
    }

    // suivi de la semaine (fichier semaine, onglet _Config, bloc journal lignes 11-30) : étape « comptage »
    journalComptage_(act.ss, totalComptes);

    let m = '✔ ' + nbVal + ' comptage(s)' + (nbCom ? ' et ' + nbCom + ' commentaire(s)' : '') + ' enregistré(s) dans « ' + nomSemaineCourt_(act) + ' ».\n' +
      'Total compté cette semaine : ' + totalComptes + ' ingrédient(s) — le reste n\'a pas été touché.';
    if (nbCond) m += '\n' + nbCond + ' conditionnement(s) mémorisé(s) dans le référentiel.';
    return { ok: true, message: m };
  } finally {
    verrou.releaseLock();
  }
}

// Horodate l'étape « comptage » du bloc « SUIVI DE LA SEMAINE » du fichier semaine :
// ligne repérée par sa clé dans _Config!A11:A30 (le script du fichier semaine réaffiche le bloc
// à l'ouverture et à chaque bouton). Jamais bloquant.
function journalComptage_(ssSemaine, totalComptes) {
  try {
    let cfg = ssSemaine.getSheetByName('_Config');
    if (!cfg) return;
    const L0 = 11, N = 20;
    const vals = cfg.getRange(L0, 1, N, 1).getValues();
    let ligne = -1, vide = -1;
    for (let i = 0; i < N; i++) {
      const k = String(vals[i][0] || '').trim();
      if (k === 'comptage') { ligne = L0 + i; break; }
      if (!k && vide < 0) vide = L0 + i;
    }
    if (ligne < 0) ligne = vide;
    if (ligne < 0) return;
    const quand = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM 'à' HH:mm");
    cfg.getRange(ligne, 1, 1, 3).setValues([['comptage', quand, totalComptes + ' ingrédient(s) comptés']]);
  } catch (e) { /* le suivi ne doit jamais faire échouer la synchro */ }
}

// Page HTML (mobile/tablette) : voir comptage-page.html — dans Apps Script elle est collée
// dans const PAGE_COMPTAGE = `…` avec \ → \\, ` → \`, ${ → \${.
