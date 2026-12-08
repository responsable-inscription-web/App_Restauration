# ADR-004 — Chefs de cuisine lus dans la ROTA

**Statut : accepté pour la maquette (24/09/2026), relecture automatique ajoutée le 08/12/2026**

## Contexte
Le nom du chef de chaque service vient de la **ROTA mensuelle** (un classeur Google Sheets
par mois, propriétaire rota@kadampafrance.org). Missions concernées :
« Chef cuisine du déjeuner » (10h-14h) et « Chef cuisine du dîner » (16h-20h).
La ROTA contient un tableau dépivoté : Pôle · Groupe · Mission · Créneau · Durée · Date ·
Bénévole · N° semaine.

## Difficultés
- Un fichier par mois : la source change chaque mois.
- La semaine de production (vendredi → jeudi) peut chevaucher deux mois → deux fichiers.
- La ROTA découpe en semaines du lundi au dimanche.

## Aujourd'hui
Le lien de l'IMPORTRANGE (ligne CHEF du Menu) est changé **à la main chaque mois**, dans le
fichier semaine, quand une nouvelle ROTA est créée.

## Décision
Service `ChefsRota` : pour chaque date de la semaine, lire le ou les fichiers ROTA des mois
concernés (tableau dépivoté, API Google Sheets en lecture seule), filtrer les deux missions
« Chef cuisine », remplir `services.chef`. Les identifiants des fichiers ROTA par mois sont
stockés dans une table `sources_rota (annee, mois, fichier_id)`.
**Chaque mois, à la création de la nouvelle ROTA, le gestionnaire colle son lien dans l'écran
`/rota`** ; l'outil en extrait l'identifiant et relit les chefs des semaines concernées.
Le tableau de bord signale une semaine dont un des mois n'a pas de ROTA enregistrée.
Ce qui n'est pas trouvé reste vide et est signalé sur le tableau de bord.

## Relecture automatique (décision du 08/12/2026)
Les chefs sont relus **2 fois par jour** (heures dans `rota.relecture_heures`) par la commande
planifiée `php spark rota:relire`, plus un bouton « Mettre à jour maintenant » dans l'écran
Repas et chefs. Chaque changement est journalisé (`chefs_changements`) et affiché ; si la fiche
du service est déjà imprimée, Popote dit de la réimprimer ou de corriger le nom à la main.
Le lien de la ROTA reste à coller une fois par mois. Règles testées :
`ChefsRota::changements()` et `ChefsRota::prochaineRelecture()`.

## À terme
Source commune avec le projet ROTA (base partagée) plutôt qu'un fichier par mois.
