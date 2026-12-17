/* TradeWise Backtest: email box inside the Full report. Same MailerLite form as the site ("TradeWise - Free Chapter Signup"). */
(function () {
  var URL = 'https://assets.mailerlite.com/jsonp/2749047/forms/205437594098468149/subscribe', KEY = 'tw_cap_v1_done';
  function done() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function vi() { try { var l = JSON.parse(localStorage.getItem('twbt1.lang')); if (l) return l === 'vi'; } catch (e) {} return /^vi/i.test(navigator.language || ''); }
  function box() {
    var v = vi(), f = document.createElement('form');
    f.className = 'box cap'; f.id = 'bCap'; f.noValidate = true;
    f.innerHTML = '<h4>' + (v ? 'Giữ thói quen đọc số liệu' : 'Save your stats habit') + '</h4>' +
      '<p>' + (v ? 'Nhận miễn phí Toolkit LITE + 3 bài học ngắn qua email: rủi ro tính theo R, các con số cho thấy lợi thế của bạn, checklist trước phiên.' : 'Get the free Toolkit LITE + 3 short lessons by email: risk in R, the numbers that show your edge, a pre-session checklist.') + '</p>' +
      '<div class="caprow"><label class="sr" for="bCapE">Email</label><input id="bCapE" type="email" name="email" autocomplete="email" inputmode="email" placeholder="' + (v ? 'Email của bạn' : 'Your email') + '" required>' +
      '<input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true"><button class="btn pri" type="submit">' + (v ? 'Gửi cho tôi' : 'Send it') + '</button></div>' +
      '<small class="mu" role="status" aria-live="polite">' + (v ? 'Không tín hiệu, không thổi phồng. Hủy đăng ký bằng 1 cú bấm.' : 'No signals, no hype. Unsubscribe in one click.') + '</small>';
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var i = f.querySelector('input[type=email]'), m = f.querySelector('[role=status]'), b = f.querySelector('button'), val = (i.value || '').trim();
      if (f.querySelector('.hp').value) return;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) { m.textContent = v ? 'Email chưa đúng định dạng.' : 'Please enter a valid email address.'; m.className = 'dn'; i.focus(); return; }
      b.disabled = true; b.textContent = v ? 'Đang gửi…' : 'Sending…';
      var body = new URLSearchParams(); body.append('fields[email]', val); body.append('ml-submit', '1'); body.append('anticsrf', 'true'); body.append('fields[signup_source]', 'backtest');
      fetch(URL, { method: 'POST', mode: 'no-cors', body: body }).then(function () {
        try { localStorage.setItem(KEY, '1'); } catch (x) {}
        try { if (window.gtag) gtag('event', 'generate_lead', { method: 'backtest-report' }); } catch (x) {}
        f.innerHTML = '<h4>' + (v ? 'Sắp xong' : 'Almost done') + '</h4><p>' + (v ? 'Mở hộp thư để nhận Toolkit LITE (xem cả mục Quảng cáo hoặc Spam).' : 'Check your inbox for the Toolkit LITE (look in Promotions or Spam too).') + '</p>';
      }).catch(function () { b.disabled = false; b.textContent = v ? 'Thử lại' : 'Try again'; m.textContent = v ? 'Lỗi kết nối. Thử lại sau giây lát.' : 'Connection problem. Please try again in a moment.'; m.className = 'dn'; });
    });
    return f;
  }
  function check(mc) {
    if (done() || mc.querySelector('#bCap')) return;
    var h = mc.querySelector('.mh h2'); if (!h || !/^(Backtest report|Báo cáo backtest)/.test(h.textContent)) return;
    var hint = mc.querySelector('.mb > .hint, .hint'); if (!hint) return;
    hint.parentNode.insertBefore(box(), hint);
  }
  function start() {
    var mc = document.getElementById('mc'); if (!mc) return;
    new MutationObserver(function () { check(mc); }).observe(mc, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

