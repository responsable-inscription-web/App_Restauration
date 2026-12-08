# ADR-002 — Nombre de repas lu directement dans KBS2

**Statut : proposé — priorité remontée le 07/11/2026 (premier lot technique après le socle)**

## Contexte

Le nombre de repas est la donnée la plus structurante de l'outil : il fixe toutes les
quantités des fiches, les besoins, la liste de courses et les permanents
proportionnels. Il passe aujourd'hui par une chaîne manuelle :

export PDF « Nombre de repas entre deux dates » depuis KBS2 → dépôt dans le dossier Drive
« 📥 Repas KBS (PDF) » → conversion PDF → Google Doc → **6 découpages** essayés →
contrôle par les trois totaux du pied de page → onglet `_Repas KBS` de la bibliothèque →
bouton 2b vers le fichier semaine.

Limites connues :

- le contrôle par les totaux **ne détecte pas un décalage de dates** ;
- **panne du 04/11/2026** : un simple changement d'imprimante PDF (« Microsoft Print to
  PDF » au lieu de « Enregistrer au format PDF ») a produit des PDF sans couche texte.
  L'import des repas de **tout novembre** a été bloqué ;
- la mémoire des PDF déjà lus vit dans une propriété de script plafonnée à 9 Ko
  (un import s'est déjà arrêté au-delà d'environ 90 PDF) ;
- l'outil bénévolat lit le même dossier avec son propre parseur : toute évolution du
  PDF casse deux outils.

## Décision proposée

L'outil cible lit le nombre de repas **directement dans KBS2**, sans PDF. Les chiffres
lus sont mis en cache dans `repas_prevus` (jour, service, total, végétarien, VSG) avec
leur **date et heure de lecture, affichées à l'écran**. Une lecture impossible affiche
« inconnu », jamais 0 (règle « jamais de zéro silencieux »).

Règles métier reprises de l'outil actuel :

- VSG = « Végétarien sans gluten » + « Végétalien sans gluten » de KBS (doublon de KBS) ;
- végétarien = total − VSG (personne ne passe entre les mailles) ;
- petit-déjeuner : seul le total est repris.

## Options d'accès (à trancher avec l'administrateur de KBS2)

| Option | Pour | Contre |
|---|---|---|
| **A. Compte MariaDB en lecture seule** sur les tables de KBS2 | même serveur, temps réel, rien à développer côté KBS2 | dépend du schéma interne de KBS2 : une évolution de KBS2 peut casser la requête sans prévenir |
| **B. Point d'API dans KBS2** (contrôleur CodeIgniter qui renvoie les chiffres en JSON) | contrat stable, KBS2 reste maître de son schéma | développement dans KBS2, à faire et à maintenir |
| **C. Export planifié** (CSV déposé chaque nuit) | découplé | données vieilles d'un jour, une tâche de plus à surveiller |

Préférence de maquette : **B**, ou **A avec une vue SQL dédiée** créée dans KBS2 (le
contrat devient la vue, pas les tables). À confirmer.

## Questions à poser à l'administrateur de KBS2

1. Qui administre KBS2 et le Synology, et qui peut créer un compte ou une vue ?
2. Version de MariaDB et de PHP de KBS2 (voir aussi ADR-001).
3. Dans quelles tables vivent les inscriptions, les régimes et les repas par jour ?
   Le calcul « Nombre de repas entre deux dates » est-il une requête réutilisable ?
4. Les régimes « végétarien SG » et « végétalien SG » peuvent-ils être fusionnés côté
   KBS2, ou faut-il garder la fusion dans l'outil ?
5. Le chiffre affiché est-il « inscrits » ou « prévus » (majoration) ? Aujourd'hui la
   majoration se fait dans le classeur semaine (lignes 34 et 37 de « Nombre de repas »).
6. À quelle fréquence les inscriptions changent-elles dans la semaine ? (fixe la durée
   de validité du cache)
7. Un compte en lecture seule ou une vue est-il acceptable côté RGPD (données
   nominatives non nécessaires : on ne lit que des comptes) ?
8. L'outil bénévolat (« Pôle Restaurant — Bénévoles ») pourrait-il lire la même source,
   pour supprimer la dépendance au dossier PDF ?

## En attendant

La chaîne PDF reste en service. Consigne à diffuser : **exporter avec « Enregistrer au
format PDF », jamais « Microsoft Print to PDF »**. Les chiffres montrent la date du
dernier export KBS utilisé (O2 de « Nombre de repas »).
