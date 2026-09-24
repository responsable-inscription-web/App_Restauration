<?php

namespace App\Models;

use CodeIgniter\Model;

class RecetteModel extends Model
{
    protected $table = 'recettes';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = true;
    protected $allowedFields = ['titre', 'type', 'regime', 'origine', 'statut', 'valide_par', 'valide_le', 'recommandations'];

    /** Recettes proposables au menu : validées uniquement (ADR-003). */
    public function proposables(?string $type = null): array
    {
        $q = $this->where('statut', 'validee');
        if ($type !== null) {
            $q->where('type', $type);
        }
        return $q->orderBy('titre')->findAll();
    }
}
