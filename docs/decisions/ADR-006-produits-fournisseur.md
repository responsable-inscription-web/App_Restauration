# ADR-006 — Produits fournisseur et conditionnements

**Statut : accepté (cahier des charges du 07/11/2026)**

## Contexte
Le bon « Fruits & Légumes Hyper U » suit le cadencier fourni par Hyper U (101 produits avec
conditionnement, octobre 2026). L'ingrédient correspondant est écrit à la main en colonne K, nom
contre nom. Au 26/10/2026, 28 des 34 correspondances étaient inertes faute de fournisseur coché.
Les conditionnements d'achat ne sont nulle part : « 26,2 L » part tel quel.

## Décision
Nouvelle entité `produits_fournisseur` : ce que le fournisseur vend, relié à un ingrédient.

| Champ | Exemple |
|---|---|
| ingrédient | Carotte (unité canonique kg) |
| fournisseur | Cadencier - Hyper U |
| désignation, référence | « Carotte vrac kg », code article du cadencier |
| EAN | optionnel (le vrac et le frais n'en ont pas) |
| conditionnement + facteur | « par 12 kg », facteur 12 ; « carton 6 × 1 L », facteur 6 |
| prix TTC d'un conditionnement + date de relevé | |
| par défaut | le produit retenu pour cet ingrédient chez ce fournisseur |

- La commande se calcule en unité canonique, puis s'arrondit au conditionnement :
  `nb_conditionnements = plafond(besoin ÷ facteur)` ; l'écart part en stock.
- `facteur` NULL : pas d'arrondi, la ligne part en unité canonique et le signale (ADR-007).
- `commande_lignes` garde le produit, le nombre de conditionnements et le prix connu ce jour-là.

## Fournisseurs et modes de commande (état au 08/12/2026)

| Fournisseur | Mode | Ce que fait l'outil |
|---|---|---|
| Drive - Hyper U | `liste_pdf` | Liste PDF à cocher ; commande passée en ligne par l'équipe, pas d'e-mail |
| Mme Ledru | `sms` | Texte + lien `sms:` + QR SMSTO ; pas d'envoi SMS payant |
| Cadencier - Hyper U | `brouillon_email_pdf` | Bon PDF + brouillon d'e-mail relu et envoyé par l'utilisateur (plus d'envoi direct) |
| Promocash, Manjushri | `manuel` | Section de la liste ; bon PDF générique possible |

Ordre de passage le vendredi : Drive, Mme Ledru, cadencier (`ordre_commande`). Délai et heure limite
par fournisseur : **À COMPLÉTER** (exemple noté : Hyper U la veille avant 12 h — à confirmer).

## Conséquences
- La colonne K et sa vérification visuelle (italique) disparaissent.
- L'affectation d'un ingrédient à un fournisseur reste **manuelle** (décision du 20/10/2026), mais
  se fait une fois, à la création du produit.
