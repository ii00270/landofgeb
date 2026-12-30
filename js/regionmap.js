// Thin-line interactive maps: St. Croix by sub-district, Florida by county.
// Layers: Outline, Size, Lifestyle (census figures), Zones (federal Opportunity Zones, Treasury 2027 list), Weather (NOAA 1991-2020 normals).
// Boundaries: U.S. Census Bureau 2020 cartographic boundary files (public domain), simplified for the web. Nothing here is estimated by us.
(() => {
  const D = window.RMAP_DATA; if (!D) return;
  const CFG = { stx: { noun: 'sub-district', nouns: 'sub-districts', place: 'St. Croix', tour: 9, names: true, search: false, lbl: 'tract' },
                fl: { noun: 'county', nouns: 'counties', place: 'Florida', tour: 10, names: false, search: true, lbl: 'tract' },
                nyc: { noun: 'borough', nouns: 'boroughs', place: 'New York City', tour: 5, names: true, search: false, lbl: 'tract', who: 'U.S. Census Bureau boundaries',
                       src_line: 'Boundaries: U.S. Census Bureau 2020 cartographic boundary files (county level, which are the five boroughs), simplified. Areas are land areas from those files.', src_size: 'Land area from the U.S. Census Bureau 2020 boundary files.' },
                it: { noun: 'region', nouns: 'regions', place: 'Italy', tour: 10, names: false, search: false, lbl: 'tract', who: 'Natural Earth boundaries',
                      src_line: 'Boundaries: Natural Earth admin-1 (public domain), simplified. The thin lines inside a region are its provinces. Regions are the 20 of Italy.', src_size: 'Land area measured from the simplified Natural Earth outlines, so it is close, not official.' },
                pgh: { noun: 'neighborhood', nouns: 'neighborhoods', place: 'Pittsburgh', tour: 10, names: false, search: false, lbl: 'tract', who: 'City of Pittsburgh boundaries',
                       src_line: 'Boundaries: City of Pittsburgh neighborhood boundaries, from the Western Pennsylvania Regional Data Center (open data), simplified.', src_size: 'Area from the City of Pittsburgh neighborhood file.' } };
  const MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ord = n => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  const fmt = v => v >= 100 ? Math.round(v).toLocaleString('en-US') : v.toFixed(v < 10 ? 2 : 1);
  const lerp = (st, t) => { t = Math.max(0, Math.min(1, t)); let a = st[0], b = st[st.length - 1]; for (let i = 0; i < st.length - 1; i++) if (t >= st[i][0] && t <= st[i + 1][0]) { a = st[i]; b = st[i + 1]; break; }
    const k = (t - a[0]) / (b[0] - a[0] || 1); return 'rgb(' + a[1].map((c, i) => Math.round(c + (b[1][i] - c) * k)).join(',') + ')'; };
  const GREEN = [[0, [230, 231, 232]], [.5, [21, 121, 84]], [1, [1, 59, 56]]];
  const HEAT = [[0, [230, 231, 232]], [.3, [255, 234, 0]], [.62, [255, 122, 26]], [1, [255, 45, 149]]];
  const LAYERS = [['line', 'Outline'], ['size', 'Size'], ['life', 'Lifestyle'], ['zones', 'Zones'], ['wx', 'Weather']];
  const SRC = {
    line: 'Boundaries: U.S. Census Bureau 2020 cartographic boundary files, simplified. Areas are land areas from those files.',
    size: 'Land area from the U.S. Census Bureau 2020 boundary files.',
    zones: 'Zones: <a href="https://home.treasury.gov/policy-issues/tax-policy/data-transparency/qualified-opportunity-zones" target="_blank" rel="noopener">U.S. Treasury, 2027 Qualified Opportunity Zone designations</a> (list dated 30 Oct 2026), drawn on 2020 census tract outlines.',
    wx: 'Weather: <a href="https://www.ncei.noaa.gov/products/land-based-station/us-climate-normals" target="_blank" rel="noopener">NOAA NCEI U.S. Climate Normals, 1991 to 2020</a>, monthly averages at airport stations. Away from the station it will differ.' };

  document.querySelectorAll('.rmap[data-map]').forEach(root => {
    const key = root.dataset.map, M = D[key], C = CFG[key]; if (!M || !C) return;
    const U = M.units, total = U.reduce((s, u) => s + u.sqmi, 0), max = Math.max(...U.map(u => u.sqmi)), OZ = M.oz || { tracts: [] }, WX = M.wx || [], MET = M.metrics || [];
    const LY = LAYERS.filter(l => (l[0] !== 'life' || MET.length) && (l[0] !== 'zones' || OZ.tracts.length) && (l[0] !== 'wx' || WX.length));
    const rank = {}; [...U].sort((a, b) => b.sqmi - a.sqmi).forEach((u, i) => { rank[u.id] = i + 1; });
    const bySize = [...U].sort((a, b) => b.sqmi - a.sqmi);
    const byId = Object.fromEntries(U.map(u => [u.id, u]));
    const bbox = d => { const n = d.match(/-?\d+\.?\d*/g).map(Number); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); } return [(x0 + x1) / 2, (y0 + y1) / 2]; };
    const mrange = {}; MET.forEach(m => { const v = U.map(u => u[m.k]); mrange[m.k] = [Math.min(...v), Math.max(...v)]; });
    const mscale = (m, v) => { const [a, b] = mrange[m.k]; return (m.k === 'dens' || m.k === 'homes') ? (Math.log(v + 1) - Math.log(a + 1)) / (Math.log(b + 1) - Math.log(a + 1) || 1) : (v - a) / (b - a || 1); };
    const mfmt = (m, v) => m.k === 'chg' ? (v > 0 ? '+' : '') + v.toFixed(1) + '%' : m.k === 'age' ? v.toFixed(1) : fmt(v);
    const tmin = 55, tmax = 95; const tcol = t => lerp(HEAT, (t - tmin) / (tmax - tmin));
    let layer = 'line', met = 0, month = 0, sel = null, selT = null, selW = 0, names = C.names, tour = null, q = '';

    root.innerHTML = `
      <div class="rm-head"><b>Broken down into ${U.length} ${C.nouns}</b><span>${C.place} &middot; ${C.who || 'U.S. Census Bureau boundaries'}</span></div>
      <div class="rm-bar"><div class="rm-seg rm-layers" role="group" aria-label="Map layer">${LY.map(l => `<button type="button" data-l="${l[0]}" aria-pressed="${l[0] === layer}">${l[1]}</button>`).join('')}</div></div>
      <div class="rm-bar rm-sub"></div>
      <svg class="rm-svg" viewBox="0 0 ${M.w} ${M.h}" role="img" aria-label="Map of ${C.place} by ${C.noun}">
        ${U.map((u, i) => `<path class="rm-u" data-id="${u.id}" d="${u.d}" style="--i:${i}"><title>${esc(u.name)}</title></path>`).join('')}
        <g class="rm-oz">${OZ.tracts.map(t => `<path class="rm-z${t.rural ? ' r' : ''}" data-t="${t.id}" d="${t.d}"/>`).join('')}</g>
        <g class="rm-lab"></g><g class="rm-wx"></g></svg>
      <div class="rm-card" aria-live="polite"></div>
      <div class="rm-list" role="list">${U.map(u => `<button type="button" role="listitem" data-id="${u.id}">${esc(u.name)}</button>`).join('')}</div>
      <p class="rm-src"></p>`;
    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
    const svg = $('.rm-svg'), paths = {}; $$('.rm-u').forEach(p => { paths[p.dataset.id] = p; });
    const lab = $('.rm-lab'), gz = $('.rm-oz'), gw = $('.rm-wx'), sub = $('.rm-sub');
    if (C.names) U.forEach(u => { const [x, y] = bbox(u.d); lab.insertAdjacentHTML('beforeend', `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" data-id="${u.id}">${esc(u.name)}</text>`); });
    gw.innerHTML = WX_HTML();
    function WX_HTML() { return WX.map((w, i) => `<g class="rm-pin" data-w="${i}" transform="translate(${w.x} ${w.y})" tabindex="0" role="button" aria-label="${esc(w.name)} weather"><circle r="${WX.length > 1 ? 10 : 12}"/><text y="3" text-anchor="middle"></text></g>`).join(''); }

    const subbar = () => {
      let h = '';
      if (layer === 'life') h = `<div class="rm-seg" role="group" aria-label="Lifestyle measure">${MET.map((m, i) => `<button type="button" data-m="${i}" aria-pressed="${i === met}">${m.label}</button>`).join('')}</div><span class="rm-leg"><i class="g"></i><em data-lo></em><em data-hi></em></span>`;
      else if (layer === 'zones') h = `<span class="rm-key"><i class="z"></i>Zone <i class="z r"></i>Rural zone</span>`;
      else if (layer === 'wx') h = `<button type="button" class="rm-t" data-wplay>&#9654; Months</button><input type="range" min="0" max="11" value="${month}" class="rm-mo" aria-label="Month"><b class="rm-mn">${MO[month]}</b><span class="rm-leg"><i class="h"></i><em>${tmin}&deg;F</em><em>${tmax}&deg;F</em></span>`;
      else h = `${C.names ? '<button type="button" class="rm-t" data-n aria-pressed="' + names + '">Names</button>' : ''}<button type="button" class="rm-t" data-tour>&#9654; Tour</button>${C.search ? '<input class="rm-q" type="search" placeholder="Find a county" aria-label="Find a county" autocomplete="off">' : ''}`;
      if (layer === 'life' || layer === 'zones') h += (C.search ? '<input class="rm-q" type="search" placeholder="Find a county" aria-label="Find a county" autocomplete="off">' : '') + (layer === 'life' ? '<button type="button" class="rm-t" data-tour>&#9654; Tour</button>' : '');
      sub.innerHTML = h; const qi = $('.rm-q'); if (qi) { qi.value = q; qi.addEventListener('input', () => { q = qi.value.trim().toLowerCase(); stop(); paint(); const hits = U.filter(u => u.name.toLowerCase().includes(q)); if (q && hits.length === 1) pickU(hits[0].id); }); }
      const mi = $('.rm-mo'); if (mi) mi.addEventListener('input', e => { stop(); setMonth(+e.target.value); });
    };
    const paint = () => {
      const m = MET[met];
      U.forEach(u => { const p = paths[u.id]; let f = 'transparent';
        if (layer === 'size') f = lerp(GREEN, Math.sqrt(u.sqmi / max)); else if (layer === 'life') f = lerp(GREEN, mscale(m, u[m.k]));
        p.style.fill = f; const hit = !!q && u.name.toLowerCase().includes(q);
        p.classList.toggle('dim', !!q && !hit); p.classList.toggle('hit', hit); });
      $$('.rm-list button').forEach(b => { const u = byId[b.dataset.id]; b.hidden = !!q && !u.name.toLowerCase().includes(q); b.classList.toggle('on', b.dataset.id === sel);
        const n = layer === 'zones' && u.ozn !== undefined ? ` <small>${u.ozn}</small>` : layer === 'life' ? ` <small>${mfmt(m, u[m.k])}</small>` : ''; b.innerHTML = esc(u.name) + n; });
      lab.style.display = C.names && names && (layer === 'line' || layer === 'size' || layer === 'life') ? '' : 'none';
      gz.style.display = layer === 'zones' ? '' : 'none'; gw.style.display = layer === 'wx' ? '' : 'none';
      root.dataset.layer = layer; root.classList.toggle('shaded', layer === 'size' || layer === 'life');
      $$('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === layer));
      if (layer === 'life') { const lo = $('[data-lo]'), hi = $('[data-hi]'); if (lo) { lo.textContent = mfmt(m, mrange[m.k][0]); hi.textContent = mfmt(m, mrange[m.k][1]); const g = $('.rm-leg .g'); g.style.background = 'linear-gradient(90deg,#E6E7E8,#157954,#013B38)'; } }
      if (layer === 'wx') drawWx();
      $('.rm-src').innerHTML = (layer === 'life' ? 'Lifestyle: ' + esc(M.lifesrc) + '. ' + esc(MET[met].label) + ': ' + esc(MET[met].sub) + '.' : (C['src_' + layer] || SRC[layer]));
    };
    const drawWx = () => { $$('.rm-pin').forEach((g, i) => { const w = WX[i]; g.querySelector('circle').style.fill = tcol(w.hi[month]); g.querySelector('text').textContent = Math.round(w.hi[month]); g.classList.toggle('sel', i === selW); }); };
    const cardU = u => { const m = MET[met];
      if (layer === 'zones') return `<div class="k">${esc(C.place)} &middot; ${C.noun}</div><div class="v"><b>${esc(u.name)}</b><span>${u.ozn !== undefined ? u.ozn + ' of ' + u.tn + ' tracts' : ''}</span></div><p>${u.ozn !== undefined ? (u.ozn ? u.ozn + ' federal Opportunity Zone tract' + (u.ozn > 1 ? 's' : '') + ' here from 1 Jan 2027.' : 'No Opportunity Zone tracts here.') : 'Tap a zone on the map for its tract number.'}</p>`;
      if (layer === 'life') { const order = [...U].sort((a, b) => (b[m.k] - a[m.k])); const r = order.findIndex(x => x.id === u.id) + 1;
        return `<div class="k">${esc(C.place)} &middot; ${C.noun}</div><div class="v"><b>${esc(u.name)}</b><span>${mfmt(m, u[m.k])}</span></div><p>${esc(m.label)} (${esc(m.sub)}): ${ord(r)} highest of ${U.length}.</p><p class="o">${MET.map(x => `${esc(x.label)} ${mfmt(x, u[x.k])}`).join(' &middot; ')}</p>`; }
      return `<div class="k">${esc(C.place)} &middot; ${C.noun}</div><div class="v"><b>${esc(u.name)}</b><span>${fmt(u.sqmi)} sq mi</span></div><p>${(u.sqmi / total * 100).toFixed(u.sqmi / total < .1 ? 1 : 0)}% of ${esc(C.place)}&rsquo;s land &middot; ${ord(rank[u.id])} largest of ${U.length}</p><i class="bar"><s style="width:${Math.max(2, u.sqmi / max * 100)}%"></s></i>`; };
    const card = () => { const el = $('.rm-card');
      if (layer === 'wx') { const w = WX[selW], hi = Math.max(...w.hi), lo = Math.min(...w.lo), yr = w.rain.reduce((a, b) => a + b, 0);
        el.innerHTML = `<div class="k">${esc(w.name)} &middot; ${MO[month]}</div><div class="v"><b>${Math.round(w.hi[month])}&deg; / ${Math.round(w.lo[month])}&deg;F</b><span>${w.rain[month].toFixed(1)} in rain</span></div>
          <div class="rm-bars">${w.hi.map((h, i) => `<s class="${i === month ? 'on' : ''}" style="height:${Math.max(4, (h - 50) / 45 * 100)}%;background:${tcol(h)}" title="${MO[i]}: high ${Math.round(h)}&deg;F"></s>`).join('')}</div>
          <p class="o">Average high and low for ${MO[month]}. Year: highs ${Math.round(Math.min(...w.hi))} to ${Math.round(hi)}&deg;F, lows ${Math.round(lo)} to ${Math.round(Math.max(...w.lo))}&deg;F, ${yr.toFixed(0)} in of rain.</p>`; return; }
      if (layer === 'zones' && selT) { const t = OZ.tracts.find(x => x.id === selT), co = key === 'fl' ? U.find(u => u.id === t.id.slice(0, 5)) : null;
        el.innerHTML = `<div class="k">Census tract ${esc(t.id)}</div><div class="v"><b>${t.rural ? 'Rural zone' : 'Opportunity Zone'}</b><span>from 1 Jan 2027</span></div><p>${co ? esc(co.name) + ' County. ' : ''}Designated for ten years. Treasury marks this tract ${t.rural ? 'as entirely rural' : 'as not rural'}.</p>`; return; }
      if (layer === 'zones' && !sel) { el.innerHTML = `<span class="h">${OZ.n} of ${OZ.of.toLocaleString("en-US")} census tracts</span> in ${C.place} are federal Opportunity Zones from 1 Jan 2027${OZ.rural ? ' (' + OZ.rural + ' rural)' : ''}. Tap a zone or a ${C.noun}.`; return; }
      const u = byId[sel];
      if (!u) { el.innerHTML = layer === 'life' ? `<span class="h">${esc(MET[met].label)}</span> (${esc(MET[met].sub)}). Tap or hover a ${C.noun}.` : `<span class="h">Tap or hover a ${C.noun}.</span> ${U.length} ${C.nouns}, ${fmt(total)} square miles of land in all.`; return; }
      el.innerHTML = cardU(u); };
    const pickU = id => { sel = id; selT = null; $$('.rm-u').forEach(p => p.classList.toggle('sel', p.dataset.id === id)); $$('.rm-z').forEach(p => p.classList.remove('sel')); if (id) svg.insertBefore(paths[id], gz); paint(); card(); };
    const pickT = id => { selT = id; $$('.rm-z').forEach(p => p.classList.toggle('sel', p.dataset.t === id)); const p = gz.querySelector(`[data-t="${id}"]`); if (p) gz.appendChild(p); card(); };
    const setMonth = i => { month = i; const mi = $('.rm-mo'); if (mi) mi.value = i; const mn = $('.rm-mn'); if (mn) mn.textContent = MO[i]; drawWx(); card(); };
    const stop = () => { clearInterval(tour); tour = null; $$('[data-tour]').forEach(b => b.innerHTML = '&#9654; Tour'); $$('[data-wplay]').forEach(b => b.innerHTML = '&#9654; Months'); };
    const go = () => { if (tour) return stop(); let i = -1; $$('[data-tour]').forEach(b => b.innerHTML = '&#10074;&#10074; Pause');
      const m = MET[met]; const order = layer === 'life' ? [...U].sort((a, b) => b[m.k] - a[m.k]) : layer === 'zones' && key === 'fl' ? [...U].sort((a, b) => b.ozn - a.ozn) : bySize;
      tour = setInterval(() => { i++; if (i >= C.tour) return stop(); pickU(order[i].id); }, 1300); };
    const goW = () => { if (tour) return stop(); let i = month - 1; $$('[data-wplay]').forEach(b => b.innerHTML = '&#10074;&#10074; Pause'); tour = setInterval(() => { i = (i + 1) % 12; setMonth(i); if (i === 11) stop(); }, 700); };
    const setLayer = l => { stop(); layer = l; q = ''; subbar(); paint(); card(); };
    root.addEventListener('click', e => {
      const L = e.target.closest('[data-l]'); if (L) { setLayer(L.dataset.l); return; }
      const mm = e.target.closest('[data-m]'); if (mm) { met = +mm.dataset.m; $$('[data-m]').forEach(b => b.setAttribute('aria-pressed', b === mm)); paint(); card(); return; }
      if (e.target.closest('[data-n]')) { names = !names; e.target.closest('[data-n]').setAttribute('aria-pressed', names); paint(); return; }
      if (e.target.closest('[data-tour]')) { go(); return; }
      if (e.target.closest('[data-wplay]')) { goW(); return; }
      const pin = e.target.closest('.rm-pin'); if (pin) { selW = +pin.dataset.w; drawWx(); card(); return; }
      const z = e.target.closest('.rm-z'); if (z && layer === 'zones') { stop(); pickT(z.dataset.t); return; }
      const t = e.target.closest('.rm-u,.rm-list button'); if (t) { stop(); pickU(t.dataset.id); }
    });
    root.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.rm-pin')) { e.preventDefault(); e.target.closest('.rm-pin').dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
    root.addEventListener('mouseover', e => { if (tour || !matchMedia('(hover:hover)').matches) return;
      const z = e.target.closest('.rm-z'); if (z && layer === 'zones') { pickT(z.dataset.t); return; }
      const p = e.target.closest('.rm-u'); if (p && layer !== 'wx' && layer !== 'zones') pickU(p.dataset.id); else if (p && layer === 'zones') { sel = p.dataset.id; selT = null; $$('.rm-u').forEach(x => x.classList.toggle('sel', x.dataset.id === sel)); card(); } });
    subbar(); paint(); card();
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      root.classList.add('pre');
      new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { root.classList.remove('pre'); io.disconnect(); } }, { threshold: .25 }).observe(root);
    }
  });
})();
