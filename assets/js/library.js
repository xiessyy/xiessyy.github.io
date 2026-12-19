(() => {
  const root = document.querySelector('[data-library]');
  if (!root) return;
  const categoryButtons = [...root.querySelectorAll('[data-topic-card]')];
  const rows = [...root.querySelectorAll('[data-post-row]')];
  const search = root.querySelector('[data-library-search]');
  const count = root.querySelector('[data-result-count]');
  const empty = root.querySelector('[data-library-empty]');
  let activeTopic = 'all';
  let activeSubtopic = 'all';
  let query = '';
  const normalize = value => (value || '').toLocaleLowerCase().trim();
  function update() {
    let visible = 0;
    rows.forEach(row => {
      const topicMatch = activeTopic === 'all' || row.dataset.topic === activeTopic;
      const subtopicMatch = activeSubtopic === 'all' || row.dataset.subtopic === activeSubtopic;
      const searchMatch = !query || normalize(row.dataset.search).includes(query);
      const show = topicMatch && subtopicMatch && searchMatch;
      row.hidden = !show;
      if (show) visible++;
    });
    categoryButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.topicCard === activeTopic)));
    root.querySelectorAll('[data-subtopic-group]').forEach(group => {
      group.hidden = group.dataset.subtopicGroup !== activeTopic;
    });
    if (count) count.textContent = query || activeTopic !== 'all' || activeSubtopic !== 'all'
      ? visible + ' 篇匹配文章'
      : '全部文章 · ' + visible + ' 篇';
    if (empty) empty.hidden = visible !== 0;
  }
  categoryButtons.forEach(button => button.addEventListener('click', () => {
    activeTopic = button.dataset.topicCard;
    activeSubtopic = 'all';
    root.querySelectorAll('[data-subtopic-filter]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.subtopicFilter === 'all')));
    update();
  }));
  root.querySelectorAll('[data-subtopic-group]').forEach(group => {
    group.querySelectorAll('[data-subtopic-filter]').forEach(button => button.addEventListener('click', () => {
      activeSubtopic = button.dataset.subtopicFilter;
      group.querySelectorAll('[data-subtopic-filter]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      update();
    }));
  });
  root.querySelectorAll('[data-reset-library]').forEach(button => button.addEventListener('click', () => {
    activeTopic = 'all'; activeSubtopic = 'all'; query = '';
    if (search) search.value = '';
    root.querySelectorAll('[data-subtopic-filter]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.subtopicFilter === 'all')));
    update();
  }));
  search?.addEventListener('input', () => { query = normalize(search.value); update(); });
  update();
})();