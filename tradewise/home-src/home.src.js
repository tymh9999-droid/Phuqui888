
(()=>{
const $=id=>document.getElementById(id);
const usd=(n,d=2)=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
function rng(s){s=Math.abs(Math.floor(s))%2147483646+1;return()=>(s=(s*16807)%2147483647)/2147483647}
function walk(seed,n,drift=.6,vol=1){const r=rng(seed);let v=0;const a=[0];for(let i=1;i<n;i++){v+=drift+(r()-.5)*4*vol;a.push(v)}return a}
function pathOf(a,W,H,pad=6){const mn=Math.min(...a),mx=Math.max(...a);const pts=a.map((v,i)=>[i*W/(a.length-1),H-pad-(v-mn)/((mx-mn)||1)*(H-pad*2)]);return{d:pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(''),pts}}
let uid=0;
function spark(seed,up=true,W=110,H=30,col){const {d,pts}=pathOf(walk(seed,24,up?.5:-.5),W,H,3);const c=col||(up?'#cccccc':'#ea3943');const id='sg'+(uid++);const l=pts[pts.length-1];
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${W} ${H}L0 ${H}Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="${l[0]}" cy="${l[1]}" r="2.5" fill="#fff"/></svg>`}
function countUp(el,to,{pre='',suf='',dec=0,dur=1800}={}){const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,4),v=to*e;el.textContent=pre+v.toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;if(k<1)requestAnimationFrame(f)})(t0)}
const cuOpts=el=>({pre:el.dataset.pre||'',suf:el.dataset.suf||'',dec:+(el.dataset.dec||0)});

/* theme toggle */
$('thm').onclick=()=>{const h=document.documentElement,n=h.getAttribute('data-theme')==='light'?'dark':'light';h.setAttribute('data-theme',n);try{localStorage.setItem('tw-theme',n)}catch(e){}};
/* spotlight */
document.addEventListener('pointermove',e=>{const g=e.target.closest&&e.target.closest('.spot');if(!g)return;const r=g.getBoundingClientRect();g.style.setProperty('--mx',(e.clientX-r.left)+'px');g.style.setProperty('--my',(e.clientY-r.top)+'px')});

/* ===== HERO live chart + crosshair ===== */
const hc=$('heroChart'),hx=hc.getContext('2d');const hero=$('top');
let HW=0,HH=0,DPR=1,cand=[],mouse=null,shift=0,lastT=0;const CW=14;const hr=rng(424242);let lastClose=21480;
function newCandle(){const o=lastClose,c=o+(hr()-.49)*18,h=Math.max(o,c)+hr()*8,l=Math.min(o,c)-hr()*8;lastClose=c;return{o,c,h,l}}
function hsize(){DPR=Math.min(2,devicePixelRatio||1);HW=hero.clientWidth;HH=hero.clientHeight;hc.width=HW*DPR;hc.height=HH*DPR;hx.setTransform(DPR,0,0,DPR,0,0);const need=Math.ceil(HW/CW)+3;while(cand.length<need)cand.push(newCandle())}
hsize();addEventListener('resize',hsize);
hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();mouse=[e.clientX-r.left,e.clientY-r.top]});
hero.addEventListener('pointerleave',()=>mouse=null);
function hdraw(t){if(innerWidth<760&&(window.__hf=!window.__hf)){requestAnimationFrame(hdraw);return}if(!lastT)lastT=t;const dt=Math.min(64,t-lastT);lastT=t;shift+=dt*.012;if(shift>=CW){shift-=CW;cand.shift();cand.push(newCandle())}
  const vis=cand;let mn=Infinity,mx=-Infinity;for(const c of vis){mn=Math.min(mn,c.l);mx=Math.max(mx,c.h)}const pad=(mx-mn)*.15;mn-=pad;mx+=pad;
  const sy=v=>HH*.18+(1-(v-mn)/(mx-mn))*HH*.64;
  hx.clearRect(0,0,HW,HH);
  hx.strokeStyle='rgba(255,255,255,.035)';hx.lineWidth=1;for(let y=0;y<HH;y+=60){hx.beginPath();hx.moveTo(0,y+.5);hx.lineTo(HW,y+.5);hx.stroke()}for(let x=0;x<HW;x+=120){hx.beginPath();hx.moveTo(x+.5,0);hx.lineTo(x+.5,HH);hx.stroke()}
  vis.forEach((c,i)=>{const x=i*CW-shift,up=c.c>=c.o;hx.strokeStyle=hx.fillStyle=up?'rgba(22,199,132,.8)':'rgba(234,57,67,.75)';hx.beginPath();hx.moveTo(x+CW/2,sy(c.h));hx.lineTo(x+CW/2,sy(c.l));hx.stroke();const y1=sy(Math.max(c.o,c.c)),y2=sy(Math.min(c.o,c.c));hx.fillRect(x+3,y1,CW-6,Math.max(1.5,y2-y1))});
  const last=vis[vis.length-1],ly=sy(last.c);hx.setLineDash([4,4]);hx.strokeStyle='rgba(255,255,255,.6)';hx.beginPath();hx.moveTo(0,ly);hx.lineTo(HW,ly);hx.stroke();hx.setLineDash([]);
  hx.fillStyle='#262626';hx.fillRect(HW-74,ly-10,74,20);hx.fillStyle='#fff';hx.font='600 11px JetBrains Mono, monospace';hx.fillText(last.c.toFixed(2),HW-68,ly+4);
  if(mouse){const [x,y]=mouse;hx.setLineDash([3,4]);hx.strokeStyle='rgba(255,255,255,.35)';hx.beginPath();hx.moveTo(0,y);hx.lineTo(HW,y);hx.moveTo(x,0);hx.lineTo(x,HH);hx.stroke();hx.setLineDash([]);
    const price=mn+(1-(y-HH*.18)/(HH*.64))*(mx-mn);hx.fillStyle='#1f1a2e';hx.fillRect(HW-74,y-10,74,20);hx.fillStyle='#e6e6e6';hx.fillText(price.toFixed(2),HW-68,y+4);
    const idx=Math.floor((x+shift)/CW),c=vis[idx];if(c){const tm=new Date(Date.now()-(vis.length-idx)*300000);const lab=`O ${c.o.toFixed(2)}  H ${c.h.toFixed(2)}  L ${c.l.toFixed(2)}  C ${c.c.toFixed(2)}  ${String(tm.getHours()).padStart(2,'0')}:${String(tm.getMinutes()).padStart(2,'0')}`;
      hx.fillStyle='rgba(19,19,19,.85)';hx.fillRect(x+12,y+12,hx.measureText(lab).width+16,22);hx.fillStyle=c.c>=c.o?'#16c784':'#e6e6e6';hx.fillText(lab,x+20,y+27)}}
  (window.__vis.hero!==false&&!document.hidden?requestAnimationFrame(hdraw):setTimeout(()=>{lastT=0;requestAnimationFrame(hdraw)},300))} requestAnimationFrame(hdraw);

/* word swap */
const words=['xác suất','kỷ luật','dữ liệu','lợi thế'];let wi=0;const swe=$('swapw');
setInterval(()=>{swe.classList.add('out');setTimeout(()=>{wi=(wi+1)%words.length;swe.textContent=words[wi];swe.classList.remove('out')},450)},2800);

/* portfolio chart morph */
const ranges={'1D':[11,.15,.6],'1W':[22,-.05,.8],'1M':[33,.4,1],'3M':[44,.5,1],'1Y':[55,.55,1.1],'ALL':[66,.65,1.1]};
const chg={'1D':212.4,'1W':-318.9,'1M':1104.2,'3M':1688.5,'1Y':2402.7,'ALL':2915.46};const TOT=24532.18,N=60;let curA=null;
$('pfSvg').innerHTML=`<defs><linearGradient id="pfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16c784" stop-opacity=".55"/><stop offset=".6" stop-color="#16c784" stop-opacity=".12"/><stop offset="1" stop-color="#16c784" stop-opacity="0"/></linearGradient><filter id="glf"><feGaussianBlur stdDeviation="4"/></filter></defs>${[0,1,2,3].map(i=>`<line x1="0" x2="500" y1="${20+i*50}" y2="${20+i*50}" stroke="rgba(255,255,255,.05)"/>`).join('')}<path id="pfA" fill="url(#pfg)"/><path id="pfG" fill="none" stroke="#16c784" stroke-width="5" opacity=".5" filter="url(#glf)"/><path id="pfL" fill="none" stroke="#5ee0a8" stroke-width="2.2" stroke-linejoin="round"/><line id="pfV" y1="0" y2="190" stroke="rgba(255,255,255,.35)" stroke-dasharray="3 4"/><circle id="pfH" r="6" fill="#fff" stroke="#cccccc" stroke-width="3"/><circle id="pfD" r="5" fill="#fff" style="filter:drop-shadow(0 0 6px #cccccc)"/>`;
const norm=a=>{const mn=Math.min(...a),mx=Math.max(...a);return a.map(v=>(v-mn)/((mx-mn)||1))};
function drawPf(a){const W=500,H=190;const pts=a.map((v,i)=>[i*W/(a.length-1),H-12-v*(H-30)]);const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('');$('pfL').setAttribute('d',d);$('pfG').setAttribute('d',d);$('pfA').setAttribute('d',d+`L${W} ${H}L0 ${H}Z`);const l=pts[pts.length-1];$('pfD').setAttribute('cx',l[0]);$('pfD').setAttribute('cy',l[1])}
let pfHover=null,pfAuto=0;
function pfScrub(i){if(!curA)return;const W=500,H=190,x=i*W/(curA.length-1),y=H-12-curA[i]*(H-30);$('pfV').setAttribute('x1',x);$('pfV').setAttribute('x2',x);$('pfH').setAttribute('cx',x);$('pfH').setAttribute('cy',y);
  const r=$('pfSvg').getBoundingClientRect();const tip=$('pfTip');tip.style.left=Math.min(r.width-60,Math.max(60,x/W*r.width))+'px';tip.style.top=(y/H*r.height)+'px';
  const on=document.querySelector('#tabs button.on');const k=on?on.textContent:'ALL';const span={'1D':1,'1W':7,'1M':30,'3M':90,'1Y':365,'ALL':900}[k];const dt=new Date(Date.now()-(curA.length-1-i)/(curA.length-1)*span*864e5);
  const ch=chg[k];const v=(TOT-ch)+(curA[i]-.15)*ch*1.15;$('pfTipD').textContent=dt.toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'});$('pfTipV').textContent=usd(Math.max(1000,v))+' USD'}
$('pfSvg').addEventListener('pointermove',e=>{const r=$('pfSvg').getBoundingClientRect();pfHover=Math.max(0,Math.min(N-1,Math.round((e.clientX-r.left)/r.width*(N-1))));pfScrub(pfHover)});
$('pfSvg').addEventListener('pointerleave',()=>pfHover=null);
setInterval(()=>{if(pfHover!==null||document.hidden||window.__vis.pf===false)return;pfAuto=(pfAuto+1)%120;pfScrub(Math.round(N*.1+(Math.sin(pfAuto/120*Math.PI*2)*.5+.5)*N*.85)%N)},110);
function placeInd(){const on=$('tabs').querySelector('button.on');$('ind').style.left=on.offsetLeft+'px';$('ind').style.width=on.offsetWidth+'px'}
function setRange(k,first){const [s,dr,vo]=ranges[k];const tgt=norm(walk(s,N,dr,vo));const from=curA||tgt.map(()=>0);const t0=performance.now(),dur=first?1600:700;
  (function f(t){const q=Math.min(1,(t-t0)/dur),e=q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;curA=from.map((v,i)=>v+(tgt[i]-v)*e);drawPf(curA);if(q<1)requestAnimationFrame(f)})(t0);
  const ch=chg[k],pct=ch/(TOT-ch)*100,c=$('pfChg');c.className='chg '+(ch>=0?'up':'dn');c.textContent=(ch>=0?'+ ':'− ')+usd(Math.abs(ch))+' ('+Math.abs(pct).toFixed(2)+'%) '+(ch>=0?'▲':'▼');
  $('tabs').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.textContent===k));placeInd()}
$('tabs').addEventListener('click',e=>{if(e.target.tagName==='BUTTON')setRange(e.target.textContent)});
setRange('ALL',true);countUp($('pfVal'),TOT,{pre:'$',dec:2,dur:2000});
$('pf').querySelectorAll('[data-count]').forEach(c=>countUp(c,+c.dataset.count,cuOpts(c)));
addEventListener('resize',placeInd);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(placeInd);

/* ===== market data (simulated) ===== */
const TVL=(k,f)=>`<img src="https://s3-symbol-logo.tradingview.com/${k}.svg" alt="${f}" loading="lazy" decoding="async" onerror="this.parentNode.textContent=this.alt">`;
const M=[
 {s:'BTC/USDT',lg:'crypto/XTVCBTC',n:'Bitcoin',p:104347.43,c:1.09,col:'247,147,26',bg:'#f7931a',t:'₿',wr:58},
 {s:'ETH/USDT',lg:'crypto/XTVCETH',n:'Ethereum',p:3529.42,c:-2.01,col:'98,126,234',bg:'#627eea',t:'Ξ',wr:54},
 {s:'NQ1!',lg:'indices/nasdaq-100',n:'Nasdaq 100',p:21480.25,c:0.84,col:'255,255,255',bg:'#262626',t:'NQ',wr:62},
 {s:'XAU/USD',lg:'metal/gold',n:'Vàng',p:2687.30,c:0.42,col:'234,179,8',bg:'#ca8a04',t:'Au',wr:57},
 {s:'ES1!',lg:'indices/s-and-p-500',n:'S&P 500',p:6045.50,c:0.31,col:'22,199,132',bg:'#059669',t:'ES',wr:59},
 {s:'SOL/USDT',lg:'crypto/XTVCSOL',n:'Solana',p:176.34,c:3.44,col:'20,241,149',bg:'#9945ff',t:'S',wr:55},
 {s:'EUR/USD',lg:'country/EU',n:'Euro',p:1.0842,c:-0.18,col:'59,130,246',bg:'#2563eb',t:'€',wr:53},
 {s:'GBP/USD',lg:'country/GB',n:'Bảng Anh',p:1.2714,c:0.12,col:'236,72,153',bg:'#db2777',t:'£',wr:52},
];
const dp=m=>m.p<10?4:2;
$('tick').innerHTML=[...M,...M].map((m,i)=>`<span class="it"><span class="coin">${TVL(m.lg,m.t)}</span><b>${m.s}</b><span class="tp" data-i="${i%M.length}">${usd(m.p,dp(m))}</span><span class="${m.c>=0?'up':'dn'} tc2" data-i="${i%M.length}">${m.c>=0?'+':''}${m.c.toFixed(2)}%</span></span>`).join('');

/* ===== 3D ring ===== */
const car=$('carousel'),n=M.length,step=360/n;
let R=Math.round(125/Math.tan(Math.PI/n))+70;
car.innerHTML=M.map((m,i)=>`<div class="mc" data-i="${i}" style="--c:${m.col}"><div class="hd"><span class="ic tvic">${TVL(m.lg,m.t)}</span><div><small>${m.s}</small><b>${m.n}</b></div></div><div class="pr">Giá<b class="lp" data-i="${i}">${usd(m.p,dp(m))}</b></div><span class="ch ${m.c>=0?'up':'dn'}">${m.c>=0?'+':'−'} ${Math.abs(m.c).toFixed(2)}%</span>${spark(i*97+5,m.c>=0,210,80,m.c>=0?'#16c784':'#ea3943')}<div class="prob"><span>Xác suất setup</span><b>${m.wr}%</b></div></div>`).join('');
const cards=[...car.children];let ang=0,tgtAng=0,drag=null,moved=0,idle=0,front=0;
function layout(){R=innerWidth<600?Math.round(125/Math.tan(Math.PI/n))-10:Math.round(125/Math.tan(Math.PI/n))+70;
  cards.forEach((c,i)=>{c.style.transform=`rotateY(${i*step}deg) translateZ(${R}px)`})}
layout();addEventListener('resize',layout);
function ringTick(){if(!drag){idle++;if(idle>240)tgtAng-=.12}ang+=(tgtAng-ang)*.08;car.style.transform=`translateZ(${-R}px) rotateY(${ang}deg)`;
  const f=((Math.round(-ang/step)%n)+n)%n;
  cards.forEach((c,i)=>{const rel=((i*step+ang)%360+540)%360-180;const k=Math.cos(rel*Math.PI/180);c.style.opacity=(.25+.75*Math.max(0,k)).toFixed(3);c.style.filter=k>.95?'none':`blur(${((1-k)*2).toFixed(2)}px)`});
  if(f!==front||!$('ringinfo').innerHTML){front=f;cards.forEach((c,i)=>c.classList.toggle('front',i===f));const m=M[f];$('ringinfo').innerHTML=`<b>${m.s}</b> · xác suất setup <b>${m.wr}%</b>`}
  (window.__vis.ring!==false&&!document.hidden?requestAnimationFrame(ringTick):setTimeout(()=>requestAnimationFrame(ringTick),300))} requestAnimationFrame(ringTick);
const st3=$('stage3d');
st3.addEventListener('pointerdown',e=>{drag={x:e.clientX,a:tgtAng};moved=0;idle=0;st3.setPointerCapture(e.pointerId)});
st3.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;moved=Math.max(moved,Math.abs(dx));tgtAng=drag.a+dx*.35});
st3.addEventListener('pointerup',e=>{if(!drag)return;tgtAng=Math.round(tgtAng/step)*step;drag=null;idle=0;
  if(moved<6){const el=document.elementFromPoint(e.clientX,e.clientY);const c=el&&el.closest('.mc');if(c){const i=+c.dataset.i;if(i===front)openD(i);else{const rel=((i*step+tgtAng)%360+540)%360-180;tgtAng-=rel}}}});
st3.addEventListener('pointercancel',()=>{drag=null});
$('prev').onclick=()=>{tgtAng=Math.round(tgtAng/step)*step+step;idle=0};
$('next').onclick=()=>{tgtAng=Math.round(tgtAng/step)*step-step;idle=0};

/* live ticks */
let dIdx=0;
setInterval(()=>{const i=Math.floor(Math.random()*M.length),m=M[i];const d=(Math.random()-.48)*m.p*.0012;m.p+=d;m.c+=d/m.p*100;
  document.querySelectorAll(`.tp[data-i="${i}"],.lp[data-i="${i}"]`).forEach(el=>{el.textContent=usd(m.p,dp(m));el.classList.remove('flash-up','flash-dn');void el.offsetWidth;el.classList.add(d>=0?'flash-up':'flash-dn')});
  document.querySelectorAll(`.tc2[data-i="${i}"]`).forEach(el=>{el.className=(m.c>=0?'up':'dn')+' tc2';el.textContent=(m.c>=0?'+':'')+m.c.toFixed(2)+'%'});
  if($('drawer').classList.contains('open')&&i===dIdx)calcD();
},900);

/* ===== GAME ===== */
const G={round:0,score:0,streak:0,busy:false,c:[],seed:Date.now()%100000};const SHOWN=34,HIDE=6;
function genGame(){const r=rng(G.seed+G.round*7919);let p=21480;G.c=[];for(let i=0;i<SHOWN+HIDE;i++){const o=p,c=o+(r()-.5)*22,h=Math.max(o,c)+r()*8,l=Math.min(o,c)-r()*8;G.c.push({o,c,h,l});p=c}}
function drawGame(reveal,dir){const W=600,H=330,cs=G.c.slice(0,SHOWN+reveal);let mn=Infinity,mx=-Infinity;G.c.forEach(c=>{mn=Math.min(mn,c.l);mx=Math.max(mx,c.h)});const pad=(mx-mn)*.08;mn-=pad;mx+=pad;
  const cw=W/(SHOWN+HIDE+1),sy=v=>H-(v-mn)/(mx-mn)*H;let s='';
  for(let y=0;y<H;y+=55)s+=`<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="rgba(255,255,255,.04)"/>`;
  const ex=SHOWN*cw;s+=`<rect x="${ex}" y="0" width="${W-ex}" height="${H}" fill="rgba(255,255,255,.06)"/><line x1="${ex}" x2="${ex}" y1="0" y2="${H}" stroke="rgba(255,255,255,.5)" stroke-dasharray="4 4"/><text x="${ex+8}" y="18" fill="#cccccc" font-size="11" font-family="JetBrains Mono">${reveal?'KẾT QUẢ':'?'}</text>`;
  const entry=G.c[SHOWN-1].c,ey=sy(entry);s+=`<line x1="0" x2="${W}" y1="${ey}" y2="${ey}" stroke="rgba(255,255,255,.25)" stroke-dasharray="2 4"/>`;
  cs.forEach((c,i)=>{const x=i*cw+cw/2,up=c.c>=c.o,col=up?'#16c784':'#ea3943',isNew=i>=SHOWN;
    s+=`<g${isNew?' style="animation:none"':''}><line x1="${x}" x2="${x}" y1="${sy(c.h)}" y2="${sy(c.l)}" stroke="${col}" stroke-width="1"/><rect x="${x-cw*.32}" y="${sy(Math.max(c.o,c.c))}" width="${cw*.64}" height="${Math.max(1.5,Math.abs(sy(c.o)-sy(c.c)))}" fill="${col}" rx="1"${isNew?' stroke="#fff" stroke-width=".6"':''}/></g>`});
  if(dir){s+=`<text x="${ex-10}" y="${ey+(dir>0?-12:22)}" text-anchor="end" fill="${dir>0?'#16c784':'#ea3943'}" font-size="13" font-weight="700" font-family="Inter">${dir>0?'▲ LONG':'▼ SHORT'}</text>`}
  $('gSvg').innerHTML=s;$('gPx').textContent='Giá vào: '+entry.toFixed(2)}
function gNew(){if(G.busy)return;if(G.round>=10){G.round=0;G.score=0;G.streak=0;G.seed=Date.now()%100000}genGame();drawGame(0);$('gL').disabled=$('gS').disabled=false;
  const m=$('gMsg');m.className='gmsg';m.textContent=`Lượt ${G.round+1}/10 · Chọn hướng: giá sẽ lên hay xuống sau 6 nến?`;updStats()}
function updStats(){$('gScore').textContent=G.score+'/'+G.round;$('gRate').textContent=G.round?Math.round(G.score/G.round*100)+'%':'–';$('gStreak').textContent=G.streak}
function confetti(el){const r=el.getBoundingClientRect();const cols=['#cccccc','#16c784','#ffffff','#fff','#e6e6e6'];for(let i=0;i<36;i++){const s=document.createElement('i');s.className='conf';s.style.left=(r.left+r.width/2)+'px';s.style.top=(r.top+r.height/2)+'px';s.style.background=cols[i%cols.length];s.style.setProperty('--dx',(Math.random()-.5)*420+'px');s.style.setProperty('--dy',(-Math.random()*260-40)+'px');s.style.setProperty('--r',(Math.random()*720)+'deg');document.body.appendChild(s);setTimeout(()=>s.remove(),1500)}}
function guess(dir,btn){if(G.busy||$('gL').disabled)return;G.busy=true;$('gL').disabled=$('gS').disabled=true;let k=0;
  const m=$('gMsg');m.className='gmsg';m.textContent='Đang chạy nến…';
  (function rev(){k++;drawGame(k,dir);if(k<HIDE){setTimeout(rev,260);return}
    const entry=G.c[SHOWN-1].c,exit=G.c[SHOWN+HIDE-1].c,mv=exit-entry,win=Math.sign(mv)===dir;G.round++;
    if(win){G.score++;G.streak++;m.className='gmsg win';m.innerHTML=`<b class="up">Chính xác!</b> Giá ${mv>0?'tăng':'giảm'} ${Math.abs(mv).toFixed(2)} điểm. ${G.streak>=3?'🔥 Chuỗi '+G.streak+' lượt!':''}`;confetti(btn)}
    else{G.streak=0;m.className='gmsg lose';m.innerHTML=`<b class="dn">Trật rồi.</b> Giá ${mv>0?'tăng':'giảm'} ${Math.abs(mv).toFixed(2)} điểm. Không có hợp lưu thì chỉ là tung đồng xu.`}
    if(G.round>=10)m.innerHTML+=`<br><b>Tổng kết: ${G.score}/10 (${G.score*10}%).</b> Bấm "Lượt mới" để chơi lại.`;
    updStats();G.busy=false})()}
$('gL').onclick=e=>guess(1,e.currentTarget);$('gS').onclick=e=>guess(-1,e.currentTarget);$('gNext').onclick=()=>{G.busy=false;gNew()};
gNew();

/* ===== SCENES ===== */
const S=[
 {g:'Danh mục<br><em>trong một chạm.</em>',d:'Tổng tài sản, lãi lỗ và phân bổ rủi ro theo thời gian thực, gọn trong một màn hình.',c:'255,255,255',side:'Danh mục'},
 {g:'Xác suất<br><em>trước khi bấm.</em>',d:'Mô phỏng Monte Carlo 1.000 lần để thấy trước phân phối lãi lỗ của 100 lệnh tiếp theo.',c:'212,165,201',side:'Phân tích'},
 {g:'Đọc dòng tiền<br><em>như đọc chữ.</em>',d:'Footprint, delta và lực hấp thụ cho bạn biết phe nào đang thật sự kiểm soát.',c:'22,199,132',side:'Order Flow'},
 {g:'Kỷ luật<br><em>được ghi lại.</em>',d:'Mỗi lệnh là một dòng dữ liệu: dữ liệu hôm nay là prior của ngày mai.',c:'129,140,248',side:'Nhật ký'},
];
const ico=['<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>','<path d="M3 20h18M6 16v-5M11 16V7M16 16v-8M21 16V4"/>','<path d="M4 7h16M4 12h10M4 17h6"/>','<path d="M5 3h14v18H5zM9 7h6M9 11h6M9 15h4"/>'];
$('sideItems').innerHTML=S.map((s,i)=>`<div class="itm" data-i="${i}"><svg viewBox="0 0 24 24">${ico[i]}</svg>${s.side}</div>`).join('')+`<div class="grp">Hoạt động</div><div class="itm"><svg viewBox="0 0 24 24"><path d="M7 7h10l-3-3M17 17H7l3 3"/></svg>Giao dịch</div><div class="itm"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>Cài đặt</div>`;
$('snav').innerHTML=S.map(s=>`<li>${s.side}</li>`).join('');
$('holds').innerHTML=[['AAPL','Apple',20,6842,18.24,'apple'],['MSFT','Microsoft',15,5298.75,12.67,'microsoft'],['NVDA','NVIDIA',10,4120.3,20.14,'nvidia'],['GOOGL','Alphabet',8,3406.88,9.81,'alphabet'],['VOO','S&P 500 ETF',12,1999.98,8.45,'vanguard']].map((h,i)=>`<div class="hold"><span class="ic">${TVL(h[5],h[0][0])}</span><div class="nmx"><b>${h[0]}</b><small>${h[1]} · ${h[2]} cổ phiếu</small></div>${spark(300+i*13,true)}<div class="v"><b>${usd(h[3])}</b><span class="up">+${h[4]}%</span></div></div>`).join('');
(function(){const r=rng(777),bins=new Array(28).fill(0),res=[];for(let k=0;k<1000;k++){let s=0;for(let j=0;j<100;j++)s+=r()<.40?2:-1;res.push(s);bins[Math.max(0,Math.min(27,Math.floor((s+40)/4)))]++}
  res.sort((a,b)=>a-b);$('med').textContent=(res[500]>=0?'+':'')+res[500]+'R';$('mcP').textContent=(res.filter(v=>v>0).length/10).toFixed(1)+'%';$('mcW').textContent=(res[0]>=0?'+':'')+res[0]+'R';$('mcW').className=res[0]>=0?'up':'dn';$('mcB').textContent='+'+res[999]+'R';$('mcB').className='up';const mx=Math.max(...bins);
  $('bars').innerHTML=bins.map((v,i)=>`<i data-h="${(v/mx*100).toFixed(1)}" style="height:0;background:linear-gradient(${i*4-40<0?'#ea3943,#3a1512':'#cccccc,#1a1a1a'})"></i>`).join('')})();
const lr=rng(99);function ladder(){const p=21480.25;$('ladder').innerHTML=Array.from({length:12},(_,i)=>{const b=Math.floor(lr()*400),a=Math.floor(lr()*400);return `<div><span style="text-align:right;color:var(--rd)">${a}</span><span>${(p+(6-i)*.25).toFixed(2)}</span><span class="up">${b}</span><i class="bb" style="right:calc(50% + 30px);width:${(a/10).toFixed(1)}%;background:var(--rd)"></i><i class="bb" style="left:calc(50% + 30px);width:${(b/10).toFixed(1)}%;background:var(--gr)"></i></div>`}).join('')}
ladder();setInterval(ladder,1500);
(function(){const {d}=pathOf(walk(42,40,.4,1.4),200,150,8);$('cvd').innerHTML=`<path d="${d}L200 150L0 150Z" fill="rgba(22,199,132,.12)"/><path d="${d}" fill="none" stroke="#16c784" stroke-width="2"/>`})();
$('journal').innerHTML=[['T2','NQ · Silver Bullet · đủ checklist',2.5],['T2','XAU · đảo chiều H1',-1],['T3','NQ · London sweep',2],['T4','ES · tin CPI, đứng ngoài',0],['T5','BTC · FVG H4',3],['T6','NQ · vào lệnh cảm xúc ⚠',-1]].map(j=>`<div class="jr"><span class="d">${j[0]}</span><span class="s">${j[1]}</span><span class="r ${j[2]>0?'up':j[2]<0?'dn':''}">${j[2]>0?'+':''}${j[2]}R</span></div>`).join('')+'<div class="jr"><span class="d"></span><span class="s"><b>Tổng tuần</b> · Winrate 60% · Điểm kỷ luật 87</span><span class="r up">+5.5R</span></div>';
let si=-1;const stage=$('stage');
function setScene(i){if(i===si)return;const first=si<0;si=i;const s=S[i];stage.style.setProperty('--sc',s.c);
  const g=$('giant'),d=$('sdesc');
  if(first){g.innerHTML=s.g;d.textContent=s.d}else{g.classList.add('out');d.classList.add('out');setTimeout(()=>{if(si!==i)return;g.innerHTML=s.g;d.textContent=s.d;g.classList.remove('out');d.classList.remove('out')},420)}
  document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',+p.dataset.p===i));
  document.querySelectorAll('#sideItems .itm[data-i]').forEach(p=>p.classList.toggle('on',+p.dataset.i===i));
  $('snav').querySelectorAll('li').forEach((l,k)=>l.classList.toggle('on',k===i));$('crumb').textContent=s.side;
  document.querySelectorAll('#bars i').forEach((b,k)=>{b.style.transitionDelay=k*25+'ms';b.style.height=i===1?b.dataset.h+'%':'0'});
  document.querySelector('.orbs .o1').style.background=`rgb(${s.c})`}
setScene(0);

/* ===== BENTO ===== */
$('minis').innerHTML=[['Nuburu','4.44',1.4],['Pharma U.','155.44',-.53],['Aspire Bio','2.56',-1.8],['Mobile H.','111.75',.22],['Nova Ltd','48.10',2.9],['Orbit AI','92.30',1.1]].map(m=>`<div>${m[0]}<b>${m[1]} usd</b><span class="${m[2]>=0?'up':'dn'}">${m[2]>=0?'+':''}${m[2]}%</span></div>`).join('');
(function(){const r=rng(2024);let p=100;const C=[];for(let i=0;i<44;i++){const op=p,cl=op+(r()-.47)*6,hi=Math.max(op,cl)+r()*2.5,lo=Math.min(op,cl)-r()*2.5;p=cl;C.push([op,cl,hi,lo])}const mn=Math.min(...C.map(c=>c[3])),mx=Math.max(...C.map(c=>c[2]));let o='';C.forEach(([op,cl,hi,lo],i)=>{const sy=v=>160-((v-mn)/(mx-mn))*150,x=i*9+4,up=cl>=op;
  o+=`<g class="cnd" style="opacity:0;transition:opacity .4s ${i*40}ms"><line x1="${x}" x2="${x}" y1="${sy(hi)}" y2="${sy(lo)}" stroke="${up?'#16c784':'#ea3943'}" stroke-width="1"/><rect x="${x-3}" y="${sy(Math.max(op,cl))}" width="6" height="${Math.max(1.5,Math.abs(sy(op)-sy(cl)))}" fill="${up?'#16c784':'#ea3943'}" rx="1"/></g>`});$('bigc').innerHTML=o})();

/* ===== BUILDER ===== */
const F=[['◎','Quét thanh khoản','Sweep đỉnh/đáy',1.45],['▭','FVG / Imbalance','Khoảng trống giá',1.3],['◷','Đúng Killzone','London / NY AM',1.35],['↗','Cùng bias HTF','H4 / Daily',1.5],['⇅','SMT Divergence','NQ vs ES',1.25],['Δ','Delta xác nhận','Order flow',1.3],['φ','OTE 62–79%','Fibonacci',1.15],['▥','Volume Profile','POC / VAH / VAL',1.2],['!','Trước tin đỏ','CPI · FOMC · NFP',.55,1],['✕','Vừa thua 2 lệnh','Trạng thái cảm xúc',.7,1]];
const sel=new Set([0,2]);let RR=2;const PRI=.45;let lastP=PRI;
$('facs').innerHTML=F.map((f,i)=>`<button class="fac ${f[4]?'neg':''}" data-i="${i}"><span class="ic">${f[0]}</span><span><b>${f[1]}</b><span>${f[2]} · LR ×${f[3]}</span></span></button>`).join('');
$('rrsel').innerHTML=[1,1.5,2,3,4].map(v=>`<button data-v="${v}">1:${v}</button>`).join('');
$('facs').onclick=e=>{const b=e.target.closest('.fac');if(!b)return;const i=+b.dataset.i;sel.has(i)?sel.delete(i):sel.add(i);calc()};
$('rrsel').onclick=e=>{const b=e.target.closest('button');if(b){RR=+b.dataset.v;calc()}};
$('reset').onclick=()=>{sel.clear();RR=2;calc()};
function prob(){let l=1;sel.forEach(i=>l*=F[i][3]);const o=PRI/(1-PRI)*l;return{p:Math.min(o/(1+o),.85),l}}
function calc(){document.querySelectorAll('.fac').forEach((b,i)=>b.classList.toggle('on',sel.has(i)));document.querySelectorAll('#rrsel button').forEach(b=>b.classList.toggle('on',+b.dataset.v===RR));
  const {p,l}=prob(),ev=p*RR-(1-p),k=Math.max(0,ev/RR)/4;
  $('gArc').style.strokeDashoffset=(389.6*(1-p)).toFixed(1);
  const a=lastP,t0=performance.now();(function f(t){const q=Math.min(1,(t-t0)/700);$('gTxt').textContent=Math.round((a+(p-a)*q)*100)+'%';if(q<1)requestAnimationFrame(f)})(t0);lastP=p;
  $('oLR').textContent='×'+l.toFixed(2);$('oEV').textContent=(ev>=0?'+':'')+ev.toFixed(2)+'R';$('oEV').className=ev>=0?'up':'dn';$('oK').textContent=Math.min(k*100,2).toFixed(2)+'%';
  const [txt,lv]=ev>.8?['Setup A+ · được phép vào lệnh',0]:ev>.2?['Setup ổn · vào size chuẩn',1]:ev>0?['Lợi thế mỏng · giảm size',2]:['Không có lợi thế · đứng ngoài',3];
  const v=$('verdict');v.textContent=txt;v.className='verdict v'+lv;
  const r=rng(Math.round(p*1000)+RR*31);let s=0;const a2=[0];for(let i=0;i<50;i++){s+=r()<p?RR:-1;a2.push(s)}const {d}=pathOf(a2,400,120,8);const col=s>=0?'#cccccc':'#ea3943';
  $('eq').innerHTML=`<defs><linearGradient id="eqg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".35"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${d}L400 120L0 120Z" fill="url(#eqg)"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" dur="1s" fill="freeze"/></path><text x="6" y="14" fill="#868f97" font-size="10" font-family="Inter">Mô phỏng 50 lệnh: ${s>=0?'+':''}${s.toFixed(1)}R</text>`}
calc();

/* ===== FLOW (circuit) ===== */
const Q={m:0,r:1};const MK=['NQ / ES','Vàng','Forex','Crypto'];
const PB=[['ICT Silver Bullet','NQ · 21:00–22:00 VN',62,2.5],['Gold Liquidity Reversal','XAU · London + NY',57,3],['London Breakout','EUR/USD · GBP/USD',54,2.2],['Crypto FVG H4','BTC · ETH · SOL',55,2.4]];
const RK=[['Thận trọng',.5,.60],['Cân bằng',1,.55],['Tấn công',2,.50]];
function q3(){const c=$('q3card');c.classList.add('swap');setTimeout(()=>{const pb=PB[Q.m],rk=RK[Q.r],p=pb[2]/100,ev=p*pb[3]-(1-p);
  $('q3txt').textContent=`Thị trường ${MK[Q.m]}, khẩu vị ${rk[0].toLowerCase()}: TradeWise chọn playbook có kỳ vọng tốt nhất cho bạn.`;
  c.innerHTML=`<small>Playbook đề xuất</small><div class="t">${pb[0]}</div><small>${pb[1]}</small><div style="margin-top:10px"><div class="row"><span>Winrate lịch sử</span><b>${pb[2]}%</b></div><div class="row"><span>R:R mục tiêu</span><b>1 : ${pb[3]}</b></div><div class="row"><span>Kỳ vọng / lệnh</span><b class="up">+${ev.toFixed(2)}R</b></div><div class="row"><span>Rủi ro / lệnh</span><b>${rk[1]}%</b></div><div class="row"><span>Ngưỡng vào lệnh</span><b>p ≥ ${Math.round(rk[2]*100)}%</b></div></div>${spark(1000+Q.m*7+Q.r,true,240,60,'#cccccc')}`;c.classList.remove('swap')},250)}
$('q1').onclick=e=>{const b=e.target.closest('button');if(!b)return;[...$('q1').children].forEach((x,i)=>{x.classList.toggle('on',x===b);if(x===b)Q.m=i});q3()};
$('q2').onclick=e=>{const b=e.target.closest('button');if(!b)return;[...$('q2').children].forEach(x=>x.classList.toggle('on',x===b));Q.r=+b.dataset.v;q3()};
q3();
let cLen=0;
function buildCircuit(){const fb=$('fbox'),R0=fb.getBoundingClientRect();
  if(innerWidth<=960){$('circuit').style.display='none';cLen=0;return}$('circuit').style.display='';
  const g=id=>{const el=$(id);return{l:el.offsetLeft,t:el.offsetTop,w:el.offsetWidth,h:el.offsetHeight}};
  const a=g('st1'),b=g('st2'),c=g('st3');$('circuit').setAttribute('viewBox',`0 0 ${fb.offsetWidth} ${fb.offsetHeight}`);
  const r=26,x1=a.l+a.w*.42,y1=a.t+a.h,ym1=b.t+b.h*.45,x2=b.l;const x3=b.l+b.w*.55,y3=b.t+b.h,ym2=c.t+c.h*.45,x4=c.l+c.w;
  const d=`M${x1} ${y1} L${x1} ${ym1-r} Q${x1} ${ym1} ${x1+r} ${ym1} L${x2} ${ym1} M${x3} ${y3} L${x3} ${ym2-r} Q${x3} ${ym2} ${x3-r} ${ym2} L${x4} ${ym2}`;
  const d2=`M${x1} ${y1} L${x1} ${ym1-r} Q${x1} ${ym1} ${x1+r} ${ym1} L${x3} ${ym1} L${x3} ${ym2-r} Q${x3} ${ym2} ${x3-r} ${ym2} L${x4} ${ym2}`;
  $('cBase').setAttribute('d',d);$('cLine').setAttribute('d',d2);cLen=$('cLine').getTotalLength();$('cLine').style.strokeDasharray=cLen;
  $('cNodes').innerHTML=[[x1,y1],[x2,ym1],[x3,y3],[x4,ym2]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="#0b0b0b" stroke="#cccccc" stroke-width="3" filter="url(#cglow)"/>`).join('');
  onScroll()}
/* ===== chips / testimonials / pricing ===== */
$('chips').innerHTML=['Nasdaq 100','S&P 500','Dow Jones','Vàng XAU','Bạc XAG','Dầu WTI','EUR/USD','GBP/USD','USD/JPY','Bitcoin','Ethereum','Solana','DAX 40','Nikkei 225','VN30','Hang Seng','AUD/USD','Khí gas'].map((c,i)=>`<span class="chip"><span class="coin">${TVL(['indices/nasdaq-100','indices/s-and-p-500','indices/dow-30','metal/gold','metal/silver','crude-oil','country/EU','country/GB','country/US','crypto/XTVCBTC','crypto/XTVCETH','crypto/XTVCSOL','indices/dax','indices/nikkei-225','country/VN','indices/hang-seng','country/AU','natural-gas'][i],c[0])}</span>${c}</span>`).join('');
const RV=[['Không hứa lợi nhuận','Chỉ đưa ra xác suất và kỳ vọng. Quyết định vào lệnh luôn là của bạn.','var(--neo)'],['Không giữ tiền','Không nhận tiền, không uỷ thác, không cần mật khẩu tài khoản sàn.','#16c784'],['Rủi ro có trần','Khối lượng gợi ý theo ¼ Kelly, tối đa 2% vốn mỗi lệnh.','#b15cff'],['Công thức minh bạch','Bayes, EV và Monte Carlo hiện rõ cách tính, tự kiểm tra được.','var(--neo2)'],['Ghi rõ dữ liệu mô phỏng','Số nào là mô phỏng đều được ghi chú, không trộn với kết quả thật.','#ff6b9a'],['Kỷ luật trước lợi nhuận','Khoá lệnh khi thua 2 lần liên tiếp, nhắc đứng ngoài trước tin đỏ.','#d6fe51']];
const tc=r=>`<div class="glass tc spot" style="--acc:${r[2]}"><div class="who"><span>✓</span><div><b>${r[0]}</b><i>CAM KẾT</i></div></div><p>${r[1]}</p><small>Cam kết TradeWise</small></div>`;
$('m1').innerHTML=[...RV,...RV].map(tc).join('');const RV2=[...RV.slice(3),...RV.slice(0,3)];$('m2').innerHTML=[...RV2,...RV2].map(tc).join('');
const PL=[
 ['Backtest','B','$0','miễn phí','Luyện mắt và thử setup trước khi vào lệnh thật.',['45 phút replay mỗi ngày','Lệnh thị trường với SL/TP','Báo cáo thống kê và xuất CSV'],0,'/backtest/','Mở Backtest →'],
 ['Notebook Pro','P','$9.99','/ năm · không tự gia hạn','App nhật ký biến lệnh của bạn thành kế hoạch.',['Replay không giới hạn','Nhập lệnh từ backtest và CSV của sàn','Theo dõi tài khoản prop firm','Dùng trên tối đa 3 thiết bị'],1,'https://payhip.com/b/v9Ark','Mua Notebook Pro →'],
 ['Complete Edition','C','$27','trả một lần','Khoá học, sách, file Excel và Notebook Pro trọn đời.',['24 module + 3 phụ lục trong app','Sách Full Context Trading (PDF)','Trading Journal Pro và 8 công cụ Excel','Sửa lỗi hoặc hoàn tiền trong 14 ngày'],0,'/product','Xem Complete Edition →']];
$('pgrid').innerHTML=PL.map((p,k)=>`<div class="glass pc spot ${p[6]?'hot':''}" style="--acc:${['var(--neo)','#b15cff','#d6fe51'][k]};--acc2:${['var(--neo2)','#ff6b9a','#16c784'][k]}"><div class="hd"><span class="ic">${p[1]}</span>${p[0]}</div><div class="price">${p[2]} <small>${p[3]}</small></div><p>${p[4]}</p><ul>${p[5].map(x=>`<li>${x}</li>`).join('')}</ul><a class="btn ${p[6]?'btn-or':'btn-gh'}" href="${p[7]}">${p[8]}</a></div>`).join('');

/* ===== DRAWER ===== */
const D={long:true,risk:1,rr:2,cap:10000};
function calcD(){const m=M[dIdx];
  $('dHd').innerHTML=`<span class="ic tvic">${TVL(m.lg,m.t)}</span><div><small>${m.s}</small><b>${m.n}</b></div>`;
  $('dPx').textContent=usd(m.p,dp(m));
  const p=m.wr/100,risk=D.cap*D.risk/100,ev=p*D.rr-(1-p);
  $('riskV').textContent=D.risk.toFixed(2)+'%';$('rrV').textContent='1 : '+D.rr.toFixed(1);$('capV').textContent=usd(D.cap,0);
  $('sP').textContent=m.wr+'%';$('sRisk').textContent=usd(risk);$('sTgt').textContent=usd(risk*D.rr);
  $('sEV').textContent=(ev>=0?'+':'')+ev.toFixed(2)+'R ('+(ev>=0?'+':'−')+usd(Math.abs(ev*risk))+')';$('sEV').className=ev>=0?'up':'dn'}
function openD(i){if(typeof i==='number')dIdx=i;else dIdx=front;calcD();$('drawer').classList.add('open');$('veil').classList.add('open')}
function closeD(){$('drawer').classList.remove('open');$('veil').classList.remove('open')}
document.addEventListener('click',e=>{const t=e.target.closest('[data-open]');if(t){e.preventDefault();openD()}});
$('dClose').onclick=closeD;$('veil').onclick=closeD;
addEventListener('keydown',e=>{if(e.key==='Escape')closeD()});
$('bBuy').onclick=()=>{D.long=true;$('bBuy').classList.add('on');$('bSell').classList.remove('on')};
$('bSell').onclick=()=>{D.long=false;$('bSell').classList.add('on');$('bBuy').classList.remove('on')};
$('risk').oninput=e=>{D.risk=+e.target.value;calcD()};
$('rrM').onclick=()=>{D.rr=Math.max(.5,D.rr-.5);calcD()};$('rrP').onclick=()=>{D.rr=Math.min(6,D.rr+.5);calcD()};
$('capM').onclick=()=>{D.cap=Math.max(1000,D.cap-1000);calcD()};$('capP').onclick=()=>{D.cap+=1000;calcD()};
$('submit').onclick=()=>{closeD();$('toast').classList.add('show');confetti($('toast'));setTimeout(()=>$('toast').classList.remove('show'),2600)};

/* ===== reveal & scroll ===== */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;el.classList.add('in');
  el.querySelectorAll('[data-count]').forEach(c=>{if(!el.closest('#pf'))countUp(c,+c.dataset.count,cuOpts(c))});
  if(el.querySelector('#ring'))$('ring').style.strokeDashoffset=(314*(1-.87)).toFixed(1);
  if(el.querySelector('#bigc'))el.querySelectorAll('.cnd').forEach(g=>g.style.opacity=1);
  io.unobserve(el)}),{threshold:.15});
document.querySelectorAll('.rv').forEach((el,i)=>{el.style.transitionDelay=((i%4)*90)+'ms';if(el.closest('.hero'))requestAnimationFrame(()=>el.classList.add('in'));else io.observe(el)});

const nav=$('nav'),links=[...document.querySelectorAll('#navl a')];
function onScroll(){nav.classList.toggle('sc',scrollY>30);
  if(innerWidth>960){const sc=$('platform'),r=sc.getBoundingClientRect();const pr=Math.min(.999,Math.max(0,-r.top/(sc.offsetHeight-innerHeight)));setScene(Math.floor(pr*S.length));$('sprog').style.width=(pr*100)+'%'}
  if(cLen){const fb=$('fbox').getBoundingClientRect(),k=Math.min(1,Math.max(0,(innerHeight*.7-fb.top)/(fb.height*.85)));$('cLine').style.strokeDashoffset=(cLen*(1-k)).toFixed(1);const pt=$('cLine').getPointAtLength(cLen*k);$('cPulse').setAttribute('cx',pt.x);$('cPulse').setAttribute('cy',pt.y);$('cPulse').style.opacity=k>0&&k<1?1:0;
    ['st1','st2','st3'].forEach((id,i)=>$(id).classList.toggle('lit',k>=[0.02,.45,.97][i]))}
  const ps=document.querySelector('.pstage').getBoundingClientRect();$('giantw').style.setProperty('--gy',Math.max(-10,Math.min(90,(ps.top-innerHeight*.25)*.25)).toFixed(1)+'px');
  let act=null;for(const a of links){const hr=a.getAttribute('href');const t=hr.startsWith('#')&&document.querySelector(hr);if(t){const b=t.getBoundingClientRect();if(b.top<innerHeight*.4&&b.bottom>innerHeight*.4)act=a}}links.forEach(a=>a.classList.toggle('on',a===act))}
let __sq=0;addEventListener('scroll',()=>{if(__sq)return;__sq=1;requestAnimationFrame(()=>{__sq=0;onScroll()})},{passive:true});buildCircuit();addEventListener('resize',buildCircuit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(buildCircuit);setTimeout(buildCircuit,1200);
if(innerWidth<=960){let k=0;setInterval(()=>{k=(k+1)%S.length;setScene(k)},3500)}
})();

/* ===== mega menu ===== */
(()=>{const $=id=>document.getElementById(id),b=$('burger'),m=$('mega');
document.querySelectorAll('.mcol').forEach(c=>[...c.children].forEach((e,i)=>e.style.setProperty('--d',i)));
const set=o=>{document.body.classList.toggle('mopen',o);b.setAttribute('aria-expanded',o);m.setAttribute('aria-hidden',!o)};
b.onclick=()=>set(!document.body.classList.contains('mopen'));
m.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')set(false)})})();
