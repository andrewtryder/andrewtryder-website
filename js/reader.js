(() => {
  const sections = [...document.querySelectorAll('.prose h2')];
  const links = [...document.querySelectorAll('aside nav a')];
  const menu = document.querySelector('aside details');
  const offset = document.querySelector('header');
  let current = null,
    frame = 0;
  function update() {
    frame = 0;
    const threshold = offset.getBoundingClientRect().bottom + 50;
    let active = '';
    for (const section of sections) {
      if (section.getBoundingClientRect().top > threshold) break;
      active = '#' + section.id;
    }
    if (current === active) return;
    current = active;
    for (const link of links) {
      if (link.getAttribute('href') === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  for (const link of links)
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (menu.contains(link)) menu.open = false;
    });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  update();
})();
