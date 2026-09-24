<?php

namespace App\Models;

use CodeIgniter\Model;

class CoursePermanenteModel extends Model
{
    protected $table = 'courses_permanentes';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = true;
    // TODO : $allowedFields
}
