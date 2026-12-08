<?php

namespace App\Controllers;

/**
 * Contrôleur « Fournisseurs » — squelette. Écran ouvert depuis Commandes (« Gérer les fournisseurs »).
 * Par fournisseur : nom, mode de commande (liste PDF à cocher, SMS + QR, bon PDF + brouillon Gmail,
 * bon PDF, manuel), ordre de passage, contact, heure limite de commande, jour de livraison ;
 * produits et conditionnements (produits_fournisseur), import d'un cadencier (PDF ou Excel),
 * liste PDF. « Sans fournisseur » regroupe les lignes à classer (case à part dans Commandes).
 * La logique métier vit dans app/Services/, pas ici.
 */
class Fournisseurs extends BaseController
{
    // TODO : index, fiche, enregistrer, ajouter, importerCadencier, listePdf
}
