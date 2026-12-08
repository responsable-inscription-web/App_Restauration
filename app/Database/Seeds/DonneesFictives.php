<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;

/**
 * Jeu de données FICTIVES pour démonstration et tests : php spark db:seed DonneesFictives
 * Source : app/Database/Seeds/fictives/*.json (lisibles et modifiables sans PHP).
 * Aucune donnée réelle : noms, contacts, prix et effectifs sont inventés.
 * Voir docs/06-donnees-fictives.md pour le scénario et les résultats attendus.
 * Schéma du 08/12/2026 : unité canonique, zones + emplacements (codes d'étiquette fictifs),
 * achats permanents rattachés à un ingrédient, cases de menu par position, inventaire non
 * destructif (ouvert_le + compte_le par ligne). NULL = inconnu, jamais 0 (ADR-007).
 */
class DonneesFictives extends Seeder
{
    private string $dir = __DIR__ . '/fictives/';

    public function run()
    {
        $this->call(Allergenes::class);

        $fourn = [];
        foreach ($this->lire('fournisseurs.json') as $f) {
            $this->db->table('fournisseurs')->insert($f);
            $fourn[$f['nom']] = $this->db->insertID();
        }

        // Zones dans l'ordre de première apparition ; un emplacement (étiquette) par ingrédient.
        $ing = $zones = [];
        $rangDansZone = [];
        foreach ($this->lire('ingredients.json') as $i) {
            $zone = $i['zone'] ?? null;
            $fournisseurId = $fourn[$i['fournisseur']] ?? null;   // NULL = « À classer »
            unset($i['zone'], $i['fournisseur']);
            $this->db->table('ingredients')->insert($i + ['fournisseur_id' => $fournisseurId]);
            $id = $ing[$i['nom']] = $this->db->insertID();

            if ($zone === null) {
                continue;                                           // sans zone : signalé par l'écran de santé
            }
            if (! isset($zones[$zone])) {
                $this->db->table('zones')->insert(['nom' => $zone, 'ordre' => count($zones) + 1]);
                $zones[$zone] = $this->db->insertID();
            }
            $rangDansZone[$zone] = ($rangDansZone[$zone] ?? 0) + 1;
            $this->db->table('emplacements')->insert([
                'zone_id' => $zones[$zone], 'ingredient_id' => $id, 'ordre' => $rangDansZone[$zone],
                'code'    => sprintf('E-%04d', $id),
            ]);
        }

        $users = [];
        foreach ($this->lire('utilisateurs.json') as $u) {
            $this->db->table('utilisateurs')->insert($u);
            $users[$u['role']] = $this->db->insertID();
        }

        $allg = array_column($this->db->table('allergenes')->get()->getResultArray(), 'id', 'nom');
        $rec = [];
        foreach ($this->lire('recettes.json') as $r) {
            $this->db->table('recettes')->insert([
                'titre' => $r['titre'], 'type' => $r['type'], 'regime' => $r['regime'],
                'statut' => $r['statut'],
                'valide_par' => $r['statut'] === 'validee' ? $users['responsable_recettes'] : null,
                'valide_le'  => $r['statut'] === 'validee' ? '2026-09-30 10:00:00' : null,
            ]);
            $id = $rec[$r['titre']] = $this->db->insertID();
            foreach ($r['ingredients'] as $n => $x) {
                $this->db->table('recette_ingredients')->insert([
                    'recette_id' => $id, 'ingredient_id' => $ing[$x['ingredient']], 'portion' => $x['portion'],
                    'unite_portion' => $x['unite_portion'], 'base' => $x['base'] ?? 'tous', 'precision' => $x['precision'],
                    'section' => $x['section'], 'ordre' => $n + 1,
                ]);
            }
            foreach ($r['phases'] as $n => $texte) {
                $this->db->table('recette_phases')->insert(['recette_id' => $id, 'ordre' => $n + 1, 'texte' => $texte]);
            }
            foreach ($r['allergenes'] as $a) {
                $this->db->table('recette_allergenes')->insert(['recette_id' => $id, 'allergene_id' => $allg[$a]]);
            }
        }

        foreach ($this->lire('courses_permanentes.json') as $c) {
            $c['ingredient_id'] = $ing[$c['ingredient']];      // le fournisseur est celui de l'ingrédient
            unset($c['ingredient']);
            $this->db->table('courses_permanentes')->insert($c);
        }

        $s = $this->lire('semaine.json');
        $this->db->table('semaines')->insert([
            'date_debut' => $s['date_debut'], 'profil' => $s['profil'], 'etat' => $s['etat'],
            'besoins_depuis_jour' => $s['besoins_depuis_jour'] ?? null, 'besoins_depuis_moment' => $s['besoins_depuis_moment'] ?? null,
        ]);
        $semaineId = $this->db->insertID();
        foreach ($s['services'] as $sv) {
            $this->db->table('services')->insert([
                'semaine_id' => $semaineId, 'jour' => $sv['jour'], 'moment' => $sv['moment'],
                'chef' => $sv['chef'], 'theme' => $sv['theme'],
            ]);
            $svId = $this->db->insertID();
            foreach ($sv['recettes'] as $x) {
                $this->db->table('service_recettes')->insert(['service_id' => $svId, 'position' => $x['position'], 'recette_id' => $rec[$x['recette']]]);
            }
        }

        $rp = $this->lire('repas_prevus.json');
        foreach ($rp['lignes'] as $l) {
            $this->db->table('repas_prevus')->insert($l + ['source' => 'kbs2', 'lu_le' => $rp['lu_le']]);
        }

        $inv = $this->lire('inventaire.json');
        $this->db->table('inventaires')->insert(['semaine_id' => $semaineId, 'ouvert_le' => $inv['ouvert_le']]);
        $invId = $this->db->insertID();
        foreach ($inv['lignes'] as $l) {
            // quantite 0 = « Épuisé » (vrai zéro) ; un ingrédient absent de la liste = non compté.
            $this->db->table('inventaire_lignes')->insert([
                'inventaire_id' => $invId, 'ingredient_id' => $ing[$l['ingredient']], 'quantite' => $l['quantite'],
                'saisie' => 'unite', 'compte_le' => $l['compte_le'] ?? $inv['ouvert_le'],
            ]);
        }

        foreach ($this->lire('quantites_forcees.json') as $q) {
            $this->db->table('quantites_forcees')->insert([
                'semaine_id' => $semaineId, 'ingredient_id' => $ing[$q['ingredient']], 'quantite' => $q['quantite'],
                'motif' => $q['motif'], 'par' => $users['gestionnaire'], 'le' => '2026-10-08 21:00:00',
            ]);
        }

        foreach ($this->lire('sources_rota.json') as $r) {
            $this->db->table('sources_rota')->insert($r);
        }
    }

    private function lire(string $fichier): array
    {
        return json_decode(file_get_contents($this->dir . $fichier), true, 512, JSON_THROW_ON_ERROR);
    }
}
