<?php
// backend/init_db.php

// Ce script ne doit être exécuté qu'une seule fois manuellement pour initialiser la base de données.
// Ne l'appelez pas depuis l'application web.

// Chemin vers le fichier de la base de données
$db_path = __DIR__ . '/db/database.sqlite';

// Vérifier si la base de données existe déjà pour éviter de l'écraser
if (file_exists($db_path)) {
    echo "La base de données existe déjà. Aucune action n'a été effectuée.\n";
    exit;
}

try {
    // Créer une nouvelle instance de la base de données SQLite
    $pdo = new PDO('sqlite:' . $db_path);
    // Activer les erreurs pour un meilleur débogage
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    echo "Connexion à la base de données réussie.\n";

    // --- Création de la table 'users' ---
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ");
    echo "Table 'users' créée avec succès.\n";

    // --- Création de la table 'form_submissions' ---
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS form_submissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            form_type TEXT NOT NULL,
            submission_data TEXT NOT NULL, -- Stockage des données en JSON
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ");
    echo "Table 'form_submissions' créée avec succès.\n";

    // --- Insertion de l'administrateur par défaut ---
    $admin_user = 'admin';
    $admin_password = 'admin'; // Changez ce mot de passe !
    $password_hash = password_hash($admin_password, PASSWORD_DEFAULT);

    $stmt = $pdo->prepare("INSERT INTO users (username, password_hash) VALUES (?, ?)");
    $stmt->execute([$admin_user, $password_hash]);

    echo "Utilisateur administrateur par défaut ('admin' / 'admin') créé avec succès.\n";
    echo "IMPORTANT : Changez le mot de passe par défaut dès que possible !\n";

} catch (PDOException $e) {
    // En cas d'erreur, afficher le message
    echo "Erreur lors de l'initialisation de la base de données : " . $e->getMessage() . "\n";
}
