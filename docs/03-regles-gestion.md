# Règles de gestion

Reprises de la documentation Notion (sections 4). Implémentation : `app/Services/`.

| # | Règle | Service |
|---|---|---|
| R1 | Nombre de repas par jour et service ; VSG = « végétarien SG » + « végétalien SG » de KBS ; végétarien = total − VSG | `NombreRepas` |
| R2 | Quantité = portion par personne × repas prévus du service ; g→kg ÷1000, cl→L ÷100 | `QuantitesFiche` |
| R3 | Salade 1 pour 12, arrondi supérieur, un service par jour en alternance (parité de semaine) ; pain les dîners sans salade | `Accompagnements` |
| R4 | Menu aléatoire : cases vides seulement, pas de doublon dans la semaine, évite la semaine précédente, ≈15 % repas complet, thème par origine | `TirageMenu` |
| R5 | Allergènes du service = union des allergènes des recettes ; **recette non validée refusée** | `Allergenes` |
| R6 | **Besoin net (règle cible)** — voir ci-dessous | `CalculBesoins` |
| R7 | Liste de courses par fournisseur, articles permanents fixes ou proportionnels, coût estimé | `ListeCourses` |
| R8 | Bons de commande par fournisseur (PDF + e-mail, SMS, manuel) ; livraison = vendredi J0 | `BonCommande` |
| R10 | Chefs de chaque service lus dans la ROTA mensuelle (missions « Chef cuisine du déjeuner / du dîner ») ; semaine à cheval sur deux mois = deux fichiers | `ChefsRota` |
| R9 | Dossier de secours : menu, allergènes, 14 fiches, liste de courses en PDF à chaque validation | `DossierSecours` |

## R6 — Besoin net (règle cible, remplace la règle « du samedi »)

Entrées : besoin de la semaine N, stock de sécurité, stock compté et **date/heure de
l'inventaire**, services de N-1 encore à servir **après** l'inventaire, quantité forcée.

- consommation restante = besoins des services de N-1 postérieurs à l'inventaire
- stock projeté au début de N = max(0 ; compté − consommation restante)
- besoin urgent = max(0 ; consommation restante − compté)
- à commander = max(0 ; besoin N + sécurité − stock projeté)
- ingrédient **non compté** : à commander = besoin N (pas de double achat)
- unités comptables (pièces, cubes, tiges, gousses) : « à commander » et « urgent » arrondis à l'entier supérieur
- quantité forcée : remplace « à commander » (jamais arrondie), avec motif, auteur et date

Exemple (inventaire le jeudi à 20h30, après le dîner : plus aucun service de N-1 à servir) : compté 12 kg, besoin N 20 kg, sécurité 3 kg → à commander 11 kg.
