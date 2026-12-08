<?php

namespace App\Services;

use InvalidArgumentException;

/**
 * Marge de sécurité sur le nombre de repas (décision Popote du 08/12/2026, R1/R2).
 *
 * Le chiffre KBS reste affiché tel quel ; la marge ne sert qu'au calcul des quantités
 * (fiches, besoins, liste de courses). Trois modes, réglés dans les paramètres :
 *  - aucune       : le nombre KBS est repris tel quel ;
 *  - pourcentage  : + p % arrondi au couvert supérieur (ex. 10 % de 52 → 58) ;
 *  - tranche      : + a couverts par tranche de t couverts commencée (ex. +2 par 20 : 52 → 58).
 *
 * R11 « jamais de zéro silencieux » : un nombre inconnu (null) reste inconnu ; un réglage
 * invalide est refusé, jamais remplacé par « aucune ».
 */
class MargeRepas
{
    public const MODES = ['aucune', 'pourcentage', 'tranche'];

    /** @param array{mode:string,pourcentage?:float|int,taille?:int,ajout?:int} $regle */
    public function __construct(private array $regle = ['mode' => 'aucune'])
    {
        $this->verifier($regle);
    }

    /** Nombre de couverts avec la marge ; null si le nombre KBS est inconnu. */
    public function appliquer(?int $couverts): ?int
    {
        if ($couverts === null) {
            return null;
        }
        if ($couverts < 0) {
            throw new InvalidArgumentException('Nombre de repas négatif.');
        }
        return $couverts + $this->ajout($couverts);
    }

    /** Couverts ajoutés par la marge (0 si aucune). */
    public function ajout(int $couverts): int
    {
        return match ($this->regle['mode']) {
            'aucune'      => 0,
            'pourcentage' => (int) ceil($couverts * $this->regle['pourcentage'] / 100 - 1e-9),
            'tranche'     => $couverts === 0 ? 0 : (int) ceil($couverts / $this->regle['taille']) * $this->regle['ajout'],
        };
    }

    /**
     * Applique la marge à un service : total et VSG séparément (le VSG a ses propres achats),
     * végétariens = total margé − VSG margé. Valeurs inconnues conservées à null.
     * @param array{total:?int,vsg:?int} $service
     * @return array{total:?int,vsg:?int,vegetarien:?int}
     */
    public function service(array $service): array
    {
        $total = $this->appliquer($service['total']);
        $vsg = $this->appliquer($service['vsg']);
        return [
            'total'      => $total,
            'vsg'        => $vsg,
            'vegetarien' => ($total === null || $vsg === null) ? null : max(0, $total - $vsg),
        ];
    }

    private function verifier(array $r): void
    {
        $mode = $r['mode'] ?? null;
        if (!in_array($mode, self::MODES, true)) {
            throw new InvalidArgumentException('Mode de marge inconnu : ' . var_export($mode, true));
        }
        if ($mode === 'pourcentage' && (!isset($r['pourcentage']) || !is_numeric($r['pourcentage']) || $r['pourcentage'] < 0 || $r['pourcentage'] > 100)) {
            throw new InvalidArgumentException('Pourcentage de marge manquant ou hors de 0-100.');
        }
        if ($mode === 'tranche' && (!isset($r['taille'], $r['ajout']) || (int) $r['taille'] < 1 || (int) $r['ajout'] < 0)) {
            throw new InvalidArgumentException('Marge par tranche : taille (≥ 1) et ajout (≥ 0) obligatoires.');
        }
    }
}
