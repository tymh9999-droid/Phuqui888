/* TradeWise engagement + measurement (v17) */
(function () {
  var g = function (name, params) { try { if (window.gtag) window.gtag('event', name, params || {}); } catch (e) {} };
  var path = location.pathname;

  /* 1. Measurement: key actions -> GA4 events */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a,button');
    if (!a) return;
    var buy = a.getAttribute('data-buy');
    if (buy) g(buy === 'free' ? 'free_chapter_click' : 'buy_click', { product: buy, page: path });
    var href = a.getAttribute('href') || '';
    if (/payhip\.com|gumroad\.com/.test(href)) g('store_outbound', { url: href, page: path });
    if (a.hasAttribute('data-share')) g('share', { method: a.getAttribute('data-share'), page: path });
  }, true);
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f && /mailerlite/.test(f.action || '')) g('generate_lead', { form: 'free_chapter', page: path });
  }, true);
  if (/^\/tools/.test(path)) {
    var used = false;
    document.addEventListener('input', function () { if (!used) { used = true; g('calculator_use', { page: path }); } }, true);
  }
  var sent = {};
  window.addEventListener('scroll', function () {
    var h = document.documentElement, p = (h.scrollTop + h.clientHeight) / h.scrollHeight;
    [50, 90].forEach(function (m) { if (!sent[m] && p * 100 >= m) { sent[m] = 1; g(m === 90 ? 'article_complete' : 'article_halfway', { page: path }); } });
  }, { passive: true });

  if (path.indexOf('/learn/') !== 0) return;
  var body = document.getElementById('body');
  if (!body) return;

  /* 2. Reading progress bar */
  var css = '.twe-bar{position:fixed;top:0;left:0;height:3px;width:0;background:#089981;z-index:9999;transition:width .1s}' +
    '.twe-box{border:1px solid rgba(127,127,127,.3);border-radius:14px;padding:20px 22px;margin:34px 0}' +
    '.twe-box h4{margin:0 0 12px;font:700 13px Inter,system-ui,sans-serif;letter-spacing:2px;text-transform:uppercase;opacity:.7}' +
    '.twe-share{display:flex;flex-wrap:wrap;gap:8px}.twe-share a,.twe-share button,.twe-vote button{border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;border-radius:999px;padding:8px 14px;font:600 13px Inter,system-ui,sans-serif;cursor:pointer;text-decoration:none}' +
    '.twe-share a:hover,.twe-share button:hover,.twe-vote button:hover{background:#111;color:#fff}' +
    '.twe-vote{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.twe-vote span{font:500 15px Inter,system-ui,sans-serif}.twe-ok{color:#089981;font-weight:600}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var bar = document.createElement('div'); bar.className = 'twe-bar'; document.body.appendChild(bar);
  window.addEventListener('scroll', function () {
    var r = body.getBoundingClientRect(), t = r.height - innerHeight;
    bar.style.width = Math.max(0, Math.min(100, (-r.top / (t > 0 ? t : 1)) * 100)) + '%';
  }, { passive: true });

  /* 3. Share bar (global networks) */
  var url = encodeURIComponent(location.origin + path), title = encodeURIComponent(document.title.replace(/ \u00b7 .*$/, ''));
  var nets = [
    ['X', 'https://twitter.com/intent/tweet?url=' + url + '&text=' + title],
    ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + url],
    ['LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + url],
    ['Reddit', 'https://www.reddit.com/submit?url=' + url + '&title=' + title],
    ['WhatsApp', 'https://wa.me/?text=' + title + '%20' + url],
    ['Telegram', 'https://t.me/share/url?url=' + url + '&text=' + title],
    ['Pinterest', 'https://www.pinterest.com/pin/create/button/?url=' + url + '&description=' + title]
  ];
  var share = document.createElement('div'); share.className = 'twe-box';
  share.innerHTML = '<h4>Share this lesson with a trader friend</h4><div class="twe-share">' +
    nets.map(function (n) { return '<a data-share="' + n[0].toLowerCase() + '" href="' + n[1] + '" target="_blank" rel="noopener nofollow">' + n[0] + '</a>'; }).join('') +
    '<button type="button" data-share="copy">Copy link</button></div>';
  share.querySelector('button').onclick = function () {
    var b = this;
    try { navigator.clipboard.writeText(location.origin + path).then(function () { b.textContent = 'Copied \u2713'; }); } catch (e) { b.textContent = location.origin + path; }
  };

  /* 4. Was this helpful? */
  var key = 'twe-vote:' + path, voted = null;
  try { voted = localStorage.getItem(key); } catch (e) {}
  var vote = document.createElement('div'); vote.className = 'twe-box twe-vote';
  var thanks = '<span class="twe-ok">Thanks for the feedback. It helps us decide what to write next.</span>';
  vote.innerHTML = voted ? thanks : '<span>Was this lesson useful?</span><button type="button" data-v="yes">\ud83d\udc4d Yes</button><button type="button" data-v="no">\ud83d\udc4e Not really</button>';
  vote.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-v]'); if (!b) return;
    g('article_feedback', { value: b.getAttribute('data-v'), page: path });
    try { localStorage.setItem(key, b.getAttribute('data-v')); } catch (e2) {}
    vote.innerHTML = thanks;
  });

  body.parentNode.insertBefore(vote, body.nextSibling);
  body.parentNode.insertBefore(share, vote);
})();

/* ===== TradeWise: social links strip + optional Pinterest tag (added 2 Dec 2026) =====
   Paste this whole block at the END of assets/engage.js, then deploy as usual. */
(function () {
  // Pinterest tag: paste your Tag ID between the quotes (Pinterest Ads > Conversions > Tag manager).
  // Left empty = Pinterest tag stays off. Nothing else changes.
  var PINTEREST_TAG_ID = "";

  var LINKS = [
    { name: "Facebook",  url: "https://www.facebook.com/profile.php?id=61591022512113" },
    { name: "Instagram", url: "https://www.instagram.com/educationtradewise/" },
    { name: "Pinterest", url: "https://www.pinterest.com/jointradewise/" },
    { name: "YouTube",   url: "https://www.youtube.com/@Tradewiseoffice" },
    { name: "TikTok",    url: "https://www.tiktok.com/@educationtradewise" },
    { name: "TikTok VN", url: "https://www.tiktok.com/@tradewisecapital" }
  ];

  function addStrip() {
    if (document.getElementById("tw-social")) return;
    var css = document.createElement("style");
    css.textContent =
      "#tw-social{border-top:1px solid var(--line,#e5e5e5);padding:28px 20px;text-align:center;background:var(--bg,#fff);color:var(--ink,#111)}" +
      "#tw-social p{margin:0 0 12px;font-size:15px;letter-spacing:.02em}" +
      "#tw-social nav{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}" +
      "#tw-social a{display:inline-block;padding:8px 16px;border:1px solid #111;border-radius:999px;" +
      "color:#111;text-decoration:none;font-size:14px;transition:background .2s,color .2s}" +
      "#tw-social a:hover,#tw-social a:focus{background:var(--ink,#111);color:var(--bg,#fff)}";
    document.head.appendChild(css);

    var box = document.createElement("section");
    box.id = "tw-social";
    box.setAttribute("aria-label", "Follow TradeWise");
    var p = document.createElement("p");
    p.textContent = "Daily market notes, free lessons and new tools. Follow TradeWise:";
    var nav = document.createElement("nav");
    LINKS.forEach(function (l) {
      var a = document.createElement("a");
      a.href = l.url;
      a.target = "_blank";
      a.rel = "noopener me";
      a.textContent = l.name;
      a.addEventListener("click", function () {
        try { if (window.gtag) gtag("event", "social_click", { network: l.name }); } catch (e) {}
      });
      nav.appendChild(a);
    });
    box.appendChild(p);
    box.appendChild(nav);

    var footer = document.querySelector("footer");
    if (footer) footer.parentNode.insertBefore(box, footer);
    else document.body.appendChild(box);
  }

  function addPinterestTag() {
    if (!PINTEREST_TAG_ID || window.pintrk) return;
    !function (e) {
      if (!window.pintrk) {
        window.pintrk = function () { window.pintrk.queue.push(Array.prototype.slice.call(arguments)); };
        var n = window.pintrk; n.queue = []; n.version = "3.0";
        var t = document.createElement("script"); t.async = true; t.src = e;
        var r = document.getElementsByTagName("script")[0]; r.parentNode.insertBefore(t, r);
      }
    }("https://s.pinimg.com/ct/core.js");
    window.pintrk("load", PINTEREST_TAG_ID);
    window.pintrk("page");
  }

  function run() { addStrip(); addPinterestTag(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
/* ===== end TradeWise social block ===== */
