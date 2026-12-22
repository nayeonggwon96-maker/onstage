/* Shared helpers for the sub pages (search / login / booking).
   Needs js/shows.js and js/calendar-shows.js loaded first. */
(function () {
  var ALL = [], seen = {};
  (window.ONSTAGE_SHOWS || []).concat(window.ONSTAGE_CALENDAR_SHOWS || [], window.ONSTAGE_TICKET_OPEN || []).forEach(function (s) {
    if (seen[s.id]) return;
    seen[s.id] = true;
    ALL.push(s);
  });

  function dayStart(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function parseDate(str) { var p = str.trim().split('.'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function range(s) {
    var parts = s.date.split('—');
    var a = parseDate(parts[0]), b = parseDate(parts[1] || parts[0]);
    return { start: a, end: b };
  }
  var DAY = 864e5;
  var today = dayStart(new Date());

  // 공연 중 · 마감 임박(7일 이내 종료) · 오픈 예정 · 종료
  function status(s) {
    var r = range(s);
    if (r.end < today) return { t: '공연 종료', cls: 'ended', ended: true };
    if (r.start > today) {
      var d = Math.round((r.start - today) / DAY);
      return { t: d <= 7 ? 'D-' + d : '오픈 예정', cls: 'soon' };
    }
    var left = Math.round((r.end - today) / DAY);
    if (left <= 7) return { t: left === 0 ? '오늘 마감' : '마감 D-' + left, cls: 'closing' };
    return { t: '공연 중', cls: 'on' };
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function find(id) { for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i]; return null; }
  function won(n) { return n.toLocaleString('ko-KR') + '원'; }
  function isLight(hex) {
    var h = hex.replace('#', '');
    var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 > 150;
  }
  function param(name) { return new URLSearchParams(location.search).get(name); }

  /* tabs: buttons [data-tab=name] inside .tabs, panels [data-panel=name].
     The address hash picks the tab (help.html#faq) and follows clicks. */
  function tabs(onChange) {
    var btns = [].slice.call(document.querySelectorAll('[data-tab]'));
    var panels = [].slice.call(document.querySelectorAll('[data-panel]'));
    if (!btns.length) return;
    function show(name, focus) {
      if (!btns.some(function (b) { return b.getAttribute('data-tab') === name; })) name = btns[0].getAttribute('data-tab');
      btns.forEach(function (b) {
        var on = b.getAttribute('data-tab') === name;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== name; });
      if (focus) { var b = btns.filter(function (x) { return x.getAttribute('data-tab') === name; })[0]; b.focus(); }
      if (onChange) onChange(name);
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { history.replaceState(null, '', '#' + b.getAttribute('data-tab')); show(b.getAttribute('data-tab')); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0; if (!d) return;
        e.preventDefault();
        var n = btns[(i + d + btns.length) % btns.length];
        history.replaceState(null, '', '#' + n.getAttribute('data-tab'));
        show(n.getAttribute('data-tab'), true);
      });
    });
    window.addEventListener('hashchange', function () { show(location.hash.slice(1)); });
    show(location.hash.slice(1));
  }

  window.ONSTAGE_PAGES = {
    shows: ALL, genres: window.ONSTAGE_GENRES || {}, today: today, DAY: DAY,
    dayStart: dayStart, parseDate: parseDate, range: range, status: status,
    esc: esc, find: find, won: won, isLight: isLight, param: param, tabs: tabs
  };
})();
