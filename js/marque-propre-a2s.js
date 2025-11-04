      const gammesData = {
        dcap: {
          name: 'D-CAP',
          description: "Gamme dermocosmétique marocaine spécialisée dans les soins capillaires, offrant des produits pour le traitement des imperfections, l'hydratation et la force des cheveux. Particulièrement adaptée aux cheveux méditerranéens et africains.",
          instagram: 'https://www.instagram.com/dcap.maroc.a2s/',
          store: 'https://d-cap.ma/',
          produits: [
            {
              name: 'Shampooing Reactivateur Anti-Chute',
              image: '../images/Media/produits/D-Cap/Shampooing Reactivateur Anti-Chute.png',
              link: 'https://d-cap.ma/produit/shampooing-reactivateur-anti-chute-d-cap/'
            },
            {
              name: 'Ampoules Anti-Chute',
              image: '../images/Media/produits/D-Cap/Ampoules Anti-Chute.png',
              link: 'https://d-cap.ma/produit/ampoules-anti-chute-d-cap/'
            },
            {
              name: 'Lotion Spray Anti-Chute',
              image: '../images/Media/produits/D-Cap/Lotion Spray Anti-Chute.png',
              link: 'https://d-cap.ma/produit/lotion-spray-anti-chute-d-cap/'
            }
          ]
        },
        dwhite: {
          name: 'D-WHITE',
          description: "Gamme dermocosmétique marocaine dédiée à l'éclaircissement et l'uniformisation du teint. Propose des solutions pour traiter les taches pigmentaires, les imperfections et apporter de l'éclat à la peau.",
          instagram: 'https://www.instagram.com/dwhite.maroc.a2s/',
          store: 'https://dwhite.ma/',
          produits: [
            {
              name: 'Crème Dépigmentante ANTI-TACHES',
              image: '../images/Media/produits/D-White/Crème Dépigmentante.png',
              link: 'https://dwhite.ma/product/creme-depigmentante/'
            },
            {
              name: 'Crème Solaire invisible',
              image: '../images/Media/produits/D-White/Crème Solaire invisible.png',
              link: 'https://dwhite.ma/product/creme-solaire-invisible/'
            },
            {
              name: 'Crème Solaire Teintée',
              image: '../images/Media/produits/D-White/Crème Solaire Teintée.jpg',
              link: 'https://dwhite.ma/product/creme-solaire-teintee/'
            }
          ]
        }
      };

      // Scroll Progress Bar
      function updateScrollProgress() {
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (window.scrollY / windowHeight) * 100;
        document.getElementById('scrollProgress').style.width = scrolled + '%';
      }

      window.addEventListener('scroll', updateScrollProgress, { passive: true });

      // Show Details Function
      function showDetails(gammeId) {
        const gamme = gammesData[gammeId];
        const detailsSection = document.getElementById('detailsSection');
        const detailsTitle = document.getElementById('detailsTitle');
        const detailsDescription = document.getElementById('detailsDescription');
        const detailsLinks = document.getElementById('detailsLinks');
        const productsGrid = document.getElementById('productsGrid');

        detailsTitle.textContent = gamme.name;
        detailsDescription.textContent = gamme.description;

        detailsLinks.innerHTML = `
          <a href="${gamme.instagram}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">
            <span>📸</span>
            <span>Instagram</span>
          </a>
          <a href="${gamme.store}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
            <span>🛒</span>
            <span>Boutique en ligne</span>
          </a>
        `;

        productsGrid.innerHTML = gamme.produits.map(product => `
          <article class="product-card">
            <div class="product-image-container">
              <img src="${product.image}" alt="${product.name}" class="product-image" loading="lazy" decoding="async">
            </div>
            <div class="product-info">
              <h3 class="product-name">${product.name}</h3>
              <a href="${product.link}" target="_blank" rel="noopener noreferrer" class="product-link">
                <span>Voir le produit</span>
                <span>→</span>
              </a>
            </div>
          </article>
        `).join('');

        detailsSection.classList.add('active');

        document.querySelectorAll('.gamme-card').forEach(card => {
          card.classList.remove('active');
        });
        document.querySelector(`[data-gamme="${gammeId}"]`).classList.add('active');

        setTimeout(() => {
          detailsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }

      // Close Details
      document.getElementById('closeDetails').addEventListener('click', () => {
        const detailsSection = document.getElementById('detailsSection');
        detailsSection.classList.remove('active');
        document.querySelectorAll('.gamme-card').forEach(card => {
          card.classList.remove('active');
        });
      });

      // Smooth scroll for internal links
      document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
          e.preventDefault();
          const target = document.querySelector(this.getAttribute('href'));
          if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        });
      });

      // Year update
      (function() {
        const el = document.getElementById('year');
        if (el) el.textContent = new Date().getFullYear();
      })();
