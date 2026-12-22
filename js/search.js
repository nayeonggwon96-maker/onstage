/* search.html — live search over every show on the site.
   URL: search.html?q=검색어&genre=장르 */
(function () {
  var P = window.ONSTAGE_PAGES;
  var $ = function (sel) { return document.querySelector(sel); };
  var input = $('[data-q]'), clearBtn = $('[data-clear]'), list = $('[data-results]');
  var count = $('[data-count]'), empty = $('[data-empty]');

  var GENRES = ['전체', '뮤지컬', '연극', '콘서트', '클래식·무용', '전시', '아동·가족'];
  var POPULAR = ['호두까기인형', '레베카', '성시경', '보티첼리', '겨울왕국', '예술의전당'];

  var state = {
    q: P.param('q') || '',
    genre: GENRES.indexOf(P.param('genre')) > 0 ? P.param('genre') : '전체',
    sort: 'rec'
  };
  input.value = state.q;

  // genre chips
  var chipBox = $('[data-genres]');
  chipBox.innerHTML = GENRES.map(function (g) {
    var dot = g === '전체' ? '' : '<i style="--g:' + (P.genres[g] || '#E8973A') + '"></i>';
    return '<button type="button" class="chip" data-g="' + g + '" aria-pressed="false">' + dot + g + '</button>';
  }).join('');
  chipBox.addEventListener('click', function (e) {
    var b = e.target.closest('[data-g]'); if (!b) return;
    state.genre = b.getAttribute('data-g'); render();
  });

  // popular keywords
  var pop = $('[data-pop]');
  pop.insertAdjacentHTML('beforeend', POPULAR.map(function (w, i) {
    return '<button type="button" data-w="' + P.esc(w) + '"><b>' + (i + 1) + '</b>' + P.esc(w) + '</button>';
  }).join(''));
  pop.addEventListener('click', function (e) {
    var b = e.target.closest('[data-w]'); if (!b) return;
    input.value = state.q = b.getAttribute('data-w'); render(); input.focus();
  });

  // sort
  var sortBtns = [].slice.call(document.querySelectorAll('[data-sort]'));
  sortBtns.forEach(function (b) {
    b.addEventListener('click', function () { state.sort = b.getAttribute('data-sort'); render(); });
  });

  input.addEventListener('input', function () { state.q = input.value; render(); });
  $('[data-search-form]').addEventListener('submit', function (e) { e.preventDefault(); input.blur(); });
  clearBtn.addEventListener('click', function () { input.value = state.q = ''; render(); input.focus(); });

  // search text: ignore spaces, case and the 〈〉 marks
  function norm(s) { return String(s).toLowerCase().replace(/[\s〈〉<>:·,.]/g, ''); }
  function highlight(text, q) {
    var t = String(text), raw = q.trim();
    if (!raw) return P.esc(t);
    var i = t.toLowerCase().indexOf(raw.toLowerCase());
    if (i < 0) return P.esc(t);
    return P.esc(t.slice(0, i)) + '<mark>' + P.esc(t.slice(i, i + raw.length)) + '</mark>' + P.esc(t.slice(i + raw.length));
  }

  var ORDER = { closing: 0, on: 1, soon: 2, ended: 3 };
  function render() {
    var q = norm(state.q);
    var rows = P.shows.map(function (s, i) { return { s: s, i: i, st: P.status(s), r: P.range(s) }; })
      .filter(function (x) {
        if (state.genre !== '전체' && x.s.genre !== state.genre) return false;
        if (!q) return true;
        return [x.s.title, x.s.en, x.s.venue, x.s.genre].some(function (f) { return f && norm(f).indexOf(q) >= 0; });
      });

    rows.sort(function (a, b) {
      if (a.st.ended !== b.st.ended) return a.st.ended ? 1 : -1;
      if (state.sort === 'soon') return a.r.end - b.r.end;
      if (state.sort === 'new') return b.r.start - a.r.start;
      // 추천순: ranked shows first, then by status, then original order
      var ra = a.s.rank || 9, rb = b.s.rank || 9;
      if (ra !== rb) return ra - rb;
      if (ORDER[a.st.cls] !== ORDER[b.st.cls]) return ORDER[a.st.cls] - ORDER[b.st.cls];
      return a.i - b.i;
    });

    list.innerHTML = rows.map(function (x) {
      var s = x.s, href = 'show.html?id=' + encodeURIComponent(s.id), book = 'booking.html?id=' + encodeURIComponent(s.id);
      var tag = '<span class="status-tag status-tag--' + x.st.cls + '">' + x.st.t + '</span>';
      return '<li class="r-card' + (x.st.ended ? ' r-card--ended' : '') + '">' +
        '<a class="r-card__img" href="' + href + '" style="--wall:' + s.wall + '" aria-label="' + P.esc(s.title) + ' 상세 보기">' +
          '<img src="' + s.img + '" alt="" loading="lazy">' + tag + '</a>' +
        '<div class="r-card__meta"><span class="genre-dot" style="--g:' + (P.genres[s.genre] || '#E8973A') + '"><i></i>' + P.esc(s.genre) +
          (s.rank ? ' · RANK ' + s.rank : '') + '</span></div>' +
        '<h3 class="r-card__title"><a href="' + href + '">' + highlight(s.title, state.q) + '</a></h3>' +
        (s.en ? '<div class="r-card__en">' + highlight(s.en, state.q) + '</div>' : '') +
        '<p class="r-card__facts">' + highlight(s.venue, state.q) + '<br>' + P.esc(s.date) + '</p>' +
        (x.st.ended ? '' : '<a class="r-card__book" href="' + book + '">예매하기</a>') +
      '</li>';
    }).join('');

    var label = state.q.trim() ? '‘' + P.esc(state.q.trim()) + '’ 검색 결과 ' : (state.genre === '전체' ? '전체 공연 ' : P.esc(state.genre) + ' 공연 ');
    count.innerHTML = label + '<b>' + rows.length + '</b>건';
    empty.hidden = rows.length > 0;
    clearBtn.hidden = !state.q;

    [].forEach.call(chipBox.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-g') === state.genre ? 'true' : 'false'); });
    sortBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-sort') === state.sort ? 'true' : 'false'); });

    // keep the address in step so the result can be shared or reloaded
    var p = new URLSearchParams();
    if (state.q.trim()) p.set('q', state.q.trim());
    if (state.genre !== '전체') p.set('genre', state.genre);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
  }
  render();
})();
