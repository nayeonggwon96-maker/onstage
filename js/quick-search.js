/* Quick search: the header's magnifier opens a search bar over the page
   instead of going to search.html. Results show while typing; Enter or
   "전체 결과 보기" goes to search.html?q=…  On search.html itself the
   magnifier just focuses the page's own search box.
   Needs js/shows.js (+ calendar-shows.js) for the show list. */
(function () {
  var btns = [].slice.call(document.querySelectorAll('a[aria-label="공연 검색"]'));
  if (!btns.length) return;

  var onSearchPage = /search\.html$/.test(location.pathname);
  if (onSearchPage) {
    btns.forEach(function (b) {
      b.addEventListener('click', function (e) {
        var q = document.querySelector('[data-q]');
        if (q) { e.preventDefault(); q.focus(); q.select(); }
      });
    });
    return;
  }

  var ALL = [], seen = {};
  (window.ONSTAGE_SHOWS || []).concat(window.ONSTAGE_CALENDAR_SHOWS || []).forEach(function (s) {
    if (!seen[s.id]) { seen[s.id] = 1; ALL.push(s); }
  });
  var POPULAR = ['호두까기인형', '레베카', '성시경', '보티첼리', '겨울왕국', '예술의전당'];
  var GEN = window.ONSTAGE_GENRES || {};

  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(t) { return String(t).toLowerCase().replace(/[\s〈〉<>:·,.]/g, ''); }
  function mark(text, q) {
    var t = String(text), i = q ? t.toLowerCase().indexOf(q.toLowerCase()) : -1;
    if (i < 0) return esc(t);
    return esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length));
  }
  function ended(s) {
    var p = s.date.split('—'), e = (p[1] || p[0]).trim().split('.');
    var now = new Date(); now.setHours(0, 0, 0, 0);
    return new Date(+e[0], e[1] - 1, +e[2]) < now;
  }

  var box = document.createElement('div');
  box.className = 'qs';
  box.hidden = true;
  box.innerHTML =
    '<div class="qs__bar" role="dialog" aria-modal="true" aria-label="공연 검색">' +
      '<form class="qs__form" role="search">' +
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>' +
        '<label class="sr-only" for="qs-input">공연 이름이나 공연장으로 검색</label>' +
        '<input id="qs-input" class="qs__input" type="search" placeholder="공연 이름이나 공연장을 입력하세요" autocomplete="off" aria-controls="qs-list">' +
        '<button type="button" class="qs__close" aria-label="검색 닫기"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '</form>' +
      '<div class="qs__body">' +
        '<div class="qs__pop"><span class="mono">인기 검색어</span>' + POPULAR.map(function (w, i) {
          return '<button type="button" data-w="' + esc(w) + '"><b>' + (i + 1) + '</b>' + esc(w) + '</button>';
        }).join('') + '</div>' +
        '<ul class="qs__list" id="qs-list" aria-live="polite"></ul>' +
        '<a class="qs__all" href="search.html" hidden>전체 결과 보기 →</a>' +
      '</div>' +
    '</div>';
  document.body.appendChild(box);

  var input = box.querySelector('.qs__input'), list = box.querySelector('.qs__list'), all = box.querySelector('.qs__all');
  var pop = box.querySelector('.qs__pop'), lastFocus = null;

  function render() {
    var raw = input.value.trim(), q = norm(raw);
    pop.hidden = !!q;
    if (!q) { list.innerHTML = ''; all.hidden = true; return; }
    var rows = ALL.filter(function (s) {
      return [s.title, s.en, s.venue, s.genre].some(function (f) { return f && norm(f).indexOf(q) >= 0; });
    }).sort(function (a, b) { return ended(a) - ended(b); });
    list.innerHTML = rows.length ? rows.slice(0, 6).map(function (s) {
      return '<li><a class="qs__item" href="show.html?id=' + encodeURIComponent(s.id) + '">' +
        '<img src="' + s.img + '" alt="" loading="lazy" style="background:' + s.wall + '">' +
        '<span><small style="--g:' + (GEN[s.genre] || '#E8973A') + '"><i></i>' + esc(s.genre) + (ended(s) ? ' · 공연 종료' : '') + '</small>' +
        '<b>' + mark(s.title, raw) + '</b><em>' + mark(s.venue, raw) + ' · ' + esc(s.date) + '</em></span></a></li>';
    }).join('') : '<li class="qs__none">‘' + esc(raw) + '’에 맞는 공연이 없어요.</li>';
    all.hidden = !rows.length;
    all.textContent = '전체 결과 ' + rows.length + '건 보기 →';
    all.href = 'search.html?q=' + encodeURIComponent(raw);
  }

  function open() {
    lastFocus = document.activeElement;
    box.hidden = false;
    document.documentElement.classList.add('qs-open');
    requestAnimationFrame(function () { box.classList.add('is-on'); input.focus(); input.select(); });
  }
  function close() {
    box.classList.remove('is-on');
    document.documentElement.classList.remove('qs-open');
    box.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  btns.forEach(function (b) {
    b.setAttribute('aria-haspopup', 'dialog');
    b.addEventListener('click', function (e) { e.preventDefault(); open(); });
  });
  input.addEventListener('input', render);
  box.querySelector('.qs__form').addEventListener('submit', function (e) {
    e.preventDefault();
    var raw = input.value.trim();
    location.href = 'search.html' + (raw ? '?q=' + encodeURIComponent(raw) : '');
  });
  box.querySelector('.qs__close').addEventListener('click', close);
  pop.addEventListener('click', function (e) {
    var w = e.target.closest('[data-w]'); if (!w) return;
    input.value = w.getAttribute('data-w'); render(); input.focus();
  });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { close(); return; }
    // arrow keys move between the input and the results
    var items = [].slice.call(list.querySelectorAll('.qs__item'));
    var i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); (items[i + 1] || items[0]).focus(); }
    if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); if (i <= 0) input.focus(); else items[i - 1].focus(); }
    if (e.key === 'Tab') {
      var f = [].slice.call(box.querySelectorAll('input, button:not([hidden]), a:not([hidden])')).filter(function (x) { return x.offsetParent !== null; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
