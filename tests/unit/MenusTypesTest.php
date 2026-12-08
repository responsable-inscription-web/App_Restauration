<?php

use App\Services\MenusTypes;
use PHPUnit\Framework\TestCase;

final class MenusTypesTest extends TestCase
{
    private array $valides = [1 => 'Dahl de lentilles corail', 2 => 'Lasagnes aux épinards', 3 => 'Pizza maison'];

    public function testChargerEcraseToutEtLaisseVideLaRecetteDisparue(): void
    {
        $r = (new MenusTypes())->charger([
            '0|midi|2' => ['recette_id' => 1, 'titre' => 'Dahl de lentilles corail'],
            '4|soir|2' => ['recette_id' => 99, 'titre' => 'Gratin de cardons'],
            '4|midi|2' => ['recette_id' => 3, 'titre' => 'Pizza maison'],
        ], $this->valides);
        $this->assertSame(['0|midi|2' => 1, '4|midi|2' => 3], $r['menu']);
        $this->assertCount(1, $r['bilan']);
        $this->assertStringContainsString('Gratin de cardons', $r['bilan'][0]);
        $this->assertStringContainsString('mardi dîner', $r['bilan'][0]);
    }

    public function testRecetteSansIdentifiantNEstJamaisDevinee(): void
    {
        $r = (new MenusTypes())->charger(['1|midi|1' => ['recette_id' => null, 'titre' => 'Lasagnes aux épinards']], $this->valides);
        $this->assertSame([], $r['menu']);
        $this->assertCount(1, $r['bilan']);
    }

    public function testNouvelleSemaineCopieLeMenuPrecedent(): void
    {
        $r = (new MenusTypes())->copierSemaine(['2|soir|2' => ['recette_id' => 2, 'titre' => 'Lasagnes aux épinards']], $this->valides);
        $this->assertSame(['2|soir|2' => 2], $r['menu']);
        $this->assertSame([], $r['bilan']);
    }
}
