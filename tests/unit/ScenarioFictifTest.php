<?php

use App\Services\CalculBesoins;
use PHPUnit\Framework\TestCase;

/** Quelques lignes du scénario de docs/06-donnees-fictives.md. */
final class ScenarioFictifTest extends TestCase
{
    public function testSemaineDu9Octobre(): void
    {
        $r = (new CalculBesoins())->calculer(
            ['Riz basmati' => 25.6, 'Pois chiches cuits' => 11.5, 'Farine de blé' => 1.2, 'Mozzarella' => 5.9, 'Brocolis' => 8.0],
            [],
            ['Riz basmati' => 5, 'Pois chiches cuits' => 3, 'Farine de blé' => 3, 'Mozzarella' => 0, 'Brocolis' => 0],
            ['Riz basmati' => 12, 'Pois chiches cuits' => 0, 'Farine de blé' => 6],
            ['Mozzarella' => 6]
        );
        $this->assertSame(18.6, $r['Riz basmati']['a_commander']);
        $this->assertSame(14.5, $r['Pois chiches cuits']['a_commander']);
        $this->assertSame(0.0, $r['Farine de blé']['a_commander']);
        $this->assertSame(6.0, $r['Mozzarella']['a_commander']);
        $this->assertSame(8.0, $r['Brocolis']['a_commander']);   // non compté
    }
}
