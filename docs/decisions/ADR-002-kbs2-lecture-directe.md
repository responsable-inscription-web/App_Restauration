# ADR-002 — Nombre de repas lu directement dans KBS2

**Statut : proposé**

Remplace la chaîne export PDF → Drive → conversion → 6 découpages → contrôle des totaux, dont
la limite connue est de ne pas détecter un décalage de dates.

Options : compte MariaDB en lecture seule sur les tables de KBS2 · point d'API dans KBS2 ·
export planifié. À trancher avec l'administrateur de KBS2. Les chiffres lus sont mis en cache
dans `repas_prevus` avec leur date de lecture (affichée à l'écran).
