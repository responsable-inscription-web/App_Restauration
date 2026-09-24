<?php

namespace App\Services;

/**
 * R3 — Salade et pain automatiques.
 * Salade : 1 pour 12 personnes, arrondi supérieur, un seul service par jour, en alternance
 * midi / soir ; le décalage suit la parité de la semaine pour que l'alternance continue du
 * jeudi au vendredi suivant (la semaine a 7 jours, un nombre impair).
 * Pain : consigne sur les dîners sans salade (aucun impact sur les besoins).
 */
class Accompagnements
{
    public const SALADE_PAR_PERSONNE = 1 / 12;

    /** 'midi' ou 'soir' pour le jour d'index 0 (vendredi) à 6 (jeudi). */
    public function serviceSalade(\DateTimeInterface $debutSemaine, int $indexJour): string
    {
        $parite = intdiv((int) $debutSemaine->format('U'), 604800) % 2;
        return (($indexJour + $parite) % 2 === 0) ? 'midi' : 'soir';
    }

    public function nombreSalades(int $couverts): int
    {
        return (int) ceil($couverts * self::SALADE_PAR_PERSONNE);
    }

    public function painAuDiner(\DateTimeInterface $debutSemaine, int $indexJour): bool
    {
        return $this->serviceSalade($debutSemaine, $indexJour) !== 'soir';
    }
}
