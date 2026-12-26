/* Curated4Her — header search + department bar helpers (v1, Dec 2026)
   Searches every product card already on the page (editor rows, partner
   carousels and Amazon finds). Results open the store's own site in a new tab.
   No external services, no cost. */
(function () {
  var input = document.getElementById("q");
  var box = document.getElementById("q-results");
  if (!input || !box) return;

  var index = null;

  function text(el) { return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : ""; }

  function sectionName(el) {
    var sec = el.closest("section");
    var h = sec && sec.querySelector("h2");
    return h ? text(h) : "";
  }

  function build() {
    var seen = {}, out = [];
    document.querySelectorAll("main a[href]").forEach(function (a) {
      var img = a.querySelector("img") || (a.closest("article, .gsr-card, .mx-card, .gsc-card, li") || a).querySelector("img");
      if (!img) return;
      var href = a.href;
      if (!/^https?:/.test(href) || a.host === location.host) return;
      var card = a.closest("article") || a.closest("[class*='card']") || a;
      var title = text(card.querySelector("h3")) || img.getAttribute("alt") || text(a);
      if (!title || title.length < 3) return;
      var key = title.toLowerCase() + "|" + href;
      if (seen[key]) return;
      seen[key] = 1;
      var dept = sectionName(card);
      out.push({ t: title, d: dept, h: href, i: img.currentSrc || img.src, s: (title + " " + dept + " " + text(card)).toLowerCase() });
    });
    return out;
  }

  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function render(q) {
    q = q.toLowerCase().trim();
    if (q.length < 2) { box.hidden = true; box.innerHTML = ""; return; }
    if (!index) index = build();
    var words = q.split(/\s+/);
    var hits = index.filter(function (p) { return words.every(function (w) { return p.s.indexOf(w) > -1; }); }).slice(0, 12);
    if (!hits.length) {
      box.innerHTML = '<p class="q-empty">No picks match “' + esc(q) + '” yet. Try “dress”, “wig”, “gift” or “earrings”, or browse the department bar below.</p>';
    } else {
      box.innerHTML = hits.map(function (p) {
        return '<a class="q-item" role="option" href="' + esc(p.h) + '" target="_blank" rel="sponsored nofollow noopener">' +
          '<img src="' + esc(p.i) + '" alt="' + esc(p.t) + '" loading="lazy"><span><b>' + esc(p.t) + '</b><small>' + esc(p.d) + '</small></span><i>Shop ↗</i></a>';
      }).join("") + '<p class="q-foot">Opens the store’s site in a new tab — check live price and sizes there. <a href="about#disclosure">How we earn</a></p>';
    }
    box.hidden = false;
  }

  var tmr;
  input.addEventListener("input", function () { clearTimeout(tmr); tmr = setTimeout(function () { render(input.value); }, 120); });
  input.addEventListener("focus", function () { if (input.value.length > 1) render(input.value); });
  input.form.addEventListener("submit", function (e) { e.preventDefault(); render(input.value); var f = box.querySelector(".q-item"); if (f) f.focus(); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { box.hidden = true; input.blur(); }
    if (e.key === "ArrowDown") { var f = box.querySelector(".q-item"); if (f) { e.preventDefault(); f.focus(); } }
  });
  box.addEventListener("keydown", function (e) {
    var items = [].slice.call(box.querySelectorAll(".q-item")), i = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown" && i < items.length - 1) { e.preventDefault(); items[i + 1].focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); (i > 0 ? items[i - 1] : input).focus(); }
    if (e.key === "Escape") { box.hidden = true; input.focus(); }
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".site-search")) box.hidden = true; });

  // Department bar: clear any category filter so the target row is visible.
  document.querySelectorAll(".dept-row a[href^='#']").forEach(function (a) {
    a.addEventListener("click", function () {
      var all = document.querySelector('[data-chip="All"]');
      var tgt = document.querySelector(a.getAttribute("href"));
      if (all && tgt && (tgt.hidden || tgt.closest("[hidden]"))) all.click();
    });
  });
})();
