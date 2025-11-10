<?php
session_start();
header('Content-Type: application/json');

// --- Connexion à la base de données ---
try {
    $pdo = new PDO('sqlite:' . __DIR__ . '/db/database.sqlite');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Erreur de connexion à la base de données.']);
    exit;
}

// --- Fonctions de sécurité ---

function sanitize_string($data) {
    if (is_array($data)) {
        return array_map('sanitize_string', $data);
    }
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
    return $data;
}

function is_valid_email($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

// --- Logique principale ---

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Méthode non autorisée.']);
    exit;
}

// 1. Vérification du Honeypot
if (!empty($_POST['website_url'])) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Accès refusé.']);
    exit;
}

// 2. Vérification du jeton CSRF
if (!isset($_POST['csrf_token']) || !hash_equals($_SESSION['csrf_token'], $_POST['csrf_token'])) {
    http_response_code(403);
    echo json_encode(['status' => 'error', 'message' => 'Jeton CSRF invalide.']);
    exit;
}


// Récupérer le type de formulaire
$form_type = isset($_POST['form_type']) ? sanitize_string($_POST['form_type']) : '';
$data = sanitize_string($_POST);

// Enlever les champs non-data
unset($data['form_type']);
unset($data['csrf_token']);
unset($data['website_url']);

// Inclure le fichier de configuration
require_once 'config.php';

// Adresse e-mail de destination
$to_email = DESTINATION_EMAIL;

$subject = '';
$email_body = "Détails de la soumission :\n\n";
$email_from = '';

// Gérer les différents formulaires
switch ($form_type) {
    case 'contact':
        $subject = 'Nouveau message depuis le formulaire de contact';
        if (empty($data['nom']) || !is_valid_email($data['email']) || empty($data['message'])) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Veuillez remplir tous les champs obligatoires.']);
            exit;
        }
        $email_from = $data['email'];
        break;

    case 'espace-pro':
        $subject = 'Nouvelle demande de partenariat (Espace Pro)';
        if (empty($data['raison_sociale']) || !is_valid_email($data['email_contact']) || empty($data['nom_contact'])) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Veuillez remplir les champs obligatoires.']);
            exit;
        }
        $email_from = $data['email_contact'];
        break;

    case 'ambassadeur':
        $subject = 'Nouvelle candidature Ambassadeur';
         if (empty($data['nom']) || empty($data['prenom']) || !is_valid_email($data['email'])) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Veuillez remplir les champs obligatoires.']);
            exit;
        }
        $email_from = $data['email'];
        break;

    default:
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Type de formulaire inconnu.']);
        exit;
}

// Construire le corps de l'e-mail
foreach ($data as $key => $value) {
    if(is_array($value)) {
        $value = implode(', ', $value);
    }
    $email_body .= ucfirst(str_replace('_', ' ', $key)) . ": $value\n";
}

// Construire les en-têtes de l'e-mail
$headers = "From: webmaster@a2s.co.ma\r\n";
$headers .= "Reply-To: " . sanitize_string($email_from) . "\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "X-Mailer: PHP/" . phpversion();

// Envoyer l'e-mail
if (mail($to_email, $subject, $email_body, $headers)) {
    // Enregistrer la soumission dans la base de données
    try {
        $stmt = $pdo->prepare("INSERT INTO form_submissions (form_type, submission_data) VALUES (?, ?)");
        $stmt->execute([$form_type, json_encode($data)]);
    } catch (PDOException $e) {
        // Optionnel : logger l'erreur de base de données sans bloquer l'utilisateur
    }

    echo json_encode(['status' => 'success', 'message' => 'Votre message a bien été envoyé.']);

} else {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Une erreur s\'est produite lors de l\'envoi de l\'e-mail.']);
}

?>