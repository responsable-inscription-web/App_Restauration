<?php

namespace App\Models;

use CodeIgniter\Model;

class IngredientModel extends Model
{
    protected $table = 'ingredients';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = true;
    protected $createdField = 'cree_le';
    protected $updatedField = 'modifie_le';
    protected $allowedFields = ['nom', 'unite', 'stock_securite', 'prix_unitaire', 'prix_source', 'contenance', 'fournisseur_id', 'actif', 'cree_le', 'modifie_le'];
}
