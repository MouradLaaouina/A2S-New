<?php
// admin/login.php
session_start();

// --- Connexion à la base de données ---
try {
    $pdo = new PDO('sqlite:' . __DIR__ . '/../backend/db/database.sqlite');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    $_SESSION['error'] = "Erreur de base de données. Veuillez contacter l'administrateur.";
    header('Location: index.php');
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = $_POST['username'] ?? '';
    $password = $_POST['password'] ?? '';

    // Récupérer l'utilisateur depuis la base de données
    $stmt = $pdo->prepare("SELECT * FROM users WHERE username = ?");
    $stmt->execute([$username]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    // Vérifier si l'utilisateur existe et si le mot de passe est correct
    if ($user && password_verify($password, $user['password_hash'])) {
        // Le mot de passe est correct, démarrer une nouvelle session
        session_regenerate_id(); // Protège contre la fixation de session
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['username'];

        // Rediriger vers le tableau de bord
        header('Location: dashboard.php');
        exit;
    } else {
        // Mauvais identifiants
        $_SESSION['error'] = 'Nom d\'utilisateur ou mot de passe incorrect.';
        header('Location: index.php');
        exit;
    }
} else {
    // Rediriger si la méthode n'est pas POST
    header('Location: index.php');
    exit;
}
?>