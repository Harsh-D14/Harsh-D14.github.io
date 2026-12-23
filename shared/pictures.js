/* Pictures made of dots. Each one starts scattered and gathers once, when you scroll to it. */
(function () {
  var INK = '#14202b', SKY = '#6fa8e6', YEL = '#ffbd3d', HOT = '#c43a10', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var draw = {
    // a 40-hour week is 160 lots of 15 minutes
    week: function (w, h) {
      var o = [], s = Math.min(h * .066, w * .038), x0 = w * .09, y0 = h * .16;
      for (var i = 0; i < 160; i++) o.push([x0 + (i % 16) * s, y0 + (i / 16 | 0) * s, s * .34, INK]);
      o.push([w * .82, y0 + 4.5 * s, s * .34, HOT]);
      return { dots: o, text: [['By hand: a week', x0 - s * .3, h * .88], ['My code: 15 minutes', w * .95, h * .88, 'right', HOT]] };
    },
    // a conversation, each voice on its own track
    tracks: function (w, h) {
      var o = [], s = Math.max(6, w / 78), n = Math.floor(w * .84 / s);
      for (var i = 0; i < n; i++) for (var side = 0; side < 2; side++) {
        var turn = Math.sin(i / n * 17 + .6), on = side ? Math.max(0, -turn) : Math.max(0, turn);
        var a = Math.round(on * 5 * (.5 + .5 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .63))));
        for (var j = -a; j <= a; j++) o.push([w * .08 + i * s, h * (side ? .7 : .3) + j * s * .95, s * .33, side ? HOT : INK]);
      }
      return { dots: o, text: [['You', w * .08, h * .09], ['Them', w * .08, h * .95, 'left', HOT]] };
    },
    // Sydney by suburb, lit where a two-bedroom home fits the income
    rent: function (w, h) {
      var D = window.HSMRent, x0 = 560, x1 = 1345, y0 = 395, y1 = 1150, k = Math.min(w / ((x1 - x0) * .83), h / (y1 - y0));
      var X = function (e) { return w / 2 + (e - (x0 + x1) / 2) * .83 * k; }, Y = function (s) { return h / 2 + (s - (y0 + y1) / 2) * k; };
      var o = D.pts.map(function (p) { return [X(p[0]), Y(p[1]), Math.max(2.1, k * 5.2), '#41586d', p[2]]; });
      var t = [['Penrith', 687, 751], ['Parramatta', 1003, 814], ['Sydney', 1207, 871], ['Campbelltown', 820, 1067], ['Hornsby', 1099, 705], ['Cronulla', 1152, 1057]];
      return { dots: o, text: t.map(function (c) { return [c[0], X(c[1]), Y(c[2]) + 4, 'center', '#fff', INK]; }) };
    }
  };
  var income = document.getElementById('income'), limit = 0;
  function start(c) {
    var x = c.getContext('2d'), pic, from, t0 = 0, done = still, seen = still, W, H;
    function size() {
      W = c.clientWidth; H = c.clientHeight; if (!W) return;
      c.width = W * 2; c.height = H * 2; x.setTransform(2, 0, 0, 2, 0, 0);
      pic = draw[c.dataset.draw](W, H); var s = 11;
      from = pic.dots.map(function () { s = s * 16807 % 2147483647; var a = s % 1000 / 1000; s = s * 16807 % 2147483647; return [a * W, s % 1000 / 1000 * H]; });
      paint(done ? 1 : 0);
    }
    function paint(k) {
      x.clearRect(0, 0, W, H); var pass, i, d, e = 1 - Math.pow(1 - k, 3);
      for (pass = 0; pass < 2; pass++) for (i = 0; i < pic.dots.length; i++) {
        d = pic.dots[i]; var lit = d.length > 4 && window.HSMRent.rent[d[4]] <= limit; if (lit !== !!pass) continue;
        x.fillStyle = lit ? '#ffbd3d' : d[3]; x.beginPath(); x.arc(from[i][0] + (d[0] - from[i][0]) * e, from[i][1] + (d[1] - from[i][1]) * e, d[2], 0, 7); x.fill();
      }
      x.globalAlpha = Math.max(0, k * 3 - 2); x.font = '600 ' + (W < 420 ? 14 : 16) + 'px "Schibsted Grotesk", system-ui, sans-serif';
      pic.text.forEach(function (t) {
        x.textAlign = t[3] || 'left'; if (t[6]) x.font = '700 ' + t[6] + 'px "Schibsted Grotesk", system-ui, sans-serif'; if (t[5]) { x.strokeStyle = t[5]; x.lineWidth = 5; x.lineJoin = 'round'; x.strokeText(t[0], t[1], t[2]); }
        x.fillStyle = t[4] || INK; x.fillText(t[0], t[1], t[2]);
      });
      x.globalAlpha = 1;
    }
    function step(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 1500); paint(k); if (k < 1) requestAnimationFrame(step); else done = true; }
    size(); new ResizeObserver(size).observe(c); if (document.fonts) document.fonts.ready.then(function () { if (done) paint(1); });
    c.repaint = function () { if (done) paint(1); };
    if (!still) new IntersectionObserver(function (e, io) { if (e[0].isIntersecting && !seen) { seen = true; io.disconnect(); requestAnimationFrame(step); } }, { threshold: .35 }).observe(c);
  }
  function earn() {
    var v = +income.value, r = window.HSMRent.rent; limit = v * .3;
    document.getElementById('earns').textContent = '$' + v.toLocaleString('en-AU');
    document.getElementById('fits').textContent = r.filter(function (n) { return n <= limit; }).length + ' of ' + r.length;
  }
  if (income) { earn(); income.oninput = function () { earn(); document.querySelectorAll('[data-draw=rent]').forEach(function (c) { c.repaint(); }); }; }
  document.querySelectorAll('canvas[data-draw]').forEach(start);

  // click a picture to see it large
  var d = document.getElementById('view'); if (!d) return;
  var im = d.querySelector('img'), n = d.querySelector('span'), go = d.querySelectorAll('[data-go]'), set = [], alt = '', i = 0;
  function show(k) { i = (k + set.length) % set.length; im.src = 'shared/img/' + set[i]; im.alt = alt; n.textContent = set.length > 1 ? (i + 1) + ' of ' + set.length : ''; go[0].hidden = go[1].hidden = set.length < 2; }
  document.querySelectorAll('.shot').forEach(function (b) {
    var all = b.dataset.set.split('|'), open = function (k) { return function () { set = all; alt = b.dataset.alt; show(k); d.showModal(); }; };
    b.onclick = open(0); if (all.length < 2) return;
    // the rest of the pictures, small, underneath
    var row = document.createElement('div'), box = document.createElement('div'); row.className = 'thumbs'; box.className = 'gallery'; b.before(box); box.append(b, row);
    all.forEach(function (f, k) {
      if (b.querySelector('img[src$="/' + f + '"]')) return;
      var t = document.createElement('button'), m = new Image(); t.type = 'button'; t.setAttribute('aria-label', 'Picture ' + (k + 1) + ' of ' + all.length); m.alt = ''; m.loading = 'lazy'; m.src = 'shared/img/' + f; t.onclick = open(k); t.append(m); row.append(t);
    });
  });
  go.forEach(function (b) { b.onclick = function () { var k = +b.dataset.go; if (k) show(i + k); else d.close(); }; });
  d.onclick = function (e) { if (e.target === d) d.close(); };
  d.onkeydown = function (e) { if (set.length > 1 && e.key === 'ArrowLeft') show(i - 1); if (set.length > 1 && e.key === 'ArrowRight') show(i + 1); };
})();
