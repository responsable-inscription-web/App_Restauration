<?php

namespace App\Models;

use CodeIgniter\Model;

class InventaireModel extends Model
{
    protected $table = 'inventaires';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = true;
    // TODO : $allowedFields
}
