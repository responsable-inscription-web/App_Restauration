<?php

namespace App\Models;

use CodeIgniter\Model;

class ServiceModel extends Model
{
    protected $table = 'services';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = false;   // pas de colonnes created_at / updated_at dans ce schéma
    protected $allowedFields = ['semaine_id', 'jour', 'moment', 'chef', 'chef_lu_le', 'fiche_imprimee_le', 'theme'];
}
