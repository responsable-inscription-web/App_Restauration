<?php

use App\Services\CalculBesoins;
use PHPUnit\Framework\TestCase;

final class CalculBesoinsTest extends TestCase
{
    // ---------- R6 : formule ----------

    public function testPlusRienADeduireDeLaSemaineEnCours(): void
    {
        $r = (new CalculBesoins())->calculer(['Riz' => 20], [], ['Riz' => 3], ['Riz' => 12]);
        $this->assertSame(11.0, $r['Riz']['a_commander']);   // 20 + 3 − 12
        $this->assertSame(0.0, $r['Riz']['urgent']);
        $this->assertSame([], $r['Riz']['alertes']);
    }

    public function testConsommationRestanteDeduiteUneSeuleFois(): void
    {
        $r = (new CalculBesoins())->calculer(['Riz' => 20], ['Riz' => 4], ['Riz' => 3], ['Riz' => 12]);
        $this->assertSame(8.0, $r['Riz']['projete']);       // 12 − 4
        $this->assertSame(15.0, $r['Riz']['a_commander']);  // 20 + 3 − 8
    }

    public function testManqueAvantLaFinDeLaSemaineEnCours(): void
    {
        $r = (new CalculBesoins())->calculer(['Lentilles' => 5], ['Lentilles' => 6], ['Lentilles' => 0], ['Lentilles' => 2]);
        $this->assertSame(4.0, $r['Lentilles']['urgent']);
    }

    public function testNonCompteCommandeLeBesoinSeul(): void
    {
        $r = (new CalculBesoins())->calculer(['Tofu' => 7], ['Tofu' => 2], ['Tofu' => 1], []);
        $this->assertSame(7.0, $r['Tofu']['a_commander']);
        $this->assertFalse($r['Tofu']['compte']);
        $this->assertContains('non_compte', $r['Tofu']['alertes']);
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
            ['Pâte brisée' => 17.9, 'Ail' => 57.2, 'Riz' => 25.64],
            [], [], [], [],
            ['Pâte brisée' => 'pièces', 'Ail' => 'gousses', 'Riz' => 'kg']
        );
        $this->assertSame(18.0, $r['Pâte brisée']['a_commander']);
        $this->assertSame(58.0, $r['Ail']['a_commander']);
        $this->assertSame(25.6, $r['Riz']['a_commander']);   // kg : arrondi au dixième
    }

    public function testPetitesQuantitesGardentLeMillieme(): void
    {
        // Sauce soja des Nouilles : 0,75 cl/pers. × 50 = 0,375 L (décision du 08/12/2026)
        $r = (new CalculBesoins())->calculer(['Sauce soja' => 0.375], [], ['Sauce soja' => 0], [], [], ['Sauce soja' => 'L']);
        $this->assertSame(0.375, $r['Sauce soja']['a_commander']);
    }

    public function testQuantiteForceeJamaisArrondie(): void
    {
        $r = (new CalculBesoins())->calculer(['Œufs' => 143], [], [], [], ['Œufs' => 150.5], ['Œufs' => 'pièces']);
        $this->assertSame(150.5, $r['Œufs']['a_commander']);
    }

    // ---------- jamais de zéro silencieux ----------

    public function testBesoinInconnuRendInconnuEtPasZero(): void
    {
        $r = (new CalculBesoins())->calculer(['Persil' => null], [], ['Persil' => 0], ['Persil' => 1]);
        $this->assertNull($r['Persil']['a_commander']);
        $this->assertContains('besoin_inconnu', $r['Persil']['alertes']);
    }

    public function testBesoinInconnuMaisQuantiteForceeLEmporte(): void
    {
        $r = (new CalculBesoins())->calculer(['Persil' => null], [], ['Persil' => 0], [], ['Persil' => 2]);
        $this->assertSame(2.0, $r['Persil']['a_commander']);
        $this->assertContains('besoin_inconnu', $r['Persil']['alertes']);   // l'alerte reste visible
    }

    public function testComptageVideNEstPasUnZero(): void
    {
        // Une case de comptage vide n'est pas « épuisé » : l'ingrédient est traité comme non compté.
        $r = (new CalculBesoins())->calculer(['Riz' => 20], [], ['Riz' => 3], ['Riz' => null]);
        $this->assertFalse($r['Riz']['compte']);
        $this->assertSame(20.0, $r['Riz']['a_commander']);
        $this->assertContains('comptage_vide', $r['Riz']['alertes']);
    }

    public function testEpuiseEstUnVraiZero(): void
    {
        $r = (new CalculBesoins())->calculer(['Riz' => 20], [], ['Riz' => 3], ['Riz' => 0]);
        $this->assertTrue($r['Riz']['compte']);
        $this->assertSame(23.0, $r['Riz']['a_commander']);
    }

    public function testSecuriteAbsenteSignalee(): void
    {
        $r = (new CalculBesoins())->calculer(['Riz' => 20], [], [], ['Riz' => 12]);
        $this->assertSame(8.0, $r['Riz']['a_commander']);
        $this->assertContains('securite_inconnue', $r['Riz']['alertes']);
    }

    // ---------- reste de la semaine en cours « à partir de » ----------

    private function semaineEnCours(): array
    {
        return [
            'VeM' => ['Riz' => 3], 'VeS' => ['Riz' => 1],
            'SaM' => ['Riz' => 2], 'DiS' => ['Riz' => 2],
            'LuM' => ['Riz' => 4, 'Tofu' => 1], 'LuS' => ['Riz' => 1],
            'JeS' => ['Riz' => 2],
        ];
    }

    public function testDefautLundiMidi(): void
    {
        $c = (new CalculBesoins())->consoRestanteDepuis($this->semaineEnCours());
        $this->assertEqualsWithDelta(7.0, $c['Riz'], 1e-9);   // LuM 4 + LuS 1 + JeS 2 : le week-end est déjà sorti du stock
        $this->assertEqualsWithDelta(1.0, $c['Tofu'], 1e-9);
    }

    public function testDepuisReglable(): void
    {
        $s = new CalculBesoins();
        $this->assertEqualsWithDelta(11.0, $s->consoRestanteDepuis($this->semaineEnCours(), 'Sa|M')['Riz'], 1e-9);
        $this->assertEqualsWithDelta(2.0, $s->consoRestanteDepuis($this->semaineEnCours(), 'Je|S')['Riz'], 1e-9);
        $this->assertSame([], $s->consoRestanteDepuis($this->semaineEnCours(), null));
    }

    public function testDepuisInvalideRefuse(): void
    {
        $this->expectException(InvalidArgumentException::class);
        (new CalculBesoins())->consoRestanteDepuis($this->semaineEnCours(), 'lundi');
    }

    public function testChaineCompleteVendredi(): void
    {
        // Vendredi, calcul « dès lundi midi » : 12 kg comptés, 7 kg encore à servir, besoin N 20 kg, sécurité 3 kg.
        $s = new CalculBesoins();
        $reste = $s->consoRestanteDepuis($this->semaineEnCours(), 'Lu|M');
        $r = $s->calculer(['Riz' => 20], $reste, ['Riz' => 3], ['Riz' => 12]);
        $this->assertSame(5.0, $r['Riz']['projete']);
        $this->assertSame(18.0, $r['Riz']['a_commander']);   // 20 + 3 − 5
    }

    public function testProposeLeServiceSuivantLInventaire(): void
    {
        $s = new CalculBesoins();
        $tz = new DateTimeZone('Europe/Paris');
        $ven = new DateTimeImmutable('2026-12-04', $tz);   // vendredi
        $this->assertSame('Ve|S', $s->depuisPourInventaire(new DateTimeImmutable('2026-12-04 11:30', $tz), $ven));
        $this->assertSame('Lu|M', $s->depuisPourInventaire(new DateTimeImmutable('2026-12-06 20:30', $tz), $ven));
        $this->assertNull($s->depuisPourInventaire(new DateTimeImmutable('2026-12-10 20:30', $tz), $ven)); // jeudi soir
    }
}
