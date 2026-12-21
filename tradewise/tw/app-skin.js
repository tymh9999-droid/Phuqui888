/* TradeWise skin for app.jointradewise.com/tradewise-app/: logo, theme + language toggles, reveals, spotlight, count-ups. */
(()=>{
const $=s=>document.querySelector(s),root=document.documentElement;
/* header */
const brand=$('.nav .brand');
if(brand&&!brand.querySelector('.twmk')){const mk=document.createElement('span');mk.className='twmk';mk.innerHTML='<svg class="twlogo" viewBox="0 0 155 200" aria-hidden="true"><g fill="currentColor"><rect x="7" y="118.6" width="37" height="0.7"/><rect x="7" y="122.5" width="37" height="0.8"/><rect x="7" y="126.4" width="37" height="0.9"/><rect x="7" y="130.3" width="37" height="1.0"/><rect x="7" y="134.2" width="37" height="1.1"/><rect x="7" y="138.1" width="37" height="1.3"/><rect x="7" y="142.0" width="37" height="1.4"/><rect x="7" y="145.9" width="37" height="1.5"/><rect x="7" y="149.8" width="37" height="1.6"/><rect x="7" y="153.7" width="37" height="1.7"/><rect x="7" y="157.6" width="37" height="1.8"/><rect x="7" y="161.5" width="37" height="1.9"/><rect x="7" y="165.4" width="37" height="2.0"/><rect x="7" y="169.3" width="37" height="2.1"/><rect x="7" y="173.2" width="37" height="2.2"/><rect x="7" y="177.0" width="37" height="2.4"/><rect x="7" y="180.9" width="37" height="2.5"/><rect x="7" y="184.8" width="37" height="2.6"/><rect x="7" y="188.7" width="37" height="2.7"/><rect x="7" y="192.6" width="37" height="2.8"/><rect x="59" y="46" width="37" height="108"/><rect x="111" y="8.6" width="37" height="0.7"/><rect x="111" y="12.4" width="37" height="0.8"/><rect x="111" y="16.3" width="37" height="0.9"/><rect x="111" y="20.1" width="37" height="1.0"/><rect x="111" y="24.0" width="37" height="1.1"/><rect x="111" y="27.8" width="37" height="1.3"/><rect x="111" y="31.7" width="37" height="1.4"/><rect x="111" y="35.5" width="37" height="1.5"/><rect x="111" y="39.4" width="37" height="1.6"/><rect x="111" y="43.2" width="37" height="1.7"/><rect x="111" y="47.0" width="37" height="1.8"/><rect x="111" y="50.9" width="37" height="1.9"/><rect x="111" y="54.7" width="37" height="2.0"/><rect x="111" y="58.6" width="37" height="2.1"/><rect x="111" y="62.4" width="37" height="2.2"/><rect x="111" y="66.3" width="37" height="2.4"/><rect x="111" y="70.1" width="37" height="2.5"/><rect x="111" y="74.0" width="37" height="2.6"/><rect x="111" y="77.8" width="37" height="2.7"/><rect x="111" y="81.6" width="37" height="2.8"/></g></svg>';brand.prepend(mk)}
const links=$('.nav .links');
if(links&&!links.querySelector('[href$="/backtest/"]')){const a=document.createElement('a');a.href='https://jointradewise.com/backtest/';a.textContent='Backtest';const app=links.querySelector('[href="/tradewise-app/"]');app?app.after(a):links.append(a)}
const cta=$('.nav .w>.btn');
if(cta&&!$('.twr')){const r=document.createElement('div');r.className='twr';
  r.innerHTML='<button class="twb" id="twThm" aria-label="Toggle light/dark mode"><svg class="moon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button><button class="twb lg" id="twLng" data-notr><span>VI</span></button>';
  cta.before(r)}
const tm=document.querySelector('meta[name=theme-color]');
const setThemeColor=()=>{if(tm)tm.content=root.getAttribute('data-theme')==='light'?'#f5f5f3':'#0b0b0b'};setThemeColor();
$('#twThm').onclick=()=>{const t=root.getAttribute('data-theme')==='light'?'dark':'light';root.setAttribute('data-theme',t);try{localStorage.setItem('tw-theme',t)}catch(e){}setThemeColor()};
/* reveals */
const rv=[...document.querySelectorAll('.hero .w>div>*, .stage, .head, .card, .st, .shots, .plan, .faq details, .final>*, .band h2')];
const seen=new Set();rv.forEach(e=>{if(seen.has(e))return;seen.add(e);e.classList.add('twrv');const sib=[...e.parentElement.children].indexOf(e);e.style.setProperty('--d',Math.min(sib,6)*0.07+'s')});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -5% 0px'});
seen.forEach(e=>io.observe(e));
/* spotlight */
document.querySelectorAll('.card,.plan').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')}));
/* count-ups */
document.querySelectorAll('.facts b').forEach(b=>{const to=parseInt(b.textContent,10);if(!(to>0))return;b.textContent='0';
  const o=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;o.disconnect();const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/1400);b.textContent=Math.round(to*(1-Math.pow(1-k,4)));if(k<1)requestAnimationFrame(f)})(t0)});o.observe(b)});
/* i18n: EN (source) <-> VI */
const SRC='en',KEY='tw-lang';
const D={
'TradeWise App: trading journal and risk calculators in your pocket':'TradeWise App: nhật ký giao dịch và máy tính rủi ro trong túi bạn',
'Home':'Trang chủ','Tools':'Công cụ','App':'App','Markets':'Thị trường','Shop':'Cửa hàng','Learn':'Bài học','Academy':'Academy','Open app':'Mở app',
'New · Free to start':'Mới · Bắt đầu miễn phí','Your trading notebook, in your pocket.':'Sổ tay giao dịch, nằm gọn trong túi bạn.',
'Size every trade correctly, log it in seconds and see exactly where your money is made and lost. Built for stocks, crypto, forex and futures traders who want discipline, not signals.':'Tính đúng khối lượng mọi lệnh, ghi nhật ký trong vài giây và thấy rõ tiền của bạn sinh ra và mất đi ở đâu. Dành cho trader cổ phiếu, crypto, forex và futures muốn kỷ luật, không cần tín hiệu.',
'Open the free app →':'Mở app miễn phí →','Get Pro · $9.99 / year':'Mua Pro · $9.99 / năm',
"No sign-up. Works in your phone's browser, add it to your home screen. Your data stays on your device.":'Không cần đăng ký. Chạy trên trình duyệt điện thoại, thêm vào màn hình chính. Dữ liệu nằm trên máy của bạn.',
'calculators':'máy tính','lessons':'bài học','signals or hype':'tín hiệu hay thổi phồng',
"Most accounts don't die from bad entries. They die from bad habits.":'Phần lớn tài khoản không cháy vì điểm vào tệ. Chúng cháy vì thói quen xấu.',
'Oversized positions, revenge trades and no record of what works. TradeWise App is built to stop each one before it costs you.':'Vào lệnh quá lớn, gỡ lệnh trả thù và không ghi lại điều gì hiệu quả. TradeWise App chặn từng thói quen đó trước khi bạn phải trả giá.',
'Exact size before every click':'Đúng khối lượng trước mỗi lần bấm',
'Enter entry and stop, get shares, units, lots or contracts for your risk %. Futures presets for MNQ, MES, NQ, ES, MGC and more.':'Nhập giá vào và stop, nhận ngay số cổ phiếu, đơn vị, lot hoặc hợp đồng theo % rủi ro. Có sẵn cấu hình futures cho MNQ, MES, NQ, ES, MGC và nhiều mã khác.',
'A guard that says stop':'Người gác cổng biết nói dừng',
'Daily loss limit, max trades and an automatic cool-down after losses in a row. The Trade gate locks when you hit a limit.':'Giới hạn lỗ ngày, số lệnh tối đa và tự động nghỉ sau chuỗi thua. Cổng giao dịch khoá lại khi bạn chạm giới hạn.',
'See where money leaks':'Thấy tiền rò rỉ ở đâu',
'Win rate, expectancy, P&L calendar, TradeWise Score, plus the real cost of FOMO, moved stops and broken rules.':'Winrate, kỳ vọng, lịch lãi lỗ, TradeWise Score, cùng cái giá thật của FOMO, dời stop và phá luật.',
'Learn while you trade':'Vừa giao dịch vừa học',
'Short lessons on risk, probability and psychology, plus 8 Full Context Trading lessons in Pro.':'Bài học ngắn về rủi ro, xác suất và tâm lý, thêm 8 bài Full Context Trading trong bản Pro.',
'How to use it: one routine, every trade.':'Cách dùng: một quy trình, cho mọi lệnh.',
'Two minutes per trade is all it takes. The habit is what makes you better.':'Chỉ hai phút mỗi lệnh. Chính thói quen mới làm bạn giỏi lên.',
'Set your rules once':'Đặt luật một lần',
'Add your accounts (prop firm, futures, crypto, stocks, forex), your risk % and daily loss limit in Settings.':'Thêm tài khoản (quỹ prop, futures, crypto, cổ phiếu, forex), % rủi ro và giới hạn lỗ ngày trong Cài đặt.',
'Size it before you enter':'Tính khối lượng trước khi vào',
'Calc → Size gives the exact position. Tick the 5-point Trade gate. No GO, no trade.':'Calc → Size cho ra khối lượng chính xác. Tick đủ 5 điểm ở Cổng giao dịch. Chưa GO thì không vào lệnh.',
'Log it when you close':'Ghi lại khi đóng lệnh',
'Result, risk, setup, emotion and any mistakes. Your balance arrow turns green or red instantly.':'Kết quả, rủi ro, setup, cảm xúc và mọi lỗi sai. Mũi tên số dư chuyển xanh hoặc đỏ ngay lập tức.',
'Review every Friday':'Xem lại mỗi thứ Sáu',
"Stats shows your best setup, your costliest mistake and your best session. Keep what works, cut what doesn't.":'Thống kê chỉ ra setup tốt nhất, lỗi tốn kém nhất và phiên giao dịch tốt nhất. Giữ cái hiệu quả, bỏ cái không.',
'App screens show sample data.':'Màn hình app dùng dữ liệu mẫu.',
'Start free. Upgrade when it earns its place.':'Bắt đầu miễn phí. Nâng cấp khi nó xứng đáng.',
'Pro is $9.99 a year, less than $1 a month. Your Pro key works on every device you use.':'Pro giá $9.99 một năm, chưa tới $1 mỗi tháng. Mã Pro dùng được trên mọi thiết bị của bạn.',
'Free':'Miễn phí','Everything you need to trade with a plan.':'Mọi thứ cần để giao dịch có kế hoạch.',
'Size, P&L, DCA and odds calculators':'Máy tính khối lượng, lãi lỗ, DCA và xác suất','Journal, equity curve, P&L calendar':'Nhật ký, đường vốn, lịch lãi lỗ',
'TradeWise Score and coach notes':'TradeWise Score và ghi chú huấn luyện','Daily loss limit and cool-down guard':'Giới hạn lỗ ngày và chế độ nghỉ',
'11 lessons, 1 account':'11 bài học, 1 tài khoản','Open the free app':'Mở app miễn phí','Most popular':'Phổ biến nhất','App Pro':'App Pro','/ year':'/ năm',
'For traders running real or funded accounts.':'Cho trader chạy tài khoản thật hoặc tài khoản quỹ.','Everything in Free':'Mọi thứ của bản Miễn phí',
'Edge Lab: the odds each setup has a real edge':'Edge Lab: xác suất mỗi setup có lợi thế thật','Tilt guard and discipline streak':'Chặn tilt và chuỗi kỷ luật',
'Unlimited accounts with live balances':'Không giới hạn tài khoản, số dư cập nhật','Prop-firm target and drawdown room':'Mục tiêu quỹ prop và khoảng drawdown còn lại',
'Cost of mistakes and session stats':'Cái giá của lỗi sai và thống kê theo phiên','8 Full Context Trading lessons':'8 bài Full Context Trading','Get App Pro':'Mua App Pro',
'Full Context Bundle':'Gói Full Context','one time':'trả một lần','The complete system. App Pro included.':'Trọn bộ hệ thống. Đã gồm App Pro.',
'App Pro license key (lifetime)':'Mã App Pro (trọn đời)','Full Context Trading guide (152 pages)':'Sách Full Context Trading (152 trang)',
'Trading Journal Pro (Excel / Sheets)':'Trading Journal Pro (Excel / Sheets)','Trading Toolkit with 8 calculators':'Bộ công cụ với 8 máy tính',
'Worth $58.96 bought separately':'Trị giá $58.96 nếu mua lẻ','Get the Bundle':'Mua trọn gói',
'14-day fix-or-refund promise on every purchase. Secure checkout by Payhip.':'Cam kết sửa lỗi hoặc hoàn tiền trong 14 ngày cho mọi đơn. Thanh toán an toàn qua Payhip.',
'Questions':'Câu hỏi thường gặp','Do I need to download anything?':'Tôi có cần tải gì về không?',
'No. Open app.jointradewise.com/app in Safari or Chrome and add it to your home screen. It opens like an app, works offline and runs on iPhone, Android, Windows and Mac, in 14 languages.':'Không. Mở app.jointradewise.com/app trên Safari hoặc Chrome rồi thêm vào màn hình chính. Nó mở như một app, chạy offline trên iPhone, Android, Windows và Mac, với 14 ngôn ngữ.',
'Where is my data stored?':'Dữ liệu của tôi lưu ở đâu?',
'Only on your device. Nothing is uploaded to our servers. Use Settings → Download backup file to keep a copy, and Restore from file to move to a new phone.':'Chỉ trên thiết bị của bạn. Không có gì được tải lên máy chủ. Dùng Cài đặt → Tải file sao lưu để giữ bản sao, và Khôi phục từ file khi chuyển sang điện thoại mới.',
'How do I unlock Pro?':'Mở khoá Pro thế nào?',
'After checkout, your license key is on your receipt. In the app, tap Settings → TradeWise Pro → Unlock and paste it.':'Sau khi thanh toán, mã bản quyền nằm trong biên nhận. Trong app, chạm Cài đặt → TradeWise Pro → Mở khoá rồi dán mã vào.',
'Is Pro a subscription?':'Pro có tự gia hạn không?',
'No auto-renewal. $9.99 gives you one full year of Pro, and you can buy again when it ends. The Full Context Bundle includes lifetime Pro.':'Không tự gia hạn. $9.99 cho bạn trọn một năm Pro, hết hạn thì mua lại. Gói Full Context có Pro trọn đời.',
'Does it work for prop firm accounts?':'Có dùng được cho tài khoản quỹ prop không?',
"Yes. Add a Prop firm account with your profit target and trailing max loss, and Home shows your distance to target and drawdown room after every trade. Always check your firm's exact rules.":'Có. Thêm tài khoản quỹ prop với mục tiêu lợi nhuận và mức lỗ tối đa trượt, màn hình chính sẽ hiện khoảng cách tới mục tiêu và drawdown còn lại sau mỗi lệnh. Luôn kiểm tra quy định chính xác của quỹ.',
'Will it give me trade signals?':'App có cho tín hiệu giao dịch không?',
'No. TradeWise is a discipline and education tool. It helps you size, record and review your own trades.':'Không. TradeWise là công cụ kỷ luật và học tập. Nó giúp bạn tính khối lượng, ghi lại và xem lại lệnh của chính mình.',
"What if it doesn't work for me?":'Nếu không hợp với tôi thì sao?',
"Email us within 14 days and we'll fix the problem or refund you.":'Email cho chúng tôi trong 14 ngày, chúng tôi sẽ sửa lỗi hoặc hoàn tiền.',
'Trade with a plan you can measure.':'Giao dịch với kế hoạch đo lường được.',
'© TradeWise · Education and tools only, not financial advice. Trading involves a real risk of loss. Past performance does not guarantee future results.':'© TradeWise · Chỉ là công cụ và kiến thức, không phải lời khuyên tài chính. Giao dịch có rủi ro thua lỗ thật. Kết quả quá khứ không đảm bảo kết quả tương lai.',
'Toggle light/dark mode':'Chuyển chế độ sáng/tối','Ask TradeWise':'Hỏi TradeWise','TradeWise Support':'Hỗ trợ TradeWise','AI assistant · replies in seconds':'Trợ lý AI · trả lời trong vài giây',
"Hi! I'm the TradeWise assistant. Ask me about plans, prices, Replay Lab, the app, your order or refunds.":'Xin chào! Mình là trợ lý TradeWise. Hỏi mình về gói, giá, Replay Lab, app, đơn hàng hoặc hoàn tiền nhé.',
'What do I get for free?':'Bản miễn phí có gì?','Pro vs Complete Edition?':'Pro khác gì Bản đầy đủ?',"I didn't get my files":'Tôi chưa nhận được file','How do refunds work?':'Hoàn tiền thế nào?',
'Send':'Gửi','Thinking…':'Đang suy nghĩ…','Email us':'Email cho chúng tôi','Built with Llama':'Xây dựng với Llama',"Sorry, I can't answer right now.":'Xin lỗi, mình chưa trả lời được lúc này.',
'AI answers can be wrong. Education only, not financial advice. Never share card details or passwords. Need a person?':'AI có thể trả lời sai. Chỉ để học tập, không phải lời khuyên tài chính. Đừng chia sẻ thông tin thẻ hay mật khẩu. Cần người thật?',
'Type your question…':'Nhập câu hỏi của bạn…','Your question':'Câu hỏi của bạn','Close chat':'Đóng chat','Open TradeWise support chat':'Mở chat hỗ trợ TradeWise','TradeWise support chat':'Chat hỗ trợ TradeWise',

'TradeWise App on two phones: account balances, discipline status and the position size calculator':'TradeWise App trên hai điện thoại: số dư tài khoản, trạng thái kỷ luật và máy tính khối lượng lệnh'
};
const AT=['placeholder','aria-label','title','alt'];
let lang;try{lang=localStorage.getItem(KEY)}catch(e){}
if(lang!=='vi'&&lang!=='en')lang=(navigator.language||'').toLowerCase().startsWith('vi')?'vi':'en';
const tr=t=>{const m=t.match(/^(\s*)([\s\S]*?)(\s*)$/),k=m[2].replace(/\s+/g,' ');if(!k)return t;const v=D[k];return v===undefined?t:m[1]+v+m[3]};
const orig=new Map(),last=new WeakMap(),attrs=new WeakMap();
const skip=n=>{const p=n.parentElement;return !p||p.closest('script,style,[data-notr]')};
function doText(n){if(skip(n))return;const cur=n.nodeValue,known=orig.has(n)&&last.get(n)===cur,src=known?orig.get(n):cur;
  if(lang===SRC){orig.delete(n);if(known&&cur!==src)n.nodeValue=src;return}
  const out=tr(src);if(out===src){orig.delete(n);return}orig.set(n,src);last.set(n,out);if(cur!==out)n.nodeValue=out}
function doEl(e){if(e.closest('[data-notr]'))return;for(const a of AT){if(!e.hasAttribute(a))continue;
  const cur=e.getAttribute(a),st=attrs.get(e)||{},known=st[a]&&st[a].o===cur,src=known?st[a].s:cur,out=lang===SRC?src:tr(src);
  if(out!==src){st[a]={s:src,o:out};attrs.set(e,st)}else delete st[a];if(out!==cur)e.setAttribute(a,out)}}
function walk(r){if(r.nodeType===3){doText(r);return}if(r.nodeType!==1)return;const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())doText(n);doEl(r);r.querySelectorAll('*').forEach(doEl)}
const titleSrc=document.title;
function apply(){root.lang=lang;document.title=lang===SRC?titleSrc:tr(titleSrc);walk(document.body);
  const b=$('#twLng');b.querySelector('span').textContent=lang==='en'?'VI':'EN';b.title=lang==='en'?'Chuyển sang tiếng Việt':'Switch to English'}
new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')doText(m.target);else if(m.type==='attributes')doEl(m.target);else m.addedNodes.forEach(walk)}})
  .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:AT});
$('#twLng').onclick=()=>{lang=lang==='en'?'vi':'en';try{localStorage.setItem(KEY,lang)}catch(e){}document.body.classList.add('lswap');apply();setTimeout(()=>document.body.classList.remove('lswap'),450)};
apply();
})();
