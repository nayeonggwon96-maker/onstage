/* find.html — 아이디·비밀번호 찾기 against accounts made in this browser (design mock). */
(function () {
  var P = window.ONSTAGE_PAGES, S = window.ONSTAGE_STORE;
  P.tabs();

  function err(el, msg) {
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    document.getElementById(el.id + '-err').textContent = msg;
    return !msg;
  }
  function mask(email) {
    var p = email.split('@'), id = p[0];
    return (id.length <= 2 ? id[0] + '*' : id.slice(0, 2) + id.slice(2).replace(/./g, '*')) + '@' + p[1];
  }
  var tel = document.querySelector('[data-tel]');
  tel.addEventListener('input', function () {
    var v = tel.value.replace(/\D/g, '').slice(0, 11);
    tel.value = v.length > 7 ? v.slice(0, 3) + '-' + v.slice(3, v.length - 4) + '-' + v.slice(-4) : v.length > 3 ? v.slice(0, 3) + '-' + v.slice(3) : v;
  });

  [].forEach.call(document.querySelectorAll('[data-find]'), function (form) {
    var kind = form.getAttribute('data-find'), out = form.querySelector('[data-result]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var accts = S.accounts(), ok = true, hit;
      if (kind === 'id') {
        var n = form.querySelector('#fi-name'), t = form.querySelector('#fi-tel');
        ok = err(n, n.value.trim() ? '' : '이름을 입력해 주세요.') & err(t, /^01\d-\d{3,4}-\d{4}$/.test(t.value) ? '' : '휴대폰 번호를 확인해 주세요.');
        if (!ok) return;
        hit = accts.filter(function (a) { return a.name === n.value.trim() && a.tel === t.value; })[0];
        out.innerHTML = hit
          ? '가입하신 아이디는 <b>' + P.esc(mask(hit.email)) + '</b> 이에요. <a href="login.html">로그인하기 →</a>'
          : '일치하는 회원 정보가 없어요. 이름과 번호를 다시 확인하거나 <a href="signup.html">회원가입</a>해 주세요.';
      } else {
        var m = form.querySelector('#fp-email'), nm = form.querySelector('#fp-name');
        ok = err(m, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.value.trim()) ? '' : '이메일을 확인해 주세요.') & err(nm, nm.value.trim() ? '' : '이름을 입력해 주세요.');
        if (!ok) return;
        hit = accts.filter(function (a) { return a.email === m.value.trim() && a.name === nm.value.trim(); })[0];
        out.innerHTML = hit
          ? '<b>' + P.esc(mask(hit.email)) + '</b>로 비밀번호 재설정 링크를 보냈어요. 30분 안에 메일의 링크를 눌러 주세요.'
          : '일치하는 회원 정보가 없어요. 아이디와 이름을 다시 확인해 주세요.';
      }
      out.classList.toggle('notice--ok', !!hit);
      out.hidden = false;
    });
  });
})();
