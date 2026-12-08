# ADR-007 — Jamais de zéro silencieux

**Statut : accepté comme principe d'architecture (proposé le 07/11/2026)**

## Contexte
Trois fois le même défaut en trois semaines, aucun n'a crié :
- articles permanents tombés à zéro (une colonne jamais écrite était lue) → l'article disparaît de
  la liste de courses sans message ;
- totaux du PDF KBS mal lus → import refusé sur une mauvaise référence ;
- ligne « Actifs » du planning : `COUNTIF` rendait 0 au lieu du compte en locale française.
Autre cas du même ordre : l'e-mail d'alerte du matin ne partait plus depuis le 9 octobre 2026, le
script croyait l'avoir envoyé.

## Décision
**Tout calcul qui manque d'une donnée rend « inconnu » et l'affiche, jamais une valeur plausible.
Un zéro est toujours un vrai zéro.**

Dans la base :
- aucune colonne de quantité, de prix, de stock ou de nombre de repas n'a `0` par défaut ;
  l'inconnu est `NULL` (stock de sécurité non renseigné, prix inconnu, portion manquante, repas non
  lus, facteur de conditionnement absent, date de livraison non saisie) ;
- `inventaire_lignes.quantite = 0` veut dire « épuisé » ; l'absence de ligne veut dire « non compté ».

Dans le code :
- les services de calcul reçoivent et rendent des valeurs nullables ; une somme qui contient un
  inconnu est inconnue (ou rendue avec la liste de ce qui manque) ;
- chaque inconnu remonte à l'écran : ligne signalée, compteur dans le tableau de bord de la semaine ;
- un test unitaire par règle vérifie le cas « donnée absente ».

Exceptions assumées (vrais défauts, pas des inconnus) : `ingredient_substitutions.ratio = 1`,
`recette_ingredients.base = 'tous'`, statut `brouillon`.

## Conséquences
- Des écrans plus « bavards » au début (prix et sécurités manquants : 0 prix et 0 zone au 07/12).
- Les alertes système ne passent pas par le canal susceptible d'être en panne (écran de santé —
  à préciser dans les règles de gestion).
