/* TradeWise email capture v1: inline boxes, free-chapter modal, exit/scroll popup.
   Posts to the MailerLite embedded form "TradeWise - Free Chapter Signup" (single opt-in, group "Tradewise - Free Preview Leads").
   v30: sends signup_source (utm_source, else referrer host, else "direct"). */
(function () {
  var ACC = '2749047', FORM = '205437594098468149';
  var URL = 'https://assets.mailerlite.com/jsonp/' + ACC + '/forms/' + FORM + '/subscribe';
  var KEY = 'tw_cap_v1';
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var subscribed = function () { return store.get(KEY + '_done') === '1'; };
  var ga = function (place) { try { if (window.gtag) gtag('event', 'generate_lead', { method: place }); } catch (e) {} try { if (window.fbq) fbq('track', 'Lead', { content_name: 'Free chapter', content_category: place }); } catch (e) {} };
  var SRC = (function () {
    var k = 'tw_src', v = null;
    try { v = sessionStorage.getItem(k); } catch (e) {}
    try {
      var u = new URLSearchParams(location.search).get('utm_source'), n = null;
      if (u) n = u; else if (document.referrer) { var h = new URL(document.referrer).hostname; if (h && h !== location.hostname) n = h; }
      if (n) { v = String(n).replace(/[^\w.\-]/g, '').slice(0, 60) || null; try { sessionStorage.setItem(k, v); } catch (e) {} }
    } catch (e) {}
    return v || 'direct';
  })();
  var okEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };

  function formHTML(place, btn) {
    return '<form class="cap-f" data-place="' + place + '" novalidate>' +
      '<label class="cap-sr" for="cap-' + place + '">Email address</label>' +
      '<input id="cap-' + place + '" type="email" name="email" placeholder="Your email" autocomplete="email" inputmode="email" required>' +
      '<input type="text" name="website" tabindex="-1" autocomplete="off" class="cap-hp" aria-hidden="true">' +
      '<button type="submit" class="btn btn-dark">' + btn + '</button>' +
      '<p class="cap-msg" role="status" aria-live="polite"></p></form>';
  }
  var BUL = '<ul class="cap-l"><li>The 14-page preview of <em>Full Context Trading</em></li><li>3 short lessons: risk in R, the numbers that show your edge, a pre-session checklist</li><li>No signals, no hype. Unsubscribe in one click.</li></ul>';

  function bind(root) {
    var f = root.querySelector('.cap-f'); if (!f || f.dataset.on) return; f.dataset.on = '1';
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var i = f.querySelector('input[type=email]'), m = f.querySelector('.cap-msg'), b = f.querySelector('button'), v = (i.value || '').trim();
      if (f.querySelector('.cap-hp').value) return;
      if (!okEmail(v)) { m.textContent = 'Please enter a valid email address.'; m.className = 'cap-msg bad'; i.focus(); return; }
      b.disabled = true; b.textContent = 'Sending…'; m.textContent = ''; m.className = 'cap-msg';
      var body = new URLSearchParams(); body.append('fields[email]', v); body.append('ml-submit', '1'); body.append('anticsrf', 'true'); body.append('fields[signup_source]', SRC);
      fetch(URL, { method: 'POST', mode: 'no-cors', body: body }).then(function () {
        store.set(KEY + '_done', '1'); ga(f.dataset.place); try { if (window.twTrack) twTrack('lead_site'); } catch (e) {}
        f.innerHTML = '<p class="cap-ok"><b>You\'re in.</b> Your preview is on its way to your inbox. (Check Promotions or Spam if you don\'t see it in a few minutes.)</p>';
      }).catch(function () {
        b.disabled = false; b.textContent = 'Try again';
        m.textContent = 'Connection problem. Please try again in a moment.'; m.className = 'cap-msg bad';
      });
    });
  }

  /* 1. inline boxes: any <div class="tw-cap" data-place="..."> on the page */
  [].forEach.call(document.querySelectorAll('.tw-cap'), function (el) {
    if (subscribed()) { el.remove(); return; }
    var p = el.getAttribute('data-place') || 'inline';
    if (!el.querySelector('.cap-f')) el.innerHTML = '<div class="cap-in"><div class="cap-t"><span class="eyebrow">Free preview</span><h3>Get the first 14 pages of <em>Full Context Trading</em></h3>' + BUL + '</div>' + formHTML(p, 'Send me the preview') + '</div>';
    bind(el);
  });

  /* 2. modal (used by "Free chapter" buttons and the exit/scroll popup) */
  var modal = null, lastFocus = null;
  function openModal(place) {
    if (!modal) {
      modal = document.createElement('div'); modal.className = 'cap-mod'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'cap-mt');
      modal.innerHTML = '<div class="cap-bg" data-x></div><div class="cap-box"><button class="cap-x" data-x aria-label="Close">×</button><span class="eyebrow">Free preview</span><h3 id="cap-mt">Read the first 14 pages, free</h3>' + BUL + formHTML(place, 'Send me the preview') + '</div>';
      document.body.appendChild(modal); bind(modal);
      modal.addEventListener('click', function (e) { if (e.target.hasAttribute('data-x')) closeModal(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('on')) closeModal(); });
    } else {
      var f = modal.querySelector('.cap-f'); if (f) f.dataset.place = place;
    }
    lastFocus = document.activeElement; modal.classList.add('on'); document.documentElement.classList.add('cap-lock');
    setTimeout(function () { var i = modal.querySelector('input[type=email]'); if (i) i.focus(); }, 60);
    store.set(KEY + '_seen', String(Date.now()));
  }
  function closeModal() { modal.classList.remove('on'); document.documentElement.classList.remove('cap-lock'); if (lastFocus && lastFocus.focus) lastFocus.focus(); }

  /* "Free chapter" buttons open the modal instead of a new tab */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-buy="free"]'); if (!a) return;
    e.preventDefault(); e.stopPropagation(); openModal('button');
  }, true);

  /* 3. exit-intent (desktop) / scroll + time (mobile) popup, max once per 7 days */
  var path = location.pathname;
  if (subscribed() || /product|dashboard/.test(path)) return;
  var seen = +store.get(KEY + '_seen') || 0; if (Date.now() - seen < 7 * 864e5) return;
  var shown = false, start = Date.now();
  function trigger(place) { if (shown || subscribed()) return; if (Date.now() - start < 8000) return; shown = true; openModal(place); }
  document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY <= 0) trigger('exit'); });
  var onScroll = function () {
    var h = document.documentElement, d = (h.scrollTop + innerHeight) / h.scrollHeight;
    if (d > 0.6 && Date.now() - start > 25000) { trigger('scroll'); removeEventListener('scroll', onScroll); }
  };
  addEventListener('scroll', onScroll, { passive: true });
})();

/* Meta Pixel ViewContent on articles (waits for the Zaraz pixel to load) */
(function () {
  var m = location.pathname.match(/^\/learn\/([^\/]+)\/?$/); if (!m) return;
  var n = 0, t = setInterval(function () {
    if (window.fbq) { clearInterval(t); try { var c = document.querySelector('#ahead .cat'); fbq('track', 'ViewContent', { content_name: m[1], content_category: c ? c.textContent : 'article', content_type: 'article' }); } catch (e) {} }
    else if (++n > 40) clearInterval(t);
  }, 250);
})();
