/* Homepage motion. 1: dots spell Harsh, then become the Earth. 2: the real globe, drawn by globe.js. */
(function () {
  var E = window.HSMGlobe, LAND = window.HSMLand, DEG = E.DEG, TAU = Math.PI * 2;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PLACES = [
    { name: 'Muscat', tz: 'Asia/Muscat', lat: 23.59, lon: 58.41, note: 'My early school years, at Indian School Al Seeb. I grew up among people from many cultures, and it is still my favourite place to live.' },
    { name: 'Salem', tz: 'Asia/Kolkata', lat: 11.66, lon: 78.15, below: true, note: 'My degree in Computer Science and Engineering.' },
    { name: 'Bengaluru', tz: 'Asia/Kolkata', lat: 12.97, lon: 77.59, note: "My Master's in Data Science, and a year at Continental." },
    { name: 'Sydney', tz: 'Australia/Sydney', lat: -33.87, lon: 151.21, note: 'Home since January 2026. Building AI tools and teaching.' }
  ];
  PLACES.forEach(function (p) { p.v = E.vec(p.lat * DEG, p.lon * DEG); });
  var ease = function (k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

  // Run a drawing loop only while its canvas is on screen.
  function whileVisible(el, draw) {
    var on = false, raf = 0;
    function loop(t) { draw(t); if (on) raf = requestAnimationFrame(loop); }
    new IntersectionObserver(function (e) {
      var now = e[e.length - 1].isIntersecting;
      if (now && !on) { on = true; raf = requestAnimationFrame(loop); } else if (!now) { on = false; cancelAnimationFrame(raf); }
    }).observe(el);
  }

  /* ---------------- 1. dots ---------------- */
  (function () {
    var cv = document.getElementById('dots'), x = cv.getContext('2d'), hero = cv.parentElement, intro = hero.querySelector('.intro');
    var W, H, R, GX, GY, dots = [], start = 0, golden = Math.PI * (3 - Math.sqrt(5));
    var land = [];
    for (var i = 0; i < LAND.n; i++) {
      if (parseInt(LAND.bits[i >> 2], 16) >> (3 - (i & 3)) & 1) {
        var lon = (i * golden) % TAU;
        land.push(E.vec(Math.asin(1 - 2 * (i + .5) / LAND.n), lon));
      }
    }
    var seed = 21, rnd = function () { return (seed = seed * 16807 % 2147483647) / 2147483647; };

    function layout() {
      var d = Math.min(devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight;
      if (!W || !H) return;
      cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
      var top = hero.querySelector('nav').offsetHeight, free = H - intro.offsetHeight - top, wide = W > 760;
      var proof = intro.querySelector('.proof'), room = wide ? intro.offsetTop + proof.offsetTop - top - 24 : free;
      R = wide ? Math.min(room * .485, W * .24) : Math.min(free * .45, W * .4);
      GX = wide ? intro.offsetLeft + proof.offsetLeft + proof.offsetWidth / 2 : W / 2; GY = top + room * (wide ? .5 : .49);
      // sample the word on an even grid
      var o = document.createElement('canvas'), oh = Math.max(60, Math.floor(free)), ow = Math.floor(W); o.width = ow; o.height = oh;
      var c = o.getContext('2d'), size = Math.min(W * (wide ? .27 : .34), free * .8), cx = W / 2;
      c.font = '800 ' + size + 'px "Schibsted Grotesk", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Harsh', cx, oh * .52);
      var px = c.getImageData(0, 0, ow, oh).data, step = Math.max(4, size / 29), word = [];
      for (var b = step / 2; b < oh; b += step) for (var a = step / 2; a < ow; a += step) if (px[(Math.floor(b) * ow + Math.floor(a)) * 4 + 3] > 128) word.push([a, b + top]);
      seed = 21;
      dots = land.map(function (v, i) {
        var w = word[Math.floor(i * word.length / land.length)] || [W / 2, H / 3];
        return { v: v, wx: w[0], wy: w[1], ax: rnd() * W, ay: rnd() * (top + free), p: rnd() * TAU, late: rnd(), hot: rnd() > .86, s: step * .36 };
      });
    }

    function draw(t) {
      if (!W || !H) return;
      if (!start) start = t;
      var s = calm ? 99 : (t - start) / 1000;
      x.clearRect(0, 0, W, H);
      var globeIn = ease((s - 5.4) / 2), theta = -118 * DEG + (calm ? 0 : Math.max(0, s - 7) * TAU / 80);
      var m = E.model(theta, -.05, -.25);
      if (globeIn > 0) {                                                   // a faint edge so the sea reads as sea
        x.globalAlpha = globeIn; x.fillStyle = '#dbe4eb'; x.beginPath(); x.arc(GX, GY, R * 1.03, 0, TAU); x.fill(); x.globalAlpha = 1;
      }
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i], k = ease((s - .4 - d.wx / W * 1.5) / 1.1), g = ease((s - 5 - d.late * 1.1) / 1.5);
        var wob = (1 - k) * 14, px = d.ax + (d.wx - d.ax) * k + Math.sin(s * 1.4 + d.p) * wob, py = d.ay + (d.wy - d.ay) * k + Math.cos(s * 1.2 + d.p) * wob;
        var size = d.s * (.6 + .4 * k), alpha = .35 + .65 * k, hot = d.hot && g < .5;
        if (g > 0) {
          var v = E.apply(m, d.v), face = Math.max(0, Math.min(1, v[2] / .25));
          px += (GX + v[0] * R - px) * g; py += (GY - v[1] * R - py) * g;
          size += (R * .0125 * (.55 + .45 * face) - size) * g; alpha += (face - alpha) * g;
        }
        if (alpha < .02) continue;
        x.globalAlpha = alpha; x.fillStyle = hot ? '#e2461a' : '#14202b';
        x.beginPath(); x.arc(px, py, size, 0, TAU); x.fill();
      }
      if (globeIn >= 1) {
        x.font = '600 15px "Schibsted Grotesk", system-ui, sans-serif'; x.textBaseline = 'middle';
        var a = calm ? 1 : ease((s - 7.4) / .8);
        PLACES.forEach(function (p) {
          var v = E.apply(m, p.v), f = Math.max(0, Math.min(1, v[2] / .3)) * a; if (f <= 0) return;
          var X = GX + v[0] * R, Y = GY - v[1] * R, tw = x.measureText(p.name).width, right = X + 16 + tw < W - 8;
          x.globalAlpha = f; x.fillStyle = '#e2461a'; x.beginPath(); x.arc(X, Y, Math.max(4.5, R * .024), 0, TAU); x.fill();
          var lx = right ? X + 12 : X - 12 - tw; if (p.below) Y += 23;
          x.fillStyle = '#e9eef2e6'; x.fillRect(lx - 4, Y - 11, tw + 8, 22); x.fillStyle = '#14202b'; x.fillText(p.name, lx, Y + 1);
        });
      }
      x.globalAlpha = 1;
    }
    layout();
    document.fonts.ready.then(function () { layout(); if (calm) draw(0); });
    addEventListener('resize', function () { layout(); if (calm) draw(0); });
    if (calm) draw(0); else whileVisible(cv, draw);
  })();

  /* ---------------- 2. the real Earth ---------------- */
  (function () {
    var sec = document.getElementById('earth'), cv = document.getElementById('globe'), space = document.getElementById('space'), sx = space.getContext('2d');
    var pins = document.getElementById('pins'), list = document.getElementById('places');
    var globe = E.create(cv, { day: 'shared/img/world/earth-day-2k.jpg', night: 'shared/img/world/earth-night-2k.jpg' });
    var W, H, dpr, stars, theta = -122 * DEG, pitch = -.08, vel = 0, goal = null, drag = null, last = 0, minute = '';

    PLACES.forEach(function (p) {
      p.fmt = new Intl.DateTimeFormat('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: p.tz });
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<b></b><time></time><small></small>';
      b.querySelector('b').textContent = p.name; b.querySelector('small').textContent = p.note; p.time = b.querySelector('time');
      b.onclick = function () { mark(p); go(p); };
      p.btn = b; list.appendChild(b);
      p.pin = document.createElement('div'); p.pin.className = p.below ? 'pin below' : 'pin'; p.pin.innerHTML = '<span></span>'; p.pin.firstChild.textContent = p.name; pins.appendChild(p.pin);
    });
    function mark(p) { PLACES.forEach(function (q) { q.btn.setAttribute('aria-pressed', String(q === p)); }); }
    function go(p) {
      var t = -p.lon * DEG; goal = { theta: theta + Math.atan2(Math.sin(t - theta), Math.cos(t - theta)), pitch: p.lat * DEG * .7 }; vel = 0;
      if (calm) { theta = goal.theta; pitch = goal.pitch; goal = null; draw(last); }
    }
    function layout() {
      W = sec.clientWidth; H = sec.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
      var wide = W > 760, R = wide ? Math.min(H * .4, W * .27) : Math.min(W * .4, 170), X = wide ? W * .68 : W / 2, Y = wide ? H / 2 : 205;
      space.width = Math.round(W * dpr); space.height = Math.round(H * dpr);
      stars = E.stars(W, H, dpr, .35, .9);
      if (globe.ok) globe.layout(W, H, dpr, R, X, Y);
    }
    function draw(now) {
      var dt = Math.min((now - last) / 1000 || 0, .1), ms = Date.now(); last = now;
      if (goal) {
        var k = 1 - Math.exp(-dt * 3.2); theta += (goal.theta - theta) * k; pitch += (goal.pitch - pitch) * k;
        if (Math.abs(goal.theta - theta) < .002) goal.rest = (goal.rest || 0) + dt;
        if (goal.rest > 6) goal = null;
      } else if (!drag) { theta += dt * ((calm ? 0 : TAU / 110) + vel); vel *= Math.exp(-dt * 2.2); }
      var sun = E.subsolar(ms), se = E.vec(sun.lat, sun.lon), m = E.model(theta, pitch, -.409 * .5);
      sx.setTransform(1, 0, 0, 1, 0, 0); sx.fillStyle = '#04060b'; sx.fillRect(0, 0, space.width, space.height); sx.drawImage(stars, 0, 0);
      if (globe.ok) {
        sx.setTransform(dpr, 0, 0, dpr, 0, 0); E.halo(sx, globe, E.apply(m, se), 1); globe.draw(m, se, 1);
        PLACES.forEach(function (p) {
          var s = globe.project(m, p.v), o = Math.max(0, Math.min(1, s.facing / .18));
          p.pin.style.opacity = o; p.pin.style.transform = 'translate(' + s.x.toFixed(1) + 'px,' + s.y.toFixed(1) + 'px)';
        });
      }
      var mm = String(Math.floor(ms / 60000));
      if (mm !== minute) { minute = mm; PLACES.forEach(function (p) { p.time.textContent = p.fmt.format(ms); }); }
    }
    if (!globe.ok) pins.hidden = true;
    var inside = function (e) { var r = cv.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - globe.CX, e.clientY - r.top - globe.CY) < globe.R; };
    cv.addEventListener('pointerdown', function (e) { if (!inside(e)) return; goal = null; mark(null); vel = 0; drag = { x: e.clientX, y: e.clientY, t: e.timeStamp }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
    cv.addEventListener('pointermove', function (e) {
      if (!drag) { cv.style.cursor = inside(e) ? 'grab' : ''; return; }
      var d = (e.clientX - drag.x) / globe.R, dt = Math.max(e.timeStamp - drag.t, 1) / 1000;
      theta += d; pitch = Math.max(-1.1, Math.min(1.1, pitch + (e.clientY - drag.y) / globe.R));
      vel = Math.max(-5, Math.min(5, vel * .6 + d / dt * .4)); drag = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      if (calm) draw(last);
    });
    var drop = function (e) { if (!drag) return; if (calm || e.timeStamp - drag.t > 90) vel = 0; drag = null; cv.style.cursor = ''; };
    cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
    cv.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: -.2, ArrowRight: .2 }[e.key]; if (!k) return;
      e.preventDefault(); goal = null; mark(null); theta += k; if (calm) draw(last);
    });
    layout(); draw(0);
    addEventListener('resize', function () { layout(); draw(last); });
    if (!calm) whileVisible(sec, draw);
    // fetch the imagery when the section is getting close
    var near = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return; near.disconnect();
      if (globe.ok) globe.load().then(function () { draw(last); }, function () {});
    }, { rootMargin: '900px' });
    near.observe(sec);
  })();
})();
