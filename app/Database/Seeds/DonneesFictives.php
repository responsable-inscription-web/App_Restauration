<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;

/**
 * Jeu de données FICTIVES pour démonstration et tests : php spark db:seed DonneesFictives
 * Source : app/Database/Seeds/fictives/*.json (lisibles et modifiables sans PHP).
 * Aucune donnée réelle : noms, contacts, prix et effectifs sont inventés.
 * Voir docs/06-donnees-fictives.md pour le scénario et les résultats attendus.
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

        $ing = [];
        foreach ($this->lire('ingredients.json') as $i) {
            $i['fournisseur_id'] = $fourn[$i['fournisseur']] ?? null;
            unset($i['fournisseur']);
            $this->db->table('ingredients')->insert($i);
            $ing[$i['nom']] = $this->db->insertID();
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
                'origine' => $r['origine'], 'statut' => $r['statut'],
                'valide_par' => $r['statut'] === 'validee' ? $users['responsable_recettes'] : null,
                'valide_le'  => $r['statut'] === 'validee' ? '2026-09-30 10:00:00' : null,
            ]);
            $id = $rec[$r['titre']] = $this->db->insertID();
            foreach ($r['ingredients'] as $n => $x) {
                $this->db->table('recette_ingredients')->insert([
                    'recette_id' => $id, 'ingredient_id' => $ing[$x['ingredient']], 'portion' => $x['portion'],
                    'unite_portion' => $x['unite_portion'], 'precision' => $x['precision'],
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
            $c['fournisseur_id'] = $fourn[$c['fournisseur']] ?? null;
            unset($c['fournisseur']);
            $this->db->table('courses_permanentes')->insert($c);
        }

        $s = $this->lire('semaine.json');
        $this->db->table('semaines')->insert(['date_debut' => $s['date_debut'], 'profil' => $s['profil'], 'etat' => $s['etat']]);
        $semaineId = $this->db->insertID();
        foreach ($s['services'] as $sv) {
            $this->db->table('services')->insert([
                'semaine_id' => $semaineId, 'jour' => $sv['jour'], 'moment' => $sv['moment'],
                'chef' => $sv['chef'], 'theme' => $sv['theme'],
            ]);
            $svId = $this->db->insertID();
            foreach ($sv['recettes'] as $x) {
                $this->db->table('service_recettes')->insert(['service_id' => $svId, 'recette_id' => $rec[$x['recette']], 'role' => $x['role']]);
            }
        }

        $rp = $this->lire('repas_prevus.json');
        foreach ($rp['lignes'] as $l) {
            $this->db->table('repas_prevus')->insert($l + ['lu_le' => $rp['lu_le']]);
        }

        $inv = $this->lire('inventaire.json');
        $this->db->table('inventaires')->insert(['semaine_id' => $semaineId, 'compte_le' => $inv['compte_le']]);
        $invId = $this->db->insertID();
        foreach ($inv['lignes'] as $l) {
            $this->db->table('inventaire_lignes')->insert(['inventaire_id' => $invId, 'ingredient_id' => $ing[$l['ingredient']], 'quantite' => $l['quantite']]);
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
