/* =========================================================
   ON·STAGE — Programme section (ROOM 02)
   Left: a month calendar. Hovering (or focusing) a date opens a
   small popover under it and lists, on the right, the gallery shows
   running that day as cards (title, 장소/기간, 상세보기, image).
   Clicking pins the date; leaving the calendar returns to the pinned
   date. Cards open the shared detail dialog.
   ========================================================= */
(function () {
  'use strict';

  var SHOWS = window.ONSTAGE_SHOWS || [];
  var EXTRA = window.ONSTAGE_CALENDAR_SHOWS || [];
  var GENRES = window.ONSTAGE_GENRES || {};
  var root = document.querySelector('[data-programme]');
  if (!root || !SHOWS.length) return;

  var DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  var DOW_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var DAY_MS = 86400000;
  var DOT_MAX = 8;   // dots per calendar day
  var POP_MAX = 6;   // titles in the hover popover
  // one-letter badge per genre, used in the popover circles
  var ABBR = { '뮤지컬': '뮤', '연극': '연', '콘서트': '콘', '클래식·무용': '클', '전시': '전', '아동·가족': '아' };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayStart(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function parseDate(str) { var p = str.trim().split('.'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function sameDay(a, b) { return a && b && +a === +b; }
  function short(d) { return String(d.getFullYear()).slice(2) + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()); }

  // "2026.11.24 — 2027.03.14" or a single "2027.01.02"
  // gallery shows open by index; calendar-only shows open by object
  var shows = SHOWS.concat(EXTRA).map(function (s, i) {
    var parts = s.date.split('—');
    var start = parseDate(parts[0]);
    var end = parts[1] ? parseDate(parts[1]) : start;
    return { s: s, ref: i < SHOWS.length ? i : s, start: start, end: end, color: GENRES[s.genre] || '#4D96C4' };
  });

  function runningOn(day) {
    return shows.filter(function (x) { return x.start <= day && day <= x.end; });
  }
  function status(x, day) {
    var left = Math.round((x.end - day) / DAY_MS);
    if (+x.start === +day) return { cls: 'opening', text: '오늘 개막' };
    if (left === 0) return { cls: 'closing', text: '오늘 폐막' };
    if (left <= 14) return { cls: 'closing', text: '폐막 D-' + left };
    return { cls: 'running', text: '' };
  }
  function sorted(day) {
    var w = { opening: 0, closing: 1, running: 2 };
    return runningOn(day).sort(function (a, b) {
      return (w[status(a, day).cls] - w[status(b, day).cls]) || (a.end - b.end);
    });
  }
  // light genre colours (yellow) need dark text on top
  function inkOn(hex) {
    var n = parseInt(hex.slice(1), 16);
    var l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    return l > 0.7 ? '#212121' : '#fff';
  }

  /* ---------- legend ---------- */
  var legend = root.querySelector('[data-legend]');
  var seen = {};
  SHOWS.concat(EXTRA).forEach(function (s) {
    if (seen[s.genre]) return; seen[s.genre] = 1;
    var li = document.createElement('li');
    li.innerHTML = '<i></i><span></span>';
    li.style.setProperty('--g', GENRES[s.genre] || '#4D96C4');
    li.lastChild.textContent = s.genre;
    legend.appendChild(li);
  });

  /* ---------- month calendar (left) ---------- */
  var today = dayStart(new Date());
  var grid = root.querySelector('[data-cal-grid]');
  var monthEl = root.querySelector('[data-cal-month]');
  var pop = root.querySelector('[data-cal-pop]');
  var popList = root.querySelector('[data-cal-pop-list]');
  var listEl = root.querySelector('[data-list]');
  var dateEl = root.querySelector('[data-sel-date]');
  var countEl = root.querySelector('[data-sel-count]');
  var viewY = today.getFullYear(), viewM = today.getMonth();
  var pinned = today;      // clicked date
  var shown = null;        // date currently listed on the right
  var cells = [];

  function buildMonth() {
    grid.innerHTML = '';
    cells = [];
    monthEl.textContent = viewY + ' . ' + pad(viewM + 1);

    var lead = new Date(viewY, viewM, 1).getDay();
    var last = new Date(viewY, viewM + 1, 0).getDate();
    var pinnedIn = pinned.getFullYear() === viewY && pinned.getMonth() === viewM;
    // leading blanks, like a printed calendar
    for (var b = 0; b < lead; b++) {
      var blank = document.createElement('span');
      blank.className = 'cal__blank';
      grid.appendChild(blank);
    }
    for (var d = 1; d <= last; d++) {
      var date = new Date(viewY, viewM, d);
      var list = runningOn(date);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal__day' +
        (sameDay(date, today) ? ' is-today' : '') +
        (date.getDay() === 0 ? ' is-sun' : '') +
        (date.getDay() === 6 ? ' is-sat' : '') +
        (date < today ? ' is-past' : '') +
        (list.length ? '' : ' is-empty');
      btn.setAttribute('role', 'gridcell');
      btn.setAttribute('aria-pressed', sameDay(date, pinned) ? 'true' : 'false');
      btn.tabIndex = (pinnedIn ? sameDay(date, pinned) : d === 1) ? 0 : -1;
      btn.setAttribute('aria-label', (date.getMonth() + 1) + '월 ' + date.getDate() + '일 ' + DOW_KO[date.getDay()] + '요일, 공연 ' + list.length + '개');
      btn.innerHTML = '<span class="cal__num"></span><span class="cal__dots"></span>';
      btn.firstChild.textContent = d;
      // up to DOT_MAX dots, then a "+n"
      list.slice(0, DOT_MAX).forEach(function (x) { var i = document.createElement('i'); i.style.setProperty('--g', x.color); btn.lastChild.appendChild(i); });
      if (list.length > DOT_MAX) { var more = document.createElement('em'); more.textContent = '+' + (list.length - DOT_MAX); btn.lastChild.appendChild(more); }
      btn._date = date;
      btn.addEventListener('mouseenter', onEnter);
      btn.addEventListener('focus', onEnter);
      btn.addEventListener('click', onClick);
      grid.appendChild(btn);
      cells.push(btn);
    }
  }

  function onEnter(e) {
    var c = e.currentTarget;
    markHover(c);
    showPop(c);
    render(c._date);
  }
  function onClick(e) {
    pinned = e.currentTarget._date;
    cells.forEach(function (c) { c.setAttribute('aria-pressed', sameDay(c._date, pinned) ? 'true' : 'false'); });
    render(pinned);
  }
  function markHover(cell) { cells.forEach(function (c) { c.classList.toggle('is-hover', c === cell); }); }

  /* popover under the hovered date */
  function showPop(cell) {
    var list = sorted(cell._date);
    if (!list.length) { hidePop(); return; }
    popList.innerHTML = '';
    list.slice(0, POP_MAX).forEach(function (x) {
      var li = document.createElement('li');
      li.innerHTML = '<b></b><span></span>';
      li.firstChild.textContent = ABBR[x.s.genre] || x.s.genre.charAt(0);
      li.firstChild.style.background = x.color;
      li.firstChild.style.color = inkOn(x.color);
      li.lastChild.textContent = x.s.title;
      popList.appendChild(li);
    });
    if (list.length > POP_MAX) {
      var rest = document.createElement('li');
      rest.className = 'cal__pop-more';
      rest.textContent = '외 ' + (list.length - POP_MAX) + '편 — 오른쪽 목록에서 모두 보기';
      popList.appendChild(rest);
    }
    // place under the cell, kept inside the calendar
    var body = grid.parentNode;
    var bw = body.clientWidth;
    pop.style.visibility = 'hidden';
    pop.classList.add('is-on');
    var pw = pop.offsetWidth;
    var left = cell.offsetLeft + cell.offsetWidth / 2 - pw / 2;
    left = Math.max(0, Math.min(bw - pw, left));
    pop.style.left = left + 'px';
    pop.style.top = (cell.offsetTop + cell.offsetHeight + 6) + 'px';
    pop.style.setProperty('--arrow', (cell.offsetLeft + cell.offsetWidth / 2 - left) + 'px');
    pop.style.visibility = '';
  }
  function hidePop() { pop.classList.remove('is-on'); }

  // leaving the calendar returns the list to the pinned date
  grid.addEventListener('mouseleave', function () {
    markHover(null); hidePop();
    if (!grid.contains(document.activeElement)) render(pinned);
  });
  grid.addEventListener('focusout', function (e) {
    if (!grid.contains(e.relatedTarget)) { markHover(null); hidePop(); render(pinned); }
  });

  function focusDate(d) {
    for (var i = 0; i < cells.length; i++) {
      if (sameDay(cells[i]._date, d)) {
        cells.forEach(function (c) { c.tabIndex = -1; });
        cells[i].tabIndex = 0; cells[i].focus(); return;
      }
    }
  }
  grid.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { hidePop(); return; }
    var step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key];
    if (!step) return;
    e.preventDefault();
    var cur = document.activeElement && document.activeElement._date;
    if (!cur) return;
    var next = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + step);
    if (next.getMonth() !== viewM || next.getFullYear() !== viewY) { viewY = next.getFullYear(); viewM = next.getMonth(); buildMonth(); }
    focusDate(next);
  });
  function shiftMonth(n) {
    var d = new Date(viewY, viewM + n, 1);
    viewY = d.getFullYear(); viewM = d.getMonth();
    hidePop(); buildMonth();
  }
  root.querySelector('[data-cal-prev]').addEventListener('click', function () { shiftMonth(-1); });
  root.querySelector('[data-cal-next]').addEventListener('click', function () { shiftMonth(1); });

  /* ---------- cards (right) ---------- */
  function render(day) {
    if (sameDay(day, shown)) return;
    shown = day;
    var list = sorted(day);

    dateEl.innerHTML = '';
    var b = document.createElement('b');
    b.textContent = pad(day.getMonth() + 1) + '.' + pad(day.getDate());
    dateEl.appendChild(b);
    dateEl.appendChild(document.createTextNode(' ' + DOW[day.getDay()]));
    var closing = list.filter(function (x) { return status(x, day).cls === 'closing'; }).length;
    countEl.textContent = '공연 ' + list.length + '편' + (closing ? ' · 폐막 임박 ' + closing : '');

    listEl.innerHTML = '';
    listEl.scrollTop = 0;
    if (!list.length) {
      var empty = document.createElement('li');
      empty.className = 'programme__empty';
      empty.textContent = '이날은 전시관에 걸린 공연이 쉬어 갑니다. 다른 날짜에 마우스를 올려 보세요.';
      listEl.appendChild(empty);
      return;
    }
    list.forEach(function (x, n) {
      var st = status(x, day);
      var li = document.createElement('li');
      li.className = 'show-card';
      li.style.setProperty('--i', n);
      li.style.setProperty('--g', x.color);
      li.style.setProperty('--wall', x.s.wall || '#333');
      li.innerHTML =
        '<div class="show-card__genre"><i></i><span></span></div>' +
        '<div class="show-card__info">' +
          '<h3 class="show-card__title"></h3>' +
          '<dl class="show-card__facts"><div><dt>장소</dt><dd data-v></dd></div><div><dt>기간</dt><dd data-p></dd></div></dl>' +
          '<button type="button" class="show-card__more">상세보기</button>' +
        '</div>' +
        '<div class="show-card__img"><img alt="" loading="lazy"></div>';
      li.querySelector('.show-card__genre span').textContent = x.s.genre;
      li.querySelector('.show-card__title').textContent = x.s.title;
      li.querySelector('[data-v]').textContent = x.s.venue;
      li.querySelector('[data-p]').textContent = sameDay(x.start, x.end) ? short(x.start) : short(x.start) + ' ~ ' + short(x.end).slice(short(x.end).slice(0,2) === short(x.start).slice(0,2) ? 3 : 0);
      var img = li.querySelector('img');
      img.src = x.s.img;
      img.alt = x.s.title + ' 포스터';
      if (st.text) {
        var tag = document.createElement('span');
        tag.className = 'show-card__tag show-card__tag--' + st.cls;
        tag.textContent = st.text;
        li.querySelector('.show-card__img').appendChild(tag);
      }
      var more = li.querySelector('.show-card__more');
      more.setAttribute('aria-label', x.s.title + ' 상세보기');
      more.addEventListener('click', function () { if (window.ONSTAGE_openDetail) window.ONSTAGE_openDetail(x.ref); });
      li.querySelector('.show-card__img').addEventListener('click', function () { if (window.ONSTAGE_openDetail) window.ONSTAGE_openDetail(x.ref); });
      listEl.appendChild(li);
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

  buildMonth();
  render(pinned);
})();
