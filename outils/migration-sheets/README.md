# Reprise des données depuis Google Sheets

Objectif : alimenter la base à partir de la « Bibliothèque de recettes » sans ressaisie.

1. `export.gs` (à écrire) : script Apps Script à coller dans la bibliothèque ; produit des CSV
   `recettes.csv`, `recette_ingredients.csv`, `recette_phases.csv`, `recette_allergenes.csv`,
   `ingredients.csv`, `fournisseurs.csv`, `courses_permanentes.csv`.
2. `php spark import:sheets chemin/vers/csv` (commande à écrire).
3. Toutes les recettes importées sont en **brouillon** (ADR-003).
