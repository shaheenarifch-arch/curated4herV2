/* Christmas hero: from December 26, 2026 the headline copy switches to New Year wording.
   Each element with data-ny shows its data-ny text instead. */
(function () {
  if (new Date() < new Date(2026, 11, 26)) return;
  document.querySelectorAll('[data-ny]').forEach(function (el) {
    el.textContent = el.getAttribute('data-ny');
  });
})();
