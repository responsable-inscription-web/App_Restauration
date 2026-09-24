# Données fictives

Jeu de démonstration **entièrement inventé** (aucune donnée réelle de la ROTA, de KBS ou des
classeurs) : `app/Database/Seeds/fictives/*.json`, chargé par
`php spark db:seed DonneesFictives`.

## Contenu

| Fichier | Contenu |
|---|---|
| `fournisseurs.json` | 3 fournisseurs, un par mode de commande (PDF par e-mail, manuel, SMS) |
| `ingredients.json` | 37 ingrédients : unité, stock de sécurité, prix TTC, zone d'inventaire, fournisseur |
| `recettes.json` | 9 recettes pour 1 personne (entrées, plats, repas complet ; vegan et végétarien ; 6 origines), allergènes, phases — **8 validées, 1 en brouillon** (Taboulé : n'apparaît pas au menu) |
| `semaine.json` | Semaine du **vendredi 09/10/2026 au jeudi 15/10/2026**, 14 services, chefs fictifs, journée « Inde » le vendredi midi, **un chef manquant** (lundi soir) pour tester l'alerte |
| `repas_prevus.json` | Effectifs par jour : ≈ 40-45 couverts en semaine, **pic à 60-64 le week-end** (retraite), 3 VSG par service |
| `inventaire.json` | Inventaire du **jeudi 08/10 à 20h30** (J-1, après le dernier service de N-1) : 8 ingrédients comptés, dont les pois chiches à 0 |
| `quantites_forcees.json` | 1 quantité forcée (mozzarella) avec motif |
| `courses_permanentes.json` | Pain et lait végétal proportionnels au petit-déjeuner, café en quantité fixe, pommes sur tous les repas |
| `utilisateurs.json` | 1 gestionnaire, 1 responsable recettes |
| `sources_rota.json` | Un identifiant ROTA fictif |

## Résultat attendu du besoin net (R6)

Hypothèses : repas prévus = total KBS (la majoration réelle reste à documenter), inventaire
après le dernier service de N-1 (consommation restante nulle), salade automatique non
incluse. Sert de référence pour tester `CalculBesoins` sur le jeu complet.

| Ingrédient | Besoin semaine | Unité | Sécurité | Stock | À commander |
|---|---|---|---|---|---|
| Ail | 57.2 | gousses | 20 | non compté | 58 |
| Beurre | 0.9 | kg | 1 | non compté | 0.9 |
| Bouillon de légumes | 36.2 | cubes | 20 | non compté | 37 |
| Brocolis | 8.0 | kg | 0 | non compté | 8.0 |
| Carottes | 27.9 | kg | 4 | non compté | 27.9 |
| Citrons | 19.1 | pièces | 6 | non compté | 20 |
| Concombres | 19.1 | pièces | 0 | non compté | 20 |
| Courgettes | 11.8 | kg | 0 | non compté | 11.8 |
| Crème fraîche | 7.2 | L | 1 | non compté | 7.2 |
| Cumin | 0.2 | kg | 0.1 | non compté | 0.2 |
| Curry en poudre | 0.5 | kg | 0.2 | non compté | 0.5 |
| Farine de blé | 1.2 | kg | 3 | compté 6 | 0 |
| Haricots rouges cuits | 12.5 | kg | 3 | non compté | 12.5 |
| Huile d'olive | 1.8 | L | 2 | compté 2.5 | 1.3 |
| Lait | 14.7 | L | 4 | non compté | 14.7 |
| Lait de coco | 27.2 | L | 2 | compté 3 | 26.2 |
| Lentilles corail | 8.9 | kg | 3 | compté 4.5 | 7.4 |
| Maïs doux | 5.6 | kg | 1 | non compté | 5.6 |
| Mozzarella | 5.9 | kg | 0 | forcée | 6 |
| Oignons | 14.7 | kg | 3 | non compté | 14.7 |
| Oranges | 46.0 | pièces | 0 | non compté | 46 |
| Poireaux | 14.3 | kg | 0 | non compté | 14.3 |
| Pois chiches cuits | 11.5 | kg | 3 | compté 0 | 14.5 |
| Poivrons | 8.3 | kg | 0 | non compté | 8.3 |
| Potimarron | 27.2 | kg | 0 | non compté | 27.2 |
| Pâte brisée | 17.9 | pièces | 0 | non compté | 18 |
| Pâtes à lasagne | 8.8 | kg | 2 | non compté | 8.8 |
| Riz basmati | 25.6 | kg | 5 | compté 12 | 18.6 |
| Tahini | 1.9 | kg | 0.5 | non compté | 1.9 |
| Tamari | 1.0 | L | 0.5 | non compté | 1.0 |
| Tofu ferme | 8.0 | kg | 0 | non compté | 8.0 |
| Tomates concassées | 30.5 | kg | 4 | compté 9 | 25.5 |
| Œufs | 143.0 | pièces | 30 | compté 24 | 149 |

Unités comptables (pièces, cubes, tiges, gousses) : « à commander » arrondi à l'entier
supérieur (décision du 24/09/2026, maquette uniquement). Une quantité forcée n'est jamais arrondie.
