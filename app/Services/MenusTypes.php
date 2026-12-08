<?php

namespace App\Services;

/**
 * R14 — Menus types et copie du menu (décisions de Joseph du 08/12/2026, 23:20).
 *
 *  - Nouvelle semaine : par défaut on COPIE le menu de la semaine précédente (entrées et plats
 *    seulement : ni chefs, ni nombres de repas, ni thèmes).
 *  - Charger un menu type : ÉCRASE tout le menu de la semaine. Plus de choix « remplir les vides ».
 *  - Dans les deux cas : une recette supprimée ou repassée en brouillon laisse la case VIDE et
 *    figure au bilan ; jamais de titre approchant. Rien n'arrive validé : l'étape 2 reste obligatoire.
 *
 * Une case est repérée par « jour_rang|moment|position » (jour_rang 0 = vendredi … 6 = jeudi).
 */
class MenusTypes
{
    /**
     * @param array<string,array{recette_id:?int,titre:string}> $lignes   cases du menu type (ou de la semaine copiée)
     * @param array<int,string> $recettesValidees  id => titre des recettes validées et non supprimées
     * @return array{menu:array<string,int>, bilan:array<int,string>}  menu = case => recette_id (les 14×2 cases absentes sont vides)
     */
    public function charger(array $lignes, array $recettesValidees): array
    {
        $menu = [];
        $bilan = [];
        foreach ($lignes as $case => $l) {
            $id = $l['recette_id'] ?? null;
            if ($id !== null && isset($recettesValidees[$id])) {
                $menu[$case] = $id;
            } else {
                $bilan[] = $this->libelleCase($case) . ' : « ' . $l['titre'] . ' » — recette supprimée ou non validée, case laissée vide';
            }
        }
        ksort($menu);
        return ['menu' => $menu, 'bilan' => $bilan];
    }

    /**
     * Copie du menu de la semaine précédente pour une nouvelle semaine : même règle que
     * charger() — c'est un écrasement d'une semaine encore vide.
     */
    public function copierSemaine(array $lignesPrecedentes, array $recettesValidees): array
    {
        return $this->charger($lignesPrecedentes, $recettesValidees);
    }

    public function libelleCase(string $case): string
    {
        [$rang, $moment, $position] = explode('|', $case) + [null, null, null];
        $jours = ['vendredi', 'samedi', 'dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi'];
        return ($jours[(int) $rang] ?? '?') . ' ' . ($moment === 'midi' ? 'déjeuner' : 'dîner') . ', case ' . $position;
    }
}
