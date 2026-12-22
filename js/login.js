/* login.html — form checks only (design mock, nothing is sent). */
(function () {
  var P = window.ONSTAGE_PAGES;
  var $ = function (sel) { return document.querySelector(sel); };
  var form = $('[data-login]'), notice = $('[data-notice]');
  var uid = $('#uid'), pw = $('#pw');

  // poster wall behind the title
  $('[data-wall]').innerHTML = P.shows.slice(0, 9).map(function (s) {
    return '<img src="' + s.img + '" alt="" loading="lazy">';
  }).join('');

  // show / hide password
  var toggle = $('[data-pw-toggle]');
  toggle.addEventListener('click', function () {
    var show = pw.type === 'password';
    pw.type = show ? 'text' : 'password';
    toggle.textContent = show ? '숨기기' : '보기';
    toggle.setAttribute('aria-pressed', show ? 'true' : 'false');
    toggle.setAttribute('aria-label', show ? '비밀번호 숨기기' : '비밀번호 보기');
  });

  function setErr(input, el, msg) {
    el.textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function say(msg, ok) {
    notice.textContent = msg;
    notice.classList.toggle('notice--ok', !!ok);
    notice.hidden = false;
  }

  [uid, pw].forEach(function (el) {
    el.addEventListener('input', function () {
      setErr(el, $(el === uid ? '[data-err-uid]' : '[data-err-pw]'), '');
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    if (!uid.value.trim()) { setErr(uid, $('[data-err-uid]'), '아이디 또는 이메일을 입력해 주세요.'); bad = bad || uid; }
    if (!pw.value) { setErr(pw, $('[data-err-pw]'), '비밀번호를 입력해 주세요.'); bad = bad || pw; }
    else if (pw.value.length < 8) { setErr(pw, $('[data-err-pw]'), '비밀번호는 8자 이상이에요.'); bad = bad || pw; }
    if (bad) { notice.hidden = true; bad.focus(); return; }
    var id = uid.value.trim();
    if (window.ONSTAGE_STORE) window.ONSTAGE_STORE.signIn({ name: id.split('@')[0], email: id.indexOf('@') > 0 ? id : '' });
    say(id.split('@')[0] + '님, 반가워요! 마이페이지로 이동할게요. (시안이라 비밀번호는 확인하지 않아요)', true);
    var next = P.param('next');
    setTimeout(function () { location.href = next && /^[a-z]+\.html/.test(next) ? next : 'mypage.html'; }, 900);
  });

  [].forEach.call(document.querySelectorAll('[data-todo]'), function (b) {
    b.addEventListener('click', function () {
      say('‘' + (b.getAttribute('aria-label') || b.textContent.trim()) + '’ 화면은 아직 준비 중이에요.');
    });
  });
})();
