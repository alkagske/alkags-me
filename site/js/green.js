/* The hundred-acre forest: drawn trees that grow. A landscape at the top, and a forest of the count below. */
(function () {
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seed = 11;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function ease(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return 1 - Math.pow(1 - t, 3); }
  var LEAVES = ['#1E4D2B', '#2C6337', '#3B7A44', '#24572F', '#4E8A4F'];

  /* One tree. kind 0 broad canopy, 1 tall narrow (casuarina), 2 layered (neem), 3 open crown (moringa). */
  function tree(ctx, x, y, h, kind, t, col, sway) {
    var g = ease(t / .45), c = ease((t - .25) / .75);
    if (g <= 0) return;
    var th = h * (kind === 1 ? .32 : .5) * g, tw = Math.max(h * .045, .8);
    var lean = (sway || 0) * h * .04;
    ctx.strokeStyle = '#4A3526'; ctx.lineWidth = tw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x, y - th * .6, x + lean * .6, y - th); ctx.stroke();
    if (c <= 0) return;
    var cx = x + lean, cy = y - th, s = h * c;
    ctx.fillStyle = col;
    function b(ex, ey, rx, ry, rot) { ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, rot || 0, 0, 6.2832); ctx.fill(); }
    if (kind === 0) {
      b(cx, cy - s * .22, s * .3, s * .26); b(cx - s * .22, cy - s * .06, s * .22, s * .18); b(cx + s * .22, cy - s * .06, s * .22, s * .18);
    } else if (kind === 1) {
      ctx.beginPath(); ctx.moveTo(cx, cy - s * .78); ctx.quadraticCurveTo(cx + s * .2, cy - s * .2, cx + s * .16, cy + s * .05);
      ctx.lineTo(cx - s * .16, cy + s * .05); ctx.quadraticCurveTo(cx - s * .2, cy - s * .2, cx, cy - s * .78); ctx.fill();
    } else if (kind === 2) {
      b(cx, cy - s * .34, s * .19, s * .13); b(cx, cy - s * .13, s * .3, s * .15);
    } else {
      b(cx, cy - s * .3, s * .24, s * .2); b(cx - s * .17, cy - s * .12, s * .17, s * .13); b(cx + s * .17, cy - s * .12, s * .17, s * .13);
    }
  }
  function stump(ctx, x, y, h) {
    ctx.strokeStyle = '#A8432A'; ctx.lineWidth = Math.max(h * .06, 1); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h * .22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - h * .12, y); ctx.lineTo(x + h * .12, y); ctx.stroke();
  }
  function fit(cv, w, h) {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.height = h + 'px';
    var ctx = cv.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0); return ctx;
  }
  function whenSeen(el, fn) {
    if (still || !('IntersectionObserver' in window)) return fn(true);
    new IntersectionObserver(function (es, ob) { if (es[0].isIntersecting) { ob.disconnect(); fn(false); } }, { threshold: .2 }).observe(el);
  }

  /* The landscape: a dry horizon that fills with trees, three rows deep. */
  var land = document.getElementById('land');
  if (land && land.getContext) {
    var lb = land.parentElement, lt = [], lctx, lw, lh, t0 = 0, run = false, visible = true;
    var counter = document.getElementById('gr-num'), TARGET = +(counter && counter.dataset.to) || 0;
    function plant() {
      lt = []; seed = 23;
      var rows = [{ n: 30, y: .7, h: .1, a: .45 }, { n: 22, y: .8, h: .15, a: .72 }, { n: 15, y: .95, h: .22, a: 1 }];
      rows.forEach(function (r, ri) {
        for (var i = 0; i < r.n; i++) {
          lt.push({ x: (i + .2 + rnd() * .6) / r.n, y: r.y + (rnd() - .5) * .03, h: r.h * (.75 + rnd() * .5), k: (rnd() * 4) | 0,
            c: LEAVES[(rnd() * LEAVES.length) | 0], a: r.a, d: ri * .35 + rnd() * 2.2, p: rnd() * 6.28 });
        }
      });
    }
    function size() { lw = lb.clientWidth; lh = lb.clientHeight; lctx = fit(land, lw, lh); }
    function frame(now) {
      if (!t0) t0 = now;
      var s = still ? 99 : (now - t0) / 1000, ctx = lctx, grown = 0;
      ctx.clearRect(0, 0, lw, lh);
      var p = Math.min(s / 4.2, 1);
      ctx.fillStyle = 'rgba(201,167,122,' + (.55 - p * .35) + ')';
      ctx.fillRect(0, lh * .68, lw, lh * .4);
      ctx.fillStyle = 'rgba(30,77,43,' + (p * .14) + ')';
      ctx.fillRect(0, lh * .68, lw, lh * .4);
      ctx.strokeStyle = '#141414'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, lh * .68); ctx.lineTo(lw, lh * .68); ctx.stroke();
      for (var i = 0; i < lt.length; i++) {
        var o = lt[i], t = (s - o.d) / 1.4;
        if (t >= 1) grown++;
        ctx.globalAlpha = o.a;
        tree(ctx, o.x * lw, o.y * lh, o.h * Math.min(lh, lw * .9), o.k, t, o.c, still ? 0 : Math.sin(s * 1.2 + o.p) * ease(t - 1));
      }
      ctx.globalAlpha = 1;
      if (counter) counter.textContent = Math.round(TARGET * ease(still ? 1 : s / 3.6)).toLocaleString('en-GB');
      if (!still && visible) requestAnimationFrame(frame); else run = false;
    }
    function go() { if (!run) { run = true; requestAnimationFrame(frame); } }
    plant(); size(); land.hidden = false;
    if (counter && !still) counter.textContent = '0';
    go();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) go(); }).observe(land);
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); go(); }, 150); });
  }

  /* The forest of the count: one drawn tree for every ten planted. */
  var fc = document.getElementById('field');
  if (fc && fc.getContext) {
    var fb = fc.parentElement, TOTAL = +fc.dataset.total, PL = +fc.dataset.planted, LO = +fc.dataset.lost;
    var cells = [], fctx, cols, cw, fw, start = 0, done = false;
    seed = 5;
    var lostAt = {}; var nl = 0; while (nl < LO) { var k = (rnd() * PL) | 0; if (!lostAt[k]) { lostAt[k] = 1; nl++; } }
    for (var i = 0; i < TOTAL; i++) cells.push({ k: (rnd() * 4) | 0, c: LEAVES[(rnd() * LEAVES.length) | 0], j: rnd(), v: .8 + rnd() * .4 });
    function fsize() {
      fw = fb.clientWidth; cols = fw < 600 ? 40 : 100; cw = fw / cols;
      fctx = fit(fc, fw, Math.ceil(TOTAL / cols) * cw * 1.15); fdraw(done ? 99 : 0);
    }
    function fdraw(s) {
      var ctx = fctx; ctx.clearRect(0, 0, fw, fc.height);
      for (var i = 0; i < TOTAL; i++) {
        var c = i % cols, r = (i / cols) | 0, x = (c + .5) * cw, y = (r + 1) * cw * 1.15 - cw * .12, h = cw * 1.05 * cells[i].v;
        if (i < PL) {
          var t = (s - (i / PL) * 2.2 - cells[i].j * .3) / .7;
          if (lostAt[i]) { if (t > .6) stump(ctx, x, y, h); }
          else tree(ctx, x, y, h, cells[i].k, t, cells[i].c, 0);
        } else {
          ctx.fillStyle = 'rgba(20,20,20,.28)'; ctx.fillRect(x - .9, y - 1.8, 1.8, 1.8);
        }
      }
    }
    function fframe(now) {
      if (!start) start = now;
      var s = (now - start) / 1000; fdraw(s);
      if (s < 3.4) requestAnimationFrame(fframe); else { done = true; fdraw(99); }
    }
    fsize(); fc.hidden = false;
    whenSeen(fc, function (instant) { if (instant) { done = true; fdraw(99); } else requestAnimationFrame(fframe); });
    var ft; window.addEventListener('resize', function () { clearTimeout(ft); ft = setTimeout(fsize, 150); });
  }
  /* The films: silent loops that play only while on screen. With reduced motion, or without the script, they keep their controls and wait. */
  if (!still && 'IntersectionObserver' in window) {
    var vids = document.querySelectorAll('.gr-vid');
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { v.preload = 'auto'; var pr = v.play(); if (pr && pr.catch) pr.catch(function () { v.controls = true; }); }
        else if (!v.paused) v.pause();
      });
    }, { threshold: .25 });
    for (var vi = 0; vi < vids.length; vi++) { vids[vi].controls = false; vo.observe(vids[vi]); }
  }
})();
