<?php

use App\Services\CalculBesoins;
use PHPUnit\Framework\TestCase;

final class CalculBesoinsTest extends TestCase
{
    public function testInventaireJeudiSoirPlusRienADeduire(): void
    {
        // Inventaire après le dernier service de N-1 : aucune consommation restante.
        $r = (new CalculBesoins())->calculer(['Riz' => 20], [], ['Riz' => 3], ['Riz' => 12]);
        $this->assertSame(11.0, $r['Riz']['a_commander']);   // 20 + 3 − 12
        $this->assertSame(0.0, $r['Riz']['urgent']);
    }

    public function testConsommationRestanteDeduiteUneSeuleFois(): void
    {
        // Inventaire jeudi midi : il reste le dîner de N-1 (4 kg).
        $r = (new CalculBesoins())->calculer(['Riz' => 20], ['Riz' => 4], ['Riz' => 3], ['Riz' => 12]);
        $this->assertSame(8.0, $r['Riz']['projete']);       // 12 − 4
        $this->assertSame(15.0, $r['Riz']['a_commander']);  // 20 + 3 − 8
    }

    public function testManqueAvantLaFinDeLaSemaineEnCours(): void
    {
        $r = (new CalculBesoins())->calculer(['Lentilles' => 5], ['Lentilles' => 6], [], ['Lentilles' => 2]);
        $this->assertSame(4.0, $r['Lentilles']['urgent']);
    }

    public function testNonCompteCommandeLeBesoinSeul(): void
    {
        $r = (new CalculBesoins())->calculer(['Tofu' => 7], ['Tofu' => 2], ['Tofu' => 1], []);
        $this->assertSame(7.0, $r['Tofu']['a_commander']);
        $this->assertFalse($r['Tofu']['compte']);
    }

    public function testQuantiteForceePrioritaire(): void
    {
        $r = (new CalculBesoins())->calculer(['Farine' => 3], [], [], ['Farine' => 0], ['Farine' => 10]);
        $this->assertSame(10.0, $r['Farine']['a_commander']);
        $this->assertTrue($r['Farine']['force']);
    }

    public function testUnitesComptablesArrondiesAuSuperieur(): void
    {
        $r = (new CalculBesoins())->calculer(
            ['Pâte brisée' => 17.9, 'Ail' => 57.2, 'Riz' => 25.6],
            [], [], [], [],
            ['Pâte brisée' => 'pièces', 'Ail' => 'gousses', 'Riz' => 'kg']
        );
        $this->assertSame(18.0, $r['Pâte brisée']['a_commander']);
        $this->assertSame(58.0, $r['Ail']['a_commander']);
        $this->assertSame(25.6, $r['Riz']['a_commander']);   // kg : pas d'arrondi
    }

    public function testQuantiteForceeJamaisArrondie(): void
    {
        $r = (new CalculBesoins())->calculer(['Œufs' => 143], [], [], [], ['Œufs' => 150.5], ['Œufs' => 'pièces']);
        $this->assertSame(150.5, $r['Œufs']['a_commander']);
    }
}
