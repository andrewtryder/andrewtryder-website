(() => {
  document.querySelectorAll('.code-block').forEach((block) => {
    const button = block.querySelector('.copy-code');
    const code = block.querySelector('code');
    const status = block.querySelector('.code-feedback');
    let timer;
    button.hidden = false;
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(code.textContent);
        status.textContent = 'Copied';
      } catch {
        code.closest('pre').focus({ preventScroll: true });
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Selected. Use your device’s Copy command.';
      }
      timer = setTimeout(() => {
        status.textContent = '';
      }, 3500);
    });
  });

  // Only put scrollable content in the keyboard tab order.
  const scrollAreas = document.querySelectorAll('.prose pre, .table-wrap');
  if (scrollAreas.length && 'ResizeObserver' in window) {
    const resize = new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const wide = target.scrollWidth > target.clientWidth + 1;
        target.tabIndex = wide ? 0 : -1;
        target.classList.toggle('wide', wide);
      }
    });
    scrollAreas.forEach((area) => resize.observe(area));
  }

  const sections = [...document.querySelectorAll('.prose h2')];
  const links = [...document.querySelectorAll('aside nav a')];
  if (!links.length) return;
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
      document.getElementById(link.hash.slice(1))?.focus({ preventScroll: true });
    });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  update();
})();
