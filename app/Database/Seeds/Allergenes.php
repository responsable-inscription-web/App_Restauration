<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;

/** Les 14 allergènes à déclaration obligatoire, dans l'ordre de l'outil actuel. */
class Allergenes extends Seeder
{
    public function run()
    {
        $noms = ['Gluten', 'Crustacés', 'Œufs', 'Poisson', 'Arachide', 'Soja', 'Lait',
            'Fruits à coques', 'Céleri', 'Moutarde', 'Sésame', 'Sulfites', 'Lupin', 'Mollusques'];
        foreach ($noms as $nom) {
            $this->db->table('allergenes')->insert(['nom' => $nom]);
        }
    }
}
