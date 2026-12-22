/* What this browser remembers (localStorage) — design mock, no server.
   user: { name, email }  · likes: { showId: savedAt }
   bookings: [{ no, id, date, time, seats, total, at }]
   coupons / open-alarms are written by promo.js / ticket-open.js.
   Also swaps the header's 로그인 link for 마이페이지 when signed in. */
(function () {
  function read(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function write(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }

  var S = {
    user: function () { return read('onstage-user', null); },
    signIn: function (u) { write('onstage-user', u); header(); },
    signOut: function () { try { localStorage.removeItem('onstage-user'); } catch (e) {} },

    likes: function () { return read('onstage-likes', {}); },
    isLiked: function (id) { return !!S.likes()[id]; },
    toggleLike: function (id) {
      var l = S.likes();
      if (l[id]) delete l[id]; else l[id] = Date.now();
      write('onstage-likes', l);
      return !!l[id];
    },

    bookings: function () { return read('onstage-bookings', []); },
    addBooking: function (b) { var all = S.bookings(); all.unshift(b); write('onstage-bookings', all); },
    cancelBooking: function (no) { write('onstage-bookings', S.bookings().filter(function (b) { return b.no !== no; })); },

    // accounts made on signup.html (no passwords kept), for 아이디·비밀번호 찾기
    accounts: function () { return read('onstage-accounts', []); },
    addAccount: function (a) { var all = S.accounts().filter(function (x) { return x.email !== a.email; }); all.push(a); write('onstage-accounts', all); },

    // reviews: { bookingNo: { id, rating, text, name, at } } · 1,000P per review
    reviews: function () { return read('onstage-reviews', {}); },
    saveReview: function (no, r) {
      var all = S.reviews(), isNew = !all[no];
      all[no] = r; write('onstage-reviews', all);
      if (isNew) write('onstage-points', S.points() + 1000);
      return isNew;
    },
    reviewsFor: function (id) {
      var all = S.reviews();
      return Object.keys(all).map(function (k) { return all[k]; }).filter(function (r) { return r.id === id; })
        .sort(function (a, b) { return b.at - a.at; });
    },
    points: function () { return read('onstage-points', 0); },

    // membership tier from bookings kept (예시 기준: 3 · 8 · 15편)
    tier: function () {
      var n = S.bookings().length;
      var T = [{ n: 'WELCOME', min: 0 }, { n: 'SILVER', min: 3 }, { n: 'GOLD', min: 8 }, { n: 'VIP', min: 15 }];
      var cur = T[0], next = null;
      T.forEach(function (t, i) { if (n >= t.min) { cur = t; next = T[i + 1] || null; } });
      return { name: cur.n, count: n, next: next ? next.n : '', left: next ? next.min - n : 0 };
    },

    coupons: function () { return read('onstage-coupons', {}); },
    alarms: function () { return read('onstage-open-alarms', {}); },
    setAlarms: function (a) { write('onstage-open-alarms', a); }
  };
  window.ONSTAGE_STORE = S;

  // heart buttons anywhere: <button data-like="showId">
  S.paintLike = function (btn) {
    var on = S.isLiked(btn.getAttribute('data-like'));
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? '관심 공연에서 빼기' : '관심 공연에 추가');
    btn.classList.toggle('is-liked', on);
  };
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-like]');
    if (!btn || !btn.getAttribute('data-like')) return;
    S.toggleLike(btn.getAttribute('data-like'));
    [].forEach.call(document.querySelectorAll('[data-like="' + btn.getAttribute('data-like') + '"]'), S.paintLike);
  });

  function header() {
    var u = S.user();
    [].forEach.call(document.querySelectorAll('.intro__login'), function (a) {
      if (!u) return;
      a.textContent = '마이페이지';
      a.setAttribute('href', 'mypage.html');
      a.removeAttribute('aria-current');
      if (/mypage\.html$/.test(location.pathname)) a.setAttribute('aria-current', 'page');
    });
    [].forEach.call(document.querySelectorAll('[data-like]'), S.paintLike);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', header); else header();
})();
