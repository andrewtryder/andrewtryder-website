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
  // Capture non-bubbling failures, including images requested before DOMContentLoaded.
  function clearImageState(img) {
    img.hidden = false;
    img.removeAttribute('aria-busy');
    if (img.nextElementSibling?.classList.contains('image-note')) img.nextElementSibling.remove();
  }
  document.addEventListener(
    'load',
    (event) => {
      if (event.target instanceof HTMLImageElement) clearImageState(event.target);
    },
    true,
  );
  document.addEventListener(
    'error',
    (event) => {
      const img = event.target;
      if (!(img instanceof HTMLImageElement)) return;
      // A failed WebP download doesn't trigger the browser's format fallback.
      const source = img.closest('picture')?.querySelector('source');
      if (source && img.currentSrc && new URL(img.currentSrc).pathname.endsWith('.webp')) {
        source.remove();
        return;
      }
      if (img.dataset.fallback && img.src !== img.dataset.fallback) {
        const fallback = img.dataset.fallback;
        delete img.dataset.fallback;
        img.src = fallback;
        return;
      }
      clearImageState(img);
      const note = document.createElement('span');
      note.className = 'image-note';
      note.textContent = img.closest('.disc') ? 'ATR' : 'Image unavailable';
      if (img.alt) {
        note.setAttribute('role', 'img');
        note.setAttribute('aria-label', 'Image unavailable. ' + img.alt);
      }
      if (img.closest('.prose, .study') && img.alt) note.textContent += ' — ' + img.alt;
      img.hidden = true;
      img.after(note);
    },
    true,
  );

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
    const toggle = document.querySelector('.navbtn');
    const links = document.querySelector('#site-menu');
    const narrow = matchMedia('(max-width: 890px)');
    function menu(open) {
      toggle.innerHTML = icon(open ? 'M5 5L19 19M19 5L5 19' : 'M3 5H21M3 12H21M3 19H21');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      links.inert = narrow.matches && !open;
      links.classList.toggle('open', open);
      if (open) links.querySelector('a').focus({ preventScroll: true });
    }
    menu(false);
    const isOpen = () => links.classList.contains('open');
    toggle.addEventListener('click', () => menu(!isOpen()));
    narrow.addEventListener('change', () => {
      const moveFocus = narrow.matches && links.contains(document.activeElement);
      menu(false);
      if (moveFocus) toggle.focus({ preventScroll: true });
    });
    window.addEventListener('pagehide', () => menu(false));
    document.addEventListener('click', (event) => {
      if (isOpen() && !event.composedPath().includes(toggle)) menu(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) {
        menu(false);
        toggle.focus({ preventScroll: true });
      }
    });
    document.addEventListener('focusin', (event) => {
      if (isOpen() && !links.contains(event.target) && event.target !== toggle) menu(false);
    });

    // Native dialogs handle the focus trap, Escape and focus restoration.
    const dialog = document.querySelector('#project-preview, #zoom');
    if (!dialog?.showModal) return;
    const image = dialog.querySelector('img');
    document.querySelectorAll('.case .preview, .shot').forEach((trigger) => {
      trigger.addEventListener('click', (event) => {
        if (trigger.href && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
        event.preventDefault();
        const article = trigger.closest('article');
        const thumbnail = article.querySelector('img');
        dialog.querySelector('h2').textContent = article.querySelector('h3').textContent;
        if (trigger.matches('.preview')) {
          dialog.querySelector('p').textContent = article.dataset.copy;
          dialog.querySelector('.primary').href = trigger.getAttribute('href');
          const visit = dialog.querySelector('.inline');
          visit.hidden = !article.dataset.url;
          if (article.dataset.url) visit.href = article.dataset.url;
          else visit.removeAttribute('href');
        }
        clearImageState(image);
        image.setAttribute('aria-busy', 'true');
        image.alt = thumbnail.alt;
        image.src = trigger.dataset.image || thumbnail.src;
        trigger.focus({ preventScroll: true });
        dialog.showModal();
        dialog.scrollTop = 0;
      });
    });
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        dialog.close();
    });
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
