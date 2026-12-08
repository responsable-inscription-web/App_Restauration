# Journal des changements

## 2026-12-09 — Prototype Popote en ligne

- L'ancien prototype « Safran » est remplacé par le **prototype Popote** (style « Ardoise ») sur
  GitHub Pages : 15 écrans (semaine, menu, repas et chefs, inventaire, besoins, commandes,
  fournisseurs, appli de comptage, impressions, recettes, fiche recette, ingrédients, menus types,
  santé du système, maintenance), choix de la semaine travaillée, choix d'affichage par écran.
- Structure : `prototype/app.js` (navigation, état, événements), `prototype/popote.css`,
  `prototype/donnees.js` (données fictives), `prototype/ecrans/*.js` (un fichier par écran).

## 2026-12-08 (soir) — Décisions des maquettes Popote

- Nom de l'outil : **Popote**. Direction graphique retenue : « Ardoise » (menu latéral sombre).
- Plusieurs semaines préparées en parallèle : sélecteur « Semaine travaillée » et écran « Semaines » (docs/01).
- **Origine / pays supprimés** : colonne `recettes.origine`, seeds, filtres, tirage R4, export des Sheets.
- **Pas de texte de dérivation** SG / vegan : `recette_phases.derivation` supprimé ; R12 = bon calcul des
  quantités par base (tous / végétariens / VSG) ; ADR-005 précise le rôle des substitutions.
- **Menus types** : charger un menu type **écrase tout** ; une nouvelle semaine **copie le menu précédent**
  (R14, ADR-008). Service `MenusTypes` implémenté et testé ; route de modification d'un menu type.
- **Chefs relus 2 fois par jour** : commande `php spark rota:relire` (squelette), table `chefs_changements`,
  colonnes `services.chef_lu_le` et `services.fiche_imprimee_le`, `ChefsRota::changements()` et
  `prochaineRelecture()` testés (R10, ADR-004).
- **Marge de sécurité** sur le nombre de repas (aucune / pourcentage / par tranche) : service
  `MargeRepas` implémenté et testé ; le chiffre KBS reste affiché (R1/R2).
- Écrans **Fournisseurs** (depuis Commandes) et **Maintenance / Dev** : routes et contrôleurs squelettes.
- ADR-001 : accès Google Drive (dossier de secours), Sheets (ROTA) et Gmail (brouillons) depuis le serveur.
- Achats permanents sans écran ; petit-déjeuner, utilisateurs et droits reportés (docs/00, 01).
- Tests : 37 réussis (avec une imitation de PHPUnit, le vrai n'ayant pas pu être installé ici).

## 2026-12-08 — Remise à niveau sur l'outil en production

Le dépôt datait du 24/09/2026. Entre-temps, l'outil Sheets est passé en production (20/10),
a connu plusieurs pannes instructives, et un cahier des charges de l'outil cible a été arrêté
dans Notion (07/11). Cette mise à jour aligne la maquette sur cette réalité. Code
fonctionnel : `CalculBesoins` (le soir s'y ajoutent `MargeRepas`, `MenusTypes` et une partie de `ChefsRota`).

### Parcours et règles
- Étapes renumérotées comme dans les Sheets au 07/12 : **0** Nouvelle semaine, **2c** Inventaire
  synchronisé, **5** liste Drive Hyper U, **6** Mme Ledru (SMS + QR), **7 / 7b** cadencier et
  brouillon Gmail, **8** impression unique à cases à cocher (remplace 8 / 8b). Ordre réel des
  commandes : Drive → Mme Ledru → cadencier.
- Besoins : le reste de la semaine en cours se compte **à partir d'un jour / service choisi**
  (défaut lundi midi). `CalculBesoins` et ses tests (18) mis à jour.
- Nouvelles règles **R11 à R18** : jamais de zéro silencieux, versions sans gluten / vegan,
  arrondi aux conditionnements, menus types, comptage qui fusionne, suivi de la semaine, écran
  de santé, profil « gros événement » (à définir).

### Modèle de données
- **Identifiants stables** partout, synonymes d'ingrédients, **produits fournisseur** avec
  facteur de conditionnement (fin de la colonne K du cadencier), substitutions SG / vegan,
  menus types, paramètres historisés (ADR-005, 006, 008).
- Une **unité canonique** par ingrédient ; `NULL` = inconnu, jamais 0 par défaut (ADR-007).
- Fournisseurs : modes `liste_pdf`, `brouillon_email_pdf`, `sms`, `email_pdf`, `manuel`, ordre de
  passage, heure limite.
- Menu par **position** (case haute / basse) au lieu d'entrée / plat (07/12).
- Inventaire non destructif : une ligne par ingrédient remplacée à chaque synchro, rien d'autre
  effacé (incident du 23/10) ; `saisie_uid` pour l'idempotence ; journal `comptage_synchros`.
- Suivi de la semaine (`semaine_journal`).

### Appli de comptage (absente du dépôt jusqu'ici)
- `docs/07-appli-comptage.md` : existant v3 (23/10), pannes du 23/10 et du 07/11, cible hors
  ligne avec zones dans l'ordre des étagères.
- ADR-009 : étiquettes **NFC on-metal avec QR de secours**, posées sur l'étagère.
- Copie de référence du code actuel dans `outils/appli-comptage-actuelle/`.
- Contrôleur `Comptage` décrit et routes déclarées (`/comptage`, `/comptage/sync`,
  `/comptage/e/{code}`, `/comptage/etiquettes`…).

### Migration et exploitation
- `docs/05-migration.md` : prérequis (copie de la Bibliothèque vers le compte de l'organisation),
  nettoyage avant identifiants, import en brouillon, double fonctionnement.
- `outils/migration-sheets/README.md` : spécification d'`export.gs` colonne par colonne.
- ADR-001 : environnement de test dès le départ, sauvegardes hors Synology, alertes hors du canal
  surveillé. ADR-002 : lecture de KBS2 remontée en priorité (panne PDF du 04/11), questions pour
  l'administrateur.
- `docs/08-feuille-de-route.md` : lots 0 à 7 et décisions ouvertes.

### Divers
- Routes : menus types, impressions à la carte, dossier de secours, écran de santé ; contrôleurs
  squelettes `MenusTypes` et `Sante`.
- Données fictives et seed remis au nouveau schéma (fournisseurs Hyper U scindés, zones et
  emplacements, achats permanents rattachés à un ingrédient, une sécurité à NULL pour l'exemple).
- Modèles : `allowedFields` renseignés ; horodatage automatique désactivé là où la table n'a pas
  de colonnes de date.
