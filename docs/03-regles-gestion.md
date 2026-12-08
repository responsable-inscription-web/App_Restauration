# Règles de gestion

> Mis à jour le 08/12/2026. Sources : documentation Notion DSI, cahier des charges du 07/11/2026,
> journaux d'évolution de l'outil Sheets (20/10, 21/10, 23/10, 26/10, 07-08/12/2026).
> Implémentation : `app/Services/`. Un service marqué « à créer » n'existe pas encore dans le dépôt.

| # | Règle | Service |
|---|---|---|
| R1 | Nombre de repas par jour et service ; VSG = « végétarien SG » + « végétalien SG » de KBS (fusionnés) ; végétarien = total − VSG ; date et heure de lecture affichées ; le chiffre KBS est affiché tel quel, la **marge de sécurité** (aucune / pourcentage / par tranche) ne s'applique qu'au calcul | `NombreRepas`, `MargeRepas` (implémentée) |
| R2 | Quantité = portion par personne × repas du service **après marge** (R1), **multiplicateur choisi par ligne** : total, végétariens (hors VSG) ou VSG (voir R12) ; g→kg ÷1000, cl→L ÷100 ; affichage au dixième à partir de 1, au millième en dessous | `QuantitesFiche` |
| R3 | Salade 1 pour 12, arrondi supérieur, un service par jour en alternance midi / soir ; pain un dîner sur deux (simple consigne) ; œufs 0,7 par végétarien au dîner | `Accompagnements` |
| R4 | Menu aléatoire : cases vides seulement, pas de doublon dans la semaine, évite la semaine précédente, ≈ 15 % repas complet (le **Type** de recette sert ici) ; plus de thème par origine (pays supprimés le 08/12/2026) | `TirageMenu` |
| R5 | Allergènes du service = union des allergènes de ses recettes ; **recette non validée refusée** ; recréer une seule fiche met à jour les allergènes de ce seul service | `Allergenes` |
| R6 | **Besoin net** — voir ci-dessous | `CalculBesoins` |
| R7 | Liste de courses par fournisseur, sections dans l'ordre du référentiel fournisseurs (= ordre de commande), « À classer » à la fin ; articles permanents fixes ou proportionnels à un service ; coût estimé | `ListeCourses` |
| R8 | Bons de commande — voir ci-dessous | `BonCommande` |
| R9 | Dossier de secours : menu, allergènes, 14 fiches, liste de courses en PDF à chaque validation, enregistré directement sur le Google Drive (`secours.dossier_drive`, ADR-001 § 6) | `DossierSecours` |
| R10 | Chefs de chaque service lus dans la ROTA mensuelle (« Chef cuisine du déjeuner / du dîner ») ; semaine à cheval sur deux mois = deux fichiers ; service sans chef signalé ; **relecture automatique 2 fois par jour** + « Mettre à jour maintenant », changements journalisés, alerte si la fiche est déjà imprimée | `ChefsRota` (changements, prochaine relecture implémentés), `php spark rota:relire` |
| R11 | **Jamais de zéro silencieux** — voir ci-dessous | tous |
| R12 | **Versions sans gluten / vegan : le bon calcul** — voir ci-dessous | `QuantitesFiche` (à créer) |
| R13 | **Arrondi aux conditionnements d'achat** — voir ci-dessous | `Conditionnements` (à créer) |
| R14 | **Menus types et copie du menu** — voir ci-dessous | `MenusTypes` (implémenté) |
| R15 | **Comptage : la synchronisation fusionne**, elle n'efface jamais | `Comptage` (contrôleur) |
| R16 | **Suivi de la semaine** : chaque étape enregistre horodatage et détail ; jamais bloquant ; remis à zéro par la nouvelle semaine | à créer |
| R17 | **Écran de santé** : alertes visibles hors du canal surveillé | `SanteSysteme` (à créer) |
| R18 | **Profil « gros événement »** : à définir avec le responsable restauration | — |

## R6 — Besoin net (implémentée, `app/Services/CalculBesoins.php`)

Reprend la pratique de l'outil actuel depuis le 20/10/2026 : le calcul se fait le vendredi, la
production du week-end est déjà sortie du stock. Le **reste à consommer** de la semaine en cours
se compte **à partir d'un service choisi**, inclus (défaut **lundi midi**, `Lu|M`), réglable jour
par jour et midi / soir. Le même réglage sert à l'écran de comptage.

Entrées : besoins de la semaine N, besoins par service de la semaine en cours (N-1), point de
départ « à partir de », stock de sécurité, stock compté, quantités forcées, unités.

- consommation restante = besoins des services de N-1 **à partir du service choisi**
- stock projeté au début de N = max(0 ; compté − consommation restante)
- besoin urgent = max(0 ; consommation restante − compté)
- à commander = max(0 ; besoin N + sécurité − stock projeté)
- ingrédient **non compté** : à commander = besoin N (pas de double achat), affiché en gris
- unités comptables (pièces, cubes, tiges, gousses) : « à commander » et « urgent » arrondis à l'entier supérieur
- quantité forcée : remplace « à commander » (jamais arrondie), avec motif, auteur et date ;
  elle survit aux recalculs et aux synchronisations du comptage
- point de départ invalide : **refusé** (pas de repli silencieux sur le défaut)

Aide au réglage : `depuisPourInventaire()` propose le premier service pas encore en production
au moment du comptage (prépa du déjeuner à partir de 10 h, du dîner à partir de 16 h — horaires
des missions ROTA, **À VÉRIFIER**). L'utilisateur garde la main.

Exemple (calcul le vendredi, reste dès lundi midi) : 12 kg de riz comptés, 7 kg encore à servir
de lundi midi à jeudi soir, besoin N 20 kg, sécurité 3 kg → projeté 5 kg → **à commander 18 kg**.

## R8 — Bons de commande

| Fournisseur | Sortie | Règle |
|---|---|---|
| Drive - Hyper U | PDF à cocher (5) | lignes cochées pour ce fournisseur et non marquées « acheté », ordre alphabétique, ajusté en largeur, plusieurs pages acceptées ; pas d'e-mail |
| Mme Ledru | SMS (6) | texte prêt à copier + lien `sms:` + QR `SMSTO:` ; **caractères GSM-7 uniquement** (un tiret cadratin fait passer un SMS de 160 à 70 caractères : 8 articles = 5 SMS au lieu de 2) ; formulation retenue « Bonjour, Voici la commande pour jeudi : … Merci beaucoup ! Gyaltsen » ; pas d'envoi SMS payant |
| Cadencier - Hyper U | bon du magasin (7) + brouillon d'e-mail (7b) | quantités d'un même produit **additionnées** ; produit sans correspondance signalé (à passer sur le Drive) ; **brouillon** prérempli avec le PDF, relu et envoyé par l'utilisateur, jamais d'envoi direct |
| Autres (Promocash, Biocoop, Manjushri…) | à la main aujourd'hui | cible : bon PDF générique par fournisseur |

Communs : signature « Gyaltsèn — Centre de Méditation Kadampa » (sauf SMS, voir ci-dessus) ;
la **date de la semaine est contrôlée** avant 6 et 7 (absente → alerte, rien n'est écrit) ;
quantité entière d'une unité comptée affichée « 26 pièces », pas « 26,0 ».

À VÉRIFIER : le correctif SMS GSM-7 du 26/10/2026 était écrit mais pas déployé à cette date ;
comment les SMS concaténés s'affichent chez Mme Ledru.

## R11 — Jamais de zéro silencieux

Principe d'architecture, né de trois pannes réelles en trois semaines (articles permanents à zéro,
totaux du PDF KBS lus de travers, `COUNTIF` à 0 en locale française), puis d'une quatrième en
novembre (PDF sans couche texte, repas de tout le mois bloqués).

- Tout calcul qui manque d'une donnée rend **« inconnu »** et l'affiche avec sa raison, jamais une
  valeur plausible. Un zéro est toujours un vrai zéro.
- Une case de comptage vide n'est **pas** « épuisé » : « Épuisé » est un geste explicite.
- Dans `CalculBesoins` : besoin inconnu → « à commander » inconnu ; comptage vide → non compté ;
  sécurité absente → 0 **avec alerte** `securite_inconnue` (au 26/10/2026 la colonne était vide
  sur les 188 lignes). Une quantité forcée l'emporte, l'alerte reste visible.
- Un réglage invalide est refusé, jamais remplacé en silence par une valeur par défaut.
- Un fournisseur introuvable arrête l'étape avec un message (plus d'adresse « de secours »).

## R12 — Versions sans gluten / vegan : le bon calcul

Règle du pôle : « trois versions, une seule production ». Décision du 08/12/2026 (soir) :
**pas de texte de dérivation** sur la fiche (ni encadré, ni phase « DÉRIVATION VSG ») ; on fait
**juste le bon calcul** des quantités.

- Chaque ligne d'ingrédient porte une **base** : total (`$F$3` dans les Sheets), végétariens hors
  VSG (`$D$4`) ou VSG (`$D$3`). L'ingrédient non VSG est sur « végétariens », son remplaçant sur
  « VSG ». La fiche imprimée montre les colonnes Standard et VSG avec leurs quantités.
- Les nombres viennent de R1 **après marge** : total et VSG margés séparément, végétariens =
  total − VSG.
- Les substitutions entre ingrédients (`ingredient_substitutions`) servent seulement à
  **proposer** le remplaçant VSG quand on saisit une recette ; elles ne produisent aucun texte.
- Décision du 07/12/2026 : aucune substitution pour la sauce soja, la béchamel et le miel ; une
  garniture retirée pour les VSG l'est sans remplaçant.
- Alerte « service sans option VSG » : si l'entrée et le plat contiennent gluten, lait ou œufs
  sans aucune ligne en base VSG, le tableau de bord le signale avant la validation.

À VÉRIFIER : 8 fiches restent sans version VSG fiable au 08/12/2026 (Nouilles sautées, Riz
cantonnais, Rouleaux de printemps, Curry vert, Houmous, Gratin végan, Lasagnes d'été, Salade
complète).

## R13 — Arrondi aux conditionnements d'achat

- **Une unité de référence par ingrédient** (appliqué dans la bibliothèque le 08/12/2026 : 175
  noms, une unité chacun), plus un **facteur par conditionnement fournisseur**.
- « 26,2 L de lait de coco » devient « 5 cartons de 6 × 1 L (30 L) » ; l'écart part en stock.
- Le poids de boîte saisi au comptage (« en boîtes ») alimente le conditionnement.
- Une quantité forcée n'est pas arrondie.

## R14 — Menus types et copie du menu (`app/Services/MenusTypes.php`)

- Contenu : nom, note, entrées et plats des 14 services ; stockés en **identifiant de recette +
  titre** (le titre sert de secours et de message quand la recette a disparu).
- **Nouvelle semaine** : par défaut, **copie du menu de la semaine précédente** (entrées et plats
  seulement ; ni chefs, ni nombres de repas, ni thèmes). Décision du 08/12/2026, 23:20.
- **Charger un menu type écrase tout le menu** de la semaine (plus de choix « remplir les
  vides »). Décision du 08/12/2026, 23:20.
- Recette disparue, non validée ou sans identifiant : case laissée **vide** et listée dans le
  bilan ; jamais de titre approchant.
- Rien n'arrive « déjà validé » : la validation passe par l'étape 2.
- Les recettes d'un menu type se modifient dans l'écran Menus types. Écriture réservée au
  responsable restauration ; pas de limite de nombre.

## R15 — Comptage

- La synchronisation **fusionne** : une ligne envoyée remplace la ligne du même ingrédient, une
  nouvelle est ajoutée, les autres ne bougent pas ; verrou si deux appareils synchronisent ensemble.
- Sans nouveau commentaire, l'ancien reste.
- Remise à zéro uniquement par la création de la semaine suivante.
- Saisies conservées sur l'appareil jusqu'à la synchronisation réussie.

## R17 — Écran de santé

- Les erreurs ne restent pas dans un journal que personne n'ouvre.
- Une alerte ne passe pas par le canal susceptible d'être en panne.
- Contrôles minimum : fraîcheur de la lecture KBS2, ROTA du mois présente, services sans chef,
  ingrédients sans fournisseur / sans zone / à deux unités, fournisseurs sans moyen de commande,
  dernier comptage.

## R10 — Relecture automatique de la ROTA (décision du 08/12/2026)

- `php spark rota:relire` est lancé chaque heure par la tâche planifiée du serveur ; il ne relit
  qu'aux heures du paramètre `rota.relecture_heures` (2 par jour, ex. « 07:00,13:00 », à fixer avec
  le responsable). `--maintenant` = bouton « Mettre à jour maintenant ».
- Chaque différence est enregistrée dans `chefs_changements` (ancien, nouveau, date) ; si la fiche
  du service est déjà imprimée (`services.fiche_imprimee_le`), l'alerte dit « réimprimer ou
  corriger à la main ».
- Une relecture en échec n'efface aucun chef : l'écran Santé affiche la dernière relecture réussie
  (R11).

## Marge de sécurité sur le nombre de repas (décision du 08/12/2026)

| Mode | Paramètres | Exemple (52 couverts) |
|---|---|---|
| aucune | — | 52 |
| pourcentage | `repas.marge_pourcentage` (0-100) | 10 % → 58 (arrondi au couvert supérieur) |
| tranche | `repas.marge_taille`, `repas.marge_ajout` | +2 par tranche de 20 commencée → 58 |

Le chiffre KBS reste affiché ; la marge s'applique au total et au VSG séparément ; un nombre
inconnu reste inconnu ; un réglage invalide est refusé (R11). Tests : `tests/unit/MargeRepasTest.php`.
