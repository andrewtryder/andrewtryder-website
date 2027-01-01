(() => {
  const root = document.documentElement;
  const param = new URLSearchParams(location.search);
  function read(key) {
    try {
      return localStorage.getItem('atr-' + key);
    } catch {
      return null;
    }
  }
  function save(key, value) {
    try {
      localStorage.setItem('atr-' + key, value);
    } catch {}
  }
  const requestedTheme = param.get('theme');
  let theme =
    requestedTheme === 'light' || requestedTheme === 'dark'
      ? requestedTheme
      : read('preferred-theme') === 'dark'
        ? 'dark'
        : 'light';
  root.dataset.theme = theme;
  const icon = (d, size = 22) =>
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' +
    d +
    '"/></svg>';
  function paint() {
    root.dataset.theme = theme;
    document.querySelector('meta[name=theme-color]').content = theme === 'dark' ? '#14221f' : '#f8f6ef';
    const b = document.querySelector('.mode');
    b.title = theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
    b.setAttribute('aria-label', b.title);
  }
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.mode').forEach((b) => {
      b.innerHTML =
        '<span class="moon">' +
        icon('M20.8 14.3A9 9 0 0 1 9.7 3.2 9 9 0 1 0 20.8 14.3Z') +
        '</span><span class="sun">' +
        icon(
          'M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.5 6.5M17.5 17.5L19 19M19 5L17.5 6.5M6.5 17.5L5 19M17 12A5 5 0 1 1 7 12A5 5 0 0 1 17 12Z',
        ) +
        '</span>';
      b.onclick = () => {
        theme = theme === 'dark' ? 'light' : 'dark';
        save('preferred-theme', theme);
        paint();
        if (param.has('theme')) {
          const url = new URL(location.href);
          url.searchParams.delete('theme');
          history.replaceState(history.state, '', url);
        }
      };
    });
    paint();
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) {
        theme = read('preferred-theme') || theme;
        paint();
      }
    });
    const n = document.querySelector('.navbtn'),
      links = document.querySelector('.links');
    if (n) {
      const menu = (open) => {
        n.innerHTML = icon(open ? 'M5 5L19 19M19 5L5 19' : 'M3 5H21M3 12H21M3 19H21');
        n.setAttribute('aria-expanded', String(open));
        n.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        links.classList.toggle('open', open);
      };
      menu(false);
      n.onclick = () => {
        menu(!links.classList.contains('open'));
        if (links.classList.contains('open')) links.querySelector('a').focus();
      };
      document.addEventListener('click', (e) => {
        if (!e.composedPath().includes(n)) menu(false);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && links.classList.contains('open')) {
          menu(false);
          n.focus();
        }
      });
      document.addEventListener('focusin', (e) => {
        if (!e.target.closest('header')) menu(false);
      });
    }
    const d = document.querySelector('dialog[aria-labelledby=project-name]');
    if (d) {
      document.querySelectorAll('.case .preview').forEach(
        (btn) =>
          (btn.onclick = (event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            const a = btn.closest('.case'),
              name = a.querySelector('h3').textContent;
            d.querySelector('h2').textContent = name;
            d.querySelector('p').textContent = a.dataset.copy;
            const img = d.querySelector('img');
            img.src = a.querySelector('img').src;
            img.alt = name + ' application preview';
            const to = d.querySelector('.primary');
            to.href = btn.getAttribute('href');
            const visit = d.querySelector('.inline');
            visit.hidden = !a.dataset.url;
            if (a.dataset.url) visit.href = a.dataset.url;
            else visit.removeAttribute('href');
            d.showModal();
          }),
      );
      d.querySelector('.close').onclick = () => d.close();
      d.onclick = (e) => {
        if (e.target === d) {
          let r = d.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
            d.close();
        }
      };
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    const topo = document.querySelector('.relief,.terrain');
    if (!topo) return;
    for (let ring = 0; ring < 47; ring++) {
      let points = [];
      for (let j = 0; j < 260; j++) {
        const t = (j * Math.PI) / 130,
          r =
            63 +
            ring * 6.7 +
            Math.cos(5 * t + ring * 0.063) * 17 +
            13 * Math.sin(3 * t + ring * 0.091) +
            6 * Math.sin(10 * t + 0.04 * ring);
        points.push(
          (298 + r * Math.cos(t) * 1.16 + 14 * Math.sin(t * 3 + 1)).toFixed(1) +
            ',' +
            (222 + r * Math.sin(t) * 0.81 + Math.cos(t * 4) * 12 - 23 * Math.cos(t)).toFixed(1),
        );
      }
      const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      poly.setAttribute('points', points.join(' '));
      topo.appendChild(poly);
    }
  });
})();
