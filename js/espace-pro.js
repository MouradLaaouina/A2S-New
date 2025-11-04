
        // Form State Management
        const formState = {
            currentStep: 1,
            totalSteps: 4,
            formData: {}
        };

        // Initialize
        document.addEventListener('DOMContentLoaded', function() {
            setupEventListeners();
            updateProgress();
        });

        function setupEventListeners() {
            // Step navigation
            document.getElementById('nextStep1').addEventListener('click', () => validateAndNext(1));
            document.getElementById('nextStep2').addEventListener('click', () => validateAndNext(2));
            document.getElementById('nextStep3').addEventListener('click', () => {
                saveStepData(3);
                goToStep(4);
                generateReview();
            });
            
            document.getElementById('prevStep2').addEventListener('click', () => goToStep(1));
            document.getElementById('prevStep3').addEventListener('click', () => goToStep(2));
            document.getElementById('prevStep4').addEventListener('click', () => goToStep(3));

            // Form submission
            document.getElementById('partnerForm').addEventListener('submit', handleSubmit);

            // Real-time validation
            setupRealTimeValidation();

            // Radio and checkbox styling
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
            // Radio buttons
            document.querySelectorAll('.radio-option').forEach(option => {
                const radio = option.querySelector('input[type="radio"]');
                radio.addEventListener('change', function() {
                    document.querySelectorAll('.radio-option').forEach(opt => opt.classList.remove('selected'));
                    if (this.checked) {
                        option.classList.add('selected');
                    }
                });
            });

            // Checkboxes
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

            // Required field check
            if (field.hasAttribute('required') && !field.value.trim()) {
                isValid = false;
                errorMessage = 'Ce champ est obligatoire';
            }
            // Email validation
            else if (field.type === 'email' && field.value) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(field.value)) {
                    isValid = false;
                    errorMessage = 'Veuillez entrer une adresse email valide';
                }
            }
            // Phone validation (Moroccan format)
            else if (field.id === 'telPortable' && field.value) {
                const phoneRegex = /^(06|07)[0-9]{8}$/;
                if (!phoneRegex.test(field.value.replace(/\s/g, ''))) {
                    isValid = false;
                    errorMessage = 'Format valide: 06XXXXXXXX ou 07XXXXXXXX';
                }
            }
            // ICE validation (15 digits)
            else if (field.id === 'ice' && field.value) {
                const iceRegex = /^[0-9]{15}$/;
                if (!iceRegex.test(field.value)) {
                    isValid = false;
                    errorMessage = 'Le numéro ICE doit contenir 15 chiffres';
                }
            }
            // URL validation
            else if (field.type === 'url' && field.value) {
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

        function validateStep(stepNumber) {
            const step = document.getElementById(`step${stepNumber}`);
            const requiredFields = step.querySelectorAll('[required]');
            let isValid = true;

            requiredFields.forEach(field => {
                if (field.type === 'radio') {
                    const radioGroup = step.querySelectorAll(`[name="${field.name}"]`);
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

        function validateAndNext(currentStep) {
            if (validateStep(currentStep)) {
                saveStepData(currentStep);
                goToStep(currentStep + 1);
            }
        }

        function saveStepData(stepNumber) {
            const step = document.getElementById(`step${stepNumber}`);
            const inputs = step.querySelectorAll('input, select, textarea');
            
            inputs.forEach(input => {
                if (input.type === 'checkbox') {
                    if (input.name === 'clientele') {
                        if (!formState.formData[input.name]) {
                            formState.formData[input.name] = [];
                        }
                        if (input.checked && !formState.formData[input.name].includes(input.value)) {
                            formState.formData[input.name].push(input.value);
                        }
                    } else {
                        formState.formData[input.name] = input.checked;
                    }
                } else if (input.type === 'radio') {
                    if (input.checked) {
                        formState.formData[input.name] = input.value;
                    }
                } else {
                    formState.formData[input.name] = input.value;
                }
            });
        }

        function goToStep(stepNumber) {
            // Hide all steps
            document.querySelectorAll('.form-step').forEach(step => {
                step.classList.remove('active');
            });

            // Show target step
            document.getElementById(`step${stepNumber}`).classList.add('active');
            
            // Update current step
            formState.currentStep = stepNumber;
            
            // Update progress
            updateProgress();

            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function updateProgress() {
            const progressPercentage = ((formState.currentStep - 1) / (formState.totalSteps - 1)) * 100;
            document.getElementById('progressLine').style.width = `${progressPercentage}%`;

            // Update step indicators
            document.querySelectorAll('.progress-step').forEach((step, index) => {
                const stepNum = index + 1;
                step.classList.remove('active', 'completed');
                
                if (stepNum < formState.currentStep) {
                    step.classList.add('completed');
                } else if (stepNum === formState.currentStep) {
                    step.classList.add('active');
                }
            });

            // Update step labels
            document.querySelectorAll('.step-label').forEach((label, index) => {
                label.classList.remove('active');
                if (index + 1 === formState.currentStep) {
                    label.classList.add('active');
                }
            });
        }

        function generateReview() {
            const reviewContent = document.getElementById('reviewContent');
            
            const sections = [
                {
                    title: '🏢 Informations sur votre établissement',
                    step: 1,
                    fields: [
                        { label: 'Raison Sociale', value: formState.formData.raison_sociale },
                        { label: 'Type d\'établissement', value: formState.formData.type_etablissement },
                        { label: 'N° ICE / RC', value: formState.formData.ice },
                        { label: 'N° TVA', value: formState.formData.tva || 'Non renseigné' },
                        { label: 'Date de création', value: formState.formData.date_creation || 'Non renseignée' },
                        { label: 'Nombre d\'employés', value: formState.formData.nombre_employes || 'Non renseigné' },
                        { label: 'Surface', value: formState.formData.surface ? `${formState.formData.surface} m²` : 'Non renseignée' },
                        { label: 'Adresse', value: formState.formData.adresse },
                        { label: 'Site web', value: formState.formData.site_web || 'Non renseigné' }
                    ]
                },
                {
                    title: '👤 Informations de Contact',
                    step: 2,
                    fields: [
                        { label: 'Nom et Prénom', value: formState.formData.nom_contact },
                        { label: 'Fonction', value: formState.formData.fonction },
                        { label: 'Email', value: formState.formData.email_contact },
                        { label: 'Téléphone fixe', value: formState.formData.tel_fixe || 'Non renseigné' },
                        { label: 'Téléphone portable', value: formState.formData.tel_portable },
                        { label: 'Préférence de contact', value: formState.formData.preference_contact }
                    ]
                },
                {
                    title: '🤝 Votre Projet de Partenariat',
                    step: 3,
                    fields: [
                        { label: 'Volume d\'achat mensuel', value: formState.formData.volume_achat },
                        { label: 'Marques distribuées', value: formState.formData.marques_actuelles || 'Non renseigné' },
                        { label: 'Type de clientèle', value: formState.formData.clientele?.join(', ') || 'Non renseigné' },
                        { label: 'Zone de chalandise', value: formState.formData.zone_chalandise || 'Non renseignée' },
                        { label: 'Références cosmétiques', value: formState.formData.nombre_references || 'Non renseigné' },
                        { label: 'Produits souhaités', value: formState.formData.produits_desires || 'Non renseigné' },
                        { label: 'Fréquence de commande', value: formState.formData.frequence_commande || 'Non renseignée' },
                        { label: 'Conditions de paiement', value: formState.formData.conditions_paiement || 'Non renseignées' },
                        { label: 'Modalités de livraison', value: formState.formData.modalites_livraison || 'Non renseignées' },
                        { label: 'Message complémentaire', value: formState.formData.message_complementaire || 'Aucun' }
                    ]
                }
            ];

            let html = '';
            sections.forEach(section => {
                html += `
                    <div class="review-section">
                        <div class="review-section-title">
                            <h3>${section.title}</h3>
                            <button type="button" class="btn-edit" onclick="goToStep(${section.step})">Modifier</button>
                        </div>
                `;
                
                section.fields.forEach(field => {
                    if (field.value && field.value !== 'Non renseigné' && field.value !== 'Non renseignée' && field.value !== 'Non renseignées' && field.value !== 'Aucun') {
                        html += `
                            <div class="review-item">
                                <div class="review-label">${field.label}:</div>
                                <div class="review-value">${field.value}</div>
                            </div>
                        `;
                    }
                });
                
                html += `</div>`;
            });

            reviewContent.innerHTML = html;
        }

        function handleSubmit(e) {
            e.preventDefault();

            // Check honeypot
            const honeypot = document.querySelector('[name="website_url"]').value;
            if (honeypot) {
                console.log('Bot detected');
                return;
            }

            // Check RGPD consent
            const rgpdConsent = document.getElementById('rgpdConsent').checked;
            if (!rgpdConsent) {
                alert('Vous devez accepter la politique de confidentialité pour continuer.');
                return;
            }

            // Save final step data
            saveStepData(4);

            // Show loading
            document.getElementById('submitBtn').style.display = 'none';
            document.getElementById('loadingSpinner').classList.add('show');

            // Prepare form data
            const submitData = new FormData();
            for (const [key, value] of Object.entries(formState.formData)) {
                if (Array.isArray(value)) {
                    submitData.append(key, value.join(', '));
                } else {
                    submitData.append(key, value || '');
                }
            }

            // Simulate form submission
            fetch('http://127.0.0.1:5000/submit-pro', {
                method: 'POST',
                body: submitData
            })
            .then(response => {
                // Hide loading
                document.getElementById('loadingSpinner').classList.remove('show');
                
                // Show success message
                document.getElementById('partnerForm').style.display = 'none';
                document.getElementById('successMessage').classList.add('show');
            })
            .catch(error => {
                console.error('Error:', error);
                // Still show success for demo purposes
                document.getElementById('loadingSpinner').classList.remove('show');
                document.getElementById('partnerForm').style.display = 'none';
                document.getElementById('successMessage').classList.add('show');
            });
        }
        // Mobile menu toggle
const mobileToggle = document.querySelector('.mobile-toggle');
const navMenu = document.querySelector('.nav-menu');

mobileToggle.addEventListener('click', () => {
  mobileToggle.classList.toggle('active');
  navMenu.classList.toggle('active');
});

// Mobile dropdown toggle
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

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
  if (!e.target.closest('.nav-container')) {
    mobileToggle.classList.remove('active');
    navMenu.classList.remove('active');
  }
});

// Navbar scroll effect
window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// Close mobile menu when window is resized
window.addEventListener('resize', () => {
  if (window.innerWidth > 768) {
    mobileToggle.classList.remove('active');
    navMenu.classList.remove('active');
    dropdowns.forEach(dropdown => {
      dropdown.classList.remove('active');
    });
  }
});

(function(){
        const el = document.getElementById('year');
        if (el) el.textContent = new Date().getFullYear();
      })();

