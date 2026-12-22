/* TradeWise Backtest UI. Uses LightweightCharts (TradingView), TWBT (engine.js), TWSYM (symbols.js), TWD (data.js). */
(function () {
  'use strict';
  const LC = window.LightweightCharts, E = window.TWBT, SY = window.TWSYM, D = window.TWD;
  const CFG = Object.assign({ dataApi: '', appUrl: '/app/', productUrl: '/product' }, window.TWBT_CFG || {});
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fin = x => typeof x === 'number' && Number.isFinite(x);
  const profile77=window.TW77;
  const prefix77='tw77.'+profile77.owner+'.';
  const storeKey=k=>/^(twbt1\.(s\.|idx|last)|twlab\.scenario72)/.test(k)?prefix77+(profile77.tier==='free'?'free.':'pro.')+k:k;
  const LS = { get(k, d) { try { const v = localStorage.getItem(storeKey(k)); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(storeKey(k), JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem(storeKey(k)); } catch (e) { /* ignore */ } } };

  /* ---------------- language ---------------- */
  const VI = {
    'All timeframes': 'Tất cả khung thời gian', 'Minutes': 'Phút', 'Hours': 'Giờ', 'Days': 'Ngày', 'Add to favourites': 'Thêm vào mục yêu thích', 'Lower timeframes need a new session.': 'Khung nhỏ hơn cần tạo phiên mới.', 'Lower than the replay timeframe': 'Nhỏ hơn khung replay', 'Candles': 'Nến', 'Hollow candles': 'Nến rỗng', 'Heikin Ashi': 'Heikin Ashi', 'Bars': 'Thanh OHLC', 'Line': 'Đường', 'Area': 'Vùng', 'Chart type': 'Kiểu biểu đồ', 'Up color': 'Màu nến tăng', 'Down color': 'Màu nến giảm', 'Body': 'Thân nến', 'Borders': 'Viền nến', 'Wick': 'Râu nến', 'Last price line and label': 'Đường và nhãn giá cuối', 'Open, high, low, close values': 'Giá mở, cao, thấp, đóng', 'Indicator values': 'Giá trị chỉ báo', 'Symbol watermark': 'Tên mã chìm trên nền', 'Price scale': 'Thang giá', 'Regular': 'Thường', 'Logarithmic': 'Logarit', 'Percent': 'Phần trăm', 'Indexed to 100': 'Quy về 100', 'Set in New session or by clicking the replay clock.': 'Đặt trong Phiên mới hoặc bấm vào đồng hồ replay.', 'Grid lines': 'Đường lưới', 'Crosshair': 'Con trỏ chữ thập', 'Free': 'Tự do', 'Snap to candles (magnet)': 'Bám theo nến (nam châm)', 'Light or dark: use the theme button at the top right.': 'Sáng hoặc tối: dùng nút giao diện ở góc trên bên phải.', 'Positions and orders on the chart': 'Vị thế và lệnh trên biểu đồ', 'Trade entry and exit markers': 'Dấu vào và ra lệnh', 'Chart settings': 'Cài đặt biểu đồ', 'Symbol': 'Mã', 'Status line': 'Dòng trạng thái', 'Scales': 'Thang đo', 'Canvas': 'Nền biểu đồ', 'Trading': 'Giao dịch', 'Reset to default': 'Về mặc định', 'Done': 'Xong', 'Chart image saved': 'Đã lưu ảnh biểu đồ', 'Full screen is not available here': 'Không mở được toàn màn hình ở đây', 'Order ticket filled. Check it, then place the order.': 'Đã điền phiếu lệnh. Kiểm tra lại rồi đặt lệnh.', 'Save chart image': 'Lưu ảnh biểu đồ', 'Full screen': 'Toàn màn hình', 'Undo (Ctrl+Z)': 'Hoàn tác (Ctrl+Z)', 'Redo (Ctrl+Y)': 'Làm lại (Ctrl+Y)', 'Scroll to the latest bar': 'Về nến mới nhất', '3 years ago': '3 năm trước', '5 years ago': '5 năm trước', 
    'Balance': 'Số dư', 'Open P&L': 'Lãi/lỗ mở', 'Net P&L': 'Lãi/lỗ ròng', 'Indicators': 'Chỉ báo', 'Statistics': 'Thống kê', 'Sessions': 'Phiên',
    'New session': 'Phiên mới', 'Buy': 'Mua', 'Sell': 'Bán', 'Market': 'Thị trường', 'Limit': 'Giới hạn', 'Stop': 'Dừng', 'Order price': 'Giá đặt lệnh',
    'Size': 'Khối lượng', 'Risk %': 'Rủi ro %', 'Risk $': 'Rủi ro $', 'Units': 'Số lượng', 'Stop loss': 'Cắt lỗ', 'Take profit': 'Chốt lời', 'No TP': 'Không TP',
    'Setup': 'Setup', 'Note': 'Ghi chú', 'play / pause': 'chạy / dừng', 'next bar': 'nến kế', 'next candle': 'nến khung này', 'cancel': 'hủy',
    'This session': 'Phiên này', 'Full report': 'Báo cáo đầy đủ', 'Journal it': 'Ghi nhật ký',
    'Send these trades to TradeWise Notebook to tag mistakes, track emotions and compare backtest with live results.': 'Gửi các lệnh này sang TradeWise Notebook để gắn lỗi, theo dõi cảm xúc và so sánh backtest với giao dịch thật.',
    'Send to TradeWise Notebook': 'Gửi sang TradeWise Notebook', 'Positions': 'Vị thế', 'Orders': 'Lệnh chờ', 'History': 'Lịch sử', 'Close all': 'Đóng tất cả',
    'Backtest results are hypothetical and do not include every real trading cost. Past performance does not guarantee future results. Not financial advice.': 'Kết quả backtest là giả định và không gồm mọi chi phí giao dịch thật. Kết quả quá khứ không đảm bảo tương lai. Không phải lời khuyên tài chính.',
    'How fills work': 'Cách khớp lệnh', 'Journal your real trades': 'Ghi nhật ký lệnh thật', 'Trades': 'Số lệnh', 'Win rate': 'Tỷ lệ thắng', 'Profit factor': 'Hệ số lợi nhuận', 'Max drawdown': 'Sụt giảm tối đa',
    'Expectancy': 'Kỳ vọng', 'Avg R': 'R trung bình', 'Side': 'Chiều', 'Qty': 'KL', 'Entry': 'Giá vào', 'Exit': 'Giá ra', 'P&L': 'Lãi/lỗ', 'Opened': 'Mở lúc',
    'Closed': 'Đóng lúc', 'Reason': 'Lý do', 'Type': 'Loại', 'Price': 'Giá', 'No open positions.': 'Chưa có vị thế mở.', 'No pending orders.': 'Không có lệnh chờ.',
    'No closed trades yet.': 'Chưa có lệnh đóng.', 'Long': 'Mua', 'Short': 'Bán', 'Start backtest': 'Bắt đầu backtest', 'Cancel': 'Hủy', 'Close': 'Đóng',
    'Market to replay': 'Thị trường để replay', 'Search symbol or name': 'Tìm mã hoặc tên', 'Replay timeframe': 'Khung thời gian replay', 'Start date': 'Ngày bắt đầu',
    'Start time': 'Giờ bắt đầu', 'Time zone': 'Múi giờ', 'Your time zone': 'Múi giờ của bạn', 'Quick start': 'Chọn nhanh', '1 week ago': '1 tuần trước', '1 month ago': '1 tháng trước', '3 months ago': '3 tháng trước', '6 months ago': '6 tháng trước', '1 year ago': '1 năm trước', '2 years ago': '2 năm trước', 'Unknown date': 'Ngày bất kỳ (ẩn)', 'Picks an unknown start date so you cannot remember what happened next.': 'Chọn một ngày bất kỳ để bạn không nhớ được giá sau đó chạy thế nào.', 'Blind mode': 'Chế độ ẩn ngày', 'Hide dates and times until the session ends, so hindsight cannot help you. Best with an unknown date.': 'Ẩn ngày giờ cho đến khi kết thúc phiên, để bạn không dựa vào trí nhớ. Nên dùng cùng “Ngày bất kỳ”.', 'Replay starts': 'Bắt đầu replay lúc', 'Earlier bars load as context.': 'Các nến trước đó được tải để làm bối cảnh.', 'Markets are closed at weekends; the replay begins at the next open bar.': 'Thị trường đóng cửa cuối tuần; replay bắt đầu từ nến mở cửa kế tiếp.', 'Pick an earlier start: there must be bars left to replay after it.': 'Hãy chọn thời điểm sớm hơn: cần còn nến phía sau để replay.', 'Choose a start date.': 'Hãy chọn ngày bắt đầu.', 'Bar': 'Nến', 'Reveal the dates for this session? Blind mode turns off.': 'Hiện ngày giờ của phiên này? Chế độ ẩn ngày sẽ tắt.', 
    'Starting balance': 'Số dư ban đầu', 'Commission per side': 'Phí mỗi chiều', 'Slippage': 'Trượt giá',
    'Stop loss and take profit in the same bar': 'Cắt lỗ và chốt lời trong cùng một nến', 'Stop loss first (conservative)': 'Ưu tiên cắt lỗ (thận trọng)',
    'Follow the bar path': 'Theo đường đi của nến', 'Session name': 'Tên phiên', 'Upload CSV': 'Tải file CSV', 'All': 'Tất cả', 'Needs data server': 'Cần máy chủ dữ liệu',
    'Loading candles…': 'Đang tải nến…', 'End of available data.': 'Đã hết dữ liệu.', 'Position closed': 'Đã đóng vị thế', 'Order filled': 'Lệnh đã khớp',
    'Saved sessions': 'Các phiên đã lưu', 'Resume': 'Tiếp tục', 'Delete': 'Xóa', 'No saved sessions yet.': 'Chưa có phiên nào được lưu.',
    'Backtest report': 'Báo cáo backtest', 'Equity curve': 'Đường vốn', 'Drawdown': 'Sụt giảm', 'R-multiple distribution': 'Phân bố R', 'By weekday': 'Theo thứ',
    'By hour of entry': 'Theo giờ vào lệnh', 'By session': 'Theo phiên', 'Long vs short': 'Mua và bán', 'Exit reasons': 'Lý do thoát', 'All trades': 'Tất cả lệnh',
    'Export CSV': 'Xuất CSV', 'TradeWise CSV': 'CSV TradeWise', 'Print / PDF': 'In / PDF', 'Net profit': 'Lợi nhuận ròng', 'Return': 'Lợi suất',
    'Avg win': 'Lãi TB', 'Avg loss': 'Lỗ TB', 'Payoff ratio': 'Tỷ lệ lãi/lỗ', 'Largest win': 'Lãi lớn nhất', 'Largest loss': 'Lỗ lớn nhất',
    'Max wins in a row': 'Thắng liên tiếp tối đa', 'Max losses in a row': 'Thua liên tiếp tối đa', 'Recovery factor': 'Hệ số hồi phục', 'Commissions': 'Phí',
    'Avg holding time': 'Thời gian giữ TB', 'Breakeven win rate': 'Tỷ lệ thắng hòa vốn', 'Wins': 'Thắng', 'Losses': 'Thua',
    'Close the open positions first, or they are not in the report.': 'Vị thế đang mở chưa được tính vào báo cáo.', 'Indicators on chart': 'Chỉ báo trên biểu đồ',
    'Volume': 'Khối lượng', 'Language': 'Ngôn ngữ', 'Session': 'Phiên', 'Net': 'Ròng', 'Click the chart to set the price': 'Bấm vào biểu đồ để đặt giá',
    'Click a second candle to finish the line': 'Bấm nến thứ hai để hoàn tất đường', 'Click the chart to place a horizontal line': 'Bấm vào biểu đồ để vẽ đường ngang',
    'Click the first candle of the trend line': 'Bấm nến đầu tiên của đường xu hướng', 'Monte Carlo (1,000 reshuffles of your trades)': 'Monte Carlo (xáo trộn 1.000 lần)',
    'For a buy, the stop loss must be below the entry price.': 'Lệnh mua: cắt lỗ phải thấp hơn giá vào.', 'For a buy, the take profit must be above the entry price.': 'Lệnh mua: chốt lời phải cao hơn giá vào.',
    'For a sell, the stop loss must be above the entry price.': 'Lệnh bán: cắt lỗ phải cao hơn giá vào.', 'For a sell, the take profit must be below the entry price.': 'Lệnh bán: chốt lời phải thấp hơn giá vào.',
    'For a buy, the stop loss must be below the current price.': 'Lệnh mua: cắt lỗ phải thấp hơn giá hiện tại.', 'For a buy, the take profit must be above the current price.': 'Lệnh mua: chốt lời phải cao hơn giá hiện tại.',
    'For a sell, the stop loss must be above the current price.': 'Lệnh bán: cắt lỗ phải cao hơn giá hiện tại.', 'For a sell, the take profit must be below the current price.': 'Lệnh bán: chốt lời phải thấp hơn giá hiện tại.',
    'A buy limit must be below the current price. Use a buy stop or a market order.': 'Lệnh mua giới hạn phải thấp hơn giá hiện tại. Hãy dùng lệnh mua dừng hoặc lệnh thị trường.',
    'A sell limit must be above the current price. Use a sell stop or a market order.': 'Lệnh bán giới hạn phải cao hơn giá hiện tại. Hãy dùng lệnh bán dừng hoặc lệnh thị trường.',
    'A buy stop must be above the current price. Use a buy limit or a market order.': 'Lệnh mua dừng phải cao hơn giá hiện tại. Hãy dùng lệnh mua giới hạn hoặc lệnh thị trường.',
    'A sell stop must be below the current price. Use a sell limit or a market order.': 'Lệnh bán dừng phải thấp hơn giá hiện tại. Hãy dùng lệnh bán giới hạn hoặc lệnh thị trường.',
    'Stop loss must be a positive price.': 'Cắt lỗ phải là giá dương.', 'Take profit must be a positive price.': 'Chốt lời phải là giá dương.',
    'Account equity is zero or below. Reset the session to trade again.': 'Vốn tài khoản đã về 0 hoặc âm. Hãy mở phiên mới để giao dịch tiếp.', 'Enter an order price.': 'Nhập giá đặt lệnh.',
    'Risk': 'Rủi ro', 'Reward': 'Lợi nhuận', 'Commission (est.)': 'Phí (ước tính)', 'Entry (est.)': 'Giá vào (ước tính)'
  };
  let lang = LS.get('twlab.lang', (navigator.language || '').toLowerCase().startsWith('vi') ? 'vi' : 'en');
  Object.assign(VI, { 'Practice account': 'Tài khoản giả lập', 'Practice · one-click market orders': 'Giả lập · bấm là khớp lệnh thị trường', 'Practice': 'Giả lập', 'Quantity': 'Khối lượng', 'Price': 'Giá',
    'Account balance': 'Số dư', 'Equity': 'Vốn hiện tại', 'Realized P&L': 'Lãi/lỗ đã chốt', 'Unrealized P&L': 'Lãi/lỗ đang mở', 'Open positions': 'Vị thế mở', 'Spread': 'Chênh lệch',
    'Sell at market now (practice)': 'Bán ngay giá thị trường (giả lập)', 'Buy at market now (practice)': 'Mua ngay giá thị trường (giả lập)', 'Enter a quantity first': 'Nhập khối lượng trước',
    'Set the size to Units to type a dollar stop.': 'Chọn Số lượng để nhập cắt lỗ theo $.' });
  const T = s => (lang === 'vi' && VI[s]) || s;
  function applyLang() {
    document.documentElement.lang = lang;
    for (const el of $$('[data-t]')) { if (!el.dataset.en) el.dataset.en = el.textContent.trim(); el.textContent = T(el.dataset.en); }
    $('#bLang').textContent = lang === 'vi' ? 'EN' : 'VI';
    const ib = $('#bInd'); if (ib) ib.title = T('Indicators');
    for (const [id, t] of [['bType', 'Chart type'], ['bSet', 'Chart settings'], ['bShot', 'Save chart image'], ['bFull', 'Full screen'], ['bUndo', 'Undo (Ctrl+Z)'], ['bRedo', 'Redo (Ctrl+Y)'], ['bFit', 'Scroll to the latest bar']]) { const el = $('#' + id); if (el) el.title = T(t); }
    if (DR) DR.relabel(); if (S && S.sess) renderTfs();
  }

  /* ---------------- formatting ---------------- */
  let PREC = 2;
  const nf = (d, min) => new Intl.NumberFormat(lang === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: min == null ? d : min, maximumFractionDigits: d });
  const fm = (v, sign) => { if (!fin(v)) return '–'; const s = nf(2).format(Math.abs(v)); return (v < 0 ? '−$' : sign && v > 0 ? '+$' : '$') + s; };
  const fp = v => fin(v) ? nf(PREC).format(v) : '–';
  const fq = v => fin(v) ? nf(8, 0).format(v) : '–';
  const pc = (v, d) => fin(v) ? nf(d == null ? 1 : d).format(v * 100) + '%' : '–';
  const fr = v => fin(v) ? (v > 0 ? '+' : v < 0 ? '−' : '') + nf(2).format(Math.abs(v)) + 'R' : '–';
  const cls = v => v > 0 ? 'up' : v < 0 ? 'dn' : '';
  /* Display time zone: every date on the page (clock, chart axis, tables, reports) uses it. */
  const TZS = [['local', 'Your time zone'], ['UTC', 'UTC'], ['America/New_York', 'New York'], ['Europe/London', 'London'], ['Europe/Berlin', 'Frankfurt'], ['Asia/Tokyo', 'Tokyo'], ['Asia/Singapore', 'Singapore'], ['Asia/Ho_Chi_Minh', 'Ho Chi Minh City'], ['Australia/Sydney', 'Sydney']];
  let TZ = (() => { const v = LS.get('twlab.tz', 'local'); return TZS.some(z => z[0] === v) ? v : 'local'; })();
  const tzOpt = () => TZ === 'local' ? {} : { timeZone: TZ };
  /* The chart library draws in UTC, so chart times are shifted by the zone's current offset (OFF seconds).
     Labels undo the shift and format the real moment in the zone, so they stay exact across daylight saving. */
  const offOf = tz => { const now = Date.now(), p = zParts(now, tz); return Math.round((Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi) - now) / 60000) * 60; };
  let OFF = 0;
  const tzLabel = () => TZ === 'local' ? (Intl.DateTimeFormat().resolvedOptions().timeZone || 'local').replace(/_/g, ' ') : TZS.find(z => z[0] === TZ)[1];
  const isBlind = () => !!(S.sess && S.sess.blind && !S.ended);
  const fmtT = (t, o) => new Date(t * 1000).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB', Object.assign({ hourCycle: 'h23' }, o, tzOpt()));
  const dts = t => isBlind() ? '••/••/•• ••:••' : fmtT(t, { year: '2-digit', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  /* parts of a moment in a zone, and the reverse: wall-clock date + time in a zone -> unix seconds */
  function zParts(ms, tz) { const o = {}; new Intl.DateTimeFormat('en-US', Object.assign({ hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }, tz === 'local' ? {} : { timeZone: tz })).formatToParts(new Date(ms)).forEach(x => { o[x.type] = x.value; }); return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute }; }
  function zoneToSec(date, hh, mm, tz) {
    const [y, m, d] = date.split('-').map(Number); if (!y || !m || !d) return NaN;
    const want = Date.UTC(y, m - 1, d, hh, mm); let ms = want;
    for (let i = 0; i < 3; i++) { const p = zParts(ms, tz); ms += want - Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi); }
    return Math.floor(ms / 1000);
  }
  function tickFmt(t, type) {
    if (isBlind()) return '';
    const o = type === 0 ? { year: 'numeric' } : type === 1 ? { month: 'short' } : type === 2 ? { day: 'numeric', month: 'short' } : { hour: '2-digit', minute: '2-digit' };
    return fmtT(t - OFF, o);
  }
  const dur = s => s < 3600 ? Math.round(s / 60) + 'm' : s < 86400 ? (s / 3600).toFixed(1) + 'h' : (s / 86400).toFixed(1) + 'd';
  const rnd = (v, p) => { const k = Math.pow(10, p); return Math.round(v * k) / k; };

  /* ---------------- state ---------------- */
  const S = { sess: null, sym: null, src: null, base: [], cur: -1, disp: [], dtf: '1h', eng: null, playing: false, timer: 0, busy: false, more: null, ended: false,
    side: 'long', otype: 'market', smode: 'qty', pick: null, tool: '', trend1: null, ind: LS.get('twlab.ind', null), theme: (function(){ try { const v = localStorage.getItem('twlab.theme72'); return v === 'light' || v === 'dark' ? v : 'dark'; } catch (e) { return 'dark'; } })(),
    speed: LS.get('twlab.speed', 500), tab: 'pos', meta: {}, lines: [], drawLines: [], trendSeries: [], indSeries: {}, dirty: 0 };
  if (!S.ind) S.ind = { ema1: { on: false, n: 20 }, ema2: { on: true, n: 100 }, ema3: { on: false, n: 200 }, sma: { on: false, n: 20 }, bb: { on: false, n: 20, k: 2 }, vwap: { on: false }, rsi: { on: false, n: 14 }, vol: { on: true } };
  const studies=window.TWStudies;
  for(const [k,[,n]] of Object.entries(studies.spec)) if(!S.ind[k]) S.ind[k]={on:false,n};
  const SETUPS = ['Breakout', 'Pullback', 'Reversal', 'Trend continuation', 'Range', 'Liquidity sweep', 'Fair value gap', 'Order block', 'Supply / demand', 'News', 'Other'];
  const TFS = ['1m', '3m', '5m', '15m', '30m', '45m', '1h', '2h', '3h', '4h', '6h', '8h', '12h', '1D', '3D', '1W'];
  const BASE_TFS = ['1m', '3m', '5m', '15m', '30m', '1h', '2h', '4h', '6h', '8h', '12h', '1D', '3D', '1W'];   // crypto replay timeframes (Binance)
  const API_TFS = ['1m', '5m', '15m', '30m', '1h', '4h', '1D'];                                               // what the data server serves
  const baseTfs = s => s && s.src === 'api' ? API_TFS : BASE_TFS;
  const FAV_DEF = ['1m', '5m', '15m', '1h', '4h', '1D'];
  let favTf = LS.get('twlab.favtf', FAV_DEF); if (!Array.isArray(favTf)) favTf = FAV_DEF.slice();
  /* Chart settings (gear button), saved in this browser. */
  const CS_DEF = { type: 'candles', up: '#27abb8', dn: '#ef5260', body: true, border: false, wick: true, grid: false, xhair: 0, scale: 0, lastLbl: true, ohlc: true, indVals: true, posLines: true, marks: true, wm: false };
  const CS = Object.assign({}, CS_DEF, LS.get('twlab.cs', {}));
  const CTYPES = [['candles', 'Candles'], ['hollow', 'Hollow candles'], ['ha', 'Heikin Ashi'], ['bars', 'Bars'], ['line', 'Line'], ['area', 'Area']];
  const SPEEDS = [[1500, '0.7×'], [1000, '1×'], [500, '2×'], [250, '4×'], [100, '10×'], [40, '25×']];

  /* ---------------- chart ---------------- */
  let chart, cs, vol, mk;
  const css = n => getComputedStyle(document.body).getPropertyValue(n).trim();
  function chartTheme() {
    return { layout: { background: { color: css('--bg') }, textColor: css('--mu'), fontFamily: getComputedStyle(document.body).fontFamily, attributionLogo: true },
      grid: { vertLines: { color: css('--ln') }, horzLines: { color: css('--ln') } }, rightPriceScale: { borderColor: css('--ln2') }, timeScale: { borderColor: css('--ln2') } };
  }
  function initChart() {
    chart = LC.createChart($('#chart'), Object.assign({ autoSize: true, crosshair: { mode: 0 }, timeScale: { timeVisible: true, secondsVisible: false, rightOffset: 12, borderColor: css('--ln2') },
      localization: { priceFormatter: p => fp(p), timeFormatter: t => isBlind() ? '' : fmtT(t - OFF, { weekday: 'short', year: '2-digit', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) } }, chartTheme()));
    chart.timeScale().applyOptions({ tickMarkFormatter: tickFmt, visible:true, timeVisible:true,secondsVisible:false,rightOffset:12 });
    DR = window.TWDraw.create({ chart: () => chart, el: $('#chart'), nav: $('#dtNav'), lang: () => lang, bars: () => S.disp, sec: () => tfSec(S.dtf || '1h'), draws: () => S.sess && S.sess.draws,
      save: () => saveSoon(), round: v => rnd(v, PREC), fmt: v => fp(v), font: () => FONT, ready: () => !!S.eng,
      tfmt: t => isBlind() ? '–' : fmtT(t, { year: '2-digit', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      hint: t => hint(t), onTool: t => { if (t && S.pick) setPick(null); }, undoState: (u, r) => { const a = $('#bUndo'), b = $('#bRedo'); if (a) a.disabled = !u; if (b) b.disabled = !r; },
      toTicket: x => toTicket(x) });
    makeMain();
    buildIndicators();
    chart.subscribeClick(onChartClick);
    chart.subscribeCrosshairMove(p => { const i = p && p.logical != null ? Math.round(p.logical) : -1; legend(p && p.time != null && S.disp[i] ? S.disp[i] : null); });
    applyCS();
  }
  let DR = null, haCache = [];
  const FONT = '-apple-system, BlinkMacSystemFont, "Trebuchet MS", Roboto, Ubuntu, "Segoe UI", sans-serif';
  /* Main price series. Re-created when the chart type changes; drawings, markers and price lines follow it. */
  function makeMain() {
    if (cs) { for (const l of S.lines) { try { cs.removePriceLine(l); } catch (e) { /* gone */ } } S.lines = []; chart.removeSeries(cs); }
    const t = CS.type, up = CS.up, dn = CS.dn, base = { lastValueVisible: CS.lastLbl, priceLineVisible: CS.lastLbl };
    if (t === 'bars') cs = chart.addSeries(LC.BarSeries, Object.assign({ upColor: up, downColor: dn, thinBars: false }, base));
    else if (t === 'line') cs = chart.addSeries(LC.LineSeries, Object.assign({ color: up, lineWidth: 2, crosshairMarkerVisible: true }, base));
    else if (t === 'area') cs = chart.addSeries(LC.AreaSeries, Object.assign({ lineColor: up, topColor: hexA(up, 0.35), bottomColor: hexA(up, 0.02), lineWidth: 2 }, base));
    else cs = chart.addSeries(LC.CandlestickSeries, Object.assign({ upColor: t === 'hollow' ? 'rgba(0,0,0,0)' : CS.body ? up : 'rgba(0,0,0,0)', downColor: CS.body ? dn : 'rgba(0,0,0,0)',
      borderVisible: t === 'hollow' || CS.border || !CS.body, borderUpColor: up, borderDownColor: dn, wickVisible: CS.wick, wickUpColor: up, wickDownColor: dn }, base));
    mk = LC.createSeriesMarkers(cs, []);
    if (DR) DR.attach(cs);
    if (S.sym) setPrec();
  }
  const hexA = (c, a) => { const n = parseInt(String(c).slice(1), 16); return /^#[0-9a-f]{6}$/i.test(c) ? `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})` : c; };
  const lineType = () => CS.type === 'line' || CS.type === 'area';
  function haAt(i) { const b = S.disp[i], p = i > 0 ? haCache[i - 1] : null, c = (b.o + b.h + b.l + b.c) / 4, o = p ? (p.open + p.close) / 2 : (b.o + b.c) / 2;
    return { time: ct(b.t), open: o, high: Math.max(b.h, o, c), low: Math.min(b.l, o, c), close: c }; }
  function mainPt(i) { const b = S.disp[i]; if (lineType()) return { time: ct(b.t), value: b.c }; if (CS.type === 'ha') { haCache[i] = haAt(i); return haCache[i]; } return cbar(b); }
  function mainData() { haCache = []; return S.disp.map((b, i) => mainPt(i)); }
  function applyCS() {
    chart.applyOptions({ grid: { vertLines: { visible: CS.grid }, horzLines: { visible: CS.grid } }, crosshair: { mode: CS.xhair } });
    chart.priceScale('right').applyOptions({ mode: CS.scale });
    $('#legend').classList.toggle('noohlc', !CS.ohlc); $('#legend').classList.toggle('noind', !CS.indVals);
    const w = $('#wm'); if (w) w.hidden = !CS.wm;
  }
  function setPrec() {
    PREC = S.sym ? S.sym.prec : 2;
    cs.applyOptions({ priceFormat: { type: 'price', precision: PREC, minMove: Math.pow(10, -PREC) } });
  }
  const ct = t => t + OFF;                                    // chart time
  const cbar = b => ({ time: ct(b.t), open: b.o, high: b.h, low: b.l, close: b.c });

  /* ---------------- indicators ---------------- */
  function ema(c, n) { const o = new Array(c.length).fill(null); if (c.length < n) return o; let s = 0; for (let i = 0; i < n; i++) s += c[i]; let v = s / n; o[n - 1] = v; const k = 2 / (n + 1); for (let i = n; i < c.length; i++) { v = c[i] * k + v * (1 - k); o[i] = v; } return o; }
  function sma(c, n) { const o = new Array(c.length).fill(null); let s = 0; for (let i = 0; i < c.length; i++) { s += c[i]; if (i >= n) s -= c[i - n]; if (i >= n - 1) o[i] = s / n; } return o; }
  function bb(c, n, k) { const m = sma(c, n), up = m.slice(), lo = m.slice(); for (let i = n - 1; i < c.length; i++) { let v = 0; for (let j = i - n + 1; j <= i; j++) v += (c[j] - m[i]) ** 2; const s = Math.sqrt(v / n); up[i] = m[i] + k * s; lo[i] = m[i] - k * s; } return [m, up, lo]; }
  function rsi(c, n) { const o = new Array(c.length).fill(null); if (c.length <= n) return o; let g = 0, l = 0; for (let i = 1; i <= n; i++) { const d = c[i] - c[i - 1]; if (d > 0) g += d; else l -= d; } g /= n; l /= n; o[n] = l === 0 ? (g===0?50:100) : 100 - 100 / (1 + g / l);
    for (let i = n + 1; i < c.length; i++) { const d = c[i] - c[i - 1]; g = (g * (n - 1) + Math.max(d, 0)) / n; l = (l * (n - 1) + Math.max(-d, 0)) / n; o[i] = l === 0 ? (g===0?50:100) : 100 - 100 / (1 + g / l); } return o; }
  function vwap(b) { const o = []; let day = -1, pv = 0, vv = 0; for (const x of b) { const d = Math.floor(x.t / 86400); if (d !== day) { day = d; pv = 0; vv = 0; } pv += (x.h + x.l + x.c) / 3 * (x.v || 0); vv += x.v || 0; o.push(vv > 0 ? pv / vv : null); } return o; }
  const IND_DEF = { ema1: ['EMA', '#f0b90b'], ema2: ['EMA', '#3156ba'], ema3: ['EMA', '#c084fc'], sma: ['SMA', '#e5e7eb'], vwap: ['VWAP', '#e879a6'] };
  function buildIndicators() {
    for (const s of Object.values(S.indSeries)) chart.removeSeries(s);
    S.indSeries = {};
    const line = (c, w, ls, pane) => chart.addSeries(LC.LineSeries, { color: c, lineWidth: w || 1, lineStyle: ls || 0, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }, pane || 0);
    for (const k of ['ema1', 'ema2', 'ema3', 'sma', 'vwap']) if (S.ind[k].on) S.indSeries[k] = line(IND_DEF[k][1], 1.5);
    if (S.ind.bb.on) { S.indSeries.bbm = line('#a3a3a3', 1, 2); S.indSeries.bbu = line('#737373', 1); S.indSeries.bbl = line('#737373', 1); }
    if (S.ind.vol.on) { S.indSeries.vol = chart.addSeries(LC.HistogramSeries, { priceScaleId: 'vol', priceFormat: { type: 'volume' }, lastValueVisible: false, priceLineVisible: false }); chart.priceScale('vol').applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } }); }
    if (S.ind.rsi.on) {
      S.indSeries.rsi = line('#c084fc', 1.5, 0, 1);
      S.indSeries.rsi.createPriceLine({ price: 70, color: '#737373', lineStyle: 2, lineWidth: 1, axisLabelVisible: false });
      S.indSeries.rsi.createPriceLine({ price: 30, color: '#737373', lineStyle: 2, lineWidth: 1, axisLabelVisible: false });
      try { chart.panes()[1].setHeight(110); } catch (e) { /* older layout */ }
    }
    let pane=S.ind.rsi.on?1:0;
    for(const [k,[label,n,colors,separate]] of Object.entries(studies.spec)){
      if(!S.ind[k].on) continue;
      const layer=separate?++pane:0;
      colors.forEach((color,j)=>{
        const series=line(color,1,0,layer);
        S.indSeries[k+j]=series;
        if(separate){
          series.applyOptions({priceFormat:{type:'custom',minMove:0.000001,formatter:v=>v.toLocaleString('en-US',{maximumFractionDigits:6})}});
          if(j===0){
            const levels=k==='stoch'?[20,80]:k==='wr'?[-80,-20]:['macd','roc','cci'].includes(k)?[0]:[];
            for(const price of levels)series.createPriceLine({price,color:'#8794ae',lineStyle:2,lineWidth:1,axisLabelVisible:false});
            try{chart.panes()[layer].setHeight(95)}catch{}
          }
        }
      })
    }
    indData(true);
  }
  let indCache = {};
  function indData(full) {
    const b = S.disp, c = b.map(x => x.c), out = {};
    const put = (k, arr) => { out[k] = arr; const s = S.indSeries[k]; if (!s) return; const n = b.length;
      if (full) s.setData(b.map((x, i) => arr[i] == null ? { time: ct(x.t) } : { time: ct(x.t), value: arr[i] }));
      else if (n) s.update(arr[n-1]==null?{time:ct(b[n-1].t)}:{ time: ct(b[n - 1].t), value: arr[n - 1] }); };
    for (const k of ['ema1', 'ema2', 'ema3']) if (S.ind[k].on) put(k, ema(c, S.ind[k].n));
    if (S.ind.sma.on) put('sma', sma(c, S.ind.sma.n));
    if (S.ind.vwap.on) put('vwap', vwap(b));
    if (S.ind.bb.on) { const [m, u, l] = bb(c, S.ind.bb.n, S.ind.bb.k); put('bbm', m); put('bbu', u); put('bbl', l); }
    if (S.ind.rsi.on) put('rsi', rsi(c, S.ind.rsi.n));
    if (S.indSeries.vol) { const vs = S.indSeries.vol, col = x => x.c >= x.o ? 'rgba(8,153,129,.45)' : 'rgba(242,54,69,.45)';
      if (full) vs.setData(b.map(x => ({ time: ct(x.t), value: x.v || 0, color: col(x) }))); else if (b.length) { const x = b[b.length - 1]; vs.update({ time: ct(x.t), value: x.v || 0, color: col(x) }); } }
    for(const k of Object.keys(studies.spec)) if(S.ind[k].on)
      studies.calc(k,b,S.ind[k].n).forEach((values,j)=>put(k+j,values));
    indCache = out;
  }

  /* ---------------- display bars ---------------- */
  const tfSec = tf => D.TF[tf];
  function rebuildDisp() {
    const sec = tfSec(S.dtf);
    S.disp = S.dtf === S.sess.tf ? S.base.slice(0, S.cur + 1).map(b => Object.assign({}, b)) : D.resample(S.base.slice(0, S.cur + 1), sec);
    cs.setData(mainData());
    indData(true); drawMarkers(); drawTrends(); legend(null);
    const w = $('#wm'); if (w && S.sym) w.innerHTML = `<b>${esc(S.sym.s)}, ${esc(S.dtf)}</b><span>${esc(S.sym.n || '')}</span>`;
  }
  function pushDisp(b) {
    const sec = tfSec(S.dtf), k = D.bucket(b.t, sec), last = S.disp[S.disp.length - 1];
    if (last && last.t === k) { last.h = Math.max(last.h, b.h); last.l = Math.min(last.l, b.l); last.c = b.c; last.v = (last.v || 0) + (b.v || 0); }
    else S.disp.push({ t: k, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v || 0 });
    cs.update(mainPt(S.disp.length - 1));
  }
  function legend(p) {
    const el = $('#legend'); if (!S.sym) { el.innerHTML = ''; return; }
    let b = null;
    if (p && fin(p.o)) b = p;
    else if (S.disp.length) b = S.disp[S.disp.length - 1];
    if (!b) return;
    const ch = (b.c - b.o) / b.o, c = b.c >= b.o ? 'up' : 'dn';
    const idx=p?S.disp.indexOf(b):S.disp.length-1;
    const main={...IND_DEF,rsi:['RSI','#bc85e2'],bb:['BB','#8899ad']};
    const inds=Object.entries(S.ind).filter(([k,v])=>v.on&&(main[k]||studies.spec[k])).map(([k,v])=>{
      const def=studies.spec[k],label=def?def[0]:main[k][0],color=def?def[2][0]:main[k][1];
      const keys=def?def[2].map((_,j)=>k+j):k==='bb'?['bbu','bbm','bbl']:[k];
      const values=keys.map(key=>{const x=indCache[key]?.[idx];return fin(x)?x.toLocaleString('en-US',{maximumFractionDigits:Math.max(2,PREC)}):'–'});
      return '<span style="color:'+color+'">'+label+(v.n?' '+v.n:'')+' '+values.join(' / ')+'</span>'
    }).join('');
    el.innerHTML = `<div class="l1"><b>${esc(S.sym.s)} · ${esc(S.dtf)}</b><span>O <b class="num ${c}">${fp(b.o)}</b></span><span>H <b class="num ${c}">${fp(b.h)}</b></span><span>L <b class="num ${c}">${fp(b.l)}</b></span><span>C <b class="num ${c}">${fp(b.c)}</b></span><span class="num ${c}">${ch >= 0 ? '+' : ''}${pc(ch, 2)}</span></div><div class="ind">${inds}</div>`;
  }

  /* ---------------- lines and markers ---------------- */
  function priceLine(price, color, style, title, w) { return cs.createPriceLine({ price, color, lineWidth: w || 1, lineStyle: style, axisLabelVisible: true, title: title || '' }); }
  function usdAt(side, entry, px, qty) { return (px - entry) * (side === 'long' ? 1 : -1) * qty * S.eng.vpu(px); }
  function drawLines() {
    for (const l of S.lines) cs.removePriceLine(l);
    S.lines = []; window.levelsChanged?.();
    if (!S.eng || !CS.posLines) return;
    for (const p of S.eng.pos) {
      const L = p.side === 'long';
      S.lines.push(priceLine(p.entry,L?'#356bff':'#ee5060',0,'',1));
      if (p.sl != null) S.lines.push(priceLine(p.sl, '#f23645', 2, ''));
      if (p.tp != null) S.lines.push(priceLine(p.tp, '#089981', 2, ''));
    }
    for (const o of S.eng.orders) {
      S.lines.push(priceLine(o.price, '#f0a020', 2, `${o.side === 'long' ? T('Buy') : T('Sell')} ${o.type} ${fq(o.qty)}`));
      if (o.sl != null) S.lines.push(priceLine(o.sl, 'rgba(242,54,69,.55)', 1, 'SL'));
      if (o.tp != null) S.lines.push(priceLine(o.tp, 'rgba(8,153,129,.6)', 1, 'TP'));
    }
    const pv = preview();
    if (pv && fin(pv.entry)) {
      if (S.otype !== 'market') S.lines.push(priceLine(pv.entry, 'rgba(122,162,255,.9)', 1, T('Entry')));
      if (fin(pv.sl)&&pv.sl>0) S.lines.push(priceLine(pv.sl, 'rgba(242,54,69,.8)', 1, pv.ok?'− ' + fm(Math.abs(pv.riskUsd)):'SL'));
      if (fin(pv.tp)&&pv.tp>0) S.lines.push(priceLine(pv.tp, 'rgba(61,220,151,.85)', 1, pv.ok?'+ ' + fm(Math.abs(pv.rewUsd)):'TP'));
    }
  }
  function drawMarkers() {
    if (!S.eng || !CS.marks) { mk.setMarkers([]); return; }
    const sec = tfSec(S.dtf), last = S.disp.length ? S.disp[S.disp.length - 1].t : 0, M = [];
    const at = t => { const k = D.bucket(t, sec); return k <= last ? ct(k) : null; };
    for (const t of S.eng.trades.slice(-250)) {
      const ti = at(t.tIn), to = at(t.tOut), L = t.side === 'long';
      if (ti != null) M.push({ time: ti, position: L ? 'belowBar' : 'aboveBar', color: L ? '#089981' : '#f23645', shape: L ? 'arrowUp' : 'arrowDown', text: '' });
      if (to != null) M.push({ time: to, position: L ? 'aboveBar' : 'belowBar', color: t.pnl >= 0 ? '#3ddc97' : '#ff8a95', shape: 'circle', text: (t.pnl >= 0 ? '+' : '\u2212') + (Math.abs(t.pnl) < 10 ? Math.abs(t.pnl).toFixed(2) : Math.round(Math.abs(t.pnl))) });
    }
    for (const p of S.eng.pos) { const ti = at(p.tIn), L = p.side === 'long'; if (ti != null) M.push({ time: ti, position: L ? 'belowBar' : 'aboveBar', color: L ? '#089981' : '#f23645', shape: L ? 'arrowUp' : 'arrowDown', text: '' }); }
    M.sort((a, b) => a.time - b.time);
    mk.setMarkers(M);
  }
  function drawTrends() { if (DR) DR.refresh(); }

  /* ---------------- order ticket ---------------- */
  const val = id => { const v = $('#' + id).value.trim().replace(',', '.'); return v === '' ? null : +v; };
  function refPrice() { if (!S.eng || !S.eng.last) return null; return S.otype === 'market' ? S.eng.last.c + (S.side === 'long' ? 1 : -1) * S.eng.cfg.slip : val('oPrice'); }
  function preview() {
    if (!S.eng || !S.eng.last) return null;
    const entry = refPrice(); if (!fin(entry) || entry <= 0) return { err: lang==='vi'?'Nhập giá lệnh dương.':'Enter a positive order price.' };
    const sl = val('oSL'), tp = val('oTP');
    const below=(S.otype==='limit')===(S.side==='long')
    if(S.otype!=='market'&&(below?entry>=S.eng.last.c:entry<=S.eng.last.c))return {err:lang==='vi'?'Giá phải '+(below?'thấp':'cao')+' hơn giá hiện tại.':'Price must be '+(below?'below':'above')+' the current price.',entry,sl,tp};
    if([sl,tp].some(x=>x!=null&&(!fin(x)||x<=0)))return {err:lang==='vi'?'Giá thoát không hợp lệ.':'Enter a valid exit price.',entry,sl,tp}
    const chk = E.checkLevels(S.side, entry, sl, tp); if (chk) return { err: T(chk), entry, sl, tp };
    const size = val('oSize'); let qty = 0;
    if(!fin(size)||size<=0)return {err:lang==='vi'?'Nhập khối lượng dương.':'Enter a positive size.',entry,sl,tp};
    if (S.smode === 'qty') qty = S.eng.floorQty(size);
    else if(['cash','bal'].includes(S.smode))qty=S.eng.floorQty((S.smode==='cash'?size:S.eng.balance*size/100)/(entry*S.eng.vpu(entry)));
    else {
      if (sl == null) return { err: lang === 'vi' ? 'Đặt cắt lỗ để tính khối lượng theo rủi ro, hoặc chọn Số lượng.' : 'Set a stop loss to size by risk, or switch to Units.', entry, sl, tp };
      const riskUsd = S.smode === 'risk' ? S.eng.balance * (size || 0) / 100 : (size || 0);
      qty = S.eng.sizeForRisk(entry, sl, riskUsd);
    }
    if (!fin(qty)||!(qty > 0)) return { err: (lang === 'vi' ? 'Khối lượng nhỏ hơn mức tối thiểu ' : 'Size is below the minimum of ') + fq(S.eng.cfg.lotStep) + ' ' + S.sym.unit, entry, sl, tp };
    const riskUsd = sl != null ? usdAt(S.side, entry, sl, qty) : null, rewUsd = tp != null ? usdAt(S.side, entry, tp, qty) : null;
    const comm = S.eng.commFor(entry, qty) * 2;
    return { ok: true, entry, sl, tp, qty, riskUsd, rewUsd, comm, rr: riskUsd && rewUsd ? Math.abs(rewUsd / riskUsd) : null };
  }
  function update70(){
    const vi=lang==='vi', pip=S.sym&&['Forex','Metals'].includes(S.sym.c)?'Pips':vi?'Tick':'Ticks'
    const words=vi?['Đơn vị','Giá trị $','% số dư','Rủi ro %','Rủi ro $']:['Units','Value $','% balance','Risk %','Risk $']
    Array.from($('#oSizeMode').options).forEach((o,i)=>{if(o.textContent!==words[i])o.textContent=words[i]})
    for(const k of ['sl','tp']){
      const mode=$('#'+k+'Mode'),box=$('#bk'+k.toUpperCase())
      mode.options[0].textContent=pip;mode.options[1].textContent=vi?'% giá':'% price'
      mode.options[2].disabled=k==='sl'&&['risk','usd'].includes(S.smode)
      if(mode.options[2].disabled&&mode.value==='usd')mode.value='tk'
      for(const x of box.querySelectorAll('.xi'))x.parentElement.hidden=x.dataset.k!==mode.value
      mode.hidden=box.classList.contains('off')
    }
    $('#exits70').textContent=vi?'Thoát lệnh':'Exits'
    $('#metaTitle').textContent=vi?'Thiết lập & ghi chú':'Setup & note'
    $('#infoTitle').textContent=vi?'Thông tin lệnh':'Order info'
    $('#clear70').textContent=vi?'Xóa TP/SL':'Clear TP/SL'
    $('#oPrice').placeholder=vi?'Nhập giá':'Enter price'
    $('#offset70').placeholder=vi?'Khoảng cách':'Offset'
    $('#offUnit').textContent=pip
    if(document.activeElement!==$('#offset70'))$('#offset70').value=S.eng&&fin(val('oPrice'))?rnd(Math.abs(val('oPrice')-S.eng.last.c)/S.sym.pip,2):''
  }
  function renderTicket() {
    const L = S.side === 'long';
    for (const [id, v] of [['oSide', S.side], ['oType', S.otype]]) for (const b of $$('#' + id + ' button')) b.setAttribute('aria-pressed', b.dataset.v === v);
    $('#fPrice').hidden = S.otype === 'market';
    $('#oSizeMode').value=S.smode; $('#sizeU').textContent='';
    $('#unitLbl').textContent=S.sym?(lang==='vi'?'Tối thiểu ':'Min ')+fq(S.eng?S.eng.cfg.lotStep:S.sym.lotStep)+' '+S.sym.unit:'';
    const pv = preview(), go = $('#oGo');
    go.className = 'go' + (L ? '' : ' short');
    const unit = S.sym ? S.sym.unit+(S.sym.unit==='unit'&&pv?.qty>1?'s':'') : '';
    const tl = { market: ' MKT', limit: ' LMT', stop: ' STP' }[S.otype];
    go.textContent = (L ? T('Buy') : T('Sell')) + (pv && pv.ok ? ' ' + fq(pv.qty) + ' ' + unit : '') + (S.sym ? ' ' + S.sym.s : '') + tl;
    go.disabled = !pv || !pv.ok || S.ended;
    $('#oErr').textContent = pv && !pv.ok && !(S.otype!=='market'&&!$('#oPrice').value.trim()) ? pv.err : '';
    const pip = S.sym ? S.sym.pip : 1, pipLbl = S.sym && (S.sym.c === 'Forex' || S.sym.c === 'Metals') ? 'pips' : 'pts';
    const dist = (a, b) => fin(a) && fin(b) ? nf(1).format(Math.abs(a - b) / pip) + ' ' + pipLbl : '';
    $('#slInfo').textContent = pv && pv.sl != null ? dist(pv.entry, pv.sl) : '';
    $('#tpInfo').textContent = pv && pv.tp != null ? dist(pv.entry, pv.tp) : '';
    $('#pxRef').textContent = S.eng && S.eng.last ? T('Price') + ' ' + fp(S.eng.last.c) : '';
    $('#oSum').innerHTML = pv && pv.ok ? `<span>${T('Entry (est.)')}</span><b>${fp(pv.entry)}</b><span>${T('Size')}</span><b>${fq(pv.qty)} ${esc(unit)}</b>
      <span>${T('Risk')}</span><b class="dn">${pv.riskUsd != null ? fm(-Math.abs(pv.riskUsd)) + ' · ' + pc(Math.abs(pv.riskUsd) / S.eng.balance, 2) : '–'}</b>
      <span>${T('Reward')}</span><b class="up">${pv.rewUsd != null ? fm(Math.abs(pv.rewUsd), 1) : '–'}</b><span>R:R</span><b>${pv.rr ? '1 : ' + nf(2).format(pv.rr) : '–'}</b>
      <span>${T('Commission (est.)')}</span><b>${fm(pv.comm)}</b>` : `<span>${T('Size')}</span><b>–</b><span>${T('Risk')}</span><b>–</b>`;
    if(pv?.ok)$('#oSum').insertAdjacentHTML('afterbegin','<span>'+(lang==='vi'?'Giá trị lệnh':'Order value')+'</span><b>'+fm(pv.qty*pv.entry*S.eng.vpu(pv.entry))+'</b>')
    renderQuote(pv);
    update70();
    drawLines();
  }
  /* ---------------- quotes, one-click trading, TP/SL helpers ---------------- */
  function renderQuote(pv) {
    const e = S.eng, ok = !!(e && e.last), c = ok ? e.last.c : null, sl = ok ? e.cfg.slip || 0 : 0, pip = S.sym ? S.sym.pip : 1;
    const bid = ok ? c - sl : null, ask = ok ? c + sl : null, spr = ok ? nf(1).format(2 * sl / pip) : '';
    $('#qBid').textContent = fp(bid); $('#qAsk').textContent = fp(ask); $('#pBid').textContent = fp(bid); $('#pAsk').textContent = fp(ask);
    $('#pSpr').textContent = spr; $('#qSpr').textContent = S.sym ? ({contract:'cts'}[S.sym.unit]||S.sym.unit) : ''; $('#qSpr').title = S.sym ? S.sym.unit : '';
    $('#qSell').disabled = $('#qBuy').disabled = !ok || !!S.ended;
    $('#qSell').title = T('Sell at market now (practice)'); $('#qBuy').title = T('Buy at market now (practice)');
    if (S.sym) { $('#pSym').textContent = S.sym.s; $('#pName').textContent = S.sym.n; }
    if (ok && !$('#qQty').value) $('#qQty').value = qDefault();
    const act = document.activeElement, put = (id, v) => { if (!(act && act.id === id)) $('#' + id).value = v; };
    const en = refPrice();
    for (const [f, k] of [['oTP', 'tp'], ['oSL', 'sl']]) {
      const px = val(f), on = px != null; $('#c' + k.toUpperCase()).checked = on || (act && act.dataset && act.dataset.f === f);
      $('#bk' + k.toUpperCase()).classList.toggle('off', !$('#c' + k.toUpperCase()).checked);
      if (!on || !fin(en)) { put(k + 'Tk', ''); put(k + 'Usd', ''); put(k + 'Pct', ''); continue; }
      put(k + 'Tk', rnd(Math.abs(px - en) / pip, 1)); put(k + 'Pct', rnd(Math.abs(px - en) / en * 100, 2));
      put(k + 'Usd', pv && pv.ok ? rnd(Math.abs(usdAt(S.side, en, px, pv.qty)), 2) : '');
    }
    $('#slUsd').readOnly = ['risk','usd'].includes(S.smode); $('#slUsd').title = $('#slUsd').readOnly ? T('Set the size to Units to type a dollar stop.') : '';
    for (const x of $$('.tkl')) x.textContent = S.sym && (S.sym.c === 'Forex' || S.sym.c === 'Metals') ? 'Pips' : 'Ticks';
  }
  function qDefault() {
    const k = 'twlab.qqty.' + (S.sym ? S.sym.s : ''), v = LS.get(k, null); if (fin(v) && v > 0) return String(v);
    return String(S.eng.cfg.lotStep);
  }
  function quickTrade(side) {
    if(window.expired77?.())return;
    if (!S.eng || !S.eng.last || S.ended) return;
    const qty = S.eng.floorQty(val('qQty') || 0);
    if (!(qty > 0)) { toast(T('Enter a quantity first')); $('#qQty').focus(); return; }
    LS.set('twlab.qqty.' + S.sym.s, qty);
    const r = S.eng.place({ side, type: 'market', qty });
    if (r.err) { toast(T(r.err)); return; }
    S.meta[r.pos.id] = { s: '', n: '' };
    toast(`${T('Practice')}: ${T(side === 'long' ? 'Buy' : 'Sell')} ${fq(r.pos.qty)} ${S.sym.unit} @ ${fp(r.pos.entry)}`);
    afterChange(true);
  }
  function avgRange() { const b = S.disp.slice(-14); if (!b.length) return null; return b.reduce((a, x) => a + (x.h - x.l), 0) / b.length; }
  function toggleLevel(f, on) {
    if (!on) { if(S.pick===f)setPick(null);$('#' + f).value = ''; renderTicket(); return; }
    const e = refPrice(), r = avgRange(); if (!fin(e) || !fin(r) || !(r > 0)) return;
    const up = (f === 'oTP') === (S.side === 'long');
    $('#' + f).value = rnd(e + (up ? 1 : -1) * r * (f === 'oTP' ? 2 : 1), PREC); renderTicket();
  }
  function fromAux(inp) {
    const k = inp.dataset.k, f = inp.dataset.f, v = +String(inp.value).replace(',', '.'), e = refPrice();
    if (!fin(e) || !S.eng) return;
    if(inp.value.trim()===''||!fin(v)||v<0){$('#'+f).value='';renderTicket();return}
    const up = (f === 'oTP') === (S.side === 'long'); let d;
    if (k === 'tk') d = v * S.sym.pip; else if (k === 'pct') d = e * v / 100;
    else { const pv = preview(), q = pv && pv.ok ? pv.qty : S.smode === 'qty' ? S.eng.floorQty(val('oSize') || 0) : 0; if (!(q > 0)) return; d = v / (q * S.eng.vpu(e)); }
    $('#' + f).value = rnd(e + (up ? 1 : -1) * d, PREC); renderTicket();
  }
  function placeOrder() {
    if(window.expired77?.())return;
    const pv = preview(); if (!pv || !pv.ok) return;
    const r = S.eng.place({ side: S.side, type: S.otype, qty: pv.qty, price: pv.entry, sl: pv.sl, tp: pv.tp });
    if (r.err) { $('#oErr').textContent = T(r.err); return; }
    const id = r.pos ? r.pos.id : r.order.id;
    S.meta[id] = { s: $('#oSetup').value, n: $('#oNote').value.trim().slice(0, 200) };
    $('#oNote').value = '';
    toast(r.pos ? `${T(S.side === 'long' ? 'Buy' : 'Sell')} ${fq(r.pos.qty)} @ ${fp(r.pos.entry)}` : `${T(S.side === 'long' ? 'Buy' : 'Sell')} ${S.otype} @ ${fp(r.order.price)}`);
    S.tab=r.pos?'pos':'ord';setPick(null);$('#oSL').value=$('#oTP').value='';if (S.otype !== 'market') $('#oPrice').value = '';
    afterChange(true);
  }
  function setRR(k) {
    const e = refPrice(), sl = val('oSL');
    if (!k) { $('#oTP').value = ''; renderTicket(); return; }
    if (!fin(e) || sl == null) { toast(lang === 'vi' ? 'Đặt giá vào và cắt lỗ trước' : 'Set the entry and stop loss first'); return; }
    $('#oTP').value = rnd(e + (e - sl) * k, PREC); renderTicket();
  }

  /* ---------------- tables ---------------- */
  function renderTables() {
    if (!S.eng) { $('#tbl').innerHTML = ''; return; }
    const e = S.eng, c = e.last ? e.last.c : null;
    $('#nPos').textContent = e.pos.length || ''; $('#nOrd').textContent = e.orders.length || ''; $('#nHis').textContent = e.trades.length || '';
    for (const b of $$('.tabs [role=tab]')) b.setAttribute('aria-selected', b.dataset.tab === S.tab);
    const side = s => `<span class="tag ${s}">${T(s === 'long' ? 'Buy' : 'Sell')}</span>`;
    let h = '';
    if (S.tab === 'pos') {
      h = e.pos.length ? `<table class="t"><thead><tr><th>${T('Side')}</th><th class="r">${T('Qty')}</th><th class="r">${T('Entry')}</th><th>SL</th><th>TP</th><th class="r">${T('P&L')}</th><th class="r">R</th><th>${T('Opened')}</th><th></th></tr></thead><tbody>${e.pos.map(p => {
        const u = e.unreal(p, c), r = p.risk0 > 0 ? u / p.risk0 : null;
        return `<tr><td>${side(p.side)}</td><td class="r num">${fq(p.qty)}</td><td class="r num">${fp(p.entry)}</td><td><input data-sl="${p.id}" value="${p.sl == null ? '' : p.sl}" placeholder="–" aria-label="SL"></td><td><input data-tp="${p.id}" value="${p.tp == null ? '' : p.tp}" placeholder="–" aria-label="TP"></td><td class="r num ${cls(u)}">${fm(u, 1)}</td><td class="r num ${cls(r)}">${fr(r)}</td><td class="num">${dts(p.tIn)}</td><td class="r"><button class="sb" data-be="${p.id}" title="Move stop loss to entry">BE</button><button class="sb" data-half="${p.id}" title="Close half">½</button><button class="sb x" data-close="${p.id}">${T('Close')}</button></td></tr>`;
      }).join('')}</tbody></table>` : `<div class="empty">${T('No open positions.')}</div>`;
    } else if (S.tab === 'ord') {
      h = e.orders.length ? `<table class="t"><thead><tr><th>${T('Side')}</th><th>${T('Type')}</th><th class="r">${T('Qty')}</th><th class="r">${T('Price')}</th><th class="r">SL</th><th class="r">TP</th><th>${T('Opened')}</th><th></th></tr></thead><tbody>${e.orders.map(o => `<tr><td>${side(o.side)}</td><td>${o.type}</td><td class="r num">${fq(o.qty)}</td><td class="r num">${fp(o.price)}</td><td class="r num">${fp(o.sl)}</td><td class="r num">${fp(o.tp)}</td><td class="num">${dts(o.t)}</td><td class="r"><button class="sb x" data-cancel="${o.id}">${T('Cancel')}</button></td></tr>`).join('')}</tbody></table>` : `<div class="empty">${T('No pending orders.')}</div>`;
    } else {
      const tr = e.trades.slice().reverse();
      h = tr.length ? `<table class="t"><thead><tr><th>#</th><th>${T('Side')}</th><th class="r">${T('Qty')}</th><th class="r">${T('Entry')}</th><th class="r">${T('Exit')}</th><th>${T('Reason')}</th><th class="r">${T('P&L')}</th><th class="r">R</th><th>${T('Opened')}</th><th>${T('Closed')}</th><th>${T('Setup')}</th></tr></thead><tbody>${tr.map((t, i) => `<tr><td class="mu">${tr.length - i}</td><td>${side(t.side)}</td><td class="r num">${fq(t.qty)}</td><td class="r num">${fp(t.entry)}</td><td class="r num">${fp(t.exit)}</td><td>${esc(t.reason.toUpperCase())}</td><td class="r num ${cls(t.pnl)}">${fm(t.pnl, 1)}</td><td class="r num ${cls(t.R)}">${fr(t.R)}</td><td class="num">${dts(t.tIn)}</td><td class="num">${dts(t.tOut)}</td><td>${esc((S.meta[t.id] || {}).s || '')}</td></tr>`).join('')}</tbody></table>` : `<div class="empty">${T('No closed trades yet.')}</div>`;
    }
    const keep = document.activeElement && document.activeElement.closest('#tbl') ? document.activeElement.dataset : null;
    if (keep && (keep.sl || keep.tp)) return;                 // do not wipe an input the user is typing in
    $('#tbl').innerHTML = h;
  }
  function renderKpis() {
    if (!S.eng) return;
    const e = S.eng, c = e.last ? e.last.c : 0, open = e.pos.reduce((a, p) => a + e.unreal(p, c), 0), net = e.balance - e.cfg.balance;
    $('#kBal').textContent = fm(e.balance); $('#kOpen').textContent = fm(open, 1); $('#kOpen').className = 'num ' + cls(open);
    $('#kNet').textContent = fm(net, 1); $('#kNet').className = 'num ' + cls(net);
    $('#acct').innerHTML = `<span>${T('Account balance')}<b>${fm(e.balance)}</b></span><span>${T('Equity')}<b>${fm(e.balance + open)}</b></span><span>${T('Realized P&L')}<b class="${cls(net)}">${fm(net, 1)}</b></span><span>${T('Unrealized P&L')}<b class="${cls(open)}">${fm(open, 1)}</b></span><span>${T('Open positions')}<b>${e.pos.length}</b></span>`;
    const s = E.stats(e.trades, e.cfg.balance);
    $('#mini').innerHTML = `<div><span>${T('Trades')}</span><b>${s.n}</b></div><div><span>${T('Win rate')}</span><b>${s.n ? pc(s.winRate) : '–'}</b></div>
      <div><span>${T('Profit factor')}</span><b>${s.pf == null ? '–' : s.pf === Infinity ? '∞' : nf(2).format(s.pf)}</b></div><div><span>${T('Avg R')}</span><b class="${cls(s.avgR)}">${s.nR ? fr(s.avgR) : '–'}</b></div>
      <div><span>${T('Net')}</span><b class="${cls(s.net)}">${fm(s.net, 1)}</b></div><div><span>${T('Max drawdown')}</span><b>${s.n ? pc(s.mddPct) : '–'}</b></div>`;
    const b = e.last;
    $('#clock').innerHTML = !b ? '–' : isBlind() ? `<span>${T('Blind mode')}</span> <small>${T('Bar')} ${Math.max(1, S.cur + 1 - Math.max(0, S.base.findIndex(x => x.t >= S.sess.start)))}</small>` : `<span>${fmtT(b.t + tfSec(S.sess.tf), { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span> <small>${esc(tzLabel())}</small>`;
  }
  function afterChange(evt) {
    renderTicket(); renderTables(); renderKpis(); window.paintLab?.();
    if (evt) { drawMarkers(); saveSoon(); }
  }

  /* ---------------- replay ---------------- */
  let epoch=0,alertLine=null,alertSeries=null;
  function crossed(level,prev,bar){
    return Number.isFinite(level)&&Math.min(prev,bar.l)<=level&&Math.max(prev,bar.h)>=level
  }
  function refreshAlert(){
    if(alertLine&&alertSeries===cs)cs.removePriceLine(alertLine)
    alertLine=null;alertSeries=cs;
    const level=S.sess?.alertLevel;
    if(Number.isFinite(level))alertLine=cs.createPriceLine({price:level,color:'#e6a437',lineWidth:1,lineStyle:2,axisLabelVisible:true,title:lang==='vi'?'Dừng':'Pause'})
    $('#alertValue').textContent=alertLine?fp(level):'—';
    $('#alertRemove').disabled=!alertLine;
  }
  async function ensureMore() {
    if (S.more || S.ended) return S.more;
    if (S.sess.csv) { if (S.cur >= S.base.length - 1) S.ended = true; return null; }
    const last = S.base[S.base.length - 1];
    const token=epoch; S.more = S.src.forward(last.t + 1).then(add => { if(token!==epoch)return;
      add = add.filter(b => b.t > last.t);
      if (add.length) S.base.push(...add); else if (S.cur >= S.base.length - 1) S.ended = true;
    }).catch(err => { if(token!==epoch)return; toast((lang === 'vi' ? 'Không tải được thêm dữ liệu: ' : 'Could not load more data: ') + err.message); pause(); })
      .finally(() => { if(token===epoch)S.more = null; });
    return S.more;
  }
  async function step(n, toCandle) {
    if(window.expired77?.())return;
    if (S.busy || !S.eng) return; const activeEpoch=epoch;
    S.busy = true;
    let ev = false;
    try {
      for (let i = 0; i < (toCandle ? 100000 : n); i++) {
        if (S.cur + 1 >= S.base.length) { await ensureMore(); if(activeEpoch!==epoch)return; if (S.cur + 1 >= S.base.length) { if (S.ended) { pause(); toast(T('End of available data.')); } break; } }
        if(window.expired77?.())return;
        S.cur++;
        const b = S.base[S.cur], r = S.eng.onBar(b);
        pushDisp(b);
        const alerted=crossed(S.sess.alertLevel,S.base[S.cur-1].c,b)
        if(alerted){
          pause();const price=fp(S.sess.alertLevel)
          delete S.sess.alertLevel;refreshAlert();saveSoon();
          toast((lang==='vi'?'Đã chạm hoặc vượt giá ':'Replay reached or crossed ')+price)
        }
        if (r.fills.length || r.exits.length) {
          ev = true;
          for (const t of r.exits) toast(`${T('Position closed')} · ${t.reason.toUpperCase()} · ${fm(t.pnl, 1)}${t.R != null ? ' · ' + fr(t.R) : ''}`);
          if (r.fills.length && !r.exits.length) toast(`${T('Order filled')} @ ${fp(r.fills[0].entry)}`);
          if (S.playing && S.sess.pauseOnEvent !== false) pause();
          break;
        }
        if(alerted)break;
        if (toCandle) { const nx = S.base[S.cur + 1]; if (!nx || D.bucket(nx.t, tfSec(S.dtf)) !== D.bucket(b.t, tfSec(S.dtf))) break; }
      }
      if (S.base.length - S.cur < 300) ensureMore();
      indData(false); legend(null);
      afterChange(ev);
      if (++S.dirty % 25 === 0) saveSoon();
    } finally { S.busy = false; }
  }
  function play() {
    if(window.expired77?.())return;
    if (S.playing || !S.eng || S.ended) return;
    S.playing = true; setPlayIcon();
    const tick = async () => { if (!S.playing) return; await step(1); if (S.playing) S.timer = setTimeout(tick, S.speed); };
    tick();
  }
  function pause() { S.playing = false; clearTimeout(S.timer); setPlayIcon(); }
  function setPlayIcon() { $('#bPlay').innerHTML = S.playing ? '<svg viewBox="0 0 16 16"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z"/></svg>' : '<svg viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z"/></svg>'; $('#bPlay').setAttribute('aria-label', S.playing ? 'Pause' : 'Play'); }

  /* ---------------- sessions ---------------- */
  const IDX = 'twbt1.idx';
  let saveT = 0;
  function saveSoon() { clearTimeout(saveT); saveT = setTimeout(saveNow, 1200); }
  function saveNow() {
    if (!S.sess || !S.eng) return;
    const s = S.sess;
    s.eng = S.eng.toJSON(); s.meta = S.meta; s.dtf = S.dtf; s.updated = Date.now();
    const st = E.stats(S.eng.trades, S.eng.cfg.balance);
    if (s.csv && !s.csvBars&&!s.local80) { const j = JSON.stringify(S.base.map(b => [b.t, b.o, b.h, b.l, b.c, b.v])); s.csvBars = j.length < 1.8e6 ? j : null; s.csvBig = !s.csvBars; }
    const ok = LS.set('twbt1.s.' + s.id, s.csv ? {...s, _bars: undefined} : s);
    const idx = LS.get(IDX, []).filter(x => x.id !== s.id);
    idx.unshift({ id: s.id, name: s.name, sym: s.symS, tf: s.tf, start: s.start, at: s.updated, n: st.n, net: st.net, csv: !!s.csv });
    LS.set(IDX, idx.slice(0, 60));
    if (!ok) toast(lang === 'vi' ? 'Bộ nhớ trình duyệt đầy: hãy xóa bớt phiên cũ' : 'Browser storage is full: delete old sessions');
    return ok;
  }
  function newId() { return 's' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }

  function practice68(k=0){
    if(k>=4&&window.TWSIM)return window.TWSIM.make(k,{id:newId(),tf:'1m',n:2160,back:720,vi:lang==='vi'})
    let seed=[6868,5711,8038,2132][k], last=[100,232,78,155][k]
    const rand=()=> (seed=seed*16807%2147483647)/2147483647, bars=[]
    const price=x=>Math.round(x*100)/100
    for(let i=0;i<2160;i++){
      const phase=i%120
      const drift=[.038*Math.sin(i/60),.045*(Math.floor(i/120)%2?1:-1),.07*([78,78,78,155][k]-last),phase===50?1.2:phase===51?-1.05:0][k]
      const o=last,c=price(o+(rand()-.5)*(k===2?.23:k===3&&phase>45&&phase<65?.85:.38)+drift)
      bars.push({t:1704067200+i*60,o,h:price(Math.max(o,c)+rand()*.075),l:price(Math.min(o,c)-rand()*.075),c,v:Math.floor(400+rand()*3600)})
      last=c
    }
    const name=(lang==='vi'?'Mô phỏng · ':'SIM · ')+['Momentum','Trend reversal','Range','Volatility'][k]
    return {id:newId(),created:Date.now(),scenario:k,symS:['ALPHA','BRAVO','DELTA','SIGMA'][k],tf:'1m',name,csv:name,cls:'Stocks',lotStep:1,unit:'unit',_bars:bars,start:bars[720].t,cfg:{balance:10000,commType:'pct',comm:.1,slip:0,sameBar:'conservative'},draws:[],meta:{}}
  }
  function vault80(id,op,value){
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open('tw80-candles',1)
      req.onupgradeneeded=()=>req.result.createObjectStore('bars')
      req.onerror=req.onblocked=()=>reject(Error('Storage unavailable'))
      req.onsuccess=()=>{
        const db=req.result,tx=db.transaction('bars',op==='get'?'readonly':'readwrite'),store=tx.objectStore('bars')
        const key=prefix77+id,r=op==='put'?store.put(value,key):store[op](key)
        tx.oncomplete=()=>{db.close();resolve(r.result)}
        tx.onabort=()=>{db.close();reject(tx.error)}
      }
    })
  }
  async function begin(sess) {
    pause();if(S.sess&&S.eng)saveNow();clearTimeout(saveT)
    const token=++epoch; S.ended = false; S.more = null; S.eng=null;
    
    overlay(`<div class="spin"></div><p>${T('Loading candles…')}</p>`);
    const base = sess.csv ? { s: sess.symS, n: sess.csv, c: sess.cls || 'Stocks', src: 'csv', prec: sess.prec, pip: sess.pip, mult: sess.mult || 1, unit: sess.unit || 'unit', lotStep: sess.lotStep || 0.01, commType: 'none', comm: 0 } : SY.find(sess.symS);
    if(base&&sess.fx78&&SY.find(sess.symS))Object.assign(base,SY.find(sess.symS),{src:"csv"});
    if(sess.spec80&&base){const x=SY.find(sess.symS);if(x)Object.assign(base,{conv:x.conv,prec:x.prec,pip:x.pip})}
    if (!base) { S.retry = null; overlay(errCard('Unknown market: ' + esc(sess.symS))); return; }
    try {
      let bars,shortHistory=false;
      if (sess.csv) {
        if(sess.local80&&!sess._bars){sess._bars=await vault80(sess.id,'get');if(token!==epoch)return}
        if (!sess._bars && sess.csvBars) sess._bars = JSON.parse(sess.csvBars).map(a => ({ t: a[0], o: a[1], h: a[2], l: a[3], c: a[4], v: a[5] }));
        if (!sess._bars) throw new Error(lang === 'vi' ? 'Phiên CSV này quá lớn để lưu. Hãy tải lại file CSV để tiếp tục.' : 'This CSV session was too large to store. Upload the CSV again to continue.');
        bars = sess._bars;
        const startIndex=bars.findIndex(b=>b.t>=sess.start); if(startIndex<0)throw new Error(lang==='vi'?'Ngày bắt đầu nằm sau dữ liệu CSV.':'Start date is after the CSV history.'); S.cur=Math.max(0,startIndex-1);
        if (bars[S.cur + 1] === undefined) S.cur = Math.max(0, bars.length - 2);
        S.src = null;
      } else {
        if(base.src==='api')throw Error(lang==='vi'?'Cần nhập CSV cho mã này.':'Import a CSV for this market or start a separate simulated replay.')
        S.src = new D.Source(base, sess.tf, { api: sess.feed78==="td"?"/backtest/td":CFG.dataApi });
        const [hist,fwd]=await Promise.all([S.src.history(sess.start,base.src==='binance'?1000:300).catch(()=>[]),S.src.forward(sess.start)])
        shortHistory=!hist.length
        if(shortHistory&&fwd.length===1)throw Error(lang==='vi'?'Chỉ có một nến. Chọn ngày sớm hơn.':'Only one candle available. Select an earlier date.')
        if(token!==epoch)return;
        if (!fwd.length) throw new Error(lang === 'vi' ? 'Không có dữ liệu sau ngày bắt đầu. Hãy chọn ngày sớm hơn.' : 'No candles after the start date. Pick an earlier date.');
        bars = D.clean(hist.concat(fwd));
        S.cur = hist.length ? hist.length - 1 : 0;
      }
      S.base = bars;
      if (sess.eng) {                                     // resume: load forward until the saved bar
        const tgt = sess.eng.last && sess.eng.last.t;
        for (let g = 0; g < 200 && tgt && S.base[S.base.length - 1].t < tgt && S.src; g++) {
          const add = (await S.src.forward(S.base[S.base.length - 1].t + 1)).filter(b => b.t > S.base[S.base.length - 1].t);
          if(token!==epoch)return; if (!add.length) break; S.base.push(...add);
        }
        const i = S.base.findIndex(b => b.t === tgt);
        if(i<0)throw new Error(lang==='vi'?'Thiếu nến đã lưu. Hãy kiểm tra lại nguồn dữ liệu.':'Saved candle is missing. Check the original data source before resuming.'); S.cur=i;
      }
      S.sym = SY.tune(base, S.base[S.cur].c);
      if (sess.lotStep) S.sym.lotStep = sess.lotStep;
      S.eng = sess.eng ? E.Engine.from(sess.eng) : new E.Engine(Object.assign({}, sess.cfg, { mult: S.sym.mult, conv: S.sym.conv, lotStep: S.sym.lotStep }));
      if (!sess.eng) S.eng.onBar(S.base[S.cur]);
      for (const id of ['oPrice', 'oSL', 'oTP', 'oNote', 'qQty']) $('#' + id).value = '';
      S.smode='qty';$('#oSize').value=S.eng.cfg.lotStep;S.otype='market';S.side='long';
      S.sess = sess; S.meta = sess.meta || {}; S.dtf = sess.dtf && tfSec(sess.dtf) >= tfSec(sess.tf) && tfSec(sess.dtf) % tfSec(sess.tf) === 0 ? sess.dtf : sess.tf;
      if (!sess.draws) sess.draws = [];
      DR.migrate(sess.draws); DR.reset();
      setPrec(); refreshAlert(); renderTfs(); rebuildDisp(); chart.timeScale().scrollToRealTime();
      if(Number.isInteger(sess.scenario)&&sess.tf==='1m')chart.timeScale().applyOptions({barSpacing:Math.max(2,Math.min(5,chart.timeScale().width()/430)),rightOffset:22});
      $('#symS').textContent = S.sym.s; $('#symN').textContent = S.sym.n + (S.sym.proxy ? ' · proxy' : '');
      $('#srcNote').textContent = sess.csv ? 'Data: ' + sess.csv : S.sym.src === 'binance' ? 'Data: Binance spot' : 'Data: ' + (S.sym.px ? S.sym.px + ' (price proxy)' : 'market data');
      if(sess.feed78==='td')$('#srcNote').textContent='Data: Twelve Data'
      overlay(null); afterChange(true); saveNow();
      if(shortHistory){const report=lang==='vi'?'Thiếu lịch sử trước phiên. Bắt đầu từ nến đầu tiên có sẵn.':'No earlier history. Replay starts with the first available candle.';toast(report);$('#srcNote').textContent+=' · '+report}
      LS.set('twbt1.last', sess.id); if(Number.isInteger(sess.scenario))LS.set('twlab.scenario72'+sess.scenario,sess.id);
    } catch (err) {
      if(token!==epoch)return; S.retry = sess;
      const net = err.name === 'AbortError' || err.name === 'TypeError' || /fetch|network/i.test(err.message || '');
      const msg = net ? (lang === 'vi' ? 'Không kết nối được nguồn dữ liệu. Kiểm tra mạng rồi thử lại.' : 'Could not reach the data source. Check your connection and try again.') : (err.code === 'NO_API' || err.status === 503 || /data key/i.test(err.message || '')) ? (lang === 'vi' ? 'Thị trường này cần máy chủ dữ liệu, hiện chưa được bật trên trang. Hãy dùng crypto hoặc tải file CSV.' : 'This market needs the data server, which is not switched on for this site yet. Use crypto or upload a CSV file.') : esc(err.message || String(err));
      const code=err.status?('HTTP '+err.status+' · '):''
      const why=err.status===429?'Request limit. Wait before retrying.':err.status===401||err.status===403?'Data provider denied access. Check the subscription.':err.status===503?'Data service unavailable or not configured.':msg
      overlay(errCard(esc(sess.symS)+' · '+esc(sess.tf)+' · '+code+why))
    }
  }
  function errCard(msg) { return `<div class="card"><h2>${lang === 'vi' ? 'Không tải được dữ liệu' : 'Could not load the market'}</h2><p>${msg}</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn" data-act="csv78">CSV</button><button class="btn" data-act="demo">${lang==='vi'?'Thử giá giả lập':'Try fictional data'}</button>${S.retry ? `<button class="btn" data-act="retry">${lang === 'vi' ? 'Thử lại' : 'Try again'}</button>` : ''}<button class="btn pri" data-act="new">${T('New session')}</button></div></div>`; }
  function overlay(h) { const o = $('#ovl'); if (h == null) { o.hidden = true; return; } o.hidden = false; o.innerHTML = h.startsWith('<div class="card') ? h : `<div class="card">${h}</div>`; }

  /* ---------------- new session dialog ---------------- */
  const DEF_BACK = { '1m': 2, '3m': 4, '5m': 7, '15m': 21, '30m': 45, '1h': 90, '2h': 150, '4h': 365, '6h': 450, '8h': 600, '12h': 800, '1D': 1095, '3D': 1500, '1W': 2500 };
  function isoLocal(sec) { const d = new Date(sec * 1000), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; }
  function openNew(pre) {
    pause();
    const cur = pre || (S.sess ? { symS: S.sess.csv ? 'BTCUSDT' : S.sess.symS, tf: S.sess.tf, cfg: S.sess.cfg } : { symS: 'BTCUSDT', tf: '1h' });
    let cls = (SY.find(cur.symS) || {}).c || 'Crypto', pick = cur.symS, q = '', csvRes = null;
    const c0 = Object.assign({ balance: 10000, sameBar: 'conservative', slip: 0 }, cur.cfg || {});
    modal(`<div class="mh"><h2>${T('New session')}</h2><button class="ib" data-close aria-label="${T('Close')}">✕</button></div><div class="mb">
      <div class="fld"><div class="lb">${T('Market to replay')}</div>
        <div class="pills" id="nCls" style="flex-wrap:wrap"></div>
        <div class="inp"><input id="nQ" placeholder="${T('Search symbol or name')}" autocomplete="off" style="font-family:var(--sans)"></div>
        <div class="slist" id="nList"></div>
        <div id="nCsv" hidden class="box"><div class="grid2"><div class="fld"><label>${T('Upload CSV')}</label><input type="file" id="nFile" accept=".csv,.txt,text/csv"></div>
          <div class="fld"><label>Symbol</label><div class="inp"><input id="nCsvSym" maxlength="16" value="MYDATA"></div></div></div>
          <div class="grid3" style="margin-top:8px"><div class="fld"><label>${lang === 'vi' ? 'Thị trường' : 'Market'}</label><div class="inp"><select id="nCsvCls">${SY.CLASSES.map(c => `<option>${c}</option>`).join('')}</select></div></div>
          <div class="fld"><label>$ ${lang === 'vi' ? 'cho 1 đơn vị giá × 1 lot' : 'per 1.0 price move × 1 unit'}</label><div class="inp"><input id="nCsvMult" value="1" inputmode="decimal"></div></div>
          <div class="fld"><label>${lang === 'vi' ? 'Bước khối lượng' : 'Size step'}</label><div class="inp"><input id="nCsvStep" value="0.01" inputmode="decimal"></div></div></div>
          <p class="hint" id="nCsvInfo" style="margin-top:8px">TradingView (Export chart data), MetaTrader (History Center export), NinjaTrader or any CSV with time, open, high, low, close. ${lang === 'vi' ? 'Giờ được đọc theo UTC.' : 'Times are read as UTC.'}</p></div>
      </div>
      <div class="grid3">
        <div class="fld"><label for="nTf">${T('Replay timeframe')}</label><div class="inp"><select id="nTf">${baseTfs(SY.find(cur.symS)).map(t => `<option${t === cur.tf ? ' selected' : ''}>${t}</option>`).join('')}</select></div></div>
        <div class="fld"><label for="nDate">${T('Start date')}</label><div class="inp"><input type="date" id="nDate" style="font-family:var(--sans)"></div></div>
        <div class="fld"><label for="nH">${T('Start time')}</label><div class="inp tm"><select id="nH" aria-label="Hour">${Array.from({ length: 24 }, (_, i) => `<option value="${i}">${String(i).padStart(2, '0')}</option>`).join('')}</select><span class="mu">:</span><select id="nM" aria-label="Minute"></select></div></div>
      </div>
      <div class="grid3">
        <div class="fld"><label for="nTz">${T('Time zone')}</label><div class="inp"><select id="nTz">${TZS.map(([v, l]) => `<option value="${v}"${v === TZ ? ' selected' : ''}>${v === 'local' ? T(l) + ' (' + esc((Intl.DateTimeFormat().resolvedOptions().timeZone || '').replace(/_/g, ' ')) + ')' : l}</option>`).join('')}</select></div></div>
        <div class="fld" style="grid-column:span 2"><div class="lb">${T('Quick start')}</div><div class="chips" id="nPre">${[['7', '1 week ago'], ['30', '1 month ago'], ['91', '3 months ago'], ['182', '6 months ago'], ['365', '1 year ago'], ['730', '2 years ago'], ['1095', '3 years ago'], ['1825', '5 years ago']].map(([d, l]) => `<button type="button" data-d="${d}">${T(l)}</button>`).join('')}<button type="button" data-d="rnd" title="${T('Picks an unknown start date so you cannot remember what happened next.')}">${T('Unknown date')}</button></div></div>
      </div>
      <label class="chk"><input type="checkbox" id="nBlind"> <span><b>${T('Blind mode')}</b> · ${T('Hide dates and times until the session ends, so hindsight cannot help you. Best with an unknown date.')}</span></label>
      <p class="when" id="nWhen"></p>
      <div class="grid3">
        <div class="fld"><label for="nBal">${T('Starting balance')}</label><div class="inp"><span class="u">$</span><input id="nBal" value="${c0.balance}" inputmode="decimal"></div></div>
        <div class="fld"><label for="nComm">${T('Commission per side')} <small class="mu" id="nCommU"></small></label><div class="inp"><input id="nComm" inputmode="decimal"><select id="nCommT" style="flex:0 0 auto;max-width:120px"><option value="perUnit">$ / unit</option><option value="pct">% notional</option><option value="none">none</option></select></div></div>
        <div class="fld"><label for="nSlip">${T('Slippage')} <small class="mu">${lang === 'vi' ? 'đơn vị giá' : 'price units'}</small></label><div class="inp"><input id="nSlip" value="${c0.slip || 0}" inputmode="decimal"></div></div>
      </div>
      <div class="grid2">
        <div class="fld"><label for="nSame">${T('Stop loss and take profit in the same bar')}</label><div class="inp"><select id="nSame"><option value="conservative">${T('Stop loss first (conservative)')}</option><option value="path"${c0.sameBar === 'path' ? ' selected' : ''}>${T('Follow the bar path')}</option></select></div></div>
        <div class="fld"><label for="nName">${T('Session name')}</label><div class="inp"><input id="nName" maxlength="60" style="font-family:var(--sans)" placeholder="e.g. London breakout test"></div></div>
      </div>
      <p class="note" id="nNote"></p><p class="err" id="nErr"></p>
    </div><div class="mf"><button class="btn" data-close>${T('Cancel')}</button><button class="btn" id="nDemo68">${lang==='vi'?'Giá giả lập':'Fictional demo'}</button><button class="btn pri" id="nGo">${T('Start backtest')}</button></div>`);
    /* Start point: date + hour + minute in the chosen time zone. */
    const MSTEP = { '1m': 1, '3m': 3, '5m': 5, '15m': 15, '30m': 30 };
    const dayTf = () => tfSec($('#nTf').value) >= 86400;
    const tzSel = () => $('#nTz').value;
    const fillMin = keep => { const st = MSTEP[$('#nTf').value] || 60, cur = keep != null ? keep : +$('#nM').value || 0;
      $('#nM').innerHTML = Array.from({ length: Math.ceil(60 / st) }, (_, i) => i * st).map(m => `<option value="${m}">${String(m).padStart(2, '0')}</option>`).join('');
      $('#nM').value = String(Math.floor(cur / st) * st); $('#nM').disabled = st >= 60; $('#nH').disabled = dayTf(); };
    const startSec = () => zoneToSec($('#nDate').value, dayTf() ? 0 : +$('#nH').value, +$('#nM').value || 0, tzSel());
    const setFrom = sec => { const p = zParts(sec * 1000, tzSel()), z = n => String(n).padStart(2, '0'); $('#nDate').value = `${p.y}-${z(p.m)}-${z(p.d)}`; $('#nH').value = String(p.h); fillMin(p.mi); showWhen(); };
    const showWhen = () => { const t = startSec(), el = $('#nWhen'); if (!fin(t)) { el.textContent = ''; return; }
      const loc = new Date(t * 1000).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB', Object.assign({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }, tzSel() === 'local' ? {} : { timeZone: tzSel() }));
      const utc = new Date(t * 1000).toLocaleString('en-GB', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short', hourCycle: 'h23' });
      const late = t > Date.now() / 1000 - tfSec($('#nTf').value) * 20, wk = [0, 6].includes(new Date(t * 1000).getUTCDay()) && (SY.find(pick) || {}).c !== 'Crypto';
      el.className = 'when' + (late ? ' bad' : '');
      el.innerHTML = late ? T('Pick an earlier start: there must be bars left to replay after it.') :
        `${T('Replay starts')} <b>${esc(loc)}</b> (${esc(utc)} UTC).${wk ? ' ' + T('Markets are closed at weekends; the replay begins at the next open bar.') : ''} ${T('Earlier bars load as context.')}`; };
    const back = days => { const tf = $('#nTf').value, st = tfSec(tf); setFrom(Math.floor((Date.now() / 1000 - days * 86400) / st) * st); };
    $('#nDate').max = new Date().toISOString().slice(0, 10);
    if (cur.start) { $('#nBlind').checked = !!cur.blind; setFrom(cur.start); } else back(DEF_BACK[$('#nTf').value]);
    $('#nTf').onchange = () => { fillMin(); showWhen(); };
    ['#nDate', '#nH', '#nM'].forEach(id => { $(id).onchange = showWhen; });
    let tzPrev = tzSel();
    $('#nTz').onchange = () => { const now = tzSel(), t = zoneToSec($('#nDate').value, dayTf() ? 0 : +$('#nH').value, +$('#nM').value || 0, tzPrev); tzPrev = now; if (fin(t)) setFrom(t); else showWhen(); };
    $('#nPre').onclick = e => { const b = e.target.closest('button[data-d]'); if (!b) return;
      if (b.dataset.d === 'rnd') { const tf = $('#nTf').value, span = Math.min(3 * 365, Math.max(30, DEF_BACK[tf] * 8)); back(DEF_BACK[tf] + Math.random() * span); $('#nBlind').checked = true; }
      else back(+b.dataset.d); };
    const fillComm = () => { const s = SY.find(pick); if (!s) return; $('#nCommT').value = s.commType; $('#nComm').value = s.comm; $('#nCommU').textContent = s.unit ? '1 ' + s.unit : ''; };
    const clsBtns = () => { $('#nCls').innerHTML = [...SY.CLASSES, 'CSV'].map(c => `<button data-c="${c}" aria-pressed="${c === cls}">${c === 'CSV' ? T('Upload CSV') : c}</button>`).join(''); };
    const list = () => {
      $('#nCsv').hidden = cls !== 'CSV'; $('#nList').hidden = cls === 'CSV'; $('#nQ').parentElement.hidden = cls === 'CSV';
      const tfs = cls === 'CSV' ? BASE_TFS : baseTfs(SY.find(pick)), tv = $('#nTf').value;
      if ($('#nTf').dataset.k !== tfs.join()) { $('#nTf').dataset.k = tfs.join(); $('#nTf').innerHTML = tfs.map(t => `<option${t === tv ? ' selected' : ''}>${t}</option>`).join(''); if (!tfs.includes(tv)) { $('#nTf').value = '1h'; fillMin(); showWhen(); } }
      const qq = q.toLowerCase().replace(/[\/\s_-]/g,'');
      const L = SY.list.filter(s => (qq ? (s.s.toLowerCase().includes(qq) || s.n.toLowerCase().includes(qq)) : s.c === cls));
      const local=cls==='CSV',vi=lang==='vi'
      $('#nList').innerHTML=L.map(s=>`<button data-s="${s.s}" aria-pressed="${s.s===pick}"><b>${s.s}</b><small>${esc(s.n)}</small><small>${s.src==='api'?'CSV ↗':'Binance'}</small></button>`).join('')||'<div class="empty">No matches · CSV</div>'
      $('#nNote').textContent=local?(vi?'CSV lưu trên thiết bị. Thời gian không có múi giờ được đọc là UTC.':'Local CSV · timestamps without an offset use UTC.'): (vi?'Chọn mã CSV để nhập lịch sử riêng. Mô phỏng dùng giá giả lập.':'Select a CSV market to import your own history. Practice uses fictional prices.')
      $('#nGo').disabled=local?!csvRes?.tf:!L.some(x=>x.s===pick&&x.src==='binance')
      if(local&&csvRes?.tf)$('#nTf').innerHTML='<option>'+csvRes.tf+'</option>'
      $('#nTf').disabled=local
    };
    clsBtns(); list(); fillComm();
    $('#nCls').onclick = e => { const b = e.target.closest('button'); if (!b) return; cls = b.dataset.c; q = ''; $('#nQ').value = ''; clsBtns(); list(); };
    $('#nQ').oninput = e => { q = e.target.value.trim(); list(); };
    let rev=0,chosen=null
    function match80(x){
      if(!x)return
      pick=x.s; $('#nCsvSym').value=x.s;$('#nCsvCls').value=x.c
      $('#nCsvMult').value=x.mult||1;$('#nCsvStep').value=x.lotStep|| (x.c==='Crypto'?0.0001:1);fillComm()
    }
    $('#nCsvSym').onchange=e=>{chosen=SY.find(e.target.value.trim().toUpperCase());match80(chosen)}
    $('#nList').onclick=e=>{
      const b=e.target.closest('[data-s]');if(!b)return
      pick=b.dataset.s;const x=SY.find(pick)
      if(x.src==='api'){
        chosen=x;rev++;csvRes=null;$('#nFile').value=''
        $('#nCls [data-c="CSV"]').click();match80(x)
        $('#nCsvInfo').textContent=x.s+' · time, open, high, low, close, volume · UTC'
        $('#nFile').focus()
      }else{list();fillComm()}
    }
    const drop=$('#nCsv')
    drop.style.cssText+=';border:1px dashed #688092;padding:14px;border-radius:10px'
    const label=document.createElement('p')
    label.style='margin:0 0 12px;font-weight:600'
    label.textContent=lang==='vi'?'Thả CSV tại đây · 25 MB · Tối thiểu 20 nến':'Drop CSV here · 25 MB · At least 20 candles'
    drop.prepend(label)
    drop.ondragover=e=>{e.preventDefault();drop.style.borderColor='#00b394'}
    drop.ondragleave=()=>drop.style.borderColor='#688092'
    drop.ondrop=e=>{e.preventDefault();drop.ondragleave();read80(e.dataTransfer.files[0])}
    $('#nFile').onchange=e=>read80(e.target.files[0])
    function read80(f){
      if(!f)return
      const ticket=++rev;csvRes=null;$('#nFile').value='';$('#nErr').textContent='';list();$('#nCsvInfo').textContent=f.name
      if (f.size > 25e6) { $('#nErr').textContent = lang === 'vi' ? 'File lớn hơn 25 MB.' : 'File is larger than 25 MB.'; return; }
      const r = new FileReader(); r.onload = () => {
        if(ticket!==rev||!drop.isConnected)return
        try{csvRes=D.parseCSV(r.result)}catch{csvRes={err:'Invalid CSV'}}
        if(!csvRes.err&&!csvRes.tf)csvRes.err='Unsupported interval · use a regular 1m CSV'
        list(); $('#nErr').textContent = csvRes.err || '';
        if (!csvRes.err) { const b = csvRes.bars; $('#nCsvInfo').textContent = `${f.name}: ${b.length} candles · ${csvRes.tf || dur(csvRes.step)} · ${new Date(b[0].t*1000).toISOString().slice(0,16)} → ${new Date(b.at(-1).t*1000).toISOString().slice(0,16)}${csvRes.skipped ? ' · ' + csvRes.skipped + ' rows skipped' : ''}`;
          const stem=f.name.replace(/\.[^.]+$/,'').toUpperCase(),id=stem.replace(/[^A-Z0-9]/g,'')
          const guess=SY.list.filter(x=>id===x.s||id.startsWith(x.s)&&x.s.length>=5||stem.split(/[^A-Z0-9]+/).includes(x.s)).sort((a,b)=>b.s.length-a.s.length)[0]
          if(chosen&&guess&&chosen.s!==guess.s){$('#nErr').textContent=guess.s+' ≠ '+chosen.s+' · Check symbol';csvRes=null;list();return}
          $('#nCsvSym').value=id.slice(0,12)||'MYDATA'
          if(!chosen&&!guess){$('#nCsvMult').value=1;$('#nCsvStep').value=0.01;$('#nComm').value=0}
          csvRes.detected=guess?.s;match80(chosen||guess)
          $('#nTf').innerHTML='<option>'+csvRes.tf+'</option>';delete $('#nTf').dataset.k;fillMin()
          $('#nCsvInfo').textContent+=' · '+csvRes.duplicates+' duplicates · '+csvRes.gaps+' gaps (incl. market closures) · UTC'
          setFrom(b[Math.min(b.length - 2, Math.max(1, Math.floor(b.length * 0.3)))].t); csvRes.name = f.name; }
      };r.onerror=()=>{$('#nErr').textContent='Cannot read CSV'};r.readAsText(f);
    };
    const drills=document.createElement('select')
    drills.style='background:var(--bg);color:inherit;max-width:108px;border-radius:6px;padding:6px'
    drills.setAttribute('aria-label','Practice scenario')
    drills.innerHTML=['Momentum','Reversal','Range','Volatility'].map(v=>'<option>'+v+'</option>').join('')+(window.TWSIM?window.TWSIM.list:[]).map(x=>'<option>'+x.label+' (SIM)</option>').join('')
    $('#nDemo68').before(drills);$('#nDemo68').textContent=lang==='vi'?'Luyện tập':'Practice'
    $('#nDemo68').onclick=()=>{closeModal();const a=practice68(drills.selectedIndex);a.dtf=cur.display76||'1m';begin(a)}
    $('#nGo').onclick = async () => {
      const tf = $('#nTf').value, startSec0 = startSec(), startMs = startSec0 * 1000;
      if (!fin(startSec0)) { $('#nErr').textContent = T('Choose a start date.'); return; }
      if (cls !== 'CSV' && startSec0 > Date.now() / 1000 - tfSec(tf) * 20) { $('#nErr').textContent = T('Pick an earlier start: there must be bars left to replay after it.'); return; }
      const bal = +$('#nBal').value.replace(/[, ]/g, ''); if (!(bal > 0) || bal > 1e9) { $('#nErr').textContent = T('Starting balance'); return; }
      const cfg = { balance: bal, commType: $('#nCommT').value, comm: Math.max(0, +$('#nComm').value || 0), slip: Math.max(0, +$('#nSlip').value || 0), sameBar: $('#nSame').value };
      const sess = { id: newId(), created: Date.now(), tf, start: Math.floor(startMs / 1000), cfg, draws: [], meta: {}, blind: $('#nBlind').checked };
      if (tzSel() !== TZ) { TZ = tzSel(); LS.set('twlab.tz', TZ); OFF = offOf(TZ); }
      if (cls === 'CSV') {
        if (!csvRes || csvRes.err) { $('#nErr').textContent = lang === 'vi' ? 'Hãy chọn một file CSV hợp lệ.' : 'Choose a valid CSV file.'; return; }
        const csvTf = csvRes.tf;
        if(!csvTf || (cur.display76 && tfSec(cur.display76)%tfSec(csvTf)!==0)){
          $('#nErr').textContent=lang==='vi'?'Khung CSV không phù hợp. Hãy dùng CSV 1m.':'Incompatible CSV interval. Use a 1m CSV.';return;
        }
        sess.tf = csvTf; sess.csv = csvRes.name; sess.symS = ($('#nCsvSym').value || 'MYDATA').toUpperCase().replace(/[^A-Z0-9._-]/g, '').slice(0, 16) || 'MYDATA';
        sess.cls = $('#nCsvCls').value; sess.mult = Number($('#nCsvMult').value.trim().replace(',','.')); sess.lotStep = Number($('#nCsvStep').value.trim().replace(',','.')); sess.unit = 'unit';
        if(sess.cls==='Forex'&&SY.find(sess.symS)?.c==='Forex'&&sess.mult===1&&sess.lotStep===0.01){
          const fx=SY.find(sess.symS);sess.mult=fx.mult;sess.unit=fx.unit;sess.lotStep=fx.lotStep;sess.fx78=true
        }
        if(!sess.symS||!(sess.mult>0)||!(sess.lotStep>0)||!Number.isFinite(sess.mult+sess.lotStep)){ $('#nErr').textContent='Check symbol, multiplier and size step';return }
        const known=SY.find(sess.symS)
        if(known&&known.c!==sess.cls){$('#nErr').textContent='Market: '+known.c;return}
        if(known&&known.c===sess.cls){sess.unit=known.unit;sess.spec80=true}
        if(csvRes.detected&&csvRes.detected!==sess.symS){$('#nErr').textContent=csvRes.detected+' ≠ '+sess.symS+' · Check symbol';return}
        sess._bars=csvRes.bars
        if(sess.start<sess._bars[0].t||sess.start>sess._bars.at(-1).t){$('#nErr').textContent='Select a date inside the CSV range';return}
        const btn=$('#nGo');btn.disabled=true
        try{await vault80(sess.id,'put',sess._bars);sess.local80=true}
        catch{if(!confirm('Device storage unavailable. Continue without guaranteed resume?')){btn.disabled=false;return}}
        if(!btn.isConnected){vault80(sess.id,'delete').catch(()=>{});return}
      } else {
        const s = SY.find(pick); if (!s) { $('#nErr').textContent = T('Market to replay'); return; }
        if (s.src === 'api' && !CFG.dataApi) { $('#nErr').textContent = lang==='vi'?'Mã này chưa có dữ liệu sẵn. Tải file CSV nến của bạn ở mục CSV, hoặc bấm vào tên mã ở góc trái để chọn mã luyện tập (giá mô phỏng).':'Built-in data for this market is not available yet. Upload your own CSV of candles under CSV, or click the symbol name (top left) to pick a simulated practice market.'; return; }
        sess.symS = s.s;
      }
      if(cur.display76 && tfSec(cur.display76)%tfSec(sess.tf)===0)sess.dtf=cur.display76;
      sess.name = $('#nName').value.trim().slice(0, 60) || `${sess.symS} ${sess.tf} · ${sess.blind ? T('Blind mode') : new Date(sess.start * 1000).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-GB', tzOpt())}`;
      closeModal(); setTool(''); begin(sess);
    };
  }

  function openSessions() {
    pause(); saveNow();
    const idx = LS.get(IDX, []);
    let previous=[]
    try{previous=JSON.parse(localStorage.getItem('twbt1.idx')||'[]').filter(a=>!idx.some(b=>a.id===b.id))}catch{}
    modal(`<div class="mh"><h2>${T('Saved sessions')}</h2><button class="ib" data-close>✕</button></div><div>${idx.length ? idx.map(x => `<div class="sess-row"><span><b>${esc(x.name)}</b><small>${esc(x.sym)} · ${esc(x.tf)} · ${x.n} ${T('Trades').toLowerCase()} · <span class="${cls(x.net)}">${fm(x.net, 1)}</span> · ${new Date(x.at).toLocaleString()}</small></span><button class="btn" data-res="${esc(x.id)}">${T('Resume')}</button><button class="btn" data-delsess="${esc(x.id)}">${T('Delete')}</button></div>`).join('') : `<div class="empty">${T('No saved sessions yet.')}</div>`}</div>
      ${previous.length?'<details style="margin:14px"><summary>Previous sessions on this device · V76</summary>'+previous.map(x=>'<div class="sess-row"><span>'+esc(x.name)+'</span><button class="btn" data-old77="'+esc(x.id)+'">Resume</button></div>').join('')+'</details>':''}
      <div class="mf"><button class="btn pri" data-act="new">${T('New session')}</button></div>`);
  }
  function resume(id) {
    const s = LS.get('twbt1.s.' + id, null);
    if (!s) { toast('Not found'); return; }
    closeModal(); begin(s);
  }

  /* ---------------- statistics report ---------------- */
  function svgLine(pts, w, h, color, fillTo) {
    if (pts.length < 2) return `<svg viewBox="0 0 ${w} ${h}"></svg>`;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const X = x => 46 + (x - x0) / ((x1 - x0) || 1) * (w - 56), Y = y => 10 + (1 - (y - y0) / ((y1 - y0) || 1)) * (h - 30);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('');
    const area = fillTo != null ? `<path d="${d}L${X(x1).toFixed(1)} ${Y(Math.max(y0, Math.min(y1, fillTo))).toFixed(1)}L${X(x0).toFixed(1)} ${Y(Math.max(y0, Math.min(y1, fillTo))).toFixed(1)}Z" fill="${color}" opacity=".14"/>` : '';
    const gl = [y0, (y0 + y1) / 2, y1].map(v => `<line x1="46" x2="${w - 10}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--ln)"/><text x="40" y="${Y(v) + 4}" text-anchor="end" font-size="10" fill="var(--mu)">${Math.abs(v) >= 1000 ? nf(0).format(v) : nf(2).format(v)}</text>`).join('');
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img">${gl}${area}<path d="${d}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
  }
  function svgBars(items, w, h) {          // items: [{k,v,n}]
    const m = Math.max(1e-9, ...items.map(x => Math.abs(x.v))), bw = (w - 20) / items.length, mid = h / 2 - 6;
    return `<svg viewBox="0 0 ${w} ${h}" role="img"><line x1="10" x2="${w - 10}" y1="${mid}" y2="${mid}" stroke="var(--ln2)"/>${items.map((x, i) => {
      const hh = Math.abs(x.v) / m * (mid - 8), y = x.v >= 0 ? mid - hh : mid, cx = 10 + i * bw;
      return `<rect x="${(cx + bw * 0.15).toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${Math.max(x.n ? 1 : 0, hh).toFixed(1)}" rx="2" fill="${x.v >= 0 ? '#089981' : '#f23645'}" opacity="${x.n ? 1 : .2}"><title>${esc(x.k)}: ${fm(x.v, 1)} · ${x.n} trades</title></rect><text x="${(cx + bw / 2).toFixed(1)}" y="${h - 2}" text-anchor="middle" font-size="10" fill="var(--mu)">${esc(x.k)}</text>`;
    }).join('')}</svg>`;
  }
  function svgHist(items, w, h) {          // items: [{k,n,pos}]
    const m = Math.max(1, ...items.map(x => x.n)), bw = (w - 20) / items.length;
    return `<svg viewBox="0 0 ${w} ${h}" role="img">${items.map((x, i) => { const hh = x.n / m * (h - 34), cx = 10 + i * bw;
      return `<rect x="${(cx + bw * .12).toFixed(1)}" y="${(h - 18 - hh).toFixed(1)}" width="${(bw * .76).toFixed(1)}" height="${hh.toFixed(1)}" rx="2" fill="${x.pos ? '#089981' : x.pos === false ? '#f23645' : '#737373'}"/><text x="${(cx + bw / 2).toFixed(1)}" y="${(h - 22 - hh).toFixed(1)}" text-anchor="middle" font-size="10" fill="var(--tx2)">${x.n || ''}</text><text x="${(cx + bw / 2).toFixed(1)}" y="${h - 4}" text-anchor="middle" font-size="10" fill="var(--mu)">${x.k}</text>`; }).join('')}</svg>`;
  }
  function monteCarlo(pnls, start, runs) {
    if (pnls.length < 5) return null;
    let seed = 12345; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const dd = [], a = pnls.slice();
    for (let k = 0; k < runs; k++) {
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      let eq = start, pk = start, m = 0; for (const p of a) { eq += p; if (eq > pk) pk = eq; if (pk - eq > m) m = pk - eq; }
      dd.push(m);
    }
    dd.sort((x, y) => x - y);
    const q = f => dd[Math.min(dd.length - 1, Math.floor(f * dd.length))];
    return { p50: q(0.5), p95: q(0.95), p99: q(0.99) };
  }
  function openStats() {
    if (!S.eng) return;
    pause();
    const e = S.eng, s = E.stats(e.trades, e.cfg.balance, OFF / 60), tr = s.n ? e.trades.slice().sort((a, b) => a.tOut - b.tOut || a.id - b.id) : [];
    if (!s.n) {
      modal(`<div class="mh"><h2>${T('Backtest report')}</h2><button class="ib" data-close>✕</button></div><div class="mb"><div class="empty" style="padding:30px 10px"><p style="font-size:15px;color:var(--tx);margin-bottom:8px">${T('No closed trades yet.')}</p><p>${lang === 'vi' ? 'Bấm ▶ để replay, đặt lệnh Mua hoặc Bán với cắt lỗ và chốt lời. Báo cáo sẽ có tỷ lệ thắng, hệ số lợi nhuận, kỳ vọng theo R, sụt giảm và Monte Carlo ngay khi có lệnh đóng.' : 'Press ▶ to replay, then Buy or Sell with a stop loss and take profit. The report fills in with win rate, profit factor, expectancy in R, drawdown and Monte Carlo as soon as trades close.'}</p>${e.pos.length ? `<p class="note warn" style="margin-top:12px">${e.pos.length} ${lang === 'vi' ? 'vị thế đang mở.' : 'open position(s).'}</p>` : ''}</div></div><div class="mf"><button class="btn pri" data-close>${T('Close')}</button></div>`);
      return;
    }
    const k = (l, v, c, sub) => `<div class="kc"><span>${l}</span><b class="${c || ''}">${v}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
    const pf = s.pf == null ? '–' : s.pf === Infinity ? '∞' : nf(2).format(s.pf);
    const be = s.payoff ? 1 / (1 + s.payoff) : null;
    const bins = [['≤−2R', r => r < -1.5], ['−1R', r => r >= -1.5 && r < -0.5], ['0R', r => r >= -0.5 && r < 0.5], ['+1R', r => r >= 0.5 && r < 1.5], ['+2R', r => r >= 1.5 && r < 2.5], ['+3R', r => r >= 2.5 && r < 3.5], ['≥+4R', r => r >= 3.5]]
      .map(([kk, f], i) => ({ k: kk, n: s.Rs.filter(f).length, pos: i > 2 ? true : i < 2 ? false : undefined }));
    const days = (lang === 'vi' ? ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
    const dow = [1, 2, 3, 4, 5, 6, 0].map(i => ({ k: days[i], v: s.byDow[i].net, n: s.byDow[i].n }));
    const hrs = s.byHour.map((x, i) => ({ k: String(i), v: x.net, n: x.n }));
    const mc = monteCarlo(tr.map(t => t.pnl), s.start, 1000);
    const eqPts = s.curve.map((p, i) => [i, p.v]);
    let pk = s.start; const ddPts = s.curve.map((p, i) => { pk = Math.max(pk, p.v); return [i, p.v - pk]; });
    const row = (l, b) => `<tr><td>${l}</td><td class="r num">${b.n}</td><td class="r num">${b.n ? pc(b.winRate) : '–'}</td><td class="r num ${cls(b.net)}">${fm(b.net, 1)}</td><td class="r num">${b.pf == null ? '–' : b.pf === Infinity ? '∞' : nf(2).format(b.pf)}</td></tr>`;
    const th = `<thead><tr><th style="width:34%"></th><th class="r" style="width:14%">${T('Trades')}</th><th class="r" style="width:18%">${T('Win rate')}</th><th class="r" style="width:20%">${T('Net')}</th><th class="r" style="width:14%">PF</th></tr></thead>`;
    const sessN = { 'Asia': 'Asia (00–07 UTC)', 'London': 'London (07–13 UTC)', 'New York': 'New York (13–21 UTC)', 'Late': 'Late (21–24 UTC)' };
    const range = tr.length ? `${dts(tr[0].tIn)} → ${dts(tr[tr.length - 1].tOut)}` : '–';
    const small = s.n < 30 ? `<p class="note warn">${lang === 'vi' ? `Mới có ${s.n} lệnh. Dưới 30 lệnh, các con số này có thể thay đổi nhiều khi bạn backtest thêm.` : `Only ${s.n} trades. Below 30 trades these numbers can change a lot as you test more.`}</p>` : '';
    const edge = s.n && be != null ? `<p class="note">${lang === 'vi' ? `Với tỷ lệ lãi/lỗ ${nf(2).format(s.payoff)}, bạn cần thắng trên ${pc(be)} để hòa vốn. Tỷ lệ thắng của bạn là ${pc(s.winRate)}${s.ci90 ? `; kỳ vọng mỗi lệnh nằm trong khoảng ${fm(s.ci90[0], 1)} đến ${fm(s.ci90[1], 1)} (độ tin cậy 90%)` : ''}.` : `With a payoff ratio of ${nf(2).format(s.payoff)} you need to win more than ${pc(be)} of trades to break even. You won ${pc(s.winRate)}${s.ci90 ? `; the expected result per trade is between ${fm(s.ci90[0], 1)} and ${fm(s.ci90[1], 1)} (90% confidence)` : ''}.`}</p>` : '';
    modal(`<div class="mh"><div><h2>${T('Backtest report')} · ${esc(S.sess.name)}</h2><small class="mu">${esc(S.sym.s)} · ${esc(S.sess.tf)} · ${range} · ${lang === 'vi' ? 'Vốn' : 'Start'} ${fm(s.start)} · ${S.eng.cfg.sameBar === 'path' ? T('Follow the bar path') : T('Stop loss first (conservative)')}</small></div><button class="ib" data-close>✕</button></div><div class="mb">
      ${e.pos.length ? `<p class="note warn">${e.pos.length} ${lang === 'vi' ? 'vị thế đang mở.' : 'open position(s).'} ${T('Close the open positions first, or they are not in the report.')}</p>` : ''}${small}
      <div class="kg">${k(T('Net profit'), fm(s.net, 1), cls(s.net), pc(s.ret, 2) + ' ' + T('Return').toLowerCase())}${k(T('Trades'), s.n, '', `${s.wins} ${T('Wins').toLowerCase()} · ${s.losses} ${T('Losses').toLowerCase()}`)}${k(T('Win rate'), s.n ? pc(s.winRate) : '–', '', be != null ? T('Breakeven win rate') + ' ' + pc(be) : '')}
        ${k(T('Profit factor'), pf, s.pf > 1 ? 'up' : s.pf != null && s.pf < 1 ? 'dn' : '')}${k(T('Expectancy'), fm(s.avg, 1), cls(s.avg), s.nR ? fr(s.avgR) + ' / trade' : '')}${k(T('Max drawdown'), fm(-s.mdd), s.mdd ? 'dn' : '', pc(s.mddPct, 2))}</div>
      ${edge}
      <div class="pane cta-up"><div><b>${lang === 'vi' ? 'Backtest xong, giờ ghi lại lệnh thật.' : 'Backtest done. Now journal your real trades.'}</b><small>${lang === 'vi' ? 'App TradeWise tính cùng các chỉ số này (tỷ lệ thắng, R, profit factor, sụt giảm) cho tài khoản thật. Bản miễn phí, Pro $9.99/năm.' : 'The TradeWise app tracks the same numbers (win rate, R, profit factor, drawdown) on your live account. Free plan, Pro $9.99/yr.'}</small></div><div class="cta-b"><a class="btn pri" data-act="send" role="button" tabindex="0" onclick="event.preventDefault()" href="#notebook">${lang === 'vi' ? 'Gửi sang Notebook' : 'Send to Notebook'}</a><a class="btn" href="/?utm_source=backtest&utm_medium=report#free-chapter">${lang === 'vi' ? 'Chương học miễn phí' : 'Free chapter'}</a></div></div>
      <div class="rg"><div class="pane"><h3>${T('Equity curve')} <small>${fm(s.start)} → ${fm(s.end)}</small></h3>${svgLine(eqPts, 760, 230, '#3ddc97', s.start)}<h3 style="margin-top:8px">${T('Drawdown')}</h3>${svgLine(ddPts, 760, 110, '#f23645', 0)}</div>
        <div class="pane"><h3>${lang === 'vi' ? 'Chi tiết' : 'Details'}</h3><div class="kv">
          <span>${T('Avg win')}</span><b class="up">${fm(s.avgWin)}</b><span>${T('Avg loss')}</span><b class="dn">${fm(-s.avgLoss)}</b><span>${T('Payoff ratio')}</span><b>${s.payoff == null ? '–' : nf(2).format(s.payoff)}</b>
          <span>${T('Largest win')}</span><b class="up">${fm(s.best, 1)}</b><span>${T('Largest loss')}</span><b class="dn">${fm(s.worst, 1)}</b>
          <span>${T('Max wins in a row')}</span><b>${s.maxConsWins}</b><span>${T('Max losses in a row')}</span><b>${s.maxConsLosses}</b>
          <span>${T('Avg R')}</span><b class="${cls(s.avgR)}">${s.nR ? fr(s.avgR) : '–'}</b><span>${lang === 'vi' ? 'Tổng R' : 'Total R'}</span><b class="${cls(s.sumR)}">${s.nR ? fr(s.sumR) : '–'}</b>
          <span>SQN</span><b>${s.sqn == null ? '–' : nf(2).format(s.sqn)}</b><span>${T('Recovery factor')}</span><b>${s.recovery == null ? '–' : nf(2).format(s.recovery)}</b>
          <span>${T('Commissions')}</span><b>${fm(-s.comm)}</b><span>${T('Avg holding time')}</span><b>${s.n ? dur(s.avgHoldSec) : '–'}</b>
          <span>${lang === 'vi' ? 'Độ lệch chuẩn / lệnh' : 'Std dev per trade'}</span><b>${s.n > 1 ? fm(s.sd) : '–'}</b>
        </div>${mc ? `<h3 style="margin-top:14px">${T('Monte Carlo (1,000 reshuffles of your trades)')}</h3><div class="kv"><span>${lang === 'vi' ? 'Sụt giảm trung vị' : 'Median max drawdown'}</span><b>${fm(-mc.p50)}</b><span>${lang === 'vi' ? 'Sụt giảm 95%' : '95% worst max drawdown'}</span><b class="dn">${fm(-mc.p95)}</b><span>${lang === 'vi' ? 'Sụt giảm 99%' : '99% worst max drawdown'}</span><b class="dn">${fm(-mc.p99)}</b></div><p class="hint" style="margin-top:6px">${lang === 'vi' ? 'Cùng các lệnh này theo thứ tự khác có thể sụt giảm sâu hơn. Hãy chọn mức rủi ro chịu được mức 95%.' : 'The same trades in a different order can draw down deeper. Size so you can live with the 95% figure.'}</p>` : ''}</div></div>
      <div class="rg"><div class="pane"><h3>${T('By hour of entry')} <small>${lang === 'vi' ? 'giờ máy bạn' : 'your local time'}</small></h3>${svgBars(hrs, 760, 150)}</div><div class="pane"><h3>${T('R-multiple distribution')}</h3>${svgHist(bins, 380, 150)}</div></div>
      <div class="grid3" style="grid-template-columns:1fr 1fr 1fr">
        <div class="pane"><h3>${T('By weekday')}</h3>${svgBars(dow, 380, 140)}</div>
        <div class="pane"><h3>${T('Long vs short')}</h3><table class="t">${th}<tbody>${row(T('Long'), s.long)}${row(T('Short'), s.short)}</tbody></table><h3 style="margin-top:10px">${T('Exit reasons')}</h3><table class="t">${th}<tbody>${Object.entries(s.reasons).map(([kk, v]) => row(kk.toUpperCase(), v)).join('')}</tbody></table></div>
        <div class="pane"><h3>${T('By session')}</h3><table class="t">${th}<tbody>${s.sess.map(x => row(sessN[x.k], x)).join('')}</tbody></table>${(() => { const g = {}; for (const t of tr) { const st = (S.meta[t.id] || {}).s || '–'; (g[st] = g[st] || []).push(t); } const ent = Object.entries(g); return ent.length ? `<h3 style="margin-top:10px">${T('Setup')}</h3><table class="t">${th}<tbody>${ent.map(([kk, v]) => row(esc(kk), E.stats(v, 0))).join('')}</tbody></table>` : ''; })()}</div>
      </div>
      <div class="pane"><h3>${T('All trades')} <small>${s.n}</small></h3><div style="overflow:auto;max-height:420px"><table class="t"><thead><tr><th>#</th><th>${T('Side')}</th><th class="r">${T('Qty')}</th><th class="r">${T('Entry')}</th><th class="r">${T('Exit')}</th><th>${T('Reason')}</th><th class="r">${T('P&L')}</th><th class="r">R</th><th class="r">MAE</th><th class="r">MFE</th><th>${T('Opened')}</th><th>${T('Closed')}</th><th>${T('Setup')}</th><th>${T('Note')}</th></tr></thead><tbody>${tr.map((t, i) => `<tr><td class="mu">${i + 1}</td><td><span class="tag ${t.side}">${T(t.side === 'long' ? 'Buy' : 'Sell')}</span></td><td class="r num">${fq(t.qty)}</td><td class="r num">${fp(t.entry)}</td><td class="r num">${fp(t.exit)}</td><td>${t.reason.toUpperCase()}</td><td class="r num ${cls(t.pnl)}">${fm(t.pnl, 1)}</td><td class="r num ${cls(t.R)}">${fr(t.R)}</td><td class="r num">${fp(t.mae)}</td><td class="r num">${fp(t.mfe)}</td><td class="num">${dts(t.tIn)}</td><td class="num">${dts(t.tOut)}</td><td>${esc((S.meta[t.id] || {}).s || '')}</td><td>${esc((S.meta[t.id] || {}).n || '')}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="box cta"><h4>${lang === 'vi' ? 'Bước tiếp theo' : 'Next step'}</h4><p>${lang === 'vi' ? 'Đưa các lệnh backtest vào TradeWise Notebook như một tài khoản Backtest riêng, tách khỏi tài khoản thật. Ở đó bạn gắn lỗi, cảm xúc và so sánh với kết quả giao dịch thật.' : 'Put these trades into TradeWise Notebook as a separate Backtest account, kept apart from your live accounts. Tag mistakes and emotions there and compare with your live results.'}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn grn" data-act="send" style="width:auto">${T('Send to TradeWise Notebook')}</button><a class="btn" href="${esc(CFG.productUrl)}" style="width:auto">${lang === 'vi' ? 'Tìm hiểu về app' : 'About the app'}</a></div></div>
      <p class="hint">${T('Backtest results are hypothetical and do not include every real trading cost. Past performance does not guarantee future results. Not financial advice.')}</p>
    </div><div class="mf"><button class="btn" data-act="csv">${T('Export CSV')}</button><button class="btn" data-act="twcsv">${T('TradeWise CSV')}</button><button class="btn" data-act="print">${T('Print / PDF')}</button><button class="btn pri" data-close>${T('Close')}</button></div>`, true);
  }

  /* ---------------- export and app hand-off ---------------- */
  function download(name, text, type) {
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([text], { type: type || 'text/csv' }));
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000);
  }
  const cq = v => { v = String(v == null ? '' : v); return /[",\n\r]/.test(v) || /^[=+\-@]/.test(v) ? '"' + (/^[=+\-@]/.test(v) && !/^-?[\d.]+$/.test(v) ? "'" : '') + v.replace(/"/g, '""') + '"' : v; };
  const iso = t => new Date(t * 1000).toISOString().replace('.000Z', 'Z');
  const ymd = t => { const d = new Date(t * 1000), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
  const fileBase = () => ('tradewise-backtest-' + S.sym.s + '-' + S.sess.tf).replace(/[^A-Za-z0-9._-]/g, '');
  function exportCSV() {
    const tr = S.eng.trades.slice().sort((a, b) => a.tOut - b.tOut || a.id - b.id);
    const h = ['n', 'symbol', 'side', 'qty', 'entry', 'exit', 'entry_time_utc', 'exit_time_utc', 'reason', 'stop_loss', 'take_profit', 'gross_usd', 'commission_usd', 'pnl_usd', 'risk_usd', 'r_multiple', 'mae_price', 'mfe_price', 'bars', 'setup', 'note'];
    download(fileBase() + '.csv', [h.join(',')].concat(tr.map((t, i) => [i + 1, S.sym.s, t.side, t.qty, t.entry, t.exit, iso(t.tIn), iso(t.tOut), t.reason, t.sl == null ? '' : t.sl, t.tp == null ? '' : t.tp, rnd(t.gross, 2), rnd(t.comm, 2), rnd(t.pnl, 2), rnd(t.risk, 2), t.R == null ? '' : rnd(t.R, 3), t.mae, t.mfe, t.bars, (S.meta[t.id] || {}).s || '', (S.meta[t.id] || {}).n || ''].map(cq).join(','))).join('\n'));
  }
  const mktOf = () => SY.MARKET[S.sym.c] || 'Stocks';
  function noteOf(t) { const m = S.meta[t.id] || {}; return `${grade(t).plan ? 'Plan: '+grade(t).plan+(grade(t).mistake?' / '+grade(t).mistake:'')+' · ':''}Backtest ${S.sess.tf} · ${t.side === 'long' ? 'Buy' : 'Sell'} ${t.qty} @ ${t.entry} → ${t.exit} (${t.reason.toUpperCase()})${t.R != null ? ' · ' + rnd(t.R, 2) + 'R' : ''}${m.n ? ' · ' + m.n : ''}`.slice(0, 480); }
  function grade(t) { return (S.sess.grades68 || {})[t.id] || {}; }
  function exportTW() {
    const acct = ('Backtest · ' + S.sym.s).slice(0, 28), tr = S.eng.trades.slice().sort((a, b) => a.tOut - b.tOut || a.id - b.id);
    const rows = tr.map(t => [ymd(t.tOut), acct, S.sym.s, mktOf(), t.side === 'long' ? 'Long' : 'Short', (S.meta[t.id] || {}).s || '', '', grade(t).mistake || '', grade(t).plan || '', rnd(t.pnl, 2), rnd(t.risk, 2), noteOf(t)].map(cq).join(','));
    download(fileBase() + '-tradewise.csv', ['date,account,symbol,market,side,setup,emotion,mistakes,followed_plan,pnl,risk,note'].concat(rows).join('\n'));
  }
  function b64url(str) { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function sendToApp() {
    window.openNotebook73();
  }
  function package73(tr) {
    const pay = { v: 1, src: 'tradewise-backtest', name: ((Number.isInteger(S.sess.scenario)||S.sess.fromFree77?'[SIM] ':S.sess.csv?'[CSV] ':'[Replay] ')+S.sess.name).slice(0,60), sym: S.sym.s, mkt: mktOf(), tf: S.sess.tf, bal: S.eng.cfg.balance, sid: S.sess.id,
      trades: tr.map(t => ({ t: t.tOut, ti: t.tIn, side: t.side === 'long' ? 'Long' : 'Short', pnl: rnd(t.pnl, 2), risk: rnd(t.risk, 2), setup: ((S.meta[t.id] || {}).s || '').slice(0, 40), note: noteOf(t), k: t.id + '.' + t.tOut + '.' + rnd(t.qty, 8) })) };
    return CFG.appUrl+'#bt='+b64url(JSON.stringify(pay));
  }

  /* ---------------- indicators menu ---------------- */
  function openInd(btn) {
    closeDD();
    const r = btn.getBoundingClientRect(), dd = document.createElement('div');
    dd.className = 'dd'; dd.id = 'dd'; dd.style.top = (r.bottom + 6 + scrollY) + 'px'; dd.style.left = Math.max(8, Math.min(innerWidth - 250, r.left)) + 'px';
    const row = (k, label, num) => `<label><input type="checkbox" data-ind="${k}"${S.ind[k].on ? ' checked' : ''}> <span style="flex:1">${label}</span>${num ? `<input data-indn="${k}" value="${S.ind[k].n}" style="width:46px;background:var(--p2);border:1px solid var(--ln2);border-radius:5px;padding:2px 5px" inputmode="numeric">` : ''}</label>`;
    dd.innerHTML = `<div class="hint" style="padding:4px 8px">${T('Indicators on chart')}</div>${row('ema1', 'EMA', 1)}${row('ema2', 'EMA', 1)}${row('ema3', 'EMA', 1)}${row('sma', 'SMA', 1)}${row('bb', 'Bollinger Bands (2σ)', 1)}${row('vwap', 'VWAP (UTC day)')}${row('rsi', 'RSI', 1)}${row('vol', T('Volume'))}`;
    dd.innerHTML+='<hr>'+Object.entries(studies.spec).map(([k,[label,n]])=>row(k,label,n)).join('');
    const input=document.createElement('input');input.className='studySearch';input.type='search';
    input.placeholder=lang==='vi'?'Tìm chỉ báo…':'Search indicators…';input.setAttribute('aria-label',input.placeholder);
    input.oninput=()=>{for(const label of dd.querySelectorAll('label'))label.hidden=!label.textContent.toLowerCase().includes(input.value.trim().toLowerCase())};
    dd.prepend(input);
    document.body.appendChild(dd);
    dd.onchange = e => {
      const k = e.target.dataset.ind || e.target.dataset.indn; if (!k) return;
      if(e.target.dataset.ind){
        const osc=key=>key==='rsi'||studies.spec[key]?.[3];
        if(e.target.checked&&osc(k)&&Object.keys(S.ind).filter(x=>osc(x)&&S.ind[x].on).length>=2){
          e.target.checked=false;toast(lang==='vi'?'Tối đa hai ô chỉ báo phụ. Hãy tắt một ô.':'Two lower panes maximum. Turn one off first.');return
        }
        S.ind[k].on=e.target.checked;
      } else { const n = Math.round(+e.target.value); if (n >= 2 && n <= 500) S.ind[k].n = n; e.target.value=S.ind[k].n; }
      LS.set('twlab.ind', S.ind); buildIndicators(); legend(null);
    };
  }
  function closeDD() { const d = $('#dd'); if (d) d.remove(); }

  /* ---------------- chart clicks: pick prices, drawings ---------------- */
  function onChartClick(p) {
    if (!p || !p.point || !S.eng || (DR && DR.busy())) return;
    const price = cs.coordinateToPrice(p.point.y); if (!fin(price)) return;
    const px = rnd(price, PREC);
    if (S.pick) { $('#' + S.pick).value = px; setPick(null); renderTicket(); return; }
  }
  function hint(t) { const h = $('#pickHint'); h.hidden = !t; h.textContent = t || ''; }
  function setPick(id) { S.pick = id; for (const b of $$('[data-pick]')) b.setAttribute('aria-pressed', b.dataset.pick === id); if (id) setTool('', true); hint(id ? T('Click the chart to set the price') : ''); }
  function setTool(t, keepPick) { if (!keepPick && S.pick) setPick(null); if (DR && DR.tool() !== t) DR.setTool(t); if (!t && !S.pick) hint(''); }

  /* ---------------- modal / toast ---------------- */
  function modal(h, wide) { const m = $('#md'); $('#mc').className = 'mc' + (wide ? ' wide' : ''); $('#mc').innerHTML = h; m.hidden = false; $('#mc').scrollTop = 0; const f = $('#mc input, #mc button'); if (f) f.focus({ preventScroll: true }); }
  function closeModal() { $('#md').hidden = true; $('#mc').innerHTML = ''; }
  let toastT = 0;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2600); }
  function openHow() {
    modal(`<div class="mh"><h2>${T('How fills work')}</h2><button class="ib" data-close>✕</button></div><div class="mb" style="font-size:13px;line-height:1.6">${lang === 'vi' ? `
      <p><b>Lệnh thị trường</b> khớp ở giá đóng cửa của nến cuối cùng đang hiện, cộng trượt giá theo chiều bất lợi.</p>
      <p><b>Lệnh chờ, cắt lỗ và chốt lời</b> được kiểm tra từ nến kế tiếp. Mỗi nến được đi theo một đường: nến tăng mở → thấp → cao → đóng, nến giảm mở → cao → thấp → đóng.</p>
      <p><b>Gap:</b> nếu giá mở cửa đã vượt qua mức giá, lệnh khớp tại giá mở (lệnh giới hạn được giá tốt hơn, lệnh dừng chịu giá xấu hơn).</p>
      <p><b>Cắt lỗ và chốt lời cùng nằm trong một nến:</b> chế độ thận trọng luôn tính là cắt lỗ. Chế độ “theo đường đi của nến” lấy mức nào đến trước theo đường ở trên.</p>
      <p><b>Trượt giá</b> áp dụng cho lệnh thị trường, lệnh dừng và cắt lỗ; không áp dụng cho lệnh giới hạn và chốt lời. <b>Phí</b> tính cả lúc vào và lúc ra.</p>
      <p><b>Khung lớn hơn:</b> nến đang hình thành được dựng từ các nến nhỏ đã chạy qua, nên đổi khung không lộ giá tương lai.</p>
      <p><b>Lãi/lỗ tính bằng USD.</b> Forex: 1 lot = 100.000 đơn vị; cặp có USD đứng trước (USDJPY…) được quy đổi theo giá thoát. Vàng: 1 lot = 100 oz. Hợp đồng tương lai dùng đúng giá trị điểm của CME.</p>
      <p><b>Kiểm chứng:</b> bộ máy khớp lệnh được kiểm thử tự động bằng các ví dụ tính tay và đối chiếu với một bản cài đặt độc lập trên hàng chục nghìn lệnh ngẫu nhiên.</p>` : `
      <p><b>Market orders</b> fill at the close of the last visible bar, plus slippage against you.</p>
      <p><b>Pending orders, stop loss and take profit</b> are checked from the next bar. Each bar is walked along a path: a rising bar goes open → low → high → close, a falling bar open → high → low → close.</p>
      <p><b>Gaps:</b> if the open is already past a level, the order fills at the open (limit orders get the better price, stops the worse one).</p>
      <p><b>Stop loss and take profit inside the same bar:</b> conservative mode always counts the stop loss. “Follow the bar path” takes whichever level the path above reaches first.</p>
      <p><b>Slippage</b> applies to market orders, stop entries and stop losses, not to limit orders or take profits. <b>Commission</b> is charged on entry and on exit.</p>
      <p><b>Higher timeframes:</b> the forming candle is built only from the smaller bars already replayed, so switching timeframe never shows future prices.</p>
      <p><b>P&amp;L is in USD.</b> Forex: 1 lot = 100,000 units; pairs with USD first (USDJPY…) are converted at the exit price. Gold: 1 lot = 100 oz. Futures use the real CME point values.</p>
      <p><b>Verified:</b> the fill engine is tested automatically against hand-worked examples and cross-checked with an independent implementation on tens of thousands of random trades.</p>`}</div>`);
  }

  /* ---------------- timeframe pills ---------------- */
  function tfHelp76(t) {
    return lang==='vi' ? 'Mở phiên mới với dữ liệu 1m để xem '+t : 'Start a new 1m replay to view '+t;
  }
  function finer76(t) {
    pause();
    const prev=S.sess, vi=lang==='vi';
    const demo=prev.fromFree77||prev.symS==='DEMO' && /^DEMO · (Fictional prices|Giá giả lập)$/.test(prev.csv||'');
    const needCSV=prev.csv&&!demo;
    const reason=vi ? 'Nến gốc '+prev.tf+' không thể ghép chính xác thành nến '+t+'. ' : 'The '+prev.tf+' bars cannot produce accurate '+t+' candles. ';
    const next=demo ? (vi?'Mở phiên ALPHA giả lập riêng với nến 1m.':'Start a separate simulated ALPHA replay with 1m bars.') :
      needCSV ? (vi?'Chọn CSV nến 1m cho cùng mã.':'Choose a 1m CSV for the same symbol.') :
      (vi?'Mở phiên mới cho cùng mã với dữ liệu 1m. Kiểm tra ngày bắt đầu theo dữ liệu có sẵn.':'Start a 1m replay for this market. Check the start date against available history.');
    const saved=saveNow()&&!prev.csvBig;
    modal(`<div class="mh"><h2>${esc(prev.symS)} · ${esc(prev.tf)} → ${t}</h2><button class="ib" data-close>×</button></div>
    <div class="mb"><p>${esc(reason+next)}</p><p class="hint" style="margin-top:10px">${saved?(vi?'Phiên cũ nằm trong Phiên đã lưu. Lệnh không chuyển sang phiên mới.':'The original replay and its trades remain in Sessions.'):(vi?'Không lưu được phiên hiện tại. Xuất dữ liệu trước khi chuyển.':'Cannot save this session. Export your data before switching.')}</p></div>
    <div class="mf"><button class="btn" data-close>${T('Cancel')}</button>${saved?'<button class="btn pri" id="tfStart76">'+(demo?(vi?'Mở demo ':'Open demo ')+t:needCSV?T('Upload CSV'):T('New session'))+'</button>':''}</div>`);
    if(!saved)return;
    $('#tfStart76').onclick=()=>{
      closeModal();
      if(demo){const a=practice68();a.dtf=t;setTool('');begin(a);return}
      openNew({symS:needCSV?'BTCUSDT':prev.symS,tf:'1m',display76:t,cfg:prev.cfg,start:needCSV?undefined:prev.start,blind:prev.blind});
      if(needCSV)$('#nCls [data-c="CSV"]').click();
    };
  }
  function renderTfs() {
    const base = S.sess ? tfSec(S.sess.tf) : 60, off = t => tfSec(t) < base || tfSec(t) % base;
    const shown = TFS.filter(t => favTf.includes(t) || t === S.dtf);
    $('#tfs').innerHTML = shown.map(t => `<button data-tf="${t}" aria-pressed="${t === S.dtf}"${off(t) ? ' title="' + tfHelp76(t) + '"' : ''}>${t}</button>`).join('') +
      `<button class="tfm" id="tfMore" title="${T('All timeframes')}" aria-label="${T('All timeframes')}">▾</button>`;
  }
  function openTfMenu(btn) {
    closeDD(); const base = S.sess ? tfSec(S.sess.tf) : 60, r = btn.getBoundingClientRect();
    const grp = [['Minutes', TFS.filter(t => /m$/.test(t))], ['Hours', TFS.filter(t => /h$/.test(t))], ['Days', TFS.filter(t => /[DW]$/.test(t))]];
    const d = document.createElement('div'); d.id = 'dd'; d.className = 'dd tfdd';
    d.innerHTML = grp.map(([g, l]) => `<div class="ddh">${T(g)}</div>` + l.map(t => { const dis = tfSec(t) < base || tfSec(t) % base;
      return `<div class="tfr${t === S.dtf ? ' on' : ''}"><button data-tf="${t}"${dis ? ' title="'+tfHelp76(t)+'"' : ''}>${t}</button><button class="star${favTf.includes(t) ? ' on' : ''}" data-fav="${t}" title="${T('Add to favourites')}">★</button></div>`; }).join('')).join('') +
      `<p class="ddn">${T('Replay timeframe')}: <b>${esc(S.sess ? S.sess.tf : '')}</b>. ${T('Lower timeframes need a new session.')}</p>`;
    d.style.left = Math.max(8, Math.min(window.innerWidth - 220, r.left)) + 'px'; d.style.top = (r.bottom + 6 + scrollY) + 'px';
    document.body.appendChild(d);
    d.onclick = e => { e.stopPropagation(); const f = e.target.closest('[data-fav]');
      if (f) { const t = f.dataset.fav; favTf = favTf.includes(t) ? favTf.filter(x => x !== t) : TFS.filter(x => favTf.includes(x) || x === t); LS.set('twlab.favtf', favTf); renderTfs(); openTfMenu($('#tfMore')); return; }
      const b = e.target.closest('button[data-tf]'); if (!b || b.disabled) return; closeDD(); setDtf(b.dataset.tf); };
  }
  function setDtf(t) {
    if (!S.sess || !S.eng || !TFS.includes(t)) return;
    if(tfSec(t)%tfSec(S.sess.tf)!==0)return finer76(t);
    S.dtf = t; renderTfs(); rebuildDisp(); drawLines(); chart.timeScale().scrollToRealTime(); saveSoon(); }

  /* ---------------- chart type, settings, screenshot ---------------- */
  function openTypeMenu(btn) {
    closeDD(); const r = btn.getBoundingClientRect(), d = document.createElement('div'); d.id = 'dd'; d.className = 'dd';
    d.innerHTML = CTYPES.map(([k, l]) => `<button class="ddi${CS.type === k ? ' on' : ''}" data-ct="${k}">${ctIcon(k)}<span>${T(l)}</span></button>`).join('');
    d.style.left = Math.max(8, r.left) + 'px'; d.style.top = (r.bottom + 6 + scrollY) + 'px'; document.body.appendChild(d);
    d.onclick = e => { e.stopPropagation(); const b = e.target.closest('[data-ct]'); if (!b) return; closeDD(); setCS({ type: b.dataset.ct }); };
  }
  function ctIcon(k) { const P = { candles: '<path d="M5 3v14M3 6h4v7H3zM14 2v15M12 5h4v6h-4z"/>', hollow: '<path d="M5 3v14M14 2v15"/><rect x="3" y="6" width="4" height="7" fill="none"/><rect x="12" y="5" width="4" height="6"/>',
    ha: '<path d="M5 4v12M3 7h4v6H3zM14 3v13M12 5h4v5h-4z"/><path d="M2 18h16" stroke-dasharray="2 2"/>', bars: '<path d="M5 3v14M2 6h3M5 13h3M14 2v15M11 11h3M14 5h3"/>',
    line: '<path d="M2 15l5-6 4 3 7-8"/>', area: '<path d="M2 15l5-6 4 3 7-8v14H2z" fill="currentColor" opacity=".3"/><path d="M2 15l5-6 4 3 7-8"/>' };
    return `<svg viewBox="0 0 20 20" class="ico">${P[k] || P.candles}</svg>`; }
  function setCS(ch) {
    const old = CS.type; Object.assign(CS, ch); LS.set('twlab.cs', CS);
    const rebuild = ['type', 'up', 'dn', 'body', 'border', 'wick', 'lastLbl'].some(k => k in ch);
    if (rebuild) { makeMain(); refreshAlert(); if (S.sess) { rebuildDisp(); drawLines(); } }
    else { drawLines(); drawMarkers(); }
    applyCS(); legend(null); $('#bType').innerHTML = ctIcon(CS.type);
    if (old !== CS.type && !$('#md').hidden) openSettings('sym');
  }
  function openSettings(tab) {
    tab = tab || 'sym';
    const tabs = [['sym', 'Symbol'], ['status', 'Status line'], ['scales', 'Scales'], ['canvas', 'Canvas'], ['trading', 'Trading']];
    const ck = (k, l) => `<label class="chk"><input type="checkbox" data-cs="${k}"${CS[k] ? ' checked' : ''}> <span>${T(l)}</span></label>`;
    const body = {
      sym: `<div class="fld"><label>${T('Chart type')}</label><div class="inp"><select data-cs="type">${CTYPES.map(([k, l]) => `<option value="${k}"${CS.type === k ? ' selected' : ''}>${T(l)}</option>`).join('')}</select></div></div>
        <div class="grid2"><div class="fld"><label>${T('Up color')}</label><div class="inp"><input type="color" data-cs="up" value="${CS.up}"></div></div><div class="fld"><label>${T('Down color')}</label><div class="inp"><input type="color" data-cs="dn" value="${CS.dn}"></div></div></div>
        ${ck('body', 'Body')}${ck('border', 'Borders')}${ck('wick', 'Wick')}${ck('lastLbl', 'Last price line and label')}`,
      status: `${ck('ohlc', 'Open, high, low, close values')}${ck('indVals', 'Indicator values')}${ck('wm', 'Symbol watermark')}`,
      scales: `<div class="fld"><label>${T('Price scale')}</label><div class="inp"><select data-cs="scale"><option value="0"${CS.scale === 0 ? ' selected' : ''}>${T('Regular')}</option><option value="1"${CS.scale === 1 ? ' selected' : ''}>${T('Logarithmic')}</option><option value="2"${CS.scale === 2 ? ' selected' : ''}>${T('Percent')}</option><option value="3"${CS.scale === 3 ? ' selected' : ''}>${T('Indexed to 100')}</option></select></div></div>
        <div class="fld"><label>${T('Time zone')}</label><p class="hint">${T('Set in New session or by clicking the replay clock.')}</p></div>`,
      canvas: `${ck('grid', 'Grid lines')}<div class="fld"><label>${T('Crosshair')}</label><div class="inp"><select data-cs="xhair"><option value="0"${CS.xhair === 0 ? ' selected' : ''}>${T('Free')}</option><option value="1"${CS.xhair === 1 ? ' selected' : ''}>${T('Snap to candles (magnet)')}</option></select></div></div>
        <p class="hint">${T('Light or dark: use the theme button at the top right.')}</p>`,
      trading: `${ck('posLines', 'Positions and orders on the chart')}${ck('marks', 'Trade entry and exit markers')}`
    };
    modal(`<div class="mh"><h2>${T('Chart settings')}</h2><button class="ib" data-close aria-label="${T('Close')}">✕</button></div>
      <div class="mb setw"><nav class="stabs">${tabs.map(([k, l]) => `<button data-stab="${k}" aria-pressed="${k === tab}">${T(l)}</button>`).join('')}</nav><div class="spane">${body[tab]}</div></div>
      <div class="mf"><button class="btn" id="csReset">${T('Reset to default')}</button><button class="btn pri" data-close>${T('Done')}</button></div>`);
    const mc = $('#mc');
    mc.onclick = e => { const t = e.target.closest('[data-stab]'); if (t) openSettings(t.dataset.stab); if (e.target.id === 'csReset') { for (const k of Object.keys(CS)) delete CS[k]; setCS(Object.assign({}, CS_DEF)); openSettings(tab); } };
    mc.onchange = e => { const el = e.target, k = el.dataset.cs; if (!k) return; const v = el.type === 'checkbox' ? el.checked : /^(scale|xhair)$/.test(k) ? +el.value : el.value; setCS({ [k]: v }); };
  }
  function shot() {
    if (!chart) return;
    const c = chart.takeScreenshot(true), out = document.createElement('canvas'), ctx = out.getContext('2d');
    out.width = c.width; out.height = c.height + 34;
    ctx.fillStyle = css('--bg') || '#000'; ctx.fillRect(0, 0, out.width, out.height); ctx.drawImage(c, 0, 0);
    ctx.fillStyle = css('--mu') || '#888'; ctx.font = '600 14px ' + FONT; ctx.textBaseline = 'middle';
    ctx.fillText(`${S.sym ? S.sym.s : ''} · ${S.dtf || ''}`, 12, c.height + 17);
    ctx.textAlign = 'right'; ctx.fillText('TradeWise Backtest · jointradewise.com/backtest', out.width - 12, c.height + 17);
    const a = document.createElement('a'); a.download = `TradeWise-${S.sym ? S.sym.s : 'chart'}-${S.dtf || ''}.png`; a.href = out.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
    toast(T('Chart image saved'));
  }
  function toggleFull() { const d = document; if (d.fullscreenElement) d.exitFullscreen && d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => toast(T('Full screen is not available here'))); }
  /* A long/short drawing fills the order ticket; it never places the order by itself. */
  function toTicket(x) {
    if (!S.eng) return;
    window.ticket72?.('ticket');$('#ticket').click(); S.side = x.side; const last = S.eng.last.c, L = x.side === 'long';
    const nearMkt = Math.abs(x.entry - last) / last < 0.0005;
    S.otype = nearMkt ? 'market' : (L ? x.entry < last : x.entry > last) ? 'limit' : 'stop';
    for (const id of ['oSide', 'oType']) for (const b of $$('#' + id + ' button')) b.setAttribute('aria-pressed', b.dataset.v === (id === 'oSide' ? S.side : S.otype));
    $('#oPrice').value = S.otype === 'market' ? '' : x.entry; $('#oSL').value = x.sl; $('#oTP').value = x.tp;
    renderTicket(); toast(T('Order ticket filled. Check it, then place the order.'));
    const pn = $('#pn'); if (pn && pn.scrollIntoView) pn.scrollIntoView({ block: 'nearest' });
  }

  /* ---------------- events ---------------- */
  function bind() {
    $('#alertForm').onsubmit=e=>{
      e.preventDefault(); if(!S.eng||!S.sess)return
      const level=Number($('#alertPrice').value);
      if(!Number.isFinite(level)||level<=0)return
      S.sess.alertLevel=level;refreshAlert();saveSoon();$('#alertPrice').value='';
    }
    $('#alertRemove').onclick=()=>{if(S.sess){delete S.sess.alertLevel;refreshAlert();saveSoon()}}
    
    $('#speed').innerHTML = SPEEDS.map(([v, l]) => `<option value="${v}"${v === S.speed ? ' selected' : ''}>${l}</option>`).join('');
    $('#speed').onchange = e => { S.speed = +e.target.value; LS.set('twlab.speed', S.speed); };
    $('#oSetup').innerHTML = `<option value="">–</option>` + SETUPS.map(s => `<option>${s}</option>`).join('');
    $('#bPlay').onclick = () => S.playing ? pause() : play();
    $('#bStep').onclick = () => { pause(); step(1); };
    $('#bStepD').onclick = () => { pause(); step(1, true); };
    $('#tfs').onclick = e => { if (e.target.closest('#tfMore')) { e.stopPropagation(); if ($('#dd')) closeDD(); else openTfMenu(e.target.closest('#tfMore')); return; }
      const b = e.target.closest('button[data-tf]'); if (!b || b.disabled || !S.sess) return; setDtf(b.dataset.tf); };
    $('#bType').innerHTML = ctIcon(CS.type);
    $('#bType').onclick = e => { e.stopPropagation(); if ($('#dd')) closeDD(); else openTypeMenu(e.currentTarget); };
    $('#bSet').onclick = () => openSettings();
    $('#bShot').onclick = shot;
    $('#bFull').onclick = toggleFull;
    $('#bUndo').onclick = () => DR.undo(); $('#bRedo').onclick = () => DR.redo();
    $('#symBtn').onclick = () => openNew();
    $('#bNew').onclick = () => openNew();
    $('#bSess').onclick = openSessions;
    $('#bStats').onclick = openStats; $('#bStats2').onclick = openStats;
    $('#bSend').onclick = sendToApp;
    $('#bHow').onclick = e => { e.preventDefault(); openHow(); };
    $('#bInd').onclick = e => { e.stopPropagation(); if ($('#dd')) closeDD(); else openInd(e.currentTarget); };
    document.addEventListener('click', e => { if ($('#dd') && !e.target.closest('#dd')) closeDD(); });
    $('#bLang').onclick = () => { lang = lang === 'vi' ? 'en' : 'vi'; LS.set('twlab.lang', lang); applyLang(); renderTicket(); renderTables(); renderKpis(); window.paintLab?.(); legend(null); };
    $('#clock').onclick = () => { if (!S.sess) return;
      if (isBlind()) { if (!confirm(T('Reveal the dates for this session? Blind mode turns off.'))) return; S.sess.blind = false; saveNow(); renderKpis(); renderTables(); chart.timeScale().applyOptions({ tickMarkFormatter: tickFmt }); return; }
      const b = S.eng && S.eng.last; openNew({ symS: S.sess.csv ? 'BTCUSDT' : S.sess.symS, tf: S.sess.tf, cfg: S.sess.cfg, start: b ? b.t + tfSec(S.sess.tf) : S.sess.start }); };
    $('#bTheme').onclick = () => { S.theme = S.theme === 'light' ? 'dark' : 'light'; try { localStorage.setItem('twlab.theme72', S.theme); } catch (e) {} applyTheme(); };
    $('#bCloseAll').onclick = () => { if (!S.eng || !S.eng.pos.length) return; S.eng.closeAll('manual'); afterChange(true); };
    $('#bFit').onclick = () => chart.timeScale().scrollToRealTime();
    const seg = (id, key) => { $('#' + id).onclick = e => { const b = e.target.closest('button'); if (!b) return; const was=S[key],before=refPrice(); S[key] = b.dataset.v;
      if (key === 'smode') $('#oSize').value = S.smode === 'risk' ? '1' : S.smode === 'usd' ? '100' : String(S.eng ? S.eng.cfg.lotStep : 1);
      if(key==='otype'&&S.eng&&S.otype!=='market'&&(!$('#oPrice').value||S.otype!==was)) {
        const sign=(S.otype==='limit')===(S.side==='long')?-1:1;
        $('#oPrice').value=rnd(S.eng.last.c+sign*10*S.sym.pip,PREC)
      }
      if(key==='otype'&&was!==S.otype&&fin(before)&&fin(refPrice())) for(const id of ['oSL','oTP']){const x=val(id);if(fin(x))$('#'+id).value=rnd(x+refPrice()-before,PREC)}
      renderTicket(); }; };
    $('#oSide').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.v === S.side || !S.eng || !S.eng.last) return;   // keep TP/SL distance when the side flips
      const c = S.eng.last.c; if(S.otype!=='market'&&fin(val('oPrice')))$('#oPrice').value=rnd(2*c-val('oPrice'),PREC); for (const f of ['oSL', 'oTP']) { const v = val(f); if (v != null) $('#' + f).value = rnd(2 * c - v, PREC); } }, true);
    seg('oSide', 'side'); seg('oType', 'otype'); $('#oSizeMode').onchange=e=>{
      S.smode=e.target.value;$('#oSize').value=({qty:S.eng?.cfg.lotStep||1,bal:10,cash:1000,usd:100,risk:1})[S.smode];renderTicket()
    };
    $('#offset70').oninput=e=>{
      if(!S.eng)return
      const n=val('offset70'),sign=(S.otype==='limit')===(S.side==='long')?-1:1
      $('#oPrice').value=fin(n)&&n>=0?rnd(S.eng.last.c+sign*n*S.sym.pip,PREC):''
      renderTicket()
    }
    $('#offset70').onblur=renderTicket
    for(const k of ['tp','sl'])$('#'+k+'Mode').onchange=renderTicket
    $('#clear70').onclick=()=>{$('#oSL').value=$('#oTP').value='';setPick(null);renderTicket()}
    
    $('#qBuy').onclick = () => quickTrade('long'); $('#qSell').onclick = () => quickTrade('short');
    $('#qQty').onchange = () => { const v = val('qQty'); if (S.sym && fin(v) && v > 0) LS.set('twlab.qqty.' + S.sym.s, v); };
    $('#qQty').onkeydown = e => e.stopPropagation();
    $('#cTP').onchange = e => toggleLevel('oTP', e.target.checked); $('#cSL').onchange = e => toggleLevel('oSL', e.target.checked);
    for (const x of $$('.xi')) { x.oninput = () => fromAux(x); x.onblur = () => renderTicket(); }
    for (const b of $$('.stp')) b.onclick = () => { const st = S.smode === 'qty' ? (S.eng ? S.eng.cfg.lotStep : 1) : ['risk','bal'].includes(S.smode) ? 0.25 : 10, v = (val('oSize') || 0) + (+b.dataset.step) * st;
      $('#oSize').value = String(Math.max(0, rnd(v, 8))); renderTicket(); };
    for (const id of ['oPrice', 'oSL', 'oTP', 'oSize']) $('#' + id).oninput = renderTicket;
    for (const b of $$('[data-pick]')) b.onclick = () => setPick(S.pick === b.dataset.pick ? null : b.dataset.pick);
    $('#rrChips').onclick = e => { const b = e.target.closest('button'); if (b) setRR(+b.dataset.rr); };
    $('#oGo').onclick = placeOrder;
    $$('.tabs [role=tab]').forEach(b => { b.onclick = () => { S.tab = b.dataset.tab; renderTables(); }; });
    $('#tbl').onclick = e => {
      const b = e.target.closest('button'); if (!b || !S.eng) return; const d = b.dataset;
      if (d.close) S.eng.closePos(+d.close);
      else if (d.half) { const p = S.eng.pos.find(x => x.id === +d.half); if (p) { const q = S.eng.floorQty(p.qty / 2); if (q > 0) S.eng.closePos(p.id, q); else toast('Size too small to split'); } }
      else if (d.be) { const r = S.eng.breakeven(+d.be); if (r.err) toast(T(r.err)); }
      else if (d.cancel) S.eng.cancel(+d.cancel);
      else return;
      afterChange(true);
    };
    $('#tbl').addEventListener('change', e => {
      const d = e.target.dataset, id = +(d.sl || d.tp); if (!id || !S.eng) return;
      const p = S.eng.pos.find(x => x.id === id); if (!p) return;
      const v = e.target.value.trim() === '' ? null : +e.target.value.replace(',', '.');
      const r = S.eng.modify(id, d.sl ? v : p.sl, d.tp ? v : p.tp);
      if (r.err) toast(T(r.err));
      e.target.blur(); afterChange(true);
    });
    $('#md').onclick = e => {
      const old=e.target.closest('[data-old77]')
      if(old){
       try{const session=JSON.parse(localStorage.getItem('twbt1.s.'+old.dataset.old77));if(session){closeModal();begin(session);return}}catch{}
       toast('Session unavailable');return
      }
      if (e.target === $('#md') || e.target.closest('[data-close]')) { closeModal(); return; }
      const b = e.target.closest('[data-act],[data-res],[data-delsess]'); if (!b) return;
      if (b.dataset.res) resume(b.dataset.res);
      else if (b.dataset.delsess) { const id = b.dataset.delsess; if(id===S.sess?.id){toast(lang==='vi'?'Mở phiên khác trước khi xóa':'Switch sessions before deleting the active one');return} if (!confirm(lang === 'vi' ? 'Xóa phiên này?' : 'Delete this session?')) return; vault80(id,'delete').catch(()=>{});LS.del('twbt1.s.' + id); LS.set(IDX, LS.get(IDX, []).filter(x => x.id !== id)); openSessions(); }
      else if (b.dataset.act === 'csv') exportCSV(); else if (b.dataset.act === 'twcsv') exportTW(); else if (b.dataset.act === 'print') window.print();
      else if (b.dataset.act === 'send') sendToApp(); else if (b.dataset.act === 'new') openNew();
    };
    $('#ovl').onclick = e => {
      if(e.target.closest('[data-act=csv78]')){openNew();const x=SY.find(S.retry?.symS);if(x?.src==='api'){$('#nCls [data-c='+x.c+']').click();$('#nList [data-s='+x.s+']')?.click();return}$('#nCls [data-c="CSV"]').click();return}
      if(e.target.closest('[data-act=td]')&&S.retry){const {symS,tf,start,cfg,blind}=S.retry;begin({id:newId(),created:Date.now(),symS,tf,start,cfg,blind,draws:[],meta:{},feed78:'td',name:symS+' '+tf+' · Twelve Data'});return}
       if(e.target.closest('[data-act=demo]')){begin(practice68());return} if (e.target.closest('[data-act=new]')) openNew(); else if (e.target.closest('[data-act=retry]') && S.retry) begin(S.retry); };
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !$('#md').hidden) { closeModal(); return; }
      if ($('#md').hidden && DR && DR.key(e)) return;
      if (e.key === 'Escape') { setPick(null); setTool(''); closeDD(); return; }
      if (e.target.closest('input,select,textarea') || !$('#md').hidden || !S.eng) return;
      if (e.code === 'Space') { e.preventDefault(); S.playing ? pause() : play(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); pause(); step(1, e.shiftKey); }
    });
    window.addEventListener('beforeunload', () => { if (S.sess) saveNow(); });
  }
  function applyTheme() { document.body.classList.toggle('light', S.theme === 'light'); document.documentElement.setAttribute('data-theme', S.theme); if (chart) chart.applyOptions(chartTheme()); $('meta[name=theme-color]').setAttribute('content', css('--bg')); }

  /* ---------------- boot ---------------- */
  function boot() {
    if (!LC || !E || !SY || !D || !window.TWDraw) { document.body.innerHTML = '<p style="padding:20px">Could not load the backtest scripts. Reload the page.</p>'; return; }
    OFF = offOf(TZ); applyTheme(); applyLang(); initChart(); bind(); renderTfs(); renderTicket();
    let last = LS.get('twbt1.last', null), s = last && LS.get('twbt1.s.' + last, null);
    if(profile77.tier==='pro'&&new URLSearchParams(location.search).has('continue')){
      history.replaceState(null,'',location.pathname);
      try{
       const f=prefix77+'free.twbt1.',id=JSON.parse(localStorage.getItem(f+'last'));
       const old=id&&JSON.parse(localStorage.getItem(f+'s.'+id));
       if(old?.csvBars&&!LS.get('twbt1.s.'+id,null)){delete old.scenario;old.fromFree77=true;s=old}
      }catch{}
    }
    if(new URLSearchParams(location.search).get('demo')==='1'){
      const url=new URL(location.href);url.searchParams.delete('demo')
      try{history.replaceState(history.state,'',url.href)}catch{}
      begin(practice68())
    } else if (s && !(s.csv && !s.csvBars&&!s.local80)) begin(s);
    else begin(practice68());
  }
  window.TWBT_UI = { chart71:{series:()=>cs,price:v=>rnd(v,PREC),fp,toast,renderTicket,afterChange,refPrice,preview,setTool,setPick,T}, practice68, LS, S, saveNow, saveSoon, pause, step, openStats, package73, sendToApp, begin, exportTW, chart: () => chart, draw: () => DR, CS, setCS, setDtf, openSettings, openTfMenu };   // used by tests
  boot();
})();
