# Vision et périmètre — Popote

**Popote** est le nom de l'outil (décision du 08/12/2026) : il remplacera le Menu automatique v2
et la Bibliothèque de recettes du pôle restauration de Segrais.

> Mis à jour le 08/12/2026. Sources : documentation Notion DSI « Pôle Restauration — Outils de
> production des repas », cahier des charges « Identifiants stables, menus types et comptage par
> scan » (07/11/2026), journaux d'évolution de l'outil Sheets (20/10 → 08/12/2026).

## Le besoin
Produire chaque semaine (vendredi → jeudi) les repas d'un centre de retraite : 3 services par
jour, ≈ 50 couverts en moyenne, plus de 100 en pic, 100 % végétarien avec **une option sans
gluten et une option vegan à chaque service**. Équipe de cuisine bénévole à fort turn-over :
tout ce qu'elle reçoit est **imprimé** (fiches, menu, allergènes).

## Point de départ : l'outil actuel est en production
Le **Menu automatique v2** (Google Sheets + Apps Script, un fichier par semaine) et la
**Bibliothèque de recettes** tournent en production depuis octobre 2026. L'outil cible ne part
donc pas d'une page blanche : il reprend un parcours **que l'équipe pratique déjà** (étapes
numérotées 0 → 8, suivi de la semaine, appli de comptage), et doit le faire sans les pannes
silencieuses rencontrées entre août et décembre 2026.

## Utilisateurs
| Profil | Nombre | Accès |
|---|---|---|
| Gestionnaire (responsable restauration, assistant, développeur) | 2 à 3 | Tout |
| Responsable recettes (aujourd'hui : Joseph) | 1 | Recettes, validation des allergènes et des quantités VSG |
| Personne qui compte le stock | quelques-unes | Écran de comptage mobile, **sans compte nominatif ni prénom** |
| Cuisine | — | Aucun compte : documents imprimés |

Le responsable restauration (Gyaltsèn) **n'est pas encore autonome** sur l'outil actuel : le
parcours doit pouvoir être suivi sans connaître l'outil (mode guidé, voir `01-parcours-utilisateur.md`).

## Principes
1. **Un seul outil** : recettes, semaines, besoins et commandes au même endroit ; le code existe
   une fois, séparé des données (plus de fichier ni de script par semaine).
2. **Même parcours, même vocabulaire** que l'outil actuel : numéros d'étapes, fiches VeM → JeS,
   « Qté forcée », « À classer », « Reste(s) à passer »… L'équipe change d'outil sans changer d'habitudes.
3. **Jamais de zéro silencieux** : un calcul qui manque d'une donnée affiche « inconnu », jamais
   une valeur plausible. Un zéro est toujours un vrai zéro (voir R11).
4. **Trois versions, une seule production** : la version sans gluten (VSG) et la version vegan
   sortent de la même base que la version standard. Décision du 08/12/2026 : **pas de texte de
   dérivation**, seulement le bon calcul des quantités sur le nombre de VSG (voir R12).
5. **Seules les recettes validées** (allergènes vérifiés) entrent dans un menu ; rien n'arrive
   jamais « déjà validé », pas même par un menu type.
6. **Le nombre de repas est lu directement dans KBS2** (Synology), sans export PDF — priorité
   remontée après la panne de novembre 2026 (PDF sans couche texte, import bloqué tout le mois).
7. **Dossier de secours hors ligne** généré à chaque validation (sans outil, on tient ≈ 2 jours).
8. **Relecture humaine avant tout envoi** à un fournisseur (brouillon d'e-mail, SMS prérempli).
9. **Environnement de test dès le premier jour** : plus de correctif posé directement en production.

## Dans le périmètre
- Bibliothèque de recettes et référentiels (ingrédients, fournisseurs, produits fournisseur,
  achats permanents), statut brouillon / validée
- Semaine : menu, menus types, fiches de production, allergènes, quantités VSG
- Nombre de repas (lecture KBS2) et chefs de cuisine (lecture ROTA mensuelle)
- Inventaire (comptage mobile, hors ligne, par zone), besoin net, liste de courses, commandes
  fournisseurs (Drive Hyper U, Mme Ledru, cadencier Hyper U, autres)
- Suivi de la semaine, impressions, dossier de secours
- Écran de santé du système

## Hors périmètre (pour l'instant)
- Planning et répartition des bénévoles (projet bénévolat) et ROTA des résidents : l'outil
  **lit** seulement les chefs de cuisine dans la ROTA. La demande du 07/12/2026 « planning
  bénévoles avec 2 semaines passées visibles » relève du projet bénévolat, pas de cet outil.
- Restes, anti-gaspillage, plats témoins, traçabilité HACCP (écartés en août 2026). Exception
  en attente : une **ligne hygiène PMS** au bas de chaque fiche imprimée (plat témoin, T°,
  refroidissement, initiales), à concevoir quand le PMS aura été transmis par le responsable.
- Allergies individuelles nominatives (à décider).
- **Achats permanents** : pas d'écran (décision du 08/12/2026) ; la table `courses_permanentes`
  reste pour reprendre les données des Sheets à la migration.
- **Calcul du petit-déjeuner** : reporté (le total KBS est repris tel quel).
- **Utilisateurs et droits** : reportés ; d'ici là 2 à 3 gestionnaires et un responsable recettes.
- Coût matière et historique de consommation : écartés en août 2026 ; ils deviendront presque
  gratuits avec les commandes identifiées (voir `02-modele-donnees.md`). **À réarbitrer** au lancement.

## Ouvert — à définir avec le responsable restauration
- Profil **« gros événement »** (Célébration du Dharma, festival français, nouvel an…) : contenu
  à définir. Piste : capacités du matériel (« 12 kg de riz : 2 cuissons »), au-delà de 80 couverts.
- Rotation des menus : écartée en août 2026 ; les **menus types** en sont une version manuelle —
  **à redécider explicitement**.
- Journées thématiques : les **pays sont supprimés** (08/12/2026) ; il reste un thème libre par
  service (« Réveillon »), non stocké dans les menus types.
- Validation du cycle hebdomadaire réel (calcul des besoins le vendredi, voir `01`).
