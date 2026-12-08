# ADR-009 — Comptage des stocks par scan : étiquettes NFC avec QR de secours

**Statut : décidé le 07/11/2026** (cahier des charges arrêté avec Joseph, page Notion
« Identifiants stables, menus types et comptage par scan — pour l'outil cible », section 4).
Mise en œuvre prévue **avec l'outil cible**, pas dans l'outil Sheets actuel.

## Contexte

Aujourd'hui on cherche chaque ingrédient dans une liste (zones en onglets + recherche). Le
but : scanner l'endroit où il est rangé et saisir la quantité. Voir `docs/07-appli-comptage.md`.

## Options

| | A. Code-barres du fabricant (EAN) | B. Étiquette maison sur l'étagère |
|---|---|---|
| Pour | Déjà sur les produits | Marche pour le vrac, le frais, les bottes ; une étiquette par ingrédient, stable |
| Contre | Un ingrédient = des dizaines d'EAN ; **vrac, fruits et légumes, bottes n'en ont pas** — l'essentiel du stock | À imprimer et tenir à jour |

**B retenue : l'étiquette va sur l'étagère, pas sur le produit.** On scanne l'emplacement,
on saisit la quantité — ce qui permet de compter un sac de riz entamé ou une caisse de carottes.

Pour le support de l'étiquette B :

| Condition réelle | QR (appareil photo) | NFC (puce) |
|---|---|---|
| Entrée en chambre froide | ⛔ buée sur l'objectif plusieurs minutes | ✅ pas d'optique |
| Faible éclairage | ⚠️ lampe, à une main | ✅ |
| Étiquette grasse, humide, givrée | ⛔ à essuyer | ✅ lit à travers |
| Gants | ⚠️ viser, cadrer | ✅ poser le téléphone |
| Étagère inox | ✅ | ⚠️ étiquettes **on-metal** obligatoires |
| iPhone | ✅ | ⛔ impossible depuis une page web (Web NFC = Chrome Android seulement) |
| Coût ≈ 190 ingrédients | ✅ quasi nul | ⚠️ 100 à 150 € d'étiquettes on-metal |
| Pose | ✅ une planche imprimée | ⚠️ programmer les puces une par une (une soirée) |
| Froid | ⚠️ synthétique ou plastifié | ⚠️ puce OK à −25 °C, colle froid ou fixation mécanique |

## Décision

- **NFC on-metal**, avec **le même identifiant imprimé en QR** sur l'étiquette.
- L'appli tente le NFC ; si l'appareil ne sait pas (iPhone, ordinateur), elle bascule sur
  l'appareil photo. Le support n'engage rien côté données : **un identifiant d'emplacement**,
  lu de deux façons.
- La recherche et les onglets de zones restent : le scan accélère, il ne remplace pas.

## Conséquences

- Table `emplacements` (`zone_id`, `ingredient_id`, `ordre`, `code` d'étiquette, `nfc_uid`) — voir
  `docs/07-appli-comptage.md` § 3.
- **Prérequis, dans l'ordre** : zones remplies (vides sur les 188 lignes au 26/10) → une unité
  canonique par ingrédient → référentiel nettoyé et identifiants attribués → étiquettes.
- Écran gestionnaire pour imprimer la planche QR et suivre la programmation des puces.
- Achat d'étiquettes on-metal à budgéter (**À VÉRIFIER** : devis, fixation adaptée au froid).

## À vérifier avant d'acheter

- Part d'Android dans les téléphones qui comptent (sinon le NFC ne sert qu'à une minorité).
- Type d'étagères (inox ou non) en réserve et en chambre froide.
- Qui pose, programme et entretient les étiquettes.
