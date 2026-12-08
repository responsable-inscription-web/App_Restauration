<?php

namespace App\Services;

use DateTimeInterface;
use InvalidArgumentException;

/**
 * R6 — Besoin net.
 *
 * Reprend la pratique réelle de l'outil Sheets depuis le 20/10/2026 (bouton 3) : le calcul se
 * fait le VENDREDI, la production du week-end est en général déjà sortie du stock, donc le
 * « reste à consommer » de la semaine en cours (N-1) se compte À PARTIR D'UN SERVICE choisi
 * (défaut : lundi midi, « Lu|M »), réglable jour par jour et midi/soir.
 *
 *   consommation restante = besoins des services de N-1 à partir du service choisi (inclus)
 *   stock projeté         = max(0 ; compté − consommation restante)
 *   besoin urgent         = max(0 ; consommation restante − compté)
 *   à commander           = max(0 ; besoin N + sécurité − stock projeté)
 *   non compté            → à commander = besoin N (pas de double achat)
 *   quantité forcée       → remplace « à commander », jamais arrondie
 *
 * Règle « jamais de zéro silencieux » (cahier des charges du 07/11/2026) : une donnée qui
 * manque rend « inconnu » (null) et une alerte, jamais une valeur plausible. Concrètement :
 *   - besoin de N à null (portion vide, unité non convertible…) → à commander = null ;
 *   - stock compté à null → traité comme NON COMPTÉ (et signalé) ;
 *   - stock de sécurité absent → 0 dans le calcul, mais alerte « securite_inconnue »
 *     (au 26/10/2026 la colonne était vide sur les 188 lignes du référentiel).
 *
 * Unités comptables (pièces, cubes, tiges, gousses) : « à commander » et « urgent » arrondis à
 * l'entier SUPÉRIEUR. Autres unités : arrondi au dixième à partir de 1, au millième en dessous
 * (même règle que les fiches depuis le 07/12/2026 : 0,375 L de sauce soja reste 0,375).
 *
 * Service pur : ne lit pas la base, reçoit des tableaux. Testé dans tests/unit.
 */
class CalculBesoins
{
    public const UNITES_COMPTABLES = ['pieces', 'pièces', 'cubes', 'tiges', 'gousses'];

    /** Ordre des services d'une semaine de production (vendredi → jeudi). */
    public const JOURS = ['Ve', 'Sa', 'Di', 'Lu', 'Ma', 'Me', 'Je'];
    public const MOMENTS = ['M', 'S'];

    /** Point de départ par défaut du reste de la semaine en cours (même valeur que _Config!B2). */
    public const DEPUIS_DEFAUT = 'Lu|M';

    /**
     * Heure à partir de laquelle un service est considéré comme « en production » (donc déjà
     * sorti du stock). Tirées des missions ROTA « Chef cuisine du déjeuner » (10h-14h) et
     * « du dîner » (16h-20h). À VÉRIFIER avec le responsable restauration.
     */
    public const DEBUT_PREPA = ['M' => '10:00', 'S' => '16:00'];

    /**
     * @param array<string,?float>  $besoinN       ingrédient => quantité totale nécessaire en semaine N (null = inconnue)
     * @param array<string,float>   $consoRestante ingrédient => reste à consommer en N-1 (voir consoRestanteDepuis())
     * @param array<string,?float>  $securite      ingrédient => stock de sécurité (absent = inconnu → 0 + alerte)
     * @param array<string,?float>  $compte        ingrédient => stock compté (absent ou null = non compté)
     * @param array<string,float>   $forcees       ingrédient => quantité forcée à la main
     * @param array<string,string>  $unites        ingrédient => unité totale (kg, L, pièces…)
     * @return array<string,array{a_commander:?float,urgent:float,projete:?float,compte:bool,force:bool,alertes:list<string>}>
     */
    public function calculer(array $besoinN, array $consoRestante, array $securite, array $compte, array $forcees = [], array $unites = []): array
    {
        $ingredients = array_unique(array_merge(array_keys($besoinN), array_keys($consoRestante)));
        $resultat = [];

        foreach ($ingredients as $ing) {
            $alertes = [];

            $besoinConnu = !array_key_exists($ing, $besoinN) || $besoinN[$ing] !== null;
            if (!$besoinConnu) {
                $alertes[] = 'besoin_inconnu';
            }
            $besoin = (float) ($besoinN[$ing] ?? 0.0);
            $reste  = (float) ($consoRestante[$ing] ?? 0.0);

            if (!array_key_exists($ing, $securite) || $securite[$ing] === null) {
                $alertes[] = 'securite_inconnue';
            }
            $secu = (float) ($securite[$ing] ?? 0.0);

            $estCompte = array_key_exists($ing, $compte) && $compte[$ing] !== null;
            if (array_key_exists($ing, $compte) && $compte[$ing] === null) {
                $alertes[] = 'comptage_vide';
            }

            if ($estCompte) {
                $stock      = (float) $compte[$ing];
                $projete    = max(0.0, $stock - $reste);
                $urgent     = max(0.0, $reste - $stock);
                $aCommander = $besoinConnu ? max(0.0, $besoin + $secu - $projete) : null;
            } else {
                // Non compté : on ne sait rien du stock → besoin de N seul, pas de double achat.
                $projete    = null;
                $urgent     = 0.0;
                $aCommander = $besoinConnu ? $besoin : null;
                $alertes[]  = 'non_compte';
            }

            $comptable = in_array($unites[$ing] ?? '', self::UNITES_COMPTABLES, true);
            if ($comptable) {
                $aCommander = $aCommander === null ? null : $this->arrondiSup($aCommander);
                $urgent     = $this->arrondiSup($urgent);
            }

            $force = array_key_exists($ing, $forcees);
            if ($force) {
                $aCommander = (float) $forcees[$ing];
            }

            $resultat[$ing] = [
                'a_commander' => $aCommander === null ? null : ($force || $comptable ? $aCommander : $this->arrondiQte($aCommander)),
                'urgent'      => $comptable ? $urgent : $this->arrondiQte($urgent),
                'projete'     => $projete === null ? null : $this->arrondiQte($projete),
                'compte'      => $estCompte,
                'force'       => $force,
                'alertes'     => $alertes,
            ];
        }

        ksort($resultat, SORT_NATURAL | SORT_FLAG_CASE);
        return $resultat;
    }

    /**
     * Reste à consommer de la semaine en cours, à partir d'un service (inclus).
     *
     * @param array<string,array<string,float>> $besoinsParService  code service (« VeM », « LuS »…) => [ingrédient => quantité]
     * @param string|null                       $depuis             « Lu|M » ; null = rien ne reste (inventaire après le jeudi soir)
     * @return array<string,float>
     */
    public function consoRestanteDepuis(array $besoinsParService, ?string $depuis = self::DEPUIS_DEFAUT): array
    {
        if ($depuis === null) {
            return [];
        }
        $seuil = self::rangService($depuis);
        $total = [];
        foreach ($besoinsParService as $code => $lignes) {
            $rang = self::rangService(substr($code, 0, 2) . '|' . substr($code, 2, 1));
            if ($rang < $seuil) {
                continue;   // service déjà servi ou déjà en production
            }
            foreach ($lignes as $ing => $qte) {
                $total[$ing] = ($total[$ing] ?? 0.0) + (float) $qte;
            }
        }
        return $total;
    }

    /**
     * Premier service de N-1 pas encore en production au moment de l'inventaire.
     * Sert à proposer une valeur au formulaire ; l'utilisateur garde la main (comme le bouton 3).
     *
     * @param DateTimeInterface $inventaire  date et heure du comptage
     * @param DateTimeInterface $vendrediN1  premier jour de la semaine en cours (vendredi)
     * @return string|null  « Lu|M »… ; null si plus aucun service de N-1 n'est à venir
     */
    public function depuisPourInventaire(DateTimeInterface $inventaire, DateTimeInterface $vendrediN1): ?string
    {
        $tz = $inventaire->getTimezone();
        foreach (self::JOURS as $i => $j) {
            foreach (self::MOMENTS as $m) {
                $debut = (new \DateTimeImmutable($vendrediN1->format('Y-m-d') . ' ' . self::DEBUT_PREPA[$m], $tz))
                    ->modify('+' . $i . ' day');
                if ($inventaire < $debut) {
                    return $j . '|' . $m;
                }
            }
        }
        return null;
    }

    /** 0 = vendredi midi … 13 = jeudi soir. Valeur invalide = exception, jamais de repli silencieux. */
    public static function rangService(string $depuis): int
    {
        if (!preg_match('/^(Ve|Sa|Di|Lu|Ma|Me|Je)\|(M|S)$/', $depuis, $m)) {
            throw new InvalidArgumentException("Service invalide : « $depuis » (attendu « Lu|M », « Ve|S »…)");
        }
        return array_search($m[1], self::JOURS, true) * 2 + ($m[2] === 'S' ? 1 : 0);
    }

    /** Arrondi au supérieur, tolérant aux imprécisions de calcul (12,0000001 → 12, pas 13). */
    private function arrondiSup(float $x): float
    {
        return (float) ceil(round($x, 6));
    }

    /** Dixième à partir de 1, millième en dessous (0,375 L reste 0,375 ; 25,64 kg → 25,6). */
    private function arrondiQte(float $x): float
    {
        return abs($x) >= 1 ? round($x, 1) : round($x, 3);
    }
}
