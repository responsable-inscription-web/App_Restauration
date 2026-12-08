<?php

use App\Services\MargeRepas;
use PHPUnit\Framework\TestCase;

final class MargeRepasTest extends TestCase
{
    public function testAucuneMargeRendLeChiffreKbs(): void
    {
        $this->assertSame(52, (new MargeRepas(['mode' => 'aucune']))->appliquer(52));
    }

    public function testPourcentageArrondiAuCouvertSuperieur(): void
    {
        $m = new MargeRepas(['mode' => 'pourcentage', 'pourcentage' => 10]);
        $this->assertSame(58, $m->appliquer(52));   // 5,2 → 6
        $this->assertSame(55, $m->appliquer(50));   // 5 tout rond, pas 6
    }

    public function testParTrancheCommencee(): void
    {
        $m = new MargeRepas(['mode' => 'tranche', 'taille' => 20, 'ajout' => 2]);
        $this->assertSame(58, $m->appliquer(52));   // 3 tranches commencées
        $this->assertSame(44, $m->appliquer(40));   // 2 tranches pleines
        $this->assertSame(0, $m->appliquer(0));
    }

    public function testInconnuResteInconnu(): void
    {
        $m = new MargeRepas(['mode' => 'pourcentage', 'pourcentage' => 10]);
        $this->assertNull($m->appliquer(null));
        $s = $m->service(['total' => null, 'vsg' => 6]);
        $this->assertNull($s['total']);
        $this->assertNull($s['vegetarien']);
    }

    public function testServiceMargeTotalEtVsgSeparement(): void
    {
        $s = (new MargeRepas(['mode' => 'pourcentage', 'pourcentage' => 10]))->service(['total' => 54, 'vsg' => 6]);
        $this->assertSame(['total' => 60, 'vsg' => 7, 'vegetarien' => 53], $s);
    }

    public function testReglageInvalideRefuse(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new MargeRepas(['mode' => 'pourcentage']);
    }

    public function testModeInconnuRefuse(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new MargeRepas(['mode' => 'beaucoup']);
    }
}
