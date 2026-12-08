# Migration des données — des classeurs Google vers l'outil cible

> Mise à jour du 08/12/2026. Remplace la version du 24/09/2026 (4 lignes).
> Sources : pages Notion DSI « Pôle Restauration — Outils de production des repas »,
> « Migration de la Bibliothèque vers le compte de l'organisation — checklist » et
> « Identifiants stables, menus types et comptage par scan » ; journaux d'évolution
> du projet Claude « Restauration » (20/10, 21/10, 23/10, 26/10, 07/12/2026).
> Ce qui n'est pas prouvé par une de ces sources est marqué **À VÉRIFIER**.

## 0. Principe

On ne reprend **que les référentiels et les recettes**. Les semaines passées restent
dans Drive, consultables, et ne sont pas importées. Chaque recette entre dans l'outil
**en brouillon** (ADR-003) : rien n'est proposé au menu tant que le responsable recettes
ne l'a pas validée, allergènes compris.

Ordre impératif, sans raccourci :

```
Prérequis (§1) → nettoyage (§2) → export (§3) → import en brouillon (§4)
→ validation des recettes (§5) → double fonctionnement (§6) → bascule (§7)
```

## 1. Prérequis

### 1.1 Bibliothèque copiée vers le compte de l'organisation — **pas fait**

La bibliothèque appartient toujours à un **compte Gmail personnel** (celui de son créateur). Google refuse le transfert
de propriété d'un compte personnel vers `@kadampafrance.org` (message reçu le 07/11/2026).
La seule voie est la **copie faite depuis `responsable-restauration@kadampafrance.org`**,
selon la checklist Notion en 6 phases (filet de sécurité, copie, remise en place des
propriétés et du déploiement, bascule du `LIB_ID`, contrôles, neutralisation de l'ancienne).

Pourquoi c'est un prérequis de la migration, pas seulement un correctif :

- l'export (§3) doit partir de la bibliothèque **qui fait foi**. Exporter l'ancienne
  pendant que le fichier semaine écrit dans la nouvelle (ou l'inverse) donne deux
  vérités divergentes, en silence ;
- tant que le propriétaire n'est pas dans le domaine, chaque utilisateur voit l'écran
  « application non validée » au premier clic (journal du 07/12) ;
- l'historique des versions de l'ancienne bibliothèque est le seul filet en cas de
  perte de données : **ne pas la supprimer** avant la fin du double fonctionnement (§6).

### 1.2 Les `gid` d'onglets ne sont pas des identifiants fiables

Dans l'outil actuel, l'identifiant naturel d'une recette est le `gid` de son onglet
(l'Index s'en sert pour ses liens `#gid=`). **On ne sait pas si les `gid` survivent à
« Fichier → Créer une copie »** (À VÉRIFIER : comparer les `gid` de 3 fiches avant/après
la copie du §1.1).

Conséquence pour l'export : chaque recette est exportée avec **son titre (B7) ET son
`gid`**. Le titre sert de clé de secours ; le `gid` sert seulement à retrouver la fiche
dans la bibliothèque d'origine pendant le double fonctionnement. Les identifiants de
l'outil cible sont **attribués par la base à l'import**, jamais repris d'un `gid`.

### 1.3 Accès techniques

Hébergement (Synology, versions PHP / MariaDB) et mode d'accès à KBS2 : voir ADR-001 et
ADR-002. Sans réponse, on ne peut pas monter l'environnement de test, donc pas d'import.

## 2. Nettoyer et fusionner **avant** d'attribuer les identifiants

> « Ne pas attribuer d'identifiants à une liste sale » (Notion, 07/11/2026) : donner une
> clé à un doublon en fait une donnée officielle, pour toujours.

### 2.1 Ce qui est déjà fait (plan appliqué en production le 08/12/2026)

- Une seule unité par ingrédient : 175 noms → une unité chacun ; bottes, gousses et
  pièces converties ; portions aberrantes corrigées (Parmesan 1 100 g/pers., sauces ×10).
- 13 fusions de noms (175 → 169 canoniques d'après l'audit du 07/12) ;
  référentiel : 10 suppressions, 11 ajouts.
- Dérivations VSG posées sur toutes les fiches (multiplicateurs `$D$3` = VSG,
  `$D$4` = végétariens, `$F$3` = total) et phase « DÉRIVATION VSG ». Popote ne reprend que les
  multiplicateurs (colonne `base`) ; la phase texte n'est pas importée (décision du 08/12/2026).
- Mise en forme unifiée (grille masquée, Arial, format `0.0##`).

Le chiffre de **188 lignes** cité en octobre/novembre est donc périmé : recompter après
le §1.1 (c'est le contrôle n° 2 de la checklist).

### 2.2 Ce qui reste à nettoyer avant l'export

| Point | État au 08/12/2026 | Bloquant pour |
|---|---|---|
| Lignes qui ne sont pas des aliments (« Utiliser papier cuisson », « Eau », « Cuillère à soupe de moutarde »…) | **À VÉRIFIER** après le plan du 08/12 | identifiants ingrédients |
| Zones | 0 renseignée | comptage par scan (lot 4) |
| Prix | 0 renseigné | coût matière (si redécidé) |
| Fournisseurs | 69 manquants | listes de courses par fournisseur |
| Conditionnement (colonne ajoutée le 23/10) | partiel, **À VÉRIFIER** | arrondi aux conditionnements, scan |
| Allergènes à vérifier sur étiquette : gluten (Riz cantonnais, Pains pita), soja (Houmous, Fondue aux poireaux, Lasagnes épinards) | Joseph vérifie, **ne pas modifier avant** | validation des recettes (§5) |
| 8 fiches sans version VSG fiable, 5 fiches sans phases | listées dans le journal du 07/12 | validation des recettes (§5) |
| Synonymes (« Persil » / « Persil plat ») | gérés aujourd'hui par `cleIngredient()` + table `ALIAS` | table `ingredient_synonymes` |

Outil de fusion : bouton « Renommer un ingrédient dans toutes les recettes » de la
bibliothèque. **Qui nettoie et sur quel critère de fusion : non décidé** (voir la
feuille de route, décisions ouvertes).

## 3. Export — `export.gs` (à écrire, spécifié dans `outils/migration-sheets/README.md`)

Script Apps Script à coller dans la bibliothèque **copiée** (§1.1). Il ne modifie rien :
il écrit des CSV UTF-8 dans un dossier Drive. Spécification détaillée des colonnes dans
`outils/migration-sheets/README.md`. Résumé :

| CSV | Source | Repérage |
|---|---|---|
| `recettes.csv` | chaque onglet dont B7 est non vide, hors `Index` et onglets `_…` | B7 titre · I2 type · I3 régime · `gid` (I4 origine non exportée) · nom d'onglet |
| `recette_ingredients.csv` | même onglet, dès la ligne 10 jusqu'à la ligne « PHASES » | B portion · C ingrédient · D formule (multiplicateur) · E unité · F précision · sections « …: » |
| `recette_phases.csv` | lignes après « PHASES » | B « n. » · C texte · phase « DÉRIVATION VSG » écartée (anomalie informative) |
| `recette_allergenes.csv` | bloc H10:I23, **repéré par ses libellés** « Gluten » … « Mollusques » | 14 lignes OUI/NON |
| `ingredients.csv` | `_Référentiel ingrédients`, en-tête **ligne 5**, données dès la ligne 6 | lecture **par en-têtes**, pas par position |
| `fournisseurs.csv` | `_Référentiel fournisseurs`, en-tête en A1, lignes d'aide « # » ignorées | |
| `courses_permanentes.csv` | `_Courses permanentes` A:F | Article · Qté fixe · Unité · Fournisseur · Par repas de · Qté / personne |
| `produits_hyperu.csv` | onglet « Fruits & Légumes Hyper U » du **fichier semaine en cours** + cadencier `Cadencier_Kadampa.xlsx` (101 produits) | désignation · conditionnement · ingrédient canonique (col. K) |
| `controle.csv` | calculé | nombre de fiches, d'ingrédients, de lignes par CSV, anomalies |

Règle « jamais de zéro silencieux » appliquée à l'export : une cellule illisible
s'exporte **vide avec une anomalie dans `controle.csv`**, jamais comme 0.

## 4. Import

Commande `php spark import:sheets <dossier_csv>` (à écrire), dans cet ordre :

1. fournisseurs → ingrédients (+ synonymes) → produits fournisseur → recettes → lignes,
   phases, allergènes → courses permanentes ;
2. **toutes les recettes en `brouillon`**, quel que soit leur état dans la bibliothèque ;
3. le `gid` et le nom d'onglet d'origine (colonnes `source_gid` / `source_onglet` du CSV)
   sont conservés dans `recettes.ref_sheets` pour la traçabilité et le double
   fonctionnement ;
4. une ligne d'ingrédient de recette dont le nom n'est pas résolu **bloque l'import de
   cette recette** (elle est listée), elle ne crée pas d'ingrédient à la volée ;
5. rapport d'import : comptes attendus (depuis `controle.csv`) contre comptes importés.
   Un écart arrête l'import.

L'import se fait d'abord **dans l'environnement de test** (ADR-001), jamais directement
en production.

## 5. Validation des recettes

Le responsable recettes (Joseph aujourd'hui) passe chaque fiche de `brouillon` à
`validee` : allergènes vérifiés, lignes VSG présentes (base `vsg`) quand la recette contient gluten, lait ou œufs, phases présentes. Les fiches
listées au §2.2 restent en brouillon tant qu'elles ne sont pas corrigées : elles ne
peuvent pas entrer dans un menu. Prévoir le temps : 77 fiches au 07/12/2026.

## 6. Double fonctionnement

Une à deux semaines où l'outil cible et le classeur semaine tournent **en parallèle sur
la même semaine** : même menu, mêmes repas, même inventaire. On compare :

- les 14 fiches (quantités par ingrédient) ;
- l'onglet Allergènes ;
- les besoins nets et la liste de courses par fournisseur.

Les commandes réelles partent **du classeur** pendant toute cette période. Tout écart
est expliqué avant la bascule. Un écart inexpliqué prolonge le double fonctionnement.

## 7. Bascule et dossier de secours

- Le jour de la bascule, l'outil cible génère le **dossier de secours** de la semaine
  (menu, allergènes, 14 fiches, liste de courses, en PDF), comme il le fera ensuite à
  chaque validation. Aujourd'hui, sans l'outil, l'équipe tient environ 2 jours.
- Le classeur semaine de la dernière semaine reste disponible, non modifié, comme
  secours de dernier recours pendant 4 semaines.
- La bibliothèque passe en lecture seule pour tout le monde (même logique que la
  phase 5 de la checklist).
- Les semaines suivantes ne sont plus créées par « 0. Nouvelle semaine ».
