# Reprise des données depuis Google Sheets

Objectif : alimenter la base à partir de la « Bibliothèque de recettes » **sans ressaisie**.
Vue d'ensemble et ordre des étapes : `docs/05-migration.md`.

> Mise à jour du 08/12/2026, d'après le code de la bibliothèque (doc projet
> `claude/bibliotheque-recettes.gs.md`, v6) et du fichier semaine
> (`claude/menu-automatique-v2.gs.md`, **périmé depuis le 06/10** : vérifier sur le code
> en ligne avant d'écrire `export.gs`).

## Prérequis

1. La bibliothèque a été **copiée vers `responsable-restauration@kadampafrance.org`**
   (checklist Notion). On exporte la copie, jamais l'ancienne.
2. Le nettoyage du §2 de `docs/05-migration.md` est terminé, ou ses restes sont acceptés
   et listés.
3. `export.gs` est testé sur une **copie de test** de la bibliothèque avant d'être lancé
   sur la vraie (même méthode que le plan du 08/12 : copie → simulation → aperçu →
   application → vérification).

## 1. `export.gs` (à écrire)

Script en lecture seule, à coller dans la bibliothèque. Il écrit les CSV (UTF-8,
séparateur `;`, nombres avec un point décimal) dans un dossier Drive
« Export migration AAAA-MM-JJ ». Il ne modifie aucune cellule.

### Règles communes

- **Repérage par libellé, pas par position**, comme le code actuel le fait déjà pour le
  référentiel et le bloc allergènes. Une position codée en dur casse au premier
  déplacement de ligne.
- **Jamais de zéro silencieux** : cellule illisible → valeur vide + ligne dans
  `controle.csv`.
- Un onglet est une fiche recette si son nom n'est pas `Index`, ne commence pas par `_`,
  et si B7 est non vide (même règle que `reconstruireIndex()`).
- Onglets ignorés : `Index`, tout `_…` (sauf ceux listés ci-dessous), `🔍 Debug repas KBS`,
  `_Contrôle plan`, `_Journal plan`, `_Audit format`.

### `recettes.csv`

| Colonne | Source |
|---|---|
| `source_gid` | `sheet.getSheetId()` |
| `source_onglet` | nom de l'onglet (peut différer du titre) |
| `titre` | B7 |
| `type` | I2 (« Entrée », « Plat », « Repas complet ») |
| `regime` | I3 (« Végétarien », « Vegan », valeurs hors liste → anomalie) |
| `recommandation` | ligne « RECOMMANDATION(S) PARTICULIÈRE(S) : … » si présente |

### `recette_ingredients.csv`

Lecture de la ligne 10 jusqu'à la ligne dont B ou C commence par « PHASES ».

| Colonne | Source |
|---|---|
| `source_gid`, `ordre` | — |
| `section` | C quand il se termine par « : » (ex. « Pour la sauce : ») ; la ligne ne porte pas d'ingrédient |
| `portion` | B (nombre, par personne) |
| `ingredient` | C (nom canonique attendu) |
| `multiplicateur` | référence lue dans la **formule** de D : `$F$3` = total, `$D$3` = VSG, `$D$4` = végétariens (plan du 08/12) |
| `unite_totale` | E (kg, L, pièces, cubes, tiges, gousses) |
| `precision` | F |

Anomalies à remonter : portion vide (41 au 07/12), formule de D écrite sans parenthèses
(`=$B14/1000*$F$3`, Poêlée paysanne), unité hors liste.

### `recette_phases.csv`

Lignes après « PHASES » : B « n. », C texte. La phase « DÉRIVATION VSG » **n'est pas
exportée** (décision du 08/12/2026 : Popote calcule les quantités VSG par la base de chaque
ligne, sans texte de dérivation) ; elle est seulement comptée dans les anomalies de `controle.csv`.
I4 (origine) n'est pas exportée non plus : les pays sont supprimés.

### `recette_allergenes.csv`

Bloc repéré par ses libellés « Gluten » … « Mollusques » en colonne H (pas par H10:I23
codé en dur : 11 blocs étaient hors position avant le 07/12). Une ligne par allergène :
`source_gid ; allergene ; present (OUI/NON/vide)`. Un bloc incomplet est une anomalie.

### `ingredients.csv`

Onglet `_Référentiel ingrédients`, **en-tête en ligne 5**, données dès la ligne 6,
colonnes lues par leur en-tête :
« Ingrédient », « Nb de recettes », « Unité (totaux) », « Stock de sécurité »,
« Prix (€ / unité) » (+ commentaire de cellule = traçabilité du prix par IA), « Zone »,
« Fournisseur », « Utilisé dans (recettes) », « Conditionnement » (ajoutée le 23/10,
position **À VÉRIFIER**).

### `fournisseurs.csv`

Onglet `_Référentiel fournisseurs`, en-tête en A1 (Nom · Email commande · Téléphone
WhatsApp · Note). Ignorer les lignes d'aide qui commencent par « # ». Fournisseurs
attendus : « Drive - Hyper U », « Cadencier - Hyper U », Promocash, Mme Ledru,
Manjushri (Leclerc retiré le 20/10 ; « Houdoyer » utilisé dans les permanents, présence
**À VÉRIFIER**).

### `courses_permanentes.csv`

Onglet `_Courses permanentes`, colonnes A:F : Article · Qté fixe · Unité · Fournisseur ·
Par repas de (Petit-déjeuner / Déjeuner / Dîner / Tous repas) · Qté / personne.
Ignorer la ligne d'aide qui commence par « ( ».

### `produits_hyperu.csv` (depuis le fichier semaine, pas la bibliothèque)

Onglet « Fruits & Légumes Hyper U » du fichier semaine en cours : désignation,
conditionnement, ingrédient canonique en **colonne K**. Croiser avec
`Cadencier_Kadampa.xlsx` (101 produits). Au 26/10, 28 des 34 correspondances étaient
inertes faute de fournisseur coché : les exporter quand même, elles servent à créer les
`produits_fournisseur`.

### Non exporté

- `_Repas KBS` : remplacé par la lecture directe de KBS2 (ADR-002). Garder l'onglet en
  archive.
- Propriétés du script (`CLE_API_MISTRAL`, `REPAS_PDF_TRAITES`) : non migrées. La clé
  Mistral n'est reprise que si l'extraction de prix par IA est conservée (décision
  ouverte).
- `_Config semaine` : sans objet dans l'outil cible (plus de fichier par semaine).

### `controle.csv`

Nombre d'onglets fiches, de lignes par CSV, d'ingrédients du référentiel, et liste des
anomalies (onglet, cellule, motif). Sert de référence au rapport d'import.

## 2. `php spark import:sheets chemin/vers/csv` (à écrire)

Ordre, règles de blocage et rapport : `docs/05-migration.md` §4. Toutes les recettes
importées sont en **brouillon** (ADR-003). Import d'abord dans l'environnement de test.
