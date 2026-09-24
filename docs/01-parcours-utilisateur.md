# Parcours utilisateur

Le parcours reprend **les étapes et les numéros** de l'outil actuel.

## Cycle hebdomadaire (à valider avec le responsable restauration)

| Quand | Étapes | Écran |
|---|---|---|
| Jeudi J-8 | 1. Listes à jour · 1b. Menu aléatoire · 2b. Nombre de repas · 2. Valider le menu · 4. Liste brute | `semaines/{id}` |
| Jeudi J-1 | Inventaire · 3. Besoins · 4. Liste définitive · 5-6. Bon Hyper U · 7. Mme Ledru · autres fournisseurs | `semaines/{id}/besoins`, `…/courses`, `/comptage` |
| Vendredi J0 | Livraison · 8. Menu + allergènes · 8b. Fiches | `semaines/{id}/impressions` |

Chaque mois, à la création de la nouvelle ROTA : **coller son lien dans l'écran « ROTA »**
(`/rota`). Les chefs de cuisine des semaines de ce mois sont alors repris automatiquement.

## Écran « Semaine » (tableau de bord)

```
Semaine du ven. 09/10 au jeu. 15/10          État : menu validé
─────────────────────────────────────────────────────────────────
 1  Listes de recettes      à jour (48 validées, 3 en brouillon)
 1b Menu aléatoire          —
 2b Nombre de repas         KBS2 lu le 08/10 à 14:02 · 7/7 jours
 2  Valider le menu         fait le 08/10 · dossier de secours ✔
    Chefs (ROTA)            13/14 services · lundi soir sans chef
 3  Besoins                 inventaire du 14/10 à 20:30
 4  Liste de courses        2 lignes à classer
 5-6 Bon Hyper U            envoyé le 14/10
 7  Mme Ledru               à préparer
 8  Impressions             menu + allergènes · fiches
─────────────────────────────────────────────────────────────────
```

## Écran « Menu »
Grille 7 jours × 2 services (midi, soir), deux cases par service (entrée ou repas complet /
plat), ligne chef, bandeau thème. Seules les recettes **validées** sont proposées.

## Nouvelle semaine
Plus de duplication de fichier : « Créer la semaine suivante » crée une ligne `semaines`
(date + 7 jours, profil standard) et reprend la semaine précédente comme référence.
