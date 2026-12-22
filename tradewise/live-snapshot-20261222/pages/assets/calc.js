/* TradeWise in-article calculators (v19). Mounts on <div class="tw-calc" data-calc="NAME"></div>. */
(function () {
  if (window.TW_CALC) return; window.TW_CALC = 1;
  var css = '.tw-calc{border:1px solid var(--line,#e3e1db);border-radius:16px;padding:22px 22px 18px;margin:30px 0;background:#fff;font-family:Inter,system-ui,sans-serif}' +
    '.tw-calc .ck{font:700 11px Inter,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#8a6d3b}' +
    '.tw-calc .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.tw-calc h3{margin:6px 0 4px!important;font-size:22px}.tw-calc .cs{font-size:14px;color:#666;margin:0 0 10px}' +
    '.tw-calc .cg{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:4px 14px}' +
    '.tw-calc label{display:block;font-size:12px;font-weight:600;color:#555;margin:10px 0 4px}' +
    '.tw-calc input,.tw-calc select{width:100%;padding:9px 11px;border:1px solid #d6d3cc;border-radius:9px;font:16px Inter,sans-serif;box-sizing:border-box;background:#fff}' +
    '.tw-calc .co{margin-top:16px;padding:16px;border-radius:12px;background:#f6f4ef;font-size:15px;line-height:1.55}' +
    '.tw-calc .co b.big{font:600 26px/1.2 "Playfair Display",Georgia,serif;display:block;margin-bottom:4px}' +
    '.tw-calc .co .bad{color:#b4232c}.tw-calc .co .ok{color:#0f7b3f}' +
    '.tw-calc .cf{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px;font-size:13px;color:#666}' +
    '.tw-calc .cf button,.tw-calc .cf a{border:1px solid #111;border-radius:999px;padding:8px 14px;background:#fff;color:#111;font:600 13px Inter,sans-serif;cursor:pointer;text-decoration:none}' +
    '.tw-calc .cf a.dk{background:#111;color:#fff}.tw-calc .cn{font-size:12px;color:#666;margin-top:10px}' +
    '.tw-calc .em{margin-top:14px;padding:14px 16px;border:1px dashed #cfcac0;border-radius:12px}.tw-calc .em p{margin:0 0 8px;font-size:14px;font-weight:600}' +
    '.tw-calc .em form{display:flex;gap:8px;flex-wrap:wrap}.tw-calc .em input{flex:1 1 200px}.tw-calc .em button{border:0;border-radius:999px;padding:10px 18px;background:#111;color:#fff;font:600 14px Inter,sans-serif;cursor:pointer}' +
    '.tw-calc .em small{display:block;margin-top:6px;font-size:12px;color:#666}.tw-calc .em .msg{font-size:14px;margin-top:8px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var Q = new URLSearchParams(location.search);
  var f = function (x, d) { d = d == null ? 2 : d; return isFinite(x) ? Number(x).toLocaleString('en-US', { maximumFractionDigits: d }) : '—'; };
  var pc = function (x, d) { return f(x * 100, d == null ? 1 : d) + '%'; };
  var MK = [['MNQ', 2], ['MES', 5], ['NQ', 20], ['ES', 50], ['MGC', 10], ['GC', 100]];
  var mkOpts = MK.map(function (m) { return '<option value="' + m[1] + '">' + m[0] + ' · $' + m[1] + ' per point</option>'; }).join('');

  /* P(at least one run of >= n losses in N trades), loss prob q. Exact DP over current run length. */
  function streakProb(q, n, N) {
    if (n <= 0) return 1; if (n > N) return 0;
    var s = new Array(n).fill(0); s[0] = 1; var hit = 0;
    for (var t = 0; t < N; t++) {
      var ns = new Array(n).fill(0), tot = 0;
      for (var k = 0; k < n; k++) tot += s[k];
      ns[0] = tot * (1 - q);
      for (k = 0; k < n - 1; k++) ns[k + 1] = s[k] * q;
      hit += s[n - 1] * q; s = ns;
    }
    return Math.min(1, hit);
  }
  function wilson(w, n, z) { z = z || 1.96; if (!n) return [0, 0]; var p = w / n, d = 1 + z * z / n, c = p + z * z / (2 * n), m = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [(c - m) / d, (c + m) / d]; }

  var C = {
    position: {
      k: 'Futures calculator', t: 'How many contracts can you trade?', s: 'Size from your stop, not from your conviction.',
      i: [['m', 'Market', 'sel', '2'], ['a', 'Account size ($)', 'n', '50000'], ['r', 'Risk per trade (%)', 'n', '1', '0.1'], ['s', 'Stop distance (points)', 'n', '25']],
      run: function (v) {
        var risk = v.a * v.r / 100, per = v.s * v.m, q = Math.floor(risk / per), real = q * per;
        var o = '<b class="big">' + f(q, 0) + ' contract' + (q === 1 ? '' : 's') + '</b>Risk budget $' + f(risk) + ' · $' + f(per) + ' risk per contract at a ' + f(v.s) + '-point stop.';
        if (q >= 1) o += '<br>Real risk at this size: $' + f(real) + ' (' + pc(real / v.a, 2) + ' of the account).';
        else o += '<br><span class="bad">Even 1 contract risks more than your rule.</span> Use the micro contract, tighten to a valid stop, or skip the trade.';
        if (v.m >= 20 && q >= 1) o += '<br>Micro equivalent: ' + f(q * 10, 0) + ' micro contracts give the same exposure with finer control.';
        return o;
      }
    },
    streak: {
      k: 'Probability calculator', t: 'How likely is a losing streak?', s: 'Exact odds of at least one streak of this length in your sample.',
      i: [['w', 'Win rate (%)', 'n', '50'], ['n', 'Losses in a row', 'n', '8'], ['N', 'Number of trades', 'n', '200'], ['r', 'Risk per trade (%)', 'n', '1', '0.1']],
      run: function (v) {
        var q = 1 - v.w / 100, p = streakProb(q, Math.round(v.n), Math.round(v.N)), dd = 1 - Math.pow(1 - v.r / 100, v.n);
        var cls = p >= 0.5 ? 'bad' : 'ok';
        return '<b class="big ' + cls + '">' + pc(p) + '</b>Chance of at least one streak of ' + f(v.n, 0) + '+ losses in ' + f(v.N, 0) + ' trades at a ' + f(v.w, 1) + '% win rate.' +
          '<br>That streak at ' + f(v.r, 2) + '% risk per trade = <b>−' + pc(dd) + '</b> drawdown, which needs +' + pc(dd / (1 - dd)) + ' to recover.' +
          (p >= 0.5 ? '<br>More likely than not. Plan for it before it happens.' : '');
      }
    },
    prop: {
      k: 'Prop firm simulator', t: 'Will you pass or hit the drawdown first?', s: '5,000 simulated attempts with your numbers.',
      i: [['d', 'Max drawdown ($)', 'n', '2000'], ['g', 'Profit target ($)', 'n', '3000'], ['r', 'Risk per trade ($)', 'n', '200'], ['w', 'Win rate (%)', 'n', '45'], ['b', 'Reward : risk (R)', 'n', '1.5', '0.1'], ['tr', 'Drawdown type', 'sel2', '1']],
      run: function (v) {
        var S = 5000, pass = 0, bust = 0, tn = 0, p = v.w / 100;
        for (var s = 0; s < S; s++) {
          var eq = 0, peak = 0, floor = -v.d, t = 0;
          while (t < 3000) {
            t++; eq += Math.random() < p ? v.b * v.r : -v.r;
            if (eq > peak) { peak = eq; if (v.tr === 1) floor = Math.min(0, Math.max(floor, peak - v.d)); }
            if (eq >= v.g) { pass++; tn += t; break; }
            if (eq <= floor) { bust++; break; }
          }
        }
        var P = pass / S, k = Math.ceil(v.d / v.r), ev = p * v.b - (1 - p);
        var o = '<b class="big ' + (P >= 0.5 ? 'ok' : 'bad') + '">' + pc(P, 0) + ' pass</b>' + pc(bust / S, 0) + ' hit the drawdown first. Average ' + f(pass ? tn / pass : NaN, 0) + ' trades to pass.' +
          '<br>Expectancy ' + (ev >= 0 ? '+' : '') + f(ev) + 'R per trade. ' + f(k, 0) + ' losses in a row end the account at this size.';
        if (ev <= 0) o += '<br><span class="bad">Negative expectancy: no position size fixes this. Work on the edge first.</span>';
        else if (k < 10) o += '<br>Tip: cut risk until at least 10 straight losses fit inside the drawdown ($' + f(v.d / 10, 0) + ' per trade here).';
        return o;
      },
      note: 'Simplified model: fixed risk and reward per trade, independent trades. The trailing option moves the floor after every trade and locks it at the starting balance, which is stricter than end-of-day trailing. Check your firm’s exact rules.'
    },
    recovery: {
      k: 'Drawdown calculator', t: 'How deep is the hole, and how far back?', s: 'Losses hurt more than gains help.',
      i: [['n', 'Losses in a row', 'n', '10'], ['r', 'Risk per trade (%)', 'n', '1', '0.1'], ['x', 'Or: current drawdown (%)', 'n', '']],
      run: function (v) {
        var dd = v.x > 0 ? v.x / 100 : 1 - Math.pow(1 - v.r / 100, v.n);
        if (dd >= 1) return '<b class="big bad">Account gone</b>A 100% drawdown cannot be recovered.';
        var need = dd / (1 - dd), tr = Math.log(1 / (1 - dd)) / Math.log(1 + v.r / 100);
        return '<b class="big ' + (dd > 0.2 ? 'bad' : '') + '">+' + pc(need) + ' to recover</b>' + (v.x > 0 ? 'From a ' + pc(dd) + ' drawdown.' : f(v.n, 0) + ' losses at ' + f(v.r, 2) + '% risk = −' + pc(dd) + ' drawdown.') +
          '<br>At ' + f(v.r, 2) + '% per winning trade, that is about ' + f(Math.ceil(tr), 0) + ' winners in a row just to get back to even.';
      }
    },
    account: {
      k: 'Capital calculator', t: 'How much money do you need for this trade plan?', s: 'Minimum account so one trade and one bad streak stay small.',
      i: [['m', 'Market', 'sel', '2'], ['c', 'Contracts', 'n', '1'], ['s', 'Typical stop (points)', 'n', '25'], ['r', 'Max risk per trade (%)', 'n', '1', '0.1'], ['n', 'Streak to survive (losses)', 'n', '10']],
      run: function (v) {
        var risk = v.m * v.c * v.s, acct = risk / (v.r / 100), dd = 1 - Math.pow(1 - v.r / 100, v.n);
        return '<b class="big">$' + f(Math.ceil(acct / 100) * 100, 0) + '</b>Minimum account to risk $' + f(risk) + ' per trade (' + f(v.c, 0) + ' × ' + f(v.s) + ' pts × $' + f(v.m) + ') at ' + f(v.r, 2) + '%.' +
          '<br>A ' + f(v.n, 0) + '-loss streak would then cost about ' + pc(dd) + ' of the account, not the account itself.' +
          '<br>Broker margin is the minimum to open a position. It is not the money you need to survive a losing streak.';
      }
    },
    consistency: {
      k: 'Consistency calculator', t: 'Does your best day break the consistency rule?', s: 'Best day ÷ total profit, checked against your limit.',
      i: [['b', 'Best single-day profit ($)', 'n', '1500'], ['t', 'Total net profit ($)', 'n', '2400'], ['l', 'Consistency limit (%)', 'n', '55']],
      run: function (v) {
        var pct = v.t > 0 ? v.b / v.t : NaN, need = v.b / (v.l / 100), more = Math.max(0, need - v.t);
        if (!(v.t > 0)) return '<b class="big">—</b>Enter a positive total profit.';
        var ok = pct <= v.l / 100;
        return '<b class="big ' + (ok ? 'ok' : 'bad') + '">' + pc(pct) + (ok ? ' · inside the limit' : ' · over the limit') + '</b>' +
          (ok ? 'Your best day is ' + pc(pct) + ' of total profit, at or under the ' + f(v.l, 1) + '% limit.' :
            'You need total profit of $' + f(need) + ' for this best day to fit, so $' + f(more) + ' more, spread over other days.') +
          '<br>Rule of thumb: cap any single day at about ' + f(v.l * 0.8, 0) + '% of your target to keep a buffer.';
      },
      note: 'Formula: best day ÷ total net profit. Limits differ by firm and account stage and change over time, so check your firm’s help center.'
    },
    edge: {
      k: 'Edge calculator', t: 'Is your edge real, or just luck so far?', s: 'Win rate range at 95% confidence from your own journal.',
      i: [['n', 'Trades logged', 'n', '40'], ['w', 'Winning trades', 'n', '20'], ['aw', 'Average win (R)', 'n', '1.8', '0.1'], ['al', 'Average loss (R)', 'n', '1', '0.1']],
      run: function (v) {
        var n = Math.round(v.n), w = Math.min(Math.round(v.w), n), ci = wilson(w, n), p = n ? w / n : 0;
        var ev = function (x) { return x * v.aw - (1 - x) * v.al; }, lo = ev(ci[0]), hi = ev(ci[1]), be = v.al / (v.aw + v.al);
        var verdict = lo > 0 ? '<span class="ok">Positive even at the low end. The edge looks real.</span>' :
          hi < 0 ? '<span class="bad">Negative even at the high end. Fix the strategy before sizing up.</span>' :
            '<span class="bad">Not proven yet.</span> The range still includes losing results. Keep logging trades at small size.';
        return '<b class="big">' + pc(p) + ' win rate</b>95% range: ' + pc(ci[0]) + ' to ' + pc(ci[1]) + ' · breakeven win rate ' + pc(be) + '.' +
          '<br>Expectancy ' + (ev(p) >= 0 ? '+' : '') + f(ev(p)) + 'R per trade, range ' + f(lo) + 'R to ' + f(hi) + 'R.<br>' + verdict;
      },
      note: 'Uses the Wilson score interval for the win rate and holds your average win and loss fixed. More trades = a narrower range.'
    }
  };

  function mount(el) {
    var name = el.getAttribute('data-calc'), c = C[name]; if (!c || el.getAttribute('data-on')) return;
    el.setAttribute('data-on', '1'); var id = 'tc' + Math.random().toString(36).slice(2, 7);
    var h = '<div class="ck">' + c.k + '</div><h3>' + c.t + '</h3><p class="cs">' + c.s + '</p><div class="cg">';
    c.i.forEach(function (x) {
      var key = name.charAt(0) + '_' + x[0], val = Q.has(key) ? Q.get(key) : x[3];
      h += '<div><label for="' + id + x[0] + '">' + x[1] + '</label>';
      if (x[2] === 'sel') h += '<select id="' + id + x[0] + '" data-k="' + x[0] + '">' + mkOpts + '</select>';
      else if (x[2] === 'sel2') h += '<select id="' + id + x[0] + '" data-k="' + x[0] + '"><option value="1">Trailing</option><option value="0">Static</option></select>';
      else h += '<input id="' + id + x[0] + '" data-k="' + x[0] + '" type="number" inputmode="decimal" min="0" step="' + (x[4] || 'any') + '" value="' + String(val).replace(/[^0-9.\-]/g, '') + '">';
      h += '</div>';
    });
    h += '</div><div class="co" aria-live="polite"></div><div class="cf"><button type="button" data-copy>Copy link to this result</button><a data-buy="free" data-fc class="dk" href="/#free-chapter">Read a free chapter</a></div>' +
      '<div class="em"><p>Get a free chapter of the guide by email</p><form novalidate><label class="sr" for="' + id + 'em">Email address</label><input id="' + id + 'em" type="email" autocomplete="email" placeholder="you@email.com" required><button type="submit">Send it</button></form>' +
      '<small>Tip: copy the link above to keep this result. Unsubscribe anytime.</small><div class="msg" role="status"></div></div>' +
      '<p class="cn">' + (c.note ? c.note + ' ' : '') + 'Education only. Not financial advice.</p>';
    el.innerHTML = h;
    c.i.forEach(function (x) { if (x[2] !== 'n') { var s = el.querySelector('[data-k="' + x[0] + '"]'), key = name.charAt(0) + '_' + x[0]; if (Q.has(key)) s.value = Q.get(key); else s.value = x[3]; } });
    var fc = el.querySelector('[data-fc]');
    fc.addEventListener('click', function (e) { var t = document.getElementById('free-chapter'); if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
    var ef = el.querySelector('.em form'), em = el.querySelector('.em input'), msg = el.querySelector('.em .msg');
    ef.addEventListener('submit', function (e) {
      e.preventDefault(); var v = (em.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { msg.textContent = 'Please enter a valid email address.'; msg.style.color = '#b4232c'; em.focus(); return; }
      var box = document.getElementById('free-chapter');
      var mi = box && box.querySelector('input[type=email],input[name="fields[email]"]');
      var mb = box && box.querySelector('button[type=submit],input[type=submit]');
      try { window.gtag && gtag('event', 'generate_lead', { method: 'calculator', calc: name }); } catch (x) {}
      if (mi && mb) {
        var set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(mi, v);
        mi.dispatchEvent(new Event('input', { bubbles: true })); mi.dispatchEvent(new Event('change', { bubbles: true }));
        mb.click(); msg.style.color = '#0f7b3f';
        msg.textContent = 'Sent. Check your inbox (and spam folder) for the free chapter.';
        setTimeout(function () { var ok = box.querySelector('.cap-ok,.ml-form-successBody'); if (!ok || ok.offsetParent === null) { msg.style.color = '#555'; msg.textContent = 'Almost done: please finish the short form below.'; box.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }, 3000);
      } else if (box && !box.querySelector('form')) {
        msg.style.color = '#0f7b3f'; msg.textContent = 'You are already on the list. Check your inbox (and spam folder) for the free preview.';
      } else {
        msg.style.color = '#555'; msg.textContent = 'Opening the sign-up form...';
        if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' }); else location.href = '/#free-chapter';
      }
    });
    var out = el.querySelector('.co'), used = false;
    function calc() {
      var v = {}; el.querySelectorAll('[data-k]').forEach(function (i) { v[i.getAttribute('data-k')] = parseFloat(i.value) || 0; });
      try { out.innerHTML = c.run(v); } catch (e) { out.textContent = 'Check your inputs.'; }
    }
    el.addEventListener('input', function () { calc(); if (!used) { used = true; try { window.gtag && gtag('event', 'calculator_use', { calc: name, page: location.pathname }); } catch (e) {} } });
    el.querySelector('[data-copy]').addEventListener('click', function (e) {
      var p = new URLSearchParams(); el.querySelectorAll('[data-k]').forEach(function (i) { p.set(name.charAt(0) + '_' + i.getAttribute('data-k'), i.value); });
      var u = location.origin + location.pathname + '?' + p.toString() + location.hash, b = e.target;
      var done = function () { b.textContent = 'Link copied'; setTimeout(function () { b.textContent = 'Copy link to this result'; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(u).then(done, function () { prompt('Copy this link:', u); }); else prompt('Copy this link:', u);
      try { window.gtag && gtag('event', 'calculator_share', { calc: name }); } catch (x) {}
    });
    calc();
  }
  function scan() { document.querySelectorAll('.tw-calc:not([data-on])').forEach(mount); }
  window.TW_streakProb = streakProb;
  scan(); new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
})();
