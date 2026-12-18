// The hero aura follows the mouse, slowly. The big glow lags a bit, the small one lags more, so it feels soft.
(function () {
  var hero = document.querySelector('.hero-home');
  if (!hero) return;
  // fade the aura out slowly as you scroll down past the top
  var fading = false;
  function fade() { fading = false; var f = 1 - scrollY / (hero.offsetHeight * 0.9); hero.style.setProperty('--af', Math.max(0, Math.min(1, f)).toFixed(3)); }
  addEventListener('scroll', function () { if (!fading) { fading = true; requestAnimationFrame(fade); } }, { passive: true });
  fade();
  if ( matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover)').matches) return;
  var vw = innerWidth / 100;
  var a = { x: 72 * vw, y: 8 * vw }, b = { x: 58 * vw, y: 22 * vw }, to = { x: a.x, y: a.y }, home = { x: a.x, y: a.y }, running = false, last = 0;
  function set() {
    hero.style.setProperty('--ax', a.x + 'px'); hero.style.setProperty('--ay', a.y + 'px');
    hero.style.setProperty('--bx', b.x + 'px'); hero.style.setProperty('--by', b.y + 'px');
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
  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var r = hero.getBoundingClientRect();
    if (e.clientY > r.bottom) { to.x = home.x; to.y = home.y; } // below the hero: drift back home
    else { to.x = e.clientX - r.left; to.y = e.clientY - r.top; }
    go();
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', function () { to.x = home.x; to.y = home.y; go(); });
  set();
})();
