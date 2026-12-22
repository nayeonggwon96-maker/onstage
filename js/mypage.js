/* mypage.html — 예매 내역 · 관심 공연 · 쿠폰 · 오픈 알림, all from this browser. */
(function () {
  var P = window.ONSTAGE_PAGES, S = window.ONSTAGE_STORE;
  var $ = function (sel) { return document.querySelector(sel); };
  var user = S.user();

  if (!user) {
    $('[data-me]').innerHTML = '<div class="empty-box"><b>로그인이 필요해요</b><p>예매 내역과 관심 공연은 로그인하면 볼 수 있어요.</p>' +
      '<a class="btn-main" href="login.html?next=mypage.html">로그인하기</a></div>';
    return;
  }

  var COUPONS = [
    { id: 'first', big: '3,000원', n: '첫 예매 할인', d: '장르 상관없이 첫 예매에 바로 할인' },
    { id: 'early', big: '20%', n: '얼리버드', d: '티켓 오픈 후 24시간 안 예매 · 최대 1만 원' },
    { id: 'review', big: '1,000P', n: '관람 후기 적립', d: '관람 후 평점과 후기를 남기면 적립' }
  ];
  var OPENS = {};
  (window.ONSTAGE_TICKET_OPEN || []).forEach(function (x) { OPENS[x.id] = x; });

  function empty(title, text, href, label) {
    return '<div class="empty-box"><b>' + title + '</b><p>' + text + '</p><a class="btn-main btn-main--yellow" href="' + href + '">' + label + '</a></div>';
  }
  function poster(s) { return s ? '<img src="' + s.img + '" alt="">' : '<span></span>'; }

  function render() {
    var bookings = S.bookings(), likes = S.likes(), coupons = S.coupons(), alarms = S.alarms();
    var likeIds = Object.keys(likes).sort(function (a, b) { return likes[b] - likes[a]; }).filter(function (id) { return P.find(id); });
    var alarmIds = Object.keys(alarms).filter(function (id) { return OPENS[id] || P.find(id); });
    var cpCount = COUPONS.filter(function (c) { return coupons[c.id]; }).length;

    $('[data-me-name]').textContent = user.name;
    $('[data-me-mail]').textContent = user.email || '이메일을 등록하지 않았어요';
    $('[data-n="bookings"]').textContent = bookings.length;
    $('[data-n="likes"]').textContent = likeIds.length;
    $('[data-n="coupons"]').textContent = cpCount;
    [['bookings', bookings.length], ['likes', likeIds.length], ['coupons', cpCount], ['alarms', alarmIds.length]].forEach(function (x) {
      $('[data-tab="' + x[0] + '"] em').textContent = x[1];
    });

    // 예매 내역
    $('[data-panel="bookings"]').innerHTML = bookings.length ? '<ul class="bk-list">' + bookings.map(function (b) {
      var s = P.find(b.id), past = P.parseDate(b.date) < P.today;
      return '<li class="bk' + (past ? ' bk--past' : '') + '">' + poster(s) +
        '<div><div class="bk__no">예매번호 ' + P.esc(b.no) + (past ? ' · 관람 완료' : '') + '</div>' +
        '<h3 class="bk__title"><a href="show.html?id=' + encodeURIComponent(b.id) + '">' + P.esc(s ? s.title : b.id) + '</a></h3>' +
        '<p class="bk__info">' + P.esc(b.date) + ' ' + P.esc(b.time) + ' · ' + P.esc(s ? s.venue : '') + '<br>' + P.esc(b.seats) + '</p></div>' +
        '<div class="bk__side"><b>' + P.won(b.total) + '</b>' +
          (past ? '' : '<button type="button" class="small-btn small-btn--danger" data-cancel="' + P.esc(b.no) + '">예매 취소</button>') + '</div></li>';
    }).join('') + '</ul>' : empty('아직 예매한 공연이 없어요', '보고 싶은 공연을 골라 예매해 보세요.', 'booking.html', '예매하러 가기');

    // 관심 공연
    $('[data-panel="likes"]').innerHTML = likeIds.length ? '<ul class="results">' + likeIds.map(function (id) {
      var s = P.find(id), href = 'show.html?id=' + encodeURIComponent(id), stt = P.status(s);
      return '<li class="r-card"><a class="r-card__img" href="' + href + '" style="--wall:' + s.wall + '" aria-label="' + P.esc(s.title) + ' 상세 보기">' +
        '<img src="' + s.img + '" alt="" loading="lazy"><span class="status-tag status-tag--' + stt.cls + '">' + stt.t + '</span></a>' +
        '<h3 class="r-card__title"><a href="' + href + '">' + P.esc(s.title) + '</a></h3>' +
        '<p class="r-card__facts">' + P.esc(s.venue) + '<br>' + P.esc(s.date) + '</p>' +
        '<button type="button" class="small-btn" style="margin-top:12px;align-self:flex-start" data-unlike="' + id + '">관심 공연에서 빼기</button></li>';
    }).join('') + '</ul>' : empty('관심 공연이 없어요', '공연 상세에서 하트를 누르면 여기에 모여요.', 'search.html', '공연 둘러보기');

    // 쿠폰
    $('[data-panel="coupons"]').innerHTML = '<ul class="cp-list">' + COUPONS.map(function (c) {
      var has = coupons[c.id];
      return '<li class="cp' + (has ? '' : ' is-off') + '"><b>' + c.big + '</b><span>' + c.n + '</span><p>' + c.d + '</p><p>' +
        (has ? '받기 완료 · 2026.12.31까지' : '<a href="index.html#promo">메인 이벤트에서 받기 →</a>') + '</p></li>';
    }).join('') + '</ul>';

    // 오픈 알림
    $('[data-panel="alarms"]').innerHTML = alarmIds.length ? '<ul class="al-list">' + alarmIds.map(function (id) {
      var s = OPENS[id] || P.find(id), o = OPENS[id];
      var next = o ? o.opens.filter(function (x) { return new Date(x.at) > new Date(); })[0] : null;
      var when = next ? next.type + ' · ' + next.at.slice(0, 10).replace(/-/g, '.') + ' ' + next.at.slice(11, 16) : '오픈 일정이 지났어요';
      return '<li class="al">' + poster(s) + '<div><b>' + P.esc(s.title) + '</b><small>' + P.esc(when) + '</small></div>' +
        '<button type="button" class="small-btn" data-unalarm="' + id + '">알림 끄기</button></li>';
    }).join('') + '</ul>' : empty('받기로 한 오픈 알림이 없어요', '메인의 티켓 오픈 예정에서 종 버튼을 누르면 여기에 모여요.', 'index.html#tickets', '오픈 예정 보기');
  }

  document.addEventListener('click', function (e) {
    var c = e.target.closest('[data-cancel]'), u = e.target.closest('[data-unlike]'), a = e.target.closest('[data-unalarm]');
    if (c) {
      if (!confirm('이 예매를 취소할까요? 시안이라 실제 환불은 이뤄지지 않아요.')) return;
      S.cancelBooking(c.getAttribute('data-cancel')); render();
    } else if (u) { S.toggleLike(u.getAttribute('data-unlike')); render(); }
    else if (a) { var al = S.alarms(); delete al[a.getAttribute('data-unalarm')]; S.setAlarms(al); render(); }
  });
  $('[data-logout]').addEventListener('click', function () { S.signOut(); location.href = 'index.html'; });

  render();
  P.tabs();
})();
