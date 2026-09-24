<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

/**
 * Semaines, services, repas prévus, inventaires, quantités forcées, commandes, sources ROTA.
 * Contrainte clé : semaines.date_debut est toujours un vendredi (contrôle applicatif).
 */
class Semaines extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id'         => ['type' => 'INT', 'auto_increment' => true],
            'date_debut' => ['type' => 'DATE'],
            'profil'     => ['type' => 'ENUM', 'constraint' => ['standard', 'gros_evenement'], 'default' => 'standard'],
            'etat'       => ['type' => 'ENUM', 'constraint' => ['planifiee', 'validee', 'commandee', 'cloturee'], 'default' => 'planifiee'],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey('date_debut')->createTable('semaines');

        $this->forge->addField([
            'id'         => ['type' => 'INT', 'auto_increment' => true],
            'semaine_id' => ['type' => 'INT'],
            'jour'       => ['type' => 'DATE'],
            'moment'     => ['type' => 'ENUM', 'constraint' => ['midi', 'soir']],
            'chef'       => ['type' => 'VARCHAR', 'constraint' => 80, 'null' => true],
            'theme'      => ['type' => 'VARCHAR', 'constraint' => 40, 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey(['jour', 'moment'])->createTable('services');

        $this->forge->addField([
            'service_id' => ['type' => 'INT'],
            'recette_id' => ['type' => 'INT'],
            'role'       => ['type' => 'ENUM', 'constraint' => ['entree', 'plat', 'complet']],
        ]);
        $this->forge->addPrimaryKey(['service_id', 'role'])->createTable('service_recettes');

        $this->forge->addField([
            'jour'       => ['type' => 'DATE'],
            'service'    => ['type' => 'ENUM', 'constraint' => ['petit_dejeuner', 'dejeuner', 'diner']],
            'total'      => ['type' => 'SMALLINT'],
            'vegetarien' => ['type' => 'SMALLINT', 'null' => true],
            'vsg'        => ['type' => 'SMALLINT', 'null' => true],
            'lu_le'      => ['type' => 'DATETIME'],
        ]);
        $this->forge->addPrimaryKey(['jour', 'service'])->createTable('repas_prevus');

        $this->forge->addField([
            'id'         => ['type' => 'INT', 'auto_increment' => true],
            'semaine_id' => ['type' => 'INT'],
            'compte_le'  => ['type' => 'DATETIME'],
        ]);
        $this->forge->addPrimaryKey('id')->createTable('inventaires');

        $this->forge->addField([
            'inventaire_id' => ['type' => 'INT'],
            'ingredient_id' => ['type' => 'INT'],
            'quantite'      => ['type' => 'DECIMAL', 'constraint' => '10,2'],
        ]);
        $this->forge->addPrimaryKey(['inventaire_id', 'ingredient_id'])->createTable('inventaire_lignes');

        $this->forge->addField([
            'semaine_id'    => ['type' => 'INT'],
            'ingredient_id' => ['type' => 'INT'],
            'quantite'      => ['type' => 'DECIMAL', 'constraint' => '10,2'],
            'motif'         => ['type' => 'VARCHAR', 'constraint' => 200],
            'par'           => ['type' => 'INT'],
            'le'            => ['type' => 'DATETIME'],
        ]);
        $this->forge->addPrimaryKey(['semaine_id', 'ingredient_id'])->createTable('quantites_forcees');

        $this->forge->addField([
            'id'             => ['type' => 'INT', 'auto_increment' => true],
            'semaine_id'     => ['type' => 'INT'],
            'fournisseur_id' => ['type' => 'INT'],
            'livraison_le'   => ['type' => 'DATE'],
            'envoyee_le'     => ['type' => 'DATETIME', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id')->createTable('commandes');

        $this->forge->addField([
            'commande_id'   => ['type' => 'INT'],
            'ingredient_id' => ['type' => 'INT'],
            'quantite'      => ['type' => 'DECIMAL', 'constraint' => '10,2'],
        ]);
        $this->forge->addPrimaryKey(['commande_id', 'ingredient_id'])->createTable('commande_lignes');

        $this->forge->addField([
            'annee'      => ['type' => 'SMALLINT'],
            'mois'       => ['type' => 'TINYINT'],
            'fichier_id' => ['type' => 'VARCHAR', 'constraint' => 100],
        ]);
        $this->forge->addPrimaryKey(['annee', 'mois'])->createTable('sources_rota');
    }

    public function down()
    {
        foreach (['sources_rota', 'commande_lignes', 'commandes', 'quantites_forcees', 'inventaire_lignes',
            'inventaires', 'repas_prevus', 'service_recettes', 'services', 'semaines'] as $t) {
            $this->forge->dropTable($t, true);
        }
    }
}
