<?php

use App\Services\ChefsRota;
use PHPUnit\Framework\TestCase;

final class ChefsRotaTest extends TestCase
{
    public function testGardeUniquementLesChefsRenseignes(): void
    {
        $r = (new ChefsRota())->extraire([
            ['mission' => 'Chef cuisine du déjeuner ', 'date' => '2026-10-02', 'benevole' => 'Alix (fictif)'],
            ['mission' => 'Chef cuisine du dîner ',    'date' => '2026-10-02', 'benevole' => 'Noé (fictif)'],
            ['mission' => 'Chef cuisine du dîner ',    'date' => '2026-10-03', 'benevole' => 'À remplir'],
            ['mission' => 'Petit-déjeuner',            'date' => '2026-10-03', 'benevole' => 'Sacha (fictif)'],
        ]);
        $this->assertSame(['midi' => 'Alix (fictif)', 'soir' => 'Noé (fictif)'], $r['2026-10-02']);
        $this->assertArrayNotHasKey('2026-10-03', $r);
    }

    public function testIdentifiantDepuisLeLienColle(): void
    {
        $c = new ChefsRota();
        $this->assertSame('1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789',
            $c->idDepuisLien('https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789/edit?gid=0#gid=0'));
        $this->assertNull($c->idDepuisLien('https://exemple.org/pas-un-classeur'));
    }

    public function testSemaineACheval(): void
    {
        $c = new ChefsRota();
        $this->assertSame([[2026, 10]], $c->moisCouverts(new DateTimeImmutable('2026-10-09')));
        $this->assertSame([[2026, 10], [2026, 11]], $c->moisCouverts(new DateTimeImmutable('2026-10-30')));
    }

    public function testChangementsDeChefEtAlerteApresImpression(): void
    {
        $c = new ChefsRota();
        $ch = $c->changements(
            ['2026-12-22|soir' => 'Noé (fictif)', '2026-12-21|soir' => null, '2026-12-23|midi' => 'Charlie (fictif)'],
            ['2026-12-22|soir' => 'Alix (fictif)', '2026-12-21|soir' => 'Robin (fictif)', '2026-12-23|midi' => 'Charlie (fictif)'],
            ['2026-12-22|soir' => true]
        );
        $this->assertCount(2, $ch);
        $this->assertSame(['service' => '2026-12-21|soir', 'ancien' => null, 'nouveau' => 'Robin (fictif)', 'apres_impression' => false], $ch[0]);
        $this->assertTrue($ch[1]['apres_impression']);
    }

    public function testProchaineRelectureDeuxFoisParJour(): void
    {
        $c = new ChefsRota();
        $h = ['07:00', '13:00'];
        $this->assertSame('2026-12-08 13:00', $c->prochaineRelecture(new DateTimeImmutable('2026-12-08 09:30'), $h)->format('Y-m-d H:i'));
        $this->assertSame('2026-12-09 07:00', $c->prochaineRelecture(new DateTimeImmutable('2026-12-08 18:00'), $h)->format('Y-m-d H:i'));
    }

    public function testHeureDeRelectureInvalideRefusee(): void
    {
        $this->expectException(InvalidArgumentException::class);
        (new ChefsRota())->prochaineRelecture(new DateTimeImmutable('2026-12-08 09:30'), ['7h']);
    }
}
