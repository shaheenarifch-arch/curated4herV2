/* Unwrap it: satin parts as you scroll, tabs switch shelves, "Who is it for?" puts the best boxes first, search covers all.
   Help: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/tab_role */
(function () {
  var D = document, here = D.currentScript.src, $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  D.documentElement.classList.add('js');
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches, boxes = $$('.box');

  /* Satin */
  var open = $('.open'), stage = $('.stage'), busy = false;
  function ease(t) { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }
  function draw() {
    busy = false; var H = innerHeight, r = open.getBoundingClientRect();
    if (r.bottom > 0) stage.style.setProperty('--o', ease(-r.top / (r.height - H) * 1.1).toFixed(3));
    boxes.forEach(function (b) { var l = b.firstElementChild, q = l.getBoundingClientRect(); if (q.top < H && q.bottom > 0) l.style.setProperty('--o', ease((H - q.top - H * .3) / (H * .55)).toFixed(3)); });
  }
  function ask() { if (!busy) { busy = true; requestAnimationFrame(draw); } }
  if (!calm) { addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw(); }

  /* A product whose shop has deleted its photo is left out instead of showing an empty card. */
  D.addEventListener('error', function (e) { var c = e.target.closest && e.target.tagName === 'IMG' && e.target.closest('.it'); if (c) c.hidden = true; }, true);

  /* Shelves */
  function rail(b) { return $('.shelf:not([hidden]) .rail', b); }
  function arrows(b) { var r = rail(b); $('.pv', b).disabled = r.scrollLeft < 4; $('.nx', b).disabled = r.scrollLeft > r.scrollWidth - r.clientWidth - 4; }
  function pick(b, i, focus) {
    $$('.shelf', b).forEach(function (s, n) { s.hidden = n !== i; });
    $$('[role=tab]', b).forEach(function (t, n) {
      t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1;
      if (n === i && focus) { t.focus({ preventScroll: true }); t.parentNode.scrollTo({ left: t.offsetLeft - t.parentNode.offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' }); }
    });
    arrows(b);
  }
  boxes.forEach(function (b) {
    var tabs = $$('[role=tab]', b);
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(b, i, true); });
      t.addEventListener('keydown', function (e) { var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); pick(b, (n + tabs.length) % tabs.length, true); });
    });
    $$('.rail', b).forEach(function (r) { r.addEventListener('scroll', function () { arrows(b); }, { passive: true }); });
    [['.pv', -1], ['.nx', 1]].forEach(function (a) { $(a[0], b).addEventListener('click', function () { var r = rail(b); r.scrollBy({ left: a[1] * r.clientWidth * .8, behavior: calm ? 'auto' : 'smooth' }); }); });
    pick(b, 0);
  });
  addEventListener('resize', function () { boxes.forEach(arrows); });

  /* Who is it for? Order of the boxes for each answer. */
  var ORDER = [['dresses', 'hair', 'skin', 'comfort', 'jewelry', 'gifts'], ['gifts', 'jewelry', 'skin', 'dresses', 'comfort', 'hair'], ['gifts', 'jewelry', 'skin', 'hair', 'dresses', 'comfort'], ['gifts', 'hair', 'jewelry', 'skin', 'dresses', 'comfort']];
  $$('.ask button').forEach(function (b, i, all) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') !== 'true', home = $('#shop');
      all.forEach(function (x) { x.setAttribute('aria-pressed', x === b && on); });
      $$('.picks').forEach(function (p) { p.hidden = !(on && +p.dataset.w === i); });
      (on ? ORDER[i] : ORDER[0].slice(0, 4).concat('gifts', 'jewelry')).forEach(function (id) { home.appendChild(D.getElementById(id)); });
      var first = D.getElementById(ORDER[i][0]).dataset.name.toLowerCase(), next = D.getElementById(ORDER[i][1]).dataset.name.toLowerCase();
      $('.hint').textContent = on ? 'Six to start with. Below, the ' + first + ' box opens first, then ' + next + '.' : "Choose one and we'll open the right boxes first.";
      ask();
    });
  });

  /* Older links (#p-dresses and so on) open the right shelf. */
  function hash() {
    var id = decodeURIComponent(location.hash.slice(1)), el = id && D.getElementById(id); if (!el || id === 'search') return;
    var s = el.closest('.shelf'); if (s) { var b = s.closest('.box'); pick(b, $$('.shelf', b).indexOf(s)); el = $('.shop', b); }
    el.scrollIntoView({ behavior: 'instant' });
  }
  addEventListener('hashchange', hash); if (location.hash) hash();

  /* Search */
  var fin = $('#finder'), find = $('.find'), input = $('#q'), hits = $('.hits'), said = $('#q-said'), all = null;
  function show(on) {
    fin.hidden = !on; find.setAttribute('aria-expanded', on); D.documentElement.style.overflow = on ? 'hidden' : '';
    [$('.top'), $('main'), $('footer')].forEach(function (x) { x.inert = on; }); (on ? input : find).focus();
  }
  find.addEventListener('click', function () { show(true); }); $('.shut').addEventListener('click', function () { show(false); });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !fin.hidden) show(false); });
  if (location.hash === '#search') { history.replaceState(null, '', location.pathname); show(true); }
  input.addEventListener('input', function () {
    all = all || $$('.shelf .it').map(function (a) { return [a, (a.textContent + ' ' + $('h3', a.closest('.shelf')).textContent + ' ' + a.closest('.box').dataset.name).toLowerCase()]; });
    var words = input.value.toLowerCase().split(/\s+/).filter(Boolean).map(function (w) { return w.length > 3 ? w.replace(/(ss|sses)$/, 'ss').replace(/([^s])s$/, '$1') : w; });
    hits.textContent = ''; if (!words.length) { said.textContent = ''; return; }
    var got = all.filter(function (p) { return words.every(function (w) { return p[1].indexOf(w) > -1; }); });
    got.slice(0, 60).forEach(function (p) { hits.appendChild(p[0].cloneNode(true)); });
    said.textContent = got.length ? got.length + (got.length === 1 ? ' product' : ' products') + (got.length > 60 ? ', first 60 shown' : '') : 'Nothing matches. Try a simpler word, such as velvet or pearl.';
  });

  /* Email sign-up. It sits in its own small frame because some browser extensions scan the whole page when they
     find an email field, and that froze this page. Help: https://developer.mozilla.org/en-US/docs/Web/API/HTMLIFrameElement/srcdoc */
  var fr = D.createElement('iframe'), font = new URL('../fonts/mulish.woff2', here).href;
  fr.title = 'Email sign-up';
  fr.srcdoc = '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><style>@font-face{font-family:M;src:url(' + font + ') format("woff2");font-weight:200 1000}body{margin:0;padding:3px;font:450 17px/1.5 M,system-ui,sans-serif;color:#34131f}label{display:block;font-weight:700;margin-bottom:6px}div{display:flex;gap:8px}' +
    'input[type=email]{flex:1;min-width:0;min-height:52px;box-sizing:border-box;border:1.5px solid #8d6570;background:#fff;border-radius:26px;padding:0 20px;font:inherit;color:inherit}button{min-height:52px;padding:0 24px;border:0;border-radius:26px;background:#3a1826;color:#fff;font:700 17px M,system-ui,sans-serif;cursor:pointer}:focus-visible{outline:3px solid #9d3b53}p{margin:8px 0 0}</style>' +
    '<form><input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off" aria-hidden="true"><label for="e">Email address</label><div><input name="email" id="e" type="email" autocomplete="email" required><button>Subscribe</button></div><p role="status"></p></form></html>';
  fr.addEventListener('load', function () {
    var d = fr.contentDocument, form = d.querySelector('form'), ok = d.querySelector('p'), b = d.querySelector('button');
    form.addEventListener('submit', function (e) {
      e.preventDefault(); b.disabled = true; ok.textContent = 'Sending'; var f = new FormData(form);
      f.append('site', 'curated4her.com'); f.append('from_name', 'Curated4Her'); f.append('subject', 'Curated4Her - New newsletter signup'); f.append('source_page', location.pathname);
      fetch('https://bostondaily.us/api/subscribe', { method: 'POST', body: f, headers: { Accept: 'application/json' } }).then(function (r) { if (!r.ok) throw 0; form.reset(); ok.textContent = 'You are subscribed.'; })
        .catch(function () { ok.textContent = 'That did not go through. Check the address and try again.'; }).then(function () { b.disabled = false; });
    });
  });
  $('.signup').appendChild(fr);
})();
