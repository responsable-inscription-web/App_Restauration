# Modèle de données

> Mis à jour le 08/12/2026 : identifiants stables, produits fournisseur, zones et emplacements,
> substitutions SG / vegan, menus types, suivi de la semaine, règle « jamais de zéro silencieux ».
> Sources : cahier des charges Notion du 07/11/2026 (« Identifiants stables, menus types et
> comptage par scan »), évolutions des Sheets du 20/10 au 08/12/2026.

## Trois conventions qui s'appliquent partout

1. **Un identifiant numérique stable par ligne** (ADR-005). Le nom d'un ingrédient, d'une
   recette ou d'un fournisseur est un **libellé** : on le renomme sans rien casser. Les
   rapprochements par nom (`cleIngredient()`, table `ALIAS`) disparaissent ; les variantes
   d'écriture deviennent des **synonymes**.
2. **Jamais de zéro silencieux** (ADR-007). Une donnée inconnue est `NULL` et s'affiche
   « inconnu ». `0` veut dire zéro : 0 kg en stock (épuisé), 0 repas. Aucune colonne de
   quantité, de prix ou de stock n'a `0` comme valeur par défaut.
3. **Une unité canonique par ingrédient**. Stock, besoins et commandes s'expriment dans cette
   unité ; les conditionnements fournisseur portent un **facteur** de conversion (ADR-006).

## Schéma

```mermaid
erDiagram
  FOURNISSEURS ||--o{ INGREDIENTS : "par défaut"
  FOURNISSEURS ||--o{ PRODUITS_FOURNISSEUR : "vend"
  INGREDIENTS ||--o{ PRODUITS_FOURNISSEUR : "se commande en"
  INGREDIENTS ||--o{ INGREDIENT_SYNONYMES : "s'écrit aussi"
  INGREDIENTS ||--o{ INGREDIENT_SUBSTITUTIONS : "se remplace par"
  INGREDIENTS ||--o{ RECETTE_INGREDIENTS : ""
  INGREDIENTS ||--o{ COURSES_PERMANENTES : ""
  INGREDIENTS ||--o{ EMPLACEMENTS : "rangé à"
  ZONES ||--o{ EMPLACEMENTS : "contient"
  INVENTAIRES ||--o{ COMPTAGE_SYNCHROS : "journal"
  RECETTES ||--o{ RECETTE_INGREDIENTS : "compose"
  RECETTES ||--o{ RECETTE_PHASES : "se prépare"
  RECETTES }o--o{ ALLERGENES : "contient"
  SEMAINES ||--o{ SERVICES : "14 services"
  SERVICES ||--o{ SERVICE_RECETTES : "2 cases"
  RECETTES ||--o{ SERVICE_RECETTES : "servie"
  MENUS_TYPES ||--o{ MENUS_TYPES_LIGNES : "28 cases max"
  RECETTES ||--o{ MENUS_TYPES_LIGNES : "référencée"
  SEMAINES ||--|| INVENTAIRES : ""
  INVENTAIRES ||--o{ INVENTAIRE_LIGNES : ""
  EMPLACEMENTS ||--o{ INVENTAIRE_LIGNES : "scanné"
  SEMAINES ||--o{ QUANTITES_FORCEES : ""
  SEMAINES ||--o{ COMMANDES : ""
  SEMAINES ||--o{ SEMAINE_JOURNAL : "suivi"
  FOURNISSEURS ||--o{ COMMANDES : ""
  COMMANDES ||--o{ COMMANDE_LIGNES : ""
  PRODUITS_FOURNISSEUR ||--o{ COMMANDE_LIGNES : ""

  INGREDIENTS {
    int id PK
    string nom "libellé canonique, modifiable"
    enum unite "unité canonique unique"
    decimal stock_securite "NULL = non renseigné"
    decimal prix_unitaire "TTC, NULL = inconnu"
    decimal contenance "g ou cl par boîte (comptage)"
    int fournisseur_id FK "NULL = À classer"
    string prix_source "traçabilité du prix"
    bool actif
    datetime cree_le
    datetime modifie_le
  }
  INGREDIENT_SYNONYMES {
    int ingredient_id FK
    string synonyme UK "Persil plat → Persil"
  }
  INGREDIENT_SUBSTITUTIONS {
    int ingredient_id FK
    enum regime "sans_gluten, vegan"
    int substitut_id FK "NULL = retiré sans remplaçant"
    decimal ratio
    string note
  }
  FOURNISSEURS {
    int id PK
    string nom "libellé"
    enum mode_commande "liste_pdf, brouillon_email_pdf, sms, email_pdf, manuel"
    smallint ordre_commande
    tinyint delai_jours
    time heure_limite
    string email_commande
    string telephone
    bool actif
  }
  PRODUITS_FOURNISSEUR {
    int id PK
    int ingredient_id FK
    int fournisseur_id FK
    string designation "Carotte vrac kg"
    string reference "code cadencier"
    string ean "optionnel"
    string conditionnement "carton 6 x 1 L"
    decimal facteur "unités canoniques par conditionnement"
    decimal prix_ttc
    bool par_defaut
    date prix_releve_le
    bool actif
  }
  RECETTES {
    int id PK
    string titre "libellé"
    enum type "entree, plat, repas_complet (tirage 1b)"
    enum regime "vegan, vegetarien"
    enum statut "brouillon, validee"
    int valide_par FK
    datetime valide_le
    datetime supprimee_le "suppression logique"
    text recommandations
    string ref_sheets "gid + onglet (migration)"
    datetime cree_le
    datetime modifie_le
  }
  RECETTE_INGREDIENTS {
    int recette_id FK
    int ingredient_id FK
    decimal portion "par personne, NULL = manquante"
    enum unite_portion "g, cl, piece, cube, tige, gousse, botte"
    enum base "tous, vegetarien, vsg"
    string precision
    string section
    int ordre
  }
  ZONES {
    int id PK
    string nom
    smallint ordre "ordre de passage"
    enum temperature "ambiante, froid_positif, froid_negatif"
  }
  EMPLACEMENTS {
    int id PK
    int zone_id FK
    int ingredient_id FK
    smallint ordre "sur l'étagère"
    string code UK "contenu NFC et QR"
    string nfc_uid
    date pose_le
  }
  SEMAINES {
    int id PK
    date date_debut "toujours un vendredi"
    enum profil "standard, gros_evenement"
    enum etat "planifiee, validee, commandee, cloturee"
    tinyint besoins_depuis_jour "défaut lundi"
    enum besoins_depuis_moment "défaut midi"
    int menu_type_id "menu type chargé, pour mémoire"
  }
  SERVICES {
    int id PK
    int semaine_id FK
    date jour
    enum moment "midi, soir"
    string chef "lu dans la ROTA"
    datetime chef_lu_le
    datetime fiche_imprimee_le
    string theme "thème libre, plus de pays"
  }
  SERVICE_RECETTES {
    int service_id FK
    tinyint position "1 haute, 2 basse"
    int recette_id FK
  }
  MENUS_TYPES {
    int id PK
    string nom "Automne 1, Pic 100 couverts"
    string note
    int cree_par
    datetime cree_le
  }
  MENUS_TYPES_LIGNES {
    int menu_type_id FK
    tinyint jour_rang "0 vendredi ... 6 jeudi"
    enum moment
    tinyint position
    int recette_id FK "peut ne plus répondre"
    string recette_titre "secours et lecture"
  }
  INVENTAIRES {
    int id PK
    int semaine_id FK "un par semaine"
    datetime ouvert_le
  }
  INVENTAIRE_LIGNES {
    int inventaire_id FK
    int ingredient_id FK
    decimal quantite "NULL = pas de valeur, 0 = épuisé"
    enum saisie "unite, contenants"
    decimal nb_contenants
    decimal contenance
    int emplacement_id FK "si scan"
    enum puce "dlc_courte, abime, mal_range, entame"
    text commentaire "post-it"
    datetime compte_le
    string saisie_uid "idempotence de la synchro"
  }
  COMPTAGE_SYNCHROS {
    int id PK
    int inventaire_id FK
    datetime recu_le
    int nb_lignes
    int nb_refusees
    text detail "motifs des refus (JSON)"
  }
  COMMANDES {
    int id PK
    int semaine_id FK
    int fournisseur_id FK
    enum mode
    enum statut "preparee, envoyee, recue, annulee"
    date livraison_le "NULL = à saisir"
    datetime preparee_le
    datetime envoyee_le
  }
  COMMANDE_LIGNES {
    int commande_id FK
    int ingredient_id FK
    int produit_fournisseur_id FK
    decimal quantite_besoin "unité canonique"
    decimal nb_conditionnements
    decimal prix_unitaire "au moment de la commande"
    bool cochee "liste Drive"
  }
  SEMAINE_JOURNAL {
    int semaine_id FK
    string etape "menu, repas, comptage, besoins..."
    datetime fait_le
    string detail
    int par "NULL = appli de comptage"
  }
```

Tables non dessinées : `repas_prevus` (KBS2 par jour et service : total, végétarien, VSG,
source, lu_le — `NULL` = non lu), `courses_permanentes` (pointe sur un ingrédient ; quantité fixe
ou par personne d'un service), `allergenes` (les 14, seed), `recette_phases` (texte seul : plus de
phase « DÉRIVATION VSG », décision du 08/12/2026), `recette_allergenes`, `quantites_forcees`
(motif, auteur, date), `sources_rota`, `chefs_changements` (relecture automatique de la ROTA :
ancien, nouveau, détecté le, après impression, vu le), `utilisateurs`, `parametres` +
`parametres_historique`.

Paramètres utilisés (table `parametres`) : `rota.relecture_heures` (« 07:00,13:00 »),
`rota.derniere_relecture`, `repas.marge_mode` (aucune / pourcentage / tranche),
`repas.marge_pourcentage`, `repas.marge_taille`, `repas.marge_ajout`, `secours.dossier_drive`.

Décisions du 08/12/2026 : **plus de champ `recettes.origine`** (pays supprimés) ; achats
permanents **sans écran** (la table `courses_permanentes` reste pour l'import des Sheets).

Migrations : `2026-10-01-000001_Referentiels`, `2026-10-01-000002_Semaines`,
`2026-12-08-000003_IdentifiantsProduitsMenusTypes`. Rien n'étant en production, les deux
premières ont été réécrites plutôt que complétées par des `ALTER`.

## Points du modèle à connaître

### Ingrédients, synonymes, substitutions
- Le référentiel ne se **reconstruit plus** en lisant les fiches (`majReferentiel`) : un
  ingrédient se crée une fois, avec son unité et son fournisseur par défaut. Une variante de
  frappe ne crée plus d'ingrédient : elle est refusée ou ajoutée comme synonyme.
- `fournisseur_id` NULL = « À classer ». Le choix du fournisseur se fait **à la création** de
  l'ingrédient (au lieu de la case à cocher puis relance du bouton 4).
- Substitutions : `ingredient_substitutions` dit, pour chaque ingrédient, par quoi on le
  remplace pour les convives sans gluten / vegan. `substitut_id` NULL est une **décision**
  (« retiré sans remplaçant ») ; l'absence de ligne veut dire « pas encore décidé » et doit être
  signalée. Exclusions décidées le 08/12/2026 : sauce soja, béchamel, miel.
- Dans une recette, `recette_ingredients.base` dit sur quel nombre de convives se multiplie la
  portion : `tous`, `vegetarien` (l'ingrédient que les VSG ne mangent pas) ou `vsg` (son
  remplaçant). C'est la traduction des multiplicateurs `$F$3` / `$D$4` / `$D$3` posés dans les
  fiches le 08/12/2026.

### Produits fournisseur et commandes (ADR-006)
- Un ingrédient (« Carotte ») peut avoir plusieurs produits (« Carotte vrac kg · Cadencier -
  Hyper U · par 12 kg »). Le `facteur` convertit un conditionnement en unités canoniques :
  « 26,2 L de lait de coco » devient « 5 cartons (30 L) », l'écart part en stock.
- `facteur` NULL = pas d'arrondi possible : la ligne part en unité canonique et le signale.
- Une commande garde ses lignes et le prix connu ce jour-là : l'historique des prix et des
  quantités tombe sans travail supplémentaire (coût matière écarté en août 2026 — **à
  réarbitrer**, pas à construire).
- `fournisseurs.mode_commande` : `liste_pdf` (Drive - Hyper U), `brouillon_email_pdf`
  (Cadencier - Hyper U, relu avant envoi), `sms` (Mme Ledru, lien `sms:` + QR SMSTO, pas de SMS
  payant), `manuel` (Promocash, Manjushri). `email_pdf` (envoi direct) reste possible mais
  n'est utilisé par personne : choix volontaire du 20/10/2026.
- `ordre_commande`, `delai_jours`, `heure_limite` : ordre de passage du vendredi (drive, Mme
  Ledru, cadencier) et alerte si une commande n'est pas partie à temps. Heures réelles :
  **À COMPLÉTER** avec chaque fournisseur.

### Zones, emplacements, inventaire
- Tables partagées avec l'écran de comptage (`/comptage`) : `zones`, `emplacements`,
  `inventaires`, `inventaire_lignes`, `comptage_synchros` (détail : `07-appli-comptage.md`).
- L'étiquette (NFC + QR de secours, même `code`) est sur l'**étagère** : on scanne
  l'emplacement, on saisit la quantité. Un ingrédient peut avoir plusieurs emplacements.
- `inventaire_lignes` a pour clé (inventaire, ingrédient) : une synchronisation **remplace** la
  ligne du même ingrédient et ne touche jamais aux autres (incident du 23/10/2026). Remise à
  zéro uniquement en créant une nouvelle semaine.
- `quantite` NULL = commentaire seul ; `0` = « Épuisé ». Saisie « en contenants » conservée
  (`nb_contenants` × `contenance`), la contenance est réécrite dans `ingredients.contenance`.
- `saisie_uid` : identifiant généré par le téléphone pour chaque saisie ; un lot renvoyé après
  une coupure réseau ne compte pas deux fois. `comptage_synchros` garde chaque réception (lignes
  reçues, refusées et motifs) : c'est le journal affiché sur le téléphone et côté gestionnaire.
- Aucun prénom, aucun compte pour compter (décision du 23/10/2026).
- Prérequis : zones à remplir (vides sur les 188 lignes au 26/10). Le découpage se fait pendant
  ce chantier (décision du 07/11/2026).

### Semaine, menu, menus types
- `service_recettes.position` (1 = case haute, 2 = case basse) remplace le rôle entrée / plat :
  depuis le 07/12/2026 le menu propose une seule liste alphabétique. `recettes.type` reste lu par
  le tirage aléatoire (1b).
- `semaines.besoins_depuis_jour` / `_moment` : point de départ du reste de la semaine en cours
  (défaut lundi midi, ajustable). Remplace `_Config!B2` (« Lu|M »).
- `semaine_journal` : une ligne par étape (clé), horodatée. L'étape `comptage` (2c) est écrite
  par l'écran de comptage, sans auteur.
- Menus types (ADR-008) : entrée et plat de 14 services, identifiant **et** titre de chaque
  recette. Charger un menu type **écrase tout le menu** ; une nouvelle semaine **copie le menu
  précédent**. Rien n'arrive validé : la validation reste obligatoire.

## Ce qui reste ouvert

- **Nettoyage avant identifiants** : les identifiants ne s'attribuent qu'à un référentiel
  nettoyé et fusionné (mise en garde du 07/11/2026). Le plan du 08/12/2026 a déjà ramené
  175 noms à une unité chacun ; restent les lignes qui ne sont pas des aliments et les fusions
  d'éventuels doublons restants — **À VÉRIFIER** sur le référentiel actuel.
- **Survie des `gid`** à la copie de la bibliothèque vers le compte de l'organisation : sans
  importance pour la cible (les recettes reçoivent un nouvel `id`), `ref_sheets` ne sert qu'à la
  traçabilité de la migration.
- Unité `bottes` : gardée dans l'énumération, mais le plan du 08/12/2026 a converti les bottes
  en kg — **À VÉRIFIER** s'il en reste.
- Allergies individuelles nominatives, mode « gros événement » : hors modèle pour l'instant.

## Correspondance avec l'outil actuel
Voir `04-correspondance-sheets.md`.
