# ADR-001 — Pile technique

**Statut : proposé (hypothèse de maquette)**

## Décision proposée
PHP 8 + CodeIgniter 4 + MariaDB, hébergé sur le Synology du centre.

## Pourquoi
- Même pile et même serveur que KBS2 : lecture directe du nombre de repas, compétences déjà là.
- Pas de coût d'hébergement supplémentaire.

## Alternatives
- Python (FastAPI) + PostgreSQL : écosystème PDF/données plus riche, nouvelle compétence.
- Rester sur Google (AppSheet) : moins de code, dépendance Google maintenue.

## À vérifier
Version de PHP et de MariaDB disponible sur le Synology, sauvegardes, accès depuis l'extérieur.
