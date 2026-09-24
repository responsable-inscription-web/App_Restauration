<?php

namespace App\Services;

/**
 * R6 — Besoin net (règle cible).
 *
 * Remplace la règle de l'outil actuel, conçue pour un calcul le samedi, qui déduisait la
 * consommation du samedi au jeudi même quand l'inventaire est fait le jeudi (surcommande).
 * Ici, seule la consommation des services de N-1 POSTÉRIEURS à l'inventaire est déduite.
 *
 * Unités comptables (pièces, cubes, tiges, gousses) : « à commander » et « urgent » sont
 * arrondis à l'entier SUPÉRIEUR (on ne commande pas 17,9 pâtes brisées). Une quantité
 * forcée n'est jamais arrondie : elle est reprise telle que saisie.
 *
 * Service pur : ne lit pas la base, reçoit des tableaux. Testé dans tests/unit.
 */
class CalculBesoins
{
    public const UNITES_COMPTABLES = ['pieces', 'pièces', 'cubes', 'tiges', 'gousses'];

    /**
     * @param array<string,float>      $besoinN            ingrédient => quantité totale nécessaire en semaine N
     * @param array<string,float>      $consoRestante      ingrédient => quantité encore à consommer en N-1 après l'inventaire
     * @param array<string,float>      $securite           ingrédient => stock de sécurité
     * @param array<string,float>      $compte             ingrédient => stock compté (absent = non compté)
     * @param array<string,float>      $forcees            ingrédient => quantité forcée à la main
     * @param array<string,string>     $unites             ingrédient => unité totale (kg, L, pièces…) ; absente = pas d'arrondi
     * @return array<string,array{a_commander:float,urgent:float,projete:?float,compte:bool,force:bool}>
     */
    public function calculer(array $besoinN, array $consoRestante, array $securite, array $compte, array $forcees = [], array $unites = []): array
    {
        $ingredients = array_unique(array_merge(array_keys($besoinN), array_keys($consoRestante)));
        $resultat = [];

        foreach ($ingredients as $ing) {
            $besoin = $besoinN[$ing] ?? 0.0;
            $reste  = $consoRestante[$ing] ?? 0.0;
            $secu   = $securite[$ing] ?? 0.0;

            if (array_key_exists($ing, $compte)) {
                $projete    = max(0.0, $compte[$ing] - $reste);
                $urgent     = max(0.0, $reste - $compte[$ing]);
                $aCommander = max(0.0, $besoin + $secu - $projete);
            } else {
                // Non compté : on ne sait rien du stock → besoin de N seul, pas de double achat.
                $projete    = null;
                $urgent     = 0.0;
                $aCommander = $besoin;
            }

            if (in_array($unites[$ing] ?? '', self::UNITES_COMPTABLES, true)) {
                $aCommander = $this->arrondiSup($aCommander);
                $urgent     = $this->arrondiSup($urgent);
            }

            $force = array_key_exists($ing, $forcees);
            if ($force) {
                $aCommander = (float) $forcees[$ing];
            }

            $resultat[$ing] = [
                'a_commander' => round($aCommander, 1),
                'urgent'      => round($urgent, 1),
                'projete'     => $projete === null ? null : round($projete, 1),
                'compte'      => array_key_exists($ing, $compte),
                'force'       => $force,
            ];
        }

        ksort($resultat, SORT_NATURAL | SORT_FLAG_CASE);
        return $resultat;
    }

    /** Arrondi au supérieur, tolérant aux imprécisions de calcul (12,0000001 → 12, pas 13). */
    private function arrondiSup(float $x): float
    {
        return (float) ceil(round($x, 6));
    }
}
