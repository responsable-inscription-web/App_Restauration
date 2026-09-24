<?php
/**
 * Routes — une route par étape du parcours (numéros identiques à l'outil actuel).
 * @var \CodeIgniter\Router\RouteCollection $routes
 */
$routes->get('/', 'Semaines::courante');

// Semaine
$routes->get('semaines/(:num)', 'Semaines::tableau/$1');                  // tableau de bord
$routes->post('semaines/(:num)/suivante', 'Semaines::creerSuivante/$1');  // ex-bouton 9

// Menu
$routes->get('semaines/(:num)/menu', 'Menu::grille/$1');
$routes->post('semaines/(:num)/menu/aleatoire', 'Menu::aleatoire/$1');    // 1b
$routes->post('semaines/(:num)/repas', 'Menu::nombreRepas/$1');           // 2b
$routes->post('semaines/(:num)/valider', 'Menu::valider/$1');             // 2

// Besoins, courses, commandes
$routes->get('semaines/(:num)/besoins', 'Besoins::tableau/$1');           // 3
$routes->post('semaines/(:num)/besoins/forcer', 'Besoins::forcer/$1');
$routes->get('semaines/(:num)/courses', 'Courses::liste/$1');             // 4
$routes->post('semaines/(:num)/commandes/(:num)', 'Commandes::envoyer/$1/$2'); // 5-7

// Inventaire (écran mobile)
$routes->get('comptage', 'Comptage::saisie');
$routes->post('comptage', 'Comptage::enregistrer');

// Impressions
$routes->get('semaines/(:num)/impressions/menu', 'Impressions::menuAllergenes/$1'); // 8
$routes->get('semaines/(:num)/impressions/fiches', 'Impressions::fiches/$1');       // 8b

// Recettes et référentiels
$routes->get('recettes', 'Recettes::index');
$routes->get('recettes/(:num)', 'Recettes::fiche/$1');
$routes->post('recettes/(:num)/valider', 'Recettes::valider/$1');
$routes->get('ingredients', 'Referentiels::ingredients');
$routes->get('fournisseurs', 'Referentiels::fournisseurs');

// ROTA : chaque mois, le gestionnaire colle le lien de la nouvelle ROTA
$routes->get('rota', 'SourcesRota::index');
$routes->post('rota', 'SourcesRota::enregistrer');
