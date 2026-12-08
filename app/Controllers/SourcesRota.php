<?php

namespace App\Controllers;

use App\Services\ChefsRota;

/**
 * Liens des ROTA mensuelles (ADR-004).
 * Écran : liste des mois avec leur lien, champ « Lien de la ROTA » + mois + année.
 * Remplace le changement manuel de l'IMPORTRANGE dans chaque fichier semaine.
 * Les chefs sont ensuite relus automatiquement 2 fois par jour (`php spark rota:relire`) ;
 * relireMaintenant() = bouton « Mettre à jour maintenant », acquitter() = alerte de changement vue.
 */
class SourcesRota extends BaseController
{
    public function enregistrer()
    {
        $id = (new ChefsRota())->idDepuisLien((string) $this->request->getPost('lien'));
        if ($id === null) {
            return redirect()->back()->with('erreur', "Ce lien n'est pas celui d'un classeur Google Sheets : copiez l'adresse complète de la ROTA.");
        }
        // TODO : enregistrer (annee, mois, fichier_id) dans sources_rota, puis relire les chefs des semaines concernées
        return redirect()->to('/rota')->with('message', 'ROTA enregistrée.');
    }
}
