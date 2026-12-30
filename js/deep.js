/* Deep-sea chart background. Depth bands: Natural Earth bathymetry (public domain), simplified. Drawn once into an off-screen chart, then panned by scroll. */
(function () {
  var D = window.DEEP, cv = document.getElementById('deep'); if (!D || !cv) return;
  var X0 = D.w[0], X1 = D.w[1], PPD = 28, SEAM_X = { 0: 1, '-9000': 1 };
  var rad = Math.PI / 180, mer = function (lat) { return Math.log(Math.tan(Math.PI / 4 + lat * rad / 2)) / rad; };
  var MY0 = mer(0), MY1 = mer(60), CW = Math.round((X1 - X0) * PPD), CH = Math.round((MY1 - MY0) * PPD);
  var px = function (lon) { return (lon - X0) * PPD; }, py = function (lat) { return (MY1 - mer(lat)) * PPD; };
  var off = document.createElement('canvas'); off.width = CW; off.height = CH; var g = off.getContext('2d');
  var MONO = "'IBM Plex Mono',ui-monospace,monospace";
  function decode(r) { var o = [], x = r[0], y = r[1]; o.push([x / 100, y / 100, x, y]); for (var i = 2; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; o.push([x / 100, y / 100, x, y]); } return o; }
  var B = D.b.map(function (b) { return { d: b.d, r: b.r.map(decode) }; });
  function path(rings) { g.beginPath(); rings.forEach(function (r) { r.forEach(function (p, i) { var X = px(p[0]), Y = py(p[1]); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); }); }
  function build() {
    g.fillStyle = '#fff'; g.fillRect(0, 0, CW, CH);
    // graticule every 5 degrees
    g.lineWidth = 1; g.strokeStyle = 'rgba(0,0,0,.10)'; g.setLineDash([2, 6]);
    for (var lo = -100; lo <= 40; lo += 5) { g.beginPath(); g.moveTo(px(lo), 0); g.lineTo(px(lo), CH); g.stroke(); }
    for (var la = 5; la < 60; la += 5) { g.beginPath(); g.moveTo(0, py(la)); g.lineTo(CW, py(la)); g.stroke(); }
    g.setLineDash([]);
    // land hatch: everything outside the sea polygon
    var sea = B[0].r; g.save(); g.beginPath(); g.rect(0, 0, CW, CH);
    sea.forEach(function (r) { r.forEach(function (p, i) { var X = px(p[0]), Y = py(p[1]); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); });
    g.clip('evenodd'); g.strokeStyle = 'rgba(0,0,0,.10)'; g.lineWidth = .7; g.beginPath();
    for (var k = -CH; k < CW; k += 7) { g.moveTo(k, CH); g.lineTo(k + CH, 0); } g.stroke(); g.restore();
    // depth fills, deeper is darker
    B.forEach(function (b) { path(b.r); g.fillStyle = 'rgba(0,0,0,' + (b.d === 0 ? .02 : .016) + ')'; g.fill('evenodd'); });
    // contours
    B.forEach(function (b, bi) {
      g.beginPath(); var seen = {};
      b.r.forEach(function (r) { for (var i = 1; i < r.length; i++) seen[r[i - 1][2] + ',' + r[i - 1][3] + ',' + r[i][2] + ',' + r[i][3]] = 1; });
      b.r.forEach(function (r) { for (var i = 1; i < r.length; i++) { var a = r[i - 1], c = r[i];
        if (a[2] === c[2] && SEAM_X[a[2]]) continue; if (a[3] === c[3] && a[3] === 0) continue;
        if (seen[c[2] + ',' + c[3] + ',' + a[2] + ',' + a[3]]) continue;
        g.moveTo(px(a[0]), py(a[1])); g.lineTo(px(c[0]), py(c[1])); } });
      g.lineWidth = b.d === 0 ? 1.5 : (b.d >= 5000 ? 1.0 : .8); g.strokeStyle = 'rgba(0,0,0,' + (b.d === 0 ? .8 : .18 + bi * .025) + ')'; g.lineJoin = 'round'; g.stroke();
    });
    // depth figures on contours
    g.font = '500 11px ' + MONO; g.textAlign = 'center'; g.textBaseline = 'middle';
    var placed = [];
    B.forEach(function (b) { if (b.d < 1000) return; var n = 0, step = b.d >= 6000 ? 1 : 31;
      b.r.forEach(function (r) { if (r.length < 40) return;
        for (var i = 6; i < r.length - 6; i += step * 9) { var p = r[i]; if (p[0] < X0 + 3 || p[0] > X1 - 3 || p[1] < 3 || p[1] > 57) continue; if (SEAM_X[p[2]] || p[3] === 0) continue;
          var X = px(p[0]), Y = py(p[1]), ok = true; for (var j = 0; j < placed.length; j++) if (Math.abs(placed[j][0] - X) < 190 && Math.abs(placed[j][1] - Y) < 70) { ok = false; break; }
          if (!ok) continue; placed.push([X, Y]); var t = '\u2212' + b.d.toLocaleString('en-US') + ' m';
          g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.92)'; g.strokeText(t, X, Y); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(t, X, Y); if (++n > 40) return; } }); });
    // names
    function label(t, lon, lat, sz, op) { g.font = '600 ' + sz + 'px ' + MONO; if ('letterSpacing' in g) g.letterSpacing = (sz * .35) + 'px';
      g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(t, px(lon), py(lat)); g.fillStyle = 'rgba(0,0,0,' + op + ')'; g.fillText(t, px(lon), py(lat)); if ('letterSpacing' in g) g.letterSpacing = '0px'; }
    (D.names || []).forEach(function (n) { label(n[0], n[1], n[2], n[3], n[4]); });
    // degree labels
    g.font = '500 11px ' + MONO; g.fillStyle = 'rgba(0,0,0,.45)'; g.textAlign = 'left';
    for (lo = -95; lo <= 35; lo += 10) g.fillText(Math.abs(lo) + '\u00b0' + (lo < 0 ? 'W' : 'E'), px(lo) + 4, CH - 10);
    for (la = 10; la < 60; la += 10) g.fillText(la + '\u00b0N', 6, py(la) - 8);
  }
  build();
  // still view: the page says where to look (data-deep="lon,lat,pixels per degree")
  var V = (document.body.getAttribute('data-deep') || '-45,32,14').split(',').map(Number), ctx = cv.getContext('2d');
  function paint() { var DPR = Math.min(window.devicePixelRatio || 1, 2), VW = innerWidth, VH = innerHeight; cv.width = VW * DPR; cv.height = VH * DPR;
    var s = V[2] / PPD * DPR, sw = VW * DPR / s, sh = VH * DPR / s,
        sx = Math.min(Math.max(0, CW - sw), Math.max(0, px(V[0]) - sw / 2)), sy = Math.min(Math.max(0, CH - sh), Math.max(0, py(V[1]) - sh / 2));
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(off, sx, sy, Math.min(sw, CW), Math.min(sh, CH), 0, 0, cv.width, cv.height); }
  var rt = 0; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(paint, 120); });
  paint();
})();
