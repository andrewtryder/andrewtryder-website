(() => {
  const form = document.getElementById('archive-search');
  const rows = [...document.querySelectorAll('.listing')];
  const count = document.getElementById('archive-count');
  const fields = ['q', 'topic', 'year'];
  function filter() {
    const { q, topic, year } = form.elements;
    const terms = q.value.trim().toLowerCase().split(/\s+/);
    let visible = 0;
    for (const row of rows) {
      const text = row.textContent.toLowerCase();
      row.hidden = Boolean(
        (year.value && row.dataset.year !== year.value) ||
        (topic.value && row.dataset.topic !== topic.value) ||
        !terms.every((t) => text.includes(t)),
      );
      if (!row.hidden) visible++;
    }
    count.textContent = visible === 0 ? 'No matching posts' : visible === 1 ? '1 post' : visible + ' posts';
  }
  function load() {
    const params = new URLSearchParams(location.search);
    for (const name of fields) form.elements[name].value = params.get(name) || '';
    filter();
  }
  function update() {
    const url = new URL(location.href);
    for (const name of fields) {
      const value = form.elements[name].value.trim();
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    history.replaceState(history.state, '', url);
    filter();
  }
  form.hidden = false;
  form.addEventListener('input', update);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    update();
  });
  form.addEventListener('reset', () => setTimeout(update, 0));
  window.addEventListener('popstate', load);
  load();
})();
