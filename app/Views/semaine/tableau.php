<?= $this->extend('layout') ?>
<?= $this->section('contenu') ?>
<h1>Semaine du <?= esc($semaine['du'] ?? '…') ?> au <?= esc($semaine['au'] ?? '…') ?></h1>
<p>État : <?= esc($semaine['etat'] ?? 'planifiée') ?></p>
<!-- Mêmes numéros d'étapes que l'outil Google Sheets (docs/01-parcours-utilisateur.md) ;
     $etat est indexé par les clés de semaine_journal (menu, repas, comptage, besoins, liste,
     drive, ledru, cadencier, mail, menupdf, fiches). -->
<table>
  <tr><td class="etape">1</td><td>Listes de recettes</td><td></td></tr>
  <tr><td class="etape">1b</td><td>Menu aléatoire</td><td></td></tr>
  <tr><td class="etape">2b</td><td>Nombre de repas (KBS2)</td><td><?= esc($etat['repas'] ?? '') ?></td></tr>
  <tr><td class="etape">2</td><td>Valider le menu</td><td><?= esc($etat['menu'] ?? '') ?></td></tr>
  <tr><td class="etape">2c</td><td>Inventaire synchronisé</td><td><?= esc($etat['comptage'] ?? '') ?></td></tr>
  <tr><td class="etape">3</td><td>Besoins</td><td><?= esc($etat['besoins'] ?? '') ?></td></tr>
  <tr><td class="etape">4</td><td>Liste de courses</td><td><?= esc($etat['liste'] ?? '') ?></td></tr>
  <tr><td class="etape">5</td><td>Liste Drive Hyper U</td><td><?= esc($etat['drive'] ?? '') ?></td></tr>
  <tr><td class="etape">6</td><td>Commande Mme Ledru</td><td><?= esc($etat['ledru'] ?? '') ?></td></tr>
  <tr><td class="etape">7</td><td>Cadencier Hyper U</td><td><?= esc($etat['cadencier'] ?? '') ?></td></tr>
  <tr><td class="etape">7b</td><td>Mail du cadencier</td><td><?= esc($etat['mail'] ?? '') ?></td></tr>
  <tr><td class="etape">8</td><td>Impressions</td><td><?= esc($etat['fiches'] ?? '') ?></td></tr>
</table>
<?= $this->endSection() ?>
