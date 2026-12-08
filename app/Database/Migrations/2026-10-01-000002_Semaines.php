<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

/**
 * Semaines, services, repas prévus, inventaires (+ journal des synchros), quantités forcées, commandes,
 * sources ROTA, suivi de la semaine.
 * Contrainte clé : semaines.date_debut est toujours un vendredi (contrôle applicatif).
 * Règle ADR-007 : une donnée absente est NULL et s'affiche « inconnu », jamais 0.
 */
class Semaines extends Migration
{
    public function up()
    {
        // besoins_depuis_* : à partir de quel service le reste de la semaine en cours est compté
        // (bouton 3, _Config!B2 « Lu|M » dans les Sheets ; défaut lundi midi depuis le 20/10/2026).
        $this->forge->addField([
            'id'                     => ['type' => 'INT', 'auto_increment' => true],
            'date_debut'             => ['type' => 'DATE'],
            'profil'                 => ['type' => 'ENUM', 'constraint' => ['standard', 'gros_evenement'], 'default' => 'standard'],
            'etat'                   => ['type' => 'ENUM', 'constraint' => ['planifiee', 'validee', 'commandee', 'cloturee'], 'default' => 'planifiee'],
            'besoins_depuis_jour'    => ['type' => 'TINYINT', 'null' => true, 'comment' => '0 = vendredi … 6 = jeudi ; NULL = défaut (lundi)'],
            'besoins_depuis_moment'  => ['type' => 'ENUM', 'constraint' => ['midi', 'soir'], 'null' => true],
            'menu_type_id'           => ['type' => 'INT', 'null' => true, 'comment' => 'menu type chargé, pour mémoire'],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey('date_debut')->createTable('semaines');

        $this->forge->addField([
            'id'         => ['type' => 'INT', 'auto_increment' => true],
            'semaine_id' => ['type' => 'INT'],
            'jour'       => ['type' => 'DATE'],
            'moment'     => ['type' => 'ENUM', 'constraint' => ['midi', 'soir']],
            'chef'       => ['type' => 'VARCHAR', 'constraint' => 80, 'null' => true, 'comment' => 'lu dans la ROTA ; NULL = pas de chef trouvé (signalé)'],
            'chef_lu_le' => ['type' => 'DATETIME', 'null' => true, 'comment' => 'dernière relecture de la ROTA pour ce service'],
            'fiche_imprimee_le' => ['type' => 'DATETIME', 'null' => true, 'comment' => 'pour alerter si le chef change après impression'],
            'theme'      => ['type' => 'VARCHAR', 'constraint' => 40, 'null' => true, 'comment' => 'thème libre (« Réveillon ») ; plus de pays'],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey(['jour', 'moment'])->createTable('services');

        // position : case haute / case basse du service. Le type de la recette ne contraint plus
        // la case (une seule liste alphabétique depuis le 07/12/2026).
        $this->forge->addField([
            'service_id' => ['type' => 'INT'],
            'position'   => ['type' => 'TINYINT', 'comment' => '1 = case haute (entrée ou repas complet), 2 = case basse'],
            'recette_id' => ['type' => 'INT'],
        ]);
        $this->forge->addPrimaryKey(['service_id', 'position'])->createTable('service_recettes');

        $this->forge->addField([
            'jour'       => ['type' => 'DATE'],
            'service'    => ['type' => 'ENUM', 'constraint' => ['petit_dejeuner', 'dejeuner', 'diner']],
            'total'      => ['type' => 'SMALLINT', 'null' => true, 'comment' => 'NULL = non lu (≠ 0 repas)'],
            'vegetarien' => ['type' => 'SMALLINT', 'null' => true],
            'vsg'        => ['type' => 'SMALLINT', 'null' => true],
            'source'     => ['type' => 'ENUM', 'constraint' => ['kbs2', 'pdf', 'manuel'], 'default' => 'kbs2'],
            'lu_le'      => ['type' => 'DATETIME'],
        ]);
        $this->forge->addPrimaryKey(['jour', 'service'])->createTable('repas_prevus');

        // Un inventaire par semaine ; ses lignes s'accumulent au fil des synchronisations.
        $this->forge->addField([
            'id'         => ['type' => 'INT', 'auto_increment' => true],
            'semaine_id' => ['type' => 'INT'],
            'ouvert_le'  => ['type' => 'DATETIME'],
        ]);
        $this->forge->addPrimaryKey('id')->addUniqueKey('semaine_id')->createTable('inventaires');

        // Une ligne = un ingrédient compté. Une synchronisation REMPLACE la ligne du même ingrédient et
        // n'efface jamais les autres (incident du 23/10/2026). Remise à zéro : nouvelle semaine seulement.
        //   quantite NULL = commentaire seul / pas de valeur ; 0 = épuisé (vrai zéro).
        //   Pas de prénom : aucune personne n'est enregistrée (décision du 23/10/2026).
        $this->forge->addField([
            'inventaire_id'  => ['type' => 'INT'],
            'ingredient_id'  => ['type' => 'INT'],
            'quantite'       => ['type' => 'DECIMAL', 'constraint' => '10,3', 'null' => true, 'comment' => 'en unité canonique'],
            'saisie'         => ['type' => 'ENUM', 'constraint' => ['unite', 'contenants'], 'default' => 'unite'],
            'nb_contenants'  => ['type' => 'DECIMAL', 'constraint' => '8,2', 'null' => true],
            'contenance'     => ['type' => 'DECIMAL', 'constraint' => '10,2', 'null' => true, 'comment' => 'g ou cl par contenant'],
            'emplacement_id' => ['type' => 'INT', 'null' => true, 'comment' => 'étiquette scannée, si comptage par scan'],
            'puce'           => ['type' => 'ENUM', 'constraint' => ['dlc_courte', 'abime', 'mal_range', 'entame'], 'null' => true],
            'commentaire'    => ['type' => 'TEXT', 'null' => true, 'comment' => 'post-it affiché sur la ligne des besoins'],
            'compte_le'      => ['type' => 'DATETIME', 'comment' => 'horodatage de la dernière saisie de cette ligne'],
            'saisie_uid'     => ['type' => 'VARCHAR', 'constraint' => 40, 'null' => true, 'comment' => 'identifiant de la saisie généré par le téléphone : un renvoi après coupure est sans effet'],
        ]);
        $this->forge->addPrimaryKey(['inventaire_id', 'ingredient_id'])->addKey('saisie_uid')->createTable('inventaire_lignes');

        // Journal des synchronisations de l'appli de comptage (écran /comptage/journal) : rend visible
        // ce qui a été reçu ET refusé — jamais de « ✔ synchronisé » si une ligne a été perdue.
        $this->forge->addField([
            'id'            => ['type' => 'INT', 'auto_increment' => true],
            'inventaire_id' => ['type' => 'INT'],
            'recu_le'       => ['type' => 'DATETIME'],
            'nb_lignes'     => ['type' => 'SMALLINT'],
            'nb_refusees'   => ['type' => 'SMALLINT', 'default' => 0],
            'detail'        => ['type' => 'TEXT', 'null' => true, 'comment' => 'motifs des refus, ligne par ligne (JSON)'],
        ]);
        $this->forge->addPrimaryKey('id')->addKey('inventaire_id')->createTable('comptage_synchros');

        $this->forge->addField([
            'semaine_id'    => ['type' => 'INT'],
            'ingredient_id' => ['type' => 'INT'],
            'quantite'      => ['type' => 'DECIMAL', 'constraint' => '10,3'],
            'motif'         => ['type' => 'VARCHAR', 'constraint' => 200],
            'par'           => ['type' => 'INT'],
            'le'            => ['type' => 'DATETIME'],
        ]);
        $this->forge->addPrimaryKey(['semaine_id', 'ingredient_id'])->createTable('quantites_forcees');

        // Une commande garde ses lignes : historique réel des prix et des quantités (ADR-006).
        $this->forge->addField([
            'id'             => ['type' => 'INT', 'auto_increment' => true],
            'semaine_id'     => ['type' => 'INT'],
            'fournisseur_id' => ['type' => 'INT'],
            'mode'           => ['type' => 'ENUM', 'constraint' => ['liste_pdf', 'brouillon_email_pdf', 'sms', 'email_pdf', 'manuel'], 'comment' => 'copie du mode au moment de la commande'],
            'statut'         => ['type' => 'ENUM', 'constraint' => ['preparee', 'envoyee', 'recue', 'annulee'], 'default' => 'preparee'],
            'livraison_le'   => ['type' => 'DATE', 'null' => true, 'comment' => 'NULL = à saisir (alerte), jamais une date devinée'],
            'preparee_le'    => ['type' => 'DATETIME'],
            'envoyee_le'     => ['type' => 'DATETIME', 'null' => true, 'comment' => 'déclaré par l\'utilisateur (brouillon, SMS et drive partent hors de l\'outil)'],
        ]);
        $this->forge->addPrimaryKey('id')->createTable('commandes');

        $this->forge->addField([
            'id'                     => ['type' => 'INT', 'auto_increment' => true],
            'commande_id'            => ['type' => 'INT'],
            'ingredient_id'          => ['type' => 'INT'],
            'produit_fournisseur_id' => ['type' => 'INT', 'null' => true, 'comment' => 'NULL = pas de produit catalogue (commande en unité canonique)'],
            'quantite_besoin'        => ['type' => 'DECIMAL', 'constraint' => '10,3', 'comment' => 'en unité canonique'],
            'nb_conditionnements'    => ['type' => 'DECIMAL', 'constraint' => '8,2', 'null' => true, 'comment' => 'arrondi au conditionnement d\'achat'],
            'prix_unitaire'          => ['type' => 'DECIMAL', 'constraint' => '10,4', 'null' => true, 'comment' => 'prix connu au moment de la commande ; NULL = inconnu'],
            'cochee'                 => ['type' => 'BOOLEAN', 'default' => false, 'comment' => 'liste Drive à cocher'],
        ]);
        $this->forge->addPrimaryKey('id')->createTable('commande_lignes');

        $this->forge->addField([
            'annee'      => ['type' => 'SMALLINT'],
            'mois'       => ['type' => 'TINYINT'],
            'fichier_id' => ['type' => 'VARCHAR', 'constraint' => 100],
        ]);
        $this->forge->addPrimaryKey(['annee', 'mois'])->createTable('sources_rota');

        // Relecture automatique de la ROTA (2 fois par jour, décision du 08/12/2026) : chaque
        // changement de chef est journalisé ; « apres_impression » déclenche l'alerte « réimprimer ».
        $this->forge->addField([
            'id'               => ['type' => 'INT', 'auto_increment' => true],
            'service_id'       => ['type' => 'INT'],
            'ancien'           => ['type' => 'VARCHAR', 'constraint' => 80, 'null' => true],
            'nouveau'          => ['type' => 'VARCHAR', 'constraint' => 80, 'null' => true],
            'detecte_le'       => ['type' => 'DATETIME'],
            'apres_impression' => ['type' => 'BOOLEAN', 'default' => false],
            'vu_le'            => ['type' => 'DATETIME', 'null' => true, 'comment' => 'alerte acquittée'],
        ]);
        $this->forge->addPrimaryKey('id')->createTable('chefs_changements');

        // Suivi de la semaine (bloc « SUIVI DE LA SEMAINE » des Sheets, étapes repérées par leur clé) :
        // menu, repas, comptage (2c), besoins, liste, drive, ledru, cadencier, mail, menupdf, fiches.
        $this->forge->addField([
            'semaine_id' => ['type' => 'INT'],
            'etape'      => ['type' => 'VARCHAR', 'constraint' => 20],
            'fait_le'    => ['type' => 'DATETIME'],
            'detail'     => ['type' => 'VARCHAR', 'constraint' => 200, 'null' => true],
            'par'        => ['type' => 'INT', 'null' => true, 'comment' => 'NULL pour l\'appli de comptage (pas de compte)'],
        ]);
        $this->forge->addPrimaryKey(['semaine_id', 'etape'])->createTable('semaine_journal');
    }

    public function down()
    {
        foreach (['semaine_journal', 'chefs_changements', 'sources_rota', 'commande_lignes', 'commandes', 'quantites_forcees', 'comptage_synchros', 'inventaire_lignes',
            'inventaires', 'repas_prevus', 'service_recettes', 'services', 'semaines'] as $t) {
            $this->forge->dropTable($t, true);
        }
    }
}
