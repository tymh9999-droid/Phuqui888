/* TradeWise shared mega menu + accents for the classic pages (injected by the Worker) */
(function(){
if(window.__twSiteNav)return;window.__twSiteNav=1;
const I={
 chart:'<path d="M4 19V5M4 19h16M8 15l3-4 3 2 5-6"/>',
 phone:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
 pulse:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',
 calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h2M16 12h0M8 16h2M12 16h2"/>',
 cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 grid:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
 cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
 doc:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
 book:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
 bag:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'
};
const ic=k=>'<span class="twm-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+I[k]+'</svg></span>';
const it=(h,k,t,s)=>'<a class="twm-l" href="'+h+'">'+ic(k)+'<span><b>'+t+'</b><small>'+s+'</small></span></a>';
const html='<div class="twm" id="twm" aria-hidden="true"><div class="twm-in">'+
 '<div class="twm-c twm-feat">'+
  '<a href="/backtest/" class="twm-f" style="--c:var(--neo)">'+ic('chart')+'<b>Backtest · Replay Lab</b><small>Replay charts candle by candle and practise entries, free.</small><em>Open Backtest →</em></a>'+
  '<a href="https://app.jointradewise.com/tradewise-app/" class="twm-f" style="--c:#b15cff">'+ic('phone')+'<b>TradeWise App</b><small>Trading journal and risk calculator on your phone.</small><em>See the App →</em></a>'+
 '</div>'+
 '<div class="twm-c" style="--c:#16c784"><h6>Trading</h6>'+it('/markets','pulse','Markets today','Heatmaps, prices and headlines')+it('/tools','calc','Free tools','9 calculators: size, risk, streaks')+it('/calendar','cal','Economic calendar','CPI, NFP, FOMC in your time zone')+it('/dashboard','grid','Dashboard demo','Sample journal and stats')+'</div>'+
 '<div class="twm-c" style="--c:var(--neo)"><h6>Learn</h6>'+it('/academy','cap','Academy','Free course in 5 levels')+it('/blog','doc','Lessons','50+ articles for traders')+it('/glossary','book','Glossary','Trading terms, explained simply')+'</div>'+
 '<div class="twm-c" style="--c:#d6fe51"><h6>TradeWise</h6>'+it('/product','bag','Shop','NOTE TRADING Complete Edition')+it('/about','info','About','Our story and how we work')+it('/contact','mail','Contact','Support, orders, refunds')+
  '<div class="twm-legal"><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="/refund">Refunds</a><a href="/risk-disclosure">Risk disclosure</a></div></div>'+
 '</div></div>';
const css=`.nav .mmenu{display:none!important}
.twm{position:fixed;inset:0;z-index:999;background:rgba(8,8,10,.97);opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s;overflow-y:auto;-webkit-overflow-scrolling:touch}
html[data-theme=light] .twm{background:rgba(250,250,252,.98)}
.twm.open{opacity:1;visibility:visible}
.twm-in{max-width:1200px;margin:0 auto;padding:96px 24px 40px;display:grid;grid-template-columns:1.25fr 1fr 1fr 1fr;gap:22px}
.twm-c{display:flex;flex-direction:column;gap:2px;opacity:0;transform:translateY(14px);transition:opacity .45s,transform .45s}
.twm.open .twm-c{opacity:1;transform:none}.twm.open .twm-c:nth-child(2){transition-delay:.06s}.twm.open .twm-c:nth-child(3){transition-delay:.12s}.twm.open .twm-c:nth-child(4){transition-delay:.18s}
.twm h6{display:flex;align-items:center;gap:8px;font:700 11px/1 Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--c);margin:0 0 10px}
.twm h6::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c)}
.twm-l{display:flex;gap:12px;align-items:flex-start;padding:10px;margin:0 -10px;border-radius:12px;color:inherit;text-decoration:none;transition:background .2s}
.twm-l:hover{background:rgba(127,127,127,.1)}
.twm-i{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent);border:1px solid color-mix(in srgb,var(--c) 30%,transparent)}
.twm-i svg{width:18px;height:18px}
.twm-l b{display:block;font:600 14px/1.3 'Be Vietnam Pro',Inter,sans-serif;color:var(--ink,#fff)}
.twm-l small{display:block;font-size:12px;line-height:1.45;color:var(--mute,#868f97)}
.twm-feat{gap:12px}
.twm-f{display:block;padding:18px;border-radius:16px;text-decoration:none;color:inherit;background:linear-gradient(150deg,color-mix(in srgb,var(--c) 16%,transparent),transparent 70%);border:1px solid color-mix(in srgb,var(--c) 40%,transparent);transition:transform .25s}
.twm-f:hover{transform:translateY(-2px)}
.twm-f .twm-i{width:38px;height:38px;margin-bottom:12px}
.twm-f b{display:block;font:700 17px/1.2 'Be Vietnam Pro',Inter,sans-serif;letter-spacing:-.02em;color:var(--ink,#fff)}
.twm-f small{display:block;font-size:12.5px;color:var(--mute,#868f97);margin:6px 0 10px;line-height:1.5}
.twm-f em{font-style:normal;font-size:12.5px;font-weight:600;color:var(--c)}
.twm-legal{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.twm-legal a{font-size:11.5px;padding:6px 10px;border-radius:99px;border:1px solid rgba(127,127,127,.25);color:var(--mute,#868f97);text-decoration:none}
.twm-x{position:fixed;top:18px;right:20px;z-index:1000;width:42px;height:42px;border-radius:50%;border:1px solid rgba(127,127,127,.3);background:transparent;color:var(--ink,#fff);display:none;place-items:center;cursor:pointer}
.twm-x svg{width:18px;height:18px}
html.twm-on .twm-x{display:grid}html.twm-on{overflow:hidden}
@media(max-width:960px){.twm-in{grid-template-columns:1fr 1fr;padding-top:80px}.twm-feat{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr}}
@media(max-width:600px){.twm-in{grid-template-columns:1fr;padding:76px 18px 32px}.twm-feat{grid-template-columns:1fr}}`;
function init(){
 const burger=document.querySelector('.nav .burger');if(!burger)return false;
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 document.body.insertAdjacentHTML('beforeend',html+'<button class="twm-x" aria-label="Close menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button>');
 const m=document.getElementById('twm'),x=document.querySelector('.twm-x'),root=document.documentElement;
 const set=o=>{m.classList.toggle('open',o);root.classList.toggle('twm-on',o);m.setAttribute('aria-hidden',!o)};
 burger.style.display='grid';
 burger.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();set(!m.classList.contains('open'))},true);
 x.onclick=()=>set(false);
 m.addEventListener('click',e=>{if(e.target===m||e.target.closest('a'))set(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
 return true}
let n=0;(function go(){if(init()||++n>40)return;setTimeout(go,100)})();
})();
