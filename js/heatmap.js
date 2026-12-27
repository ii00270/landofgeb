// Project heat map. The PLAN below is an invented example (opening a small shop, 12 weeks).
// Every colour is computed from it by three plain rules, shown on the page, so each square can be explained.
(() => {
  const root = document.getElementById('hm'); if (!root) return;
  const W = 12;
  const STEPS = [
    ['Assess', 'Readiness Decomposition', 'Find where the operation breaks, and the order to fix it.'],
    ['Map', 'Project Mapping', 'Lay out the tasks, the owners and the dates.'],
    ['Supply', 'Market and Supply Readiness', 'Check what you can sell, buy and ship.'],
    ['Continuity', 'Continuity and Communications Plans', 'Decide what happens when something goes wrong, and who tells whom.'],
    ['Talent', 'Talent Management', 'Put the right people on the right jobs.'],
    ['Brand', 'Brand and Voice', 'Decide how you look and sound to the people you serve.'],
    ['Teach', 'Teaching and Training', 'Teach the team to run it without us.'],
  ];
  // id, step index, task, first week, last week, hours in total, dollars in total, waits for
  const TASKS = [
    ['a1', 0, 'Walk through how the shop would run', 1, 2, 14, 0, []],
    ['a2', 0, 'Rank what to fix first', 2, 3, 8, 0, ['a1']],
    ['m1', 1, 'Write the task list and name the owners', 3, 4, 18, 0, ['a2']],
    ['m2', 1, 'Set the dates and checkpoints', 4, 5, 10, 0, ['m1']],
    ['s1', 2, 'Choose products and suppliers', 4, 6, 24, 0, ['a2']],
    ['s2', 2, 'Order stock and samples', 6, 7, 12, 1800, ['s1']],
    ['s3', 2, 'Set up storage and shipping', 7, 9, 20, 600, ['s2']],
    ['c1', 3, 'Write what happens when something fails', 7, 9, 16, 0, ['m2']],
    ['c2', 3, 'Decide who tells customers what', 9, 10, 8, 0, ['c1']],
    ['t1', 4, 'Decide who does which job', 5, 6, 10, 0, ['m1']],
    ['t2', 4, 'Hire or assign two helpers', 6, 9, 30, 2400, ['t1']],
    ['b1', 5, 'Choose the name, the look and the voice', 8, 10, 24, 900, ['m2']],
    ['b2', 5, 'Photograph products, write the listings', 10, 12, 30, 700, ['b1', 's2']],
    ['e1', 6, 'Write the how-to for each job', 10, 11, 16, 0, ['c1', 't2']],
    ['e2', 6, 'Train the team and do a dry run', 11, 12, 20, 300, ['e1']],
  ].map(([id, step, name, a, b, hours, cost, needs]) => ({ id, step, name, a, b, hours, cost, needs, n: b - a + 1 }));
  const byId = Object.fromEntries(TASKS.map(t => [t.id, t]));

  // ── the three rules ──
  // Effort: planned hours that week (task hours spread evenly over its weeks).
  // Spend:  planned dollars that week (task cost spread the same way).
  // Risk:   1 point for each task running, +2 for a tight handoff (a task that starts the same week or the week after the one it waits for ends),
  //         +1 for each other step running that week beyond two (many things at once).
  const run = (r, w) => TASKS.filter(t => t.step === r && t.a <= w && w <= t.b);
  const tight = (t, w) => t.a === w ? t.needs.filter(n => byId[n].b >= t.a - 1) : [];
  const DATA = { effort: [], risk: [], spend: [] }, WHY = {};
  const stepsOn = w => new Set(TASKS.filter(t => t.a <= w && w <= t.b).map(t => t.step)).size;
  STEPS.forEach((_, r) => { DATA.effort[r] = []; DATA.risk[r] = []; DATA.spend[r] = [];
    for (let w = 1; w <= W; w++) {
      const ts = run(r, w);
      const hrs = ts.reduce((s, t) => s + t.hours / t.n, 0), usd = ts.reduce((s, t) => s + t.cost / t.n, 0);
      const hand = ts.flatMap(t => tight(t, w).map(n => [t, byId[n]]));
      const crowd = ts.length ? Math.max(0, stepsOn(w) - 1 - 2) : 0;   // other steps beyond two
      const risk = ts.length ? ts.length + 2 * hand.length + crowd : 0;
      DATA.effort[r][w - 1] = hrs; DATA.spend[r][w - 1] = usd; DATA.risk[r][w - 1] = risk;
      WHY[r + ',' + w] = { ts, hand, crowd, on: stepsOn(w) };
    } });
  const MAX = {}; Object.keys(DATA).forEach(m => { MAX[m] = Math.max(...DATA[m].flat()); });
  const MEASURE = { effort: ['Effort', 'hours'], risk: ['Risk', 'risk points'], spend: ['Spend', 'dollars'] };
  const fmt = (m, v) => m === 'effort' ? Math.round(v * 10) / 10 + ' h' : m === 'spend' ? '$' + Math.round(v).toLocaleString('en-US') : String(Math.round(v));
  const pct = (m, v) => v / MAX[m] * 100;

  // brand heat scale (Aye spark): silver, yellow, orange, pink
  const STOPS = [[0, [230, 231, 232]], [.3, [255, 234, 0]], [.62, [255, 122, 26]], [1, [255, 45, 149]]];
  const colour = (m, v) => { if (v <= 0) return '#F1F2F2'; const t = Math.max(.12, pct(m, v) / 100); let a = STOPS[0], b = STOPS[3];
    for (let i = 0; i < 3; i++) if (t >= STOPS[i][0] && t <= STOPS[i + 1][0]) { a = STOPS[i]; b = STOPS[i + 1]; break; }
    const k = (t - a[0]) / (b[0] - a[0] || 1); return 'rgb(' + a[1].map((c, i) => Math.round(c + (b[1][i] - c) * k)).join(',') + ')'; };
  const level = (m, v) => v <= 0 ? 'idle' : pct(m, v) < 28 ? 'light' : pct(m, v) < 55 ? 'steady' : pct(m, v) < 80 ? 'busy' : 'peak';
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let measure = 'effort', sel = [2, 6], playing = null, week = 0;
  root.innerHTML = `
    <div class="hm-top">
      <div class="hm-seg" role="group" aria-label="Measure">${Object.entries(MEASURE).map(([k, v]) => `<button type="button" data-m="${k}" aria-pressed="${k === measure}">${v[0]}</button>`).join('')}</div>
      <div class="hm-play"><button type="button" class="hm-step" id="hm-prev" aria-label="Previous week">&#8249;</button><button type="button" id="hm-play" aria-label="Play through the weeks">&#9654; Play</button><button type="button" class="hm-step" id="hm-next" aria-label="Next week">&#8250;</button><input id="hm-week" type="range" min="1" max="${W}" value="1" aria-label="Week"><span id="hm-wk">Week 1</span></div>
      <div class="hm-leg"><span>Idle</span><i></i><span>Peak</span></div>
    </div>
    <div class="hm-body"><div class="hm-wrap"><div class="hm-grid" id="hm-grid" role="grid" aria-label="Project heat map, example plan">
      <div class="hm-corner"></div>
      ${Array.from({ length: W }, (_, i) => `<div class="hm-bar" data-w="${i}"><i></i></div>`).join('')}
      <div class="hm-corner"></div>
      ${STEPS.map((s, r) => `<div class="hm-lab" data-r="${r}"><b>${s[0]}</b><span>${s[1]}</span></div>
        ${Array.from({ length: W }, (_, c) => `<button type="button" class="hm-c" data-r="${r}" data-c="${c}" tabindex="${r === 2 && c === 5 ? 0 : -1}" style="--d:${(r + c) * 28}ms"></button>`).join('')}
        <div class="hm-tot" data-r="${r}"></div>`).join('')}
      <div class="hm-corner"></div>${Array.from({ length: W }, (_, i) => `<div class="hm-wl" data-w="${i}">${i + 1}</div>`).join('')}<div class="hm-corner"></div>
    </div></div>
    <div class="hm-info">
      <div class="hm-card" id="hm-card" aria-live="polite"></div>
      <div class="hm-side">
        <p class="hm-story" id="hm-story"></p>
        <a class="btn rust" id="hm-cta" href="#">Get your map <svg class="arrow" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 10 10 2M4 2h6v6"/></svg></a>
      </div>
    </div></div>
    <details class="hm-how"><summary>How this map is made</summary>
      <div class="hm-rules"><p><b>The plan comes first.</b> Below is the example plan: each task has weeks, hours, cost and what it waits for. The colours are worked out from it, not drawn by hand.</p>
      <ul><li><b>Effort</b> is the planned hours in that week. A task's hours are spread evenly over its weeks.</li>
      <li><b>Spend</b> is the planned dollars in that week, spread the same way.</li>
      <li><b>Risk</b> is 1 point for each task running, plus 2 for a tight handoff (a task that starts before, in the same week as, or the week after the one it waits for ends), plus 1 for each other step running at the same time beyond two.</li></ul>
      <p class="fine">Each measure is coloured against its own highest square, so the hottest square in each view is pink.</p></div>
      <div class="hm-plan"><table><thead><tr><th>Step</th><th>Task</th><th>Weeks</th><th>Hours</th><th>Cost</th><th>Waits for</th></tr></thead><tbody>
      ${TASKS.map(t => `<tr data-t="${t.id}" tabindex="0"><td>${STEPS[t.step][0]}</td><td>${esc(t.name)}</td><td>${t.a}&ndash;${t.b}</td><td>${t.hours}</td><td>${t.cost ? '$' + t.cost.toLocaleString('en-US') : '&ndash;'}</td><td>${t.needs.map(n => esc(byId[n].name.split(' ').slice(0, 3).join(' '))).join(', ') || '&ndash;'}</td></tr>`).join('')}
      </tbody></table></div>
    </details>
    <p class="hm-fine">Example only. The plan is invented (opening a small shop). It is not our data and not a client's. Your map is written by a person, for your project.</p>`;
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const cells = {}; $$('.hm-c').forEach(b => { cells[b.dataset.r + ',' + b.dataset.c] = b; });
  $('#hm-cta').href = root.dataset.src;

  const paint = () => {
    const D = DATA[measure];
    $$('.hm-c').forEach(b => { const r = +b.dataset.r, c = +b.dataset.c, v = D[r][c];
      b.style.setProperty('--dot', colour(measure, v)); b.classList.toggle('z', v <= 0);
      b.setAttribute('aria-label', `Week ${c + 1}, ${STEPS[r][1]}, ${MEASURE[measure][0].toLowerCase()}: ${level(measure, v)}, ${fmt(measure, v)}`); });
    const tot = Array.from({ length: W }, (_, c) => D.reduce((s, row) => s + row[c], 0)), mx = Math.max(...tot);
    $$('.hm-bar').forEach((el, c) => { const i = el.firstChild; i.style.height = (tot[c] / mx * 100) + '%'; i.style.background = colour(measure, tot[c] / mx * MAX[measure]); el.title = 'Week ' + (c + 1) + ' in all: ' + fmt(measure, tot[c]); });
    $$('.hm-tot').forEach((el, r) => { const s = D[r].reduce((a, b) => a + b, 0); el.textContent = measure === 'spend' && s >= 1000 ? '$' + (s / 1000).toFixed(1) + 'k' : fmt(measure, s).replace(' h', 'h'); el.title = STEPS[r][1] + ' in all: ' + fmt(measure, s); });
    const hot = tot.indexOf(mx), top = D.map((row, r) => [row.reduce((a, b) => a + b, 0), r]).sort((a, b) => b[0] - a[0])[0][1];
    const crowd = Array.from({ length: W }, (_, i) => stepsOn(i + 1)); const cm = Math.max(...crowd), cw = crowd.indexOf(cm) + 1;
    $('#hm-story').innerHTML = `Hottest week for ${MEASURE[measure][0].toLowerCase()}: <b>week ${hot + 1}</b>. Heaviest step: <b>${STEPS[top][1]}</b>. Most steps running at once: <b>${cm}</b>, in week ${cw}.`;
    card();
  };
  const card = () => {
    const [r, c] = sel, v = DATA[measure][r][c], lv = level(measure, v), w = WHY[r + ',' + (c + 1)];
    $$('.hm-c').forEach(b => b.classList.toggle('sel', +b.dataset.r === r && +b.dataset.c === c));
    let why;
    if (!w.ts.length) why = `Nothing is planned for ${esc(STEPS[r][0])} this week.`;
    else if (measure === 'effort') why = w.ts.map(t => `${esc(t.name)}: ${Math.round(t.hours / t.n * 10) / 10} h this week (${t.hours} h over weeks ${t.a}&ndash;${t.b})`).join('<br>');
    else if (measure === 'spend') why = w.ts.filter(t => t.cost).map(t => `${esc(t.name)}: $${Math.round(t.cost / t.n).toLocaleString('en-US')} this week ($${t.cost.toLocaleString('en-US')} over weeks ${t.a}&ndash;${t.b})`).join('<br>') || 'No money goes out for this step this week.';
    else why = `${w.ts.length} task${w.ts.length > 1 ? 's' : ''} running (${w.ts.length} point${w.ts.length > 1 ? 's' : ''})` + (w.hand.length ? `<br>${w.hand.length} tight handoff${w.hand.length > 1 ? 's' : ''} (+${2 * w.hand.length}): ${w.hand.map(([t, p]) => esc(t.name) + ' starts as ' + esc(p.name) + ' ends').join('; ')}` : '') + (w.crowd ? `<br>${w.on} steps running at once (+${w.crowd})` : '');
    $('#hm-card').innerHTML = `<div class="k">Week ${c + 1} &middot; ${esc(STEPS[r][1])}</div>
      <div class="v"><b>${fmt(measure, v)}</b><span style="background:${colour(measure, v)}">${lv}</span></div>
      <p class="y">${why}</p><p class="s">${esc(STEPS[r][2])}</p>`;
  };
  const column = c => { week = c; $$('.hm-c').forEach(b => b.classList.toggle('col', +b.dataset.c === c)); $$('.hm-bar,.hm-wl').forEach(el => el.classList.toggle('col', +el.dataset.w === c));
    $('#hm-week').value = c + 1; $('#hm-wk').textContent = 'Week ' + (c + 1);
    $('#hm-prev').disabled = c <= 0; $('#hm-next').disabled = c >= W - 1; };
  const pick = (r, c) => { sel = [r, c]; column(c); card(); };
  const stop = () => { clearInterval(playing); playing = null; $('#hm-play').innerHTML = '&#9654; Play'; };
  const play = () => { if (playing) return stop(); let c = week >= W - 1 ? -1 : week;
    $('#hm-play').innerHTML = '&#10074;&#10074; Pause';
    playing = setInterval(() => { c++; if (c >= W) return stop(); pick(sel[0], c); }, 800); };

  root.addEventListener('click', e => {
    const m = e.target.closest('[data-m]'); if (m) { measure = m.dataset.m; $$('[data-m]').forEach(b => b.setAttribute('aria-pressed', b === m)); paint(); return; }
    const b = e.target.closest('.hm-c'); if (b) { stop(); pick(+b.dataset.r, +b.dataset.c); return; }
    const l = e.target.closest('.hm-lab'); if (l) { stop(); pick(+l.dataset.r, sel[1]); return; }
    const t = e.target.closest('[data-t]'); if (t) { const k = byId[t.dataset.t]; stop(); pick(k.step, k.a - 1); $('#hm-grid').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    if (e.target.closest('#hm-prev')) { stop(); if (week > 0) pick(sel[0], week - 1); return; }
    if (e.target.closest('#hm-next')) { stop(); if (week < W - 1) pick(sel[0], week + 1); return; }
    if (e.target.closest('#hm-play')) play();
  });
  root.addEventListener('mouseover', e => { const b = e.target.closest('.hm-c'); if (b && !playing && matchMedia('(hover:hover)').matches) pick(+b.dataset.r, +b.dataset.c); });
  $('#hm-week').addEventListener('input', e => { stop(); pick(sel[0], +e.target.value - 1); });
  root.addEventListener('keydown', e => {
    const b = e.target.closest('.hm-c'); if (!b) return;
    let r = +b.dataset.r, c = +b.dataset.c;
    if (e.key === 'ArrowRight') c = Math.min(W - 1, c + 1); else if (e.key === 'ArrowLeft') c = Math.max(0, c - 1);
    else if (e.key === 'ArrowDown') r = Math.min(STEPS.length - 1, r + 1); else if (e.key === 'ArrowUp') r = Math.max(0, r - 1); else return;
    e.preventDefault(); const n = cells[r + ',' + c]; $$('.hm-c').forEach(x => x.tabIndex = -1); n.tabIndex = 0; n.focus(); pick(r, c);
  });
  column(sel[1]); paint();
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    root.classList.add('pre');
    new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { root.classList.remove('pre'); io.disconnect(); setTimeout(() => { if (!playing && week === sel[1]) { pick(sel[0], 0); play(); } }, 1200); } }, { threshold: .35 }).observe(root);
  }
  window.__hm = { TASKS, DATA, MAX };   // for checking
})();
