// The aura: a soft glow fixed behind the whole page. It follows the mouse slowly (the big glow lags, the small one lags more),
// is full strength at the top and fades to faint once you scroll past the hero.
(function () {
  var hero = document.querySelector('.hero-home');
  var box = document.createElement('div'); box.className = 'aura'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<i></i><i></i>'; document.body.prepend(box);
  var FAINT = 0.22;
  var fading = false;
  function fade() {
    fading = false;
    var h = hero ? hero.offsetHeight : innerHeight, f = 1 - scrollY / (h * 0.9);
    f = Math.max(0, Math.min(1, f));
    box.style.setProperty('--af', (FAINT + (1 - FAINT) * f).toFixed(3));
  }
  addEventListener('scroll', function () { if (!fading) { fading = true; requestAnimationFrame(fade); } }, { passive: true });
  fade();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover)').matches) return;
  var vw = innerWidth / 100;
  var home = { x: 72 * vw, y: 8 * vw + 70 }, a = { x: home.x, y: home.y }, b = { x: 58 * vw, y: 22 * vw + 70 }, to = { x: home.x, y: home.y }, running = false, last = 0;
  function set() {
    box.style.setProperty('--ax', a.x + 'px'); box.style.setProperty('--ay', a.y + 'px');
    box.style.setProperty('--bx', b.x + 'px'); box.style.setProperty('--by', b.y + 'px');
  }
  function frame(t) {
    var dt = Math.min(50, t - last) / 1000; last = t;
    var ka = 1 - Math.exp(-dt * 2.2), kb = 1 - Math.exp(-dt * 1.2);
    a.x += (to.x - a.x) * ka; a.y += (to.y - a.y) * ka;
    b.x += (to.x - 120 - b.x) * kb; b.y += (to.y + 80 - b.y) * kb;
    set();
    if (Math.abs(to.x - a.x) + Math.abs(to.y - a.y) + Math.abs(to.x - 120 - b.x) + Math.abs(to.y + 80 - b.y) > 0.5) requestAnimationFrame(frame); else running = false;
  }
  function go() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; to.x = e.clientX; to.y = e.clientY; go(); }, { passive: true });
  document.documentElement.addEventListener('mouseleave', function () { to.x = home.x; to.y = home.y; go(); });
  set();
})();

// Easter egg: hover "I'm", then "Cece", then "Buchanan", in that order, and the whole name turns pink.
// Any other order does nothing. Leaving "Buchanan" turns it back.
(function () {
  var name = document.querySelector('.name'); if (!name) return;
  var order = ['im', 'cece', 'b'], step = 0;
  order.forEach(function (cls, i) {
    var el = name.querySelector('.' + cls); if (!el) return;
    el.addEventListener('mouseenter', function () {
      if (i === 0) step = 1;
      else if (i === step) step = i + 1;
      else step = 0;
      if (step === 3) name.classList.add('egg');
    });
    if (cls === 'b') el.addEventListener('mouseleave', function () { name.classList.remove('egg'); step = 0; });
  });
})();

// Projects: slide each card's text out from behind its picture the first time it scrolls into view.
(function () {
  var cards = document.querySelectorAll('.proj');
  if (!('IntersectionObserver' in window)) { cards.forEach(function (c) { c.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.35 });
  cards.forEach(function (c) { io.observe(c); });
})();
