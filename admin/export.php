<?php
// admin/export.php
require_once 'auth_check.php';

// --- Connexion à la base de données ---
try {
    $pdo = new PDO('sqlite:' . __DIR__ . '/../backend/db/database.sqlite');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Erreur de connexion à la base de données: " . $e->getMessage());
}

// Récupérer les soumissions
$stmt = $pdo->query("SELECT * FROM form_submissions ORDER BY created_at DESC");
$submissions = $stmt->fetchAll(PDO::FETCH_ASSOC);

// Définir les en-têtes pour le téléchargement du fichier CSV
header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename=soumissions_formulaires_' . date('Y-m-d') . '.csv');

// Ouvrir le flux de sortie
$output = fopen('php://output', 'w');

// Ajouter l'en-tête du CSV
fputcsv($output, ['ID', 'Date', 'Type de Formulaire', 'Données (JSON)']);

// Parcourir les soumissions et les ajouter au CSV
foreach ($submissions as $submission) {
    fputcsv($output, [
        $submission['id'],
        $submission['created_at'],
        $submission['form_type'],
        $submission['submission_data']
    ]);
}

fclose($output);
exit;
?>