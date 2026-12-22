/* help.html / policy.html — tabs; on help, FAQ category filter and the 1:1 문의 form. */
(function () {
  var P = window.ONSTAGE_PAGES;
  P.tabs();

  var cats = document.querySelector('[data-faq-cats]');
  if (cats) {
    cats.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]'); if (!b) return;
      var c = b.getAttribute('data-cat');
      [].forEach.call(cats.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      [].forEach.call(document.querySelectorAll('.faq details'), function (d) { d.hidden = c !== '전체' && d.getAttribute('data-c') !== c; });
    });
  }

  var form = document.querySelector('[data-qna]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      [['#q-type', '문의 유형을 골라 주세요.'], ['#q-title', '제목을 입력해 주세요.'], ['#q-body', '내용을 10자 이상 적어 주세요.']].forEach(function (r) {
        var el = form.querySelector(r[0]);
        var ok = r[0] === '#q-body' ? el.value.trim().length >= 10 : !!el.value.trim();
        el.setAttribute('aria-invalid', ok ? 'false' : 'true');
        document.getElementById(el.id + '-err').textContent = ok ? '' : r[1];
        if (!ok && !bad) bad = el;
      });
      if (bad) { bad.focus(); return; }
      var note = form.querySelector('[data-qna-done]');
      note.textContent = '문의가 접수됐어요. 평일 기준 1~2일 안에 답변드릴게요. (시안이라 실제로 보내지지는 않아요)';
      note.hidden = false;
      form.reset();
    });
  }
})();
