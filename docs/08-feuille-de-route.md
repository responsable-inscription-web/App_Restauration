# Feuille de route — de la maquette à l'outil en production

> Rédigée le 08/12/2026. Sources : pages Notion DSI du pôle restauration (page mère,
> checklist de migration de la bibliothèque, « Identifiants stables, menus types et
> comptage par scan »), journaux d'évolution du projet Claude « Restauration »
> (20/10 → 07-08/12/2026). Rien de ce qui suit n'est engagé : c'est un ordre de travail
> proposé, à valider avec Joseph et Gyaltsèn.

## 1. Où en est le dépôt

Le dépôt date du **24/09/2026** (un seul envoi). Il contient :

- la doc (vision, parcours, modèle de données, règles, correspondance, migration),
  4 ADR ;
- le schéma de la base (2 migrations) ;
- **3 règles codées et testées** : `CalculBesoins`, `ChefsRota`, `Accompagnements` ;
- le prototype cliquable « Safran » (`index.html` + `prototype/`, GitHub Pages) ;
- des coquilles vides : 10 contrôleurs et 7 services (`ListeCourses`, `BonCommande`,
  `Allergenes`, `DossierSecours`, `TirageMenu`, `QuantitesFiche`, `NombreRepas`) — 28
  « à écrire ».

**Absent du dépôt : l'appli de comptage des stocks.** Elle vit aujourd'hui dans la
bibliothèque (webapp Apps Script, `doGet` + page HTML mobile, synchro vers `_Comptage`
du fichier semaine). Le dépôt n'a qu'un contrôleur `Comptage` vide et un écran
« Inventaire » dans le prototype. Elle est à reprendre dans le lot 4.

**Mise à jour du 08/12/2026 (branche `maj-2026-12`, voir `CHANGELOG.md`)** : les points de la
section 2 sont désormais intégrés à la doc (00 → 08), au schéma (3 migrations) et aux ADR
005 → 009 ; l'appli de comptage est documentée (`07-appli-comptage.md`) avec une copie de
référence du code actuel (`outils/appli-comptage-actuelle/`) ; `CalculBesoins` gère le
« à partir de » et la règle « jamais de zéro silencieux ». Le lot 1 est donc **en cours** :
reste l'arbitrage des maquettes avec Gyaltsèn.

## 2. Ce qui a changé depuis septembre (intégré le 08/12/2026)

### Dans l'outil Sheets (en production depuis le 20/10/2026)

- Deux fournisseurs Hyper U distincts : « Drive - Hyper U » (liste PDF à cocher,
  commande en ligne) et « Cadencier - Hyper U » (bon PDF via **brouillon Gmail** relu,
  plus d'envoi direct) ; affectation manuelle des ingrédients.
- Besoins comptés **à partir du jour/service choisi** (défaut lundi midi), réglage
  partagé avec l'appli de comptage.
- Comptage **non destructif** (incident du 23/10 : 89 ingrédients restaurés) : seules
  les lignes du même produit sont remplacées, remise à zéro par « Nouvelle semaine ».
- Appli de comptage v3 (bascule boîtes/kg, verdict couvre/manque, post-it de
  commentaire, poids de boîte = colonne Conditionnement).
- Liste de courses interactive (cocher un fournisseur range la ligne), recherche.
- Suivi de la semaine (journal des étapes), SMS Mme Ledru avec QR code.
- Nouveau cadencier Hyper U (101 produits avec conditionnement).
- 07/12 : validation d'une seule fiche, impression à cases à cocher, menu sans tri
  entrée/plat.
- 08/12 : bibliothèque nettoyée (une unité par ingrédient, 13 fusions, dérivations VSG
  sur toutes les fiches avec multiplicateurs `$D$3` / `$D$4`).

### Cahier des charges du 07/11/2026 (Notion)

- **Identifiants stables** pour ingrédient, recette, fournisseur, **produit
  fournisseur** (la pièce qui manque le plus), commande, menu type.
- **Menus types** (entrée + plat, 14 services, id de recette + titre, jamais
  « déjà validé »).
- **Comptage par NFC**, QR imprimé en secours sur la même étiquette, étiquette sur
  l'étagère ; prérequis : zones, unité canonique, identifiants.
- Jamais de zéro silencieux · substitutions SG / vegan comme liens entre ingrédients ·
  une unité canonique par ingrédient · écran de santé · environnement de test ·
  connexion KBS2 remontée en priorité.
- Mise en garde : **nettoyer avant d'attribuer les identifiants**.

## 3. Lots, dans l'ordre

| Lot | Contenu | Sortie attendue | Dépend de |
|---|---|---|---|
| **0. Prérequis** | Copier la bibliothèque vers `responsable-restauration@` (checklist Notion, 6 phases) · vérifier si les `gid` survivent à la copie · obtenir les réponses Synology (PHP, MariaDB, sauvegardes, accès extérieur) et KBS2 (ADR-002, 8 questions) | bibliothèque dans le domaine, ADR-001 et ADR-002 tranchés | — |
| **1. Doc et maquettes** — *en cours* | Doc du dépôt alignée sur décembre 2026 (faite le 08/12) · maquettes des écrans à arbitrer avec Gyaltsèn (forme modifiable) | modèle de données, règles et parcours à jour ; maquettes validées | — (en parallèle du lot 0) |
| **2. Socle données + import** | Schéma avec identifiants, synonymes, produits fournisseur, unité canonique, substitutions · environnement de test · `export.gs` + `import:sheets` · recettes en brouillon · écran de santé minimal | base de test alimentée depuis la bibliothèque, rapport d'import sans écart | 0, nettoyage (`05-migration.md` §2) |
| **3. Semaine, menu, fiches** | Création de semaine · menu (validées seulement) · menus types · lecture KBS2 · chefs depuis la ROTA · fiches calculées (total / végétarien / VSG) · allergènes · validation des recettes | une semaine complète montée dans l'outil, comparée au classeur | 2, ADR-002 |
| **4. Comptage** | Reprise de l'appli de comptage (hors ligne, zones, boîtes/kg, commentaires, non destructif) · zones de la réserve · étiquettes NFC + QR | inventaire réel fait avec l'outil | 2, zones renseignées |
| **5. Besoins, courses, commandes** | Besoin net paramétré par l'inventaire · quantités forcées tracées · permanents · liste par fournisseur · bons (Drive Hyper U, cadencier, Mme Ledru SMS/QR, générique) · arrondi aux conditionnements | liste et bons identiques au classeur sur la même semaine | 3, 4 |
| **6. Impressions et secours** | Impression à la carte (menu + allergènes, fiches) · dossier de secours PDF généré à chaque validation · fiche « mise en place de la veille » (si retenue) | dossier de secours testé (outil coupé, on tient la semaine) | 3, 5 |
| **7. Double fonctionnement** | 1 à 2 semaines en parallèle, commandes passées depuis le classeur · comparaison fiches / allergènes / besoins / listes · bascule | bascule décidée par Gyaltsèn | 1 à 6 |

Règle de passage d'un lot à l'autre : chaque lot est montré sur l'environnement de test
à Gyaltsèn avant d'enchaîner, et ne casse rien du parcours numéroté actuel
(0 · 1 · 1b · 2 · 2b · 2c · 3 · 4 · 5 · 6 · 7 · 7b · 8 — voir `01-parcours-utilisateur.md`).

## 4. Décisions encore ouvertes

| Sujet | État | Qui tranche |
|---|---|---|
| Rotation des menus | écartée en août 2026 ; les menus types en sont une version allégée → **à redécider explicitement** | Gyaltsèn, Joseph |
| Coût matière, historique de consommation | écartés en août ; deviennent quasi gratuits avec des commandes à identifiants → à réarbitrer | Gyaltsèn |
| Journées thématiques (« Me=Italie ») dans les menus types | non décidé ; les outils Origines de la bibliothèque ont été retirés le 07/12 | Gyaltsèn |
| Mode « gros événement » (Célébration du Dharma, festival, nouvel an) | contenu à définir ; base concrète : capacités du matériel, lots de cuisson | Gyaltsèn |
| Nettoyage du référentiel : qui, et critère de fusion | non décidé (le plan du 08/12 en a fait l'essentiel côté unités et noms) | Joseph |
| Extraction des prix par IA (Mistral) | non utilisée pour le moment ; conservée dans la bibliothèque | Joseph |
| Allergies individuelles nominatives | hors périmètre, « à décider » | Gyaltsèn |
| Mode d'accès à KBS2 (API, vue SQL, export) | ADR-002 | administrateur KBS2 |
| Pile et hébergement | ADR-001 (hypothèse PHP/CodeIgniter/MariaDB sur Synology) | Joseph + administrateur Synology |
| Les 10 pistes d'amélioration de la page Notion (priorité suggérée 1, 4, 7) | à arbitrer | Gyaltsèn |

## 5. Ce qui reste dans les Sheets en attendant

L'outil Sheets reste **l'outil de production** jusqu'à la bascule. Les demandes du point
du 07/12/2026 avec Gyaltsèn s'y traitent, pas dans le dépôt :

- déjà livré le 07/12 : mise à jour des fiches depuis la bibliothèque (toutes ou une
  seule), fin du tri entrée/plat dans le Menu, impression à choix multiples ;
- reste à faire :
  - planning bénévoles avec 2 semaines passées visibles (fichiers
    `Fichier4_Satellites_Responsables.gs`, `Simulateur_Push_Equipe.gs`,
    `Satellite_Repartition.gs`) — reporté ;
  - skill Claude pour créer des Google Docs importables dans la bibliothèque (ébauche v0,
    bloquée par l'accès au dossier « 📝 Recettes à importer ») et doc
    `claude/referentiel-ingredients.md` ;
  - simplifier le `onOpen` de la bibliothèque ;
  - recréer DiM (Céleri rémoulade) de la semaine 50 ;
  - allergènes à vérifier sur étiquette (gluten : Riz cantonnais, Pains pita ; soja :
    Houmous, Fondue aux poireaux, Lasagnes épinards) ;
  - 8 fiches sans version VSG fiable, 5 fiches sans phases.

Règle de cohabitation : toute évolution faite dans les Sheets d'ici la bascule est
**reportée dans la doc du dépôt** (`docs/01` à `docs/04`), sinon l'outil cible
reproduira l'état de septembre.

## Décisions prises sur les maquettes Popote (08/12/2026, soir)
Maquettes : canvas claude.ai « Restauration Segrais — maquettes de l'outil cible », page « Popote (Ardoise) ».

| Sujet | Décision | Répercuté le 08/12 (soir) |
|---|---|---|
| Nom, look | **Popote**, direction « Ardoise » (menu latéral sombre, accent orange du logo) | fait : README, docs 00/01, composer.json, vue `layout` |
| Semaines | Plusieurs semaines préparées en parallèle, sélecteur « Semaine travaillée » | fait : docs/01 |
| Origine / pays | **Supprimés partout** (menu, recettes, tirage). Les thèmes libres (« Réveillon ») restent | fait : migration, modèle, seeds, docs 02/03/04/05/06, spécification d'`export.gs` (`outils/migration-sheets/README.md`) |
| Dérivation SG / vegan | **Pas de texte de dérivation** sur la fiche : seulement le bon calcul des quantités par base (tous / végétariens / VSG) | fait : R12, ADR-005, `recette_phases.derivation` supprimé |
| Menus types | Chargés depuis l'écran Menu ; recettes modifiables dans l'écran Menus types | fait : tranché le 08/12 à 23:20 — menu type = écrase tout, nouvelle semaine = copie du menu précédent ; R14, ADR-008, service `MenusTypes` testé |
| Chefs (ROTA) | **Relecture automatique 2 fois par jour** (heures réglables) + « Mettre à jour maintenant » ; tout changement est signalé, avec alerte si la fiche est déjà imprimée | fait : R10, ADR-004, `rota:relire` (squelette), `chefs_changements`, tests |
| Nombre de repas | **Marge de sécurité** paramétrable : aucune, en pourcentage ou par tranche de couverts ; le chiffre KBS reste affiché tel quel | fait : R1/R2, service `MargeRepas` testé |
| Fournisseurs | Écran dédié, ouvert depuis Commandes (mode de commande, ordre, contact, heure limite, livraison, produits et conditionnements, import de cadencier, liste PDF) ; « Sans fournisseur » en case à part | fait : contrôleur et routes, docs/01 |
| Impressions | Bouton « Imprimer la journée » ; dossier de secours enregistré **sur le Google Drive** | fait : ADR-001 § 6 |
| Ingrédients | Une modification s'applique à toutes les recettes ; tri par colonne | fait : docs/01, ADR-005 |
| Maintenance / Dev | Écran réservé au développeur : production / test, déploiement, sauvegardes, outils de données, imports, journal technique | fait : ADR-001 § 7, contrôleur et routes |
| Achats permanents | **Pas d'écran** | fait : docs/00, 02 (table gardée pour l'import) |
| Petit-déjeuner | Calcul **reporté** | fait : docs/00, 01 |
| Utilisateurs et droits | **Reportés** | fait : docs/00, 01 |
| Nouvelle semaine | **Copie du menu précédent** par défaut (23:20) | fait : R14, ADR-008, docs/01 |
