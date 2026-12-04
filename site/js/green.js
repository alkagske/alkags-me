/* The forest field: one mark for every tree in the 50,000-tree plan. */
(function () {
  var field = document.getElementById('field');
  if (!field || !field.getContext) return;
  var box = field.parentElement;
  var TOTAL = +field.dataset.total, PLANTED = +field.dataset.planted, LOST = +field.dataset.lost;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var shown = still ? PLANTED : 0, raf = 0, started = false;
  // Lost trees are scattered through the planted ones, the same way every time.
  var lost = new Uint8Array(PLANTED), seed = 7, n = 0;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  while (n < LOST) { var k = Math.floor(rnd() * PLANTED); if (!lost[k]) { lost[k] = 1; n++; } }
  var jx = new Float32Array(TOTAL), jy = new Float32Array(TOTAL);
  for (var i = 0; i < TOTAL; i++) { jx[i] = rnd() - .5; jy[i] = rnd() - .5; }
  var cols, rows, step, dpr, ctx = field.getContext('2d');

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = box.clientWidth;
    cols = w < 600 ? 160 : 400;
    rows = Math.ceil(TOTAL / cols);
    step = w / cols;
    field.style.height = Math.round(rows * step) + 'px';
    field.width = Math.round(w * dpr); field.height = Math.round(rows * step * dpr);
    draw();
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, field.width, field.height);
    var r = Math.max(step * .36, .8);
    for (var i = 0; i < TOTAL; i++) {
      var c = i % cols, ro = (i / cols) | 0;
      var x = (c + .5 + jx[i] * .35) * step, y = (ro + .5 + jy[i] * .35) * step;
      if (i < shown) {
        if (lost[i]) { ctx.fillStyle = '#A8432A'; ctx.fillRect(x - r * .55, y - r * .55, r * 1.1, r * 1.1); }
        else { ctx.fillStyle = '#1E4D2B'; ctx.beginPath(); ctx.arc(x, y, r * 1.15, 0, 6.2832); ctx.fill(); }
      } else {
        ctx.fillStyle = 'rgba(20,20,20,.34)'; ctx.fillRect(x - .6, y - .6, 1.2, 1.2);
      }
    }
  }
  function grow() {
    shown = Math.min(PLANTED, shown + Math.ceil(PLANTED / 90));
    draw();
    if (shown < PLANTED) raf = requestAnimationFrame(grow);
  }
  size();
  var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(size, 150); });
  if (!still && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es, ob) {
      if (es[0].isIntersecting && !started) { started = true; ob.disconnect(); raf = requestAnimationFrame(grow); }
    }, { threshold: .15 }).observe(field);
  } else { shown = PLANTED; draw(); }
  field.hidden = false;
})();
