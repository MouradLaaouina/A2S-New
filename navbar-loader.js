// Fonction pour charger la navbar
function loadNavbar() {
  // Créer les éléments de lien pour les styles
  const existingStyles = document.querySelector('link[href="../navbar.css"]');
  if (!existingStyles) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '../navbar.css';
    document.head.appendChild(link);
  }

  // Charger le HTML de la navbar
  fetch('../navbar.html')
    .then(response => response.text())
    .then(html => {
      // Injecter la navbar dans l'élément avec l'id navbar-container
      document.getElementById('navbar-container').innerHTML = html;
      
      // Charger et exécuter le script de la navbar
      const script = document.createElement('script');
      script.src = '../navbar.js';
      document.body.appendChild(script);
    })
    .catch(error => {
      console.error('Erreur lors du chargement de la navbar:', error);
    });
}

// Charger la navbar quand le DOM est prêt
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadNavbar);
} else {
  loadNavbar();
}