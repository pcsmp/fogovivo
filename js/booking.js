/* Fogo Vivo Resort — booking & checkout (demo: nothing is sent or stored) */
(function () {
  var form = document.getElementById('booking');
  if (!form) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RESORT_FEE = 15, TAX = 0.05, TEEN_LOFT = 89;
  var steps = $$('.step', form), tabs = $$('.steps li'), cur = 0;
  var money = function (v) { return '$' + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var iso = function (d) { return d.toISOString().slice(0, 10); };
  var nice = function (s) {
    if (!s) return '—';
    var d = new Date(s + 'T12:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  };

  /* defaults from URL (home page booking bar) */
  var q = new URLSearchParams(location.search);
  var ci = $('#checkin'), co = $('#checkout');
  var t = new Date(); t.setDate(t.getDate() + 14);
  var o = new Date(t); o.setDate(o.getDate() + 2);
  ci.min = iso(new Date());
  ci.value = q.get('checkin') || iso(t);
  co.value = q.get('checkout') || iso(o);
  if (q.get('adults')) $('#adults').value = q.get('adults');
  if (q.get('children')) $('#children').value = q.get('children');
  if (q.get('room')) { var r = $('input[name=room][value="' + q.get('room') + '"]'); if (r) r.checked = true; }
  ci.addEventListener('change', function () {
    co.min = ci.value;
    if (co.value <= ci.value) { var d = new Date(ci.value); d.setDate(d.getDate() + 2); co.value = iso(d); }
    update();
  });

  function nights() {
    var a = new Date(ci.value), b = new Date(co.value);
    var n = Math.round((b - a) / 86400000);
    return isNaN(n) || n < 1 ? 0 : n;
  }
  function room() { return $('input[name=room]:checked'); }

  function update() {
    var n = nights(), r = room();
    var rate = r ? parseFloat(r.getAttribute('data-rate')) : 0;
    var teen = $('#teenloft').checked ? TEEN_LOFT : 0;
    var roomTotal = rate * n, teenTotal = teen * n, fee = RESORT_FEE * n;
    var tax = (roomTotal + teenTotal) * TAX;
    var total = roomTotal + teenTotal + fee + tax;
    var adults = +$('#adults').value, kids = +$('#children').value;
    $('#s-dates').textContent = nice(ci.value) + ' – ' + nice(co.value);
    $('#s-guests').textContent = adults + ' adult' + (adults > 1 ? 's' : '') + (kids ? ', ' + kids + ' child' + (kids > 1 ? 'ren' : '') : '');
    $('#s-room').textContent = r ? r.getAttribute('data-name') : 'Select a room';
    $('#s-img').src = r ? r.getAttribute('data-img') : 'images/hero-pool.jpg';
    $('#s-nights').textContent = n + ' night' + (n === 1 ? '' : 's');
    $('#s-rate').textContent = r ? money(rate) + ' × ' + n : '—';
    $('#s-roomtotal').textContent = money(roomTotal);
    $('#s-teenrow').style.display = teen ? '' : 'none';
    $('#s-teen').textContent = money(teenTotal);
    $('#s-fee').textContent = money(fee);
    $('#s-tax').textContent = money(tax);
    $('#s-total').textContent = money(total);
    var pa = $('#pay-amount'); if (pa) pa.textContent = money(total);
    $('#s-passes').textContent = (n >= 2 ? 4 : 2 * n) + ' pool passes per guest';
    return total;
  }
  $$('input,select', form).forEach(function (el) { el.addEventListener('change', update); el.addEventListener('input', update); });

  /* step navigation */
  function go(k) {
    cur = k;
    steps.forEach(function (s, j) { s.classList.toggle('active', j === k); });
    tabs.forEach(function (t, j) { t.classList.toggle('active', j === k); t.classList.toggle('done', j < k); });
    var top = $('.steps').getBoundingClientRect().top + window.scrollY - 120;
    window.scrollTo({ top: top, behavior: 'smooth' });
  }
  function setErr(id, bad) { var f = $(id).closest('.field'); if (f) f.classList.toggle('invalid', bad); return !bad; }
  function validate(k) {
    var ok = true;
    if (k === 0) { ok = setErr('#checkin', !ci.value) && ok; ok = setErr('#checkout', nights() < 1) && ok; }
    if (k === 1 && !room()) { $('#room-err').style.display = 'block'; ok = false; }
    if (k === 1 && room()) $('#room-err').style.display = 'none';
    if (k === 2) {
      ok = setErr('#fname', !$('#fname').value.trim()) && ok;
      ok = setErr('#lname', !$('#lname').value.trim()) && ok;
      ok = setErr('#email', !/^\S+@\S+\.\S+$/.test($('#email').value)) && ok;
      ok = setErr('#phone', $('#phone').value.replace(/\D/g, '').length < 7) && ok;
    }
    return ok;
  }
  $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { if (validate(cur)) go(cur + 1); }); });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { go(cur - 1); }); });

  var payBtn = $('#pay-btn'), modal = $('#soldout');
  payBtn.addEventListener('click', function () {
    var ok = true;
    if (!$('#agree').checked) { $('#agree-err').style.display = 'block'; ok = false; } else $('#agree-err').style.display = 'none';
    if (!ok) return;
    payBtn.classList.add('loading'); payBtn.disabled = true;
    $('.lbl', payBtn).textContent = 'Checking availability…';
    setTimeout(function () {
      payBtn.classList.remove('loading'); payBtn.disabled = false;
      $('.lbl', payBtn).innerHTML = 'Reserve now · <span id="pay-amount"></span>';
      update();
      $('#m-dates').textContent = nice(ci.value) + ' – ' + nice(co.value);
      $('#m-room').textContent = room() ? room().getAttribute('data-name') : 'your room';
      $('#m-main').style.display = ''; $('#m-wait').style.display = 'none';
      modal.classList.add('open');
      $('#m-close').focus();
    }, 2400);
  });
  function close() { modal.classList.remove('open'); }
  $('#m-close').addEventListener('click', close);
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  $('#m-dates-btn').addEventListener('click', function () { close(); go(0); ci.focus(); });
  $('#m-wait-btn').addEventListener('click', function () {
    $('#m-email').textContent = $('#email').value || 'your email';
    $('#m-main').style.display = 'none'; $('#m-wait').style.display = '';
  });

  update();
})();
