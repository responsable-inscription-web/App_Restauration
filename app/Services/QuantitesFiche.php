<?php

namespace App\Services;

/**
 * R2 / R12 — Quantité = portion par personne × repas du service après marge (MargeRepas), sur la base de la
 * ligne : tous, végétariens (hors VSG) ou VSG. g→kg ÷1000, cl→L ÷100, unités comptables sans conversion.
 * Pas de texte de dérivation SG / vegan : seulement le calcul (décision du 08/12/2026).
 * TODO : implémenter (voir docs/03-regles-gestion.md et la page Notion correspondante).
 */
class QuantitesFiche
{
}
