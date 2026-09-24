<?php

use App\Services\ChefsRota;
use PHPUnit\Framework\TestCase;

final class ChefsRotaTest extends TestCase
{
    public function testGardeUniquementLesChefsRenseignes(): void
    {
        $r = (new ChefsRota())->extraire([
            ['mission' => 'Chef cuisine du déjeuner ', 'date' => '2026-10-02', 'benevole' => 'Christian M.'],
            ['mission' => 'Chef cuisine du dîner ',    'date' => '2026-10-02', 'benevole' => 'Martine L.'],
            ['mission' => 'Chef cuisine du dîner ',    'date' => '2026-10-03', 'benevole' => 'À remplir'],
            ['mission' => 'Petit-déjeuner',            'date' => '2026-10-03', 'benevole' => 'Barbara C.'],
        ]);
        $this->assertSame(['midi' => 'Christian M.', 'soir' => 'Martine L.'], $r['2026-10-02']);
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
}
