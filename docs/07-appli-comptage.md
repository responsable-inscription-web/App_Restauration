# Appli de comptage des stocks

L'inventaire de la réserve et de la chambre froide, fait au téléphone avant le calcul des
besoins (étape 3). C'est la seule partie de l'outil utilisée **sur le terrain**, par des
personnes qui n'ouvrent jamais le tableur, souvent sans réseau. Elle manquait jusqu'ici au
dépôt : ce document la décrit telle qu'elle existe, liste ce qui a cassé, et fixe la cible.

Code actuel (copie de référence, non déployée) : `outils/appli-comptage-actuelle/`.
Décision sur l'identification par scan : `docs/decisions/ADR-009-comptage-nfc-qr.md`.

---

## 1. L'existant — appli v3 du 23/10/2026

### Où elle vit

- Webapp Apps Script (`doGet` + page HTML) **dans le projet de la Bibliothèque de recettes**,
  pas dans le fichier semaine.
- Déploiement « Application web », exécutée en tant que le propriétaire de la bibliothèque,
  accès « toute personne disposant du lien ». Chaque modification du code demande une
  **nouvelle version du déploiement** (sinon le téléphone continue de servir l'ancienne).
- Le lien s'obtient par le menu 📚 Bibliothèque → « Appli de comptage des stocks (lien) » ;
  l'équipe l'ajoute à l'écran d'accueil du téléphone.
- Elle lit le référentiel ingrédients de la bibliothèque et écrit dans le **fichier semaine
  actif**, désigné par `_Config semaine!B1` de la bibliothèque.

### Ce que voit la personne qui compte

| Élément | Comportement |
|---|---|
| Bandeau vert | « 📦 Comptage — Semaine 44/26 » (nom du fichier sans « NV »), « x / y comptés cette semaine · n à envoyer », barre de progression, bouton ↻ |
| Zones en onglets | Une zone = un onglet, avec son compteur « comptés / à compter ». Zone vide dans le référentiel → tout tombe sous « Sans zone » |
| Liste de base | Seulement les ingrédients **utiles** : besoin > 0 ou stock de sécurité > 0. « Tout afficher » pour le reste |
| Recherche | Champ « 🔍 Rechercher un ingrédient » (toutes zones) |
| Carte ingrédient | Nom · 💬 (commentaire) · bascule « en boîtes / en kg » en haut à droite · **saisie centrée** (fond jaune) |
| Bascule boîtes | « n boîtes × x g » (ou bouteilles × cl) → converti en kg / L. Le poids de boîte vient de la colonne J « Conditionnement » du référentiel, et y est réécrit quand quelqu'un en saisit un |
| Verdict | « ✔ couvre le besoin (+x) » ou « ⚠ manque x », dès qu'une quantité est saisie |
| Ligne du bas | « besoin x · dernier comptage : x unité · sécurité x » — **sans date ni heure** |
| Épuisé | Bouton en bas à droite : enregistre un **vrai 0** ; un second appui annule |
| Commentaire | Puces **DLC courte · Abîmé / à jeter · Mal rangé · Entamé** + texte libre. « Déjà noté : … » si un commentaire existe pour la semaine |
| Carte teintée | Verte quand l'ingrédient est compté (cette semaine ou sur l'appareil), rouge quand épuisé. **Pas de filtre « reste à compter »** : c'est la teinte qui guide |
| Synchroniser | Bouton fixe en bas : « 📤 Synchroniser — n saisie(s) · le reste du comptage est conservé » |
| Personnes | **Aucun prénom nulle part** (ni à l'écran, ni dans les données) |

### Règles de calcul

- **Besoin affiché** = besoin de la **semaine préparée** (14 fiches VeM→JeS) + **reste de la
  semaine en cours**, compté à partir du jour et du service choisis au bouton 3 du fichier
  semaine (`_Config!B2`, défaut `Lu|M` = lundi midi). Ce n'est **pas** la colonne K
  « À COMMANDER » des Besoins.
- **Non saisi = non compté**, jamais 0. Pour un ingrédient non compté, le bouton 3 commande
  le besoin de la semaine préparée seul (pas de double achat). Un vrai zéro se tape : « Épuisé ».
- Valeurs envoyées en unité du référentiel, arrondies au millième.

### Hors ligne

Chaque geste est enregistré dans le `localStorage` du téléphone (clé `comptage_stocks_v2` :
`{v, mode, nb, pb, chip, txt}` par ingrédient). Sans réseau, on continue à compter ; à la
réouverture, « n saisie(s) en attente reprise(s) ». Les lignes envoyées avec succès sont
retirées de l'appareil ; en cas d'échec elles y restent.

### Synchronisation

`stockSync` écrit dans l'onglet masqué `_Comptage` du fichier semaine actif
(A ingrédient · B stock compté · C date · D commentaire) :

- **fusion** : la ligne d'un ingrédient envoyé est remplacée, un nouvel ingrédient est ajouté,
  **les autres lignes ne bougent pas** ; un ancien commentaire reste si la nouvelle saisie
  n'en apporte pas ;
- verrou (`LockService`, 20 s) : deux téléphones peuvent synchroniser en même temps ;
- remise à zéro de `_Comptage` **uniquement** par « 0. Nouvelle semaine » ;
- conditionnements saisis → colonne J du référentiel ;
- horodatage de l'étape **« 2c. Inventaire synchronisé »** dans le suivi de la semaine
  (colonne L du Menu).

### Ce qu'en fait le fichier semaine

Le bouton 3 lit `_Comptage` : stock compté (colonne F des Besoins), stock projeté, besoin
urgent. Un commentaire devient un **post-it jaune** (fond #FFF9C4 + note de cellule
« commentaire (date heure) ») sur le nom de l'ingrédient, en colonne A de l'onglet Besoins.

---

## 2. Pannes vécues

| Date | Ce qui s'est passé | Cause | Correction |
|---|---|---|---|
| 23/10/2026 | Un inventaire entier effacé : une personne synchronisait après presque chaque article | `stockSync` faisait `clearContents()` sur `_Comptage` à chaque envoi : chaque synchro effaçait la précédente | 89 ingrédients récupérés à la main dans l'historique des versions Sheets ; synchro passée en **fusion** (v3). Leçon : l'historique des versions de la **bibliothèque d'origine** est la seule source fine — ne pas la supprimer |
| 23/10/2026 | La v3 ne s'appliquait pas sur les téléphones | Nouvelle version du déploiement bloquée sur une autorisation Google que seul le propriétaire peut donner | À valider par Joseph — **À VÉRIFIER** que c'est fait |
| 07/11/2026 | Appli en panne le vendredi, au moment de l'inventaire | La bibliothèque appartient à un compte Gmail personnel ; les fichiers semaine créés depuis `responsable-restauration@` arrivent **restreints**, l'appli (exécutée par le compte perso) ne peut plus les ouvrir | Contournement manuel (**À VÉRIFIER** : lequel). Correction de fond = migration de la bibliothèque vers le compte de l'organisation (checklist Notion) : **nouvelle URL** de l'appli, à rediffuser à tous les téléphones |

Ce que ces pannes ont en commun : **aucune n'a crié**. Le téléphone affichait « ✔ synchronisé »
pendant qu'il effaçait ; l'appli en panne ne disait pas pourquoi.

---

## 3. La cible dans l'outil unique

### Principes

1. **Même parcours, mêmes gestes** que la v3 (zones, carte, Épuisé, boîtes, verdict, puces,
   post-it côté besoins). L'équipe ne doit rien réapprendre.
2. **Écran mobile hors ligne** (PWA) servi par l'outil : `/comptage`, installable sur l'écran
   d'accueil, fonctionne sans réseau (service worker + stockage local), se resynchronise seul
   au retour du réseau. Plus de déploiement Apps Script, plus de lien qui change.
3. **Identifiants partout** : l'appli parle d'`ingredient_id`, plus de noms en minuscules comme
   clé. Renommer un ingrédient ne casse plus un comptage en cours.
4. **Zones et ordre physique** : chaque ingrédient a un ou plusieurs **emplacements** (zone +
   rang dans la zone). La liste suit l'ordre des étagères, pas l'alphabet.
5. **Scan d'emplacement** : étiquette **NFC on-metal** sur l'étagère, avec un **QR imprimé sur
   la même étiquette** en secours. Scanner ouvre directement la carte de l'ingrédient.
   **iPhone = QR seulement** (la lecture NFC depuis une page web n'existe que sur Chrome
   Android). Détail et arbitrage : ADR-009.
6. **Synchro ligne par ligne, idempotente** : chaque saisie porte un identifiant unique généré
   sur le téléphone ; renvoyer la même saisie (réseau qui coupe, double appui) ne crée ni
   doublon ni effacement. Une ligne envoyée remplace la ligne du même ingrédient, rien d'autre.
7. **Journal de synchro visible** : sur le téléphone (« envoyé à 10:42 · 12 lignes ») et côté
   gestionnaire (dernières synchros de la semaine, lignes refusées et pourquoi).
8. **Jamais de zéro silencieux** : non compté reste « non compté » partout ; une erreur de
   synchro, une semaine introuvable ou un ingrédient inconnu s'affichent en clair à l'écran,
   jamais comme une valeur plausible.

### Données (alignées sur `02-modele-donnees.md` et les migrations au 08/12/2026)

| Table | Rôle |
|---|---|
| `zones` | Découpage physique : id, nom (« Réserve sèche », « Chambre froide »…), `ordre` de passage, `temperature` |
| `emplacements` | Étagère / bac : id, `zone_id`, `ingredient_id`, `ordre` sur l'étagère, `code` (contenu de la puce NFC et du QR, ex. « E-0042 »), `nfc_uid`, `pose_le` |
| `inventaires` | Un par semaine (déjà au schéma) |
| `inventaire_lignes` | Une ligne par ingrédient compté : quantité en unité canonique (NULL = pas de valeur, 0 = épuisé), saisie en unité ou en contenants, contenance, emplacement scanné, puce, commentaire, horodatage, `saisie_uid` (identifiant de saisie du téléphone, pour l'idempotence) |
| `comptage_synchros` | Journal des réceptions : inventaire, reçu le, lignes reçues, lignes refusées + motifs |

Pas de colonne « personne » : la décision « aucun prénom » est reconduite.

### Écrans

| Écran | Pour qui | Contenu |
|---|---|---|
| `/comptage` | Équipe, téléphone | Zones → cartes → saisie / Épuisé / boîtes / 💬 ; bouton Scanner ; Synchroniser + journal |
| `/comptage/etiquettes` | Gestionnaire | Liste des emplacements, impression de la planche QR, statut de programmation des puces |
| Besoins (étape 3) | Gestionnaire | Colonne « stock compté » + post-it, inchangés ; mention « inventaire du jj/mm à hh:mm » |

---

## 4. Points ouverts

- **Zones vides** : au 26/10, la colonne Zone du référentiel est vide sur les **188 lignes**
  (tout sous « Sans zone »). Décidé le 07/11 : le découpage en zones se fait **pendant** ce
  chantier. Reste à faire : relever les zones et l'ordre des étagères sur place.
- **Unité canonique** : plusieurs ingrédients ont deux unités (« kg, pièces », « bottes, kg ») ;
  impossible de compter proprement tant qu'il n'y en a pas une seule. Prérequis du scan.
- **Nettoyage avant identifiants** : doublons dans le référentiel (pommes de terre, riz,
  dérivés de tomate) et lignes qui ne sont pas des aliments. Nettoyer **avant** de poser des
  étiquettes, sinon on étiquette la saleté.
- **Qui pose et programme les étiquettes** (≈ 190, une soirée avec une appli type NFC Tools),
  qui les tient à jour quand le rangement change : **À DÉCIDER** avec Gyaltsèn.
- **Fixation au froid** : colle spéciale froid ou porte-étiquette ; étiquettes on-metal sur
  l'inox. **À VÉRIFIER** sur place (type d'étagères en réserve et en chambre froide).
- **Appareils de l'équipe** : part d'Android / iPhone, téléphone partagé de la cuisine ou
  personnels. **À VÉRIFIER** — décide si le NFC sert à la majorité ou reste un bonus.
- **Transition** : tant que l'outil cible n'est pas en service, l'appli v3 reste l'outil de
  comptage ; la migration de la bibliothèque vers le compte de l'organisation change son URL.
