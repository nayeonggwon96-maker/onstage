/* =========================================================
   ON·STAGE — Ticket open section (ROOM 03)
   Upcoming ticket openings from NOL 티켓 「오픈 예정」 (2026-12-21 기준).
   Left: the next opening with a big live countdown.
   Right: a timeline of the rest; hovering / focusing a row brings it
   to the left. "오픈 알림 받기" is remembered in localStorage.
   ========================================================= */
window.ONSTAGE_TICKET_OPEN = [
  { id: '26017699', genre: '콘서트', title: 'ALPHA DRIVE ONE 1ST ANNIVERSARY 〈ALLYZ BASECAMP〉', en: 'ALPHA DRIVE ONE', date: '2027.01.17', venue: '코엑스아티움 우리은행홀', img: 'assets/posters/26017699.jpg', wall: '#5E4831',
    badges: ['단독판매'], opens: [{ at: '2026-12-21T19:00:00+09:00', type: '팬클럽 선예매' }, { at: '2026-12-31T23:59:00+09:00', type: '일반 예매' }] },
  { id: '26017337', genre: '콘서트', title: 'JEONGHAN X JOSHUA 〈JOURNEY INTO DREAMING〉 BUSAN', en: 'JEONGHAN X JOSHUA', date: '2027.01.30 — 2027.01.31', venue: '벡스코 제1전시장', img: 'assets/posters/26017337.jpg', wall: '#7F87B1',
    badges: ['단독판매'], opens: [{ at: '2026-12-21T20:00:00+09:00', type: '글로벌 멤버십 선예매' }, { at: '2026-12-23T20:00:00+09:00', type: '일반 예매' }] },
  { id: '26017887', genre: '콘서트', title: '2027 LEE YOUNGJI WORLD TOUR 〈2.0〉 IN SEOUL ENCORE', en: 'LEE YOUNGJI', date: '2027.02.13 — 2027.02.14', venue: '올림픽공원 올림픽홀', img: 'assets/posters/26017887.jpg', wall: '#848383',
    badges: ['HOT', '단독판매'], opens: [{ at: '2026-12-22T20:00:00+09:00', type: '일반 예매' }] },
  { id: '26007416', genre: '뮤지컬', title: '겨울왕국', en: 'FROZEN THE MUSICAL', date: '2026.08.13 — 2027.03.01', venue: '샤롯데씨어터', img: 'assets/posters/26007416.jpg', wall: '#4496CE',
    badges: ['마지막 티켓오픈'], opens: [{ at: '2026-12-23T14:00:00+09:00', type: '일반 예매' }] },
  { id: '26013995', genre: '뮤지컬', title: '오페라의 유령', en: 'THE PHANTOM OF THE OPERA', date: '2026.12.18 — 2027.02.28', venue: '블루스퀘어 우리은행홀', img: 'assets/posters/26013995.jpg', wall: '#31364C',
    badges: ['좌석우위', '마지막 티켓오픈'], opens: [{ at: '2026-12-24T14:00:00+09:00', type: '일반 예매' }] },
  { id: '26017969', genre: '뮤지컬', title: '브라더스 까라마조프', en: 'THE BROTHERS KARAMAZOV', date: '2027.02.02 — 2027.05.02', venue: '대학로 자유극장', img: 'assets/posters/26017969.jpg', wall: '#311619',
    badges: [], opens: [{ at: '2027-01-06T15:00:00+09:00', type: '일반 예매' }] }
];

(function () {
  'use strict';

  var root = document.querySelector('[data-tickets]');
  var DATA = window.ONSTAGE_TICKET_OPEN || [];
  if (!root || !DATA.length) return;

  var GENRES = window.ONSTAGE_GENRES || {};
  var DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  var DOW_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var KEY = 'onstage-open-alarms';

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function md(d) { return pad(d.getMonth() + 1) + '.' + pad(d.getDate()); }
  function hm(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }

  var alarms = {};
  try { alarms = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { alarms = {}; }
  function saveAlarms() { try { localStorage.setItem(KEY, JSON.stringify(alarms)); } catch (e) {} }

  var shows = DATA.map(function (s) {
    return { s: s, opens: s.opens.map(function (o) { return { at: new Date(o.at), type: o.type }; }) };
  });

  // the next opening still ahead; null once every round has opened
  function nextOpen(x, now) {
    for (var i = 0; i < x.opens.length; i++) if (x.opens[i].at > now) return x.opens[i];
    return null;
  }
  function order(now) {
    return shows.slice().sort(function (a, b) {
      var na = nextOpen(a, now), nb = nextOpen(b, now);
      if (na && nb) return na.at - nb.at;
      if (na) return -1;
      if (nb) return 1;
      return b.opens[b.opens.length - 1].at - a.opens[a.opens.length - 1].at;
    });
  }
  function parts(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
  }
  function tagFor(o, now) {
    if (!o) return { cls: 'live', text: '예매 중' };
    if (sameDay(o.at, now)) return { cls: 'today', text: 'TODAY OPEN' };
    var days = Math.round((new Date(o.at.getFullYear(), o.at.getMonth(), o.at.getDate()) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
    return { cls: 'soon', text: 'D-' + days };
  }

  /* ---------- refs ---------- */
  var $ = function (sel) { return root.querySelector(sel); };
  var feat = $('[data-t-feature]');
  var list = $('[data-t-list]');
  var clock = $('[data-t-clock]');
  var toast = $('[data-t-toast]');
  var current = null;      // show in the feature panel
  var rows = [];

  /* ---------- alarm button ---------- */
  function setAlarmBtn(btn, x) {
    var on = !!alarms[x.s.id];
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    var label = btn.querySelector('[data-label]');
    if (label) label.textContent = on ? '알림 신청됨' : '오픈 알림 받기';
    btn.setAttribute('aria-label', x.s.title + (on ? ' 오픈 알림 취소' : ' 오픈 알림 받기'));
    if (btn.hasAttribute('title')) btn.title = on ? '알림 신청됨 · 누르면 취소' : '오픈 알림 받기';
  }
  function toggleAlarm(x) {
    if (alarms[x.s.id]) delete alarms[x.s.id]; else alarms[x.s.id] = 1;
    saveAlarms();
    root.querySelectorAll('[data-alarm="' + x.s.id + '"]').forEach(function (b) { setAlarmBtn(b, x); });
    showToast(alarms[x.s.id] ? '〈' + shortTitle(x.s.title) + '〉 오픈 30분 전에 알려드릴게요.' : '알림을 취소했어요.');
  }
  function shortTitle(t) { return t.length > 22 ? t.slice(0, 21) + '…' : t; }
  var toastTimer = 0;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 2600);
  }

  /* ---------- feature (left) ---------- */
  function renderFeature(x) {
    if (current === x) return;
    current = x;
    var now = new Date();
    var o = nextOpen(x, now);
    var tag = tagFor(o, now);
    feat.style.setProperty('--wall', x.s.wall);
    feat.style.setProperty('--g', GENRES[x.s.genre] || '#9EC4E8');
    $('[data-f-img]').src = x.s.img;
    $('[data-f-img]').alt = x.s.title + ' 포스터';
    var t = $('[data-f-tag]');
    t.className = 't-tag t-tag--' + tag.cls; t.textContent = tag.text;
    $('[data-f-genre]').textContent = x.s.genre;
    $('[data-f-title]').textContent = x.s.title;
    $('[data-f-venue]').textContent = x.s.venue + ' · ' + x.s.date;
    var badges = $('[data-f-badges]');
    badges.innerHTML = '';
    x.s.badges.forEach(function (b) { var i = document.createElement('li'); i.textContent = b; badges.appendChild(i); });
    // every round of the opening, the next one highlighted
    var rounds = $('[data-f-rounds]');
    rounds.innerHTML = '';
    x.opens.forEach(function (r) {
      var li = document.createElement('li');
      if (r === o) li.className = 'is-next';
      else if (r.at <= now) li.className = 'is-past';
      li.innerHTML = '<b></b><span></span>';
      li.firstChild.textContent = md(r.at) + '(' + DOW_KO[r.at.getDay()] + ') ' + hm(r.at);
      li.lastChild.textContent = r.type;
      rounds.appendChild(li);
    });
    var alarm = $('[data-f-alarm]');
    alarm.setAttribute('data-alarm', x.s.id);
    setAlarmBtn(alarm, x);
    feat.classList.remove('is-swap'); void feat.offsetWidth; feat.classList.add('is-swap');
    rows.forEach(function (r) { r.el.classList.toggle('is-current', r.x === x); });
    tick();
  }
  $('[data-f-alarm]').addEventListener('click', function () { if (current) toggleAlarm(current); });
  $('[data-f-more]').addEventListener('click', function () { if (current && window.ONSTAGE_openDetail) window.ONSTAGE_openDetail(current.s); });
  $('[data-f-poster]').addEventListener('click', function () { if (current && window.ONSTAGE_openDetail) window.ONSTAGE_openDetail(current.s); });

  /* ---------- timeline (right) ---------- */
  function buildList() {
    var now = new Date();
    list.innerHTML = '';
    rows = [];
    order(now).forEach(function (x, n) {
      var o = nextOpen(x, now) || x.opens[x.opens.length - 1];
      var tag = tagFor(nextOpen(x, now), now);
      var li = document.createElement('li');
      li.className = 't-row';
      li.style.setProperty('--i', n);
      li.style.setProperty('--g', GENRES[x.s.genre] || '#9EC4E8');
      li.tabIndex = 0;
      li.innerHTML =
        '<div class="t-row__when"><b></b><span></span><em></em></div>' +
        '<img class="t-row__img" alt="" loading="lazy">' +
        '<div class="t-row__main"><div class="t-row__meta"><span class="t-tag"></span><span class="t-row__genre"></span></div><div class="t-row__title"></div><div class="t-row__count mono" data-count></div></div>' +
        '<button type="button" class="t-bell"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg></button>';
      li.querySelector('.t-row__when b').textContent = md(o.at);
      li.querySelector('.t-row__when span').textContent = DOW[o.at.getDay()];
      li.querySelector('.t-row__when em').textContent = hm(o.at);
      li.querySelector('.t-row__img').src = x.s.img;
      var tg = li.querySelector('.t-tag'); tg.className = 't-tag t-tag--' + tag.cls; tg.textContent = tag.text;
      li.querySelector('.t-row__genre').textContent = x.s.genre + ' · ' + o.type;
      li.querySelector('.t-row__title').textContent = x.s.title;
      li.setAttribute('aria-label', x.s.title + ', ' + (o.at.getMonth() + 1) + '월 ' + o.at.getDate() + '일 ' + hm(o.at) + ' ' + o.type);
      var bell = li.querySelector('.t-bell');
      bell.setAttribute('data-alarm', x.s.id);
      setAlarmBtn(bell, x);
      bell.addEventListener('click', function (e) { e.stopPropagation(); toggleAlarm(x); });
      li.addEventListener('mouseenter', function () { renderFeature(x); });
      li.addEventListener('focus', function () { renderFeature(x); });
      li.addEventListener('click', function () { renderFeature(x); });
      li.addEventListener('keydown', function (e) {
        if (e.target !== li) return;
        if (e.key === 'Enter' && window.ONSTAGE_openDetail) window.ONSTAGE_openDetail(x.s);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          var sib = e.key === 'ArrowDown' ? li.nextElementSibling : li.previousElementSibling;
          if (sib) sib.focus();
        }
      });
      list.appendChild(li);
      rows.push({ el: li, x: x, count: li.querySelector('[data-count]') });
    });
    $('[data-t-total]').textContent = pad(rows.length);
  }

  /* ---------- live clock + countdowns ---------- */
  var cd = { d: $('[data-cd-d]'), h: $('[data-cd-h]'), m: $('[data-cd-m]'), s: $('[data-cd-s]') };
  var cdLabel = $('[data-cd-label]');
  var lastOrder = '';
  function tick() {
    var now = new Date();
    clock.textContent = md(now) + ' ' + DOW[now.getDay()] + ' ' + hm(now) + ':' + pad(now.getSeconds());

    // re-order once a round opens
    var key = order(now).map(function (x) { return x.s.id; }).join();
    if (key !== lastOrder) { lastOrder = key; var keep = current; buildList(); current = null; renderFeature(keep || order(now)[0]); return; }

    if (current) {
      var o = nextOpen(current, now);
      var p = parts(o ? o.at - now : 0);
      cd.d.textContent = pad(p.d); cd.h.textContent = pad(p.h); cd.m.textContent = pad(p.m); cd.s.textContent = pad(p.s);
      feat.classList.toggle('is-live', !o);
      cdLabel.textContent = o ? o.type + ' 오픈까지' : '지금 예매할 수 있어요';
    }
    rows.forEach(function (r) {
      var o = nextOpen(r.x, now);
      if (!o) { r.count.textContent = 'OPEN · 예매 진행 중'; return; }
      var p = parts(o.at - now);
      r.count.textContent = (p.d ? p.d + 'D ' : '') + pad(p.h) + ':' + pad(p.m) + ':' + pad(p.s) + ' 남음';
    });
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

  tick();
  setInterval(tick, 1000);
})();
