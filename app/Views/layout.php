<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= esc($titre ?? 'Restauration') ?></title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0 auto; max-width: 60rem; padding: 1rem; line-height: 1.5; }
    nav a { margin-right: 1rem; }
    table { border-collapse: collapse; width: 100%; }
    td, th { border-bottom: 1px solid #ccc; padding: .4rem; text-align: left; }
    .etape { font-variant-numeric: tabular-nums; width: 3rem; }
  </style>
</head>
<body>
  <nav>
    <a href="/">Semaine</a><a href="/recettes">Recettes</a><a href="/ingredients">Ingrédients</a>
    <a href="/fournisseurs">Fournisseurs</a><a href="/comptage">Inventaire</a>
  </nav>
  <main><?= $this->renderSection('contenu') ?></main>
</body>
</html>
