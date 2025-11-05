    // Tailwind config
    tailwind = {
      config: {
        prefix: 'tw-',
        corePlugins: { preflight: false }
      }
    };

    // Orgchart zoom functionality
    document.addEventListener('DOMContentLoaded', function() {
      const viewport = document.querySelector('.orgchart');
      const canvasWrap = document.querySelector('.oc-canvas');
      const canvas = canvasWrap ? canvasWrap.querySelector('.oc') : null;
      const tools = document.querySelector('.oc-tools');

      if (!viewport || !canvasWrap || !canvas) return;

      let scale = 1,
        sw = 0,
        sh = 0;

      function measure() {
        const prev = scale;
        scale = 1;
        canvas.style.transform = 'scale(1)';
        sw = canvas.scrollWidth;
        sh = canvas.scrollHeight;
        scale = prev;
      }

      function apply() {
        canvas.style.transform = `scale(${scale})`;
        canvasWrap.style.width = sw * scale + 'px';
        canvasWrap.style.height = sh * scale + 'px';
      }

      function fitAll() {
        measure();
        const vw = viewport.clientWidth - 24;
        const vh = Math.max(viewport.clientHeight, window.innerHeight - 140);
        const s = Math.min(vw / sw, vh / sh, 1);
        scale = Math.max(0.3, Math.min(s, 1));
        apply();
      }

      function zoom(delta) {
        scale = Math.max(0.3, Math.min(scale + delta, 1.5));
        apply();
      }

      fitAll();
      window.addEventListener('resize', fitAll);

      tools.addEventListener('click', (e) => {
        const btn = e.target.closest('.oc-btn');
        if (!btn) return;
        const action = btn.getAttribute('data-action');
        if (action === 'fit') fitAll();
        else if (action === 'reset') {
          scale = 1;
          apply();
        } else if (action === 'plus') zoom(0.1);
        else if (action === 'minus') zoom(-0.1);
      });
    });