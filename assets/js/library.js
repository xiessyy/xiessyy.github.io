(() => {
  const root = document.querySelector('[data-library]');
  if (!root) return;
  const cards = [...root.querySelectorAll('[data-topic-card]')];
  const groups = [...root.querySelectorAll('[data-topic-group]')];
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
    groups.forEach(group => {
      const topic = group.dataset.topicGroup;
      const groupRows = rows.filter(row => row.dataset.topic === topic);
      let groupVisible = 0;
      groupRows.forEach(row => {
        const subMatch = activeSubtopic === 'all' || row.dataset.subtopic === activeSubtopic;
        const haystack = normalize(row.dataset.search);
        const searchMatch = !query || haystack.includes(query);
        const show = (activeTopic === 'all' || activeTopic === topic) && subMatch && searchMatch;
        row.hidden = !show;
        if (show) { visible++; groupVisible++; }
      });
      group.hidden = groupVisible === 0;
    });
    cards.forEach(card => {
      const active = card.dataset.topicCard === activeTopic;
      card.setAttribute('aria-pressed', String(active));
    });
    root.querySelectorAll('[data-subtopic-group]').forEach(group => {
      group.hidden = group.dataset.subtopicGroup !== activeTopic;
    });
    if (count) count.textContent = query || activeTopic !== 'all' || activeSubtopic !== 'all' ? visible + ' 篇匹配内容' : '共 ' + rows.length + ' 篇记录';
    if (empty) empty.hidden = visible !== 0;
  }
  cards.forEach(card => card.addEventListener('click', () => {
    activeTopic = card.dataset.topicCard;
    activeSubtopic = 'all';
    root.querySelectorAll('[data-subtopic-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.subtopicFilter === 'all')));
    update();
    root.querySelector('[data-topic-results]')?.scrollIntoView({behavior:'smooth',block:'start'});
  }));
  root.querySelectorAll('[data-subtopic-filter]').forEach(button => button.addEventListener('click', () => {
    activeSubtopic = button.dataset.subtopicFilter;
    root.querySelectorAll('[data-subtopic-filter]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    update();
  }));
  root.querySelectorAll('[data-reset-library]').forEach(button => button.addEventListener('click', () => {
    activeTopic = 'all'; activeSubtopic = 'all'; query = '';
    if (search) search.value = '';
    root.querySelectorAll('[data-subtopic-filter]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.subtopicFilter === 'all')));
    update();
  }));
  search?.addEventListener('input', () => { query = normalize(search.value); update(); });
  update();
})();
