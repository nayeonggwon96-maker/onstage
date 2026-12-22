/* =========================================================
   ON·STAGE — GENRES (horizontal film strip)
   Builds six genre rooms from ONSTAGE_SHOWS. On wide screens the
   section pins and vertical scrolling moves the strip sideways;
   the tabs jump to a room. Genre links anywhere on the page
   (#musical, #play …) scroll to their room.
   ========================================================= */
(function () {
  'use strict';

  var SHOWS = window.ONSTAGE_SHOWS || [];
  var root = document.querySelector('[data-genres]');
  if (!root || !SHOWS.length) return;

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = window.matchMedia('(max-width: 900px)');

  // genre → anchor, English name, accent (light enough to read on the dark band)
  var ROOMS = [
    { g: '뮤지컬', id: 'musical', en: 'MUSICAL', a: '#E8973A' },
    { g: '연극', id: 'play', en: 'PLAY', a: '#F3EFD8' },
    { g: '콘서트', id: 'concert', en: 'CONCERT', a: '#E4D869' },
    { g: '클래식·무용', id: 'classic', en: 'CLASSIC & DANCE', a: '#9EC4E8' },
    { g: '전시', id: 'exhibition', en: 'EXHIBITION', a: '#B9D4EC' },
    { g: '아동·가족', id: 'kids', en: 'FAMILY', a: '#EBE192' }
  ];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- build ---------- */
  var track = root.querySelector('[data-genre-track]');
  var html = '<div class="g-lead"><b>6<br>ROOMS</b>뮤지컬부터 아동·가족까지, 장르마다 하나의 방을 열었어요. 각 방에는 그 장르의 랭킹 1·2위 무대가 걸려 있어요.<small>SCROLL ↓ OR DRAG ← TO WALK THROUGH</small></div>';
  ROOMS.forEach(function (r, k) {
    var list = SHOWS.map(function (s, i) { return { s: s, i: i }; })
      .filter(function (x) { return x.s.genre === r.g; })
      .sort(function (a, b) { return a.s.rank - b.s.rank; });
    html += '<article class="g-room" data-room="' + k + '" style="--a:' + r.a + '" aria-label="' + r.g + '">' +
      '<div class="g-room__head">' +
        '<div class="g-room__no">ROOM ' + pad(k + 1) + ' / ' + pad(ROOMS.length) + '</div>' +
        '<div class="g-room__en">' + r.en + '</div>' +
        '<h3 class="g-room__ko">' + r.g + '</h3>' +
        '<div class="g-room__count">' + pad(list.length) + ' SHOWS · TOP ' + list.length + '</div>' +
        '<a class="g-room__all" href="search.html?genre=' + encodeURIComponent(r.g) + '">' + r.g + ' 전체 보기 →</a>' +
      '</div><div class="g-room__shows">' +
      list.map(function (x, n) {
        var s = x.s;
        return '<div class="g-show g-show--' + (n === 0 ? 1 : 2) + '">' +
          '<button type="button" class="g-show__poster" data-i="' + x.i + '" aria-label="' + esc(s.title) + ' 상세 정보 보기">' +
            '<span class="g-show__frame"><img src="' + s.img + '" alt="" loading="lazy" draggable="false"></span></button>' +
          '<div class="g-show__meta mono"><b>RANK ' + s.rank + '</b><span>' + esc(s.en) + '</span></div>' +
          '<h4 class="g-show__title">' + esc(s.title) + '</h4>' +
          '<div class="g-show__facts">' + esc(s.date) + '<br>' + esc(s.venue) + '</div>' +
          '<div class="g-show__actions"><a class="g-show__book" href="booking.html?id=' + encodeURIComponent(s.id) + '">예매하기</a><button type="button" class="g-show__more" data-i="' + x.i + '">상세</button></div>' +
        '</div>';
      }).join('') + '</div></article>';
  });
  html += '<div class="g-end"><p>보고 싶은 무대를 찾았다면,<br>날짜를 골라 볼까요?</p><a href="#programme">날짜별 공연 일정 <span aria-hidden="true">↓</span></a></div>';
  track.innerHTML = html;

  track.addEventListener('click', function (e) {
    var b = e.target.closest('[data-i]');
    if (b && window.ONSTAGE_openDetail) window.ONSTAGE_openDetail(+b.getAttribute('data-i'));
  });

  /* ---------- tabs ---------- */
  var tabs = root.querySelector('[data-genre-tabs]');
  tabs.innerHTML = ROOMS.map(function (r, k) {
    return '<li><button type="button" data-k="' + k + '" style="--a:' + r.a + '" aria-current="false">' + r.g + '</button></li>';
  }).join('');
  var tabBtns = [].slice.call(tabs.querySelectorAll('button'));
  var rooms = [].slice.call(track.querySelectorAll('.g-room'));
  var progress = root.querySelector('[data-genre-progress]');
  var viewport = root.querySelector('.genres__viewport');

  /* ---------- pin + sideways scroll ---------- */
  var dist = 0;   // how far the strip travels, px
  function layout() {
    if (narrow.matches) { root.style.height = ''; dist = 0; return update(); }
    dist = Math.max(0, track.scrollWidth - window.innerWidth);
    root.style.height = (dist + window.innerHeight) + 'px';
    update();
  }
  function progressNow() {
    if (narrow.matches) {
      var max = viewport.scrollWidth - viewport.clientWidth;
      return max > 0 ? viewport.scrollLeft / max : 0;
    }
    var r = root.getBoundingClientRect();
    return dist > 0 ? Math.max(0, Math.min(1, -r.top / dist)) : 0;
  }
  var active = -1;
  function update() {
    var p = progressNow();
    if (!narrow.matches) track.style.transform = 'translateX(' + (-p * dist).toFixed(1) + 'px)';
    progress.style.width = (p * 100).toFixed(1) + '%';
    // the room whose left edge is nearest the left third of the screen is "current"
    var x = p * dist + window.innerWidth * 0.33, k = 0;
    if (narrow.matches) x = viewport.scrollLeft + 40;
    rooms.forEach(function (el, j) { if (el.offsetLeft <= x) k = j; });
    if (k !== active) {
      active = k;
      tabBtns.forEach(function (b, j) { b.setAttribute('aria-current', j === k ? 'true' : 'false'); });
    }
  }

  // scroll position that puts room k at the left of the screen
  function goRoom(k) {
    var el = rooms[k];
    if (narrow.matches) {
      viewport.scrollTo({ left: el.offsetLeft - 20, behavior: reduceMotion ? 'auto' : 'smooth' });
      root.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      return;
    }
    var top = root.getBoundingClientRect().top + window.scrollY;
    var off = Math.max(0, Math.min(dist, el.offsetLeft - 40));
    window.scrollTo({ top: top + off, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) goRoom(+b.getAttribute('data-k')); });

  // genre links elsewhere on the page (#musical, #play …) open their room
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href').slice(1);
    for (var k = 0; k < ROOMS.length; k++) {
      if (ROOMS[k].id === id) { e.preventDefault(); goRoom(k); return; }
    }
  });

  /* ---------- drag with the mouse to slide the strip ----------
     Wide screens: the strip follows the page scroll, so dragging moves the
     page (1px of drag = 1px of strip). Narrow screens: it moves the row.
     Touch keeps its native swipe; only mouse/pen drags are handled here. */
  var drag = null, glide = 0, justDragged = false;
  function scrollPos() { return narrow.matches ? viewport.scrollLeft : window.scrollY; }
  function setPos(v) {
    if (narrow.matches) { viewport.scrollLeft = v; return; }
    var top = root.getBoundingClientRect().top + window.scrollY;
    v = Math.max(top, Math.min(top + dist, v));          // stay inside the strip while dragging
    window.scrollTo({ top: v, behavior: 'instant' });
  }
  viewport.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    if (e.target.closest('a')) return;                  // links keep working normally
    cancelAnimationFrame(glide);
    drag = { x: e.clientX, start: scrollPos(), lx: e.clientX, lt: performance.now(), v: 0, moved: false };
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; root.classList.add('is-dragging'); }
    if (!drag.moved) return;
    e.preventDefault();
    setPos(drag.start - dx);
    var now = performance.now(), dt = now - drag.lt;
    if (dt > 0) drag.v = drag.v * 0.5 + ((e.clientX - drag.lx) / dt) * 0.5;
    drag.lx = e.clientX; drag.lt = now;
  });
  function endDrag() {
    if (!drag) return;
    var d = drag; drag = null;
    root.classList.remove('is-dragging');
    if (!d.moved) return;
    justDragged = true; setTimeout(function () { justDragged = false; }, 0);
    // let it glide a little after release
    var v = -d.v * 16;                                   // px per frame
    if (reduceMotion || Math.abs(v) < 1) return;
    (function step() {
      v *= 0.92;
      if (Math.abs(v) < 0.5) return;
      setPos(scrollPos() + v);
      glide = requestAnimationFrame(step);
    })();
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  // a drag must not count as a click on a poster or button
  track.addEventListener('click', function (e) { if (justDragged) { e.preventDefault(); e.stopPropagation(); } }, true);
  viewport.addEventListener('dragstart', function (e) { e.preventDefault(); });
  // a sideways swipe on a trackpad moves the strip too
  viewport.addEventListener('wheel', function (e) {
    if (narrow.matches || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    setPos(scrollPos() + e.deltaX);
  }, { passive: false });

  var ticking = false;
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; update(); }); } }, { passive: true });
  viewport.addEventListener('scroll', function () { if (narrow.matches) update(); }, { passive: true });
  window.addEventListener('resize', layout);
  window.addEventListener('load', layout);   // posters change the strip width once loaded
  layout();
})();
