/* Inner pages: "On this page" is closed on phones, and never taller than the article beside it. */
(function () {
  var phone = matchMedia('(max-width:900px)').matches;
  document.querySelectorAll('.toc').forEach(function (toc) {
    if (toc.tagName === 'DETAILS') { if (phone) toc.open = false; return; }
    var list = toc.querySelector('ol,ul'), name = toc.querySelector('h2,strong'); if (!list || !name) return;
    if (phone) {
      var b = document.createElement('button'), sign = document.createElement('span');
      b.type = 'button'; b.textContent = name.textContent; b.appendChild(sign); name.replaceWith(b);
      var set = function (on) { list.hidden = !on; b.setAttribute('aria-expanded', on); sign.textContent = on ? '\u2212' : '+'; };
      b.addEventListener('click', function () { set(list.hidden); }); set(false);
    } else if (toc.parentNode.tagName === 'ARTICLE') toc.parentNode.style.setProperty('--toc', toc.offsetHeight + 'px');
  });
  document.addEventListener('error', function (e) { var c = e.target.tagName === 'IMG' && e.target.closest('.pick,.jw,.pcard'); if (c) c.hidden = true; }, true);
})();
