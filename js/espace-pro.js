document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('partnerForm');
    const successMessage = document.getElementById('successMessage');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const submitBtn = document.getElementById('submitBtn');
    const csrfTokenInput = form.querySelector('input[name="csrf_token"]');

    // Récupérer le jeton CSRF au chargement de la page
    fetch('../backend/csrf-token.php')
        .then(response => response.json())
        .then(data => {
            if (data.csrf_token) {
                csrfTokenInput.value = data.csrf_token;
            }
        })
        .catch(error => console.error('Erreur lors de la récupération du jeton CSRF:', error));

    form.addEventListener('submit', function (event) {
        event.preventDefault();

        // Validation (vous pouvez ajouter une validation plus robuste ici)
        let isValid = true;
        const requiredFields = form.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                isValid = false;
                // Affichez un message d'erreur près du champ si vous le souhaitez
            }
        });

        if (!isValid) {
            alert('Veuillez remplir tous les champs obligatoires.');
            return;
        }

        loadingSpinner.style.display = 'flex';
        submitBtn.disabled = true;

        const formData = new FormData(form);

        fetch('../backend/form-handler.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            loadingSpinner.style.display = 'none';
            submitBtn.disabled = false;

            if (data.status === 'success') {
                form.style.display = 'none';
                successMessage.style.display = 'block';
            } else {
                alert('Erreur: ' + data.message);
            }
        })
        .catch(error => {
            loadingSpinner.style.display = 'none';
            submitBtn.disabled = false;
            console.error('Erreur:', error);
            alert('Une erreur inattendue s\'est produite.');
        });
    });
});