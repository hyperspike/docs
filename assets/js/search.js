// Searches the docs in the browser. The index is downloaded on first use.
(() => {
  const box = document.getElementById('search');
  const input = document.getElementById('search-input');
  const panel = document.getElementById('search-panel');
  const status = document.getElementById('search-status');
  const list = document.getElementById('search-results');
  const { index: indexURL, project } = box.dataset;
  const maxResults = 20;
  const maxPerPage = 3;
  let index;

  function load() {
    index ??= fetch(indexURL)
      .then((response) => {
        if (!response.ok) throw new Error(response.status);
        return response.json();
      })
      .then((entries) => entries.map((e) => ({
        ...e, title: e.t.toLowerCase(), heading: e.h.toLowerCase(), text: e.x.toLowerCase(),
      })));
    // Try again next time if the download failed.
    index.catch(() => { index = undefined; });
    return index;
  }

  // 2 if the term starts a word, 1 if it's inside one, 0 if it's missing.
  function match(text, term) {
    let at = text.indexOf(term);
    if (at < 0) return 0;
    for (; at >= 0; at = text.indexOf(term, at + 1)) {
      if (at === 0 || !/[a-z0-9]/.test(text[at - 1])) return 2;
    }
    return 1;
  }

  // Every term has to appear somewhere in the section, its page title or its project.
  function score(entry, terms) {
    let total = 0;
    for (const term of terms) {
      const points = match(entry.heading, term) * 10 + match(entry.title, term) * (entry.h ? 4 : 16)
        + match(entry.text, term) * 2 + match(entry.p, term);
      if (!points) return 0;
      total += points;
    }
    const phrase = terms.join(' ');
    if ((entry.heading || entry.title) === phrase) total += 10;
    if (terms.length > 1 && entry.text.includes(phrase)) total += 10;
    if (entry.p === project) total += 5;
    return total;
  }

  function find(entries, terms) {
    const perPage = {};
    return entries
      .map((entry) => ({ entry, points: score(entry, terms) }))
      .filter(({ points }) => points)
      .sort((a, b) => b.points - a.points)
      .filter(({ entry }) => {
        const page = entry.u.split('#')[0];
        perPage[page] = (perPage[page] || 0) + 1;
        return perPage[page] <= maxPerPage;
      })
      .slice(0, maxResults)
      .map(({ entry }) => entry);
  }

  // Adds text to an element, with the search terms marked.
  function addMarked(element, text, terms) {
    const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    for (const part of text.split(new RegExp(`(${escaped.join('|')})`, 'i'))) {
      if (terms.includes(part.toLowerCase())) {
        const mark = document.createElement('mark');
        mark.textContent = part;
        element.append(mark);
      } else element.append(part);
    }
  }

  function excerpt(entry, terms) {
    const hits = terms.map((t) => entry.text.indexOf(t)).filter((at) => at >= 0);
    let start = Math.max(0, Math.min(...hits, entry.x.length) - 50);
    if (!hits.length) start = 0;
    if (start) start = entry.x.indexOf(' ', start) + 1;
    let end = start + 150;
    if (end < entry.x.length) end = Math.max(entry.x.lastIndexOf(' ', end), start + 100);
    return (start ? '… ' : '') + entry.x.slice(start, end) + (end < entry.x.length ? ' …' : '');
  }

  function result(entry, terms) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    const title = document.createElement('strong');
    const where = document.createElement('small');
    const text = document.createElement('small');
    link.href = entry.u;
    addMarked(title, entry.h || entry.t, terms);
    where.textContent = entry.h && entry.t !== entry.p ? `${entry.p} › ${entry.t}` : entry.p;
    addMarked(text, excerpt(entry, terms), terms);
    link.append(title, where, text);
    item.append(link);
    return item;
  }

  async function search() {
    const query = input.value;
    const terms = [...new Set(query.toLowerCase().split(/\s+/).filter(Boolean))];
    if (!terms.length) { panel.hidden = true; return; }
    let entries;
    try {
      entries = await load();
    } catch {
      list.replaceChildren();
      status.textContent = "Search couldn't load. Check your connection and try again.";
      panel.hidden = false;
      return;
    }
    if (query !== input.value) return; // Typed more while loading.
    const found = find(entries, terms);
    list.replaceChildren(...found.map((entry) => result(entry, terms)));
    status.textContent = found.length ? `${found.length === maxResults ? 'Top ' : ''}${found.length} result${found.length === 1 ? '' : 's'}` : `Nothing found for "${query.trim()}"`;
    panel.hidden = false;
    panel.scrollTop = 0;
  }

  input.addEventListener('focus', () => { load().catch(() => {}); if (input.value) search(); });
  input.addEventListener('input', search);
  list.addEventListener('click', (event) => { if (event.target.closest('a')) panel.hidden = true; });
  document.addEventListener('click', (event) => { if (!box.contains(event.target)) panel.hidden = true; });
  box.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !box.contains(event.relatedTarget)) panel.hidden = true;
  });
  box.addEventListener('keydown', (event) => {
    const links = [...list.querySelectorAll('a')];
    const at = links.indexOf(document.activeElement);
    if (event.key === 'Escape') { input.focus(); panel.hidden = true; }
    else if (event.key === 'Enter' && at < 0 && !panel.hidden && links.length) links[0].click();
    else if (event.key === 'ArrowDown' && links.length && !panel.hidden) links[Math.min(at + 1, links.length - 1)].focus();
    else if (event.key === 'ArrowUp' && at >= 0) (links[at - 1] || input).focus();
    else return;
    event.preventDefault();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest?.('input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    input.focus();
  });
  box.hidden = false;
})();
