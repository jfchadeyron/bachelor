<?php
require __DIR__ . '/db.php';
$lignes = [];
$erreur = null;
try {
    $db = connexion();
    $res = $db->query('SELECT reference, client, destination, statut, date_prevue FROM expeditions ORDER BY date_prevue, reference');
    $lignes = $res->fetch_all(MYSQLI_ASSOC);
} catch (Throwable $e) {
    // La page reste servie (code 200) avec un message : seul un test du contenu voit la panne
    $erreur = 'Base de données indisponible';
    error_log('intranet : ' . $e->getMessage());
}
$version = getenv('APP_VERSION') ?: 'dev';
$lieu = getenv('APP_LIEU') ?: gethostname();
?><!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>Intranet Hexalog</title>
<style>body{font-family:Arial,sans-serif;margin:2em;color:#1d2530}h1{color:#1f3a5f}
table{border-collapse:collapse}td,th{border:1px solid #c8cfd8;padding:4px 10px}th{background:#e8eef6}
.erreur{color:#b42318;font-weight:bold}.pied{color:#6b7684;font-size:.9em}</style></head>
<body>
<h1>Intranet Hexalog</h1>
<p>Suivi des expéditions.</p>
<?php if ($erreur): ?>
<p class="erreur"><?= $erreur ?></p>
<?php else: ?>
<table><tr><th>Référence</th><th>Client</th><th>Destination</th><th>Statut</th><th>Date prévue</th></tr>
<?php foreach ($lignes as $l): ?>
<tr><?php foreach ($l as $v): ?><td><?= htmlspecialchars($v) ?></td><?php endforeach; ?></tr>
<?php endforeach; ?>
</table>
<p><?= count($lignes) ?> expéditions.</p>
<?php endif; ?>
<p class="pied">Version <?= htmlspecialchars($version) ?>, servie par <?= htmlspecialchars($lieu) ?>.</p>
</body></html>
