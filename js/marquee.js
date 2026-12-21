/* =========================================================
   ON·STAGE — wavy marquee band between the hero and FEATURED.
   Fills the textPath with a repeated phrase and slides it along
   the wave. Still when the user prefers reduced motion.
   ========================================================= */
(function () {
  'use strict';
  var tp = document.querySelector('[data-marquee]');
  if (!tp) return;
  var PHRASE = [['ON STAGE', ''], ['무대 위로, 지금', 'k'], ['2026—27 WINTER SEASON', ''], ['오늘 밤의 공연', 'k']];
  var STAR = '  ★  ';

  function addUnit() {
    PHRASE.forEach(function (p) {
      var t = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      if (p[1]) t.setAttribute('class', p[1]);
      t.textContent = p[0] + STAR;
      tp.appendChild(t);
    });
  }
  addUnit();

  function start() {
    var unit = tp.getComputedTextLength();
    if (!unit) return;
    var path = document.getElementById('marquee-path');
    var need = path.getTotalLength() + unit;
    while (tp.getComputedTextLength() < need) addUnit();
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tp.setAttribute('startOffset', 1680 - unit);   // first word just at the left edge
      return;
    }
    var speed = 0.045; // px per ms
    var t0 = performance.now();
    (function tick(now) {
      // move rightward by one unit, then wrap; the left part of the path is off-screen
      var off = ((now - t0) * speed) % unit;
      tp.setAttribute('startOffset', (1680 - unit + off).toFixed(1));
      requestAnimationFrame(tick);
    })(t0);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else window.addEventListener('load', start);
})();
