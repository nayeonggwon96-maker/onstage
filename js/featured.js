/* =========================================================
   ON·STAGE — FEATURED SHOWS (cover story)
   The index on the right drives the cover on the left: hovering
   or focusing an entry swaps the cover colour, poster, big title
   and text. Clicking the poster, "상세 정보" or the current entry
   opens the shared detail dialog. On scroll the cover's big title
   slides sideways and the poster drifts a little.
   ========================================================= */
(function () {
  'use strict';

  var SHOWS = window.ONSTAGE_SHOWS || [];
  var GENRES = window.ONSTAGE_GENRES || {};
  var root = document.querySelector('[data-featured]');
  if (!root || !SHOWS.length) return;

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // curator's picks: show id, the big cover word, a one-line note
  var PICKS = [
    { id: '26013993', word: 'REBECCA', note: '사라진 안주인의 그림자가 드리운 저택, 대극장을 가득 채우는 서스펜스 뮤지컬.' },
    { id: '26016788', word: 'STRAY KIDS', note: '새해 첫날부터 이틀, 고척스카이돔을 무대로 펼쳐지는 스페셜 공연.' },
    { id: '26016249', word: 'BOTTICELLI', note: '르네상스의 대표 화가 보티첼리를 서울에서 만나는 특별전.' },
    { id: '26015601', word: 'NUTCRACKER', note: '연말이면 돌아오는 겨울 발레의 대표작. 12월 27일까지만 만날 수 있어요.' },
    { id: '26017721', word: 'ACTING', note: '작은 극장에서 배우의 숨소리까지 가까이 듣는 연극.' }
  ].map(function (p) {
    for (var j = 0; j < SHOWS.length; j++) if (SHOWS[j].id === p.id) { p.i = j; p.s = SHOWS[j]; }
    return p;
  }).filter(function (p) { return p.s; });

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function parseDate(str) { var p = str.trim().split('.'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function isLight(hex) {
    var h = hex.replace('#', '');
    return (0.299 * parseInt(h.substr(0, 2), 16) + 0.587 * parseInt(h.substr(2, 2), 16) + 0.114 * parseInt(h.substr(4, 2), 16)) > 165;
  }
  var now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate()), DAY = 864e5;
  function status(s) {
    var parts = s.date.split('—'), a = parseDate(parts[0]), b = parts[1] ? parseDate(parts[1]) : a;
    if (today < a) { var o = Math.round((a - today) / DAY); return { t: o === 0 ? '오늘 개막' : '개막 D-' + o, hot: false }; }
    var left = Math.round((b - today) / DAY);
    if (left < 0) return { t: '공연 종료', hot: false };
    if (left === 0) return { t: '오늘 폐막', hot: true };
    if (left <= 14) return { t: '폐막 D-' + left, hot: true };
    return { t: '공연 중', hot: false };
  }

  var q$ = function (sel) { return root.querySelector(sel); };
  var cover = q$('[data-cover]');
  var ui = {
    issue: q$('[data-cover-issue]'), word: q$('[data-cover-word]'), poster: q$('[data-cover-poster]'),
    img: q$('[data-cover-img]'), text: q$('.cover__text'), genre: q$('[data-cover-genre]'), rank: q$('[data-cover-rank]'),
    status: q$('[data-cover-status]'), title: q$('[data-cover-title]'), en: q$('[data-cover-en]'), note: q$('[data-cover-note]'),
    date: q$('[data-cover-date]'), venue: q$('[data-cover-venue]'), more: q$('[data-cover-more]')
  };

  /* ---------- index ---------- */
  var index = q$('[data-cover-index]');
  index.innerHTML = PICKS.map(function (p, k) {
    return '<li><button type="button" class="idx-item" data-k="' + k + '" aria-current="false">' +
      '<span class="idx-item__no">' + pad(k + 1) + '</span>' +
      '<img src="' + p.s.img + '" alt="" loading="lazy" draggable="false">' +
      '<span><b>' + esc(p.s.title) + '</b><small>' + esc(p.s.genre) + ' · ' + esc(p.s.date) + '</small></span>' +
      '<span class="idx-item__arrow" aria-hidden="true">→</span></button></li>';
  }).join('');
  var items = [].slice.call(index.querySelectorAll('.idx-item'));

  /* ---------- swap the cover ---------- */
  var cur = -1, swapTimer;
  function fill(k) {
    var p = PICKS[k], s = p.s, st = status(s);
    cover.style.setProperty('--cbg', s.wall);
    cover.style.setProperty('--cfg', isLight(s.wall) ? '#212121' : '#FFFFFF');
    cover.style.setProperty('--g', GENRES[s.genre] || '#DB532D');
    ui.issue.textContent = 'ISSUE ' + pad(k + 1) + ' / ' + pad(PICKS.length);
    ui.word.textContent = p.word;
    ui.img.src = s.img; ui.img.alt = s.title + ' 포스터';
    ui.poster.setAttribute('aria-label', s.title + ' 상세 정보 보기');
    ui.genre.textContent = s.genre;
    ui.rank.textContent = 'RANK ' + s.rank;
    ui.status.textContent = st.t; ui.status.classList.toggle('is-hot', st.hot);
    ui.title.textContent = s.title;
    ui.en.textContent = s.en;
    ui.note.textContent = p.note;
    ui.date.textContent = s.date;
    ui.venue.textContent = s.venue;
    var book = document.querySelector('[data-cover-book]'); if (book) book.href = 'booking.html?id=' + encodeURIComponent(s.id);
  }
  function select(k) {
    if (k === cur) return;
    var first = cur < 0; cur = k;
    items.forEach(function (b, j) { b.setAttribute('aria-current', j === k ? 'true' : 'false'); });
    clearTimeout(swapTimer);
    if (first || reduceMotion) { fill(k); return; }
    [ui.img, ui.text, ui.word].forEach(function (el) { el.classList.add('is-swap'); });
    cover.style.setProperty('--cbg', PICKS[k].s.wall);   // colour starts moving right away
    swapTimer = setTimeout(function () {
      fill(k);
      [ui.img, ui.text, ui.word].forEach(function (el) { el.classList.remove('is-swap'); });
    }, 220);
  }
  select(0);

  if (canHover) index.addEventListener('mouseover', function (e) { var b = e.target.closest('.idx-item'); if (b) select(+b.getAttribute('data-k')); });
  index.addEventListener('focusin', function (e) { var b = e.target.closest('.idx-item'); if (b) select(+b.getAttribute('data-k')); });
  index.addEventListener('click', function (e) {
    var b = e.target.closest('.idx-item'); if (!b) return;
    var k = +b.getAttribute('data-k');
    // touch: first tap shows it on the cover, second tap opens the detail
    if (!canHover && k !== cur) { select(k); return; }
    select(k); open();
  });
  function open() { if (window.ONSTAGE_openDetail) window.ONSTAGE_openDetail(PICKS[cur].i); }
  ui.poster.addEventListener('click', open);
  ui.more.addEventListener('click', open);

  /* ---------- reveal ---------- */
  var reveals = [].slice.call(root.querySelectorAll('.f-reveal'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- scroll: the cover title slides, the poster drifts ---------- */
  if (reduceMotion) return;
  var ticking = false;
  function onScroll() {
    ticking = false;
    var vh = window.innerHeight, r = cover.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    var p = (vh - r.top) / (vh + r.height);           // 0 → 1 while the cover crosses the screen
    ui.word.style.transform = 'translateX(' + ((0.5 - p) * 180).toFixed(1) + 'px)';
    ui.poster.style.translate = '0 ' + ((0.5 - p) * 50).toFixed(1) + 'px';
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
