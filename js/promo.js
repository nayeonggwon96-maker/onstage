/* =========================================================
   ON·STAGE — Promo band: coupon buttons
   Remembers which coupons this browser has taken (localStorage).
   ========================================================= */
(function () {
  'use strict';
  var root = document.querySelector('[data-promo]');
  if (!root) return;
  var KEY = 'onstage-coupons';
  var taken = {};
  try { taken = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { taken = {}; }

  function mark(btn) {
    btn.setAttribute('aria-pressed', 'true');
    btn.querySelector('span').textContent = '받기 완료 ✓';
  }
  root.querySelectorAll('[data-coupon]').forEach(function (btn) {
    var id = btn.getAttribute('data-coupon');
    if (taken[id]) mark(btn);
    btn.addEventListener('click', function () {
      if (taken[id]) return;
      taken[id] = true;
      try { localStorage.setItem(KEY, JSON.stringify(taken)); } catch (e) {}
      mark(btn);
    });
  });
})();
