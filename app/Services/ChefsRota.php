<?php

namespace App\Services;

/**
 * Chefs de cuisine d'une semaine, lus dans la ROTA mensuelle (ADR-004).
 * Missions : « Chef cuisine du déjeuner » → midi, « Chef cuisine du dîner » → soir.
 * Une semaine vendredi → jeudi peut couvrir deux mois : lire les deux fichiers ROTA.
 * Relecture automatique 2 fois par jour (décision du 08/12/2026) : commande planifiée
 * `php spark rota:relire`, heures dans les paramètres `rota.relecture_heures` (ex. « 07:00,13:00 »),
 * plus le bouton « Mettre à jour maintenant ». Chaque changement est journalisé
 * (table chefs_changements) ; un changement sur un service dont la fiche est déjà imprimée
 * déclenche l'alerte « réimprimer ou corriger à la main ».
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

    /**
     * Compare les chefs enregistrés à ceux relus dans la ROTA.
     * @param array<string,?string> $avant      clé « Y-m-d|midi » => chef enregistré (null = aucun)
     * @param array<string,?string> $apres      même clé => chef relu (null = plus de chef)
     * @param array<string,bool>    $imprimees  clé => fiche du service déjà imprimée
     * @return array<array{service:string,ancien:?string,nouveau:?string,apres_impression:bool}>
     */
    public function changements(array $avant, array $apres, array $imprimees = []): array
    {
        $out = [];
        $cles = array_unique(array_merge(array_keys($avant), array_keys($apres)));
        sort($cles);
        foreach ($cles as $k) {
            $a = $avant[$k] ?? null;
            $n = $apres[$k] ?? null;
            if ($a !== $n) {
                $out[] = ['service' => $k, 'ancien' => $a, 'nouveau' => $n, 'apres_impression' => (bool) ($imprimees[$k] ?? false)];
            }
        }
        return $out;
    }

    /**
     * Prochaine relecture automatique à partir de maintenant.
     * @param string[] $heures  « HH:MM », au moins une ; une heure invalide est refusée (R11)
     */
    public function prochaineRelecture(\DateTimeImmutable $maintenant, array $heures): \DateTimeImmutable
    {
        if ($heures === []) {
            throw new \InvalidArgumentException('Aucune heure de relecture de la ROTA.');
        }
        $candidats = [];
        foreach ($heures as $h) {
            if (!preg_match('/^([01]\d|2[0-3]):([0-5]\d)$/', $h, $m)) {
                throw new \InvalidArgumentException("Heure de relecture invalide : $h");
            }
            $t = $maintenant->setTime((int) $m[1], (int) $m[2]);
            $candidats[] = $t > $maintenant ? $t : $t->modify('+1 day');
        }
        sort($candidats);
        return $candidats[0];
    }
}
