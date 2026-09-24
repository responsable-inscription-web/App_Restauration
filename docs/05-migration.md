# Migration des données

1. Export CSV depuis la bibliothèque : recettes (fiche par fiche), référentiel ingrédients,
   fournisseurs, courses permanentes — script Apps Script à écrire (`outils/migration-sheets/`).
2. Import dans la base ; **toutes les recettes arrivent en statut « brouillon »** : le
   responsable recettes les valide une par une (allergènes vérifiés).
3. Les semaines passées ne sont pas reprises (archives consultables dans Drive).
4. Période de double fonctionnement : une ou deux semaines en parallèle avec les classeurs.
