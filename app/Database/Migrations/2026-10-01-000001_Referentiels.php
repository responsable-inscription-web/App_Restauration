<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

/**
 * Fournisseurs, ingrédients, allergènes, recettes, achats permanents, utilisateurs.
 *
 * Conventions (ADR-005, ADR-007) :
 * - chaque ligne a un identifiant numérique stable ; les noms sont des LIBELLÉS modifiables ;
 * - une valeur inconnue est NULL, jamais 0 par défaut : un zéro est toujours un vrai zéro.
 */
class Referentiels extends Migration
{
    public function up()
    {
        // Mode de commande (décisions du 20/10/2026) :
        //  liste_pdf          « Drive - Hyper U » : liste PDF à cocher, commande passée en ligne, pas d'e-mail
        //  brouillon_email_pdf « Cadencier - Hyper U » : brouillon Gmail + PDF, relu et envoyé par l'utilisateur
        //  sms                Mme Ledru : lien sms: + QR SMSTO (pas d'envoi SMS payant)
        //  email_pdf          envoi direct (non utilisé aujourd'hui, gardé pour un futur fournisseur)
        //  manuel             Promocash, Manjushri… : section listée, commande à la main
        $this->forge->addField([
            'id'              => ['type' => 'INT', 'auto_increment' => true],
            'nom'             => ['type' => 'VARCHAR', 'constraint' => 80, 'comment' => 'libellé affiché, modifiable'],
            'mode_commande'   => ['type' => 'ENUM', 'constraint' => ['liste_pdf', 'brouillon_email_pdf', 'sms', 'email_pdf', 'manuel'], 'default' => 'manuel'],
            'email_commande'  => ['type' => 'VARCHAR', 'constraint' => 150, 'null' => true],
            'telephone'       => ['type' => 'VARCHAR', 'constraint' => 20, 'null' => true],
            'ordre_commande'  => ['type' => 'SMALLINT', 'null' => true, 'comment' => 'ordre de passage le vendredi : Drive, Ledru, cadencier…'],
            'delai_jours'     => ['type' => 'TINYINT', 'null' => true, 'comment' => 'jours avant la livraison (ex. 1 = la veille)'],
            'heure_limite'    => ['type' => 'TIME', 'null' => true, 'comment' => 'heure limite de commande ce jour-là'],
            'actif'           => ['type' => 'BOOLEAN', 'default' => true],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey('nom')->createTable('fournisseurs');

        // Une seule unité canonique par ingrédient (audit + plan du 08/12/2026 : 175 noms, une unité chacun).
        $this->forge->addField([
            'id'             => ['type' => 'INT', 'auto_increment' => true],
            'nom'            => ['type' => 'VARCHAR', 'constraint' => 120, 'comment' => 'libellé canonique, modifiable sans rien casser'],
            'unite'          => ['type' => 'ENUM', 'constraint' => ['kg', 'L', 'pieces', 'cubes', 'tiges', 'gousses', 'bottes'], 'comment' => 'unité canonique : stock, besoins, commandes'],
            'stock_securite' => ['type' => 'DECIMAL', 'constraint' => '10,3', 'null' => true, 'comment' => 'NULL = non renseigné (≠ 0)'],
            'prix_unitaire'  => ['type' => 'DECIMAL', 'constraint' => '10,4', 'null' => true, 'comment' => 'TTC par unité canonique ; NULL = inconnu'],
            'prix_source'    => ['type' => 'VARCHAR', 'constraint' => 200, 'null' => true, 'comment' => 'traçabilité : facture (IA), saisie, date'],
            'contenance'     => ['type' => 'DECIMAL', 'constraint' => '10,2', 'null' => true, 'comment' => 'g ou cl par boîte/bouteille, saisi au comptage (ex-colonne J)'],
            'fournisseur_id' => ['type' => 'INT', 'null' => true, 'comment' => 'fournisseur par défaut ; NULL = « À classer »'],
            'actif'          => ['type' => 'BOOLEAN', 'default' => true],
            'cree_le'        => ['type' => 'DATETIME', 'null' => true],
            'modifie_le'     => ['type' => 'DATETIME', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey('nom')->createTable('ingredients');

        $this->forge->addField([
            'id'  => ['type' => 'TINYINT', 'auto_increment' => true],
            'nom' => ['type' => 'VARCHAR', 'constraint' => 40],
        ]);
        $this->forge->addPrimaryKey('id')->createTable('allergenes');

        // type : sert au tirage aléatoire (1b). Depuis le 07/12/2026 le menu propose une seule liste
        // alphabétique, sans tri entrée / plat.
        $this->forge->addField([
            'id'              => ['type' => 'INT', 'auto_increment' => true],
            'titre'           => ['type' => 'VARCHAR', 'constraint' => 150, 'comment' => 'libellé, renommable sans casser menus ni historique'],
            'type'            => ['type' => 'ENUM', 'constraint' => ['entree', 'plat', 'repas_complet']],
            'regime'          => ['type' => 'ENUM', 'constraint' => ['vegan', 'vegetarien']],
            'statut'          => ['type' => 'ENUM', 'constraint' => ['brouillon', 'validee'], 'default' => 'brouillon'],
            'valide_par'      => ['type' => 'INT', 'null' => true],
            'valide_le'       => ['type' => 'DATETIME', 'null' => true],
            'recommandations' => ['type' => 'TEXT', 'null' => true],
            'supprimee_le'    => ['type' => 'DATETIME', 'null' => true, 'comment' => 'suppression logique : un menu type peut dire « recette supprimée »'],
            'ref_sheets'      => ['type' => 'VARCHAR', 'constraint' => 120, 'null' => true, 'comment' => 'provenance à la migration : gid + nom d\'onglet (traçabilité seulement)'],
            'cree_le'         => ['type' => 'DATETIME', 'null' => true],
            'modifie_le'      => ['type' => 'DATETIME', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey('titre')->createTable('recettes');

        // Décision Popote du 08/12/2026 : pas de champ « origine » (pays) sur la recette.
        // base : sur quel nombre de convives la portion se multiplie. C'est TOUT ce qui porte les
        // versions VSG (décision du 08/12/2026, soir) : pas de texte de dérivation, le bon calcul suffit.
        //  tous        total des repas ($F$3 dans la fiche Sheets)
        //  vegetarien  convives non VSG : l'ingrédient qui n'est pas sans gluten / vegan ($D$4)
        //  vsg         convives végétaliens sans gluten : le remplaçant ($D$3)
        $this->forge->addField([
            'id'            => ['type' => 'INT', 'auto_increment' => true],
            'recette_id'    => ['type' => 'INT'],
            'ingredient_id' => ['type' => 'INT'],
            'portion'       => ['type' => 'DECIMAL', 'constraint' => '10,4', 'null' => true, 'comment' => 'par personne ; NULL = portion manquante, signalée (41 cas à l\'audit du 07/12)'],
            'unite_portion' => ['type' => 'ENUM', 'constraint' => ['g', 'cl', 'piece', 'cube', 'tige', 'gousse', 'botte']],
            'base'          => ['type' => 'ENUM', 'constraint' => ['tous', 'vegetarien', 'vsg'], 'default' => 'tous'],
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

        // Tout ce qui s'achète est un ingrédient du référentiel (la salade l'est devenue en août 2026) :
        // un achat permanent pointe donc sur un ingrédient, plus sur un libellé libre.
        $this->forge->addField([
            'id'               => ['type' => 'INT', 'auto_increment' => true],
            'ingredient_id'    => ['type' => 'INT'],
            'qte_fixe'         => ['type' => 'DECIMAL', 'constraint' => '10,3', 'null' => true],
            'base_repas'       => ['type' => 'ENUM', 'constraint' => ['petit_dejeuner', 'dejeuner', 'diner', 'tous'], 'null' => true],
            'qte_par_personne' => ['type' => 'DECIMAL', 'constraint' => '10,4', 'null' => true],
            'note'             => ['type' => 'VARCHAR', 'constraint' => 150, 'null' => true],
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
