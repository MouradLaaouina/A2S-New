
// Mise à jour automatique de l'année dans le copyright
document.addEventListener('DOMContentLoaded', function() {
  const yearSpan = document.getElementById('footer-year');
  if (yearSpan) {
    const currentYear = new Date().getFullYear();
    yearSpan.textContent = currentYear;
  }
});



// footer-loader.js
document.addEventListener("DOMContentLoaded", function () {
  // Charger le CSS du footer
  const footerStyle = document.createElement("link");
  footerStyle.rel = "stylesheet";
  footerStyle.href = "../footer.css";
  document.head.appendChild(footerStyle);

  // Charger le contenu HTML du footer
  fetch("../footer.html")
    .then(response => {
      if (!response.ok) throw new Error("Erreur de chargement du footer");
      return response.text();
    })
    .then(data => {
      const footerContainer = document.createElement("div");
      footerContainer.innerHTML = data;
      document.body.appendChild(footerContainer);
    })
    .catch(error => console.error("Footer non chargé :", error));
});
