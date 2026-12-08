<?php

namespace App\Models;

use CodeIgniter\Model;

class InventaireModel extends Model
{
    protected $table = 'inventaires';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = false;   // pas de colonnes created_at / updated_at dans ce schéma
    protected $allowedFields = ['semaine_id', 'ouvert_le'];
}
