<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

/** Fournisseurs, ingrédients, allergènes, recettes. */
class Referentiels extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id'             => ['type' => 'INT', 'auto_increment' => true],
            'nom'            => ['type' => 'VARCHAR', 'constraint' => 80],
            'email_commande' => ['type' => 'VARCHAR', 'constraint' => 150, 'null' => true],
            'telephone'      => ['type' => 'VARCHAR', 'constraint' => 20, 'null' => true],
            'mode_commande'  => ['type' => 'ENUM', 'constraint' => ['email_pdf', 'sms', 'manuel'], 'default' => 'manuel'],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey('nom')->createTable('fournisseurs');

        $this->forge->addField([
            'id'             => ['type' => 'INT', 'auto_increment' => true],
            'nom'            => ['type' => 'VARCHAR', 'constraint' => 120],
            'unite_totale'   => ['type' => 'ENUM', 'constraint' => ['kg', 'L', 'pieces', 'cubes', 'tiges', 'gousses']],
            'stock_securite' => ['type' => 'DECIMAL', 'constraint' => '10,2', 'default' => 0],
            'prix_unitaire'  => ['type' => 'DECIMAL', 'constraint' => '10,2', 'null' => true],
            'zone'           => ['type' => 'VARCHAR', 'constraint' => 60, 'null' => true],
            'fournisseur_id' => ['type' => 'INT', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey('nom')->createTable('ingredients');

        $this->forge->addField([
            'id'  => ['type' => 'TINYINT', 'auto_increment' => true],
            'nom' => ['type' => 'VARCHAR', 'constraint' => 40],
        ]);
        $this->forge->addPrimaryKey('id')->createTable('allergenes');

        $this->forge->addField([
            'id'         => ['type' => 'INT', 'auto_increment' => true],
            'titre'      => ['type' => 'VARCHAR', 'constraint' => 150],
            'type'       => ['type' => 'ENUM', 'constraint' => ['entree', 'plat', 'repas_complet']],
            'regime'     => ['type' => 'ENUM', 'constraint' => ['vegan', 'vegetarien']],
            'origine'    => ['type' => 'VARCHAR', 'constraint' => 40, 'null' => true],
            'statut'     => ['type' => 'ENUM', 'constraint' => ['brouillon', 'validee'], 'default' => 'brouillon'],
            'valide_par' => ['type' => 'INT', 'null' => true],
            'valide_le'  => ['type' => 'DATETIME', 'null' => true],
            'recommandations' => ['type' => 'TEXT', 'null' => true],
            'created_at' => ['type' => 'DATETIME', 'null' => true],
            'updated_at' => ['type' => 'DATETIME', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey('titre')->createTable('recettes');

        $this->forge->addField([
            'id'            => ['type' => 'INT', 'auto_increment' => true],
            'recette_id'    => ['type' => 'INT'],
            'ingredient_id' => ['type' => 'INT'],
            'portion'       => ['type' => 'DECIMAL', 'constraint' => '10,3'],
            'unite_portion' => ['type' => 'ENUM', 'constraint' => ['g', 'cl', 'piece', 'cube', 'tige', 'gousse']],
            'precision'     => ['type' => 'VARCHAR', 'constraint' => 150, 'null' => true],
            'section'       => ['type' => 'VARCHAR', 'constraint' => 80, 'null' => true],
            'ordre'         => ['type' => 'SMALLINT'],
        ]);
        $this->forge->addPrimaryKey('id')->createTable('recette_ingredients');

        $this->forge->addField([
            'id'         => ['type' => 'INT', 'auto_increment' => true],
            'recette_id' => ['type' => 'INT'],
            'ordre'      => ['type' => 'SMALLINT'],
            'texte'      => ['type' => 'TEXT'],
        ]);
        $this->forge->addPrimaryKey('id')->createTable('recette_phases');

        $this->forge->addField([
            'recette_id'   => ['type' => 'INT'],
            'allergene_id' => ['type' => 'TINYINT'],
        ]);
        $this->forge->addPrimaryKey(['recette_id', 'allergene_id'])->createTable('recette_allergenes');

        $this->forge->addField([
            'id'               => ['type' => 'INT', 'auto_increment' => true],
            'article'          => ['type' => 'VARCHAR', 'constraint' => 120],
            'qte_fixe'         => ['type' => 'DECIMAL', 'constraint' => '10,2', 'null' => true],
            'unite'            => ['type' => 'VARCHAR', 'constraint' => 20],
            'base_repas'       => ['type' => 'ENUM', 'constraint' => ['petit_dejeuner', 'dejeuner', 'diner', 'tous'], 'null' => true],
            'qte_par_personne' => ['type' => 'DECIMAL', 'constraint' => '10,3', 'null' => true],
            'fournisseur_id'   => ['type' => 'INT', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id')->createTable('courses_permanentes');

        $this->forge->addField([
            'id'    => ['type' => 'INT', 'auto_increment' => true],
            'nom'   => ['type' => 'VARCHAR', 'constraint' => 80],
            'email' => ['type' => 'VARCHAR', 'constraint' => 150],
            'role'  => ['type' => 'ENUM', 'constraint' => ['gestionnaire', 'responsable_recettes']],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey('email')->createTable('utilisateurs');
    }

    public function down()
    {
        foreach (['utilisateurs', 'courses_permanentes', 'recette_allergenes', 'recette_phases', 'recette_ingredients', 'recettes', 'allergenes', 'ingredients', 'fournisseurs'] as $t) {
            $this->forge->dropTable($t, true);
        }
    }
}
