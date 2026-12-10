<?php
// Page de santé pour la supervision et les répartiteurs de charge :
// BASE-OK (code 200) ou BASE-KO (code 500)
require __DIR__ . '/db.php';
header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: no-store');
try {
    $db = connexion();
    $n = $db->query('SELECT COUNT(*) FROM expeditions')->fetch_row()[0];
    echo "BASE-OK expeditions=$n\n";
} catch (Throwable $e) {
    http_response_code(500);
    echo "BASE-KO\n";
    error_log('sante : ' . $e->getMessage());
}
