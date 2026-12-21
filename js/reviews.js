/* =========================================================
   ON·STAGE — Audience ratings section (ROOM 04)
   Real figures from each show's NOL 티켓 page (2026-12-21 기준):
   purchaserAverageRating (예매자 평균 평점) and reviewsCount (후기 수).
   Show details (title, poster, venue) come from ONSTAGE_SHOWS /
   ONSTAGE_CALENDAR_SHOWS by id. Cards link to the reviews on NOL 티켓.
   ========================================================= */
window.ONSTAGE_RATINGS = [
  { id: '26003518', rating: 4.9, count: 7981 },
  { id: '24006928', rating: 4.8, count: 3017 },
  { id: '26007416', rating: 4.6, count: 638 },
  { id: '26012277', rating: 4.4, count: 205 },
  { id: '26008423', rating: 4.8, count: 164 },
  { id: '26013993', rating: 4.8, count: 156 },
  { id: '26013560', rating: 4.9, count: 146 },
  { id: '26014509', rating: 4.4, count: 91 },
  { id: '26013995', rating: 4.8, count: 60 },
  { id: 'L0000150', rating: 4.8, count: 50 },
  { id: '26014015', rating: 4.9, count: 42 },
  { id: '26016586', rating: 5.0, count: 33 },
  { id: '26016196', rating: 4.5, count: 31 },
  { id: 'P0004869', rating: 3.8, count: 13 },
  { id: '26015601', rating: 4.6, count: 8 },
  { id: '26016708', rating: 4.8, count: 7 },
  { id: '26017076', rating: 4.0, count: 5 }
];

(function () {
  'use strict';

  var root = document.querySelector('[data-reviews]');
  if (!root) return;

  var SHOWS = window.ONSTAGE_SHOWS || [];
  var EXTRA = window.ONSTAGE_CALENDAR_SHOWS || [];
  var byId = {};
  SHOWS.forEach(function (s, i) { byId[s.id] = { s: s, ref: i }; });
  EXTRA.forEach(function (s) { if (!byId[s.id]) byId[s.id] = { s: s, ref: s }; });

  var items = (window.ONSTAGE_RATINGS || []).filter(function (r) { return byId[r.id]; }).map(function (r) {
    var x = byId[r.id];
    return { id: r.id, rating: r.rating, count: r.count, s: x.s, ref: x.ref };
  });
  if (!items.length) return;

  var COLORS = ['var(--yellow)', 'var(--sky)', 'var(--orange)'];
  var PAGE = 8;

  function fmt(n) { return n.toLocaleString('ko-KR'); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- summary (real totals) ---------- */
  var total = items.reduce(function (a, x) { return a + x.count; }, 0);
  var weighted = items.reduce(function (a, x) { return a + x.rating * x.count; }, 0) / total;
  root.querySelector('[data-r-avg]').textContent = weighted.toFixed(1);
  root.querySelector('[data-r-total]').textContent = fmt(total);
  root.querySelector('[data-r-shows]').textContent = items.length;
  root.querySelector('[data-r-avg-stars]').style.setProperty('--p', (weighted / 5 * 100).toFixed(1) + '%');

  /* ---------- filters + sort ---------- */
  var state = { genre: '전체', sort: 'count', expanded: false };
  var chips = root.querySelector('[data-r-genres]');
  var genres = ['전체'];
  items.forEach(function (x) { if (genres.indexOf(x.s.genre) < 0) genres.push(x.s.genre); });
  genres.forEach(function (g) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'r-chip'; b.textContent = g;
    b.setAttribute('aria-pressed', g === state.genre ? 'true' : 'false');
    b.addEventListener('click', function () {
      state.genre = g; state.expanded = false;
      chips.querySelectorAll('.r-chip').forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
      render();
    });
    chips.appendChild(b);
  });
  root.querySelectorAll('[data-r-sort]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.sort = b.getAttribute('data-r-sort');
      root.querySelectorAll('[data-r-sort]').forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
      render();
    });
  });
  var moreBtn = root.querySelector('[data-r-more]');
  moreBtn.addEventListener('click', function () { state.expanded = !state.expanded; render(); });

  /* ---------- cards ---------- */
  var grid = root.querySelector('[data-r-grid]');
  function render() {
    var list = items.filter(function (x) { return state.genre === '전체' || x.s.genre === state.genre; });
    list.sort(state.sort === 'count'
      ? function (a, b) { return b.count - a.count || b.rating - a.rating; }
      : function (a, b) { return b.rating - a.rating || b.count - a.count; });
    var shown = state.expanded ? list : list.slice(0, PAGE);

    grid.innerHTML = '';
    shown.forEach(function (x, n) {
      var li = document.createElement('li');
      li.className = 'r-ticket';
      li.style.setProperty('--c', COLORS[n % COLORS.length]);
      li.style.setProperty('--i', n);
      li.innerHTML =
        '<div class="r-ticket__main">' +
          '<button type="button" class="r-ticket__poster"><img alt="" loading="lazy"></button>' +
          '<div class="r-ticket__info">' +
            '<div class="r-ticket__meta mono"><span class="r-ticket__rank"></span><span class="r-ticket__genre"></span> · ADMIT ONE</div>' +
            '<h3 class="r-ticket__title"></h3>' +
            '<p class="r-ticket__venue"></p>' +
            '<a class="r-ticket__link" target="_blank" rel="noopener">NOL 티켓에서 후기 읽기 ↗</a>' +
          '</div>' +
        '</div>' +
        '<div class="r-ticket__stub"><b></b><span class="r-stars" aria-hidden="true"><i></i></span><small></small></div>';
      li.querySelector('.r-ticket__rank').textContent = 'NO.' + pad(n + 1);
      li.querySelector('.r-ticket__genre').textContent = x.s.genre;
      var img = li.querySelector('img'); img.src = x.s.img; img.alt = x.s.title + ' 포스터';
      li.querySelector('.r-ticket__title').textContent = x.s.title;
      li.querySelector('.r-ticket__venue').textContent = x.s.venue || '';
      var stub = li.querySelector('.r-ticket__stub');
      stub.querySelector('b').textContent = x.rating.toFixed(1);
      stub.querySelector('.r-stars').style.setProperty('--p', (x.rating / 5 * 100) + '%');
      stub.querySelector('small').textContent = '후기 ' + fmt(x.count) + '개';
      stub.setAttribute('aria-label', '예매자 평점 5점 만점에 ' + x.rating.toFixed(1) + '점, 후기 ' + fmt(x.count) + '개');
      var a = li.querySelector('.r-ticket__link');
      a.href = 'https://nol.yanolja.com/ticket/products/' + x.id + '#review';
      a.setAttribute('aria-label', x.s.title + ' 후기를 NOL 티켓에서 읽기 (새 창)');
      var poster = li.querySelector('.r-ticket__poster');
      poster.setAttribute('aria-label', x.s.title + ' 상세 정보');
      poster.addEventListener('click', function () { if (window.ONSTAGE_openDetail) window.ONSTAGE_openDetail(x.ref); });
      grid.appendChild(li);
    });

    moreBtn.hidden = list.length <= PAGE;
    moreBtn.textContent = state.expanded ? '접기 ↑' : '전체 ' + list.length + '편 보기 ↓';
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = root.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  render();
})();
