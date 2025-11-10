<?php
// admin/auth_check.php
// Ce script vérifie si un utilisateur est connecté. À inclure au début de chaque page sécurisée.

session_start();

if (!isset($_SESSION['user_id'])) {
    header('Location: index.php');
    exit;
}
