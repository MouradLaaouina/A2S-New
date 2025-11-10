document.addEventListener('DOMContentLoaded', function () {
    const contactForm = document.getElementById('contactForm');
    const successMessage = document.getElementById('successMessage');
    const csrfTokenInput = contactForm.querySelector('input[name="csrf_token"]');

    // Récupérer le jeton CSRF au chargement de la page
    fetch('../backend/csrf-token.php')
        .then(response => response.json())
        .then(data => {
            if (data.csrf_token) {
                csrfTokenInput.value = data.csrf_token;
            }
        })
        .catch(error => console.error('Erreur lors de la récupération du jeton CSRF:', error));

    contactForm.addEventListener('submit', function (event) {
        event.preventDefault();

        const formData = new FormData(contactForm);
        const submitButton = contactForm.querySelector('button[type="submit"]');

        // Désactiver le bouton pour éviter les soumissions multiples
        submitButton.disabled = true;
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi en cours...';

        fetch('../backend/form-handler.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.status === 'success') {
                contactForm.style.display = 'none';
                successMessage.style.display = 'block';
            } else {
                alert('Erreur: ' + data.message);
                // Réactiver le bouton en cas d'erreur
                submitButton.disabled = false;
                submitButton.innerHTML = '<i class="fas fa-paper-plane"></i> Envoyer le message';
            }
        })
        .catch(error => {
            console.error('Erreur:', error);
            alert('Une erreur inattendue s\'est produite.');
            // Réactiver le bouton en cas d'erreur
            submitButton.disabled = false;
            submitButton.innerHTML = '<i class="fas fa-paper-plane"></i> Envoyer le message';
        });
    });
});