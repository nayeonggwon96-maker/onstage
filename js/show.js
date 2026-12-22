/* show.html?id=공연ID — one show: poster, facts, prices, rating, same-genre shows. */
(function () {
  var P = window.ONSTAGE_PAGES;
  var root = document.querySelector('[data-show]');
  var s = P.find(P.param('id') || '');

  if (!s) {
    root.innerHTML = '<div class="missing"><h1>공연을 찾을 수 없어요</h1><p>주소가 바뀌었거나 판매가 끝난 공연일 수 있어요.</p>' +
      '<a class="btn-main" href="search.html">공연 검색하기</a></div>';
    return;
  }
  document.title = s.title + ' — ON·STAGE';

  var st = P.status(s);
  var prices = (window.ONSTAGE_PRICES || {})[s.id] || [];
  var rate = (window.ONSTAGE_RATINGS || []).filter(function (r) { return r.id === s.id; })[0];
  var info = (window.ONSTAGE_INFO || {})[s.id] || ['', '', []];
  var S = window.ONSTAGE_STORE, mine = S ? S.reviewsFor(s.id) : [];
  var canBook = !st.ended && prices.length;
  var nol = 'https://nol.yanolja.com/ticket/products/' + s.id;
  var map = 'https://map.naver.com/p/search/' + encodeURIComponent(s.venue);
  var gcol = P.genres[s.genre] || '#E8973A';

  function stars(r) {
    var full = Math.round(r);
    return '★★★★★'.slice(0, full) + '☆☆☆☆☆'.slice(0, 5 - full);
  }

  var priceHtml = prices.length
    ? '<ul class="prices">' + prices.map(function (p) {
        return '<li><span>' + P.esc(p[0]) + (p[2] ? '<small>' + P.esc(p[2]) + '</small>' : '') + '</span><b>' + P.won(p[1]) + '</b></li>';
      }).join('') + '</ul><p class="sd__note">NOL 티켓 기본 가격 (2026.12.22 기준) · 기간 한정 가격과 카드 할인가는 빠져 있어요.</p>'
    : '<p class="sd__note">' + (s.id === '26017076' ? '이 공연은 추첨(로터리) 응모로만 판매해요. NOL 티켓에서 응모해 주세요.' : '가격 정보가 아직 없어요.') + '</p>';

  root.innerHTML =
    '<div class="sd">' +
      '<div class="sd__poster" style="--wall:' + s.wall + '"><img src="' + s.img + '" alt="' + P.esc(s.title) + ' 포스터"></div>' +
      '<div>' +
        '<div class="sd__meta"><span class="genre-dot" style="--g:' + gcol + '"><i></i>' + P.esc(s.genre) + '</span>' +
          '<span class="status-tag status-tag--' + st.cls + '">' + st.t + '</span>' +
          (s.rank ? '<span class="mono">장르 랭킹 ' + s.rank + '위</span>' : '') + '</div>' +
        '<h1 class="sd__title">' + P.esc(s.title) + '</h1>' +
        (s.en ? '<div class="sd__en">' + P.esc(s.en) + '</div>' : '') +
        '<dl class="sd__facts">' +
          '<dt>기간</dt><dd>' + P.esc(s.date) + '</dd>' +
          '<dt>장소</dt><dd>' + P.esc(s.venue) + '<a href="' + map + '" target="_blank" rel="noopener">지도 보기 ↗</a></dd>' +
          '<dt>장르</dt><dd>' + P.esc(s.genre) + '</dd>' +
          (info[0] ? '<dt>관람 시간</dt><dd>' + P.esc(info[0]) + '</dd>' : '') +
          (info[1] ? '<dt>관람 등급</dt><dd>' + P.esc(info[1]) + '</dd>' : '') +
          (rate ? '<dt>평점</dt><dd><span class="sd__stars" aria-hidden="true">' + stars(rate.rating) + '</span> ' + rate.rating.toFixed(1) + ' · 후기 ' + rate.count.toLocaleString('ko-KR') + '개</dd>' : '') +
        '</dl>' +
        '<div class="sd__actions">' +
          (canBook ? '<a class="btn-main btn-main--yellow" href="booking.html?id=' + encodeURIComponent(s.id) + '">예매하기</a>'
                   : '<a class="btn-main" href="' + nol + '" target="_blank" rel="noopener">' + (st.ended ? '판매가 끝난 공연이에요' : 'NOL 티켓에서 보기 ↗') + '</a>') +
          '<button type="button" class="icon-btn icon-btn--lg" data-like="' + s.id + '" aria-pressed="false" aria-label="관심 공연에 추가">' +
            '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-9-9a4.6 4.6 0 0 1 9-2.3A4.6 4.6 0 0 1 21 11c-2 4.6-9 9-9 9z"/></svg></button>' +
        '</div>' +
        '<section class="sd__sec"><h2>좌석 가격</h2>' + priceHtml + '</section>' +
        '<section class="sd__sec"><h2>NOL 티켓 예매자 평점</h2>' +
          (rate
            ? '<div class="review-box"><b>' + rate.rating.toFixed(1) + '</b><p>예매자 평균 평점<br>후기 ' + rate.count.toLocaleString('ko-KR') + '개 (NOL 티켓, 2026.12.21 기준)</p><a href="' + nol + '#review" target="_blank" rel="noopener">후기 읽기 ↗</a></div>'
            : '<p class="sd__note">아직 모인 평점이 없어요. <a href="' + nol + '#review" target="_blank" rel="noopener">NOL 티켓에서 후기 보기 ↗</a></p>') +
        '</section>' +
        (info[2].length ? '<section class="sd__sec"><h2>출연</h2><ul class="cast">' + info[2].map(function (n) { return '<li>' + P.esc(n) + '</li>'; }).join('') + '</ul>' +
          '<p class="sd__note">NOL 티켓에 나온 순서대로 최대 6명이에요. 회차별 캐스팅은 <a href="' + nol + '" target="_blank" rel="noopener">NOL 티켓 ↗</a>에서 확인해 주세요.</p></section>' : '') +
        '<section class="sd__sec"><h2>ON·STAGE 관객 후기 <span class="sd__count">' + mine.length + '</span></h2>' +
          (mine.length ? '<ul class="rv-list">' + mine.map(function (r) {
            return '<li class="rv"><div class="rv__top"><span class="sd__stars" aria-label="별점 ' + r.rating + '점">' + stars(r.rating) + '</span><b>' + P.esc(r.name) + '</b><small>' + new Date(r.at).toLocaleDateString('ko-KR') + '</small></div><p>' + P.esc(r.text) + '</p></li>';
          }).join('') + '</ul>'
          : '<p class="sd__note">아직 남겨진 후기가 없어요. 예매한 공연은 마이페이지 &gt; 예매 내역에서 후기를 쓸 수 있어요.</p>') +
        '</section>' +
      '</div>' +
    '</div>';

  // same genre, still on sale
  var rel = P.shows.filter(function (x) { return x.genre === s.genre && x.id !== s.id && !P.status(x).ended; }).slice(0, 4);
  if (rel.length) {
    var sec = document.createElement('section');
    sec.className = 'related';
    sec.innerHTML = '<h2>' + P.esc(s.genre) + ' 공연 더 보기</h2><ul class="results">' + rel.map(function (x) {
      var href = 'show.html?id=' + encodeURIComponent(x.id);
      return '<li class="r-card"><a class="r-card__img" href="' + href + '" style="--wall:' + x.wall + '" aria-label="' + P.esc(x.title) + ' 상세 보기">' +
        '<img src="' + x.img + '" alt="" loading="lazy"></a>' +
        '<h3 class="r-card__title"><a href="' + href + '">' + P.esc(x.title) + '</a></h3>' +
        '<p class="r-card__facts">' + P.esc(x.venue) + '<br>' + P.esc(x.date) + '</p></li>';
    }).join('') + '</ul>';
    root.appendChild(sec);
  }
  if (window.ONSTAGE_STORE) [].forEach.call(root.querySelectorAll('[data-like]'), window.ONSTAGE_STORE.paintLike);
})();
