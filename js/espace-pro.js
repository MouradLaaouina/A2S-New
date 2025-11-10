document.addEventListener('DOMContentLoaded', function() {
    const partnerForm = document.getElementById('partnerForm');
    const successMessage = document.getElementById('successMessage');

    partnerForm.addEventListener('submit', function(event) {
        event.preventDefault();

        const formData = new FormData(partnerForm);
        const submitBtn = partnerForm.querySelector('.form-btn');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Envoi en cours...';

        fetch('../backend/handle_form.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.message === 'Message envoyé avec succès !') {
                partnerForm.style.display = 'none';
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
            submitBtn.innerHTML = 'Envoyer ma demande 🚀';
        });
    });
});
