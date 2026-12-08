<?php

namespace App\Commands;

use App\Services\ChefsRota;
use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;

/**
 * `php spark rota:relire` — relit les chefs dans la ROTA pour toutes les semaines ouvertes.
 *
 * Planifiée 2 fois par jour (décision du 08/12/2026) : tâche planifiée du Synology (ou cron)
 * toutes les heures ; la commande ne fait rien tant que l'heure de la prochaine relecture
 * (paramètre `rota.relecture_heures`, ex. « 07:00,13:00 ») n'est pas passée. `--maintenant`
 * force la relecture (bouton « Mettre à jour maintenant » de l'écran Repas et chefs).
 *
 * Squelette : la lecture de la ROTA (API Google Sheets, lecture seule) et l'écriture en base
 * restent à écrire.
 */
class RelireRota extends BaseCommand
{
    protected $group       = 'Popote';
    protected $name        = 'rota:relire';
    protected $description = 'Relit les chefs de cuisine dans la ROTA et signale les changements.';
    protected $usage       = 'rota:relire [--maintenant]';
    protected $options     = ['--maintenant' => 'Relire tout de suite, sans attendre l\'heure prévue.'];

    public function run(array $params)
    {
        $rota = new ChefsRota();
        // TODO :
        // 1. lire `rota.relecture_heures` et `rota.derniere_relecture` dans parametres ;
        //    sortir si l'heure n'est pas venue (sauf --maintenant) ;
        // 2. pour chaque semaine ouverte : moisCouverts() → sources_rota → lire la ROTA → extraire() ;
        // 3. changements($avant, $apres, $imprimees) → services.chef + chef_lu_le, chefs_changements ;
        // 4. écrire `rota.derniere_relecture` ; en cas d'échec, l'écrire dans le journal technique
        //    et laisser l'écran Santé afficher « inconnu » (R11), jamais un chef vide en silence.
        CLI::write('rota:relire — squelette, rien n\'est encore lu.');
    }
}
