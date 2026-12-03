/* Fogo Vivo Resort — site interactions */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nativeVT = 'onpagereveal' in window; // browser animates cross-page navigation itself
  if (nativeVT) document.documentElement.classList.add('vt-native');

  /* ---------- Page transitions (fallback for browsers without view transitions) ---------- */
  if (!nativeVT && !reduce) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || a.target === '_blank' || a.hasAttribute('download')) return;
      if (/^(mailto:|tel:|https?:)/i.test(href) || /\.pdf($|\?)/i.test(href)) return;
      var url = new URL(a.href, location.href);
      if (url.pathname === location.pathname && url.hash) return;
      e.preventDefault();
      document.body.classList.add('leaving');
      setTimeout(function () { location.href = a.href; }, 420);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) document.body.classList.remove('leaving'); });
  }

  /* ---------- Header ---------- */
  var header = document.querySelector('.site-header');
  var toTop = document.querySelector('.to-top');
  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 10);
    if (toTop) toTop.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.nav');
  if (toggle && nav) toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* ---------- Carousels ---------- */
  document.querySelectorAll('[data-carousel]').forEach(function (root) {
    var track = root.querySelector('.carousel-track');
    var slides = root.querySelectorAll('.slide');
    var dotsBox = root.querySelector('.dots');
    var i = 0, n = slides.length, timer = null, dots = [];
    var delay = parseInt(root.getAttribute('data-interval') || '6000', 10);
    slides.forEach(function (s, k) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', 'Slide ' + (k + 1) + ' of ' + n);
      b.addEventListener('click', function () { go(k); restart(); });
      dotsBox.appendChild(b); dots.push(b);
    });
    function go(k) {
      i = (k + n) % n;
      track.style.transform = 'translateX(' + (-100 * i) + '%)';
      dots.forEach(function (d, j) { d.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
      slides.forEach(function (s, j) { s.setAttribute('aria-hidden', j === i ? 'false' : 'true'); });
    }
    function restart() { clearInterval(timer); if (!reduce) timer = setInterval(function () { go(i + 1); }, delay); }
    root.querySelector('.car-prev').addEventListener('click', function () { go(i - 1); restart(); });
    root.querySelector('.car-next').addEventListener('click', function () { go(i + 1); restart(); });
    root.addEventListener('mouseenter', function () { clearInterval(timer); });
    root.addEventListener('mouseleave', restart);
    var x0 = null;
    root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); restart(); }
      x0 = null;
    });
    go(0); restart();
  });

  /* ---------- Scroll reveal + chart bars ---------- */
  var revealEls = document.querySelectorAll('.reveal, .bar-fill');
  function show(el) {
    if (el.classList.contains('bar-fill')) el.style.width = el.getAttribute('data-w');
    else el.classList.add('in');
  }
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else revealEls.forEach(show);

  /* ---------- Booking bar defaults (home page) ---------- */
  var ci = document.getElementById('bb-in'), co = document.getElementById('bb-out');
  if (ci && co) {
    var t = new Date(); t.setDate(t.getDate() + 14);
    var o = new Date(t); o.setDate(o.getDate() + 2);
    var iso = function (d) { return d.toISOString().slice(0, 10); };
    ci.value = iso(t); co.value = iso(o); ci.min = iso(new Date());
    ci.addEventListener('change', function () {
      var d = new Date(ci.value); d.setDate(d.getDate() + 2); co.min = ci.value;
      if (co.value <= ci.value) co.value = iso(d);
    });
  }

  /* ---------- Newsletter ---------- */
  document.querySelectorAll('.newsletter form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = f.querySelector('input');
      if (!input.value || input.value.indexOf('@') < 1) { input.focus(); return; }
      f.innerHTML = '<p style="margin:0;font-weight:600;color:#fff">Obrigado! You\'re on the list for offers and news.</p>';
    });
  });
})();
