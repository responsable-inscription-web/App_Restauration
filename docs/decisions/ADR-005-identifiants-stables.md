# ADR-005 — Identifiants stables, noms = libellés

**Statut : accepté (cahier des charges du 07/11/2026, Notion « Identifiants stables, menus types et comptage par scan »)**

## Contexte
L'outil actuel identifie tout par son nom. Toutes les pannes silencieuses d'août à novembre 2026
viennent de là : « Persil » au cadencier et « Persil plat » dans les fiches, trois pommes de terre
dont une seule appariée, une variante de frappe qui crée un ingrédient à la reconstruction du
référentiel, un renommage de fournisseur (« Hyper U » → « Cadencier - Hyper U ») qui a demandé une
fonction de maintenance et une migration. `cleIngredient()` n'existe que pour compenser l'absence
de clé.

## Décision
- Ingrédient, recette, fournisseur, produit fournisseur, commande, menu type, zone, emplacement :
  **identifiant numérique** (`id`, auto-incrément), jamais réutilisé.
- Le nom devient un **libellé** : modifiable à tout moment, sans effet sur les liens.
- Les variantes d'écriture d'un ingrédient sont des **synonymes** (`ingredient_synonymes`), pas des
  ingrédients. `cleIngredient()` et `ALIAS` ne servent plus qu'au script de migration.
- Le référentiel ne se reconstruit plus en lisant les fiches : un ingrédient se crée une fois.
- Une recette supprimée l'est logiquement (`supprimee_le`), pour que menus types et historique
  puissent la nommer.
- Une modification d'ingrédient vaut donc pour **toutes les recettes** à la fois.
- Les substitutions SG / vegan (`ingredient_substitutions`) sont un **lien entre ingrédients**
  qui sert au calcul des quantités VSG et à proposer le remplaçant à la saisie ; elles ne
  produisent aucun texte de dérivation (décision du 08/12/2026).
- Plus de champ `origine` sur la recette (pays supprimés, 08/12/2026).

## Ordre impératif
**Nettoyer et fusionner d'abord, attribuer les identifiants ensuite.** Donner une clé à une liste
sale (doublons, lignes qui ne sont pas des aliments comme « Utiliser papier cuisson » ou « Eau »)
en ferait une donnée officielle, pour toujours. Le plan appliqué à la bibliothèque le 08/12/2026
(175 noms, une unité chacun, 13 fusions) avance ce nettoyage ; le reste : **À VÉRIFIER** avant
l'import.

## Conséquences
- La classe entière des pannes « nom différent » disparaît.
- Le `gid` d'un onglet Sheets n'est pas un identifiant fiable (survie à la copie du classeur non
  vérifiée) : on le garde seulement en traçabilité (`recettes.ref_sheets`).
- Effet non demandé : avec des commandes identifiées et leurs lignes, coût matière et historique de
  consommation deviennent quasi gratuits (écartés en août 2026 — à réarbitrer le moment venu).
