/* TradeWise page effects for the classic pages: animated covers (blog, articles), academy level art */
(function(){
if(window.__twFx)return;window.__twFx=1;
const CAT={history:['#b15cff','#ff6b9a'],gold:['#f5c451','#b15cff'],dollar:['#16c784','#d6fe51'],oil:['#ff6b9a','#b15cff'],inflation:['#ff6b9a','#b46cff'],rates:['#f5f5f5','#ffffff'],crises:['#ea3943','#b15cff'],finance:['#d6fe51','#16c784'],crypto:['#f7931a','#b15cff'],risk:['#16c784','#f5f5f5'],futures:['#f5f5f5','#16c784'],stocks:['#ffffff','#f5f5f5'],psychology:['#b46cff','#ff6b9a'],macro:['#f5f5f5','#b15cff']};
const colOf=c=>{const x=(CAT[c]||['#f5f5f5'])[0];return [x,x]};
const hash=s=>{let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};
const rng=seed=>()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let uid=0;
/* candles + line chart as SVG markup */
function chart(seed,x,y,w,h,n,c1,c2,anim){
  const r=rng(seed);let v=50,o='',lo=1e9,hi=-1e9;const d=[];
  for(let i=0;i<n;i++){const op=v;v+= (r()-.46)*9;const cl=v;const hh=Math.max(op,cl)+r()*4,ll=Math.min(op,cl)-r()*4;d.push([op,cl,hh,ll]);lo=Math.min(lo,ll);hi=Math.max(hi,hh)}
  const sy=q=>y+h-(q-lo)/(hi-lo)*h,cw=w/n;let line='';
  d.forEach(([op,cl,hh,ll],i)=>{const cx=x+i*cw+cw/2,up=cl>=op,col=up?'#16c784':'#ea3943';
    o+=`<line x1="${cx.toFixed(1)}" x2="${cx.toFixed(1)}" y1="${sy(hh).toFixed(1)}" y2="${sy(ll).toFixed(1)}" stroke="${col}" stroke-width="1"/>`+
       `<rect x="${(cx-cw*.32).toFixed(1)}" y="${sy(Math.max(op,cl)).toFixed(1)}" width="${(cw*.64).toFixed(1)}" height="${Math.max(1.2,Math.abs(sy(op)-sy(cl))).toFixed(1)}" fill="${col}" rx=".6"${anim?` opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${(i*0.035).toFixed(2)}s" dur=".3s" fill="freeze"/></rect>`:'/>'}`;
    line+=(i?'L':'M')+cx.toFixed(1)+' '+sy((op+cl)/2).toFixed(1)});
  const id='g'+(++uid);
  return `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>${o}<path d="${line}" fill="none" stroke="url(#${id})" stroke-width="2.2" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${anim?1:0}" style="filter:drop-shadow(0 0 6px ${c1})">${anim?'<animate attributeName="stroke-dashoffset" from="1" to="0" dur="2.2s" fill="freeze"/>':''}</path>`;
}
function wrap(t,max){const w=t.split(' '),L=[];let cur='';w.forEach(x=>{if((cur+' '+x).trim().length>max&&cur){L.push(cur);cur=x}else cur=(cur+' '+x).trim()});if(cur)L.push(cur);return L.slice(0,3)}
/* full cover 1200x630 */
function cover(title,cat,catLabel,big){
  const [c1,c2]=colOf(cat),s=hash(title),id='c'+(++uid);
  const lines=wrap(title.split(':')[0],big?24:20);
  const fs=big?58:60;
  const tt=lines.map((l,i)=>`<text x="64" y="${250+i*(fs+8)-(lines.length-1)*30}" font-family="Be Vietnam Pro,Inter,sans-serif" font-weight="800" font-size="${fs}" letter-spacing="-2.4" fill="#fff">${esc(l)}</text>`).join('');
  return `<svg class="twcov" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(title)}"><defs>
<radialGradient id="${id}a" cx=".85" cy=".2" r=".9"><stop offset="0" stop-color="${c1}" stop-opacity=".45"/><stop offset=".55" stop-color="${c1}" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}b" cx=".1" cy="1" r=".8"><stop offset="0" stop-color="${c2}" stop-opacity=".3"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient>
<pattern id="${id}g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#fff" stroke-opacity=".05"/></pattern>
<linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<rect width="1200" height="630" fill="#0b0b0b"/><rect width="1200" height="630" fill="url(#${id}g)"/><rect width="1200" height="630" fill="url(#${id}a)"/><rect width="1200" height="630" fill="url(#${id}b)"/>
<g opacity=".95">${chart(s,640,150,500,330,34,c1,c2,true)}</g>
<rect x="64" y="64" rx="18" height="36" width="${Math.max(120,catLabel.length*11+48)}" fill="${c1}" fill-opacity=".16" stroke="${c1}" stroke-opacity=".6"/><circle cx="86" cy="82" r="5" fill="${c1}"><animate attributeName="opacity" values="1;.3;1" dur="1.6s" repeatCount="indefinite"/></circle>
<text x="100" y="88" font-family="Inter,sans-serif" font-weight="700" font-size="16" letter-spacing="1.6" fill="${c1}">${esc(catLabel.toUpperCase())}</text>
${tt}
<g transform="translate(64 540)"><rect width="10" height="34" rx="2" fill="#fff"/><rect x="16" y="10" width="10" height="24" rx="2" fill="#fff" opacity=".7"/><rect x="32" y="18" width="10" height="16" rx="2" fill="#fff" opacity=".45"/><text x="58" y="27" font-family="Be Vietnam Pro,Inter,sans-serif" font-weight="700" font-size="24" fill="#fff">TradeWise</text></g>
<text x="1136" y="566" text-anchor="end" font-family="Inter,sans-serif" font-size="15" fill="#868f97">jointradewise.com · education only</text>
<rect x="-400" y="0" width="300" height="630" fill="url(#${id}s)" transform="skewX(-18)"><animate attributeName="x" values="-400;1500" dur="4.5s" repeatCount="indefinite"/></rect>
</svg>`;
}
/* small thumb 320x200 */
function thumb(title,cat){const [c1,c2]=colOf(cat),s=hash(title),id='t'+(++uid);
  return `<svg class="twthumb" viewBox="0 0 320 200" aria-hidden="true"><defs><radialGradient id="${id}" cx=".8" cy=".1" r="1"><stop offset="0" stop-color="${c1}" stop-opacity=".5"/><stop offset=".6" stop-color="${c1}" stop-opacity="0"/></radialGradient><pattern id="${id}p" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#fff" stroke-opacity=".05"/></pattern></defs><rect width="320" height="200" fill="#0e0f12"/><rect width="320" height="200" fill="url(#${id}p)"/><rect width="320" height="200" fill="url(#${id})"/>${chart(s,16,34,288,140,22,c1,c2,false)}</svg>`}
const CSS=`#feat .cv{position:relative;height:auto!important;aspect-ratio:2/1;padding:0!important}
.twfeat{display:block;width:100%;height:100%}.twfeat .gl{stroke:rgba(127,127,127,.18);stroke-width:1}.twfeat .ax{font:10px ui-monospace,monospace;fill:#868f97}
.twfeat-px{position:absolute;right:0;transform:translateY(-50%);font:700 10.5px ui-monospace,monospace;color:#fff;background:#ea3943;padding:3px 6px;border-radius:4px}.twfeat-px.up{background:#16c784}
.twcov{display:block;width:100%;height:auto;border-radius:16px;border:1px solid rgba(255,255,255,.08);box-shadow:0 0 44px rgba(0,0,0,.8);margin:0 0 24px}
.post.twp-has{grid-template-columns:auto 1fr 168px!important;align-items:center}
.post .twthumb{width:168px;height:105px;border-radius:12px;border:1px solid rgba(255,255,255,.08);transition:transform .35s,box-shadow .35s}
.post:hover .twthumb{transform:scale(1.04);box-shadow:0 12px 30px -12px rgba(245,245,245,.6)}
@media(max-width:640px){.post.twp-has{grid-template-columns:auto 1fr!important}.post .twthumb{grid-column:1/-1;width:100%;height:auto;order:-1}}
.twlv{display:grid!important;grid-template-columns:300px 1fr;gap:26px;align-items:center;border:1px solid rgba(255,255,255,.08)!important;border-left:1px solid rgba(255,255,255,.08)!important;border-radius:18px;padding:20px!important;background:#131313;position:relative;overflow:hidden;margin-top:18px!important}
html[data-theme=light] .twlv{background:#fff;border-color:rgba(0,0,0,.08)!important}
.twlv::before{content:"";position:absolute;inset:0 0 auto;height:2px;background:linear-gradient(90deg,var(--c),transparent)}
.twlv .twart{width:100%;height:auto;border-radius:12px;display:block}
.twlv h2{margin-top:0!important;font-size:24px!important}
.twlv .lvn{display:inline-block;font:700 11px/1 Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--c);padding:6px 10px;border-radius:99px;background:color-mix(in srgb,var(--c) 14%,transparent);margin-bottom:10px}
.twlv ol li{margin:4px 0}.twlv ol a{color:inherit!important;text-decoration:none;border-bottom:1px solid color-mix(in srgb,var(--c) 40%,transparent)}.twlv ol a:hover{color:var(--c)!important}
@media(max-width:760px){.twlv{grid-template-columns:1fr;gap:14px;padding:16px!important}}`;
function style(){const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s)}
/* academy art per level */
function levelArt(i){const C=['#16c784','#f5f5f5','#b15cff','#ffffff','#ff6b9a'][i],id='lv'+i;
  const base=`<svg class="twart" viewBox="0 0 300 180" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="${id}" cx=".8" cy=".1" r="1"><stop offset="0" stop-color="${C}" stop-opacity=".45"/><stop offset=".6" stop-color="${C}" stop-opacity="0"/></radialGradient><pattern id="${id}p" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#fff" stroke-opacity=".05"/></pattern></defs><rect width="300" height="180" rx="12" fill="#0e0f12"/><rect width="300" height="180" fill="url(#${id}p)"/><rect width="300" height="180" fill="url(#${id})"/>`;
  const T=(x,y,t,c,sz)=>`<text x="${x}" y="${y}" font-family="Inter,sans-serif" font-size="${sz||10}" font-weight="700" fill="${c||'#cfd6df'}">${t}</text>`;
  let g='';
  if(i===0){ /* risk: account with 1% risk vs 10% risk drawdown curves */
    const p=(k)=>{let v=150,o='M20 '+v;const r=rng(k);for(let x=20;x<=280;x+=10){v+=(r()-.5)*(k===3?26:8)+(k===3?3.2:-.8);v=Math.max(30,Math.min(168,v));o+=' L'+x+' '+v.toFixed(1)}return o};
    g=`<path d="${p(1)}" fill="none" stroke="${C}" stroke-width="2.4" stroke-dasharray="600" stroke-dashoffset="600"><animate attributeName="stroke-dashoffset" to="0" dur="2s" fill="freeze"/></path><path d="${p(3)}" fill="none" stroke="#ea3943" stroke-width="1.6" stroke-opacity=".75" stroke-dasharray="600" stroke-dashoffset="600"><animate attributeName="stroke-dashoffset" to="0" dur="2s" begin=".3s" fill="freeze"/></path>`+
      `<rect x="16" y="14" width="112" height="44" rx="8" fill="#131720" stroke="#1e2430"/>${T(26,32,'RISK / TRADE','#868f97',8)}${T(26,50,'1.0%',C,15)}<rect x="180" y="14" width="104" height="22" rx="11" fill="#ea3943" fill-opacity=".15"/>${T(192,29,'10% risk = ruin','#ff7a82',9)}`;}
  if(i===1){ /* journal sheet */
    let rows='';const r=rng(9);for(let k=0;k<6;k++){const w=r()>.42;rows+=`<rect x="20" y="${52+k*19}" width="260" height="15" rx="3" fill="#131720"/>${T(28,63+k*19,['NQ','ES','GC','BTC','EURUSD','NQ'][k],'#cfd6df',8)}${T(120,63+k*19,w?'+'+(1+r()*2).toFixed(1)+'R':'-1.0R',w?'#16c784':'#ea3943',8)}<rect x="180" y="${56+k*19}" width="${(30+r()*80).toFixed(0)}" height="7" rx="3.5" fill="${w?'#16c784':'#ea3943'}" fill-opacity=".7"><animate attributeName="width" from="0" dur="1.2s" begin="${k*.12}s"/></rect>`}
    g=`<rect x="20" y="16" width="80" height="26" rx="6" fill="#131720"/>${T(28,26,'WIN RATE','#868f97',7)}${T(28,37,'57%',C,10)}<rect x="108" y="16" width="80" height="26" rx="6" fill="#131720"/>${T(116,26,'PROFIT FACTOR','#868f97',7)}${T(116,37,'1.84','#fff',10)}<rect x="196" y="16" width="84" height="26" rx="6" fill="#131720"/>${T(204,26,'EXPECTANCY','#868f97',7)}${T(204,37,'+0.41R','#16c784',10)}${rows}`;}
  if(i===2){ /* setup: candles + FVG box + entry/SL/TP */
    g=chart(77,16,30,268,120,26,C,C,true)+`<rect x="150" y="70" width="134" height="22" fill="${C}" fill-opacity=".16" stroke="${C}" stroke-dasharray="4 3"/>${T(156,84,'FVG · entry zone',C,8)}<line x1="150" x2="284" y1="112" y2="112" stroke="#ea3943" stroke-dasharray="3 3"/>${T(250,122,'SL','#ea3943',8)}<line x1="150" x2="284" y1="40" y2="40" stroke="#16c784" stroke-dasharray="3 3"/>${T(250,36,'TP 2R','#16c784',8)}`;}
  if(i===3){ /* macro: rates step line vs index */
    const steps='M20 140 L60 140 L60 120 L100 120 L100 96 L140 96 L140 70 L190 70 L190 86 L230 86 L230 110 L280 110';
    g=`<path d="${steps}" fill="none" stroke="${C}" stroke-width="2.4" stroke-dasharray="500" stroke-dashoffset="500"><animate attributeName="stroke-dashoffset" to="0" dur="2s" fill="freeze"/></path>`+chart(31,20,40,260,110,30,'#f5f5f5','#f5f5f5',true).replace(/<path /,'<path opacity=".55" ')+`<rect x="16" y="14" width="96" height="22" rx="11" fill="#131720" stroke="${C}" stroke-opacity=".5"/>${T(28,29,'FED FUNDS RATE',C,8)}<rect x="120" y="14" width="70" height="22" rx="11" fill="#131720"/>${T(130,29,'CPI 3.1%','#b15cff',8)}`;}
  if(i===4){ /* history: long-term chart with crash */
    let v=150,o='M20 150';const r=rng(5);const pts=[];for(let x=20;x<=280;x+=6){if(x>110&&x<140)v+=9;else v-=(r()-.3)*5;v=Math.max(20,Math.min(165,v));pts.push([x,v]);o+=' L'+x+' '+v.toFixed(1)}
    g=`<path d="${o} L280 170 L20 170Z" fill="${C}" fill-opacity=".12"/><path d="${o}" fill="none" stroke="${C}" stroke-width="2.2" stroke-dasharray="700" stroke-dashoffset="700"><animate attributeName="stroke-dashoffset" to="0" dur="2.4s" fill="freeze"/></path><rect x="110" y="20" width="30" height="150" fill="#ea3943" fill-opacity=".1"/>${T(98,16,'1929 · -89%','#ff7a82',9)}${T(214,16,'2008','#868f97',9)}${T(252,16,'BTC','#f7931a',9)}`;}
  return base+g+'</svg>'}
function run(){
  style();
  const cats=window.TW_CATS||{},A=window.TW_ARTICLES||[];const bySlug={};A.forEach(a=>bySlug[a.slug]=a);
  /* article page cover */
  const ac=document.querySelector('img.acover');
  if(ac){const slug=location.pathname.split('/').pop(),a=bySlug[slug]||{};const t=(document.querySelector('h1')||{}).textContent||ac.alt;
    const d=document.createElement('div');d.innerHTML=cover(t.trim(),a.cat||'',cats[a.cat]||'TradeWise Learn',true);ac.replaceWith(d.firstChild)}
  /* blog featured chart: full-size live XAUUSD chart */
  const fcv=document.querySelector('#feat .cv');
  if(fcv){fcv.innerHTML='<svg class="twfeat" viewBox="0 0 600 300" preserveAspectRatio="none"></svg><div class="twfeat-px"></div>';const sv=fcv.querySelector('svg'),tag=fcv.querySelector('.twfeat-px');
    const r=rng(2650);let v=2648;const B=[];for(let i=0;i<64;i++){const o=v;v+=(r()-.45)*5;B.push({o,c:v,h:Math.max(o,v)+r()*3,l:Math.min(o,v)-r()*3,vo:.3+r()*.7})}
    const draw=()=>{const lo=Math.min(...B.map(b=>b.l))-2,hi=Math.max(...B.map(b=>b.h))+2,Y=q=>14+(hi-q)/(hi-lo)*206,w=540/B.length;let o='';
      for(let g=0;g<5;g++){const yy=14+g*51.5,val=hi-(g*51.5/206)*(hi-lo);o+=`<line x1="0" x2="540" y1="${yy}" y2="${yy}" class="gl"/><text x="548" y="${yy+3}" class="ax">${val.toFixed(2)}</text>`}
      B.forEach((b,i)=>{const x=i*w+w/2,up=b.c>=b.o,c=up?'#16c784':'#ea3943';o+=`<line x1="${x}" x2="${x}" y1="${Y(b.h)}" y2="${Y(b.l)}" stroke="${c}" stroke-width="1.1"/><rect x="${x-w*.34}" y="${Y(Math.max(b.o,b.c))}" width="${w*.68}" height="${Math.max(1.2,Math.abs(Y(b.o)-Y(b.c)))}" fill="${c}" rx=".6"/><rect x="${x-w*.34}" y="${296-b.vo*58}" width="${w*.68}" height="${b.vo*58}" fill="${c}" opacity=".28"/>`});
      const L=B[B.length-1].c;o+=`<line x1="0" x2="540" y1="${Y(L)}" y2="${Y(L)}" stroke="#ea3943" stroke-dasharray="3 3" stroke-width=".8"/>`;
      sv.innerHTML=o;tag.textContent=L.toFixed(2);tag.style.top=(Y(L)/300*100)+'%';tag.classList.toggle('up',L>=B[B.length-2].c)};
    draw();let vis=true;new IntersectionObserver(([e])=>{vis=e.isIntersecting}).observe(fcv);let k=0;
    setInterval(()=>{if(!vis||document.hidden)return;const b=B[B.length-1];b.c+=(r()-.47)*1.6;b.h=Math.max(b.h,b.c);b.l=Math.min(b.l,b.c);if(++k%8===0){B.shift();B.push({o:b.c,c:b.c,h:b.c,l:b.c,vo:.3+r()*.7})}draw()},500)}
  /* blog list thumbs */
  const posts=document.querySelectorAll('#posts .post');
  posts.forEach(p=>{const a=bySlug[(p.getAttribute('href')||'').split('/').pop()];if(!a||p.querySelector('.twthumb'))return;p.classList.add('twp-has');p.insertAdjacentHTML('beforeend',thumb(a.title,a.cat))});
  /* academy */
  if(/^\/academy\/?$/.test(location.pathname)){document.querySelectorAll('.twp .lvl').forEach((el,i)=>{if(i>4||el.classList.contains('twlv'))return;
    const C=['#16c784','#f5f5f5','#b15cff','#ffffff','#ff6b9a'][i];el.style.setProperty('--c',C);el.classList.add('twlv');
    const h=el.querySelector('h2');if(h){const m=h.textContent.split('·');if(m.length>1){h.textContent=m.slice(1).join('·').trim();h.insertAdjacentHTML('beforebegin','<span class="lvn">'+m[0].trim()+'</span>')}}
    const box=document.createElement('div');while(el.firstChild)box.appendChild(el.firstChild);el.insertAdjacentHTML('beforeend',levelArt(i));el.appendChild(box)})}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(run,0));else setTimeout(run,0);
})();
