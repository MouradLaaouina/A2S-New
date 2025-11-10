<?php
header('Content-Type: application/json');

// Configuration
$recipient_email = "your-email@example.com"; // Remplacez par votre adresse e-mail
$subject_prefix = "Nouveau message du formulaire";

// Fonction pour nettoyer les données
function clean_string($string) {
    return filter_var(trim($string), FILTER_SANITIZE_STRING, FILTER_FLAG_NO_ENCODE_QUOTES);
}

// Fonction pour envoyer une réponse JSON
function json_response($status, $message) {
    http_response_code($status);
    echo json_encode(['message' => $message]);
    exit;
}

// Vérifier la méthode de la requête
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Récupérer le type de formulaire
    $form_type = isset($_POST['form_type']) ? clean_string($_POST['form_type']) : 'Inconnu';

    // Construire le corps de l'e-mail
    $email_body = "<h1>" . htmlspecialchars($subject_prefix) . " - " . htmlspecialchars($form_type) . "</h1>";
    $email_body .= "<table border='1' cellpadding='10' style='border-collapse: collapse; width: 100%;'>";

    foreach ($_POST as $key => $value) {
        if ($key !== 'form_type') {
            $email_body .= "<tr><td style='background-color: #f2f2f2;'><strong>" . htmlspecialchars(ucfirst(str_replace('_', ' ', $key))) . "</strong></td><td>" . htmlspecialchars(is_array($value) ? implode(', ', $value) : $value) . "</td></tr>";
        }
    }

    $email_body .= "</table>";

    // En-têtes de l'e-mail
    $headers = "MIME-Version: 1.0" . "\r\n";
    $headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
    $headers .= 'From: <noreply@a2s.co.ma>' . "\r\n";

    // Sujet de l'e-mail
    $subject = $subject_prefix . " : " . $form_type;

    // Envoyer l'e-mail
    if (mail($recipient_email, $subject, $email_body, $headers)) {
        json_response(200, 'Message envoyé avec succès !');
    } else {
        json_response(500, 'Erreur lors de l\'envoi du message.');
    }
} else {
    json_response(405, 'Méthode non autorisée.');
}
?>