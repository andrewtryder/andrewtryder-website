(() => {
  const one = (s) => document.querySelector(s),
    many = (s) => Array.from(document.querySelectorAll(s));
  const search = one('#query'),
    clear = one('#clear'),
    chooser = one('#choose');
  const library = one('#library'),
    results = one('#results'),
    heading = one('#match-title'),
    next = one('#next');
  const filters = many('[data-topic]'),
    groups = many('.sheet'),
    defaultTopic = filters[0].dataset.topic;
  const keys = filters.map((a) => a.dataset.topic);
  const normalize = (s) =>
    s
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[’']/g, '')
      .replace(/[^a-z0-9+]+/g, ' ')
      .trim();
  const entries = many('.project').map((el) => {
    const group = groups.find((g) => g.dataset.id === el.dataset.group);
    const words = [
      el.id,
      el.querySelector('h3').textContent,
      el.querySelector('p').textContent,
      el.dataset.tags,
      group.querySelector('h2').textContent,
    ];
    if (el.dataset.group === 'home-automation') words.push('Home Assistant HACS smart home');
    if (el.querySelector('a[href*="github.com"]')) words.push('open source GitHub');
    return { el, index: normalize(words.join(' ')) };
  });
  let topic = defaultTopic;
  function hrefFor(id, query = '') {
    const url = new URL(location.href);
    url.hash = '';
    url.searchParams.delete('topic');
    url.searchParams.delete('q');
    if (id !== defaultTopic) url.searchParams.set('topic', id);
    if (query) url.searchParams.set('q', query);
    return url.href;
  }
  function display() {
    const query = search.value.trim(),
      filtering = Boolean(query),
      compact = filtering || topic === 'all';
    const words = normalize(query).split(' ').filter(Boolean);
    const counts = {};
    let total = 0;
    entries.forEach(({ el, index }) => {
      const group = el.dataset.group;
      const visible = filtering
        ? words.length > 0 && words.every((word) => index.includes(word))
        : compact || topic === group;
      el.hidden = !visible;
      if (visible) {
        counts[group] = (counts[group] || 0) + 1;
        total++;
      }
    });
    groups.forEach((s) => (s.hidden = !counts[s.dataset.id]));
    filters.forEach((a) => {
      if (a.dataset.topic === (filtering ? 'all' : topic)) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
      a.href = hrefFor(a.dataset.topic);
    });
    clear.hidden = !search.value;
    chooser.value = filtering ? 'search' : topic;
    results.classList.toggle('compact', compact);
    const count = total + ' project' + (total === 1 ? '' : 's');
    heading.hidden = !compact;
    heading.textContent = filtering ? (total ? count + ' found' : 'No projects found') : 'All projects';
    one('#announce').textContent = filtering ? heading.textContent : chooser.selectedOptions[0].textContent;
    one('#empty').hidden = Boolean(total);
    next.hidden = compact;
    const nextKey = keys[(keys.indexOf(topic) + 1) % keys.length];
    next.href = hrefFor(nextKey);
    next.textContent =
      nextKey === 'all'
        ? 'Browse all projects'
        : 'Next · ' + filters[keys.indexOf(nextKey)].firstChild.textContent;
  }
  function align() {
    const header = one('header').getBoundingClientRect().height;
    if (library.getBoundingClientRect().top < header - 1)
      window.scrollTo({
        top: window.scrollY + library.getBoundingClientRect().top - header,
        behavior: 'instant',
      });
  }
  function navigate(id) {
    search.value = '';
    topic = keys.includes(id) ? id : defaultTopic;
    history.pushState(null, '', hrefFor(topic));
    display();
    align();
  }
  function readUrl() {
    const url = new URL(location.href);
    const legacy = {
      'home-assistant': 'home-automation',
      'research-information': 'research',
      'community-civic': 'local',
      'publishing-creative': 'creative',
      'native-macos': 'everyday',
      'systems-infrastructure': 'systems',
      'automation-productivity': 'everyday',
      'developer-libraries': 'systems',
    };
    const anchor = url.hash.slice(1);
    const key =
      url.searchParams.get('topic') || legacy[anchor] || document.getElementById(anchor)?.dataset.group;
    topic = keys.includes(key) ? key : defaultTopic;
    search.value = (url.searchParams.get('q') || '').slice(0, 100);
    display();
    if (Object.hasOwn(legacy, anchor)) one('#library').scrollIntoView({ behavior: 'instant' });
  }
  function changeQuery() {
    history.replaceState(null, '', hrefFor(topic, search.value.trim()));
    display();
    align();
  }
  function clearQuery() {
    search.value = '';
    changeQuery();
    search.focus({ preventScroll: true });
  }
  filters.concat(next).forEach((a) =>
    a.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      navigate(a.dataset.topic || new URL(a.href).searchParams.get('topic') || defaultTopic);
      if (a === next) {
        results.tabIndex = -1;
        results.focus({ preventScroll: true });
      }
    }),
  );
  chooser.addEventListener('change', () => navigate(chooser.value));
  search.addEventListener('input', changeQuery);
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && search.value) {
      e.preventDefault();
      clearQuery();
    }
  });
  clear.addEventListener('click', clearQuery);
  one('#reset').addEventListener('click', () => {
    navigate('all');
    search.focus({ preventScroll: true });
  });
  window.addEventListener('popstate', readUrl);
  window.addEventListener('hashchange', readUrl);
  const zoom = one('#zoom');
  zoom.querySelector('.close').onclick = () => zoom.close();
  zoom.addEventListener('click', (e) => {
    if (e.target !== zoom) return;
    const box = zoom.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
      zoom.close();
  });
  many('.shot').forEach((b) =>
    b.addEventListener('click', () => {
      zoom.querySelector('img').src = b.dataset.image;
      zoom.querySelector('img').alt = b.querySelector('img').alt;
      one('#caption').textContent = b.closest('article').querySelector('h3').textContent;
      zoom.showModal();
    }),
  );
  readUrl();
})();
