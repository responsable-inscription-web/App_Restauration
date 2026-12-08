# Appli de comptage actuelle — copie de référence

Code de l'appli de comptage des stocks **telle qu'elle tourne aujourd'hui** dans le projet
Apps Script de la **Bibliothèque de recettes** (version v3 du 23/10/2026). Il est rangé ici
pour que l'outil cible reprenne la même logique et les mêmes gestes : **rien ne se déploie
depuis ce dossier**.

| Fichier | Contenu |
|---|---|
| `comptage-serveur.gs` | Section « APPLI DE COMPTAGE DES STOCKS » de `Bibliothèque de recettes.gs` : `lienComptage`, `doGet`, `lireSemaineActive`, `nomSemaineCourt_`, `stockGetData`, `stockSync`, `journalComptage_` |
| `comptage-page.html` | La page mobile (constante `PAGE_COMPTAGE` dans le script) |

Source : doc du projet Claude « Restauration » `claude/evolutions-2026-10-23.md` § 3
(le doc `claude/bibliotheque-recettes.gs.md` contient encore une version antérieure, v6,
avec la synchro qui effaçait : ne pas la prendre comme référence).

**À VÉRIFIER** : que le code en service correspond bien à cette copie. Le 23/10, la nouvelle
version du déploiement (« STOCKMENUV2 », Comptage v3) attendait une autorisation que Joseph
devait donner lui-même ; les déploiements actifs dataient de juillet 2026. Si l'équipe
utilise l'URL `/dev`, c'est le code de l'éditeur qui tourne.

## Fonctionnement en une minute

- `doGet` sert la page ; `stockGetData` renvoie la liste des ingrédients du
  `_Référentiel ingrédients` (nom, unité, sécurité, **zone**, conditionnement), le **besoin**
  (14 fiches de la semaine préparée + reste de la semaine en cours à partir de `_Config!B2`,
  défaut `Lu|M`) et le **dernier comptage** déjà enregistré.
- La page garde chaque saisie dans `localStorage` (`comptage_stocks_v2`) : hors réseau, rien
  n'est perdu.
- « Synchroniser » appelle `stockSync`, qui **fusionne** dans l'onglet `_Comptage` du fichier
  semaine actif (A ingrédient · B stock · C date · D commentaire), sous verrou, écrit les
  conditionnements en colonne J du référentiel et horodate l'étape « 2c » du suivi.
- Le fichier semaine actif est lu dans `_Config semaine!B1` de la bibliothèque (écrit par
  « 2. Valider le menu » et « 9. Nouvelle semaine » — libellé du code au 23/10, devenu
  « 0. Nouvelle semaine » dans la numérotation du 07/12).

Description complète, pannes vécues et cible : `docs/07-appli-comptage.md`.
