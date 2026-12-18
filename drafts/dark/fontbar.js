// Preview only: a little bar at the bottom to flick between font options. Not for the real site.
(function () {
  var fonts = ['Figtree', 'Plus Jakarta Sans', 'DM Sans'];
  var bar = document.createElement('div'); bar.className = 'fontbar';
  fonts.forEach(function (f, i) {
    var b = document.createElement('button'); b.textContent = f; b.style.fontFamily = "'" + f + "'";
    b.setAttribute('aria-pressed', i === 0);
    b.onclick = function () {
      document.documentElement.style.setProperty('--font', "'" + f + "'");
      [].forEach.call(bar.children, function (x) { x.setAttribute('aria-pressed', x === b); });
    };
    bar.appendChild(b);
  });
  document.body.appendChild(bar);
})();
