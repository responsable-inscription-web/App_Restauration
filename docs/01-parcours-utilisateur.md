# Parcours utilisateur — Popote

> Mis à jour le 08/12/2026 d'après l'outil Sheets **en production** (déploiements du 20/10, 21/10,
> 23/10 et 07/12/2026). Le parcours cible reprend **les numéros et les noms d'étapes** actuels.

## Étapes (numérotation de l'outil actuel)

| N° | Étape | Ce qu'elle fait aujourd'hui (Sheets) | Dans l'outil cible |
|---|---|---|---|
| 0 | Nouvelle semaine | Duplique le fichier, remet à zéro comptage, suivi, « à partir de » (Lu\|M) | « Créer la semaine suivante » : une ligne `semaines`, rien à dupliquer |
| 1 | Listes de recettes | Met à jour les menus déroulants (une seule liste alphabétique depuis le 07/12 : plus de tri entrée / plat) | Liste des recettes **validées**, recherche ; le **Type** reste utilisé par 1b |
| 1b | Menu aléatoire | Remplit les cases vides | Idem, + **charger un menu type** (voir plus bas) |
| 2 | Valider le menu | Crée les 14 fiches et l'onglet Allergènes ; depuis le 07/12 : **toutes les fiches ou une seule** (recréée depuis la bibliothèque, retouches écrasées, allergènes de ce service mis à jour) ; reprise d'une validation interrompue | Fiches générées à la volée ; « mettre à jour depuis la bibliothèque » : toutes ou une seule ; génère le dossier de secours |
| 2b | Nombre de repas | Import des PDF KBS (bibliothèque) puis report dans la semaine ; date du dernier export affichée | Lecture directe KBS2 ; **date et heure de lecture affichées** |
| 2c | Inventaire synchronisé | Écrit par l'appli de comptage (horodatage + nombre d'ingrédients comptés) | Écran de comptage mobile |
| 3 | Besoins | Fenêtre : lien de la semaine en cours + **reste compté à partir de jour / service** (défaut **lundi midi**) | Même réglage, sans lien à coller (la semaine précédente est connue) |
| 4 | Liste de courses | Génère la liste par fournisseur ; **liste interactive** (voir plus bas) | Idem, le fournisseur est porté par l'ingrédient / le produit fournisseur |
| 5 | Liste **Drive Hyper U** | PDF à cocher (commande passée par l'équipe sur le drive, pas d'e-mail) | Idem |
| 6 | Commande **Mme Ledru** | Message SMS prêt à copier + lien `sms:` + **QR code SMSTO** à scanner (pas de WhatsApp, pas d'envoi SMS payant) | Idem ; message en caractères GSM-7 pour tenir en 2 SMS |
| 7 | **Cadencier Hyper U** | Remplit le bon de commande du magasin (correspondance ingrédient ↔ produit en colonne K) | Rempli depuis les **produits fournisseur** (fin de la colonne K) |
| 7b | Mail du cadencier | **Brouillon Gmail** prérempli avec le PDF, relu puis envoyé par l'utilisateur (plus d'envoi direct) | Idem : brouillon à relire, jamais d'envoi automatique |
| 8 | Imprimer | Depuis le 07/12 : **une seule fenêtre à cases à cocher** — « Menu + Allergènes » et chacune des 14 fiches, « Tout cocher » (remplace 8 et 8b) | Idem |

Ordre réel des commandes : **Drive Hyper U → Mme Ledru → cadencier Hyper U**, puis les autres
fournisseurs à la main (Promocash, Biocoop, Manjushri…). L'ordre des sections de la liste de
courses suit l'ordre des fournisseurs dans le référentiel.

## Cycle hebdomadaire (pratique réelle — à valider avec le responsable restauration)

| Quand | Étapes |
|---|---|
| **Jeudi J-8** | 1 · 1b · 2b · 2 · 4 (liste brute) |
| Vendredi → mercredi | Semaine N-1 servie |
| **Vendredi** — jour du calcul constaté le 20/10/2026 | Inventaire (2c) · **3. Besoins** (le samedi et le dimanche sont déjà en production, donc déjà sortis du stock : reste de la semaine en cours compté **à partir de lundi midi** par défaut) · 4 · 5 · 6 · 7 · 7b |
| **Vendredi J0** | Livraison · 8 (impressions) |

À VÉRIFIER : la documentation Notion décrit un inventaire et des commandes le **jeudi J-1**
(fin de N-1), alors que la pratique relevée le 20/10/2026 place le calcul **le vendredi**, avec
un week-end en cours déjà sorti du stock. Les deux ne désignent pas le même vendredi ; le
réglage « à partir de » couvre les deux cas, mais le cycle de référence reste à confirmer.

Le point de départ du reste se règle **jour par jour, midi ou soir** : on avance ou on recule
selon où en est la préparation. C'est le même réglage pour le calcul des besoins et pour
l'écran de comptage (les deux parlent du même « reste »).

À VÉRIFIER aussi : la date de livraison proposée sur le cadencier (aujourd'hui : veille du début
de semaine, corrigée à la main).

Chaque mois, à la création de la nouvelle ROTA : **coller son lien dans l'écran « ROTA »**.
Les chefs de cuisine des services de ce mois sont repris automatiquement ; un service sans chef
est signalé à la validation.

## Écran « Semaine » : suivi de la semaine

Reprend le bloc « SUIVI DE LA SEMAINE » de l'outil actuel : chaque étape faite est cochée avec
**l'heure** et un détail court ; les autres restent en gris. Le suivi n'est jamais imprimé.
Exemple ci-dessous : chiffres inventés.

```
Semaine 50/26 — du ven. 11/12 au jeu. 17/12            État : menu validé
──────────────────────────────────────────────────────────────────────────
✔ 2  Menu validé                 07/12 à 21:40 · 14 fiches · dossier de secours ✔
✔ 2b Nombre de repas             KBS2 lu le 07/12 à 21:38 · 7/7 jours
✔ 2c Inventaire synchronisé      11/12 à 10:12 · 96 ingrédients comptés
✔ 3  Besoins calculés            11/12 à 10:30 · reste dès lundi midi
✔ 4  Liste de courses            11/12 à 10:31 · 74 lignes · 2 à classer
✔ 5  Liste Drive Hyper U         11/12 à 10:40 · 41 articles
○ 6  Commande Mme Ledru
○ 7  Cadencier Hyper U
○ 7b Mail du cadencier
○ 8  Impressions
──────────────────────────────────────────────────────────────────────────
⚠ 2 alertes : lundi soir sans chef · 3 ingrédients sans fournisseur
```

Mode guidé (piste n° 4 de la page Notion, à arbitrer) : un bouton « Prochaine étape » qui suit
ce suivi et explique chaque action en une phrase — pour un responsable pas encore autonome.

## Écran « Menu »
Grille 7 jours × 2 services (midi, soir), deux cases par service (entrée ou repas complet /
plat), ligne chef, bandeau thème. Une **seule liste alphabétique** de recettes validées (pas de
tri entrée / plat à la saisie). Alerte si un service n'a pas d'option VSG possible (voir R12).

### Menus types
- « Enregistrer comme menu type » (responsable restauration uniquement) : nom + note + les
  entrées et plats des 14 services. Ni chefs, ni dates, ni nombre de repas.
- « Charger un menu type » (case sous le titre de l'écran Menu) **écrase tout le menu** de la
  semaine — décision du 08/12/2026, plus de choix « remplir les cases vides ». Une recette qui
  n'existe plus laisse la case **vide** et est listée dans le bilan (« Houmous — recette
  supprimée ») ; jamais de remplacement par un titre approchant.
- Les recettes d'un menu type se changent dans l'écran Menus types (clic sur l'entrée ou le plat).
- Charger un menu type **remplit le menu, rien de plus** : la validation (fiches, allergènes)
  passe par l'étape 2 comme d'habitude.

## Écran « Besoins » (étape 3)
Colonnes reprises de l'outil actuel : Ingrédient · Unité · Besoin semaine en cours (dès …) ·
Besoin semaine préparée · Stock de sécurité · Stock compté · Stock projeté · **Besoin urgent** ·
À commander (calculé) · **Qté forcée** · À COMMANDER (effectif) · Fiches concernées.
- Les quantités forcées **survivent** aux recalculs et aux synchronisations du comptage ; dans
  l'outil cible elles gardent motif, auteur et date.
- Un ingrédient non compté apparaît en gris : « à commander » = besoin de la semaine préparée seul.
- Un commentaire laissé au comptage (« DLC courte »…) apparaît en **post-it** sur la ligne.
- Toute valeur inconnue s'affiche « ? » avec la raison (R11), jamais 0.

## Écran « Liste de courses » (étape 4) — interactive
- **Cocher un fournisseur range la ligne** tout de suite dans la section de ce fournisseur, à sa
  place alphabétique ; une seule case par ligne. Décocher la seule case → section **« À classer »**.
- Champ de **recherche** : les lignes trouvées sont surlignées et la vue saute à la première.
- Case « ✓ acheté / déjà en stock » : la ligne sort des bons fournisseurs.
- Le choix du fournisseur est mémorisé pour les semaines suivantes.
- Deux coches rapprochées ne doivent jamais déplacer la mauvaise ligne (défaut corrigé le 07/12).

## Écran « Comptage » (mobile, étape 2c)
Repris de l'appli de comptage v3 (23/10/2026) :
- Onglets par **zone** avec compteur « comptés / à compter » ; recherche ; « Tout afficher » ou
  seulement les ingrédients utiles (besoin de la semaine + reste de la semaine en cours + sécurité).
- Carte par ingrédient : saisie centrée, bascule **« en boîtes / en kg »** (le poids de boîte est
  mémorisé dans le référentiel), bouton **« Épuisé »** (un vrai zéro), verdict « ✔ couvre le
  besoin / ⚠ manque x », rappel « besoin · dernier comptage · sécurité ».
- Commentaire en puces (DLC courte · Abîmé / à jeter · Mal rangé · Entamé) + texte libre.
- **Hors ligne** : chaque saisie est gardée sur l'appareil jusqu'à la synchronisation.
- **Synchroniser fusionne** : seules les lignes saisies sont remplacées ou ajoutées, le reste du
  comptage est conservé (incident du 23/10/2026 : un inventaire entier effacé par des synchros
  répétées). Remise à zéro uniquement à la création de la semaine suivante.
- Aucun prénom nulle part.
- Cible (07/11/2026) : **scan d'étiquette d'étagère NFC**, avec QR imprimé en secours (iPhone,
  ordinateur). Prérequis : zones remplies, une unité par ingrédient, identifiants d'ingrédients.

## Impressions (étape 8)
- Fenêtre à cases à cocher : « Menu + Allergènes » et chacune des 14 fiches, « Tout cocher ».
- **Une feuille par recette**, titre de la recette en haut de page : un service à deux recettes
  est coupé à la 2e recette.
- L'encadré **« Reste(s) à passer / Retour(s) cuisinier(ère) »** est répété sous **chaque** recette.
- Bloc **Salade / Œufs** sous l'en-tête de la fiche (salade 1 pour 12 un service par jour ;
  œufs 0,7 par végétarien au dîner).
- Petites quantités lisibles : dixième à partir de 1, millième en dessous ; « 26 pièces » et non
  « 26,0 ».
- En attente : ligne hygiène PMS au bas de chaque fiche (voir `00-vision.md`).
- Souhait à l'étude : chaque fiche sur **une seule page** tout en restant lisible.

## Bibliothèque de recettes
- Statut **brouillon / validée** (qui, quand) ; seules les validées vont au menu.
- Saisie d'une recette : import d'un Google Doc au gabarit (aujourd'hui) ; cible : formulaire
  avec régime, **14 allergènes à réponse obligatoire** (pas de NON par défaut) et, pour chaque
  ingrédient, sa **base** (tous / végétariens / VSG) : c'est tout ce qu'il faut pour calculer
  les quantités VSG (pas de texte de dérivation, décision du 08/12/2026).
- Une modification d'ingrédient (nom, unité, fournisseur) vaut pour **toutes les recettes**
  (identifiants stables) ; la liste des ingrédients se trie par colonne.
- Demande du 07/12/2026 : produire les fiches à importer depuis une recette existante (skill
  Claude « recette-bibliotheque », ébauche v0).

## Écran « Santé du système »
Ce qui va et ce qui ne va pas, visible sans ouvrir d'onglet caché : dernière lecture KBS2,
dernier comptage, ROTA du mois collée ou non, fournisseurs sans e-mail ou téléphone, ingrédients
sans fournisseur / sans zone / sans unité unique, alertes envoyées. Une alerte ne passe **pas**
par le canal susceptible d'être en panne (l'e-mail d'alerte du matin ne partait plus depuis le
09/10/2026 sans que personne le sache).

## Nouvelle semaine
Plus de duplication de fichier : « Créer la semaine suivante » crée une ligne `semaines`
(date + 7 jours, profil standard), remet le suivi et le comptage à zéro, remet le point de départ
du reste à **lundi midi**, et reprend la semaine précédente comme référence.
**Par défaut le menu de la semaine précédente est copié** (entrées et plats ; ni chefs, ni
nombres de repas, ni thèmes) — décision du 08/12/2026. On le modifie ensuite case par case, ou
on charge un menu type, qui écrase tout. Mêmes règles qu'un menu type : recette disparue laissée
vide et listée, rien n'arrive validé (`app/Services/MenusTypes.php`).

## Plusieurs semaines en parallèle (demande du 08/12/2026)
On prépare souvent la semaine N+2 pendant que N est servie et que N+1 est en commandes.
L'outil ne travaille donc pas sur « la » semaine en cours mais sur une **semaine choisie** :

- un sélecteur « Semaine travaillée » dans le menu latéral, valable pour tous les écrans
  (menu, repas et chefs, inventaire, besoins, commandes, impressions) ;
- un écran « Semaines » qui montre côte à côte les semaines ouvertes avec leur état
  (en service · en préparation · menu en cours · pas commencée), leur avancement dans le cycle
  et leur prochaine étape ; un clic choisit la semaine travaillée ;
- « Créer la semaine » peut viser n'importe quelle semaine future, pas seulement la suivante
  (ex. préparer le nouvel an avec un menu type pendant que décembre tourne).

Points d'attention :
- l'inventaire et le besoin net n'ont de sens que pour la semaine qui suit la semaine servie :
  pour une semaine plus lointaine, l'écran Besoins affiche le besoin brut et indique que le
  stock n'est pas encore déduit (jamais un faux « à commander ») ;
- une semaine à cheval sur deux mois demande les deux ROTA ; l'écran le signale tant que la
  seconde n'est pas collée ;
- le choix de la semaine est mémorisé par utilisateur.

## Écran « Repas et chefs » (décisions du 08/12/2026)
- Nombre de repas lu dans KBS2 par jour et service ; le chiffre KBS reste affiché **tel quel**.
- **Marge de sécurité** paramétrable : aucune, en **pourcentage** ou **par tranche** de couverts
  (ex. +2 par tranche de 20). Elle ne sert qu'au calcul des quantités (fiches, besoins, courses),
  appliquée au total et au VSG séparément (`app/Services/MargeRepas.php`, R1/R2).
- **Chefs relus automatiquement 2 fois par jour** dans la ROTA (heures réglables), bouton
  « Mettre à jour maintenant ». Chaque changement est affiché ; si la fiche du service est déjà
  imprimée, Popote dit de la réimprimer ou de corriger le nom à la main (R10).

## Écran « Fournisseurs » (ouvert depuis Commandes)
Bouton « Gérer les fournisseurs » de l'écran Commandes. Par fournisseur : mode de commande
(liste PDF à cocher, SMS + QR, bon PDF + brouillon Gmail, bon PDF, manuel), ordre de passage,
contact, heure limite de commande, jour de livraison ; produits et conditionnements (désignations
non reliées à un ingrédient en rouge) ; import d'un cadencier ; liste PDF. « Sans fournisseur »
a sa propre case dans Commandes.

## Impressions
Bouton **« Imprimer la journée »** sous chaque jour du Menu. Le dossier de secours est
**enregistré directement sur le Google Drive** (menu, allergènes, fiches) à chaque validation.

## Écran « Maintenance / Dev » (réservé au développeur)
Production / test (copier la production vers le test, passer le test en production si tous les
tests sont au vert), sauvegardes, outils sur les données (fusionner deux ingrédients, changer une
unité, contrôle de cohérence, régénérer un dossier de secours), imports et connexions (Sheets,
KBS2, Drive, Gmail), journal technique.

## Reporté
Écran d'achats permanents (abandonné), calcul du petit-déjeuner, utilisateurs et droits.
