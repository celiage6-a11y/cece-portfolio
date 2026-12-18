// Little oat pots. Nobody wants them, a hand puts spoons in, and they all go
window.potsAnimation = function (cv, opts) {
  var c = cv.getContext('2d'), L = 9.4, t = 0, last = 0, on = false, W = 0, H = 0, D = 1, V = 6, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INK = '#33141c', X = [130, 290, 450, 610, 770], TOP = 396, BOT = 530;
  var GO = [2, 0, 4, 1, 3]; // the order people grab them
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function p(a, b) { return cl((t - a) / (b - a)); }
  function io(x) { if (V < 4) return x; return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function rr(x, y, w, h, r, f) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); }
  function spoon(x, y, a) { // x,y is the tip of the bowl
    c.save(); c.translate(x, y); c.rotate(a);
    c.lineCap = 'round'; c.strokeStyle = '#d99a4e'; c.lineWidth = 11; c.beginPath(); c.moveTo(0, -40); c.lineTo(0, -168); c.stroke();
    c.fillStyle = '#d99a4e'; c.beginPath(); c.ellipse(0, -24, 17, 26, 0, 0, 7); c.fill();
    c.fillStyle = '#c1843b'; c.beginPath(); c.ellipse(0, -23, 10, 18, 0, 0, 7); c.fill(); c.restore();
  }
  function pot(i, sp) { // drawn round 0,0 at the middle of its base
    var red = i % 2 === 0, h = BOT - TOP;
    c.fillStyle = red ? '#8c2c45' : '#e7b678'; c.beginPath(); c.ellipse(0, -h, 72, 19, 0, 0, 7); c.fill(); // what's inside
    c.fillStyle = red ? '#4b2118' : '#d8344f'; [[-34, -2], [-8, 6], [20, -5], [40, 3], [4, -9]].forEach(function (d) { c.beginPath(); c.ellipse(d[0], -h + d[1], 8, 5, 0, 0, 7); c.fill(); });
    if (sp !== null) { c.save(); c.translate(0, -h + 48 - sp); spoon(0, 0, .26); c.restore(); }
    c.save(); c.beginPath(); c.moveTo(-74, -h); c.bezierCurveTo(-74, -h + 26, 74, -h + 26, 74, -h); c.lineTo(58, -16); c.quadraticCurveTo(56, 0, 38, 0); c.lineTo(-38, 0); c.quadraticCurveTo(-56, 0, -58, -16); c.closePath(); c.clip();
    c.fillStyle = '#f5e3c8'; c.fillRect(-80, -h - 5, 160, h + 10);
    c.fillStyle = red ? '#cf1f4b' : '#f0a65a'; c.beginPath(); c.moveTo(-80, -44); c.bezierCurveTo(-40, -60, 30, -28, 80, -48); c.lineTo(80, 10); c.lineTo(-80, 10); c.fill();
    c.fillStyle = '#e6cda8'; [[-44, -88], [-20, -70], [12, -92], [38, -74], [52, -98], [-58, -66], [26, -62]].forEach(function (d) { c.beginPath(); c.ellipse(d[0], d[1], 6, 4, .4, 0, 7); c.fill(); });
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-52, -h, 13, h); c.restore();
    c.strokeStyle = '#fff'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-74, -h); c.bezierCurveTo(-74, -h + 26, 74, -h + 26, 74, -h); c.stroke();
  }
  function hand(x, y) { // pinching the top of a spoon at x,y
    c.save(); c.translate(x, y); c.rotate(.26); c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = '#2b3be6'; c.beginPath(); c.moveTo(30, -110); c.lineTo(130, -86); c.lineTo(250, -620); c.lineTo(70, -640); c.closePath(); c.fill();
    c.strokeStyle = '#1f2cb8'; c.lineWidth = 24; c.beginPath(); c.moveTo(36, -112); c.lineTo(128, -90); c.stroke();
    c.fillStyle = '#f2bd97'; c.beginPath(); c.moveTo(44, -100); c.lineTo(118, -80); c.bezierCurveTo(116, -20, 92, 26, 54, 24); c.bezierCurveTo(20, 20, 18, -50, 44, -100); c.fill();
    c.strokeStyle = '#e5a87f'; c.lineWidth = 25; c.beginPath(); c.moveTo(78, 12); c.quadraticCurveTo(62, 44, 34, 36); c.stroke();
    c.strokeStyle = '#ecb38c'; c.beginPath(); c.moveTo(66, 0); c.quadraticCurveTo(44, 30, 16, 20); c.stroke();
    c.strokeStyle = '#f2bd97'; c.lineWidth = 26; c.beginPath(); c.moveTo(56, -26); c.quadraticCurveTo(30, 12, 2, 4); c.stroke();
    c.lineWidth = 25; c.beginPath(); c.moveTo(48, -50); c.quadraticCurveTo(10, -40, -6, -8); c.stroke();
    c.fillStyle = '#fbdcd0'; c.beginPath(); c.ellipse(-8, -4, 6, 9, .5, 0, 7); c.fill(); c.restore();
  }
  function caption(s, k) {
    c.save(); c.translate(450, opts ? (W < 480 ? 220 : 166) : 120); c.scale(k, k); c.font = '800 46px "Bricolage Grotesque",system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; try { c.letterSpacing = '-1.5px'; } catch (e) {}
    c.fillStyle = INK; c.fillText(s, 0, 0); c.restore();
  }
  function paint() {
    var s = Math.max(W / 900, H / 700), i;
    c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = '#ffc9d5'; c.fillRect(0, 0, W, H);
    c.setTransform(D * s, 0, 0, D * s, D * (W - 900 * s) / 2, D * (H - 700 * s) / 2 - (opts ? opts.lift * (W < 480 ? 1.65 : 1) : 0) * D * s);
    c.fillStyle = '#ffb3c4'; c.beginPath(); c.arc(450, 420, 310, 0, 7); c.fill();
    c.fillStyle = '#fbf3e9'; c.fillRect(-900, 505, 2700, 600); c.fillStyle = '#ead6c1'; c.fillRect(-900, 590, 2700, 600);
    var cap = t < 1.75 ? ['No spoon', .1] : t < 5.2 ? ['', 1.75] : ['All gone', 6.35], z = p(cap[1], cap[1] + .22);
    if (V > 5 && W / H > .7) if (t < 1.75 || t > 6.35) caption(cap[0], (z < 1 ? 1.12 * Math.sin(z * Math.PI * .5) : 1) * (t > L - .25 ? p(L, L - .25) : 1) || .001);
    for (i = 0; i < 5; i++) {
      var dip = 1.9 + i * .52, inn = p(dip, dip + .2), k = GO.indexOf(i), off = V < 3 ? 5.3 : 5.3 + k * .24 - (k > 2 ? (k - 2) * .05 : 0);
      if (V < 2) { dip = 99; inn = 0; off = 99; }
      var wait = V < 5 ? 0 : Math.sin(cl((t - .5 - i * .16) / .35) * Math.PI) * .035 * (t < 1.8 ? 1 : 0); // a little hopeful hop
      var land = V < 5 ? 0 : t > dip + .2 && t < dip + .7 ? Math.sin((t - dip - .2) * 26) * Math.exp(-(t - dip - .2) * 9) * .14 : 0;
      var crouch = V < 5 ? 0 : Math.sin(p(off - .22, off) * Math.PI) * .16, f = Math.max(0, t - off);
      var y = V < 4 ? -f * 620 : -f * 900 - f * f * 1500, x = V < 6 ? 0 : (i - 2) * f * 150, rot = V < 6 ? 0 : (i % 2 ? 1 : -1) * f * 2.6;
      if (y < -1100) continue;
      if (!f) { c.fillStyle = 'rgba(51,20,28,.13)'; c.beginPath(); c.ellipse(X[i], BOT + 2, 66, 12, 0, 0, 7); c.fill(); }
      else if (V > 5) { c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round'; [-40, 0, 40].forEach(function (d, n) { var a = BOT + y + 40 + n % 2 * 24; c.beginPath(); c.moveTo(X[i] + x + d, a); c.lineTo(X[i] + x * .7 + d, Math.min(BOT, a + 120 * cl(f * 5))); c.globalAlpha = cl(1 - f * 1.6); c.stroke(); c.globalAlpha = 1; }); }
      c.save(); c.translate(X[i] + x, BOT + y); c.rotate(rot); c.scale(1 + wait * -.5 - land + crouch * .7, 1 + wait + land - crouch); pot(i, t >= dip + .2 ? 0 : null); c.restore();
    }
    // the hand
    if (V < 2) { spoon(X[0], TOP - 150, .26); hand(X[0] + Math.sin(.26) * 160, TOP - 150 - Math.cos(.26) * 160); }
    if (V > 1 && t > 1.3 && t < 5) {
      var g = (t - 1.9) / .52, n = Math.max(0, Math.min(4, Math.floor(g))), q = g - n, hx, hy = 0, holding = true;
      if (t < 1.9) { hx = X[0]; hy = -420 * (1 - io(p(1.3, 1.8))); }
      else if (q <= 1) { var a = cl(q / .385), b = cl((q - .42) / .58); hx = X[n] + (n < 4 ? io(b) * 160 : io(b) * 90); hy = q < .42 ? (V < 4 ? a : a * a) * 96 : 96 * (1 - io(cl(b * 1.5))); holding = q < .385 || q > .62 && n < 4; }
      else { hx = X[4] + 90; hy = -io(cl((q - 1) / .9)) * 560; holding = false; }
      var bx = hx, by = TOP + 48 - 96 + hy; // tip of the spoon
      if (holding) { c.save(); if (hy > 0 && q < .42) { c.beginPath(); c.rect(-900, -900, 2700, 900 + TOP + 10); c.clip(); } spoon(bx, by, .26); c.restore(); }
      hand(bx + Math.sin(.26) * 160, by - Math.cos(.26) * 160);
    }
    // oats left behind
    if (V > 5 && t > 5.3) for (i = 0; i < 16; i++) { var o = 5.35 + i % 5 * .22, u = t - o; if (u < 0) continue; var ox = X[GO[i % 5]] + Math.sin(i * 7.3) * 34 + Math.sin(i * 3.1) * 130 * Math.min(u, .62), oy = BOT - 60 - 420 * u + 900 * u * u; if (oy > BOT + 6 + i % 4 * 12) oy = BOT + 6 + i % 4 * 12; c.globalAlpha = cl((L - .3 - t) * 4); c.fillStyle = i % 3 ? '#e2c08f' : '#cf1f4b'; c.beginPath(); c.ellipse(ox, oy, 8, 5, i, 0, 7); c.fill(); c.globalAlpha = 1; }
  }
  function size() { var w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (w && h && (w !== W || h !== H || d !== D)) { W = w; H = h; D = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); paint(); } }
  function frame(n) { if (!on) return; t += Math.min(.05, (n - last) / 1000); last = n; if (t >= L) t = 0; size(); paint(); requestAnimationFrame(frame); }
  new ResizeObserver(size).observe(cv); if (still) t = 4.95; else t = .4; size();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (W) paint(); });
  return { level: function (n) { V = n; t = n < 2 ? 0 : 1.1; paint(); }, play: function (fresh) { if (still) return; if (fresh) t = 0; if (!on) { on = true; last = performance.now(); requestAnimationFrame(frame); } }, stop: function () { on = false; }, at: function (x) { on = false; t = x; size(); paint(); } };
};
