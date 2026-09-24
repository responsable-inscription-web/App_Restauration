<?= $this->extend('layout') ?>
<?= $this->section('contenu') ?>
<h1>Semaine du <?= esc($semaine['du'] ?? '…') ?> au <?= esc($semaine['au'] ?? '…') ?></h1>
<p>État : <?= esc($semaine['etat'] ?? 'planifiée') ?></p>
<!-- Mêmes numéros d'étapes que l'outil Google Sheets -->
<table>
  <tr><td class="etape">1</td><td>Listes de recettes</td><td><?= esc($etat['listes'] ?? '') ?></td></tr>
  <tr><td class="etape">1b</td><td>Menu aléatoire</td><td></td></tr>
  <tr><td class="etape">2b</td><td>Nombre de repas (KBS2)</td><td><?= esc($etat['repas'] ?? '') ?></td></tr>
  <tr><td class="etape">2</td><td>Valider le menu</td><td><?= esc($etat['validation'] ?? '') ?></td></tr>
  <tr><td class="etape">3</td><td>Besoins</td><td><?= esc($etat['besoins'] ?? '') ?></td></tr>
  <tr><td class="etape">4</td><td>Liste de courses</td><td><?= esc($etat['courses'] ?? '') ?></td></tr>
  <tr><td class="etape">5-6</td><td>Bon Hyper U</td><td><?= esc($etat['hyperu'] ?? '') ?></td></tr>
  <tr><td class="etape">7</td><td>Mme Ledru</td><td><?= esc($etat['ledru'] ?? '') ?></td></tr>
  <tr><td class="etape">8</td><td>Impressions</td><td></td></tr>
</table>
<?= $this->endSection() ?>
