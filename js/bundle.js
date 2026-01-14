// ========================================
// NOTRE IMPACT NATUREL - VERSION COMMENTÉE
// ========================================

(function () {
  'use strict';

  // ========================================
  // OBSERVATEUR D'INTERSECTION – SECTION "IMPACT"
  // Déclenche les animations quand les éléments
  // entrent dans le viewport (optimise perf & UX).
  // ========================================
  const observeImpactElements = () => {
    // On cible tous les éléments marqués pour l’animation
    const elements = document.querySelectorAll('[data-impact-animate]');
    if (!elements.length) return; // Sortie rapide si rien à animer

    // IntersectionObserver = API performante pour détecter la visibilité
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // isIntersecting = l’élément est visible (selon threshold/rootMargin)
          if (entry.isIntersecting) {
            // Délai optionnel fourni via data-attribute (ms)
            const delay = entry.target.dataset.impactDelay || 0;

            setTimeout(() => {
              // Ajoute la classe qui lance l’animation CSS
              entry.target.classList.add('animate-in');

              // Si c’est une carte d’impact, on déclenche aussi le compteur vert
              if (entry.target.classList.contains('impact-card')) {
                animateGreenCounter(entry.target);
              }
            }, parseInt(delay));

            // Une fois animé, on arrête d’observer (évite relances inutiles)
            observer.unobserve(entry.target);
          }
        });
      },
      {
        // threshold: % de l’élément visible pour déclencher (0.15 = 15%)
        threshold: 0.15,
        // rootMargin: marge virtuelle pour anticiper/retarder le déclenchement
        rootMargin: '0px 0px -50px 0px',
      }
    );

    // On inscrit chaque élément à l’observateur
    elements.forEach((el) => observer.observe(el));
  };

  // ========================================
  // COMPTEUR VERT ANIMÉ (KPI)
  // Animation lissée (ease-out cubic) de 0 jusqu’à la valeur cible.
  // ========================================
  const animateGreenCounter = (card) => {
    // Recherche la valeur à incrémenter dans la carte
    const statValue = card.querySelector('.stat-value[data-green-count]');
    if (!statValue) return;

    // Valeur finale à atteindre (issue de l’attribut data-green-count)
    const target = parseInt(statValue.dataset.greenCount || 0);
    const duration = 2000; // Durée d’animation en ms (2s)
    const startTime = performance.now(); // Référence temps haute précision
    const startValue = 0;

    // Boucle d’animation image par image via requestAnimationFrame
    const updateCounter = (currentTime) => {
      const elapsed = currentTime - startTime; // temps écoulé
      const progress = Math.min(elapsed / duration, 1); // 0 -> 1 borné

      // Courbe d’accélération/décélération (ease-out cubic)
      const easeOut = 1 - Math.pow(1 - progress, 3);

      // Interpolation linéaire lissée
      const currentValue = Math.floor(startValue + (target - startValue) * easeOut);

      // Injection dans le DOM (éviter innerHTML pour la perf/sécurité)
      statValue.textContent = currentValue;

      // Tant que pas terminé, on continue
      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        // Garantie d’atterrir exactement sur la cible
        statValue.textContent = target;
      }
    };

    requestAnimationFrame(updateCounter);
  };

  // ========================================
  // EFFETS SUR LES CARTES (HOVER/CLIC/ACCESSIBILITÉ)
  // - Clic => effet "ripple" vert
  // - Clavier => Enter/Espace simule un clic (a11y)
  // ========================================
  const initCardEffects = () => {
    const cards = document.querySelectorAll('.impact-card');

    cards.forEach((card) => {
      // Effet visuel au clic (ripple)
      card.addEventListener('click', (e) => {
        createGreenRipple(e, card);
      });

      // Accessibilité : focusable + rôle sémantique
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'article');

      // Active la carte au clavier (Enter/Espace)
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.click();
        }
      });
    });
  };

  // ========================================
  // EFFET "RIPPLE" VERT AU CLIC
  // Crée un cercle qui s’étend depuis le point d’impact.
  // ========================================
  const createGreenRipple = (event, element) => {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height); // Taille = max largeur/hauteur
    const x = event.clientX - rect.left - size / 2; // Position X relative
    const y = event.clientY - rect.top - size / 2;  // Position Y relative

    // Styles inline (isolés) pour éviter de dépendre d’un CSS externe
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    ripple.style.position = 'absolute';
    ripple.style.borderRadius = '50%';
    ripple.style.background = 'rgba(16, 185, 129, 0.5)'; // Vert avec transparence
    ripple.style.transform = 'scale(0)';
    ripple.style.animation = 'greenRipple 600ms ease-out';
    ripple.style.pointerEvents = 'none'; // Ne bloque pas les interactions
    ripple.style.zIndex = '100';

    // Assure un contexte de positionnement + masque le débordement de l’onde
    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);

    // Nettoyage après l’animation
    setTimeout(() => {
      ripple.remove();
    }, 600);
  };

  // Injection d’une @keyframes minimale pour l’onde verte
  const rippleStyle = document.createElement('style');
  rippleStyle.textContent = `
    @keyframes greenRipple {
      to {
        transform: scale(4);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(rippleStyle);

  // ========================================
  // INITIALISATION DE LA SECTION "IMPACT"
  // Lance les observateurs + effets si la section existe.
  // ========================================
  const initImpact = () => {
    // Sécurité : ne rien faire si la section n’est pas dans le DOM
    if (!document.querySelector('.impact-section')) {
      return;
    }

    // Démarre toutes les fonctionnalités "Impact"
    observeImpactElements();
    initCardEffects();

    console.log('✨ Notre Impact Naturel Section Initialized');
  };

  // Démarrage après parsing du DOM (DOMContentLoaded)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initImpact);
  } else {
    initImpact();
  }
})();

// ========================================
// PAUSE DES ANNEAUX 3D LORSQUE L’ONGLET EST INACTIF
// Objectif : économiser CPU/GPU (perf/énergie)
// ========================================
const rings = document.querySelectorAll('.orbit__ring');
if (rings.length) {
  document.addEventListener('visibilitychange', () => {
    rings.forEach((ring) => {
      // Quand onglet caché => pause; visible => reprise
      ring.style.animationPlayState = document.hidden ? 'paused' : 'running';
    });
  });
}

// ===================== SCROLL REVEAL =====================
// Animation d’apparition pour les KPI et titres de section.
class ScrollAnimator {
  constructor() {
    // Respecte l’option d’accessibilité "réduire les animations"
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Observateur d’Intersection pour révéler progressivement
    this.io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('fade-in-up'); // Classe CSS d’animation
            this.io.unobserve(e.target); // Arrêt pour éviter les répétitions
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -50px 0px' }
    );

    // Cible : cartes KPI et titres de section
    document
      .querySelectorAll('.kpi__card, .section__title')
      .forEach((el) => this.io.observe(el));
  }
}

// ===================== COMPTEURS (KPI) =====================
// Incrémente des valeurs chiffrées jusqu’au "data-target"
// avec une durée adaptée à la valeur (sensation de vitesse).
class CounterAnimator {
  constructor() {
    // Observateur pour ne lancer l’animation que quand visible (perf)
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.animate(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    // Cible : éléments avec .kpi__value et un data-target numérique
    document
      .querySelectorAll('.kpi__value[data-target]')
      .forEach((el) => io.observe(el));
  }

  // Animation compteur
  animate(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const prefix = el.getAttribute('data-prefix') || '';

    // Respecte "prefers-reduced-motion": on met directement la valeur finale
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = prefix + target.toLocaleString('fr-FR');
      return;
    }

    // Durée adaptative (bornée entre 800 ms et 2000 ms)
    const duration = Math.min(2000, Math.max(800, target > 5000 ? 1500 : 1000));

    // Valeur de départ et incrément approximatif par frame (~16 ms)
    let start = 0;
    const inc = target / (duration / 16);

    (function step() {
      start += inc;
      if (start < target) {
        el.textContent = prefix + Math.floor(start).toLocaleString('fr-FR');
        requestAnimationFrame(step);
      } else {
        el.textContent = prefix + target.toLocaleString('fr-FR');
      }
    })();
  }
}

// ===================== AIDES PERFORMANCE =====================
// Mélange des logos non "featured" pour varier l’affichage,
// tout en conservant les logos "featured" en tête de liste.
function shuffleLogos() {
  const grid = document.getElementById('logoGrid');
  if (!grid) return;

  // Séparation des logos mis en avant et des autres
  const featured = Array.from(grid.querySelectorAll('.logo-tile--featured'));
  const others = Array.from(
    grid.querySelectorAll('.logo-tile:not(.logo-tile--featured)')
  );

  // Mélange aléatoire des non-featured
  others.sort(() => Math.random() - 0.5).forEach((c) => grid.appendChild(c));

  // On réinsère les featured en haut dans leur ordre d’origine
  featured
    .slice()
    .reverse()
    .forEach((c) => grid.insertBefore(c, grid.firstChild));
}

// ===================== INIT GLOBAL =====================
// Initialisations globales au chargement du DOM
document.addEventListener('DOMContentLoaded', () => {
  new ScrollAnimator();
  new CounterAnimator();
  shuffleLogos();
});

// Journalisation non bloquante des erreurs JavaScript
// Utile pour diagnostiquer des problèmes en prod sans interrompre l’UX.
window.addEventListener('error', (e) =>
  console.error('Erreur JavaScript:', e.error || e.message)
);

/* ====== NOTRE UNIVERS – JS scope local (IIFE) ====== */
(function () {
  'use strict';

  // Debounce générique : évite d’appeler trop souvent une fonction
  // (utile pour resize/scroll/input ; non utilisé ici mais prêt à l’emploi)
  const debounce = (func, wait) => {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => func(...args), wait);
    };
  };

  // Initialise une instance dans un conteneur .nu-vars (scoping localisé)
  const initUniverse = (root) => {
    if (!root) return;

    // ----- Révélation au scroll basée sur data-animate -----
    const observeElements = () => {
      const elements = root.querySelectorAll('[data-animate]');
      if (!elements.length) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const delay = entry.target.dataset.delay || 0;
              // Ajout de la classe d’animation après un délai optionnel
              setTimeout(
                () => entry.target.classList.add('animate-in'),
                parseInt(delay)
              );
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
      );

      elements.forEach((el) => observer.observe(el));
    };

    // ----- Gestion d’état "loaded" pour les images -----
    // Permet d’enlever un shimmer/skeleton quand l’image a fini de charger
    const handleImageLoading = () => {
      root.querySelectorAll('.gallery-img').forEach((img) => {
        if (img.complete) img.classList.add('loaded');
        else img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
      });
    };

    // ----- Ripple local pour les cartes de la galerie -----
    const createRipple = (event, container) => {
      const ripple = document.createElement('span');
      const rect = container.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);

      // Ajustement avec le scroll pour positionner correctement le ripple
      const x = event.clientX - rect.left - size / 2 + window.scrollX;
      const y = event.clientY - rect.top - size / 2 + window.scrollY;

      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      ripple.className = 'ripple'; // suppose une classe CSS `.ripple` existante

      const holder = container.querySelector('.ripple-container');
      if (!holder) return; // garde-fou si le conteneur n’existe pas
      holder.appendChild(ripple);

      // Nettoyage après 600 ms
      setTimeout(() => ripple.remove(), 600);
    };

    // ----- Lightbox (ouverture d’image en grand + légende tapée) -----
    const Lightbox = function () {
      this.overlay = root.querySelector('#nu-lightbox'); // overlay global
      this.img = this.overlay?.querySelector('.lightbox-img');
      this.closeBtn = this.overlay?.querySelector('.lightbox-close');
      this.textEl = this.overlay?.querySelector('.lightbox-text');

      // Moteur d’écriture "machine à écrire" pour la légende
      this.typingTimer = null;
      this.typingSpeed = 45; // ms par caractère
      this.init();
    };

    // Configuration des écouteurs de la lightbox
    Lightbox.prototype.init = function () {
      // Bouton fermer
      this.closeBtn?.addEventListener('click', () => this.close());

      // Clic sur l’overlay ou le backdrop => fermeture
      this.overlay?.addEventListener('click', (e) => {
        if (e.target === this.overlay || e.target.classList.contains('lightbox-backdrop')) this.close();
      });

      // Échappement clavier
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.overlay?.classList.contains('open')) this.close();
      });
    };

    // Effet "machine à écrire" pour la légende
    Lightbox.prototype.typewriter = function (text) {
      if (!this.textEl) return;
      clearInterval(this.typingTimer);
      this.textEl.textContent = '';
      let i = 0;
      this.typingTimer = setInterval(() => {
        if (i < text.length) {
          this.textEl.textContent += text[i++];
        } else {
          clearInterval(this.typingTimer);
        }
      }, this.typingSpeed);
    };

    // Ouvre la lightbox avec une image + éventuellement une légende
    Lightbox.prototype.open = function (src, caption) {
      if (!this.overlay || !this.img) return;

      // Préparation de l’animation d’apparition de l’image
      this.img.classList.remove('animate-in');
      this.img.src = src;

      // Affiche l’overlay et annonce l’état
      this.overlay.classList.add('open');
      this.overlay.setAttribute('aria-hidden', 'false');

      // Double RAF pour garantir le reflow avant l’animation
      requestAnimationFrame(() =>
        requestAnimationFrame(() => this.img.classList.add('animate-in'))
      );

      // Lancement de la légende si fournie
      if (caption) this.typewriter(caption);

      // Focus sur le bouton de fermeture (a11y)
      this.closeBtn?.focus();

      // Empêche le scroll en arrière-plan
      document.body.classList.add('nu-lightbox-open');
    };

    // Ferme la lightbox et nettoie l’état
    Lightbox.prototype.close = function () {
      if (!this.overlay) return;

      this.overlay.classList.remove('open');
      this.overlay.setAttribute('aria-hidden', 'true');
      this.img?.classList.remove('animate-in');

      // Petit délai pour éviter du clignotement au moment de fermer
      setTimeout(() => {
        if (this.img) this.img.src = '';
        if (this.textEl) this.textEl.textContent = '';
      }, 250);

      clearInterval(this.typingTimer);
      document.body.classList.remove('nu-lightbox-open');
    };

    // ----- Cartes de la galerie (clic + a11y) -----
    const initGalleryCards = (lightbox) => {
      root.querySelectorAll('.gallery-item').forEach((card) => {
        const cardInner = card.querySelector('.card-inner');
        const img = card.querySelector('.gallery-img');
        const descriptionEl = card.querySelector('.card-description');
        if (!cardInner || !img) return;

        // Gestionnaire de clic centralisé
        const handleClick = (e) => {
          e.preventDefault();
          createRipple(e, cardInner);

          // Légende prioritaire : data-lightbox-text, sinon alt
          const caption = descriptionEl?.dataset?.lightboxText || img.alt || '';

          // Petit délai pour laisser l’onde démarrer avant l’ouverture
          setTimeout(() => lightbox.open(img.src, caption), 100);
        };

        // Souris
        cardInner.addEventListener('click', handleClick);

        // Accessibilité clavier
        cardInner.setAttribute('tabindex', '0');
        cardInner.setAttribute('role', 'button');
        cardInner.setAttribute('aria-label', `Voir détails: ${img.alt}`);

        cardInner.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick(e);
          }
        });
      });
    };

    // ----- Phase d’initialisation locale -----
    observeElements();
    handleImageLoading();
    const lightbox = new Lightbox();
    initGalleryCards(lightbox);

    // Élément "SR only" pour annoncer au lecteur d’écran que la galerie est prête
    const sr = document.createElement('div');
    sr.setAttribute('role', 'status');
    sr.setAttribute('aria-live', 'polite');
    sr.className = 'sr-only';
    sr.textContent = 'La galerie Notre Univers est chargée et prête à être explorée';
    root.appendChild(sr);

    // Trace de debug (commentée pour prod)
    // console.log('✨ Notre Univers initialisé');
  };

  // Auto-initialisation pour chaque instance .nu-vars marquée [data-nu]
  const initAll = () =>
    document.querySelectorAll('.nu-vars[data-nu]').forEach(initUniverse);

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', initAll);
  else initAll();
})();

// ========================================
// SECTION "NOTRE ENGAGEMENT" – ANIMATIONS INTERACTIVES
// ========================================
(function () {
  'use strict';

  // ========================================
  // OBSERVATEUR D'INTERSECTION – SECTION "ENGAGEMENT"
  // Gère l’animation d’entrée des blocs marqués data-engage-animate
  // ========================================
  const observeEngagementElements = () => {
    const elements = document.querySelectorAll('[data-engage-animate]');
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.dataset.engageDelay || 0;
            setTimeout(() => {
              entry.target.classList.add('animate-in');
            }, parseInt(delay));
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -80px 0px', // déclenche un peu avant le bas de l’écran
      }
    );

    elements.forEach((el) => observer.observe(el));
  };

  // ========================================
  // ANIMATION DE TEXTE (TITRES + PARAGRAPHES)
  // - Les paragraphes apparaissent en décalé (stagger)
  // - Les titres glissent légèrement (slide in)
  // ========================================
  const initTextReveal = () => {
    const textElements = document.querySelectorAll('[data-text-animate]');
    if (!textElements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const element = entry.target;

            // Cas 1 : bloc description => animation par paragraphe (stagger)
            if (element.classList.contains('block-description')) {
              const paragraphs = element.querySelectorAll('p');
              paragraphs.forEach((p, index) => {
                // Pré-état : invisible et décalé
                p.style.opacity = '0';
                p.style.transform = 'translateY(20px)';
                p.style.transition = 'opacity 0.6s ease, transform 0.6s ease';

                // Apparition échelonnée (150 ms entre chaque)
                setTimeout(() => {
                  p.style.opacity = '1';
                  p.style.transform = 'translateY(0)';
                }, index * 150);
              });
            }

            // Cas 2 : titre => léger slide + fade
            if (element.classList.contains('block-title')) {
              element.style.opacity = '0';
              element.style.transform = 'translateX(-20px)';
              element.style.transition = 'opacity 0.8s ease, transform 0.8s ease';

              setTimeout(() => {
                element.style.opacity = '1';
                element.style.transform = 'translateX(0)';
              }, 100);
            }

            // On n’observe plus après la première entrée en vue
            observer.unobserve(element);
          }
        });
      },
      {
        threshold: 0.2,
        rootMargin: '0px 0px -50px 0px',
      }
    );

    textElements.forEach((el) => observer.observe(el));
  };

  // ========================================
  // INITIALISATION DE LA SECTION "ENGAGEMENT"
  // ========================================
  const initEngagement = () => {
    // Ne rien faire si la section n’est pas présente
    if (!document.querySelector('.engagement-section')) {
      return;
    }

    // Démarrage des comportements de la section
    observeEngagementElements();
    initTextReveal();

    console.log('✨ Notre Engagement Section Initialized');
  };

  // Démarrage quand le DOM est prêt
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEngagement);
  } else {
    initEngagement();
  }
})();// Mobile menu toggle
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
});// Mise à jour automatique de l'année dans le copyright
document.addEventListener('DOMContentLoaded', function() {
  const yearSpan = document.getElementById('footer-year');
  if (yearSpan) {
    const currentYear = new Date().getFullYear();
    yearSpan.textContent = currentYear;
  }
});

// SUPPRIMÉ: L'animation d'apparition du footer a été enlevée