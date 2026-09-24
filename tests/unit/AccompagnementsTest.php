<?php

use App\Services\Accompagnements;
use PHPUnit\Framework\TestCase;

final class AccompagnementsTest extends TestCase
{
    public function testSaladeArrondieAuSuperieur(): void
    {
        $this->assertSame(5, (new Accompagnements())->nombreSalades(50)); // 4,2 → 5
    }

    public function testAlternanceMidiSoir(): void
    {
        $a = new Accompagnements();
        $debut = new DateTimeImmutable('2026-10-09');
        $this->assertNotSame($a->serviceSalade($debut, 0), $a->serviceSalade($debut, 1));
    }
}
