# Popote — outil de production des repas (Restauration Segrais)

Maquette d'organisation (squelette) de l'outil qui remplacera le **Menu automatique v2**
et la **Bibliothèque de recettes** (Google Sheets + Apps Script) du pôle restauration
du Château de Segrais.

> Statut : **maquette, mise à jour le 08/12/2026** — structure, modèle de données, règles de
> gestion, appli de comptage documentée. Rien n'est en production : l'outil Sheets reste
> l'outil de travail. Les choix techniques sont des hypothèses (voir `docs/decisions/`).
> Ce qui a changé : `CHANGELOG.md`. Ce qui vient ensuite : `docs/08-feuille-de-route.md`.
> Règles déjà codées et testées : `CalculBesoins`, `MargeRepas`, `MenusTypes`, `ChefsRota`,
> `Accompagnements` (37 tests).

## Principes

1. **Un seul outil** : recettes, semaines, besoins, comptage et commandes au même endroit ;
   le code existe une fois, séparé des données (fini le fichier + script par semaine).
2. **Même parcours que l'outil actuel** : les étapes gardent leur numéro et leur nom
   (0 · 1 · 1b · 2 · 2b · 2c · 3 · 4 · 5 · 6 · 7 · 7b · 8) pour que l'équipe change d'outil
   sans changer d'habitudes.
3. **Identifiants stables** : un nom est un libellé, on le renomme sans rien casser (ADR-005).
4. **Jamais de zéro silencieux** : une donnée absente s'affiche « inconnu », un 0 est un vrai
   zéro (ADR-007).
5. **Trois versions, une seule production** : standard, sans gluten et vegan sortent de la même
   recette ; pas de texte de dérivation, seulement le bon calcul des quantités VSG (R12).
6. **Nombre de repas lu directement dans KBS2** (Synology), sans export PDF (ADR-002).
7. **Seules les recettes validées** (allergènes vérifiés) peuvent entrer dans un menu (ADR-003).
8. **Relecture humaine avant tout envoi** aux fournisseurs ; **dossier de secours hors ligne**
   généré à chaque validation.

## Organisation du dépôt

```
docs/                       Vision, parcours, modèle de données, règles, correspondance Sheets,
                            migration, données fictives, appli de comptage, feuille de route
docs/decisions/             ADR (décisions d'architecture)
app/Config/                 Routes (une par étape du parcours)
app/Controllers/            Un contrôleur par étape du parcours (+ Comptage, MenusTypes, Fournisseurs,
                            Sante, Maintenance)
app/Commands/               Commandes planifiées (`php spark rota:relire`, 2 fois par jour)
app/Models/                 Accès aux tables
app/Services/               Règles de gestion (calculs purs, testables)
app/Database/               Migrations (schéma) et seeds (14 allergènes, données fictives)
app/Views/                  Écrans (squelettes)
tests/unit/                 Tests des règles de gestion
outils/migration-sheets/    Reprise des données depuis la Bibliothèque (spécification d'export.gs)
outils/appli-comptage-actuelle/  Copie de référence du code de l'appli de comptage v3 (à ne pas déployer)
index.html, prototype/      Prototype cliquable Popote (style « Ardoise »), publié sur GitHub Pages :
                            un fichier par écran dans prototype/ecrans/, données fictives dans
                            prototype/donnees.js
```

## Documentation

| Doc | Contenu |
|---|---|
| `docs/00-vision.md` | Besoin, utilisateurs, périmètre, principes |
| `docs/01-parcours-utilisateur.md` | Étapes numérotées, cycle hebdomadaire, écrans |
| `docs/02-modele-donnees.md` | Schéma, conventions (identifiants, NULL ≠ 0, unité canonique) |
| `docs/03-regles-gestion.md` | Règles R1 à R18 et services qui les portent |
| `docs/04-correspondance-sheets.md` | Outil actuel → outil cible, onglet par onglet |
| `docs/05-migration.md` | Prérequis, nettoyage, export, import, double fonctionnement |
| `docs/06-donnees-fictives.md` | Jeu de démonstration et résultats attendus |
| `docs/07-appli-comptage.md` | Appli de comptage : existant v3, pannes, cible (hors ligne, NFC + QR) |
| `docs/08-feuille-de-route.md` | Lots 0 à 7, décisions ouvertes, ce qui reste dans les Sheets |

### Décisions (ADR)

| ADR | Sujet | Statut |
|---|---|---|
| 001 | Pile technique et exploitation (PHP / CodeIgniter / MariaDB sur Synology, test, sauvegardes) | proposé |
| 002 | Nombre de repas lu directement dans KBS2 | proposé, priorité remontée |
| 003 | Statut de validation des recettes (brouillon / validée) | accepté |
| 004 | Chefs de cuisine lus dans la ROTA mensuelle, relus 2 fois par jour | accepté pour la maquette |
| 005 | Identifiants stables, noms = libellés | accepté |
| 006 | Produits fournisseur et conditionnements | accepté |
| 007 | Jamais de zéro silencieux | accepté |
| 008 | Menus types (charger = écraser ; nouvelle semaine = copie) | accepté |
| 009 | Comptage par scan : étiquettes NFC avec QR de secours | décidé |

### Ailleurs

- **Outil actuel** (Notion DSI) : « Pôle Restauration — Outils de production des repas »
  (Projets & méthode), avec la checklist de migration de la Bibliothèque et le cahier des
  charges « Identifiants stables, menus types et comptage par scan ».
- **Maquettes de design** (forme modifiable, à arbitrer avec le responsable restauration) :
  canvas claude.ai « Restauration Segrais — maquettes de l'outil cible » — tableau de bord de
  la semaine, menu, besoins et courses, appli de comptage (téléphone), fiche cuisine A4.
- **Prototype cliquable Popote** (données fictives, tout se passe dans le navigateur, rien n'est
  envoyé) : <https://responsable-inscription-web.github.io/App_Restauration/> — les 15 écrans,
  le choix de la semaine travaillée et le choix d'affichage (« Affichage » en haut à droite).

## Démarrer (quand le squelette sera complété)

```bash
composer install
cp .env.example .env        # renseigner la base et l'accès lecture KBS2
php spark migrate
php spark db:seed DonneesFictives   # jeu de démonstration inventé
php spark serve
vendor/bin/phpunit tests/unit
```
