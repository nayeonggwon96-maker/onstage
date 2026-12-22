/* Quick search (header field): the magnifier grows into a search field right
   inside the header, and a small card under it lists matches while typing.
   The page underneath stays visible. Enter or "전체 결과 보기" goes to
   search.html?q=…  On search.html the magnifier just focuses that page's box.
   Needs js/shows.js (+ calendar-shows.js) for the show list. */
(function () {
  var btns = [].slice.call(document.querySelectorAll('a[aria-label="공연 검색"]'));
  if (!btns.length) return;

  if (/search\.html$/.test(location.pathname)) {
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
  var MAX = 5;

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

  btns.forEach(function (btn) {
    var actions = btn.parentNode, header = btn.closest('header');
    actions.classList.add('qa-host');

    var form = document.createElement('form');
    form.className = 'qa';
    form.setAttribute('role', 'search');
    form.hidden = true;
    form.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>' +
      '<input class="qa__input" type="search" placeholder="공연 이름이나 공연장" autocomplete="off" aria-label="공연 이름이나 공연장으로 검색" aria-autocomplete="list" aria-expanded="false">' +
      '<button type="button" class="qa__close" aria-label="검색 닫기"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    var drop = document.createElement('div');
    drop.className = 'qa-drop';
    drop.hidden = true;
    actions.appendChild(form);
    actions.appendChild(drop);

    var input = form.querySelector('input'), id = 'qa-list-' + Math.random().toString(36).slice(2, 7);
    input.setAttribute('aria-controls', id);

    function place() {
      // the field grows leftwards from the magnifier; keep both inside the window
      // on narrow screens it spans the whole header instead
      var host = actions.getBoundingClientRect(), b = btn.getBoundingClientRect();
      var vw = document.documentElement.clientWidth, narrow = vw < 700;
      var edge = narrow ? vw - 16 : b.right;
      var right = host.right - edge;
      form.style.right = right + 'px';
      form.style.width = (narrow ? vw - 32 : Math.min(380, edge - 16)) + 'px';
      drop.style.right = right + 'px';
      drop.style.width = (narrow ? vw - 32 : Math.min(440, edge - 16)) + 'px';
    }

    function render() {
      var raw = input.value.trim(), q = norm(raw), html;
      if (!q) {
        html = '<div class="qa-drop__h"><span>인기 검색어</span></div><div class="qa-pop">' + POPULAR.map(function (w, i) {
          return '<button type="button" data-w="' + esc(w) + '"><b>' + (i + 1) + '</b>' + esc(w) + '</button>';
        }).join('') + '</div>';
      } else {
        var rows = ALL.filter(function (s) {
          return [s.title, s.en, s.venue, s.genre].some(function (f) { return f && norm(f).indexOf(q) >= 0; });
        }).sort(function (a, b) { return ended(a) - ended(b); });
        html = '<div class="qa-drop__h"><span>공연 ' + rows.length + '건</span><span>↑↓ 이동 · Enter 열기</span></div>';
        html += rows.length ? '<ul class="qa-list" id="' + id + '">' + rows.slice(0, MAX).map(function (s) {
          return '<li><a class="qa-item" href="show.html?id=' + encodeURIComponent(s.id) + '">' +
            '<img src="' + s.img + '" alt="" loading="lazy" style="background:' + s.wall + '">' +
            '<span><b>' + mark(s.title, raw) + '</b><em><i style="--g:' + (GEN[s.genre] || '#E8973A') + '"></i><span>' + mark(s.venue, raw) + (ended(s) ? ' · 공연 종료' : '') + '</span></em></span></a></li>';
        }).join('') + '</ul>' : '<p class="qa-none">‘' + esc(raw) + '’에 맞는 공연이 없어요.</p>';
        if (rows.length) html += '<a class="qa-all" href="search.html?q=' + encodeURIComponent(raw) + '">‘' + esc(raw) + '’ 전체 결과 보기 →</a>';
      }
      drop.innerHTML = html;
    }

    function open() {
      place();
      render();
      form.hidden = false; drop.hidden = false;
      btn.classList.add('is-hidden');
      if (header) header.classList.add('is-searching');
      input.setAttribute('aria-expanded', 'true');
      input.focus();
    }
    function close(refocus) {
      form.hidden = true; drop.hidden = true;
      btn.classList.remove('is-hidden');
      if (header) header.classList.remove('is-searching');
      input.setAttribute('aria-expanded', 'false');
      if (refocus) btn.focus();
    }

    btn.setAttribute('aria-haspopup', 'true');
    btn.addEventListener('click', function (e) { e.preventDefault(); open(); });
    input.addEventListener('input', render);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var raw = input.value.trim();
      location.href = 'search.html' + (raw ? '?q=' + encodeURIComponent(raw) : '');
    });
    form.querySelector('.qa__close').addEventListener('click', function () { close(true); });
    drop.addEventListener('click', function (e) {
      var w = e.target.closest('[data-w]'); if (!w) return;
      input.value = w.getAttribute('data-w'); render(); input.focus();
    });
    // keyboard: Esc closes, arrows move between the field and the results
    [form, drop].forEach(function (el) {
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { close(true); return; }
        var items = [].slice.call(drop.querySelectorAll('.qa-item'));
        var i = items.indexOf(document.activeElement);
        if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); (items[i + 1] || items[0]).focus(); }
        if (e.key === 'ArrowUp' && items.length && i >= 0) { e.preventDefault(); if (i === 0) input.focus(); else items[i - 1].focus(); }
      });
    });
    // clicking or tabbing anywhere else closes it
    document.addEventListener('pointerdown', function (e) {
      if (!form.hidden && !form.contains(e.target) && !drop.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(false);
    });
    document.addEventListener('focusin', function (e) {
      if (!form.hidden && !form.contains(e.target) && !drop.contains(e.target)) close(false);
    });
    window.addEventListener('resize', function () { if (!form.hidden) place(); });
  });
})();
