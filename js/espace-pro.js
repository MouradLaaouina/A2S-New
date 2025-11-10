document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
});
function setupEventListeners() {
    document.getElementById('partnerForm').addEventListener('submit', handleSubmit);
    setupRealTimeValidation();
    setupRadioCheckboxStyling();
}
function setupRealTimeValidation() {
    const inputs = document.querySelectorAll('input[required], select[required]');
    inputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => {
            if (input.classList.contains('invalid')) {
                validateField(input);
            }
        });
    });
}
function setupRadioCheckboxStyling() {
    document.querySelectorAll('.radio-option').forEach(option => {
        const radio = option.querySelector('input[type="radio"]');
        radio.addEventListener('change', function() {
            document.querySelectorAll('.radio-option').forEach(opt => opt.classList.remove('selected'));
            if (this.checked) {
                option.classList.add('selected');
            }
        });
    });
    document.querySelectorAll('.checkbox-option').forEach(option => {
        const checkbox = option.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', function() {
            if (this.checked) {
                option.classList.add('selected');
            } else {
                option.classList.remove('selected');
            }
        });
    });
}
function validateField(field) {
    const errorElement = document.getElementById(`error-${field.id}`);
    let isValid = true;
    let errorMessage = '';
    if (field.hasAttribute('required') && !field.value.trim()) {
        isValid = false;
        errorMessage = 'Ce champ est obligatoire';
    } else if (field.type === 'email' && field.value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(field.value)) {
            isValid = false;
            errorMessage = 'Veuillez entrer une adresse email valide';
        }
    } else if (field.id === 'telPortable' && field.value) {
        const phoneRegex = /^(06|07)[0-9]{8}$/;
        if (!phoneRegex.test(field.value.replace(/\s/g, ''))) {
            isValid = false;
            errorMessage = 'Format valide: 06XXXXXXXX ou 07XXXXXXXX';
        }
    } else if (field.id === 'ice' && field.value) {
        const iceRegex = /^[0-9]{15}$/;
        if (!iceRegex.test(field.value)) {
            isValid = false;
            errorMessage = 'Le numéro ICE doit contenir 15 chiffres';
        }
    } else if (field.type === 'url' && field.value) {
        try {
            new URL(field.value);
        } catch (e) {
            isValid = false;
            errorMessage = 'Veuillez entrer une URL valide';
        }
    }
    if (isValid) {
        field.classList.remove('invalid');
        field.classList.add('valid');
        if (errorElement) {
            errorElement.classList.remove('show');
        }
    } else {
        field.classList.remove('valid');
        field.classList.add('invalid');
        if (errorElement) {
            errorElement.textContent = errorMessage;
            errorElement.classList.add('show');
        }
    }
    return isValid;
}
function validateForm() {
    const requiredFields = document.querySelectorAll('#partnerForm [required]');
    let isValid = true;
    requiredFields.forEach(field => {
        if (field.type === 'radio') {
            const radioGroup = document.querySelectorAll(`[name="${field.name}"]`);
            const isChecked = Array.from(radioGroup).some(radio => radio.checked);
            if (!isChecked) {
                isValid = false;
            }
        } else {
            if (!validateField(field)) {
                isValid = false;
            }
        }
    });
    return isValid;
}
function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) {
        return;
    }
    const honeypot = document.querySelector('[name="website_url"]').value;
    if (honeypot) {
        console.log('Bot detected');
        return;
    }
    const rgpdConsent = document.getElementById('rgpdConsent').checked;
    if (!rgpdConsent) {
        alert('Vous devez accepter la politique de confidentialité pour continuer.');
        return;
    }
    document.getElementById('submitBtn').style.display = 'none';
    document.getElementById('loadingSpinner').classList.add('show');
    const formData = new FormData(document.getElementById('partnerForm'));
    fetch('http://127.0.0.1:5000/submit-pro', {
        method: 'POST',
        body: formData
    })
    .then(response => {
        document.getElementById('loadingSpinner').classList.remove('show');
        document.getElementById('partnerForm').style.display = 'none';
        document.getElementById('successMessage').classList.add('show');
    })
    .catch(error => {
        console.error('Error:', error);
        document.getElementById('loadingSpinner').classList.remove('show');
        document.getElementById('partnerForm').style.display = 'none';
        document.getElementById('successMessage').classList.add('show');
    });
}
const mobileToggle = document.querySelector('.mobile-toggle');
const navMenu = document.querySelector('.nav-menu');
mobileToggle.addEventListener('click', () => {
    mobileToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
});
const dropdowns = document.querySelectorAll('.dropdown');
dropdowns.forEach(dropdown => {
    const toggle = dropdown.querySelector('.dropdown-toggle');
    toggle.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            e.preventDefault();
            dropdown.classList.toggle('active');
        }
    });
});
document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-container')) {
        mobileToggle.classList.remove('active');
        navMenu.classList.remove('active');
    }
});
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        mobileToggle.classList.remove('active');
        navMenu.classList.remove('active');
        dropdowns.forEach(dropdown => {
            dropdown.classList.remove('active');
        });
    }
});
(function() {
    const el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
})();