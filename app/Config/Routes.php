<?php
/**
 * Routes — une route par étape du parcours (numéros identiques à l'outil actuel,
 * voir docs/01-parcours-utilisateur.md : 0 · 1 · 1b · 2 · 2b · 2c · 3 · 4 · 5 · 6 · 7 · 7b · 8).
 * @var \CodeIgniter\Router\RouteCollection $routes
 */
$routes->get('/', 'Semaines::courante');

// Semaine
$routes->get('semaines/(:num)', 'Semaines::tableau/$1');                  // tableau de bord + suivi de la semaine
$routes->post('semaines/(:num)/suivante', 'Semaines::creerSuivante/$1');  // 0. Nouvelle semaine : copie le menu précédent (R14)
$routes->post('semaines/creer', 'Semaines::creer');                         // semaine future choisie (plusieurs semaines en parallèle)

// Menu
$routes->get('semaines/(:num)/menu', 'Menu::grille/$1');                  // 1. listes (recettes validées)
$routes->post('semaines/(:num)/menu/aleatoire', 'Menu::aleatoire/$1');    // 1b
$routes->post('semaines/(:num)/repas', 'Menu::nombreRepas/$1');           // 2b (lecture KBS2)
$routes->post('semaines/(:num)/valider', 'Menu::valider/$1');             // 2 (toutes les fiches)
$routes->post('semaines/(:num)/valider/(:num)', 'Menu::validerService/$1/$2'); // 2 (une seule fiche, 07/12)

// Menus types (ADR-008) — enregistrement réservé au responsable restauration
$routes->get('menus-types', 'MenusTypes::index');
$routes->post('semaines/(:num)/menus-types', 'MenusTypes::enregistrer/$1');          // depuis la semaine
$routes->post('semaines/(:num)/menus-types/(:num)/charger', 'MenusTypes::charger/$1/$2'); // écrase tout le menu (décision du 08/12)
$routes->post('menus-types/(:num)', 'MenusTypes::modifier/$1');                    // changer une recette d'un menu type

// Besoins, courses, commandes
$routes->get('semaines/(:num)/besoins', 'Besoins::tableau/$1');           // 3 (« à partir de » jour/service)
$routes->post('semaines/(:num)/besoins/forcer', 'Besoins::forcer/$1');
$routes->get('semaines/(:num)/courses', 'Courses::liste/$1');             // 4
$routes->post('semaines/(:num)/courses/fournisseur', 'Courses::affecter/$1'); // liste interactive : cocher un fournisseur
$routes->post('semaines/(:num)/commandes/(:num)', 'Commandes::preparer/$1/$2'); // 5 Drive · 6 Mme Ledru · 7/7b cadencier · autres

// Comptage (2c) — écran mobile hors ligne, docs/07-appli-comptage.md
$routes->get('comptage', 'Comptage::saisie');
$routes->get('comptage/manifest.webmanifest', 'Comptage::manifeste');
$routes->get('comptage/sw.js', 'Comptage::serviceWorker');
$routes->get('comptage/donnees', 'Comptage::donnees');
$routes->post('comptage/sync', 'Comptage::synchroniser');
$routes->get('comptage/journal', 'Comptage::journal');
$routes->get('comptage/e/(:segment)', 'Comptage::emplacement/$1');      // cible du QR / de la puce NFC
$routes->get('comptage/etiquettes', 'Comptage::etiquettes');             // gestionnaire

// Impressions (8) — une fenêtre à cases à cocher depuis le 07/12
$routes->get('semaines/(:num)/impressions', 'Impressions::choix/$1');
$routes->post('semaines/(:num)/impressions', 'Impressions::imprimer/$1'); // menu + allergènes, fiches choisies
$routes->get('semaines/(:num)/secours', 'Impressions::dossierSecours/$1'); // R9

// Recettes et référentiels
$routes->get('recettes', 'Recettes::index');
$routes->get('recettes/(:num)', 'Recettes::fiche/$1');
$routes->post('recettes/(:num)/valider', 'Recettes::valider/$1');
$routes->get('ingredients', 'Referentiels::ingredients');
// Fournisseurs : écran ouvert depuis Commandes
$routes->get('fournisseurs', 'Fournisseurs::index');
$routes->get('fournisseurs/(:num)', 'Fournisseurs::fiche/$1');
$routes->post('fournisseurs', 'Fournisseurs::ajouter');
$routes->post('fournisseurs/(:num)', 'Fournisseurs::enregistrer/$1');
$routes->post('fournisseurs/(:num)/cadencier', 'Fournisseurs::importerCadencier/$1');
$routes->get('fournisseurs/(:num)/liste.pdf', 'Fournisseurs::listePdf/$1');

// ROTA : chaque mois, le gestionnaire colle le lien de la nouvelle ROTA
$routes->get('rota', 'SourcesRota::index');
$routes->post('rota', 'SourcesRota::enregistrer');
$routes->post('rota/relire', 'SourcesRota::relireMaintenant');   // « Mettre à jour maintenant » ; sinon `php spark rota:relire` 2 fois par jour
$routes->post('rota/changements/(:num)/vu', 'SourcesRota::acquitter/$1');

// Nombre de repas : marge de sécurité (aucune / pourcentage / par tranche)
$routes->post('parametres/marge-repas', 'Menu::margeRepas');

// Santé du système (R17)
$routes->get('sante', 'Sante::index');

// Maintenance / Dev (réservé au développeur)
$routes->get('maintenance', 'Maintenance::index');
$routes->post('maintenance/environnement', 'Maintenance::basculer');
$routes->post('maintenance/sauvegarde', 'Maintenance::sauvegarder');
$routes->post('maintenance/outils/(:segment)', 'Maintenance::outil/$1');   // fusionner, changer-unite, coherence, secours
$routes->post('maintenance/import-sheets', 'Maintenance::importSheets');
$routes->get('maintenance/journal', 'Maintenance::journal');
