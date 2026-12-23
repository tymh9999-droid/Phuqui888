# src.html (demo) -> live build: real progress, shared site, no demo data
import re,json
s=open('src.html').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
def cut(a,b,new):
    global s
    assert s.count(a)==1,(s.count(a),a); i=s.index(a);j=s.index(b,i); s=s[:i]+new+s[j:]
# ---------- new texts [English, Vietnamese]; translators extend these as index 907+
N={
'nd0':['Your plan is built from your own results. Finish one chart drill and it starts here.','Kế hoạch được lập từ kết quả của chính bạn. Tập xong một lệnh là bắt đầu có.'],
'rvw':['Review','Ôn lại'],'qs':['questions','câu'],
'dnh':['Done for today.','Xong phần hôm nay.'],
'dnp':['Come back tomorrow to keep your streak. Short and daily beats long and rare.','Mai quay lại để giữ chuỗi ngày. Ít mà đều tốt hơn nhiều mà thưa.'],
'wk':['Last 7 days','7 ngày qua'],
'hub':['One place to learn, practise and review','Học, tập và xem lại ở cùng một nơi'],
'hubs':['Every part uses the same method, so what you learn in a lesson is what you practise on the chart.','Mọi phần dùng chung một phương pháp: học gì trong bài thì tập đúng điều đó trên chart.'],
'h1a':['Academy','Academy'],'h1b':['15 lessons in order, questions with every answer explained, and a final test.','15 bài theo thứ tự, câu hỏi giải thích từng đáp án và bài kiểm tra cuối.'],
'h2a':['Practice','Luyện tập'],'h2b':['One decision on a real gold chart, scored part by part.','Một quyết định trên chart vàng thật, chấm điểm từng phần.'],
'h3a':['Replay Lab','Replay Lab'],'h3b':['Replay whole sessions candle by candle. 45 free minutes every 24 hours.','Chạy lại cả phiên theo từng nến. Miễn phí 45 phút mỗi 24 giờ.'],
'h4a':['Tools','Công cụ'],'h4b':['Position size, expectancy, losing streaks and more. Free.','Khối lượng lệnh, kỳ vọng, chuỗi thua và nhiều công cụ khác. Miễn phí.'],
'h5a':['Notebook app','App Notebook'],'h5b':['Journal your real trades and see your own statistics.','Ghi lệnh thật và xem thống kê của chính bạn.'],
'opn':['Open','Mở'],
'F':[['All 15 lessons and the final test','Chart drills with a decision score','Trader Profile and daily plan','Replay Lab: 45 minutes every 24 hours'],['Đủ 15 bài học và bài kiểm tra cuối','Bài tập chart có chấm điểm quyết định','Hồ sơ Trader và kế hoạch mỗi ngày','Replay Lab: 45 phút mỗi 24 giờ']],
'P':[['Unlimited Replay Lab','Real crypto price history on every timeframe','Your own CSV candles for any market','Send replay trades to the Notebook journal'],['Replay Lab không giới hạn','Lịch sử giá crypto thật ở mọi khung thời gian','Nạp nến CSV của bạn cho mọi thị trường','Chuyển lệnh tập sang nhật ký Notebook']],
'py':['a year','mỗi năm'],'pg':['Get App Pro','Mua App Pro'],
'soon':['Charged in US dollars by Payhip. See the refund policy.','Thanh toán bằng đô la Mỹ qua Payhip. Xem chính sách hoàn tiền.'],
'loc':['about','khoảng'],
'ce':['NOTE TRADING Complete Edition: the guide, the Excel journal and the toolkit','Trọn bộ NOTE TRADING: sách, nhật ký Excel và bộ công cụ'],
'art':['Read next','Đọc thêm'],'arts':['Short articles that go deeper on each topic.','Bài viết ngắn đi sâu hơn vào từng chủ đề.'],'artl':['All articles','Tất cả bài viết'],
'AG':[['Risk and discipline','The journal','Setups','The big picture','Market history'],['Rủi ro và kỷ luật','Nhật ký','Setup','Bức tranh lớn','Lịch sử thị trường']],
'mk2':['Markets','Thị trường'],'cal':['Calendar','Lịch kinh tế'],'shp':['Shop','Cửa hàng'],'abt':['About','Giới thiệu'],'rfd':['Refunds','Hoàn tiền'],'rsk':['Risk disclosure','Công bố rủi ro'],
'dh2':['Score, last 14 drills','Điểm, 14 lệnh tập gần nhất'],
'rst':['Clear my progress','Xoá tiến độ của tôi'],'rs2':['Tap again to clear everything','Bấm lần nữa để xoá hết'],
'pe':['Your profile is empty for now','Hồ sơ của bạn đang trống'],
'pep':['It fills with your own numbers only. Your first chart drill takes about five minutes.','Hồ sơ chỉ dùng số liệu của chính bạn. Lệnh tập đầu tiên mất khoảng năm phút.'],
'tw':['This week','Tuần này'],'lw':['last week','tuần trước'],'lsn':['Lessons','Bài học'],'drl':['Chart drills','Lệnh tập'],'rvs':['Reviews','Lần ôn'],
'bkp':['Your progress stays with you','Tiến độ là của bạn'],
'bkh':['It is saved in this browser only. Save a copy to keep it safe or move it to another device.','Tiến độ chỉ lưu trong trình duyệt này. Lưu một bản sao để giữ an toàn hoặc chuyển sang máy khác.'],
'bks':['Save a copy','Lưu bản sao'],'bkr':['Restore a copy','Khôi phục bản sao'],'bko':['Restored.','Đã khôi phục.'],'bkx':['That file is not a TradeWise copy.','File này không phải bản sao của TradeWise.'],
'ft':['Practice charts are real historical XAUUSD prices. Spread and fees are not included. Education only, not financial advice.','Chart luyện tập là giá XAUUSD lịch sử thật. Chưa tính spread và phí. Chỉ để học, không phải lời khuyên tài chính.'],
'tl9':['More free calculators','Thêm công cụ miễn phí'],
}
Q3=['Yes. The drills use historical XAUUSD prices. Spread and fees are not included.','Có. Bài tập dùng giá XAUUSD lịch sử. Chưa tính spread và phí.']
Q4=[['What does it cost?','The Academy, the chart drills and the calculators are free. App Pro is optional and adds unlimited Replay Lab.'],['Chi phí bao nhiêu?','Academy, bài tập chart và công cụ tính đều miễn phí. App Pro là tuỳ chọn, thêm Replay Lab không giới hạn.']]
AR=[('risk-management-for-traders','Risk management: the drawdown math','Quản lý rủi ro: toán học của drawdown',0),('position-sizing-how-much-to-risk-per-trade','How much to risk per trade','Mỗi lệnh nên rủi ro bao nhiêu',0),('futures-position-size-calculator','Futures position size: MNQ, MES, NQ, ES','Khối lượng futures: MNQ, MES, NQ, ES',0),('mnq-vs-nq','MNQ or NQ: which contract fits your account','MNQ hay NQ: hợp đồng nào hợp tài khoản của bạn',0),('how-to-build-a-trading-plan','How to build a trading plan you will follow','Cách lập kế hoạch giao dịch mà bạn theo được',0),('prop-firm-drawdown-rules','Prop firm drawdown rules explained','Giải thích luật drawdown của prop firm',0),
('how-to-keep-a-trading-journal','How to keep a trading journal that works','Cách ghi nhật ký giao dịch hiệu quả',1),('trading-journal-template','Trading journal template: the fields that matter','Mẫu nhật ký giao dịch: những mục cần có',1),('trading-expectancy-formula','The expectancy formula','Công thức kỳ vọng',1),('losing-streak-probability','How likely is a losing streak?','Xác suất gặp chuỗi thua',1),
('ict-silver-bullet-strategy','ICT Silver Bullet: time windows, entry, risk','ICT Silver Bullet: khung giờ, điểm vào, rủi ro',2),('best-time-to-trade-nasdaq-futures','Best time to trade Nasdaq futures','Giờ tốt nhất để trade Nasdaq futures',2),('futures-tick-value-cheat-sheet','Futures tick values at a glance','Bảng giá trị tick của futures',2),
('fed-and-rates','How the Fed moves every market','Fed tác động đến mọi thị trường thế nào',3),('what-is-inflation','What is inflation?','Lạm phát là gì?',3),('volcker','Paul Volcker and rates near 20%','Paul Volcker và lãi suất gần 20%',3),('hyperinflation','Hyperinflation: when money stops working','Siêu lạm phát: khi tiền mất giá trị',3),('petrodollar','Why oil is priced in dollars','Vì sao dầu định giá bằng đô la',3),
('history-of-money','From shells to bitcoin: the history of money','Từ vỏ sò đến bitcoin: lịch sử tiền tệ',4),('gold-standard','The gold standard','Bản vị vàng',4),('bretton-woods','Bretton Woods, 1944','Bretton Woods, 1944',4),('nixon-shock','The Nixon shock of 1971','Cú sốc Nixon 1971',4),('great-depression','The 1929 crash: an 89% drawdown','Sụp đổ 1929: mức giảm 89%',4),('crisis-2008','The 2008 financial crisis','Khủng hoảng tài chính 2008',4),('origin-of-bitcoin','The origin of bitcoin','Nguồn gốc bitcoin',4)]
j=lambda o:json.dumps(o,ensure_ascii=False)
R("function motion(){","const AR="+j([[a,[b,c],d] for a,b,c,d in AR])+";\nfunction motion(){") if False else None
i=s.index("const NEST=");s=s[:i]+"Object.assign(X,"+j(N)+");\nconst AR="+j([[a,[b,c],d] for a,b,c,d in AR])+";\n"+s[i:]
R("'SB','fa','M','ST','lv']","'SB','fa','M','ST','lv','AG']");R("[X,SETUP,STG,LES,GLO,RES]","[X,SETUP,STG,LES,GLO,RES,AR]")
R("Spread and fees are not included in this demo.","Spread and fees are not included.");R("Bản demo chưa tính spread và phí.","Chưa tính spread và phí.")
m=re.search(r"^Q:\[\[(.*)\]\],\n",s,re.M);q=m.group(0);k=q.index("]],[[");q2=q[:k]+"],"+j(Q4[0])+"],["+q[k+4:];e=q2.rindex("]],");q2=q2[:e]+","+j(Q4[1])+q2[e:]
q2=q2.replace("]]],\n","]]],\n");s=s.replace(q,q2)
# ---------- state
cut("const BASE=","const X=","const BASE={set:{pull:[0,0,0],range:[0,0,0],brk:[0,0,0],gut:[0,0,0]},err:{stop:0,size:0,target:0},days:[]};\n")
R("// Sample history so the profile opens mid-use. New drills are added on top.\n","")
R("qz:null,ll:null};\nconst KEY='tw-today-demo3'","qz:null,ll:null,dl:{},rp:[],sk:0};\nconst HOME=!document.documentElement.dataset.twApp,VER='__VER__',KEY='tw-academy'") if s.count("qz:null,ll:null};\nconst KEY='tw-today-demo3'") else (R("const KEY='tw-today-demo3'","const HOME=!document.documentElement.dataset.twApp,VER='__VER__',KEY='tw-academy'"),s.count("miss:[],qz:null,ll:null}")==2 or 1/0)
s=s.replace("miss:[],qz:null,ll:null}","miss:[],qz:null,ll:null,dl:{},rp:[],sk:0}")
R("const save=()=>{try{","const save=()=>{S.sk=stk();S.hist=S.hist.slice(-500);try{")
R("const fresh=()=>","""// Days are the learner's own local days. dl[day]=[lessons, drills, reviews].
const DAY=(n=0)=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()-n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},DY3=()=>S.dl[DAY()]||[0,0,0],mark=k=>{const a=DY3().slice();a[k]++;S.dl[DAY()]=a};
const stk=()=>{let n=0,i=S.dl[DAY()]?0:1;while(S.dl[DAY(i)]){n++;i++}return n},wks=o=>[0,1,2].map(k=>{let n=0;for(let i=0;i<7;i++)n+=(S.dl[DAY(i+o)]||[0,0,0])[k];return n});
// Missed questions come first; once corrected they return after 1, 3 and 7 days.
const dueQ=()=>S.miss.concat(S.rp.filter(r=>r[2]<=DAY()&&!S.miss.some(m=>m[0]===r[0]&&m[1]===r[1])).map(r=>[r[0],r[1]]));
const fresh=()=>""")
cut(" s.lv=s.avg<50","return s}"," s.lv=s.days.length<5||s.avg<50?0:s.avg<65?1:s.avg<85?2:3;s.n=Object.values(s.set).reduce((a,q)=>a+q[0],0);s.streak=stk();const e=Object.entries(s.err).sort((a,b)=>b[1]-a[1])[0];s.top=e[1]?e[0]:null;")
R("s.avg=Math.round(s.days.reduce((a,b)=>a+b,0)/s.days.length)","s.avg=s.days.length?Math.round(s.days.reduce((a,b)=>a+b,0)/s.days.length):0")
R("if(S.done[LES[a].id]==null)return a;const n=","if(a>=0&&S.done[LES[a].id]==null)return a;const n=")
R("const n=LES.findIndex(l=>S.done[l.id]==null);return n<0?a:n}","const n=LES.findIndex(l=>S.done[l.id]==null);return n<0?Math.max(a,0):n}")
R("S.miss=S.miss.filter(m=>m[0]!==a||m[1]!==b);if(!k)S.miss.push([a,b]);","""const was=S.miss.some(m=>m[0]===a&&m[1]===b),e=S.rp.find(r=>r[0]===a&&r[1]===b),nxt={1:3,3:7};S.miss=S.miss.filter(m=>m[0]!==a||m[1]!==b);
 if(!k){S.miss.push([a,b]);S.rp=S.rp.filter(r=>r!==e)}else if(was&&!e)S.rp.push([a,b,DAY(-1),1]);else if(e&&e[2]<=DAY()){const v=nxt[e[3]];if(v){e[2]=DAY(-v);e[3]=v}else S.rp=S.rp.filter(r=>r!==e)}
 """)
R("S.learned=true;S.ll=S.les;S.step=4}","S.learned=true;S.ll=S.les;S.step=4;mark(0)}else mark(2);")
R("d.done=true;S.hist.push(S.last);go('result')","d.done=true;S.last.dy=DAY();S.hist.push(S.last);mark(1);go('result')")
R("S.qz=quiz(S.miss.slice());return go('review')","const l=dueQ();if(!l.length)return go('learn');S.qz=quiz(l);return go('review')")
R("ms=S.miss.length;","ms=dueQ().length;")
# ---------- views
cut("today(){const s=stats()","drill(){","""today(){const s=stats(),a=DY3(),rv=dueQ().length,un=LES.some(l=>S.done[l.id]==null),nx=due(s),Z=[];
 if(rv||a[2])Z.push([t('rvw')+(rv?': '+rv+' '+t('qs'):''),3,!rv,'id="rv"']);
 Z.push(un||a[0]?[t('s1')+LES[a[0]&&S.ll!=null?S.ll:nx].t[S.L],5,a[0]>0,`data-les="${nx}"`]:[t('exm'),8,a[2]>0,'id="ex"']);Z.push([t('s2'),5,a[1]>0,'data-go="drill"']);
 const go1=Z.find(q=>!q[2]),any=a.some(x=>x),wd=new Intl.DateTimeFormat(code(),{weekday:'narrow'});
 return `<section class="two" style="align-items:start"><div class="st"><h1>${t(go1?'h':'dnh')}</h1><p class="mut">${go1?(s.top?t('sub')+`<b class="vi">${t(s.top+'E')}</b>.`:t('nd0')):t('dnp')}</p><ol class="steps">${Z.map(q=>`<li><span class="dot ${q[2]?'on':''}">${q[2]?'✓':''}</span><b>${q[0]}</b><span class="mut sm">${q[1]} ${t('m')}</span></li>`).join('')}</ol>
 <div class="row">${go1?`<button class="go" id="start" ${go1[3]}>${any?t('cont'):t('start')}</button>`:`<button class="go" id="start" data-next>${t('again')}</button><a class="alt" href="/backtest/">${t('h3a')}</a>`}</div>
 <div class="wkr"><span><b class="fig vi" style="font-size:28px">${s.streak}</b> <span class="mut">${t('streak')}</span></span><ol class="wk" aria-label="${t('wk')}">${[6,5,4,3,2,1,0].map(i=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()-i);const on=S.dl[DAY(i)];return `<li class="${on?'on':''}${i?'':' td'}"><span>${wd.format(d)}</span><i>${on?'✓':''}</i></li>`}).join('')}</ol></div></div>${CH(t('hid'))}</section>${HUB(2)}`},
""")
R("<p><b>${t('tom')}:</b> ${t(s.top+'E')}</p>","${s.top?`<p><b>${t('tom')}:</b> ${t(s.top+'E')}</p>`:''}")
R("profile(){const s=stats(),mx=Math.max(...Object.values(s.err)),lv=X.lv[S.L][s.lv];","""profile(){const s=stats(),mx=Math.max(1,...Object.values(s.err)),lv=X.lv[S.L][s.lv],w=wks(0),p=wks(7);
 const wk=`<section style="margin-top:44px"><h2>${t('tw')}</h2><div class="stats" style="margin-top:18px">${['lsn','drl','rvs'].map((k,i)=>`<div><div class="fig">${w[i]}</div><div class="mut sm">${t(k)} · ${t('lw')}: ${p[i]}</div></div>`).join('')}</div></section>`,
 kn=`<section style="margin-top:44px"><h2>${t('kn')}</h2><div class="rail">${STG.map((g,i)=>{const a=LES.filter(l=>l.s===i),n=a.filter(l=>S.done[l.id]!=null).length;return `<button data-go="learn" style="--c:${g.c}"><h3>${g.n[S.L]}</h3><span><b class="fig">${n}/${a.length}</b> <span class="mut">${t('don')}</span></span></button>`}).join('')}</div></section>`,
 bk=`<section class="bk"><div><h2>${t('bkp')}</h2><p class="mut" style="margin-top:8px">${t('bkh')}</p></div><div class="row"><button class="alt" id="bks">${t('bks')}</button><label class="alt fl">${t('bkr')}<input type="file" id="bkr" accept=".json,application/json"></label><button class="alt" id="reset">${t('rst')}</button><span role="status" id="bkm"></span></div></section>`;
 if(!s.n)return `<section class="two"><div class="st"><h1>${t('pe')}</h1><p class="mut">${t('pep')}</p><div class="row"><button class="go" data-go="drill">${t('up2')}</button><button class="alt" data-go="learn">${t('learn')}</button></div></div>${CH(t('hid'))}</section>${wk}${kn}${bk}`;""")
R("""<p>${t('sub')}<b class="vi">${t(s.top+'E')}</b>.</p><div><button class="alt" id="reset">${t('rst')}</button></div></div></section>""","""${s.top?`<p>${t('sub')}<b class="vi">${t(s.top+'E')}</b>.</p>`:''}</div></section>${wk}""")
i=s.index(""" <section style="margin-top:44px"><h2>${t('kn')}</h2><div class="rail">${STG.map((g,i)=>""",s.index("""id="copy">${t('cp')}"""));k=s.index("</section>`",i);s=s[:i]+" ${kn}${bk}`"+s[k+len("</section>`"):]
R("const V={\n","""// Sections shared by several views
const HB=[['h1a','h1b','/academy','M3 8l9-4 9 4-9 4zM7 10v5c3 2 7 2 10 0v-5'],['h2a','h2b','/academy#today','M4 19V5M4 19h16M8 15l3-4 3 2 5-6'],['h3a','h3b','/backtest/','M4 12a8 8 0 1 0 3-6M4 4v4h4M10 9l5 3-5 3z'],['h4a','h4b','/tools','M6 3h12v18H6zM9 7h6M9 12h1M14 12h1M9 16h1M14 16h1'],['h5a','h5b','https://app.jointradewise.com/app/','M6 3h12v18H6zM9 3v18M12 8h4M12 12h4']];
const HUB=k=>`<section class="sec"><h2>${t('hub')}</h2><p class="mut" style="margin-top:12px">${t('hubs')}</p><div class="hub n${HB.length-k}">${HB.slice(k).map(h=>`<a href="${h[2]}${h[2][0]==='h'?'?lang='+code():''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${h[3]}"/></svg><h3>${t(h[0])}</h3><p class="mut">${t(h[1])}</p><b class="vi">${t('opn')} →</b></a>`).join('')}</div></section>`;
const ART=()=>`<section class="sec"><h2>${t('art')}</h2><p class="mut" style="margin-top:12px">${t('arts')}</p><div class="ar">${X.AG[S.L].map((g,i)=>`<div><h3>${g}</h3>${AR.filter(a=>a[2]===i).map(a=>`<a href="/learn/${a[0]}">${a[1][S.L]}</a>`).join('')}</div>`).join('')}</div><p style="margin-top:22px"><a class="vi" href="/blog">${t('artl')} →</a></p></section>`;
// Local price is a guide only; checkout is in US dollars.
const LCP=()=>window.TW_CC==='VN'?` <span class="mut sm">(${t('loc')} ${(Math.round(9.99*__VND__/1000)*1000).toLocaleString('vi-VN')}₫)</span>`:'';
const V={
""")
R("""</div></section>
 <section class="sec story" id="sty">""","""</div></section>
 ${HUB(0)}
 <section class="sec story" id="sty">""")
R("""<h3 style="font-size:34px" class="vi">Pro</h3>${li(X.P[S.L])}<p class="mut sm">${t('soon')}</p></div></div></section>""","""<h3 style="font-size:34px" class="vi">App Pro</h3><p><b class="fig" style="font-size:26px">$9.99</b> ${t('py')}${LCP()}</p>${li(X.P[S.L])}<div><a class="go" href="https://payhip.com/b/v9Ark" target="_blank" rel="noopener">${t('pg')}</a></div><p class="mut sm"><a href="/refund">${t('soon')}</a></p></div></div><p style="margin-top:20px"><a class="vi" href="/product">${t('ce')} →</a></p></section>
 ${ART()}""")
R("""<dl class="gl" id="gl"></dl></section>`},""","""<dl class="gl" id="gl"></dl></section>${ART()}`},""")
R("""${O('ol','e3')}</div><p class="mut sm">${t('on')}</p></section></div>`},""","""${O('ol','e3')}</div><p class="mut sm">${t('on')}</p></section></div><p style="margin-top:26px"><a class="vi" href="/tools">${t('tl9')} →</a></p>`},""")
# ---------- navigation: / is the front page, /academy is the workspace
R("function go(v){","function go(v){if(v==='site'&&!HOME){location.href='/';return}if(HOME&&v!=='site'){S.view=v;if(v==='drill'&&(!S.d||S.d.done))S.d=fresh();save();location.href='/academy#'+v;return}")
R("addEventListener('popstate',()=>{const v=location.hash.slice(1)||'site';if(V[v]&&v!==S.view){","addEventListener('popstate',()=>{if(HOME)return;const v=location.hash.slice(1)||'learn';if(V[v]&&v!=='site'&&v!==S.view){if(v==='review'&&!S.qz||v==='result'&&!S.last)return go('learn');")
cut("function boot(d){","window.claude?.hot?.snapshot","""// Shared language choice: ?lang=, this browser, the cookie shared with the app, then the browser's own language.
const nrm=n=>{n=(n||'').toLowerCase().replace('_','-');const z=n.startsWith('zh')?(/tw|hk|mo|hant/.test(n)?'zh-TW':'zh-CN'):/^fil/.test(n)?'tl':n.split('-')[0];return LG.some(l=>l[0]===z)?z:''};
const keep=c=>{try{localStorage.setItem('tw_lang',c)}catch(e){}document.cookie='tw_lang='+c+';path=/;max-age=31536000;samesite=lax'+(/jointradewise\\.com$/.test(location.hostname)?';domain=.jointradewise.com;secure':'')};
const pick=()=>{const u=new URLSearchParams(location.search).get('lang');let l='';try{l=localStorage.getItem('tw_lang')}catch(e){}const k=(document.cookie.match(/(?:^|; )tw_lang=([^;]+)/)||[])[1];const c=nrm(u);if(c){keep(c);return c}return nrm(l)||nrm(k)||(navigator.languages||[navigator.language]).map(nrm).find(Boolean)||'en'};
async function chg(c){const ok=await setLang(c);if(ok){keep(c);draw()}else{const p=document.createElement('p');p.textContent=t('lgx');p.className='am';p.setAttribute('role','alert');$('#app').prepend(p)}return ok}
window.TW_ONLANG=chg;
// A restored copy is rebuilt field by field; nothing from the file is used as text or markup.
function clean(o){const n=v=>Number.isFinite(v)?v:0,pr=m=>Array.isArray(m)&&LES[m[0]]&&LES[m[0]].q[m[1]],dy=/^\\d{4}-\\d\\d-\\d\\d$/;if(!o||!Array.isArray(o.hist)||typeof o.done!=='object')return null;
 const r={hist:o.hist.slice(-500).map(h=>h&&h.score!=null&&SETUP[h.why]?{score:Math.min(100,Math.max(0,n(h.score))),R:n(h.R),why:h.why,err:(Array.isArray(h.err)?h.err:[]).filter(e=>['stop','size','target'].includes(e))}:{score:null}),done:{},miss:[],rp:[],dl:{},ci:Math.abs(n(o.ci)|0),ll:LES[o.ll]?o.ll:null};
 for(const l of LES)if(o.done&&Number.isFinite(o.done[l.id]))r.done[l.id]=Math.min(l.q.length,Math.max(0,o.done[l.id]|0));if(Array.isArray(o.miss))r.miss=o.miss.filter(pr).map(m=>[m[0],m[1]]);if(Array.isArray(o.rp))r.rp=o.rp.filter(m=>pr(m)&&dy.test(m[2])&&[1,3,7].includes(m[3])).map(m=>m.slice(0,4));
 for(const[k,v]of Object.entries(o.dl||{}))if(dy.test(k)&&Array.isArray(v))r.dl[k]=[0,1,2].map(i=>Math.max(0,n(v[i])|0));return r}
document.addEventListener('change',async e=>{if(e.target.id!=='bkr')return;const f=e.target.files[0];e.target.value='';let r=null;try{if(f&&f.size<3e6)r=clean(JSON.parse(await f.text()))}catch(x){}if(!r){$('#bkm').textContent=t('bkx');return}S={...S,...r,d:null,last:null,qz:null,view:'profile'};draw();$('#bkm').textContent=t('bko')});
function boot(){let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(o&&Array.isArray(o.hist)&&o.dl){S={...S,...o,L:0,lc:null}}
 const h=location.hash.slice(1),v=S.view;S.view=HOME?'site':V[h]&&h!=='site'?h:'learn';if(S.view==='drill'&&S.d&&S.d.done)S.view='today';if((S.view==='lesson'||S.view==='review')&&!S.qz||S.view==='result'&&!S.last)S.view='learn';
 const c=pick(),fin=()=>{draw(true);document.documentElement.classList.remove('tw-w')};S.L=0;setLang(c).then(fin,fin)}
""")
cut("window.claude?.hot?.snapshot","}\n</script>","boot();\n")
R("LG.some(l=>l[0]===z)","LG.some(l=>l[0]===z)")
R("fetch('tr/'+c+'.json')","fetch('/tw/ac-'+c.toLowerCase()+'.json?v='+VER)")
R("`https://fonts.googleapis.com/css2?family=Noto","`/tw/gf?family=Noto")
# language select + header now belong to the shared bar
cut(" $('#lng').innerHTML=","\n","")
cut("$('#lng').onchange","\n","")
cut(" for(const k of['learn','today','tools','profile'])$('#n-'+k)"," lesson();","""$('#ft').innerHTML=`<nav>${[['/academy','learn'],['/academy#today','h2a'],['/backtest/','h3a'],['/tools','h4a'],['https://app.jointradewise.com/app/?lang='+code(),'h5a'],['/markets','mk2'],['/calendar','cal'],['/blog','artl'],['/glossary','gt'],['/product','shp'],['/about','abt'],['/contact','ct'],['/terms','tc'],['/privacy','pv'],['/refund','rfd'],['/risk-disclosure','rsk']].map(q=>`<a href="${q[0]}">${t(q[1])}</a>`).join('')}</nav><p><b>${t('fr')}.</b> ${t('fr2')}</p><p>${t('ft')}</p>`;document.title=HOME?t('hh')+' | TradeWise':t('lt')+' | TradeWise Academy';
 window.TW_BAR?.setActive?.({lesson:'learn',review:'learn',learn:'learn',drill:'today',result:'today',today:'today',profile:'profile'}[S.view]||'');
""")
R("<div class=\"logo\" style=\"margin:0\">${$('header .logo svg').outerHTML}TradeWise</div>","<div class=\"logo\" style=\"margin:0\">__LOGO__TradeWise</div>")
cut("<header>","</header>","");R("</header>\n","")
# reset asks twice; backup
cut(" if(b.id==='reset'){","\n","""
 if(b.id==='reset'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent=t('rs2');b.classList.add('dn');return}S={L:S.L,lc:S.lc,hist:[],learned:false,ci:0,view:'today',d:null,last:null,les:0,step:0,done:{},miss:[],qz:null,ll:null,dl:{},rp:[],sk:0};return go('today')}
 if(b.id==='bks'){const{hist,done,miss,rp,dl,ci,ll}=S,a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'tradewise-academy',v:1,hist,done,miss,rp,dl,ci,ll})],{type:'application/json'}));a.download='tradewise-progress-'+DAY()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);return}""")
# ---------- chat through the site's own endpoint
cut("const brief=()=>","\nfunction near","""const brief=q=>{const i=S.view==='lesson'?S.les:near(q),l=LES[i];return '[TradeWise Academy learner. Reply in '+(LG.find(l=>l[0]===code())||LG[0])[1]+', plain text, at most 120 words. Explain the method only: no buy or sell signals, no predictions, no profit promises.'+(l?' Lesson '+(i+1)+', '+l.t[0]+': '+l.one[0]+' '+l.how[0]:'')+']\\n\\n'};""")
cut(" try{const f=await Promise.race("," catch(e){const i=near(q)"," try{const c=new AbortController(),k=setTimeout(()=>c.abort(),30000),r=await fetch('/api/support',{method:'POST',headers:{'content-type':'application/json'},credentials:'omit',signal:c.signal,body:JSON.stringify({messages:[...ch.h.slice(-8),{role:'user',content:brief(q)+q}]})});clearTimeout(k);const a=r.ok&&(await r.json()).answer;if(!a)throw 0;w.classList.remove('mut');w.textContent=a;ch.h=ms.concat({role:'assistant',content:a}).slice(-10)}\n")
R("// Chat: answers come from Claude with the lessons as its source. Without a connection it points to the closest lesson.","// Chat: the site's assistant gets the closest lesson as context. Without a connection it points to that lesson.")
# ---------- styles
R("</style></head><body>","""a.go,a.alt,label.alt{display:inline-flex;align-items:center;justify-content:center;min-height:44px;text-decoration:none;cursor:pointer}a.go{color:var(--inv)}a.alt{color:var(--ink)}a.vi{text-underline-offset:4px;display:inline-block;padding:8px 0}
.fl{position:relative;overflow:hidden}.fl input{position:absolute;inset:0;opacity:0;cursor:pointer}.fl:focus-within{outline:3px solid var(--bl);outline-offset:2px}
.hub{display:grid;grid-template-columns:repeat(var(--n,5),minmax(0,1fr));border-block:1px solid var(--line);margin-top:34px}.hub.n5{--n:5}.hub.n3{--n:3}.hub a{display:flex;flex-direction:column;gap:10px;padding:28px 20px;color:var(--ink);text-decoration:none;transition:background .2s}.hub a+a{border-inline-start:1px solid var(--line)}.hub a:hover{background:#0c0a14}.hub svg{width:30px;height:30px;color:var(--vi)}.hub p{font-size:15px}.hub b{margin-top:auto;font-size:15px}
@media(max-width:900px){.hub{grid-template-columns:minmax(0,1fr)!important}.hub a{padding:20px 4px;display:grid;grid-template-columns:44px 1fr;gap:4px 8px}.hub svg{grid-row:1/4}.hub a+a{border-inline-start:0;border-top:1px solid var(--line)}}
.ar{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:26px;margin-top:30px}.ar>div{border-top:1px solid var(--line);padding-top:16px}.ar a{display:block;padding:10px 0;color:var(--mut);text-decoration:none;font-size:15px;line-height:1.4}.ar a:hover{color:var(--ink)}@media(max-width:900px){.ar{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){.ar{grid-template-columns:minmax(0,1fr);gap:14px}.ar a{padding:12px 0}}
.wkr{display:flex;flex-wrap:wrap;gap:14px 26px;align-items:center}.wk{list-style:none;display:flex;gap:8px;margin:0;padding:0}.wk li{display:grid;justify-items:center;gap:5px;font-size:12px;color:var(--mut)}.wk i{font-style:normal;width:28px;height:28px;border-radius:50%;border:1px solid var(--line);display:grid;place-items:center;font-size:13px;color:#000}.wk .on i{background:var(--vi);border-color:var(--vi)}.wk .td i{box-shadow:0 0 0 2px #000,0 0 0 3px var(--mut)}
.bk{margin-top:56px;border-top:1px solid var(--line);padding-top:30px;display:grid;gap:18px}
footer nav{display:flex;flex-wrap:wrap;gap:2px 20px;margin-bottom:14px}footer nav a{color:var(--mut);text-decoration:none;min-height:44px;display:inline-flex;align-items:center;font-size:14px}footer nav a:hover{color:var(--ink)}footer{border-top:1px solid var(--line);margin-top:60px!important}
html.tw-w #app{visibility:hidden}
</style></head><body>""")
R("${Math.round(100/(1+v.tg))}%. 2R: 33%.`","${Math.round(100/(1+v.tg))}%.${v.tg===2?'':' 2R: 33%.'}`")
s=s.replace('</style></head>','.days i{flex:0 1 34px!important}main{padding-top:clamp(24px,4vw,48px)!important}.hero{margin-top:calc(-1*clamp(24px,4vw,48px))!important}\n</style></head>',1)

# hero: new futures draw over the old ones (never empty), taller stage on big screens
R("fan=[],ghost=[];","fan=[],ghost=[],ofan=null,ogh=null;")
R("const roll=T=>{born=T;","const roll=T=>{ofan=born?fan:null;ogh=born?ghost:null;born=T;")
R("T-born>4200)roll(T)","T-born>6500)roll(T)")
R(",out=still?1:Math.min(1,(4200-(T-born))/500),n=Math.ceil(ghost.length*age);",",n=Math.ceil(ghost.length*age);")
R("fan.forEach((f,j)=>{g.strokeStyle=`rgba(169,139,255,${(.12+(j%4)*.06)*out})`;g.beginPath();const[x0,z0]=pos(VIS-1),o=P(x0,nz(src[VIS-1][3]),z0);g.moveTo(o[0],o[1]);for(let i=0;i<n;i++){const[x,z]=pos(VIS+i),p=P(x,nz(f[i][3]),z);g.lineTo(p[0],p[1])}g.stroke()});","fan.forEach((f,j)=>{g.strokeStyle=`rgba(169,139,255,${.12+(j%4)*.06})`;g.beginPath();const[x0,z0]=pos(VIS-1),o=P(x0,nz(src[VIS-1][3]),z0);g.moveTo(o[0],o[1]);for(let i=0;i<(ofan?f.length:n);i++){const[x,z]=pos(VIS+i),p=P(x,nz((i<n?f:ofan[j])[i][3]),z);if(ofan&&i===n)g.moveTo(p[0],p[1]);else g.lineTo(p[0],p[1])}g.stroke()});")
R("for(let i=0;i<n;i++)box(VIS+i,ghost[i],true,.95*out);","for(let i=0;i<(ogh?ghost.length:n);i++)box(VIS+i,(i<n?ghost:ogh)[i],true,.95);")
s=s.replace("min(780px","min(1000px")

# anonymous day counts (no id, no email): new learner, came back after 1/7/30 days, lessons and drills finished
R("mark=k=>{const a=DY3().slice();a[k]++;S.dl[DAY()]=a};","mark=k=>{const a=DY3().slice();a[k]++;S.dl[DAY()]=a;count(k)};const evq=e=>{try{if(navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;navigator.sendBeacon('/tw/ev',new Blob([JSON.stringify({e})],{type:'application/json'}))}catch(e){}},count=k=>{let q;try{q=JSON.parse(localStorage.getItem('tw-ac-ev'))||{};const once=e=>{if(!q[e]){q[e]=1;localStorage.setItem('tw-ac-ev',JSON.stringify(q));evq(e)}},ds=Object.keys(S.dl).sort(),n=Math.round((new Date(DAY()+'T12:00')-new Date(ds[0]+'T12:00'))/864e5);if(ds.length===1)once('ac_new');if(n>=1&&n<7)once('ac_r1');if(n>=7&&n<30)once('ac_r7');if(n>=30)once('ac_r30')}catch(e){}if(k===0)evq('ac_lesson');if(k===1)evq('ac_drill')};")

# plan rows are buttons; review/exam use data-act (two ids on one button broke Start)
R("""!rv,'id="rv"']""","""!rv,'data-act="rv"']""")
R("""a[2]>0,'id="ex"']""","""a[2]>0,'data-act="ex"']""")
R("<b>${q[0]}</b><span class=\"mut sm\">${q[1]} ${t('m')}</span></li>`).join('')}</ol>\n <div class=\"row\">${go1","<button class=\"pl\" ${q[3]}>${q[0]}</button><span class=\"mut sm\">${q[1]} ${t('m')}</span></li>`).join('')}</ol>\n <div class=\"row\">${go1")
R("if(b.id==='ex'){","if(b.id==='ex'||D.act==='ex'){")
R("if(b.id==='rv'){","if(b.id==='rv'||D.act==='rv'){")
s=s.replace('</style></head>','.steps .pl{all:unset;box-sizing:border-box;flex:1;font-weight:600;cursor:pointer;min-height:28px;padding:2px 0}.steps .pl:hover{color:var(--vi)}.steps .pl:focus-visible{outline:2px solid var(--vi);outline-offset:4px;border-radius:6px}\n</style></head>',1)

# QA fixes: never show a chart's future before the decision
R("CASES[(k=>k<7?k:k+1)(S.ci%(CASES.length-1))]","CASES[(k=>k<6?k+1:k+2)((S.view==='result'&&S.last&&S.last.ci!=null?S.last.ci:S.ci)%(CASES.length-2))]")
R("fin=()=>{clearInterval(timer);d.done=true;S.last.dy=DAY();S.hist.push(S.last);mark(1);go('result')};","fin=v=>{if(fin0!==fin)return;fin0=null;clearInterval(timer);clearTimeout(timer);d.done=true;S.last.dy=DAY();S.last.ci=S.ci;S.hist.push(S.last);mark(1);go(typeof v==='string'?v:'result')};")
R("function place(){","let fin0=null;function place(){if(fin0)return;")
R("document.querySelectorAll('#pn button,#pn input').forEach(b=>b.disabled=true);","fin0=fin;document.querySelectorAll('#pn button,#pn input').forEach(b=>b.disabled=true);")
R("addEventListener('popstate',()=>{if(HOME)return;","addEventListener('popstate',()=>{if(HOME)return;if(fin0)return fin0();")
R("function go(v){","function go(v){if(fin0)return fin0(v);")
R("async function chg(c){","async function chg(c){if(fin0)fin0();")
R("const eps=.03;\n  if(d.stop<q.n-eps)","const nd=+f(q.n);\n  if(d.stop<nd)")
R("Math.round(gain(sl.value/100,60)*100)+'%'","pct(gain(sl.value/100,60))")
R("const lab=()=>{","const pct=v=>v>.995?'>99%':v<.005?'<1%':Math.round(v*100)+'%',lab=()=>{")
R("'beyond the last swing','ngoài đỉnh/đáy gần nhất'","'beyond the last swing and normal candle size','ngoài đỉnh/đáy gần nhất và biên độ nến thường'")
R("Below is what price did.","The chart shows what price did.")
R("<b>${t('tom')}:</b>","<b>${t('tom').replace(/\\s*[:：]\\s*$/,'')}:</b>")
R("const f=(x,n=2)=>","const plu=(n,k)=>S.L===0&&n===1?t(k).replace(/s$/,''):t(k);const f=(x,n=2)=>")
R("': '+rv+' '+t('qs')","': '+rv+' '+plu(rv,'qs')")
R("${n} ${t('times')}","${n} ${plu(n,'times')}")
R("S={...S,...o,L:0,lc:null}","S={...S,...o,L:0,lc:null};S.done=S.done||{};S.dl=S.dl||{};for(const k of['miss','rp'])if(!Array.isArray(S[k]))S[k]=[]")
# Arabic: keep each number with its sign and unit in left-to-right order
R("\nboot();","\nconst NUM=/[+−-]?\\$?\\d+(?:[.,:/–-]\\d+)*(?: \\d\\d:\\d\\d)?(?:%|\\s?(?:R|oz)\\b)?/g,iso=n=>{if(n.nodeType===3){if(/\\d/.test(n.data)&&!n.data.includes('\\u2066')&&!/^(SCRIPT|STYLE)$/.test(n.parentNode?.nodeName))n.data=n.data.replace(NUM,'\\u2066$&\\u2069')}else n.childNodes.forEach(iso)};new MutationObserver(l=>{if(S.L===2&&S.lc==='ar')for(const m of l)m.type==='characterData'?iso(m.target):m.addedNodes.forEach(iso)}).observe($('#app'),{childList:true,subtree:true,characterData:true});\nboot();")
s=s.replace('</style></head>','[dir=rtl] .fig{text-align:right}\n</style></head>',1)

# /#faq is linked from every classic page's footer
R("<section class=\"sec two\" style=\"align-items:start\"><h2>${t('qh')}</h2>","<section class=\"sec two\" id=\"faq\" style=\"align-items:start;scroll-margin-top:90px\"><h2>${t('qh')}</h2>")
R("fin=()=>{draw(true);document.documentElement.classList.remove('tw-w')}","toFaq=()=>{if(HOME&&location.hash==='#faq')requestAnimationFrame(()=>$('#faq')?.scrollIntoView())},fin=()=>{draw(true);document.documentElement.classList.remove('tw-w');toFaq();addEventListener('load',toFaq);addEventListener('hashchange',toFaq)}")

# ---------- colour + 3D redesign: match the homepage (23 Dec) ----------
i=s.index("learn(){const n=");j=s.index("<section class=\"sec\"><div class=\"row\" style=\"justify-content:space-between;margin-bottom:22px\"><h2>${t('gt')}</h2>",i)
s=s[:i]+"""learn(){const n=Object.keys(S.done).length,nx=LES.findIndex(l=>S.done[l.id]==null),ms=dueQ().length,SCN=['candles','zones','risk','plan','odds'];
 return `<section class="ahero"><canvas data-3d="candles" data-c="#b15cff" data-x=".62" data-t="3" aria-hidden="true"></canvas><div class="in"><span class="tag">${t('h1a')}</span><h1>${t('lt')}</h1><p>${t('ld')}</p><div class="row">${nx<0?`<button class="go" data-go="drill">${t('up2')}</button>`:`<button class="go" data-les="${nx}">${n?t('nx'):t('start')}</button>`}${ms?`<button class="alt" id="rv">${t('rev')} (${ms})</button>`:''}<button class="alt" id="ex" title="${t('exd')}">${t('exm')}</button></div><div class="prg">${STG.map((g,i)=>{const a=LES.filter(l=>l.s===i),d=a.filter(l=>S.done[l.id]!=null).length;return `<i style="--c:${g.c}"><b style="width:${d/a.length*100}%"></b></i>`}).join('')}</div><p class="mut sm"><b class="fig">${n}/${LES.length}</b> ${t('don')}</p></div></section>
 ${STG.map((g,i)=>`<section class="stg" style="--c:${g.c}"><div class="sc"><canvas data-3d="${SCN[i]}" data-c="${g.c}" data-t="${i*2}" aria-hidden="true"></canvas><div><h2>${g.n[S.L]}</h2><p>${g.d[S.L]}</p></div></div><div class="lc">${LES.map((l,j)=>l.s!==i?'':`<button class="lcard${j===nx?' nx':''}" data-les="${j}">${FIG(l.fig,'ok')}<span class="nm">${j+1}</span><b>${l.t[S.L]}</b><small>${l.one[S.L]}</small><span class="mut sm">${S.done[l.id]==null?(j===nx?`<b class="k">${t('nx')}</b>`:'5 '+t('m')):'✓ '+S.done[l.id]+'/'+l.q.length+' '+t('cr')}</span></button>`).join('')}</div></section>`).join('')}
 <section class="proad"><canvas data-3d="tower" data-c="#b15cff" data-x=".6" aria-hidden="true"></canvas><div class="in"><span class="tag">Complete Edition</span><h2>${t('pe1')}</h2><p>${t('pe2')}</p><a class="go" href="/course">${t('pe3')}</a></div></section>
 """+s[j:]
R("'nd0':[","'pe1':['23 modules, taught step by step','23 module, dạy từng bước'],'pe2':['The full guide as interactive lessons: worked examples, right and wrong, questions and checklists.','Toàn bộ cuốn sách thành bài học tương tác: ví dụ có số, đúng và sai, câu hỏi và checklist.'],'pe3':['Open the course','Mở khoá học'],'nd0':[") if "'nd0':[" in s else R("nd0:[","pe1:['23 modules, taught step by step','23 module, dạy từng bước'],pe2:['The full guide as interactive lessons: worked examples, right and wrong, questions and checklists.','Toàn bộ cuốn sách thành bài học tương tác: ví dụ có số, đúng và sai, câu hỏi và checklist.'],pe3:['Open the course','Mở khoá học'],nd0:[") if "nd0:[" in s else R('"nd0": [','"pe1": ["23 modules, taught step by step","23 module, dạy từng bước"],"pe2": ["The full guide as interactive lessons: worked examples, right and wrong, questions and checklists.","Toàn bộ cuốn sách thành bài học tương tác: ví dụ có số, đúng và sai, câu hỏi và checklist."],"pe3": ["Open the course","Mở khoá học"],"nd0": [')
R("$('#app').innerHTML=V[S.view]();","$('#app').innerHTML=(S.view!=='site'?`<nav class=\"sub\"><button data-go=\"learn\" ${['learn','lesson','review'].includes(S.view)?'class=\"on\"':''}>${t('h1a')}</button><button data-go=\"today\" ${['today','drill','result'].includes(S.view)?'class=\"on\"':''}>${t('h2a')}</button><a href=\"/course\">Complete Edition</a><a href=\"/backtest/\">${t('h3a')}</a></nav>`:'')+V[S.view]();window.TW3D&&TW3D.scan($('#app'));")
s=s.replace('Manrope','Be Vietnam Pro')
s=re.sub(r'font:([5-7]00 [^;}"]*?)Be Vietnam Pro',r'font:\1"Be Vietnam Pro"',s)
s=s.replace('</style></head>',open('pro.css').read()+'\n</style></head>',1)

R("${FIG(l.fig,q[0])}","${F3(l.fig,q[0])}")
R("function FIG(g,k){","function F3(g,k){const o=g[k],L=S.L;if(!g.p)return FIG(g,k);const q=k==='ok'?'up':'dn',f={p:g.p,w:g.w,Z:o.Z?[[o.Z[0],o.Z[1],'',q]]:[],L:(o.L||[]).map((z,i)=>[z[0],z[1][L],i?q:'ink']),M:o.M?[[o.M[0],o.M[1][L],o.M[2]?'lo':'hi']]:[]};return `<div class=\"f3\">${FIG(g,k)}<canvas data-3d=\"fig\" data-c=\"${STG[LES[S.les].s].c}\" data-fig=\"${JSON.stringify(f).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\"/g,'&quot;')}\" aria-hidden=\"true\"></canvas></div>`}\nfunction FIG(g,k){")
HL='''<script>try{var h=localStorage.getItem("tw-lang"),s=localStorage.getItem("tw_lang");if(h&&h!==localStorage.getItem("tw_hl")){localStorage.setItem("tw_hl",h);if(h==="vi"&&s!=="vi"||h==="en"&&s==="vi")localStorage.setItem("tw_lang",h)}}catch(e){}</script>'''
s=s.replace('</head>',HL+'</head>',1)
s=s.replace('__VER__','@@VER@@').replace('__VND__','26300')
open('src_live.html','w').write(s);print(len(s))
