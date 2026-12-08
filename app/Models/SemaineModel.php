<?php

namespace App\Models;

use CodeIgniter\Model;

class SemaineModel extends Model
{
    protected $table = 'semaines';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = false;   // pas de colonnes created_at / updated_at dans ce schéma
    protected $allowedFields = ['date_debut', 'profil', 'etat', 'besoins_depuis_jour', 'besoins_depuis_moment', 'menu_type_id'];
}
