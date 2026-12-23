/* =========================================================
   ON·STAGE — Intro 3D gallery
   Posters hang on a rounded U-shaped gallery (left wall → back wall → right wall)
   and travel along the walls when dragged. Clicking a poster opens its detail.
   ========================================================= */
(function () {
  'use strict';

  var SHOWS = window.ONSTAGE_SHOWS || [];
  var GENRES = window.ONSTAGE_GENRES || {};
  var root = document.querySelector('[data-intro]');
  if (!root || !SHOWS.length) return;

  /* ---------- room geometry (px, world space) ---------- */
  var K = 1.22;                      // poster display scale
  var HW = 149 * K;                  // half poster width
  var W = 850;                       // half room width
  var B = -(parseFloat(getComputedStyle(root.querySelector('[data-world]')).getPropertyValue('--depth')) || 740);   // back wall z (--depth in css/intro.css)
  var R = 450;                       // corner radius
  var A = W - R;                     // half length of the straight back wall
  var L = Math.PI * R / 2;           // corner arc length
  var GAP = 480;                     // distance between posters along the wall
  var SP = 300;                      // drag px per poster
  var SAG = R - Math.sqrt(R * R - HW * HW);
  var START = 4;                     // index shown first (뮤지컬 1위)
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // position on the wall path: u = distance from back-wall centre (negative = left)
  function place(u, inset) {
    inset = inset || 0;
    var au = Math.abs(u), sg = u < 0 ? -1 : 1, r = R - inset;
    if (au <= A) return { x: u, z: B + inset, phi: 0 };
    if (au <= A + L) {
      var t = (au - A) / R;
      return { x: sg * (A + r * Math.sin(t)), z: (B + R) - r * Math.cos(t), phi: -sg * t };
    }
    return { x: sg * (W - inset), z: (B + R) + (au - A - L), phi: -sg * Math.PI / 2 };
  }
  function deg(r) { return (r * 180 / Math.PI).toFixed(2); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  var world = root.querySelector('[data-world]');

  /* ---------- curved corners ---------- */
  for (var k = 0; k < 10; k++) {
    var t = (k + 0.5) * (Math.PI / 2) / 10;
    [-1, 1].forEach(function (sg) {
      var el = document.createElement('div');
      el.className = 'room-strip';
      el.setAttribute('aria-hidden', 'true');
      var x = sg * (A + R * Math.sin(t)), z = (B + R) - R * Math.cos(t), dark = (0.02 + t * 0.05).toFixed(3);
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,' + z.toFixed(1) + 'px) rotateY(' + deg(-sg * t) + 'deg)';
      el.style.backgroundColor = '#8FB6DA';   // sky-blue corners on both sides
      el.style.backgroundImage = 'linear-gradient(rgba(0,0,0,' + dark + '), rgba(0,0,0,' + dark + ')), ' +
        'linear-gradient(0deg, rgba(10,10,20,.45) 0%, rgba(10,10,20,.1) 18%, rgba(10,10,20,0) 40%, rgba(10,10,20,0) 80%, rgba(10,10,20,.35) 100%)';
      world.appendChild(el);
    });
  }

  /* ---------- light washes: a soft scallop under every track spot ---------- */
  [-3, -2, -1, 0, 1, 2, 3].forEach(function (k) {
    var u = k * GAP, au = Math.abs(u), q = place(u, 3);
    var onArc = au > A && au < A + L, dark = u > A;   // right side is the charcoal wall
    var w = onArc ? 300 : 620;
    var el = document.createElement('div');
    el.className = 'room-wash';
    el.setAttribute('aria-hidden', 'true');
    el.style.width = w + 'px'; el.style.marginLeft = (-w / 2) + 'px';
    el.style.transform = 'translate3d(' + q.x.toFixed(1) + 'px,0,' + q.z.toFixed(1) + 'px) rotateY(' + deg(q.phi) + 'deg)';
    // flash-lit spot pools: stronger on the dark back wall
    el.style.background = 'radial-gradient(ellipse 46% 60% at 50% 32%, ' +
      (au > A ? 'rgba(255,246,220,.32)' : 'rgba(255,240,205,.26)') + ' 0%, rgba(255,240,205,0) 100%)';
    world.appendChild(el);
  });

  /* ---------- track fixtures ---------- */
  [-3, -2, -1, 0, 1, 2, 3].forEach(function (k) {
    var q = place(k * GAP, 90);
    var el = document.createElement('div');
    el.className = 'room-fixture';
    el.setAttribute('aria-hidden', 'true');
    el.style.transform = 'translate3d(' + q.x.toFixed(1) + 'px,0,' + q.z.toFixed(1) + 'px) rotateY(' + deg(q.phi) + 'deg) rotateX(-22deg)';
    world.appendChild(el);
  });

  /* ---------- posters ---------- */
  var posters = SHOWS.map(function (s, i) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'poster';
    btn.setAttribute('aria-label', s.genre + ' 랭킹 ' + s.rank + '위 ' + s.title + ' 상세 보기');
    var img = document.createElement('img');
    img.src = s.img; img.alt = ''; img.draggable = false; img.decoding = 'async';
    var label = document.createElement('span');
    label.className = 'poster__label';
    label.setAttribute('aria-hidden', 'true');
    label.innerHTML = '<i></i><span></span><span></span>';
    label.style.setProperty('--g', GENRES[s.genre] || '#4D96C4');
    label.children[1].textContent = pad(i + 1);
    label.children[2].textContent = s.genre + ' — RANK ' + s.rank;
    btn.appendChild(img); btn.appendChild(label);
    btn.addEventListener('mouseenter', function () { state.hover = i; });
    btn.addEventListener('mouseleave', function () { if (state.hover === i) state.hover = -1; });
    btn.addEventListener('focus', function () { state.hover = i; go(i); });
    btn.addEventListener('blur', function () { if (state.hover === i) state.hover = -1; });
    btn.addEventListener('click', function () { if (state.moved) return; go(i); openDetail(i); });
    world.appendChild(btn);
    return { el: btn, label: label, hv: 0 };
  });

  /* ---------- state ---------- */
  var state = { cur: START, target: START, mx: 0, my: 0, tmx: 0, tmy: 0, hover: -1, drag: null, moved: false, act: -1 };
  var n = SHOWS.length;

  function clampT(t, soft) {
    var max = n - 1;
    if (!soft) return clamp(t, 0, max);
    if (t < 0) return t * 0.3;
    if (t > max) return max + (t - max) * 0.3;
    return t;
  }
  function go(i) { state.target = clampT(Math.round(i)); }

  /* ---------- UI refs ---------- */
  var q$ = function (sel) { return root.querySelector(sel); };
  var ui = {
    counter: q$('[data-counter]'), total: q$('[data-total]'), progress: q$('[data-progress]'),
    capNo: q$('[data-cap-no]'), capRank: q$('[data-cap-rank]'), capTitle: q$('[data-cap-title]'),
    capDate: q$('[data-cap-date]'), capVenue: q$('[data-cap-venue]'), camera: q$('[data-camera]')
  };
  ui.total.textContent = pad(n);
  ui.progress.style.width = (100 / n) + '%';

  /* ---------- render loop ---------- */
  function frame() {
    var k = reduceMotion ? 1 : (state.drag ? 0.32 : 0.11);
    state.cur += (state.target - state.cur) * k;
    if (Math.abs(state.target - state.cur) < 0.0005) state.cur = state.target;
    state.mx += (state.tmx - state.mx) * 0.08;
    state.my += (state.tmy - state.my) * 0.08;

    world.style.transform = 'rotateY(' + (state.mx * -2).toFixed(2) + 'deg) rotateX(' + (state.my * 1.2).toFixed(2) + 'deg)';

    var cur = state.cur;
    posters.forEach(function (p, i) {
      p.hv += ((i === state.hover && !state.drag ? 1 : 0) - p.hv) * (reduceMotion ? 1 : 0.16);
      var h = p.hv, d = i - cur, ad = Math.abs(d);
      var u = d * GAP, au = Math.abs(u);
      var onArc = Math.max(0, Math.min(au + HW, A + L) - Math.max(au - HW, A)) / (2 * HW);
      var off = 10 + (SAG + 4) * Math.min(1, onArc * 2) + 15 * Math.max(0, 1 - ad) + 45 * h;
      var q = place(u);
      var x = q.x + Math.sin(q.phi) * off, z = q.z + Math.cos(q.phi) * off;
      var sc = K * (1 + Math.max(0, 1 - ad) * 0.1 + h * 0.05);
      var near = z > -150 ? Math.max(0, 1 - (z + 150) / 250) : 1;
      var st = p.el.style;
      st.transform = 'translate3d(' + x.toFixed(1) + 'px,' + (-h * 10).toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotateY(' + deg(q.phi) + 'deg) scale(' + sc.toFixed(3) + ')';
      st.opacity = near.toFixed(3);
      st.visibility = near > 0 ? 'visible' : 'hidden';
      p.label.style.opacity = Math.max(0, 1 - ad * 0.75).toFixed(2);
      st.filter = 'brightness(' + (1 - Math.min(ad, 3) * 0.05 + h * 0.04).toFixed(3) + ')';
      st.boxShadow = '0 ' + (16 + h * 22).toFixed(0) + 'px ' + (30 + h * 36).toFixed(0) + 'px rgba(0,0,0,' + (0.45 + h * 0.15).toFixed(2) + ')';
    });


    ui.progress.style.left = (clamp(cur, 0, n - 1) * 100 / n) + '%';
    var act = clamp(Math.round(cur), 0, n - 1);
    if (act !== state.act) { state.act = act; updateCaption(act); }

    requestAnimationFrame(frame);
  }

  function updateCaption(i) {
    // an index into ONSTAGE_SHOWS, or a show object (calendar-only shows)
    var s = typeof i === 'object' ? i : SHOWS[i];
    ui.counter.textContent = pad(i + 1);
    ui.capNo.textContent = 'No.' + pad(i + 1) + ' — ' + s.genre;
    ui.capRank.textContent = 'RANK ' + s.rank;
    ui.capRank.style.setProperty('--g', GENRES[s.genre] || '#DB532D');
    // 〈…〉 in its own span so a long title breaks before it
    ui.capTitle.textContent = '';
    s.title.split(/(〈.*〉)/).forEach(function (part) {
      if (!part) return;
      var node = document.createTextNode(part);
      if (part.charAt(0) === '〈') { var sp = document.createElement('span'); sp.appendChild(node); node = sp; }
      ui.capTitle.appendChild(node);
    });
    ui.capDate.textContent = s.date;
    ui.capVenue.textContent = s.venue;
  }

  /* ---------- pointer: drag along the walls ---------- */
  var detail = document.querySelector('[data-detail]');
  root.addEventListener('pointerdown', function (e) {
    if (!detail.hidden || (e.button && e.button !== 0)) return;
    if (e.target.closest('a, button:not(.poster), .intro__header, .intro__controls, .intro__caption')) return;
    state.drag = { x: e.clientX, start: state.target, lx: e.clientX, lt: performance.now(), v: 0 };
    state.moved = false;
  });
  root.addEventListener('pointermove', function (e) {
    var r = root.getBoundingClientRect();
    state.tmx = (e.clientX - r.left) / r.width - 0.5;
    state.tmy = (e.clientY - r.top) / r.height - 0.5;
    if (!state.drag) return;
    var dx = e.clientX - state.drag.x;
    if (Math.abs(dx) > 6) { state.moved = true; root.classList.add('is-dragging'); }
    state.target = clampT(state.drag.start - dx / SP, true);
    var now = performance.now(), dt = now - state.drag.lt;
    if (dt > 0) state.drag.v = state.drag.v * 0.4 + ((e.clientX - state.drag.lx) / dt) * 0.6;
    state.drag.lx = e.clientX; state.drag.lt = now;
  });
  function endDrag() {
    root.classList.remove('is-dragging');
    if (!state.drag) return;
    var v = state.drag.v; state.drag = null;
    go(state.target - (v * 180) / SP);
  }
  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);
  root.addEventListener('pointerleave', function () {
    state.tmx = 0; state.tmy = 0; state.hover = -1; endDrag();
  });

  // horizontal trackpad swipe
  var wheelTimer;
  root.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    state.target = clampT(state.target + e.deltaX / 380, true);
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(function () { go(state.target); }, 140);
  }, { passive: false });

  q$('[data-prev]').addEventListener('click', function () { go(state.target - 1); });
  q$('[data-next]').addEventListener('click', function () { go(state.target + 1); });
  q$('[data-open-current]').addEventListener('click', function () { openDetail(state.act); });

  /* ---------- detail dialog ---------- */
  var lastFocus = null;
  var d$ = function (sel) { return detail.querySelector(sel); };
  // lowest to highest seat price (js/prices.js); the full list is on show.html
  function priceText(id) {
    if (id === '26017076') return '추첨(로터리) 응모로만 판매';
    var p = ((window.ONSTAGE_PRICES || {})[id] || []).map(function (r) { return r[1]; });
    if (!p.length) return '가격 정보가 아직 없어요';
    var lo = Math.min.apply(null, p), hi = Math.max.apply(null, p);
    function won(n) { return n.toLocaleString('ko-KR') + '원'; }
    return lo === hi ? won(lo) : won(lo) + ' ~ ' + won(hi);
  }
  function openDetail(i) {
    // an index into ONSTAGE_SHOWS, or a show object (calendar-only shows)
    var s = typeof i === 'object' ? i : SHOWS[i];
    lastFocus = document.activeElement;
    d$('[data-d-wall]').style.background = s.wall;
    d$('[data-d-img]').src = s.img;
    d$('[data-d-img]').alt = s.title + ' 포스터';
    d$('[data-d-meta]').textContent = typeof i === 'object'
      ? 'PROGRAMME — ' + s.genre
      : 'No.' + pad(i + 1) + ' — ' + s.genre + ' · RANK ' + s.rank;
    d$('[data-d-title]').textContent = s.title;
    d$('[data-d-en]').textContent = s.en;
    d$('[data-d-date]').textContent = s.date;
    d$('[data-d-venue]').textContent = s.venue;
    d$('[data-d-price]').textContent = priceText(s.id);
    d$('[data-d-url]').href = 'https://nol.yanolja.com/ticket/products/' + s.id;
    var book = d$('[data-d-book]'); if (book) book.href = 'booking.html?id=' + encodeURIComponent(s.id);
    var page = d$('[data-d-page]'); if (page) page.href = 'show.html?id=' + encodeURIComponent(s.id);
    var like = d$('[data-like]');
    if (like) { like.setAttribute('data-like', s.id); if (window.ONSTAGE_STORE) window.ONSTAGE_STORE.paintLike(like); }
    detail.hidden = false;
    d$('[data-close]').focus();
  }
  function closeDetail() {
    detail.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  d$('[data-close]').addEventListener('click', closeDetail);
  detail.addEventListener('click', function (e) { if (e.target === detail) closeDetail(); });
  detail.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeDetail(); return; }
    if (e.key !== 'Tab') return;
    var f = detail.querySelectorAll('a[href], button');
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  window.ONSTAGE_openDetail = openDetail;

  /* ---------- scroll: the room recedes as the next section rises ---------- */
  var fades = root.querySelectorAll('[data-fade]');
  var ticking = false;
  /* ---------- fit the 1440×900 stage to the browser window ---------- */
  var fitScale = 1;
  function fit() {
    var w = root.clientWidth, h = root.clientHeight;
    // fill the height; on very wide windows grow further so the walls still reach the edges
    fitScale = Math.max(h / 900, w / 1700);
    onScroll();
  }
  window.addEventListener('resize', fit);

  function onScroll() {
    ticking = false;
    var p = clamp(window.scrollY / root.offsetHeight, 0, 1);
    var lift = reduceMotion ? 0 : p;
    ui.camera.style.transform = 'translateY(' + (lift * 90).toFixed(1) + 'px) scale(' + (fitScale * (1 - lift * 0.05)).toFixed(4) + ')';
    var o = (1 - p * 2.2).toFixed(3);
    for (var f = 0; f < fades.length; f++) fades[f].style.opacity = Math.max(0, o);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  updateCaption(START);
  fit();
  requestAnimationFrame(frame);
})();
