// Bixxville shop. Reads the products live from the Shopify store (no keys), keeps a saved copy as a fallback,
// keeps the bag in this browser only, and sends the checkout to Shopify.
(() => {
  const $ = id => document.getElementById(id);
  if (!$('sh-grid')) return;

  const SHOP_DOMAIN = 'bixxville.myshopify.com';
  const SNAPSHOT = '/products-snapshot.json';

  const money = n => '$' + n.toFixed(2);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sized = (src, w) => src ? src + (src.includes('?') ? '&' : '?') + 'width=' + w : '';

  const bullets = html => {
    const t = String(html || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|div)>/gi, '\n');
    const text = new DOMParser().parseFromString(t, 'text/html').body.textContent;
    return text.split('\n').map(s => s.replace(/^[\s•\-–]+/, '').trim()).filter(Boolean);
  };
  const category = p => {
    const t = (p.product_type || p.title).toLowerCase();
    if (/hoodie|sweat|shirt|tee|jacket|top/.test(t)) return 'Tops';
    if (/short|pant|jogger/.test(t)) return 'Bottoms';
    return 'Extras';
  };
  const normalize = raw => raw.products.map(p => ({
    id: p.id, title: p.title, maker: p.vendor, type: category(p),
    img: (p.images[0] || {}).src, imgs: p.images.map(i => i.src),
    lines: bullets(p.body_html),
    opts: p.options.filter(o => !(o.name === 'Title' && o.values.length === 1)).map(o => ({ name: o.name, pos: o.position, values: o.values })),
    variants: p.variants.map(v => ({ id: v.id, opt: [v.option1, v.option2, v.option3], price: +v.price, available: !!v.available, img: v.featured_image && v.featured_image.src }))
  }));
  let source = '';
  const loadProducts = async () => {
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000);
      const r = await fetch(`https://${SHOP_DOMAIN}/products.json?limit=250`, { signal: ctl.signal });
      clearTimeout(to);
      if (!r.ok) throw new Error(r.status);
      source = 'live from Shopify';
      return normalize(await r.json());
    } catch (e) {
      const r = await fetch(SNAPSHOT);
      if (!r.ok) throw e;
      source = 'saved copy, the store could not be reached';
      return normalize(await r.json());
    }
  };

  let products = [], filter = 'All';
  const sel = {};
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('bx-cart') || '[]').filter(l => l && l.variantId && l.qty > 0); } catch (e) {}
  const save = () => { try { localStorage.setItem('bx-cart', JSON.stringify(cart)); } catch (e) {} };
  const findVariant = vid => { for (const p of products) { const v = p.variants.find(v => v.id === vid); if (v) return { p, v }; } return null; };

  const matches = (v, s) => Object.entries(s).every(([pos, val]) => v.opt[pos - 1] === val);
  const chosen = p => v => matches(v, sel[p.id] || {});
  const initSel = p => {
    sel[p.id] = {};
    p.opts.forEach(o => {
      if (/colou?r/i.test(o.name)) {
        const v = p.variants.find(v => v.available);
        if (v) sel[p.id][o.pos] = v.opt[o.pos - 1];
      }
    });
  };
  const valueOK = (p, o, val) => p.variants.some(v => v.available && v.opt[o.pos - 1] === val && matches(v, Object.fromEntries(Object.entries(sel[p.id]).filter(([pos]) => +pos !== o.pos))));
  const current = p => p.variants.find(v => p.opts.every(o => sel[p.id][o.pos] !== undefined) && chosen(p)(v));
  const view = {};
  const shownImg = p => { if (view[p.id]) return view[p.id]; const v = p.variants.find(chosen(p)); return (v && v.img) || p.img; };
  const priceText = p => { const ps = p.variants.map(v => v.price); const lo = Math.min(...ps); return (lo === Math.max(...ps) ? '' : 'From ') + money(lo); };
  const variantLabel = v => v.opt.filter(x => x && x !== 'Default Title').join(' / ');

  const types = () => ['All', ...new Set(products.map(p => p.type))];
  const drawTools = () => {
    const n = products.filter(p => filter === 'All' || p.type === filter).length;
    $('sh-tools').innerHTML = types().map(t => `<button class="chip" type="button" aria-pressed="${t === filter}" data-f="${esc(t)}">${esc(t)}</button>`).join('') +
      `<span class="count">${n} item${n === 1 ? '' : 's'} · ${esc(source)}</span>`;
  };
  const colorsOf = p => { const o = p.opts.find(o => /colou?r/i.test(o.name)); return o ? o.values.length : 0; };
  const tileHTML = p => {
    const anyIn = p.variants.some(v => v.available);
    const n = colorsOf(p);
    return `<a class="sh-tile" href="#p-${p.id}" data-p="${p.id}">
      <div class="sh-ph">${p.img ? `<img src="${esc(sized(p.img, 640))}" alt="${esc(p.title)}" width="640" height="640" loading="lazy">` : ''}${anyIn ? '' : '<span class="sh-tag">Sold out</span>'}</div>
      <h3>${esc(p.title)}</h3><div class="sh-price">${priceText(p)}</div>${n > 1 ? `<div class="sh-sub">${n} colors</div>` : ''}</a>`;
  };
  const detailHTML = p => {
    const anyIn = p.variants.some(v => v.available);
    const img = shownImg(p);
    const thumbs = (p.imgs || []).length > 1 ? `<div class="sh-thumbs">${p.imgs.slice(0, 8).map(s => `<button class="sh-thumb" type="button" data-s="${esc(s)}" aria-pressed="${s === img}"><img src="${esc(sized(s, 160))}" alt="" width="80" height="80" loading="lazy"></button>`).join('')}</div>` : '';
    return `<article class="sh-det" data-p="${p.id}">
      <div class="sh-dl"><div class="sh-ph">${img ? `<img src="${esc(sized(img, 1100))}" alt="${esc(p.title)}">` : ''}${anyIn ? '' : '<span class="sh-tag">Sold out</span>'}</div>${thumbs}</div>
      <div class="sh-info">
        <h2>${esc(p.title)}</h2>
        <div class="sh-price">${priceText(p)}</div>
        ${p.opts.map(o => `<div class="sh-opt" role="group" aria-label="${esc(o.name)} for ${esc(p.title)}">
          <div class="lab">${esc(o.name)}${sel[p.id][o.pos] ? ': <b>' + esc(sel[p.id][o.pos]) + '</b>' : ''}</div>
          <div class="sh-sizes">${o.values.map(val => `<button class="sh-size" type="button" data-o="${o.pos}" data-val="${esc(val)}" aria-pressed="${sel[p.id][o.pos] === val}" ${valueOK(p, o, val) ? '' : 'disabled'}>${esc(val)}</button>`).join('')}</div>
        </div>`).join('')}
        <button class="btn rust sh-add" type="button" ${anyIn ? '' : 'disabled'}>${anyIn ? 'Add to bag' : 'Sold out'}</button>
        <div class="sh-note" data-msg aria-live="polite"></div>
        ${p.lines.length ? `<div class="sh-more"><h4>Description</h4><ul>${p.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>` : ''}
      </div>
    </article>`;
  };
  const drawGrid = () => {
    const list = products.filter(p => filter === 'All' || p.type === filter);
    $('sh-grid').innerHTML = list.length ? list.map(tileHTML).join('') : '<div class="sh-state">Nothing here yet.</div>';
  };

  const count = () => cart.reduce((n, l) => n + l.qty, 0);
  const drawCart = () => {
    $('sh-cartn').textContent = count();
    const rows = cart.map(l => ({ l, f: findVariant(l.variantId) })).filter(r => r.f);
    $('sh-lines').innerHTML = rows.length ? rows.map(({ l, f }) => `<div class="sh-line" data-v="${l.variantId}">
        <div class="t">${(f.v.img || f.p.img) ? `<img src="${esc(sized(f.v.img || f.p.img, 160))}" alt="" width="58" height="58">` : ''}</div>
        <div><b>${esc(f.p.title)}</b><small>${variantLabel(f.v) ? esc(variantLabel(f.v)) + ' · ' : ''}${money(f.v.price)}</small>
          <div class="sh-qty"><button type="button" data-d="-1" aria-label="One less">−</button><span>${l.qty}</span><button type="button" data-d="1" aria-label="One more">+</button></div><br>
          <button class="sh-rm" type="button">Remove</button></div>
        <div class="r">${money(f.v.price * l.qty)}</div></div>`).join('')
      : '<div class="sh-empty">Your bag is empty.</div>';
    $('sh-subtotal').textContent = money(rows.reduce((s, { l, f }) => s + f.v.price * l.qty, 0));
    $('sh-checkout').disabled = !rows.length;
  };
  const setCart = () => { save(); drawCart(); };
  const open = on => {
    document.body.classList.toggle('cart-open', on);
    $('sh-drawer').setAttribute('aria-hidden', String(!on));
    (on ? $('sh-close') : $('sh-cartbtn')).focus();
  };

  $('sh-tools').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    filter = b.dataset.f; drawTools(); drawGrid();
  });
  let openId = null, lastTile = null;
  const body = () => $('sh-pd-body');
  const showDetail = id => {
    const p = products.find(p => p.id === id); if (!p) return;
    openId = id; body().innerHTML = detailHTML(p);
    $('sh-pd').setAttribute('aria-hidden', 'false'); document.body.classList.add('pd-open');
    $('sh-pd').scrollTop = 0; $('sh-pdx').focus();
  };
  const hideDetail = () => {
    if (openId === null) return;
    openId = null; $('sh-pd').setAttribute('aria-hidden', 'true'); document.body.classList.remove('pd-open');
    if (lastTile) lastTile.focus();
  };
  const route = () => { const m = /^#p-(\d+)$/.exec(location.hash); m ? showDetail(+m[1]) : hideDetail(); };
  addEventListener('hashchange', route);
  $('sh-grid').addEventListener('click', e => {
    const t = e.target.closest('.sh-tile'); if (!t) return;
    lastTile = t;     // the link's own #p-id address opens it through hashchange, so Back closes it
  });
  $('sh-pdx').addEventListener('click', () => { /^#p-/.test(location.hash) && history.length > 1 ? history.back() : (history.replaceState(null, '', location.pathname + location.search), hideDetail()); });
  $('sh-pd').addEventListener('click', e => {
    const card = e.target.closest('.sh-det'); if (!card) return;
    const p = products.find(p => p.id === +card.dataset.p);
    const th = e.target.closest('.sh-thumb');
    if (th) { view[p.id] = th.dataset.s; body().innerHTML = detailHTML(p); return; }
    const sz = e.target.closest('.sh-size');
    if (sz) {
      const pos = +sz.dataset.o, val = sz.dataset.val;
      sel[p.id][pos] === val ? delete sel[p.id][pos] : (sel[p.id][pos] = val);
      p.opts.forEach(o => { const cur = sel[p.id][o.pos]; if (cur !== undefined && !p.variants.some(v => v.opt[o.pos - 1] === cur && matches(v, sel[p.id]))) delete sel[p.id][o.pos]; });
      view[p.id] = null; body().innerHTML = detailHTML(p);
      const again = body().querySelector(`.sh-size[data-o="${pos}"][data-val="${CSS.escape(val)}"]`);
      if (again) again.focus();
      return;
    }
    if (e.target.closest('.sh-add')) {
      const msg = card.querySelector('[data-msg]');
      const v = current(p);
      if (!v) { const miss = p.opts.find(o => sel[p.id][o.pos] === undefined); msg.textContent = `Pick a ${miss ? miss.name.toLowerCase() : 'choice'} first.`; return; }
      const l = cart.find(l => l.variantId === v.id);
      l ? l.qty++ : cart.push({ variantId: v.id, qty: 1 });
      setCart();
      msg.textContent = 'Added to your bag.';
      setTimeout(() => { msg.textContent = ''; }, 2200);
    }
  });
  $('sh-cartbtn').addEventListener('click', () => open(true));
  $('sh-close').addEventListener('click', () => open(false));
  $('sh-scrim').addEventListener('click', () => open(false));
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (document.body.classList.contains('cart-open')) open(false); else if (openId !== null) $('sh-pdx').click(); });
  $('sh-lines').addEventListener('click', e => {
    const row = e.target.closest('.sh-line'); if (!row) return;
    const vid = +row.dataset.v, l = cart.find(l => l.variantId === vid); if (!l) return;
    const d = e.target.closest('[data-d]');
    if (d) { l.qty += +d.dataset.d; if (l.qty < 1) cart = cart.filter(x => x !== l); setCart(); }
    else if (e.target.closest('.sh-rm')) { cart = cart.filter(x => x !== l); setCart(); }
  });

  // Shopify takes a plain list of "variant id : quantity" in the address, so no keys are needed on this page.
  $('sh-checkout').addEventListener('click', () => {
    location.href = `https://${SHOP_DOMAIN}/cart/` + cart.map(l => `${l.variantId}:${l.qty}`).join(',');
  });

  $('sh-grid').innerHTML = '<div class="sh-state">Loading the shop…</div>';
  loadProducts().then(list => {
    products = list; products.forEach(initSel);
    drawTools(); drawGrid(); route();
    cart = cart.filter(l => findVariant(l.variantId)); save(); drawCart();
  }).catch(() => {
    $('sh-grid').innerHTML = '<div class="sh-state">The shop could not be loaded right now. Please try again in a moment.</div>';
  });
  drawCart();
})();
