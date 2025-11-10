document.addEventListener('DOMContentLoaded', function() {
    const ambassadorForm = document.getElementById('ambassadorForm');
    const successMessage = document.getElementById('successMessage');

    ambassadorForm.addEventListener('submit', function(event) {
        event.preventDefault();

        const formData = new FormData(ambassadorForm);
        const submitBtn = ambassadorForm.querySelector('.form-btn');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Envoi en cours...';

        fetch('../backend/handle_form.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.message === 'Message envoyé avec succès !') {
                ambassadorForm.style.display = 'none';
                successMessage.style.display = 'block';
            } else {
                alert(data.message);
            }
        })
        .catch(error => {
            console.error('Erreur:', error);
            alert('Une erreur est survenue. Veuillez réessayer.');
        })
        .finally(() => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<span>🚀 Envoyer ma candidature</span>';
        });
    });
});
