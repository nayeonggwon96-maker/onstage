/* Back-to-top button: shows after one screen of scrolling; the ring fills as you go down. */
(function () {
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'to-top';
  btn.setAttribute('aria-label', '맨 위로');
  btn.innerHTML =
    '<svg class="to-top__ring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26"/><circle class="to-top__bar" cx="28" cy="28" r="26" pathLength="100"/></svg>' +
    '<svg class="to-top__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>' +
    '<span class="to-top__txt" aria-hidden="true">TOP</span>';
  document.body.appendChild(btn);

  var bar = btn.querySelector('.to-top__bar');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ticking = false;

  function update() {
    ticking = false;
    var max = document.documentElement.scrollHeight - innerHeight;
    var y = scrollY;
    btn.classList.toggle('is-on', y > innerHeight * 0.8);
    bar.style.strokeDashoffset = String(100 - (max > 0 ? Math.min(1, y / max) * 100 : 0));
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();

  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
    // move keyboard focus back to the top of the page too
    var target = document.querySelector('header a, header button');
    if (target) setTimeout(function () { target.focus({ preventScroll: true }); }, reduce.matches ? 0 : 500);
  });
})();
