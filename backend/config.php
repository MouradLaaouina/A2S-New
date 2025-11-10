<?php
// Fichier de configuration pour le backend

// Adresse e-mail de destination pour les soumissions de formulaires
define('DESTINATION_EMAIL', 'contact@a2s.co.ma');

// Activer ou désactiver le mode débogage
define('DEBUG_MODE', false);

// Afficher les erreurs si le mode débogage est activé
if (DEBUG_MODE) {
    ini_set('display_errors', 1);
    ini_set('display_startup_errors', 1);
    error_reporting(E_ALL);
}
?>