(function () {
  var D = document, here = D.currentScript.src;
  if (!D.querySelector('.signup')) return;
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
  D.querySelector('.signup').appendChild(fr);
})();
