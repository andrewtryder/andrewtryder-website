(() => {
  const viewer = document.getElementById('viewer');
  if (!viewer.showModal) return;
  const frames = [...document.querySelectorAll('.print-frame')];
  const stage = viewer.querySelector('.stage');
  const image = stage.querySelector('img');
  let active = 0,
    touch = null;
  function indexForHash() {
    return frames.findIndex((f) => '#' + f.id === location.hash);
  }
  function show(index) {
    active = (index + frames.length) % frames.length;
    const item = frames[active];
    const src = item.querySelector('img');
    image.setAttribute('aria-busy', 'true');
    image.dataset.fallback = src.currentSrc || src.src;
    image.src = item.querySelector('a').href;
    image.alt = src.alt;
    viewer.querySelector('#position').textContent = active + 1 + ' of ' + frames.length;
    viewer.querySelector('#image-name').textContent = item.querySelector('.name').textContent;
    viewer.querySelector('#image-place').textContent = item.querySelector('.place').textContent;
    if (!viewer.open) viewer.showModal();
  }
  function step(amount) {
    if (!viewer.open) return;
    show(active + amount);
    history.replaceState(history.state, '', '#' + frames[active].id);
  }
  function sync() {
    const i = indexForHash();
    if (i >= 0) show(i);
    else if (viewer.open) viewer.close();
  }
  function dismiss() {
    if (!viewer.open) return;
    if (history.state?.fromGallery) {
      history.back();
    } else {
      history.replaceState(history.state, '', location.pathname + location.search);
      viewer.close();
      frames[active].querySelector('a').focus({ preventScroll: true });
      frames[active].scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }
  frames.forEach((frame, i) => {
    frame.querySelector('a').addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      frame.querySelector('a').focus({ preventScroll: true });
      history.pushState({ fromGallery: true }, '', '#' + frame.id);
      show(i);
    });
  });
  viewer.querySelector('#next').onclick = () => step(1);
  viewer.querySelector('#previous').onclick = () => step(-1);
  viewer.querySelector('.dismiss').onclick = dismiss;
  viewer.addEventListener('cancel', (e) => {
    e.preventDefault();
    dismiss();
  });
  viewer.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      step(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  stage.addEventListener('click', dismiss);
  stage.addEventListener(
    'touchstart',
    (e) => {
      touch = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  stage.addEventListener('touchcancel', () => {
    touch = null;
  });
  stage.addEventListener(
    'touchend',
    (e) => {
      if (!touch || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - touch.clientX;
      const dy = e.changedTouches[0].clientY - touch.clientY;
      touch = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (e.cancelable) e.preventDefault();
        step(dx < 0 ? 1 : -1);
      }
    },
    { passive: false },
  );
  window.addEventListener('popstate', sync);
  window.addEventListener('hashchange', sync);
  sync();
})();
