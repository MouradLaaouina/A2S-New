    // Tailwind config
    tailwind = {
      config: {
        prefix: 'tw-',
        corePlugins: { preflight: false }
      }
    };

    document.addEventListener('DOMContentLoaded', function() {
      // Chips navigation
      document.querySelectorAll('.tl-chip').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var target = btn.getAttribute('data-target');
          var el = target ? document.querySelector(target) : null;
          if (!el) return;

          const y = el.getBoundingClientRect().top + window.scrollY - 16;
          window.scrollTo({ top: y, behavior: 'smooth' });

          document.querySelectorAll('.tl-chip').forEach(c => c.removeAttribute('aria-current'));
          btn.setAttribute('aria-current', 'true');
        });
      });

      // Timeline items
      var items = Array.from(document.querySelectorAll('.tl-item'));

      // Apply alternate layout for desktop only
      function applyAlternateLayout() {
        if (window.innerWidth >= 1024) {
          items.forEach(function(item, idx) {
            if (idx % 2 === 1) item.classList.add('alt-right');
            else item.classList.remove('alt-right');
          });
        } else {
          items.forEach(function(item) {
            item.classList.remove('alt-right');
          });
        }
      }

      applyAlternateLayout();
      window.addEventListener('resize', applyAlternateLayout);

      // Intersection Observer for scroll animations
      if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              observer.unobserve(entry.target);
            }
          });
        }, {
          threshold: 0.15,
          rootMargin: '0px 0px -10% 0px'
        });

        items.forEach(function(item) {
          observer.observe(item);
        });
      } else {
        items.forEach(function(item) {
          item.classList.add('visible');
        });
      }
    });