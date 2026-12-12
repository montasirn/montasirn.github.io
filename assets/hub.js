(() => {
  'use strict';
  // Resolve against this script, so repository subpaths and nested pages work.
  const siteRoot = new URL('../', document.currentScript.src);
  const courses = window.STUDY_COURSES || [];
  const courseURL = course => new URL(course.href, siteRoot);
  const current = courses.find(course => courseURL(course).pathname === location.pathname);
  const make = (tag, cls, text) => {
    const element = document.createElement(tag);
    if (cls) element.className = cls;
    if (text !== undefined) element.textContent = text;
    return element;
  };

  // Compatibility adapter for the labs' original state and export API.
  // Each course has a separate key. Never replace a real host API.
  if (current && !window.notebookAppApi) {
    const key = `study-hub:v1:${siteRoot.pathname}:${current.id}`;
    let warned = false;
    const storageWarning = () => {
      if (warned) return;
      warned = true;
      const note = make('p', '', 'Progress cannot be saved in this browser. Keep this tab open, or allow site storage to save your progress.');
      note.setAttribute('role', 'status');
      note.style.cssText = 'padding:12px 24px;margin:0;background:#fff0cd;color:#593d00;font:14px/1.5 system-ui';
      document.querySelector('.study-nav').after(note);
    };
    window.notebookAppApi = {
      async getAppState() {
        try { return JSON.parse(localStorage.getItem(key) || 'null'); }
        catch (_) { storageWarning(); return null; }
      },
      async setAppState(state) {
        try { localStorage.setItem(key, JSON.stringify(state)); }
        catch (_) { storageWarning(); }
      },
      notifyAppReady() {},
      triggerFileDownload({content, contentType, filename}) {
        const url = URL.createObjectURL(new Blob([content], {type: contentType || 'text/plain;charset=utf-8'}));
        const link = make('a');
        link.href = url;
        link.download = filename || 'study-plan.txt';
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    };
  }

  const nav = document.getElementById('study-course-links');
  if (nav) courses.forEach(course => {
    const link = make('a', '', `${course.code} · ${course.title}`);
    link.href = courseURL(course).href;
    if (course === current) link.setAttribute('aria-current', 'page');
    nav.append(link);
  });

  const grid = document.getElementById('hub-cards');
  if (!grid) return;
  const search = document.getElementById('hub-search');
  const filter = document.getElementById('hub-category');
  [...new Set(courses.map(course => course.category))].sort().forEach(category => {
    const option = make('option', '', category);
    option.value = category;
    filter.append(option);
  });
  function render() {
    const query = search.value.trim().toLowerCase();
    const visible = courses.filter(course => (!filter.value || course.category === filter.value) &&
      [course.code, course.title, course.description, course.category, ...course.topics].join(' ').toLowerCase().includes(query));
    grid.replaceChildren();
    visible.forEach(course => {
      const card = make('a', 'hub-card');
      card.href = courseURL(course).href;
      const top = make('div', 'hub-card-top');
      const symbol = make('span', 'hub-card-symbol', course.code.split(' ')[0].slice(0, 2));
      symbol.setAttribute('aria-hidden', 'true');
      top.append(symbol, make('span', 'hub-card-code', course.code));
      const tags = make('ul', 'hub-tags');
      tags.setAttribute('aria-label', 'Topics');
      course.topics.forEach(topic => tags.append(make('li', '', topic)));
      const bottom = make('div', 'hub-card-bottom');
      const open = make('span', 'hub-open', 'Open study lab');
      const arrow = make('span', '', '↗');
      arrow.setAttribute('aria-hidden', 'true');
      open.append(arrow);
      bottom.append(make('small', '', course.modules ? `${course.modules} learning modules` : 'Interactive study lab'), open);
      card.append(top, make('h3', '', course.title), make('p', '', course.description), tags, bottom);
      grid.append(card);
    });
    document.getElementById('hub-count').textContent = `${visible.length} of ${courses.length} courses`;
    document.getElementById('hub-empty').hidden = visible.length > 0;
  }
  search.addEventListener('input', render);
  filter.addEventListener('change', render);
  document.getElementById('hub-controls').hidden = false;
  render();
})();
