<?php

namespace App\Models;

use CodeIgniter\Model;

class RepasPrevuModel extends Model
{
    protected $table = 'repas_prevus';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = false;   // pas de colonnes created_at / updated_at dans ce schéma
    protected $allowedFields = ['jour', 'service', 'total', 'vegetarien', 'vsg', 'source', 'lu_le'];
}
