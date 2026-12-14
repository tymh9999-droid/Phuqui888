/* TradeWise reader reviews widget \u2014 renders into <div id="tw-reviews" data-api="https://...workers.dev"></div> */
(function () {
  var el = document.getElementById('tw-reviews');
  if (!el) return;
  var API = (el.getAttribute('data-api') || '').replace(/\/$/, '');
  var PRODUCTS = ['Full Context Trading Guide', 'Trading Journal Pro', 'Complete Bundle', 'Free articles & tools'];
  var css = '.twr{--g:#089981;--r:#F23645;--s:#F5A623;max-width:1100px;margin:0 auto}' +
    '.twr-top{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;justify-content:space-between;margin-bottom:18px}' +
    '.twr-avg{font:800 40px/1 Inter,system-ui,sans-serif}.twr-avg small{font:500 14px Inter,system-ui,sans-serif;opacity:.65;margin-left:8px}' +
    '.twr-st{color:var(--s);letter-spacing:2px}.twr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}' +
    '.twr-c{border:1px solid rgba(127,127,127,.35);border-radius:14px;padding:16px 18px;background:transparent}' +
    '.twr-c h4{margin:0 0 2px;font:700 15px Inter,system-ui,sans-serif}.twr-c .twr-meta{font-size:12px;opacity:.6;margin-bottom:8px}' +
    '.twr-c p{margin:8px 0 0;font-size:14.5px;line-height:1.55;white-space:pre-line}' +
    '.twr-empty{grid-column:1/-1;border:1px dashed rgba(127,127,127,.5);border-radius:14px;padding:22px;text-align:center;opacity:.8}' +
    '.twr-btn{display:inline-block;border:0;border-radius:999px;padding:11px 22px;font:700 14px Inter,system-ui,sans-serif;cursor:pointer;background:#111;color:#fff}' +
    '.twr-btn.alt{background:transparent;color:inherit;border:1px solid rgba(127,127,127,.5)}' +
    '.twr-f{display:none;margin-top:18px;border:1px solid rgba(127,127,127,.35);border-radius:14px;padding:18px}' +
    '.twr-f.on{display:block}.twr-f label{display:block;font:600 13px Inter,system-ui,sans-serif;margin:12px 0 6px}' +
    '.twr-f input[type=text],.twr-f select,.twr-f textarea{width:100%;box-sizing:border-box;border:1px solid rgba(127,127,127,.5);border-radius:10px;padding:10px 12px;font:15px Inter,system-ui,sans-serif;background:transparent;color:inherit}' +
    '.twr-f select option{color:#111}.twr-f textarea{min-height:110px;resize:vertical}' +
    '.twr-stars button{border:0;background:none;font-size:30px;line-height:1;cursor:pointer;color:rgba(127,127,127,.5);padding:0 2px}' +
    '.twr-stars button.on{color:var(--s)}.twr-ck{display:flex!important;gap:8px;align-items:flex-start;font-weight:400!important}' +
    '.twr-hp{position:absolute!important;left:-9999px!important;height:0;overflow:hidden}' +
    '.twr-note{font-size:12.5px;opacity:.65;margin-top:10px}.twr-msg{margin-top:12px;font-weight:600}.twr-msg.ok{color:var(--g)}.twr-msg.err{color:var(--r)}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function h(tag, attrs, kids) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  var stars = function (n) { return '\u2605\u2605\u2605\u2605\u2605'.slice(0, n) + '\u2606\u2606\u2606\u2606\u2606'.slice(0, 5 - n); };

  el.className = 'twr';
  var top = h('div', { 'class': 'twr-top' });
  var summary = h('div');
  var writeBtn = h('button', { 'class': 'twr-btn', type: 'button', text: 'Write a review' });
  top.appendChild(summary); top.appendChild(writeBtn);
  var grid = h('div', { 'class': 'twr-grid' });
  var more = h('button', { 'class': 'twr-btn alt', type: 'button', text: 'Show more reviews', style: 'display:none;margin-top:14px' });

  // form
  var rating = 0;
  var starWrap = h('div', { 'class': 'twr-stars', role: 'radiogroup', 'aria-label': 'Rating' });
  var starBtns = [1, 2, 3, 4, 5].map(function (i) {
    var b = h('button', { type: 'button', 'aria-label': i + ' star' + (i > 1 ? 's' : ''), text: '\u2605' });
    b.onclick = function () { rating = i; starBtns.forEach(function (x, j) { x.className = j < i ? 'on' : ''; }); };
    starWrap.appendChild(b); return b;
  });
  var fName = h('input', { type: 'text', maxlength: '40', autocomplete: 'given-name', placeholder: 'e.g. Daniel K.' });
  var fProd = h('select', {}, [h('option', { value: '', text: 'Choose\u2026' })].concat(PRODUCTS.map(function (p) { return h('option', { value: p, text: p }); })));
  var fText = h('textarea', { maxlength: '800', placeholder: 'What did you use it for, and what changed in your trading process?' });
  var fHp = h('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off' });
  var fCk = h('input', { type: 'checkbox' });
  var send = h('button', { 'class': 'twr-btn', type: 'submit', text: 'Submit review' });
  var msg = h('div', { 'class': 'twr-msg', role: 'status' });
  var form = h('form', { 'class': 'twr-f', novalidate: '' }, [
    h('label', { text: 'Your rating' }), starWrap,
    h('label', { text: 'Name (shown publicly)' }), fName,
    h('label', { text: 'What are you reviewing?' }), fProd,
    h('label', { text: 'Your review' }), fText,
    h('div', { 'class': 'twr-hp', 'aria-hidden': 'true' }, [fHp]),
    h('label', { 'class': 'twr-ck' }, [fCk, 'This is my honest experience. I understand reviews are moderated before they appear.']),
    h('div', { style: 'margin-top:14px' }, [send]), msg,
    h('div', { 'class': 'twr-note', text: 'Reviews appear after moderation. Profit/income claims, links and promotions are not published. Education only \u2014 not financial advice.' })
  ]);
  writeBtn.onclick = function () { form.classList.toggle('on'); if (form.classList.contains('on')) fName.focus(); };

  el.appendChild(top); el.appendChild(grid); el.appendChild(more); el.appendChild(form);

  var all = [], shown = 6;
  function render() {
    summary.innerHTML = '';
    grid.innerHTML = '';
    if (!all.length) {
      summary.appendChild(h('div', { 'class': 'twr-avg', text: 'Be the first' }));
      grid.appendChild(h('div', { 'class': 'twr-empty', text: 'No reviews yet. Used a TradeWise guide, template or free tool? Tell other traders what it was like.' }));
      more.style.display = 'none';
      return;
    }
    var avg = all.reduce(function (a, r) { return a + r.rating; }, 0) / all.length;
    var a = h('div', { 'class': 'twr-avg' }, [avg.toFixed(1) + ' ', h('span', { 'class': 'twr-st', text: stars(Math.round(avg)) }), h('small', { text: all.length + ' review' + (all.length > 1 ? 's' : '') })]);
    summary.appendChild(a);
    all.slice(0, shown).forEach(function (r) {
      grid.appendChild(h('div', { 'class': 'twr-c' }, [
        h('div', { 'class': 'twr-st', text: stars(r.rating) }),
        h('h4', { text: r.name }),
        h('div', { 'class': 'twr-meta', text: r.product + ' \u00b7 ' + new Date(r.ts).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) }),
        h('p', { text: r.text })
      ]));
    });
    more.style.display = all.length > shown ? 'inline-block' : 'none';
  }
  more.onclick = function () { shown += 6; render(); };

  function load() {
    if (!API) { render(); return; }
    fetch(API + '/reviews').then(function (r) { return r.json(); }).then(function (d) { all = (d && d.reviews) || []; render(); }).catch(function () { render(); });
  }

  form.onsubmit = function (e) {
    e.preventDefault();
    msg.className = 'twr-msg'; msg.textContent = '';
    var body = { name: fName.value.trim(), product: fProd.value, rating: rating, text: fText.value.trim(), consent: fCk.checked, website: fHp.value };
    var err = !body.rating ? 'Please choose a star rating.' : body.name.length < 2 ? 'Please enter your name.' : !body.product ? 'Please choose what you are reviewing.' :
      body.text.length < 20 ? 'Please write at least 20 characters.' : !body.consent ? 'Please tick the honest-experience box.' : '';
    if (err) { msg.className = 'twr-msg err'; msg.textContent = err; return; }
    if (!API) { msg.className = 'twr-msg err'; msg.textContent = 'Reviews are not available right now.'; return; }
    send.disabled = true; send.textContent = 'Sending\u2026';
    fetch(API + '/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok) {
          form.reset(); rating = 0; starBtns.forEach(function (x) { x.className = ''; });
          msg.className = 'twr-msg ok'; msg.textContent = 'Thank you! Your review was received and will appear after moderation.';
          if (window.gtag) window.gtag('event', 'review_submit');
        } else { msg.className = 'twr-msg err'; msg.textContent = (d && d.error) || 'Something went wrong. Please try again.'; }
      })
      .catch(function () { msg.className = 'twr-msg err'; msg.textContent = 'Network error. Please try again.'; })
      .then(function () { send.disabled = false; send.textContent = 'Submit review'; });
  };
  load();
})();
