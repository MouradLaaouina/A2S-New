document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('ambassadorForm');
    const successModal = document.getElementById('successModal');
    const closeModal = document.getElementById('closeModal');
    const submitBtn = document.getElementById('submitBtn');
    const progressBar = document.getElementById('progressBar');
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

    // Barre de progression
    const formFields = form.querySelectorAll('input, select, textarea');
    const totalFields = form.querySelectorAll('[required]').length;
    let filledFields = 0;

    formFields.forEach(field => {
        field.addEventListener('input', () => {
            filledFields = 0;
            form.querySelectorAll('[required]').forEach(f => {
                if (f.value.trim() !== '') {
                    filledFields++;
                }
            });
            const progress = (filledFields / totalFields) * 100;
            progressBar.style.width = progress + '%';
        });
    });


    form.addEventListener('submit', function (event) {
        event.preventDefault();

        // Validation simple
        let isValid = true;
        form.querySelectorAll('[required]').forEach(field => {
            if (!field.value.trim()) {
                isValid = false;
                field.nextElementSibling.style.display = 'block';
            } else {
                 field.nextElementSibling.style.display = 'none';
            }
        });

        if(!isValid){
            return;
        }

        submitBtn.disabled = true;
        submitBtn.querySelector('span').textContent = 'Envoi en cours...';

        const formData = new FormData(form);

        fetch('../backend/form-handler.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            submitBtn.disabled = false;
            submitBtn.querySelector('span').textContent = '🚀 Envoyer ma candidature';

            if (data.status === 'success') {
                successModal.style.display = 'flex';
            } else {
                alert('Erreur: ' + data.message);
            }
        })
        .catch(error => {
            submitBtn.disabled = false;
            submitBtn.querySelector('span').textContent = '🚀 Envoyer ma candidature';
            console.error('Erreur:', error);
            alert('Une erreur inattendue s\'est produite.');
        });
    });

    closeModal.addEventListener('click', function () {
        successModal.style.display = 'none';
        form.reset();
        progressBar.style.width = '0%';
    });
});