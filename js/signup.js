/* signup.html — form checks, then signs this browser in (design mock). */
(function () {
  var $ = function (sel) { return document.querySelector(sel); };
  var form = $('[data-signup]');
  var f = {
    email: $('#su-email'), pw: $('#su-pw'), pw2: $('#su-pw2'),
    name: $('#su-name'), tel: $('#su-tel'), birth: $('#su-birth')
  };
  var all = $('[data-terms-all]');
  var terms = [].slice.call(document.querySelectorAll('[data-term]'));

  function err(el, msg) {
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    document.getElementById(el.id + '-err').textContent = msg;
    return !msg;
  }
  var RULES = {
    email: function (v) { return !v ? '이메일을 입력해 주세요.' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : '이메일 형식을 확인해 주세요.'; },
    pw: function (v) { return v.length < 8 ? '8자 이상 입력해 주세요.' : /[A-Za-z]/.test(v) && /\d/.test(v) ? '' : '영문과 숫자를 함께 써 주세요.'; },
    pw2: function (v) { return !v ? '비밀번호를 한 번 더 입력해 주세요.' : v === f.pw.value ? '' : '비밀번호가 서로 달라요.'; },
    name: function (v) { return v.trim() ? '' : '이름을 입력해 주세요.'; },
    tel: function (v) { return /^01\d-\d{3,4}-\d{4}$/.test(v) ? '' : '휴대폰 번호를 확인해 주세요.'; },
    birth: function (v) {
      if (!/^\d{8}$/.test(v)) return '생년월일 8자리를 입력해 주세요. (예: 19990101)';
      var d = new Date(+v.slice(0, 4), +v.slice(4, 6) - 1, +v.slice(6, 8));
      return d.getMonth() === +v.slice(4, 6) - 1 && d < new Date() ? '' : '날짜를 확인해 주세요.';
    }
  };
  Object.keys(f).forEach(function (k) {
    f[k].addEventListener('blur', function () { if (f[k].value) err(f[k], RULES[k](f[k].value)); });
    f[k].addEventListener('input', function () { if (f[k].getAttribute('aria-invalid') === 'true') err(f[k], RULES[k](f[k].value)); });
  });
  f.tel.addEventListener('input', function () {
    var v = f.tel.value.replace(/\D/g, '').slice(0, 11);
    f.tel.value = v.length > 7 ? v.slice(0, 3) + '-' + v.slice(3, v.length - 4) + '-' + v.slice(-4) : v.length > 3 ? v.slice(0, 3) + '-' + v.slice(3) : v;
  });
  f.birth.addEventListener('input', function () { f.birth.value = f.birth.value.replace(/\D/g, '').slice(0, 8); });

  // 전체 동의
  all.addEventListener('change', function () { terms.forEach(function (t) { t.checked = all.checked; }); });
  terms.forEach(function (t) { t.addEventListener('change', function () { all.checked = terms.every(function (x) { return x.checked; }); }); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    Object.keys(f).forEach(function (k) { if (!err(f[k], RULES[k](f[k].value)) && !bad) bad = f[k]; });
    var need = terms.filter(function (t) { return t.hasAttribute('required') && !t.checked; });
    $('[data-terms-err]').textContent = need.length ? '필수 약관에 동의해 주세요.' : '';
    if (bad) { bad.focus(); return; }
    if (need.length) { need[0].focus(); return; }
    if (window.ONSTAGE_STORE) {
      window.ONSTAGE_STORE.addAccount({ email: f.email.value.trim(), name: f.name.value.trim(), tel: f.tel.value });
      window.ONSTAGE_STORE.signIn({ name: f.name.value.trim(), email: f.email.value.trim() });
    }
    form.hidden = true;
    var done = $('[data-signup-done]');
    done.querySelector('[data-name]').textContent = f.name.value.trim();
    done.hidden = false; done.focus();
  });
})();
