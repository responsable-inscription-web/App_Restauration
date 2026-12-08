<?php

namespace App\Models;

use CodeIgniter\Model;

class CommandeModel extends Model
{
    protected $table = 'commandes';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = false;   // pas de colonnes created_at / updated_at dans ce schéma
    protected $allowedFields = ['semaine_id', 'fournisseur_id', 'mode', 'statut', 'livraison_le', 'preparee_le', 'envoyee_le'];
}
