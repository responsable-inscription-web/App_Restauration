<?php

namespace App\Controllers;

/**
 * Contrôleur « Maintenance » — squelette. Écran « Maintenance / Dev », réservé au développeur
 * (décision Popote du 08/12/2026) ; rien n'y sert au quotidien de la cuisine.
 *  - environnement : production / test ; copier la production vers le test ; passer le test en
 *    production (refusé tant que les tests ne sont pas tous au vert) ;
 *  - sauvegardes : dernière sauvegarde de la base, copie hors du Synology, restauration ;
 *  - outils sur les données : fusionner deux ingrédients, changer l'unité d'un ingrédient,
 *    contrôle de cohérence (valeurs inconnues, recettes sans allergènes, ingrédients sans
 *    fournisseur), régénérer un dossier de secours ;
 *  - imports et connexions : import des Sheets (export.gs), KBS2, Google Drive, Gmail ;
 *  - journal technique (niveaux info / avertissement / erreur).
 * La logique métier vit dans app/Services/, pas ici.
 */
class Maintenance extends BaseController
{
    // TODO
}
