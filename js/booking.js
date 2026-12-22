/* booking.html — 공연 → 날짜·회차 → 좌석 등급·매수 → 결제 → 완료.
   booking.html?id=공연ID 로 들어오면 2단계(날짜)부터 시작해요.
   좌석 가격은 NOL 티켓의 실제 값, 회차·잔여석은 예시 값이에요. 잔여석은
   공연·날짜·회차로 정해지는 가짜 숫자라서 새로고침해도 같아요. */
(function () {
  var P = window.ONSTAGE_PAGES;
  var $ = function (sel) { return document.querySelector(sel); };
  var $$ = function (sel) { return [].slice.call(document.querySelectorAll(sel)); };
  var MAX = 4, FEE = 2000;
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];

  /* ---------- seat prices: NOL 티켓 공연 페이지 '가격' (2026-12-22 확인) ----------
     기본 가격만 옮겼어요. 특정 기간·공연일에만 파는 가격과 카드 할인가는 빠져 있어요.
     두 도시 이야기(26017076)는 로터리 응모만 받고 가격이 없어서 예매 목록에서 빠져요. */
  var RAW = {
    '26017721': [['전석', 50000]],
    '26003518': [['안락사석', 50000], ['마돈나석', 50000], ['바보레옹석', 50000], ['배려석', 50000]],
    '26015601': [['R석', 120000], ['S석', 100000], ['A석', 60000], ['B석', 30000], ['C석', 10000]],
    'P0004869': [['VIP석', 140000], ['R석', 120000], ['S석', 90000], ['A석', 60000], ['B석', 30000]],
    '26013993': [['VIP석', 180000], ['R석', 150000], ['S석', 120000], ['A석', 90000]],
    '26014015': [['VIP석', 180000], ['OP석', 180000], ['R석', 150000], ['S석', 120000], ['A석', 90000]],
    '26016788': [['SR석', 165000], ['R석', 143000], ['S석', 132000]],
    '26017268': [['사운드체크 VIP석', 187000], ['2층 지정석', 154000]],
    '26016249': [['얼리버드 입장권', 16000, '2027.01.21까지 · 정가 25,000원']],
    '26011790': [['성인 입장권', 14000]],
    '26017725': [['전석', 40000]],
    '26013994': [['VIP석', 77000], ['R석', 66000]],
    '26007416': [['VIP석', 190000], ['R석', 160000], ['S석', 130000], ['A석', 90000]],
    '26013995': [['VIP석', 190000], ['R석', 160000], ['S석', 130000], ['A석', 90000]],
    '26014509': [['VIP석', 180000], ['R석', 150000], ['S석', 110000], ['A석', 80000]],
    'L0000150': [['OP석', 170000], ['VIP석', 170000], ['시카고석', 160000], ['R석', 150000], ['S석', 110000], ['A석', 80000]],
    '24006928': [['전석', 60000]],
    '26016586': [['전석', 66000]],
    '26016708': [['R석', 70000], ['S석', 50000]],
    '26008423': [['전석', 50000]],
    '26015508': [['SR석', 154000], ['R석', 143000]],
    '26015783': [['VIP석', 165000, '현장 수령'], ['R석', 154000, '현장 수령'], ['S석', 143000], ['A석', 132000], ['시야제한석', 121000]],
    '26016892': [['VIP석', 198000], ['R석', 165000]],
    '26017699': [['지정석', 33000]],
    '26017337': [['전석', 143000]],
    '26017828': [['스탠딩', 99000]],
    '26014713': [['R석', 150000], ['S석', 120000], ['A석', 80000], ['B석', 50000], ['C석', 10000]],
    '26017336': [['R석', 120000], ['S석', 90000], ['A석', 60000], ['B석', 30000]],
    '26017823': [['VIP석', 70000], ['R석', 60000], ['S석', 50000], ['A석', 40000]],
    '26012277': [['성인', 23000, '만 19–64세'], ['청소년', 18000, '만 13–18세'], ['어린이', 14000, '만 3–12세']],
    '26013560': [['성인', 23000], ['청소년', 18000], ['어린이', 15000]],
    '26016196': [['성인', 20000], ['어린이·청소년', 13000]],
    '26016945': [['입장권', 209000]],
    '26016140': [['얼리버드 1인 입장권', 18000, '2027.01.27까지 · 정가 25,000원']],
    '26010372': [['동동이석', 66000]],
    '26015566': [['애벌레석', 66000]],
    '26015241': [['VIP석', 70000, '1층'], ['R석', 50000, '2층']],
    '26015755': [['R석', 35900]]
  };
  var SW = ['#E8973A', '#E4D869', '#9EC4E8', '#C9532F', '#CFCAB0', '#6FA3D6'];
  var PRICES = {};
  Object.keys(RAW).forEach(function (id) {
    PRICES[id] = RAW[id].map(function (r, i) { return { n: r[0], p: r[1], d: r[2] || '', c: SW[i % SW.length] }; });
  });
  function gradesOf(s) { return s ? PRICES[s.id] || [] : []; }
  function timesFor(s, d) {
    var wd = d.getDay(), weekend = wd === 0 || wd === 6;
    switch (s.genre) {
      case '뮤지컬': return weekend ? ['14:00', '19:00'] : wd === 3 ? ['14:30', '19:30'] : ['19:30'];
      case '연극': return weekend ? ['15:00', '19:00'] : ['20:00'];
      case '콘서트': return weekend ? ['17:00'] : ['19:00'];
      case '클래식·무용': return weekend ? ['14:00', '18:00'] : ['19:30'];
      case '전시': return ['10:00', '12:00', '14:00', '16:00', '18:00'];
      default: return weekend ? ['11:00', '14:00'] : ['11:00'];
    }
  }
  var isExhibit = function (s) { return s.genre === '전시'; };

  // same input → same number, so seats left stay put between reloads
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function key(d) { return d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dateLabel(d) { return key(d) + ' (' + WEEK[d.getDay()] + ')'; }

  function openRange(s) {
    var r = P.range(s);
    return { first: r.start < P.today ? P.today : r.start, last: r.end };
  }
  function isOpenDay(s, d) {
    var r = P.range(s), o = openRange(s);
    if (d < o.first || d > o.last) return false;
    var long = (r.end - r.start) / P.DAY > 7;
    if (long && d.getDay() === 1 && s.genre !== '콘서트' && s.genre !== '클래식·무용') return false; // 월요일 쉼
    return true;
  }
  function seatsLeft(s, d, t) {
    if (isExhibit(s)) return 200 + hash(s.id + key(d) + t) % 200;
    var n = hash(s.id + key(d) + t) % 140;
    return n < 12 ? 0 : n - 11;   // 매진도 가끔 있어요
  }
  function isPastTime(d, t) {
    if (+d !== +P.today) return false;
    var now = new Date(), hm = t.split(':');
    return now.getHours() * 60 + now.getMinutes() > +hm[0] * 60 + +hm[1] - 60; // 시작 1시간 전 마감
  }
  function gradeLeft(s, g) {
    if (isExhibit(s)) return 99;
    var n = hash(s.id + key(st.date) + st.time + g.n) % 46;
    return n < 4 ? 0 : n - 3;
  }

  /* ---------- state ---------- */
  var st = { step: 1, show: null, date: null, time: null, qty: {}, coupon: 'none', done: false };
  var view = null;        // calendar month on screen
  var bookable = P.shows.filter(function (s) { return !P.status(s).ended && PRICES[s.id]; });

  function totals() {
    var n = 0, price = 0, grades = gradesOf(st.show);
    grades.forEach(function (g) { var q = st.qty[g.n] || 0; n += q; price += q * g.p; });
    var fee = n * FEE, off = 0;
    if (n && st.coupon === 'first') off = Math.min(3000, price);
    if (n && st.coupon === 'early') off = Math.min(10000, Math.round(price * 0.2 / 10) * 10);
    return { n: n, price: price, fee: fee, off: off, total: price + fee - off };
  }

  /* ---------- step 1: shows ---------- */
  var pickGenre = '전체', pickQ = '';
  var GEN_LIST = ['전체', '뮤지컬', '연극', '콘서트', '클래식·무용', '전시', '아동·가족'];
  var pg = $('[data-pick-genres]');
  pg.innerHTML = GEN_LIST.map(function (g) {
    return '<button type="button" class="chip" data-g="' + g + '" aria-pressed="' + (g === '전체') + '">' +
      (g === '전체' ? '' : '<i style="--g:' + (P.genres[g] || '#E8973A') + '"></i>') + g + '</button>';
  }).join('');
  pg.addEventListener('click', function (e) {
    var b = e.target.closest('[data-g]'); if (!b) return;
    pickGenre = b.getAttribute('data-g');
    $$('[data-pick-genres] .chip').forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
    renderPicks();
  });
  $('[data-pick-q]').addEventListener('input', function (e) { pickQ = e.target.value.trim().toLowerCase().replace(/\s/g, ''); renderPicks(); });

  function renderPicks() {
    var rows = bookable.filter(function (s) {
      if (pickGenre !== '전체' && s.genre !== pickGenre) return false;
      if (!pickQ) return true;
      return (s.title + s.en + s.venue).toLowerCase().replace(/\s/g, '').indexOf(pickQ) >= 0;
    });
    $('[data-pick-count]').textContent = '예매 가능한 공연 ' + rows.length + '편';
    $('[data-picks]').innerHTML = rows.length ? rows.map(function (s) {
      var stt = P.status(s);
      return '<li><button type="button" class="pick" data-id="' + s.id + '" aria-pressed="' + (st.show === s) + '" style="--wall:' + s.wall + '">' +
        '<img src="' + s.img + '" alt="" loading="lazy">' +
        '<span><span class="genre-dot" style="--g:' + (P.genres[s.genre] || '#E8973A') + '"><i></i>' + P.esc(s.genre) + '</span>' +
        (stt.cls === 'closing' ? ' <span class="status-tag status-tag--closing">' + stt.t + '</span>' : '') +
        '<b>' + P.esc(s.title) + '</b><small>' + P.esc(s.venue) + '<br>' + P.esc(s.date) + '</small></span></button></li>';
    }).join('') : '<li class="times__empty" style="grid-column:1/-1">찾는 공연이 없어요.</li>';
  }
  $('[data-picks]').addEventListener('click', function (e) {
    var b = e.target.closest('[data-id]'); if (!b) return;
    choose(P.find(b.getAttribute('data-id')));
    go(2);
  });

  function choose(s) {
    if (st.show !== s) { st.date = null; st.time = null; st.qty = {}; }
    st.show = s;
    var o = openRange(s);
    // first open day
    var d = new Date(o.first);
    while (d <= o.last && !isOpenDay(s, d)) d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    view = new Date(d.getFullYear(), d.getMonth(), 1);
    history.replaceState(null, '', location.pathname + '?id=' + encodeURIComponent(s.id));
  }

  /* ---------- step 2: calendar + times ---------- */
  var grid = $('[data-bcal-grid]');
  function renderCal() {
    var s = st.show, o = openRange(s);
    var y = view.getFullYear(), m = view.getMonth();
    $('[data-bcal-month]').textContent = y + '. ' + pad(m + 1);
    $('[data-run]').textContent = s.date + ' · ' + s.venue;
    $('[data-bcal-prev]').disabled = new Date(y, m, 1) <= new Date(o.first.getFullYear(), o.first.getMonth(), 1);
    $('[data-bcal-next]').disabled = new Date(y, m + 1, 1) > o.last;
    var lead = new Date(y, m, 1).getDay(), last = new Date(y, m + 1, 0).getDate(), html = '';
    for (var i = 0; i < lead; i++) html += '<span class="bcal__blank"></span>';
    for (var d = 1; d <= last; d++) {
      var date = new Date(y, m, d), wd = date.getDay(), open = isOpenDay(s, date);
      var sel = st.date && +st.date === +date;
      html += '<button type="button" class="bcal__day' + (wd === 0 ? ' is-sun' : wd === 6 ? ' is-sat' : '') + '"' +
        ' data-d="' + d + '"' + (open ? '' : ' disabled') + ' aria-pressed="' + !!sel + '"' +
        ' aria-label="' + (m + 1) + '월 ' + d + '일 ' + WEEK[wd] + '요일' + (open ? '' : ', 예매 불가') + '">' + d + '</button>';
    }
    grid.innerHTML = html;
    var r = P.range(s);
    $('[data-bcal-legend]').textContent = (r.end - r.start) / P.DAY > 7 && s.genre !== '콘서트' && s.genre !== '클래식·무용'
      ? '흐린 날짜는 공연이 없거나 지난 날이에요. 월요일은 쉬어요.' : '흐린 날짜는 공연이 없거나 지난 날이에요.';
    renderTimes();
  }
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('[data-d]'); if (!b || b.disabled) return;
    st.date = new Date(view.getFullYear(), view.getMonth(), +b.getAttribute('data-d'));
    st.time = null; st.qty = {};
    renderCal(); update();
    var first = $('[data-times] .time:not(:disabled)'); if (first) first.focus();
  });
  $('[data-bcal-prev]').addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); renderCal(); });
  $('[data-bcal-next]').addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); renderCal(); });

  function renderTimes() {
    var s = st.show, box = $('[data-times]');
    $('[data-time-label]').textContent = (isExhibit(s) ? '입장 시간' : '회차') + (st.date ? ' · ' + dateLabel(st.date) : '');
    if (!st.date) { box.innerHTML = '<p class="times__empty">달력에서 날짜를 먼저 골라 주세요.</p>'; return; }
    box.innerHTML = timesFor(s, st.date).map(function (t, i, all) {
      var left = seatsLeft(s, st.date, t), past = isPastTime(st.date, t);
      var off = past || left === 0;
      var info = past ? '예매 마감' : left === 0 ? '<em>매진</em>' : isExhibit(s) ? '여유' : left < 20 ? '잔여 <em>' + left + '석</em>' : '잔여 ' + left + '석';
      return '<button type="button" class="time" data-t="' + t + '"' + (off ? ' disabled' : '') + ' aria-pressed="' + (st.time === t) + '">' +
        '<span><b>' + t + '</b>' + (all.length > 1 && !isExhibit(s) ? ' <small>' + (i + 1) + '회</small>' : '') + '</span><small>' + info + '</small></button>';
    }).join('');
  }
  $('[data-times]').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b || b.disabled) return;
    st.time = b.getAttribute('data-t'); st.qty = {};
    renderTimes(); update();
  });

  /* ---------- step 3: grades ---------- */
  function renderGrades() {
    var s = st.show, grades = gradesOf(s), t = totals();
    $('[data-s3-title]').textContent = isExhibit(s) ? '권종과 매수를 골라 주세요' : '좌석 등급과 매수를 골라 주세요';
    $('[data-limit-note]').textContent = isExhibit(s)
      ? '지정 좌석이 없는 전시라 고른 시간대에 입장하면 돼요.'
      : '좌석은 고른 등급 안에서 가장 좋은 자리로 자동 배정돼요.';
    var map = $('[data-stage-map]');
    map.hidden = isExhibit(s);
    if (!isExhibit(s)) {
      // simple hall: each grade gets a few rows, narrow at the front
      var rows = '', widths = [52, 60, 68, 74, 80, 84, 88, 90];
      var per = Math.max(1, Math.floor(widths.length / grades.length)), k = 0;
      grades.forEach(function (g, gi) {
        var on = (st.qty[g.n] || 0) > 0;
        for (var r = 0; r < (gi === grades.length - 1 ? widths.length - k : per); r++, k++) {
          rows += '<i style="--sw:' + g.c + ';width:' + widths[k] + '%"' + (on ? ' class="is-on"' : '') + '></i>';
        }
      });
      $('[data-stage-rows]').innerHTML = rows;
    }
    $('[data-grades]').innerHTML = grades.map(function (g) {
      var left = gradeLeft(s, g), q = st.qty[g.n] || 0;
      var canAdd = left > q && t.n < MAX;
      return '<div class="grade' + (q ? ' is-on' : '') + '" style="--sw:' + g.c + '">' +
        '<span class="grade__sw" aria-hidden="true"></span>' +
        '<div class="grade__name">' + g.n + '<small>' + [g.d, isExhibit(s) ? '' : left ? '잔여 ' + left + '석' : '매진'].filter(Boolean).join(' · ') + '</small></div>' +
        '<div class="grade__price">' + P.won(g.p) + '</div>' +
        '<div class="stepper" role="group" aria-label="' + g.n + ' 매수">' +
          '<button type="button" data-minus="' + g.n + '" aria-label="' + g.n + ' 1매 빼기"' + (q ? '' : ' disabled') + '>−</button>' +
          '<output aria-live="polite">' + q + '</output>' +
          '<button type="button" data-plus="' + g.n + '" aria-label="' + g.n + ' 1매 더하기"' + (canAdd ? '' : ' disabled') + '>+</button>' +
        '</div></div>';
    }).join('');
  }
  $('[data-grades]').addEventListener('click', function (e) {
    var plus = e.target.closest('[data-plus]'), minus = e.target.closest('[data-minus]');
    var b = plus || minus; if (!b || b.disabled) return;
    var n = b.getAttribute(plus ? 'data-plus' : 'data-minus');
    st.qty[n] = Math.max(0, (st.qty[n] || 0) + (plus ? 1 : -1));
    renderGrades(); update();
    var again = $('[data-' + (plus ? 'plus' : 'minus') + '="' + n + '"]');
    if (again && !again.disabled) again.focus();
    else { var other = $('[data-' + (plus ? 'minus' : 'plus') + '="' + n + '"]'); if (other) other.focus(); }
  });

  /* ---------- step 4: coupons + form ---------- */
  var taken = {};
  try { taken = JSON.parse(localStorage.getItem('onstage-coupons')) || {}; } catch (e) { taken = {}; }
  var COUPONS = [
    { id: 'none', n: '사용 안 함', v: '' },
    { id: 'first', n: '첫 예매 할인', v: '3,000원' },
    { id: 'early', n: '얼리버드 20% (최대 1만 원)', v: '20%' }
  ];
  function renderCoupons() {
    $('[data-coupons]').innerHTML = COUPONS.map(function (c) {
      var has = c.id === 'none' || taken[c.id];
      return '<label class="coupon"><input type="radio" name="coupon" value="' + c.id + '"' +
        (st.coupon === c.id ? ' checked' : '') + (has ? '' : ' disabled') + '>' +
        '<span><span>' + c.n + (has ? '' : ' <small style="color:var(--ink-soft)">· 메인의 이벤트에서 먼저 받아 주세요</small>') + '</span><b>' + c.v + '</b></span></label>';
    }).join('') + (taken.first && taken.early ? '' : '<a class="page__note" href="index.html#promo" style="justify-self:start">쿠폰 받으러 가기 →</a>');
  }
  $('[data-coupons]').addEventListener('change', function (e) {
    if (e.target.name === 'coupon') { st.coupon = e.target.value; update(); }
  });
  var nameIn = $('[data-p-name]'), telIn = $('[data-p-tel]'), agree = $('[data-agree]');
  telIn.addEventListener('input', function () {
    var v = telIn.value.replace(/\D/g, '').slice(0, 11);
    telIn.value = v.length > 7 ? v.slice(0, 3) + '-' + v.slice(3, v.length - 4) + '-' + v.slice(-4) : v.length > 3 ? v.slice(0, 3) + '-' + v.slice(3) : v;
  });
  [nameIn, telIn].forEach(function (el) { el.addEventListener('input', function () { fieldErr(el, ''); update(); }); });
  agree.addEventListener('change', update);
  function fieldErr(el, msg) {
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    document.getElementById(el.id + '-err').textContent = msg;
  }
  function payReady() {
    return nameIn.value.trim() && /^01\d-\d{3,4}-\d{4}$/.test(telIn.value) && agree.checked;
  }

  /* ---------- summary + navigation ---------- */
  function canLeave(step) {
    if (step === 1) return !!st.show;
    if (step === 2) return !!(st.date && st.time);
    if (step === 3) return totals().n > 0;
    return payReady();
  }
  var HINTS = { 1: '공연을 골라 주세요.', 2: '날짜와 회차를 골라 주세요.', 3: '매수를 1매 이상 골라 주세요.', 4: '예매자 정보와 동의를 확인해 주세요.' };

  function update() {
    var s = st.show, t = totals();
    var box = $('[data-sum-show]');
    if (s) {
      box.innerHTML = '<div class="sum__poster" style="--wall:' + s.wall + ';--fg:' + (P.isLight(s.wall) ? '#1A1A21' : '#fff') + '">' +
        '<img src="' + s.img + '" alt=""><div><span class="mono">' + P.esc(s.genre) + '</span><b>' + P.esc(s.title) + '</b><small>' + P.esc(s.venue) + '</small></div></div>';
    }
    $('[data-sum-date]').textContent = st.date ? dateLabel(st.date) : '—';
    $('[data-sum-time]').textContent = st.time || '—';
    var grades = gradesOf(s);
    $('[data-sum-seats]').textContent = t.n ? grades.filter(function (g) { return st.qty[g.n]; }).map(function (g) { return g.n + ' ' + st.qty[g.n] + '매'; }).join(', ') : '—';
    $('[data-sum-price]').textContent = P.won(t.price);
    $('[data-sum-fee]').textContent = P.won(t.fee);
    $('[data-sum-coupon]').textContent = (t.off ? '− ' : '') + P.won(t.off);
    $('[data-sum-total]').textContent = P.won(t.total);

    var next = $('[data-next]'), prev = $('[data-prev]');
    prev.hidden = st.step === 1;
    next.textContent = st.step === 4 ? P.won(t.total) + ' 결제하기' : '다음';
    next.classList.toggle('btn-main--yellow', st.step === 4);
    var ok = canLeave(st.step);
    next.setAttribute('aria-disabled', ok ? 'false' : 'true');
    next.style.opacity = ok ? '' : '.35';
    $('[data-hint]').textContent = ok ? '' : HINTS[st.step];

    $$('[data-steps] button').forEach(function (b) {
      var n = +b.getAttribute('data-go');
      b.classList.toggle('is-done', n < st.step);
      if (n === st.step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }

  function go(n, quiet) {
    st.step = n;
    $$('[data-step]').forEach(function (sec) { sec.hidden = +sec.getAttribute('data-step') !== n; });
    if (n === 1) renderPicks();
    if (n === 2) renderCal();
    if (n === 3) renderGrades();
    if (n === 4) renderCoupons();
    update();
    var h = $('[data-step="' + n + '"] h2');
    if (h && !quiet) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    var top = $('.book-head').getBoundingClientRect().top + window.scrollY - 80;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' });
  }

  $('[data-next]').addEventListener('click', function () {
    if (!canLeave(st.step)) {
      if (st.step === 4) {
        if (!nameIn.value.trim()) fieldErr(nameIn, '이름을 입력해 주세요.');
        if (!/^01\d-\d{3,4}-\d{4}$/.test(telIn.value)) fieldErr(telIn, '휴대폰 번호를 확인해 주세요.');
        var bad = $('[aria-invalid="true"]'); (bad || agree).focus();
      }
      return;
    }
    if (st.step < 4) go(st.step + 1); else finish();
  });
  $('[data-prev]').addEventListener('click', function () { if (st.step > 1) go(st.step - 1); });
  $('[data-steps]').addEventListener('click', function (e) {
    var b = e.target.closest('[data-go]'); if (!b) return;
    var n = +b.getAttribute('data-go');
    if (n < st.step) go(n);
  });

  function finish() {
    var s = st.show, t = totals(), grades = gradesOf(s);
    var no = 'T' + key(P.today).replace(/\./g, '').slice(2) + '-' + pad(hash(s.id + key(st.date) + st.time + Date.now()) % 100) + (hash(nameIn.value + Date.now()) % 9000 + 1000);
    $('[data-done-ticket]').innerHTML = '<img src="' + s.img + '" alt="' + P.esc(s.title) + ' 포스터">' +
      '<div><div class="done__no">예매번호 ' + no + '</div><b style="display:block;margin-top:6px;font-size:18px">' + P.esc(s.title) + '</b>' +
      '<dl><dt>관람일</dt><dd>' + dateLabel(st.date) + ' ' + st.time + '</dd>' +
      '<dt>장소</dt><dd>' + P.esc(s.venue) + '</dd>' +
      '<dt>좌석</dt><dd>' + grades.filter(function (g) { return st.qty[g.n]; }).map(function (g) { return g.n + ' ' + st.qty[g.n] + '매'; }).join(', ') + '</dd>' +
      '<dt>결제</dt><dd>' + P.won(t.total) + '</dd></dl></div>';
    $('[data-book]').style.display = 'block';
    $$('[data-step]').forEach(function (sec) { sec.hidden = true; });
    $('[data-sum]').hidden = true;
    $('[data-steps]').hidden = true;
    var done = $('[data-done]'); done.hidden = false; done.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- start ---------- */
  var start = P.find(P.param('id') || '');
  if (start && bookable.indexOf(start) >= 0) { choose(start); renderPicks(); go(2, true); }
  else go(1, true);
})();
