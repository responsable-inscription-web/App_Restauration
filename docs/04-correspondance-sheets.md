# Correspondance outil actuel → outil cible

| Outil actuel (Sheets) | Outil cible |
|---|---|
| Fichier « Semaine NN/AA » | Ligne `semaines` |
| Onglet Menu, lignes 9-11 / 17-19 | `services` + `service_recettes` |
| Ligne CHEF (IMPORTRANGE vers la ROTA, lien changé à la main chaque mois) | Lien collé une fois par mois dans `/rota` → `ChefsRota` → `services.chef` |
| Onglet Nombre de repas + bouton 2b | `repas_prevus` lu dans KBS2 |
| Onglets VeM → JeS | Fiches générées à la volée (écran + PDF) |
| Onglet Allergènes | Calculé depuis `recette_allergenes` |
| Onglet Besoins (col. J « Qté forcée ») | `CalculBesoins` + `quantites_forcees` |
| Liste de courses (cases fournisseur) | `ListeCourses` ; fournisseur porté par l'ingrédient |
| Fruits & Légumes Hyper U (col. K) | `commande_lignes` + table de correspondance catalogue |
| _Config / _Comptage | `semaines` (précédente) / `inventaires` |
| Bibliothèque : fiches recettes | `recettes`, `recette_ingredients`, `recette_phases` |
| Bibliothèque : _Référentiel ingrédients | `ingredients` |
| Bibliothèque : _Référentiel fournisseurs | `fournisseurs` |
| Bibliothèque : _Courses permanentes | `courses_permanentes` |
| Bibliothèque : _Repas KBS + PDF | Lecture directe KBS2 |
| Appli de comptage (webapp) | Écran `/comptage` mobile (hors ligne à prévoir) |
| Prix par IA (Mistral) | Conservé en option (`outils/`) — à arbitrer |
