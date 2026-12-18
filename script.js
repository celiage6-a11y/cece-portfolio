// Carousels
document.querySelectorAll('[data-carousel]').forEach(function (c) {
  var imgs = Array.prototype.slice.call(c.querySelectorAll('.c-stage img'));
  var label = c.querySelector('[data-c="label"]');
  var title = c.querySelector('[data-c="title"]');
  var text = c.querySelector('[data-c="text"]');
  var textBox = c.querySelector('.c-text .fade');
  var dotsBox = c.querySelector('.dots');
  var n = imgs.length, i = 0;
  var dots = imgs.map(function (_, k) {
    var d = document.createElement('button');
    d.className = 'dot';
    d.setAttribute('aria-label', 'Show screen ' + (k + 1));
    d.addEventListener('click', function () { go(k); });
    dotsBox.appendChild(d);
    return d;
  });
  function pad(x) { return (x < 10 ? '0' : '') + x; }
  function render() {
    imgs.forEach(function (im, k) { im.classList.toggle('on', k === i); });
    dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
    label.textContent = 'The app  ·  ' + pad(i + 1) + ' / ' + pad(n);
    title.textContent = imgs[i].dataset.title;
    text.textContent = imgs[i].dataset.text;
  }
  function go(k) {
    i = (k + n) % n;
    textBox.classList.add('out');
    setTimeout(function () { render(); textBox.classList.remove('out'); }, 180);
    imgs.forEach(function (im, j) { im.classList.toggle('on', j === i); });
    dots.forEach(function (d, j) { d.classList.toggle('on', j === i); });
  }
  c.querySelector('.c-btn.prev').addEventListener('click', function () { go(i - 1); });
  c.querySelector('.c-btn.next').addEventListener('click', function () { go(i + 1); });
  var stage = c.querySelector('.c-stage'), sx = null;
  stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
    sx = null;
  });
  stage.addEventListener('click', function () { go(i + 1); });
  render();
});

// Process tabs
document.querySelectorAll('[data-tabs]').forEach(function (box) {
  var tabs = box.querySelectorAll('.tab');
  var panels = box.querySelectorAll('.panel');
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x, j) { x.setAttribute('aria-selected', j === k ? 'true' : 'false'); });
      panels.forEach(function (p, j) { p.hidden = j !== k; });
    });
  });
});

// Before / after toggles
document.querySelectorAll('.toggle').forEach(function (t) {
  var pill = t.querySelector('.tpill');
  t.addEventListener('click', function () {
    var on = t.classList.toggle('on');
    pill.textContent = on ? t.dataset.after : t.dataset.before;
  });
});

// Greeting wheel: words roll down like a clock picker, "I'm" never moves
(function () {
  var wheel = document.querySelector('.wheel');
  if (!wheel) return;
  var words = wheel.dataset.words.split('|'), N = words.length, k = 0;
  var els = words.map(function (w) { var s = document.createElement('span'); s.className = 'w'; s.textContent = w; wheel.appendChild(s); return s; });
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var prev = [];
  function place(first) {
    els.forEach(function (el, i) {
      var rel = ((i - k) % N + N) % N; if (rel > N / 2) rel -= N;
      el.classList.toggle('jump', first || (prev[i] !== undefined && Math.abs(rel - prev[i]) > 1));
      el.style.transform = 'translateY(' + (rel * 0.98) + 'em) rotateX(' + (-rel * 52) + 'deg) scale(' + (1 - Math.abs(rel) * 0.08) + ')';
      el.style.opacity = rel === 0 ? 1 : (Math.abs(rel) === 1 ? 0.28 : 0);
      el.style.filter = rel === 0 ? 'none' : 'blur(1px)';
      el.classList.toggle('on', rel === 0);
      prev[i] = rel;
    });
  }
  place(true);
  if (still) return;
  setInterval(function () { k = (k + 1) % N; place(false); }, 3200);
})();

// Blob cursor: a soft blue drop that replaces the mouse arrow. It stretches and moulds as it's dragged, then wobbles back to round
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var dot = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
  dot.setAttribute('class', 'dot-cursor');
  dot.setAttribute('aria-hidden', 'true');
  dot.appendChild(path);
  document.body.appendChild(dot);
  document.documentElement.classList.add('has-dot'); // hide the real arrow from the start

  var N = 20, STEP = 1 / 120, pts = [];
  for (var i = 0; i < N; i++) {
    var a = i / N * Math.PI * 2;
    pts.push({ a: a, ux: Math.cos(a), uy: Math.sin(a), x: 0, y: 0, vx: 0, vy: 0 });
  }
  var mx = 0, my = 0, px = 0, py = 0, started = false;
  var size = 10, sizeV = 0, sizeTo = 10, over = false, down = false;
  var running = false, last = 0, acc = 0, time = 0, lastT = null;

  function isDark(el) {
    for (; el && el.nodeType === 1; el = el.parentElement) {
      var c = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (c && (c.length < 4 || +c[3] > 0.5)) return c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 < 70;
    }
    return false;
  }

  function drag(dx, dy) {
    // the front of the drop keeps up with the mouse, the back gets left behind, unevenly
    var d = Math.hypot(dx, dy);
    if (!d) return;
    var nx = dx / d, ny = dy / d, max = size * 2.1;
    pts.forEach(function (p) {
      var back = (1 - (p.ux * nx + p.uy * ny)) / 2;
      var lumpy = 1 + 0.4 * Math.sin(p.a * 2 + time * 3.1) + 0.3 * Math.sin(p.a * 3 - time * 4.3);
      var give = Math.min(0.95, (0.05 + 0.75 * back * back) * lumpy);
      p.x -= dx * give; p.y -= dy * give;
      var l = Math.hypot(p.x, p.y), m = max * (0.3 + 0.7 * back);
      if (l > m) { p.x *= m / l; p.y *= m / l; }
    });
  }
  function step() {
    time += STEP;
    var ax = [], ay = [];
    pts.forEach(function (p, i) {
      var q = pts[(i + 1) % N], r = pts[(i + N - 1) % N];
      ax[i] = -230 * p.x - 12 * p.vx + 2200 * ((q.x + r.x) / 2 - p.x);
      ay[i] = -230 * p.y - 12 * p.vy + 2200 * ((q.y + r.y) / 2 - p.y);
    });
    pts.forEach(function (p, i) {
      p.vx += ax[i] * STEP; p.vy += ay[i] * STEP;
      p.x += p.vx * STEP; p.y += p.vy * STEP;
    });
    sizeV += ((sizeTo - size) * 260 - sizeV * 20) * STEP;
    size += sizeV * STEP;
  }
  function draw() {
    var P = pts.map(function (p, i) { // averaged with its neighbours so it never goes spiky
      var q = pts[(i + 1) % N], r = pts[(i + N - 1) % N];
      return [p.ux * size + (p.x * 2 + q.x + r.x) / 4, p.uy * size + (p.y * 2 + q.y + r.y) / 4];
    });
    var d = '';
    for (var i = 0; i < N; i++) {
      var a = P[i], b = P[(i + 1) % N];
      var m = ((a[0] + b[0]) / 2).toFixed(2) + ' ' + ((a[1] + b[1]) / 2).toFixed(2);
      if (!i) { var z = P[N - 1]; d = 'M' + ((z[0] + a[0]) / 2).toFixed(2) + ' ' + ((z[1] + a[1]) / 2).toFixed(2); }
      d += 'Q' + a[0].toFixed(2) + ' ' + a[1].toFixed(2) + ' ' + m;
    }
    path.setAttribute('d', d + 'Z');
    dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
  }
  function frame(now) {
    acc += Math.min(0.05, (now - last) / 1000); last = now;
    if (!still) drag(mx - px, my - py);
    px = mx; py = my;
    while (acc >= STEP) { step(); acc -= STEP; }
    draw();
    var busy = Math.abs(sizeTo - size) + Math.abs(sizeV) > 0.05 || pts.some(function (p) {
      return Math.abs(p.x) + Math.abs(p.y) > 0.05 || Math.abs(p.vx) + Math.abs(p.vy) > 0.5;
    });
    if (busy) requestAnimationFrame(frame); else running = false;
  }
  function wake() {
    if (running) return;
    running = true; last = performance.now(); requestAnimationFrame(frame);
  }
  function resize() { sizeTo = (over ? 24 : 10) * (down ? 0.75 : 1); wake(); }

  // which word is the blob on? It gets coloured with a highlight, so the page itself never changes
  var marks = window.Highlight && window.CSS && CSS.highlights ? { word: new Highlight(), 'word-dark': new Highlight() } : null;
  if (marks) Object.keys(marks).forEach(function (k) { CSS.highlights.set(k, marks[k]); });
  function wordAt(x, y) {
    var node, at, r;
    if (document.caretPositionFromPoint) { var c = document.caretPositionFromPoint(x, y); if (c) { node = c.offsetNode; at = c.offset; } }
    else if (document.caretRangeFromPoint) { r = document.caretRangeFromPoint(x, y); if (r) { node = r.startContainer; at = r.startOffset; } }
    if (!node || node.nodeType !== 3) return null;
    var t = node.data, part = /[\p{L}\p{N}£%&@'’\-]/u, from = at, to = at;
    while (from > 0 && part.test(t[from - 1])) from--;
    while (to < t.length && part.test(t[to])) to++;
    if (from === to) return null;
    r = document.createRange(); r.setStart(node, from); r.setEnd(node, to);
    var on = [].some.call(r.getClientRects(), function (b) { return x >= b.left - 3 && x <= b.right + 3 && y >= b.top - 3 && y <= b.bottom + 3; });
    return on ? r : null;
  }
  function look() {
    var t = document.elementFromPoint(mx, my) || document.body;
    over = !!t.closest('a,button,.c-stage');
    var words = [].some.call(t.childNodes, function (n) { return n.nodeType === 3 && n.data.trim(); });
    dot.classList.toggle('faint', words || !!t.closest('a,button,img,video,canvas,.c-stage')); // see-through on top of anything you'd want to read or look at
    if (t !== lastT) {
      lastT = t;
      var blue = !!t.closest('.btn,.watch');
      dot.classList.toggle('on-blue', blue);           // these buttons turn blue on hover
      dot.classList.toggle('on-dark', !blue && isDark(t)); // lighter blue so it doesn't get lost
    }
    if (marks) {
      marks.word.clear(); marks['word-dark'].clear();
      var w = words && !dot.classList.contains('on-blue') && !t.closest('.name.egg') && wordAt(mx, my);
      if (w) marks[dot.classList.contains('on-dark') ? 'word-dark' : 'word'].add(w);
    }
    resize();
  }
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    if (!started) { px = mx; py = my; started = true; }
    dot.classList.add('show');
    look();
  });
  var soon = false;
  addEventListener('scroll', function () { if (started && !soon) { soon = true; requestAnimationFrame(function () { soon = false; look(); }); } }, { passive: true });
  document.addEventListener('pointerdown', function () { down = true; resize(); });
  document.addEventListener('pointerup', function () { down = false; resize(); });
  // browsers can bring the arrow back after a click, a scroll or switching windows, so ask for the empty cursor again
  function hideArrow() { var r = document.documentElement; r.classList.toggle('dot-b'); }
  ['pointerdown', 'pointerup', 'scroll', 'focus', 'pageshow'].forEach(function (n) { var t; addEventListener(n, function () { clearTimeout(t); t = setTimeout(hideArrow, 60); }, { passive: true }); });
  document.documentElement.addEventListener('mouseenter', hideArrow);
  document.documentElement.addEventListener('mouseleave', function () { dot.classList.remove('show'); started = false; if (marks) { marks.word.clear(); marks['word-dark'].clear(); } });
})();

// One picture of three phones becomes three separate phones, so they can move on their own
document.querySelectorAll('img[data-phones]').forEach(function (im) {
  var c = im.dataset.phones.split(','), a = +c[0], b = +c[1], box = document.createElement('span');
  box.className = 'phones ' + im.className;
  im.parentNode.insertBefore(box, im);
  im.removeAttribute('class');
  [[0, 100 - a], [a, 100 - b], [b, 0]].forEach(function (cut, i) {
    var el = i ? im.cloneNode() : im;
    if (i) el.alt = '';
    el.style.clipPath = 'inset(-20% ' + cut[1] + '% -20% ' + cut[0] + '%)';
    box.appendChild(el);
  });
});

// Project text waits behind its picture, then slides out just before the whole picture is on screen
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var items = [].map.call(document.querySelectorAll('.project'), function (p) {
    var o = { box: p, pic: p.querySelector('.p-img'), text: p.querySelector(':scope > div:not(.p-img)') };
    p.addEventListener('focusin', function () { p.classList.remove('tucked'); });
    return o;
  });
  function measure() {
    items.forEach(function (o) {
      var away = o.box.offsetWidth - o.pic.offsetWidth; // text plus the gap
      o.box.style.setProperty('--tuck', (o.box.classList.contains('flip') ? away : -away) + 'px');
    });
  }
  function check() {
    items.forEach(function (o) {
      var r = o.box.getBoundingClientRect(), h = o.pic.offsetHeight, one = innerWidth <= 820;
      var top = one ? r.top : r.top + (r.height - h) / 2;
      var go = one ? top + h + Math.min(150, o.text.offsetHeight * .5) < innerHeight : top + h * .85 < innerHeight;
      if (go) o.box.classList.remove('tucked');
      else if (top > innerHeight) o.box.classList.add('tucked'); // back below the screen: hide it again
    });
  }
  measure();
  items.forEach(function (o) { o.box.classList.add('tucked'); });
  requestAnimationFrame(function () { items.forEach(function (o) { o.box.classList.add('slides'); }); check(); });
  addEventListener('scroll', check, { passive: true });
  addEventListener('resize', function () { measure(); check(); });
})();
