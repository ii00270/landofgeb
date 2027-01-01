// Bixxville: today's date in the top strip, share buttons, project filter. No tracking, no libraries.
(() => {
  // shows: mark what is on today (Atlantic Standard Time, UTC-4) and filter the feed
  const feed = document.getElementById('feed');
  if (feed) {
    const ast = new Date(Date.now() - 4 * 3600 * 1000), code = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][ast.getUTCDay()];
    const cards = [...feed.querySelectorAll('.show')];
    cards.forEach(c => { if ((c.dataset.days || '').split(',').includes(code)) { c.dataset.today = '1'; const p = c.querySelector('.today'); if (p) p.hidden = false; } });
    document.querySelectorAll('.shchip').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('.shchip').forEach(x => x.classList.toggle('on', x === b));
      let n = 0; cards.forEach(c => { const show = b.dataset.f === 'all' || c.dataset.today === '1'; c.hidden = !show; if (show) n++; });
      const none = document.getElementById('sh-none'); if (none) none.hidden = n > 0;
    }));
  }

  // phone menu: the hamburger opens and closes the section tabs
  const bar = document.querySelector('.osbar'), burger = document.querySelector('.osburger');
  if (bar && burger) {
    const set = o => { bar.classList.toggle('open', o); burger.setAttribute('aria-expanded', o ? 'true' : 'false'); };
    burger.addEventListener('click', () => set(!bar.classList.contains('open')));
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') set(false); });
    document.addEventListener('click', ev => { if (!bar.contains(ev.target)) set(false); });
  }

  const d = document.getElementById('today');
  if (d) {
    const t = new Date();
    d.textContent = t.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  // light / dark: follows the system until the reader chooses; the choice is remembered (bx-theme)
  const root = document.documentElement;
  const sysDark = () => matchMedia('(prefers-color-scheme: dark)').matches;
  const current = () => root.getAttribute('data-theme') || (sysDark() ? 'dark' : 'light');
  const label = () => {
    document.querySelectorAll('.tlab').forEach(l => (l.textContent = current() === 'dark' ? 'Light' : 'Dark'));
    document.querySelectorAll('[data-theme-toggle]').forEach(b => b.setAttribute('aria-label', current() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'));
    const m = document.querySelectorAll('meta[name=theme-color]');
    m.forEach(x => x.removeAttribute('media')); m.forEach((x, i) => { if (i) x.remove(); });
    if (m[0]) m[0].setAttribute('content', '#FFFFFF');
  };
  document.querySelectorAll('[data-theme-toggle]').forEach(b => b.addEventListener('click', () => {
    const next = current() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('bx-theme', next); } catch (e) {}
    label();
  }));
  label();

  const copy = async (text, btn, done) => {
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (_) {} ta.remove();
    }
    const old = btn.textContent; btn.textContent = done; setTimeout(() => (btn.textContent = old), 1800);
  };

  document.querySelectorAll('[data-copy-link]').forEach(b =>
    b.addEventListener('click', () => copy(location.href.split('#')[0], b, 'Link copied')));
  document.querySelectorAll('[data-copy-caption]').forEach(b =>
    b.addEventListener('click', () => copy(document.getElementById('caption-text').textContent.trim(), b, 'Caption copied')));
  document.querySelectorAll('[data-native-share]').forEach(b => {
    if (!navigator.share) { b.hidden = true; return; }
    b.addEventListener('click', () => navigator.share({ title: document.title, url: location.href.split('#')[0] }).catch(() => {}));
  });

  // project filter by kind
  const chips = document.querySelectorAll('[data-kind]');
  const rows = document.querySelectorAll('[data-row-kind]');
  const none = document.getElementById('none');
  const apply = k => {
    let n = 0;
    chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.kind === k)));
    rows.forEach(r => { const show = k === 'all' || r.dataset.rowKind === k; r.hidden = !show; if (show) n++; });
    if (none) none.hidden = n > 0;
    if (history.replaceState) history.replaceState(null, '', k === 'all' ? location.pathname : '#' + k);
  };
  chips.forEach(c => c.addEventListener('click', () => apply(c.dataset.kind)));
  if (chips.length) apply((location.hash || '#all').slice(1) || 'all');
})();
