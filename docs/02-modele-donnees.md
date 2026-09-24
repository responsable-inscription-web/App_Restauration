# Modèle de données

```mermaid
erDiagram
  FOURNISSEURS ||--o{ INGREDIENTS : "fournit"
  INGREDIENTS ||--o{ RECETTE_INGREDIENTS : ""
  RECETTES ||--o{ RECETTE_INGREDIENTS : "compose"
  RECETTES ||--o{ RECETTE_PHASES : "se prépare"
  RECETTES }o--o{ ALLERGENES : "contient"
  SEMAINES ||--o{ SERVICES : "14 services"
  SERVICES ||--o{ SERVICE_RECETTES : ""
  RECETTES ||--o{ SERVICE_RECETTES : "servie"
  SEMAINES ||--o{ INVENTAIRES : ""
  INVENTAIRES ||--o{ INVENTAIRE_LIGNES : ""
  SEMAINES ||--o{ QUANTITES_FORCEES : ""
  SEMAINES ||--o{ COMMANDES : ""
  FOURNISSEURS ||--o{ COMMANDES : ""
  COMMANDES ||--o{ COMMANDE_LIGNES : ""

  RECETTES {
    int id PK
    string titre
    enum type "entree, plat, repas_complet"
    enum regime "vegan, vegetarien"
    string origine "France, Italie, Inde..."
    enum statut "brouillon, validee"
    int valide_par FK
    datetime valide_le
  }
  RECETTE_INGREDIENTS {
    int recette_id FK
    int ingredient_id FK
    decimal portion "par personne"
    enum unite_portion "g, cl, piece, cube, tige, gousse"
    string precision
    string section "Pour la sauce..."
    int ordre
  }
  INGREDIENTS {
    int id PK
    string nom "nom canonique"
    enum unite_totale "kg, L, pieces, cubes, tiges, gousses"
    decimal stock_securite
    decimal prix_unitaire "TTC"
    string zone "pour l'inventaire"
    int fournisseur_id FK
  }
  FOURNISSEURS {
    int id PK
    string nom
    string email_commande
    string telephone
    enum mode_commande "email_pdf, sms, manuel"
  }
  SEMAINES {
    int id PK
    date date_debut "toujours un vendredi"
    enum profil "standard, gros_evenement"
    enum etat "planifiee, validee, commandee, cloturee"
  }
  SERVICES {
    int id PK
    int semaine_id FK
    date jour
    enum moment "midi, soir"
    string chef
    string theme
  }
  SERVICE_RECETTES {
    int service_id FK
    int recette_id FK
    enum role "entree, plat, complet"
  }
  INVENTAIRES {
    int id PK
    int semaine_id FK
    datetime compte_le "détermine la consommation restante"
  }
```

Tables non dessinées : `repas_prevus` (cache de KBS2 par jour et service : total, végétarien,
VSG, lu_le), `courses_permanentes` (quantité fixe ou par personne d'un service),
`allergenes` (les 14, seed), `utilisateurs`, `parametres` + `parametres_historique`.

## Correspondance avec l'outil actuel
Voir `04-correspondance-sheets.md`.
