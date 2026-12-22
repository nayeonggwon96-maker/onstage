/* Shared helpers for the sub pages (search / login / booking).
   Needs js/shows.js and js/calendar-shows.js loaded first. */
(function () {
  var ALL = [], seen = {};
  (window.ONSTAGE_SHOWS || []).concat(window.ONSTAGE_CALENDAR_SHOWS || []).forEach(function (s) {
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

  window.ONSTAGE_PAGES = {
    shows: ALL, genres: window.ONSTAGE_GENRES || {}, today: today, DAY: DAY,
    dayStart: dayStart, parseDate: parseDate, range: range, status: status,
    esc: esc, find: find, won: won, isLight: isLight, param: param
  };
})();
