/* TradeWise skin for /backtest/ (Replay Lab sign-in): logo, theme + language toggles, animated chart, reveals.
   login.js keeps all sign-in logic; this file only adds presentation. */
(()=>{
const $=s=>document.querySelector(s),root=document.documentElement;
/* ---------- logo + header buttons ---------- */
const brand=$('header>a');
if(brand&&!brand.querySelector('.twmk')){const mk=document.createElement('span');mk.className='twmk';mk.innerHTML='<svg class="twlogo" viewBox="0 0 155 200" aria-hidden="true"><g fill="currentColor"><rect x="7" y="118.6" width="37" height="0.7"/><rect x="7" y="122.5" width="37" height="0.8"/><rect x="7" y="126.4" width="37" height="0.9"/><rect x="7" y="130.3" width="37" height="1.0"/><rect x="7" y="134.2" width="37" height="1.1"/><rect x="7" y="138.1" width="37" height="1.3"/><rect x="7" y="142.0" width="37" height="1.4"/><rect x="7" y="145.9" width="37" height="1.5"/><rect x="7" y="149.8" width="37" height="1.6"/><rect x="7" y="153.7" width="37" height="1.7"/><rect x="7" y="157.6" width="37" height="1.8"/><rect x="7" y="161.5" width="37" height="1.9"/><rect x="7" y="165.4" width="37" height="2.0"/><rect x="7" y="169.3" width="37" height="2.1"/><rect x="7" y="173.2" width="37" height="2.2"/><rect x="7" y="177.0" width="37" height="2.4"/><rect x="7" y="180.9" width="37" height="2.5"/><rect x="7" y="184.8" width="37" height="2.6"/><rect x="7" y="188.7" width="37" height="2.7"/><rect x="7" y="192.6" width="37" height="2.8"/><rect x="59" y="46" width="37" height="108"/><rect x="111" y="8.6" width="37" height="0.7"/><rect x="111" y="12.4" width="37" height="0.8"/><rect x="111" y="16.3" width="37" height="0.9"/><rect x="111" y="20.1" width="37" height="1.0"/><rect x="111" y="24.0" width="37" height="1.1"/><rect x="111" y="27.8" width="37" height="1.3"/><rect x="111" y="31.7" width="37" height="1.4"/><rect x="111" y="35.5" width="37" height="1.5"/><rect x="111" y="39.4" width="37" height="1.6"/><rect x="111" y="43.2" width="37" height="1.7"/><rect x="111" y="47.0" width="37" height="1.8"/><rect x="111" y="50.9" width="37" height="1.9"/><rect x="111" y="54.7" width="37" height="2.0"/><rect x="111" y="58.6" width="37" height="2.1"/><rect x="111" y="62.4" width="37" height="2.2"/><rect x="111" y="66.3" width="37" height="2.4"/><rect x="111" y="70.1" width="37" height="2.5"/><rect x="111" y="74.0" width="37" height="2.6"/><rect x="111" y="77.8" width="37" height="2.7"/><rect x="111" y="81.6" width="37" height="2.8"/></g></svg>';brand.prepend(mk)}
const hdr=$('header');
if(hdr&&!$('.twr')){const r=document.createElement('div');r.className='twr';
  r.innerHTML='<button class="twb" id="twThm" aria-label="Toggle light/dark mode"><svg class="moon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button><button class="twb lg" id="twLng" data-notr><span>VI</span></button>';
  hdr.append(r)}
$('#twThm').onclick=()=>{const t=root.getAttribute('data-theme')==='light'?'dark':'light';root.setAttribute('data-theme',t);try{localStorage.setItem('tw-theme',t)}catch(e){}};
/* ---------- tabs indicator ---------- */
const tabs=$('#tabs'),pro=$('#pro');
if(tabs&&pro){const ind=document.createElement('span');ind.className='twind';tabs.prepend(ind);
  const sync=()=>tabs.classList.toggle('pro',pro.getAttribute('aria-pressed')==='true');sync();
  new MutationObserver(sync).observe(pro,{attributes:true,attributeFilter:['aria-pressed']})}
/* ---------- animated replay chart ---------- */
const cv=$('.graph canvas'),tag=$('.graph b');
if(cv){const g=cv.getContext('2d');let W,H,C=[],last=performance.now(),acc=0,entry=null;const N=64;
  const css=v=>getComputedStyle(root).getPropertyValue(v).trim();
  let p=100;const next=()=>{const o=p,c=o+(Math.random()-.48)*1.6+Math.sin(C.length*.21)*.35,h=Math.max(o,c)+Math.random()*.9,l=Math.min(o,c)-Math.random()*.9;p=c;return {o,h,l,c}};
  for(let i=0;i<N;i++)C.push(next());entry=C[N-12].c;
  const size=()=>{const r=cv.getBoundingClientRect();W=cv.width=Math.max(1,r.width*devicePixelRatio);H=cv.height=Math.max(1,r.height*devicePixelRatio)};size();addEventListener('resize',size);
  function frame(t){const dt=t-last;last=t;acc+=dt;
    if(acc>900){acc=0;C.push(next());C.shift();if(Math.random()<.05)entry=C[C.length-1].c}
    const k=Math.min(1,acc/900),cur=C[C.length-1];
    let lo=Infinity,hi=-Infinity;C.forEach(c=>{lo=Math.min(lo,c.l);hi=Math.max(hi,c.h)});lo=Math.min(lo,entry);hi=Math.max(hi,entry);const pad=(hi-lo)*.15;lo-=pad;hi+=pad;
    const Y=v=>H-(v-lo)/(hi-lo)*H,step=W/(N+6),bw=step*.56,up=css('--up')||'#16c784',dn=css('--dn')||'#ea3943';
    g.clearRect(0,0,W,H);
    g.strokeStyle='rgba(255,255,255,0.035)';g.lineWidth=1;for(let i=1;i<5;i++){g.beginPath();g.moveTo(0,H*i/5);g.lineTo(W,H*i/5);g.stroke()}
    C.forEach((c,i)=>{const x=(i+1)*step-(k*step*0),isUp=c.c>=c.o,col=isUp?up:dn;g.globalAlpha=i===C.length-1?.65+.35*Math.sin(t/200)**2:.9;
      g.fillStyle=col;g.fillRect(x+bw/2-devicePixelRatio/2,Y(c.h),devicePixelRatio,Y(c.l)-Y(c.h));
      g.fillRect(x,Y(Math.max(c.o,c.c)),bw,Math.max(devicePixelRatio,Math.abs(Y(c.o)-Y(c.c))))});
    g.globalAlpha=1;
    const ey=Y(entry);g.setLineDash([6*devicePixelRatio,5*devicePixelRatio]);g.strokeStyle='rgba(255,255,255,0.262)';g.beginPath();g.moveTo(0,ey);g.lineTo(W,ey);g.stroke();g.setLineDash([]);
    const grd=g.createLinearGradient(0,0,W,0);grd.addColorStop(0,'rgba(255,255,255,0.0)');grd.addColorStop(1,'rgba(255,255,255,0.035)');g.fillStyle=grd;g.fillRect(0,Math.min(ey,Y(cur.c)),W,Math.abs(ey-Y(cur.c)));
    if(tag){const pnl=(cur.c-entry)*2.5;tag.style.top=(Math.min(H-30,Math.max(10,Y(cur.c)/devicePixelRatio*1-12)))+'px';
      tag.classList.toggle('up',pnl>=0);tag.classList.toggle('dn',pnl<0);
      const txt='BUY 1 \u00a0│\u00a0 '+(pnl>=0?'+':'−')+Math.abs(pnl).toFixed(2)+' USD \u00a0×';if(tag.textContent!==txt)tag.textContent=txt}
    requestAnimationFrame(frame)}
  requestAnimationFrame(frame)}
/* ---------- reveals ---------- */
const rv=[...document.querySelectorAll('main>section:first-child>*, #card, .about-lab, footer')];
rv.forEach((e,i)=>{e.classList.add('twrv');e.style.setProperty('--d',(i%6)*0.08+'s')});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
rv.forEach(e=>io.observe(e));
/* ---------- i18n: EN (source) <-> VI ---------- */
const SRC='en',KEY='tw-lang';
const D={
'Free Backtesting Simulator: Bar-by-Bar Replay | TradeWise':'Mô phỏng Backtest miễn phí: Replay từng nến | TradeWise',
'Home':'Trang chủ','Plans':'Bảng giá','Open Notebook ↗':'Mở Notebook ↗',
'Practice the trade.':'Luyện từng lệnh.','Review the decision.':'Soi lại từng quyết định.',
'Replay one candle at a time. Set your exits, close the position and review the outcome in a separate Backtest account.':'Chạy lại từng nến một. Đặt điểm thoát, đóng vị thế và xem lại kết quả trong một tài khoản Backtest riêng.',
'Open Backtest':'Mở Backtest','Free':'Miễn phí','App Pro':'App Pro','Email':'Email','App Pro license key':'Mã bản quyền App Pro',
'you@example.com':'ban@vidu.com','From your purchase receipt':'Trong biên nhận mua hàng',
'Also email me the free 14-page guide preview and 3 short trading lessons. Unsubscribe anytime.':'Gửi tôi bản xem trước 14 trang miễn phí và 3 bài học giao dịch ngắn. Huỷ đăng ký bất cứ lúc nào.',
'Use your App Pro or lifetime bundle key. No replay time limit. Sign in again after 24 hours.':'Dùng mã App Pro hoặc gói trọn đời. Không giới hạn thời gian replay. Đăng nhập lại sau 24 giờ.',
'45 minutes of active replay every 24 hours. The timer pauses when you close or leave this tab. 32 simulated practice markets: forex, gold, NQ, ES, oil, crypto and stocks, 15m and 1h charts, basic drawings and order practice.':'45 phút replay mỗi 24 giờ. Đồng hồ tạm dừng khi bạn đóng hoặc rời tab. 32 thị trường mô phỏng để luyện tập: forex, vàng, NQ, ES, dầu, crypto và cổ phiếu, khung 15m và 1h, công cụ vẽ cơ bản và luyện đặt lệnh.',
'App key checked by TradeWise. Activation can count as a separate device. Your key is not stored here. We only add your email to our list if you tick the box above.':'Mã được TradeWise kiểm tra. Lần kích hoạt có thể tính là một thiết bị riêng. Mã của bạn không được lưu tại đây. Chúng tôi chỉ thêm email vào danh sách nếu bạn tick ô phía trên.',
'We use your email to track your free minutes. We only add it to our email list if you tick the box above. Access records are deleted after 90 days of inactivity.':'Email dùng để theo dõi số phút miễn phí của bạn. Chúng tôi chỉ thêm vào danh sách email nếu bạn tick ô phía trên. Dữ liệu truy cập bị xoá sau 90 ngày không hoạt động.',
'Unlock Pro →':'Mở khoá Pro →','Start free replay →':'Bắt đầu replay miễn phí →',
'Checking access…':'Đang kiểm tra quyền truy cập…','Please try again.':'Vui lòng thử lại.','Please enable site cookies and sign in again.':'Vui lòng bật cookie cho trang và đăng nhập lại.',
'Could not connect. Check your connection and try again.':'Không kết nối được. Kiểm tra mạng và thử lại.',
'Unlimited replay · $9.99 / year':'Replay không giới hạn · $9.99 / năm',
'No time limit, real crypto price history on every timeframe, your own CSV candles for forex, gold, stocks and futures, full drawing tools, indicators and Notebook transfer.':'Không giới hạn thời gian, lịch sử giá crypto thật ở mọi khung, nạp nến CSV của bạn cho forex, vàng, cổ phiếu và futures, đầy đủ công cụ vẽ, chỉ báo và chuyển lệnh sang Notebook.',
'Get App Pro ↗':'Mua App Pro ↗','Complete Edition':'Bản đầy đủ',
'What is Replay Lab?':'Replay Lab là gì?',
'Replay Lab is a free backtesting simulator. You replay a chart one candle at a time, place practice trades with a stop loss and take profit, and get a statistics report with win rate, expectancy, profit factor and drawdown. Nothing connects to a broker.':'Replay Lab là trình mô phỏng backtest miễn phí. Bạn chạy lại biểu đồ từng nến, đặt lệnh luyện tập có stop loss và take profit, rồi nhận báo cáo thống kê gồm winrate, kỳ vọng, profit factor và drawdown. Không kết nối với sàn nào.',
'Free:':'Miễn phí:',
'45 minutes of active replay every 24 hours on 32 simulated practice markets, including gold, NQ, EUR/USD, oil, Bitcoin and US stocks, on 15-minute and 1-hour charts. You enter your email to start.':'45 phút replay mỗi 24 giờ trên 32 thị trường mô phỏng, gồm vàng, NQ, EUR/USD, dầu, Bitcoin và cổ phiếu Mỹ, khung 15 phút và 1 giờ. Nhập email để bắt đầu.',
'App Pro ($9.99 a year):':'App Pro ($9.99 một năm):',
'unlimited replay, real crypto price history from 1 minute to 1 week, your own CSV candles for any market, and one-click transfer of your trades to the TradeWise Notebook journal.':'replay không giới hạn, lịch sử giá crypto thật từ 1 phút đến 1 tuần, nến CSV của bạn cho mọi thị trường, và chuyển lệnh sang nhật ký TradeWise Notebook chỉ với một chạm.',
'New to backtesting? Start with':'Mới làm quen backtest? Bắt đầu với','how to build a trading plan':'cách xây kế hoạch giao dịch',
', check your numbers with the':', kiểm tra con số bằng','expectancy formula':'công thức kỳ vọng',
', and size each trade with the':', và tính khối lượng từng lệnh bằng','free trading tools':'công cụ giao dịch miễn phí',
'Simulated trades only. No brokerage connection.':'Chỉ là lệnh mô phỏng. Không kết nối sàn.','Privacy':'Bảo mật','Support':'Hỗ trợ',
'Illustrative candles with a simulated position':'Nến minh hoạ với một vị thế mô phỏng',
'Toggle light/dark mode':'Chuyển chế độ sáng/tối',
'Ask TradeWise':'Hỏi TradeWise','TradeWise Support':'Hỗ trợ TradeWise','AI assistant · replies in seconds':'Trợ lý AI · trả lời trong vài giây',
"Hi! I'm the TradeWise assistant. Ask me about plans, prices, Replay Lab, the app, your order or refunds.":'Xin chào! Mình là trợ lý TradeWise. Hỏi mình về gói, giá, Replay Lab, app, đơn hàng hoặc hoàn tiền nhé.',
'What do I get for free?':'Bản miễn phí có gì?','Pro vs Complete Edition?':'Pro khác gì Bản đầy đủ?',"I didn't get my files":'Tôi chưa nhận được file','How do refunds work?':'Hoàn tiền thế nào?',
'Send':'Gửi','AI answers can be wrong. Education only, not financial advice. Never share card details or passwords. Need a person?':'AI có thể trả lời sai. Chỉ để học tập, không phải lời khuyên tài chính. Đừng chia sẻ thông tin thẻ hay mật khẩu. Cần người thật?',
'Email us':'Email cho chúng tôi','Thinking…':'Đang suy nghĩ…','Built with Llama':'Xây dựng với Llama',"Sorry, I can't answer right now.":'Xin lỗi, mình chưa trả lời được lúc này.','Type your question…':'Nhập câu hỏi của bạn…','Your question':'Câu hỏi của bạn','Close chat':'Đóng chat','Open TradeWise support chat':'Mở chat hỗ trợ TradeWise','TradeWise support chat':'Chat hỗ trợ TradeWise',


};
const RX=[[/^(.*) Please try again\.$/,(m,a)=>(D[a]||a)+' Vui lòng thử lại.']];
const AT=['placeholder','aria-label','title'];
let lang;try{lang=localStorage.getItem(KEY)}catch(e){}
if(lang!=='vi'&&lang!=='en')lang=(navigator.language||'').toLowerCase().startsWith('vi')?'vi':'en';
const tr=t=>{const m=t.match(/^(\s*)([\s\S]*?)(\s*)$/),k=m[2].replace(/\s+/g,' ');if(!k)return t;let v=D[k];if(v===undefined)for(const [r,f] of RX){if(r.test(k)){v=k.replace(r,f);break}}return v===undefined?t:m[1]+v+m[3]};
const orig=new Map(),last=new WeakMap(),attrs=new WeakMap();
const skip=n=>{const p=n.parentElement;return !p||p.closest('script,style,[data-notr],.graph b')};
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
