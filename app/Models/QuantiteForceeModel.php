<?php

namespace App\Models;

use CodeIgniter\Model;

class QuantiteForceeModel extends Model
{
    protected $table = 'quantites_forcees';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = false;   // pas de colonnes created_at / updated_at dans ce schéma
    protected $allowedFields = ['semaine_id', 'ingredient_id', 'quantite', 'motif', 'par', 'le'];
}
