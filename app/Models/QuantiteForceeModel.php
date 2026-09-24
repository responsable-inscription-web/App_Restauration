<?php

namespace App\Models;

use CodeIgniter\Model;

class QuantiteForceeModel extends Model
{
    protected $table = 'quantites_forcees';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = true;
    // TODO : $allowedFields
}
