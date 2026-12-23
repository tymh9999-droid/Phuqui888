/* TradeWise look for the Replay Lab sign-in page (/backtest/): tabs marker, replay picture, learning path, remembered email.
   login.js keeps all sign-in logic; the shared top bar is bar.js and the languages are replay-i18n.js. */
(()=>{
'use strict';
const $=s=>document.querySelector(s),root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)');
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
/* ---------- light/dark: no visible button here, the Menu of the shared bar presses this one ---------- */
if(!$('#twThm')){const b=el('button');b.id='twThm';b.type='button';b.hidden=true;b.tabIndex=-1;document.body.append(b);
  b.onclick=()=>{const t=root.getAttribute('data-theme')==='light'?'dark':'light';root.setAttribute('data-theme',t);try{localStorage.setItem('tw-theme',t)}catch(e){}}}
/* ---------- tabs marker ---------- */
const tabs=$('#tabs'),pro=$('#pro');
if(tabs&&pro){tabs.prepend(el('span','twind'));
  const sync=()=>tabs.classList.toggle('pro',pro.getAttribute('aria-pressed')==='true');sync();
  new MutationObserver(sync).observe(pro,{attributes:true,attributeFilter:['aria-pressed']})}
/* ---------- where Replay Lab fits: learn, practise, replay ---------- */
const main=$('main');
if(main&&!$('.twpath')){const nav=el('nav','twpath');nav.setAttribute('aria-label','Your path');const ol=el('ol');
  for(const [t,d,h] of [['Learn','Short lessons in the Academy','/academy'],['Practise one decision','A real chart with the future hidden','/academy#today'],['Replay full days','You are here: trade candle by candle','']]){
    const li=el('li'),a=el(h?'a':'span','twst');if(h)a.href=h;else a.setAttribute('aria-current','step');
    a.append(el('b','',t),el('small','',d));li.append(a);ol.append(li)}
  nav.append(ol);main.after(nav)}
/* ---------- email: remembered only after a sign-in that worked (replay-i18n.js saves it inside the workspace) ---------- */
const form=$('#card form'),mail=form&&form.querySelector('input[type=email]'),KEY='tw-bt-email',TRY='tw-bt-try';
if(mail){
  try{sessionStorage.removeItem(TRY)}catch(e){}
  form.addEventListener('submit',()=>{try{sessionStorage.setItem(TRY,mail.value.trim())}catch(e){}},true);
  let old='';try{old=localStorage.getItem(KEY)||''}catch(e){}
  if(old&&!mail.value){mail.value=old;
    const n=el('p','twmem');n.append(el('span','','We filled in the email you used last time. It is saved in this browser.'),' ');
    const b=el('button','','Forget this email');b.type='button';
    b.onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}if(mail.value===old)mail.value='';n.remove();mail.focus()};
    n.append(b);mail.closest('label').after(n)}
}
/* ---------- replay picture: one candle forms at a time; still when off screen or when motion is reduced ---------- */
const cv=$('.graph canvas'),tag=$('.graph b');
if(cv){const g=cv.getContext('2d'),N=52,C=[];let W=0,H=0,R=1,entry=0,p=100,n=0,seen=false,run=0,t0=0,col={};
  const next=()=>{const o=p,c=o+(Math.random()-.48)*1.6+Math.sin(n++*.21)*.35;p=c;return {o,c,h:Math.max(o,c)+Math.random()*.9,l:Math.min(o,c)-Math.random()*.9}};
  for(let i=0;i<N;i++)C.push(next());entry=C[N-14].c;
  const colours=()=>{const s=getComputedStyle(root),v=k=>s.getPropertyValue(k).trim();col={up:v('--up'),dn:v('--dn'),line:v('--line'),vi:v('--vi')}};
  const draw=k=>{if(!W)return;/* leave room on the right for the position label */const V=C.slice(-Math.max(12,Math.min(N,Math.floor((W/R-170)/7)))),M=V.length;const last=C[N-1],e=1-Math.pow(1-k,3),cur=last.o+(last.c-last.o)*e;
    let lo=entry,hi=entry;for(const c of V){lo=Math.min(lo,c.l);hi=Math.max(hi,c.h)}const pad=(hi-lo)*.12;lo-=pad;hi+=pad*2.6;
    const Y=v=>H-(v-lo)/(hi-lo)*H,st=(W-170*R)/M,bw=Math.max(R,st*.58);
    g.clearRect(0,0,W,H);g.fillStyle=col.line;for(let i=1;i<4;i++)g.fillRect(0,Math.round(H*i/4),W,1);
    V.forEach((c,i)=>{const f=i===M-1,cl=f?cur:c.c,hh=f?Math.max(c.o,c.o+(c.h-c.o)*e,cl):c.h,ll=f?Math.min(c.o,c.o+(c.l-c.o)*e,cl):c.l,x=(i+.6)*st;
      g.fillStyle=cl>=c.o?col.up:col.dn;g.fillRect(x+bw/2-R/2,Y(hh),R,Y(ll)-Y(hh));g.fillRect(x,Y(Math.max(c.o,cl)),bw,Math.max(R,Math.abs(Y(c.o)-Y(cl))))});
    g.strokeStyle=col.vi;g.lineWidth=R;g.setLineDash([5*R,5*R]);g.beginPath();g.moveTo(0,Y(entry));g.lineTo(W,Y(entry));g.stroke();g.setLineDash([]);
    if(tag){const v=(cur-entry)*2.5;tag.style.top=Math.min(H/R-34,Math.max(8,Y(cur)/R-13))+'px';tag.classList.toggle('up',v>=0);tag.classList.toggle('dn',v<0);
      const s='BUY 1 \u00a0│\u00a0 '+(v>=0?'+':'−')+Math.abs(v).toFixed(2)+' USD \u00a0×';if(tag.textContent!==s)tag.textContent=s}};
  const size=()=>{const r=cv.getBoundingClientRect();R=Math.min(2,devicePixelRatio||1);W=cv.width=Math.round(r.width*R);H=cv.height=Math.round(r.height*R);colours();draw(1)};
  const frame=t=>{if(!seen||document.hidden||calm.matches){run=0;draw(1);return}
    if(!t0)t0=t;let k=(t-t0)/1100;if(k>=1){t0=t;k=0;C.push(next());C.shift();if(n%26===0)entry=C[N-2].c}draw(Math.min(1,k/.8));run=requestAnimationFrame(frame)};
  const go=()=>{if(!run&&seen&&!calm.matches){t0=0;run=requestAnimationFrame(frame)}};
  size();addEventListener('resize',size);
  new MutationObserver(()=>{colours();draw(1)}).observe(root,{attributes:true,attributeFilter:['data-theme']});
  new IntersectionObserver(e=>{seen=e[0].isIntersecting;go()}).observe(cv);
  document.addEventListener('visibilitychange',go)}
/* ---------- reveals: only what is still below the fold ---------- */
if(!calm.matches){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
  document.querySelectorAll('.twst,.about-lab>*').forEach((e,i)=>{if(e.getBoundingClientRect().top<innerHeight)return;e.classList.add('twrv');e.style.setProperty('--d',i%3*.07+'s');io.observe(e)})}
})();
