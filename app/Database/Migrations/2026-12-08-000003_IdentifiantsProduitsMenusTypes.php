<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

/**
 * Cahier des charges du 07/11/2026 (Notion : « Identifiants stables, menus types et comptage par scan »).
 * Synonymes, substitutions SG / vegan, produits fournisseur, zones et emplacements (scan NFC/QR),
 * menus types, paramètres historisés.
 */
class IdentifiantsProduitsMenusTypes extends Migration
{
    public function up()
    {
        // « Persil » et « Persil plat » pointent sur le même ingrédient : remplace cleIngredient() et ALIAS.
        // Comparaison exacte sous une collation insensible à la casse et aux accents.
        $this->forge->addField([
            'id'            => ['type' => 'INT', 'auto_increment' => true],
            'ingredient_id' => ['type' => 'INT'],
            'synonyme'      => ['type' => 'VARCHAR', 'constraint' => 120],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey('synonyme')->createTable('ingredient_synonymes');

        // Chaque ingrédient connaît son équivalent sans gluten et son équivalent vegan.
        // Pas de ligne = pas de substitution connue (signalé), jamais un remplaçant deviné.
        // Exclusions décidées le 08/12/2026 : sauce soja, béchamel, miel → aucune substitution.
        $this->forge->addField([
            'ingredient_id' => ['type' => 'INT'],
            'regime'        => ['type' => 'ENUM', 'constraint' => ['sans_gluten', 'vegan']],
            'substitut_id'  => ['type' => 'INT', 'null' => true, 'comment' => 'NULL = retiré sans remplaçant (décision explicite)'],
            'ratio'         => ['type' => 'DECIMAL', 'constraint' => '6,3', 'default' => 1, 'comment' => 'quantité de substitut pour 1 de l\'original'],
            'note'          => ['type' => 'VARCHAR', 'constraint' => 200, 'null' => true],
        ]);
        $this->forge->addPrimaryKey(['ingredient_id', 'regime'])->createTable('ingredient_substitutions');

        // Le produit tel que le fournisseur le vend : remplace la colonne K du cadencier Hyper U
        // (appariement nom → nom fait à la main ; 28 correspondances sur 34 inertes au 26/10/2026).
        $this->forge->addField([
            'id'                => ['type' => 'INT', 'auto_increment' => true],
            'ingredient_id'     => ['type' => 'INT'],
            'fournisseur_id'    => ['type' => 'INT'],
            'designation'       => ['type' => 'VARCHAR', 'constraint' => 150, 'comment' => 'libellé du fournisseur, ex. « Carotte vrac kg »'],
            'reference'         => ['type' => 'VARCHAR', 'constraint' => 40, 'null' => true, 'comment' => 'code article du cadencier'],
            'ean'               => ['type' => 'VARCHAR', 'constraint' => 14, 'null' => true],
            'conditionnement'   => ['type' => 'VARCHAR', 'constraint' => 60, 'null' => true, 'comment' => 'ex. « carton 6 × 1 L », « par 12 kg »'],
            'facteur'           => ['type' => 'DECIMAL', 'constraint' => '10,4', 'null' => true, 'comment' => 'unités canoniques par conditionnement ; NULL = pas d\'arrondi possible (signalé)'],
            'prix_ttc'          => ['type' => 'DECIMAL', 'constraint' => '10,4', 'null' => true, 'comment' => 'prix d\'un conditionnement'],
            'prix_releve_le'    => ['type' => 'DATE', 'null' => true],
            'par_defaut'        => ['type' => 'BOOLEAN', 'default' => false, 'comment' => 'produit retenu pour cet ingrédient chez ce fournisseur'],
            'actif'             => ['type' => 'BOOLEAN', 'default' => true],
        ]);
        $this->forge->addPrimaryKey('id')->addKey(['ingredient_id', 'fournisseur_id'])->createTable('produits_fournisseur');

        // Découpage physique de la réserve. ordre = ordre de passage dans la pièce (comptage calé sur les étagères).
        $this->forge->addField([
            'id'          => ['type' => 'INT', 'auto_increment' => true],
            'nom'         => ['type' => 'VARCHAR', 'constraint' => 60],
            'ordre'       => ['type' => 'SMALLINT'],
            'temperature' => ['type' => 'ENUM', 'constraint' => ['ambiante', 'froid_positif', 'froid_negatif'], 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey('nom')->createTable('zones');

        // L'étiquette va sur l'étagère, pas sur le produit (décision du 07/11/2026 : NFC + QR de secours,
        // même code dans les deux). Un ingrédient peut avoir plusieurs emplacements (réserve, chambre froide).
        $this->forge->addField([
            'id'            => ['type' => 'INT', 'auto_increment' => true],
            'zone_id'       => ['type' => 'INT'],
            'ingredient_id' => ['type' => 'INT'],
            'ordre'         => ['type' => 'SMALLINT', 'comment' => 'ordre sur l\'étagère dans la zone'],
            'code'          => ['type' => 'VARCHAR', 'constraint' => 20, 'comment' => 'contenu de la puce NFC et du QR, ex. « E-0042 »'],
            'nfc_uid'       => ['type' => 'VARCHAR', 'constraint' => 32, 'null' => true, 'comment' => 'UID matériel de la puce, contrôle seulement'],
            'pose_le'       => ['type' => 'DATE', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey('code')->createTable('emplacements');

        // Menus types : entrée et plat uniquement, 14 services ; ni chefs, ni dates, ni nombre de repas.
        $this->forge->addField([
            'id'       => ['type' => 'INT', 'auto_increment' => true],
            'nom'      => ['type' => 'VARCHAR', 'constraint' => 80, 'comment' => 'ex. « Automne 1 », « Pic 100 couverts »'],
            'note'     => ['type' => 'VARCHAR', 'constraint' => 250, 'null' => true],
            'cree_par' => ['type' => 'INT'],
            'cree_le'  => ['type' => 'DATETIME'],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey('nom')->createTable('menus_types');

        $this->forge->addField([
            'menu_type_id'  => ['type' => 'INT'],
            'jour_rang'     => ['type' => 'TINYINT', 'comment' => '0 = vendredi … 6 = jeudi'],
            'moment'        => ['type' => 'ENUM', 'constraint' => ['midi', 'soir']],
            'position'      => ['type' => 'TINYINT', 'comment' => '1 = case haute, 2 = case basse'],
            'recette_id'    => ['type' => 'INT', 'null' => true],
            'recette_titre' => ['type' => 'VARCHAR', 'constraint' => 150, 'comment' => 'titre au moment de l\'enregistrement : lecture et secours'],
        ]);
        $this->forge->addPrimaryKey(['menu_type_id', 'jour_rang', 'moment', 'position'])->createTable('menus_types_lignes');

        // Paramètres et leur historique (ancienne valeur, date, auteur).
        $this->forge->addField([
            'cle'        => ['type' => 'VARCHAR', 'constraint' => 60],
            'valeur'     => ['type' => 'TEXT', 'null' => true],
            'modifie_le' => ['type' => 'DATETIME', 'null' => true],
            'modifie_par' => ['type' => 'INT', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('cle')->createTable('parametres');

        $this->forge->addField([
            'id'       => ['type' => 'INT', 'auto_increment' => true],
            'cle'      => ['type' => 'VARCHAR', 'constraint' => 60],
            'ancienne' => ['type' => 'TEXT', 'null' => true],
            'nouvelle' => ['type' => 'TEXT', 'null' => true],
            'le'       => ['type' => 'DATETIME'],
            'par'      => ['type' => 'INT', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id')->createTable('parametres_historique');
    }

    public function down()
    {
        foreach (['parametres_historique', 'parametres', 'menus_types_lignes', 'menus_types', 'emplacements', 'zones',
            'produits_fournisseur', 'ingredient_substitutions', 'ingredient_synonymes'] as $t) {
            $this->forge->dropTable($t, true);
        }
    }
}
