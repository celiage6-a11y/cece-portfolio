// Projects: slide each card's text out from behind its picture the first time it scrolls into view.
(function () {
  var cards = document.querySelectorAll('.proj');
  if (!('IntersectionObserver' in window)) { cards.forEach(function (c) { c.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.35 });
  cards.forEach(function (c) { io.observe(c); });
})();
