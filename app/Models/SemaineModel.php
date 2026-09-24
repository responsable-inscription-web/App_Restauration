<?php

namespace App\Models;

use CodeIgniter\Model;

class SemaineModel extends Model
{
    protected $table = 'semaines';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = true;
    // TODO : $allowedFields
}
