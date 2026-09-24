<?php

namespace App\Models;

use CodeIgniter\Model;

class RepasPrevuModel extends Model
{
    protected $table = 'repas_prevus';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = true;
    // TODO : $allowedFields
}
