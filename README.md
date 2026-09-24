# Restauration Segrais — outil de production des repas

Maquette d'organisation (squelette) de l'outil qui remplacera le **Menu automatique v2**
et la **Bibliothèque de recettes** (Google Sheets + Apps Script) du pôle restauration
du Château de Segrais.

> Statut : **maquette** — structure, modèle de données et règles de gestion.
> Rien n'est en production. Les choix techniques sont des hypothèses (voir `docs/decisions/`).

## Principes

1. **Un seul outil** : recettes, semaines, besoins et commandes au même endroit ; le code
   existe une fois, séparé des données (fini le fichier + script par semaine).
2. **Même parcours que l'outil actuel** : les étapes gardent leur numéro et leur nom
   (1. Listes · 2. Valider le menu · 2b. Nombre de repas · 3. Besoins · 4. Liste de courses…)
   pour que l'équipe change d'outil sans changer d'habitudes.
3. **Nombre de repas lu directement dans KBS2** (Synology), sans export PDF.
4. **Seules les recettes validées** (allergènes vérifiés) peuvent entrer dans un menu.
5. **Dossier de secours hors ligne** généré à chaque validation.

## Organisation du dépôt

```
docs/                 Vision, parcours, modèle de données, règles de gestion, décisions, données fictives
app/Config/           Routes
app/Controllers/      Un contrôleur par étape du parcours
app/Models/           Accès aux tables
app/Services/         Règles de gestion (calculs purs, testables)
app/Database/         Migrations (schéma) et seeds (14 allergènes, unités)
app/Views/            Écrans (squelettes)
tests/unit/           Tests des règles de gestion
outils/migration-sheets/  Reprise des données depuis les classeurs Google Sheets
```

## Documentation de référence

Documentation de l'outil actuel (Notion DSI) :
« Pôle Restauration — Outils de production des repas » (PROJETS DEV).

## Démarrer (quand le squelette sera complété)

```bash
composer install
cp .env.example .env        # renseigner la base et l'accès lecture KBS2
php spark migrate
php spark db:seed DonneesFictives   # jeu de démonstration inventé
php spark serve
vendor/bin/phpunit tests/unit
```
