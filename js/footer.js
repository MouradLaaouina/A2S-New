// Mise à jour automatique de l'année dans le copyright
document.addEventListener('DOMContentLoaded', function() {
  const yearSpan = document.getElementById('footer-year');
  if (yearSpan) {
    const currentYear = new Date().getFullYear();
    yearSpan.textContent = currentYear;
  }
});

// SUPPRIMÉ: L'animation d'apparition du footer a été enlevée