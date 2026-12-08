# Correspondance outil actuel → outil cible

> Mis à jour le 08/12/2026, d'après les fichiers en production (fichier semaine : 7 fichiers
> .gs ; bibliothèque : « Bibliothèque de recettes.gs », « Réparation.gs », « MAJ.gs »,
> « Maintenance_2026-10.gs », « Import Doc.gs »).

## Fichier semaine (« Semaine NN/AA », suffixe « NV » ignoré)

| Outil actuel (Sheets) | Outil cible |
|---|---|
| Un fichier par semaine, dupliqué par « 0. Nouvelle semaine » | Une ligne `semaines` (date du vendredi) ; « Créer la semaine suivante » |
| Onglet Menu, case haute / case basse de chaque service | `services` + `service_recettes.position` (1 / 2) |
| Menu : une seule liste alphabétique depuis le 07/12 (plus de tri entrée / plat) | Liste unique de recettes **validées** ; `recettes.type` sert au tirage 1b |
| Ligne CHEF (IMPORTRANGE vers la ROTA, lien changé à la main chaque mois) | Lien collé une fois par mois dans `/rota` → `ChefsRota` → `services.chef` |
| Bloc « SUIVI DE LA SEMAINE » (Menu, col. L) + `_Config!A10:C30` (clé · horodatage · détail) | `semaine_journal` (même clés : menu, repas, comptage, besoins, liste, drive, ledru, cadencier, mail, menupdf, fiches) |
| `_Config!B1` (lien vers la semaine en cours) | `semaines` précédente, trouvée par la date |
| `_Config!B2` (« Lu\|M » : reste compté à partir de…) | `semaines.besoins_depuis_jour` / `besoins_depuis_moment` |
| Onglet Nombre de repas + bouton 2b, date G2, fraîcheur en O2 | `repas_prevus` (lu dans KBS2, `lu_le` affiché) |
| Onglets VeM → JeS (fiches), recréation d'une seule fiche (07/12) | Fiches générées à la volée (écran + PDF) depuis la recette : rien à recréer |
| Bloc allergènes H9:I23 des fiches, onglet Allergènes | Calculé depuis `recette_allergenes` (union entrée + plat) |
| Multiplicateurs `$F$3` (total), `$D$4` (végétariens), `$D$3` (VSG) dans les fiches | `recette_ingredients.base` (`tous`, `vegetarien`, `vsg`) × `repas_prevus` |
| Salade 1 pour 12 / « Servir avec du Pain » | Règle R3 (`Accompagnements`) ; la salade est un ingrédient |
| Onglet Besoins : C reste en cours · D semaine préparée · E sécurité · F compté · G projeté · H urgent · I calculé · J « Qté forcée » · K effectif · L onglets | `CalculBesoins` (R6) + `quantites_forcees` ; colonne L = recettes d'origine |
| Besoins : post-it jaune en colonne A (commentaire du comptage) | `inventaire_lignes.puce` + `commentaire`, affichés sur la ligne |
| Besoins : ingrédient non compté (gris italique, à commander = D) | `inventaire_lignes` absente → « non compté », à commander = besoin N |
| `_Comptage` (A ingrédient · B stock · C date · D commentaire), fusion depuis le 23/10 | `inventaires` + `inventaire_lignes` (clé ingrédient : remplacement, jamais d'effacement) |
| Liste de courses : cases fournisseur, rangement immédiat (onEdit), « À classer » | `ListeCourses` ; fournisseur porté par l'ingrédient (`NULL` = À classer) |
| Liste de courses : mémoire fournisseur écrite en colonne H du référentiel (bouton 4) | `ingredients.fournisseur_id`, modifié depuis l'écran Courses |
| Bouton 5 : liste PDF à cocher « Drive - Hyper U » | `commandes` mode `liste_pdf` + `commande_lignes.cochee` |
| Bouton 6 : SMS Mme Ledru (lien `sms:`, bouton « Copier », QR SMSTO) | `commandes` mode `sms` ; même lien et même QR |
| Onglet « Fruits & Légumes Hyper U » (cadencier, 101 produits) + colonne K « ingrédient canonique » | `produits_fournisseur` (désignation, référence, conditionnement, facteur) ; la colonne K disparaît |
| Bouton 7 : cadencier rempli ; 7b : brouillon Gmail + PDF | `commandes` mode `brouillon_email_pdf` ; envoi par l'utilisateur, `envoyee_le` déclaré |
| Bon Hyper U : quantités d'un même produit additionnées (07/12) | Une ligne par `produit_fournisseur_id` dans la commande |
| Boutons 8 / 8b → bouton « Imprimer » à cases (07/12) | Écran Impressions + dossier de secours automatique |
| Encadré « Reste(s) à passer » sous chaque recette imprimée | Rubrique de la fiche (recette), reprise à l'impression |

## Bibliothèque de recettes

| Outil actuel (Sheets) | Outil cible |
|---|---|
| Un onglet par fiche recette (titre B7, type I2, régime I3, origine I4 (**non reprise** : pays supprimés le 08/12/2026), allergènes I10:I23, ingrédients dès la ligne 10, phases) | `recettes`, `recette_ingredients`, `recette_phases`, `recette_allergenes` |
| `gid` de l'onglet comme identifiant implicite | `recettes.id` ; `ref_sheets` garde gid + nom d'onglet pour la migration |
| Phase « DÉRIVATION VSG » (08/12) | **Non reprise** (décision du 08/12/2026 : pas de texte de dérivation, seulement le calcul par base). La phase est ignorée à l'import et listée en anomalie |
| Onglet `_Modèle` + import depuis un Google Doc (« Import Doc.gs ») | Formulaire de saisie ; la recette naît en brouillon |
| Index (reconstruit avec liens) | Liste des recettes (écran, filtres statut / type / régime, tri par colonne) |
| `_Référentiel ingrédients` : B nom · C nb recettes · D unité · E sécurité · F prix · G zone · H fournisseur · I recettes · J conditionnement | `ingredients` (nom, unite, stock_securite, prix_unitaire, fournisseur_id, contenance) ; nb de recettes et « utilisé dans » calculés ; zone → `emplacements` |
| `majReferentiel` : référentiel reconstruit en lisant les fiches | Supprimé : un ingrédient se crée une fois, explicitement |
| `cleIngredient()` (minuscules, accents, pluriels, ligatures) + table `ALIAS` | `ingredient_synonymes` ; la normalisation ne sert plus qu'à la migration |
| « Renommer un ingrédient dans toutes les recettes » | Modifier le libellé (une seule ligne) ; fusion = rattacher les synonymes et les lignes à un id |
| « Changer l'unité partout » | Unité canonique fixée à la création ; changement = migration contrôlée (rare) |
| Substituts éparpillés (« Pâtes sans gluten », « Tortillas Sans Gluten »…) | `ingredient_substitutions` (lien ingrédient → substitut, par régime) |
| `_Référentiel fournisseurs` (« Drive - Hyper U », « Cadencier - Hyper U », Mme Ledru, Promocash, Manjushri ; lignes d'aide « # ») | `fournisseurs` (mode, ordre, délai, heure limite) |
| `_Courses permanentes` (libellé libre, quantité fixe ou par repas d'un service) | `courses_permanentes` → `ingredient_id` obligatoire |
| `_Repas KBS` + PDF du dossier « 📥 Repas KBS (PDF) » | Lecture directe KBS2 (`repas_prevus`, `source = kbs2`) |
| `_Config semaine` (B1 : fichier semaine actif, B2 : nom) | Disparaît : une seule base |
| Appli de comptage (webapp, zones par colonne G, localStorage, « Synchroniser ») | Écran `/comptage` mobile, hors ligne ; zones et ordre réels ; scan NFC / QR |
| Prix par IA (Mistral, `CLE_API_MISTRAL`), commentaire de traçabilité sur la cellule | Conservé en option (`outils/`) ; `prix_source` / `produits_fournisseur.prix_releve_le` |
| Outils « Origines » (classer, Index → fiches) | Retirés le 07-08/12 ; **plus de champ origine** dans Popote (08/12/2026) |
| Historique des versions Google (seule source de récupération, ex. 23/10) | Sauvegardes de la base + `parametres_historique` ; pas d'effacement en masse possible |

## Hors classeurs

| Outil actuel | Outil cible |
|---|---|
| ROTA mensuelle (un fichier par mois, rota@) | `sources_rota` (un lien par mois) ; lecture seule |
| Satellite « Pôle Restaurant — Bénévoles » | Hors périmètre (projet bénévolat) |
| Menus types | N'existent pas : nouveau (`menus_types`, ADR-008) |
| Étiquettes de rayonnage | N'existent pas : nouveau (`zones`, `emplacements`) |

## Ajouts du 08/12/2026 (maquettes Popote)

| Outil actuel (Sheets) | Popote |
|---|---|
| IMPORTRANGE de la ligne CHEF, recalculé par Google à son rythme | `php spark rota:relire`, 2 fois par jour + bouton « Mettre à jour maintenant » ; `chefs_changements` |
| Duplication du fichier semaine (« 0. Nouvelle semaine ») | Nouvelle semaine = copie du menu précédent (`MenusTypes::copierSemaine`) |
| — | Marge de sécurité sur le nombre de repas (`MargeRepas`) |
| `_Courses permanentes` | Table gardée pour l'import ; **pas d'écran** |
| Dossier de secours (impressions 8 / 8b) | Enregistré sur le Google Drive à chaque validation |
| Code collé dans le fichier en production | Écran Maintenance / Dev : production / test, sauvegardes, outils de données, journal |
