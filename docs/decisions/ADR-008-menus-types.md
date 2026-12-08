# ADR-008 — Menus types

**Statut : accepté (07/11/2026), chargement et copie précisés le 08/12/2026**

## Décision
Charger le menu d'une semaine déjà faite : « Automne 1 », « Hiver 1 », « Pic 100 couverts »…

- **Contenu** : nom, note, et les recettes des 14 services (case haute et case basse). Pas les
  chefs (ROTA), pas les dates, pas le nombre de repas.
- **Stockage** : `recette_id` **et** `recette_titre` par case. L'id résout ; le titre sert à lire
  la table, à écrire un message utile (« Houmous — recette supprimée ») et de secours.
- **Chargement** : charger un menu type **écrase tout le menu** de la semaine (décision de Joseph
  du 08/12/2026, 23:20 — le choix « remplir les cases vides » est abandonné).
- **Nouvelle semaine** : par défaut le **menu de la semaine précédente est copié** (entrées et
  plats ; ni chefs, ni nombres de repas, ni thèmes), avec les mêmes règles de robustesse.
- **Modification** : les recettes d'un menu type se changent dans l'écran Menus types.
- Implémentation : `app/Services/MenusTypes.php` (`charger`, `copierSemaine`), testée.
- **Robustesse** : chaque recette est vérifiée. Une recette supprimée, introuvable ou repassée en
  brouillon laisse la case **vide** et figure au bilan. Jamais de référence fantôme, jamais de
  remplacement silencieux par un titre approchant.
- **Pas de court-circuit** : charger remplit le menu, rien de plus. La validation (fiches,
  allergènes) passe par le circuit normal ; rien n'arrive « déjà validé » (sécurité allergènes).
- **Écriture** : réservée au responsable restauration. **Nombre** : illimité.

## Points à trancher
- La « rotation des menus » avait été écartée en août 2026 ; les menus types en sont une version
  manuelle : à redécider explicitement.
- Journées thématiques : les pays sont supprimés (08/12/2026) ; le thème libre d'un service
  (`services.theme`, ex. « Réveillon ») n'est pas stocké dans le menu type.
