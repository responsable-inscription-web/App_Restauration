<?php

namespace App\Services;

/**
 * Chefs de cuisine d'une semaine, lus dans la ROTA mensuelle (ADR-004).
 * Missions : « Chef cuisine du déjeuner » → midi, « Chef cuisine du dîner » → soir.
 * Une semaine vendredi → jeudi peut couvrir deux mois : lire les deux fichiers ROTA.
 * TODO : lecture du tableau dépivoté via l'API Google Sheets (lecture seule).
 */
class ChefsRota
{
    public const MISSIONS = [
        'chef cuisine du déjeuner' => 'midi',
        'chef cuisine du dîner'    => 'soir',
    ];

    /**
     * Filtre des lignes déjà lues de la ROTA.
     * @param array<array{mission:string,date:string,benevole:string}> $lignes  date au format Y-m-d
     * @return array<string,array{midi?:string,soir?:string}>  date => chefs
     */
    public function extraire(array $lignes): array
    {
        $chefs = [];
        foreach ($lignes as $l) {
            $moment = self::MISSIONS[mb_strtolower(trim($l['mission']))] ?? null;
            $nom = trim($l['benevole']);
            if ($moment === null || $nom === '' || in_array($nom, ['N/A', 'À remplir'], true)) {
                continue;
            }
            $chefs[$l['date']][$moment] = $nom;
        }
        ksort($chefs);
        return $chefs;
    }

    /**
     * Identifiant du classeur à partir du lien collé par le gestionnaire
     * (https://docs.google.com/spreadsheets/d/<ID>/edit…). null si le lien n'est pas reconnu.
     */
    public function idDepuisLien(string $lien): ?string
    {
        return preg_match('~/spreadsheets/d/([A-Za-z0-9_-]{25,})~', $lien, $m) ? $m[1] : null;
    }

    /**
     * Mois couverts par une semaine vendredi → jeudi : un ou deux [annee, mois].
     * Sert à savoir quels fichiers ROTA lire, et à signaler un mois sans lien enregistré.
     * @return array<array{0:int,1:int}>
     */
    public function moisCouverts(\DateTimeImmutable $vendredi): array
    {
        $fin = $vendredi->modify('+6 days');
        $mois = [[(int) $vendredi->format('Y'), (int) $vendredi->format('n')]];
        if ($fin->format('Y-n') !== $vendredi->format('Y-n')) {
            $mois[] = [(int) $fin->format('Y'), (int) $fin->format('n')];
        }
        return $mois;
    }
}
