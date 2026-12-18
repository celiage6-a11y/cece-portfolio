// What I bring: hover, tap or tab to one and it grows. It moves through them by itself until you join in
(function () {
  var row = document.querySelector('.bring-row'); if (!row) return;
  var cards = [].slice.call(row.querySelectorAll('.bring-card')), sel = row.querySelector('.bring-sel'), n = sel.querySelector('.n'), s = sel.querySelector('.s');
  var pots = potsAnimation(row.querySelector('canvas'), { lift: 88 }), now = 0, touched = false, seen = false, until = 0, timer;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, box = null;
  function place(t) {
    var k = cards[now], r = { x: k.offsetLeft, y: k.offsetTop, w: k.offsetWidth, h: k.offsetHeight };
    if (!box || still) box = r; else ['x', 'y', 'w', 'h'].forEach(function (q) { box[q] += (r[q] - box[q]) * .2; });
    sel.style.transform = 'translate(' + (box.x - 2) + 'px,' + (box.y - 2) + 'px)'; sel.style.width = box.w + 4 + 'px'; sel.style.height = box.h + 4 + 'px';
    s.textContent = Math.round(box.w) + ' × ' + Math.round(box.h);
    if (performance.now() < until) requestAnimationFrame(place);
  }
  function move(ms) { var idle = performance.now() >= until; until = performance.now() + ms; if (idle) requestAnimationFrame(place); }
  function open(k) {
    if (k !== now) { now = k; cards.forEach(function (c, i) { c.classList.toggle('open', i === k); c.firstElementChild.setAttribute('aria-expanded', i === k); }); if (k === 2) pots.play(true); else pots.stop(); }
    n.textContent = cards[k].dataset.name; move(1300);
  }
  function next() { clearTimeout(timer); if (touched || !seen || still) return; timer = setTimeout(function () { open((now + 1) % cards.length); next(); }, now === 2 ? 9000 : 4200); }
  // the photos move when one opens, so a mouse that's barely moved can end up on the wrong one. It has to move on purpose first
  var from = null;
  function meant(e) { return from === null || Math.abs(e.clientX - from) > 70; }
  cards.forEach(function (c, i) {
    c.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || innerWidth <= 820) return; touched = true; clearTimeout(timer);
      if (i === now || !meant(e)) return;
      from = e.clientX; open(i);
    });
    c.addEventListener('click', function (e) { touched = true; clearTimeout(timer); if (e.detail && innerWidth > 820 && matchMedia('(hover: hover)').matches && !meant(e)) return; open(i); });
    c.addEventListener('focusin', function () { if (c.firstElementChild.matches(':focus-visible')) { touched = true; open(i); } });
  });
  row.addEventListener('pointerleave', function () { from = null; });
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) { if (now === 2) pots.play(); next(); } else { pots.stop(); clearTimeout(timer); } }, { threshold: .35 }).observe(row);
  addEventListener('resize', function () { box = null; move(900); }); open(0);
})();
