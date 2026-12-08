<?php

namespace App\Models;

use CodeIgniter\Model;

class RecetteModel extends Model
{
    protected $table = 'recettes';
    protected $primaryKey = 'id';
    protected $returnType = 'array';
    protected $useTimestamps = true;
    protected $createdField = 'cree_le';
    protected $updatedField = 'modifie_le';
    protected $allowedFields = ['titre', 'type', 'regime', 'statut', 'valide_par', 'valide_le', 'recommandations', 'supprimee_le', 'ref_sheets', 'cree_le', 'modifie_le'];

    /** Recettes proposables au menu : validées et non supprimées (ADR-003, ADR-005). */
    public function proposables(?string $type = null): array
    {
        $q = $this->where('statut', 'validee')->where('supprimee_le', null);
        if ($type !== null) {
            $q->where('type', $type);
        }
        return $q->orderBy('titre')->findAll();
    }
}
