<?php

namespace App\Models;

use CodeIgniter\Model;

class CoursePermanenteModel extends Model
{
    protected $table = 'courses_permanentes';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = false;   // pas de colonnes created_at / updated_at dans ce schéma
    protected $allowedFields = ['ingredient_id', 'qte_fixe', 'base_repas', 'qte_par_personne', 'note'];
}
