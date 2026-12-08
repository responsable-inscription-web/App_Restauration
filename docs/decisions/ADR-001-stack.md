# ADR-001 — Pile technique et exploitation

**Statut : proposé (hypothèse de maquette) — complété le 08/12/2026**

## Décision proposée

PHP 8 + CodeIgniter 4 + MariaDB, hébergé sur le Synology du centre
(`cmkf.synology.me`), à côté de KBS2.

## Pourquoi

- Même pile et même serveur que KBS2 : lecture directe du nombre de repas (ADR-002),
  compétences déjà là (KBS2 est maintenu en PHP/CodeIgniter).
- Pas de coût d'hébergement supplémentaire.
- Sortie de Google pour le cœur de l'outil : fin des limites d'Apps Script (6 min par
  exécution, déjà atteintes par « Valider le menu » en août), du code recopié dans
  chaque fichier semaine, des autorisations par compte et de l'écran « application non
  validée ».

## Alternatives

- Python (FastAPI) + PostgreSQL : écosystème PDF/données plus riche, nouvelle compétence.
- Rester sur Google (AppSheet) : moins de code, dépendance Google maintenue.

## Exigences d'exploitation (ajoutées le 08/12/2026)

Chacune vient d'une panne réellement vécue entre octobre et novembre 2026.

### 1. Environnement de test dès le premier jour

Aujourd'hui le code est modifié **directement en production** (risque n° 5 de la page
Notion du pôle). Toute la semaine du 3 novembre, chaque correctif s'est collé dans le
fichier qui sert vraiment. Le plan de la bibliothèque du 08/12 a montré la bonne
méthode : copie de test → simulation → aperçu → application → vérification.

- Deux instances sur le Synology : `test` et `production`, deux bases distinctes.
- `test` est alimentée par un import (ou une copie anonymisée de la production) et
  porte un bandeau visible « TEST ».
- Aucune mise en production sans passage en test. Le déploiement est une commande, pas
  un copier-coller.

### 2. Sauvegardes

- Sauvegarde quotidienne de la base (Hyper Backup ou `mysqldump` planifié — **À VÉRIFIER**
  avec l'administrateur du Synology), conservée 30 jours, dont une copie **hors du
  Synology**.
- Test de restauration au moins une fois avant la bascule.
- Le dossier de secours PDF (règle R9) n'est pas une sauvegarde : il permet de cuisiner,
  pas de reconstruire l'outil.

### 3. Écran de santé

Les pannes se logent aujourd'hui dans un onglet masqué (`_Journal MAJ auto`) que personne
n'ouvre. Cible : un écran visible, accessible depuis le tableau de bord, qui indique :

- dernière lecture KBS2 réussie (et l'âge des chiffres) ;
- dernière sauvegarde réussie ;
- dernier inventaire synchronisé ;
- ROTA du mois renseignée ou non ;
- recettes du menu en brouillon ;
- dernières erreurs.

### 4. Alertes hors du canal en panne

**L'e-mail d'alerte du matin ne partait plus depuis le 09/10/2026, et personne ne l'a su**
: le script croyait l'avoir envoyé. Règle : une alerte ne passe jamais **seulement** par
le canal qu'elle surveille. Concrètement :

- l'écran de santé et le tableau de bord affichent l'alerte à l'ouverture (canal 1) ;
- l'e-mail reste un canal secondaire, et son **absence** se voit : l'écran affiche la
  date du dernier e-mail effectivement remis (**À VÉRIFIER** : le Synology sait-il
  relayer des e-mails, et avec quel compte ?).

### 5. Jamais de zéro silencieux

Principe d'architecture, pas fonctionnalité : tout calcul qui manque d'une donnée rend
« inconnu » et l'affiche. Un zéro est toujours un vrai zéro. Trois pannes en trois
semaines (permanents à zéro, totaux KBS mal lus, `COUNTIF` à 0 en locale française)
venaient de là.

### 6. Accès Google depuis le serveur (décisions du 08/12/2026)

- **Google Drive** : le dossier de secours (menu, allergènes, fiches) est enregistré
  directement dans un dossier Drive à chaque validation. Compte de service ou compte
  `responsable-restauration@` avec un jeton limité à ce dossier (**À VÉRIFIER** avec
  l'administrateur Google Workspace) ; le nom du dossier est un paramètre
  (`secours.dossier_drive`).
- **Google Sheets** : lecture seule de la ROTA (chefs, 2 fois par jour).
- **Gmail** : création du brouillon du cadencier Hyper U, jamais d'envoi direct.
- Chaque connexion apparaît dans l'écran Maintenance / Dev (compte connecté, dernière réussite)
  et sa panne dans l'écran Santé.

### 7. Écran Maintenance / Dev

Réservé au développeur : bascule production / test, copie de la production vers le test,
mise en production refusée tant que les tests ne sont pas au vert, sauvegardes et restauration,
outils sur les données, imports, journal technique (`app/Controllers/Maintenance.php`).

## À vérifier

- Version de PHP et de MariaDB disponibles sur le Synology (DSM, paquets Web Station /
  MariaDB 10).
- Accès depuis l'extérieur (HTTPS, certificat) pour les téléphones de l'équipe et pour
  Gyaltsèn hors du centre.
- Qui administre le Synology et qui peut créer les deux instances.
- Accès Gmail depuis le serveur pour créer le brouillon du cadencier (décidé le 08/12, § 6) :
  compte utilisé et autorisation à obtenir.
