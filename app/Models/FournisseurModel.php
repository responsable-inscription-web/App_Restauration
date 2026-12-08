<?php

namespace App\Models;

use CodeIgniter\Model;

class FournisseurModel extends Model
{
    protected $table = 'fournisseurs';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = false;   // pas de colonnes created_at / updated_at dans ce schéma
    protected $allowedFields = ['nom', 'mode_commande', 'email_commande', 'telephone', 'ordre_commande', 'delai_jours', 'heure_limite', 'actif'];
}
