<?php
// Connexion de l'intranet à sa base de données.
// Version conteneur : les paramètres viennent des variables d'environnement
// (aucun mot de passe dans le code ni dans l'image).
function connexion() {
    mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
    $db = new mysqli(
        getenv('DB_HOTE') ?: 'localhost',
        getenv('DB_UTILISATEUR') ?: 'intranet',
        getenv('DB_MOTDEPASSE') ?: '',
        getenv('DB_BASE') ?: 'intranet',
        (int) (getenv('DB_PORT') ?: 3306)
    );
    $db->set_charset('utf8mb4');
    return $db;
}
