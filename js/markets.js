// Moving price ticker. Reads /markets.json (our own file, refreshed about every 30 minutes) and, for crypto,
// asks CoinGecko directly about once a minute so those prices stay close to live. Slight delays are expected.
(() => {
  const grid = document.getElementById('mk-grid'); if (!grid) return;
  const DP = { btc: 0, xrp: 4, hbar: 4 }, CG = { btc: 'bitcoin', xrp: 'ripple', hbar: 'hedera-hashgraph' };
  const fmt = (v, dp) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const clock = iso => new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Puerto_Rico' }).format(new Date(iso));
  const day = iso => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'America/Puerto_Rico' }).format(new Date(iso));
  const stamp = iso => { document.getElementById('mk-time').textContent = 'Updated ' + clock(iso) + ' AST. '; };
  const set = (id, price, ch, dp, at) => {
    grid.querySelectorAll(`[data-id="${id}"]`).forEach(c => {
      const p = c.querySelector('.mk-p'), d = c.querySelector('.mk-d'), txt = fmt(price, dp);
      if (p.textContent !== txt) {
        const up = p.textContent && +p.textContent.replace(/[$,]/g, '') < price;
        p.textContent = txt;
        if (p.dataset.seen) { p.classList.remove('fu', 'fd'); void p.offsetWidth; p.classList.add(up ? 'fu' : 'fd'); }
      }
      p.dataset.seen = 1;
      d.className = 'mk-d ' + (ch == null ? '' : ch >= 0 ? 'up' : 'dn');
      d.textContent = ch == null ? '\u2014' : (ch >= 0 ? '\u25B2 ' : '\u25BC ') + Math.abs(ch).toFixed(2) + '%';
      if (at) c.title = 'Last price: ' + day(at) + ', ' + clock(at) + ' AST';
    });
  };
  const fromFile = () => fetch('/markets.json?t=' + Math.floor(Date.now() / 60000), { cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject())
    .then(d => { d.items.forEach(i => set(i.id, i.price, i.change, i.dp, i.at)); stamp(d.updated); grid.classList.toggle('stale', Date.now() - Date.parse(d.updated) > 3 * 3600e3); }).catch(() => {});
  const live = () => fetch('https://api.coingecko.com/api/v3/simple/price?ids=' + Object.values(CG).join(',') + '&vs_currencies=usd&include_24hr_change=true')
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(j => { const now = new Date().toISOString(); Object.entries(CG).forEach(([id, k]) => j[k] && set(id, j[k].usd, j[k].usd_24h_change, DP[id], now)); stamp(now); }).catch(() => {});
  fromFile().then(live);
  setInterval(live, 60000); setInterval(fromFile, 5 * 60000);
})();
