/* TradeWise — shared layout + behaviour for every page. BOSS: edit CONFIG and REVIEWS only. */
window.TW_CONFIG = {
  links: {
    bundle:  "https://payhip.com/b/Rx6DB",  // NOTE TRADING Complete Edition (Payhip product: Bundle)
    guide:   "https://payhip.com/b/nRk8s",  // Full Context Trading guide
    journal: "https://payhip.com/b/R12AY",  // Trading Journal Pro (Excel)
    free:    "/#free-chapter"   // Free chapter ($0)
  },
  /* Regular prices — must match Payhip exactly */
  prices: { bundle: 27, guide: 19.99, journal: 13.99, toolkit: 11.99 },  // toolkit = value inside the bundle (not sold separately)
  /* Payhip sale "firstsale": 25% off, Oct 28 – Nov 30 2026. From "ends" on, the site shows the regular prices
     automatically. New sale on Payhip: copy its sale prices + end date here. No sale: set  sale: null  */
  sale: { label: "25% off", endsText: "Nov 30", ends: "2026-11-30T00:00:00Z",
          prices: { bundle: 20.99, guide: 14.99, journal: 10.49 } }
};
/* Paste REAL buyer reviews from Payhip. reply = your public response (shown under the review).
   {name:"Daniel K.", city:"Toronto, CA", stars:5, date:"Nov 2026", text:"...", reply:"Thanks Daniel..."} */
window.TW_REVIEWS = [];

(function(){
  const C=window.TW_CONFIG, A=window.TW_ARTICLES||[];
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const page=((location.pathname.split('/').pop()||'index.html').replace(/^([^.]+)$/,'$1.html'));
  const S=C.sale, onSale=!!(S&&S.prices&&Date.now()<Date.parse(S.ends));
  C.list=Object.assign({},C.prices);C.list.separate=+(C.list.guide+C.list.journal+(C.list.toolkit||0)).toFixed(2);
  if(onSale)Object.assign(C.prices,S.prices);
  C.prices.separate=+(C.prices.guide+C.prices.journal+(C.prices.toolkit||C.list.toolkit||0)).toFixed(2);C.onSale=onSale;
  const fmtP=v=>'$'+(Number.isInteger(v)?v:v.toFixed(2));

  /* ---------- Language: auto-translate by the visitor's language / region (Google Translate) ----------
     Order: ?lang=xx in the link → visitor's saved choice → phone/browser language → time zone (Asia) → English.
     Example TikTok link that always opens in Vietnamese: https://tradewise.educationtradewise.workers.dev/?lang=vi */
  const LANGS=[['en','English'],['vi','Tiếng Việt'],['zh-CN','简体中文'],['zh-TW','繁體中文'],['th','ไทย'],['id','Bahasa Indonesia'],['ms','Bahasa Melayu'],['tl','Filipino'],['km','ភាសាខ្មែរ'],['lo','ພາສາລາວ'],['my','မြန်မာ'],['ja','日本語'],['ko','한국어'],['hi','हिन्दी'],['es','Español'],['pt','Português'],['fr','Français'],['de','Deutsch'],['ru','Русский'],['tr','Türkçe'],['ar','العربية']];
  const known=c=>LANGS.some(l=>l[0]===c);
  const norm=v=>{v=(v||'').toLowerCase().replace('_','-');if(!v)return'';if(v.startsWith('zh'))return /tw|hk|mo|hant/.test(v)?'zh-TW':'zh-CN';
    if(v==='fil'||v.startsWith('fil-'))return'tl';if(v==='in'||v.startsWith('in-'))return'id';const b=v.split('-')[0];return known(b)?b:''};
  const TZ={'Asia/Ho_Chi_Minh':'vi','Asia/Saigon':'vi','Asia/Jakarta':'id','Asia/Makassar':'id','Asia/Jayapura':'id','Asia/Pontianak':'id','Asia/Kuala_Lumpur':'ms','Asia/Kuching':'ms','Asia/Phnom_Penh':'km','Asia/Vientiane':'lo','Asia/Yangon':'my','Asia/Rangoon':'my','Asia/Shanghai':'zh-CN','Asia/Chongqing':'zh-CN','Asia/Urumqi':'zh-CN','Asia/Hong_Kong':'zh-TW','Asia/Taipei':'zh-TW','Asia/Macau':'zh-TW','Asia/Tokyo':'ja','Asia/Seoul':'ko'};
  const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
  const qLang=(new URLSearchParams(location.search).get('lang')||'').toLowerCase();
  let lang=qLang==='en'?'en':norm(qLang);
  if(lang)store.set('tw_lang',lang);
  if(!lang){const sv=store.get('tw_lang');if(sv==='en'||known(sv))lang=sv}
  if(!lang){const navs=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language||'en'];const first=norm(navs[0]);
    if(first&&first!=='en')lang=first;else{let tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){}lang=TZ[tz]||'en'}}
  const TVLOC={vi:'vi_VN','zh-CN':'zh_CN','zh-TW':'zh_TW',th:'th_TH',id:'id',ms:'ms_MY',ja:'ja',ko:'kr',es:'es',pt:'br',fr:'fr',de:'de_DE',ru:'ru',tr:'tr',ar:'ar_AE'};
  window.TW_LANG=lang;window.TW_TVLOC=TVLOC[lang]||'en';
  const killCookie=()=>{const ex=';expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';document.cookie='googtrans='+ex;document.cookie='googtrans='+ex+';domain='+location.hostname;document.cookie='googtrans='+ex+';domain=.'+location.hostname};
  if(lang!=='en'){killCookie();document.cookie='googtrans=/en/'+lang+';path=/;max-age=31536000'}else killCookie();
  const setLang=c=>{store.set('tw_lang',c);const u=new URL(location.href);u.searchParams.delete('lang');history.replaceState(null,'',u.toString());location.reload()};
  const short=c=>c.startsWith('zh')?'中文':c.toUpperCase();
  const langUI=`<div class="lang notranslate" translate="no"><button class="lang-btn" aria-label="Language"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg><span>${short(lang)}</span></button>
    <div class="lang-pop"><small>Language · auto-detected</small>${LANGS.map(([c,n])=>`<button data-lang="${c}"${c===lang?' class="on"':''}>${n}</button>`).join('')}</div></div>`;
  const lst=document.createElement('style');lst.textContent=`
    .lang{position:relative;margin-left:10px;flex:none}
    .lang-btn{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border:1px solid var(--line2);border-radius:999px;font:600 12px var(--sans);background:var(--card);color:var(--ink)}
    .lang-btn:hover{border-color:var(--ink)}
    .lang-pop{position:absolute;right:0;top:calc(100% + 8px);width:230px;max-height:62vh;overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:var(--sh2);padding:6px;display:none;z-index:300}
    .lang.open .lang-pop{display:block}
    .lang-pop small{display:block;padding:8px 12px 6px;font:600 10px var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--mute)}
    .lang-pop button{display:flex;justify-content:space-between;width:100%;padding:9px 12px;border-radius:9px;font-size:14px;text-align:left}
    .lang-pop button:hover{background:var(--paper)} .lang-pop button.on{font-weight:600} .lang-pop button.on::after{content:"✓";color:var(--up)}
    #gt-el,.goog-te-banner-frame,iframe.skiptranslate,.skiptranslate>iframe,#goog-gt-tt,.goog-te-balloon-frame,.VIpgJd-ZVi9od-ORHb-OEVmcd,.VIpgJd-ZVi9od-aZ2wEe-wOHMyf,.VIpgJd-yAWNEb-L7lbkb{display:none!important}
    html,body{top:0!important} body{position:static!important}
    .goog-text-highlight,font[style*="background"]{background:none!important;box-shadow:none!important}`;
  document.head.appendChild(lst);
  /* Keep brand/product names in English, then start the translator (called at the end, after nav/footer exist) */
  const startTranslate=()=>{if(lang==='en')return;
    const RX=/(NOTE TRADING|Full Context Trading|Full Context Guide|Trading Journal Pro|Complete Edition|TradeWise|TradingView|Payhip|No Hype\. Just Discipline\.)/;
    const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>RX.test(n.nodeValue)&&!n.parentElement.closest('script,style,.notranslate')?1:2});
    const nodes=[];while(tw.nextNode())nodes.push(tw.currentNode);
    nodes.forEach(n=>{const f=document.createDocumentFragment();n.nodeValue.split(new RegExp(RX.source,'g')).forEach((p,i)=>{if(!p)return;if(i%2){const s=document.createElement('span');s.className='notranslate';s.setAttribute('translate','no');s.textContent=p;f.appendChild(s)}else f.appendChild(document.createTextNode(p))});n.parentNode.replaceChild(f,n)});
    window.twGT=()=>{try{new google.translate.TranslateElement({pageLanguage:'en',autoDisplay:false},'gt-el')}catch(e){}};
    const ge=document.createElement('div');ge.id='gt-el';document.body.appendChild(ge);
    const gs=document.createElement('script');gs.src='https://translate.google.com/translate_a/element.js?cb=twGT';gs.async=true;document.body.appendChild(gs)};

  /* ---------- Logo mark (black on white) ---------- */
  const hatch=(x,y,w,h)=>{let o='';for(let i=0;i<20;i++){const t=i/19,sw=.7+t*2.1,yy=y+h/20*i+h/40;o+=`<rect x="${x}" y="${(yy-sw/2).toFixed(1)}" width="${w}" height="${sw.toFixed(1)}"/>`}return o};
  window.TW_MARK=`<svg class="mark" viewBox="0 0 155 200" aria-hidden="true"><g fill="currentColor">${hatch(7,117,37,79)}<rect x="59" y="46" width="37" height="108"/>${hatch(111,7,37,78)}</g></svg>`;

  /* ---------- Shared nav + market tape ---------- */
  const LINKS=[['/backtest/','Backtest'],['/#plans','App'],['/tools','Tools'],['/markets','Markets'],['/blog','Learn'],['/academy','Academy'],['/product','Shop']];
  const isOn=h=>((h.split('#')[0].replace(/^\//,'').replace(/\.html$/,'')||'index')+'.html')===page&&!h.includes('#')||((page==='article.html'||location.pathname.indexOf('/learn/')===0)&&/\/blog(\.html)?$/.test(h));
  const navEl=$('#tw-nav');
  if(navEl){navEl.outerHTML=`<nav class="nav" aria-label="Main"><div class="wrap">
    <a href="/" class="logo notranslate" translate="no">${TW_MARK}<span>TradeWise</span></a>
    <div class="nav-links">${LINKS.map(([h,l])=>`<a href="${h}" class="${isOn(h)?'on':''}${h==='/tools'?' nav-tools':''}">${l}${h==='/tools'?'<span class="nav-free">9 free</span>':''}</a>`).join('')}</div>
    <div class="nav-cta"><a href="/backtest/" class="btn btn-sm btn-line">Backtest free</a><a href="/#plans" class="btn btn-sm btn-dark">Get the app · $9.99</a></div>
    <button class="thm" id="twThm" type="button" aria-label="Switch between light and dark"><svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>
    ${langUI}
    <button class="burger" aria-label="Menu"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>
    <div class="mmenu">${LINKS.map(([h,l])=>`<a href="${h}"${h==='/tools'?' class="nav-tools"':''}>${l}${h==='/tools'?' <span class="nav-free">9 free</span>':''}</a>`).join('')}<a href="/backtest/" class="btn btn-line" style="margin-top:16px;width:100%">Backtest free</a><a href="/#plans" class="btn btn-dark" style="margin-top:10px;width:100%">Get the app · $9.99/yr</a></div>
    <div class="tape" id="tape"><span class="tape-lbl" id="tapeLbl">Demo</span><div class="tape-in"><div class="tape-run" id="tapeRun"></div></div></div></nav>`}
  const thm=$('#twThm');
  if(thm)thm.onclick=()=>{const d=document.documentElement,t=d.dataset.theme==='dark'?'light':'dark';d.dataset.theme=t;d.classList.toggle('dark',t==='dark');try{localStorage.setItem('tw-theme',t)}catch(e){}
    const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.setAttribute('content',t==='dark'?'#000000':'#ffffff');
    if(window.TW_TVRETHEME&&TW_TVRETHEME())location.reload();else window.dispatchEvent(new Event('resize'))};
  const lg=$('.lang');
  if(lg){$('.lang-btn',lg).onclick=e=>{e.stopPropagation();lg.classList.toggle('open')};
    $$('[data-lang]',lg).forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
    document.addEventListener('click',e=>{if(!lg.contains(e.target))lg.classList.remove('open')})}

  /* ---------- Shared footer ---------- */
  const footEl=$('#tw-foot');
  if(footEl){footEl.outerHTML=`<footer><div class="wrap"><div class="cols">
    <div><a href="/" class="logo notranslate" translate="no">${TW_MARK}<span>TradeWise</span></a><p style="margin-top:14px;max-width:320px">Trading education for every market: stocks, crypto, forex, gold and futures. A process, not a promise. No Hype. Just Discipline.</p>
      <a href="/backtest/" class="btn btn-sm btn-line" style="margin-top:18px">Start backtesting free</a></div>
    <div><h4>Products</h4><ul><li><a href="/backtest/">Free backtest simulator</a></li><li><a href="https://app.jointradewise.com/app/">TradeWise Notebook app</a></li><li><a href="/#plans">App Pro · $9.99/yr</a></li><li><a href="/product">NOTE TRADING Complete Edition</a></li><li><a data-buy="guide">Full Context Guide</a></li><li><a data-buy="journal">Trading Journal Pro</a></li><li><a data-buy="free">Free chapter</a></li></ul></div>
    <div><h4>Learn</h4><ul>${A.slice(0,5).map(a=>`<li><a href="/learn/${a.slug}">${a.title.split(':')[0]}</a></li>`).join('')}<li><a href="/blog">All articles →</a></li></ul></div>
    <div><h4>Tools</h4><ul><li><a href="/tools">9 free trading tools</a></li><li><a href="/markets">Live markets &amp; heatmaps</a></li><li><a href="/calendar">Economic calendar</a></li><li><a href="/#check">Discipline check</a></li><li><a href="/dashboard">Journal demo</a></li></ul></div>
    <div><h4>Company</h4><ul><li><a href="/about">About TradeWise</a></li><li><a href="/academy">Free trading academy</a></li><li><a href="/glossary">Trading glossary</a></li><li><a href="/contact">Contact</a></li><li><a href="/#faq">FAQ</a></li></ul></div></div>
    <p class="disc" style="margin-bottom:10px"><a href="/privacy">Privacy policy</a> · <a href="/terms">Terms of use</a> · <a href="/risk-disclosure">Risk disclosure</a> · <a href="/refund">14-day refund policy</a></p>
    <p class="disc">Risk disclosure: Trading stocks, futures, forex, commodities and cryptocurrencies involves substantial risk of loss and is not suitable for every investor. TradeWise provides education only and does not provide financial advice, signals or account management. Live charts are provided by TradingView and may be delayed by the exchange. Watchlists in preview mode and dashboard figures are illustrative or demo data, not actual trading results. Past performance is not indicative of future results. © 2026 TradeWise.</p></div></footer>`}

  /* ---------- Market feed (demo; replaced by TradingView live data when it loads) ---------- */
  const W=[{s:'NQ1!',n:'Nasdaq 100 Fut',c:['rates','crises','history'],p:21480,d:2},{s:'ES1!',n:'S&P 500 Fut',c:['crises'],p:5920,d:2},
    {s:'AAPL',n:'Apple',c:['stocks'],p:228.4,d:2},{s:'NVDA',n:'Nvidia',c:['stocks'],p:141.2,d:2},
    {s:'BTCUSD',n:'Bitcoin',c:['crypto'],p:68400,d:0},{s:'ETHUSD',n:'Ethereum',c:['crypto'],p:3420,d:2},
    {s:'XAUUSD',n:'Gold Spot',c:['gold','inflation'],p:2650,d:2},{s:'USOIL',n:'WTI Crude',c:['oil'],p:71.4,d:2},
    {s:'EURUSD',n:'Euro / Dollar',c:['rates'],p:1.084,d:4},{s:'DXY',n:'US Dollar Index',c:['gold','oil','history','rates'],p:104.2,d:2}];
  let sd=42;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  W.forEach(w=>{w.o=w.p;w.h=[];for(let i=0;i<30;i++){w.p*=1+(r()-.5)*.003;w.h.push(w.p)}});
  window.TW_MARKET=W;
  const fx=(w)=>w.p.toLocaleString('en-US',{minimumFractionDigits:w.d,maximumFractionDigits:w.d});
  const chg=w=>{const pc=(w.p-w.o)/w.o*100;return{up:pc>=0,t:(pc>=0?'+':'')+pc.toFixed(2)+'%'}};
  const spark=w=>{const mn=Math.min(...w.h),mx=Math.max(...w.h);return w.h.map((v,k)=>(k?'L':'M')+(k*70/29).toFixed(1)+' '+(24-(v-mn)/(mx-mn||1)*22).toFixed(1)).join(' ')};
  const tapeRun=$('#tapeRun');
  if(tapeRun){const one=W.map(w=>`<span class="ti" data-sym="${w.s}"><b>${w.s}</b> <i class="tp"></i> <em class="tc"></em></span>`).join('');tapeRun.innerHTML=one+one}
  const paintAll=(w,fl)=>{const c=chg(w);
    $$(`[data-sym="${w.s}"]`).forEach(el=>{const tp=$('.tp',el),tc=$('.tc',el);if(tp){tp.textContent=fx(w)}if(tc){tc.textContent=c.t;tc.className='tc '+(c.up?'up':'down')}
      const px=$('.px',el);if(px){px.textContent=fx(w);if(fl){px.classList.remove('flash-up','flash-dn');void px.offsetWidth;px.classList.add(fl>0?'flash-up':'flash-dn')}}
      const ch=$('.ch',el);if(ch){ch.textContent=c.t;ch.className='ch '+(c.up?'up':'down')}
      const pa=$('path',el);if(pa){pa.setAttribute('d',spark(w));pa.setAttribute('stroke',c.up?'#089981':'#f23645')}})};
  /* Live TradingView symbols, grouped by market */
  const TVG=[['Indices',[['FOREXCOM:NSXUSD','Nasdaq 100'],['FOREXCOM:SPXUSD','S&P 500'],['FOREXCOM:DJI','Dow 30'],['TVC:DXY','US Dollar Index']]],
    ['Stocks',[['NASDAQ:AAPL','Apple'],['NASDAQ:NVDA','Nvidia'],['NASDAQ:TSLA','Tesla'],['NASDAQ:MSFT','Microsoft'],['NASDAQ:AMZN','Amazon'],['NASDAQ:META','Meta']]],
    ['Crypto',[['BINANCE:BTCUSDT','Bitcoin'],['BINANCE:ETHUSDT','Ethereum'],['BINANCE:SOLUSDT','Solana'],['BINANCE:BNBUSDT','BNB']]],
    ['Gold & commodities',[['OANDA:XAUUSD','Gold'],['OANDA:XAGUSD','Silver'],['TVC:USOIL','WTI Crude']]],
    ['Forex',[['FX:EURUSD','EUR/USD'],['FX:GBPUSD','GBP/USD'],['FX:USDJPY','USD/JPY'],['FX_IDC:USDVND','USD/VND']]]];
  const TVSYM=[['FOREXCOM:NSXUSD','Nasdaq 100'],['FOREXCOM:SPXUSD','S&P 500'],['OANDA:XAUUSD','Gold'],['BINANCE:BTCUSDT','Bitcoin'],['BINANCE:ETHUSDT','Ethereum'],['NASDAQ:AAPL','Apple'],['NASDAQ:NVDA','Nvidia'],['NASDAQ:TSLA','Tesla'],['FX:EURUSD','EUR/USD'],['TVC:USOIL','WTI Crude']].map(([name,displayName])=>({name,displayName}));
  window.TW_board=(el,h)=>{const side=!!el.closest('.box');h=h||(side?370:600);el.innerHTML=`<div class="board-h"><span class="live"></span><b>Watchlist</b><span class="mute bl">Every market we cover</span><span class="demo-badge bb" style="margin-left:auto">Demo feed · not live prices</span></div><div class="rows">${W.map(w=>`<div class="row" data-sym="${w.s}" data-c="${w.c.join(' ')}"><div class="sym"><b>${w.s}</b><small>${w.n}</small></div><div class="px"></div><svg viewBox="0 0 70 26" preserveAspectRatio="none"><path fill="none" stroke-width="1.5"/></svg><div class="ch"></div></div>`).join('')}</div>`;
    W.forEach(w=>paintAll(w));
    tryTV(el,'market-overview',{colorTheme:(window.TW_TH?TW_TH():"light"),dateRange:'1D',showChart:!side,locale:window.TW_TVLOC,width:'100%',height:h,isTransparent:true,showSymbolLogo:true,showFloatingTooltip:false,plotLineColorGrowing:'#089981',plotLineColorFalling:'#F23645',gridLineColor:'rgba(0,0,0,0.04)',scaleFontColor:'#86868b',belowLineFillColorGrowing:'rgba(8,153,129,0.10)',belowLineFillColorFalling:'rgba(242,54,69,0.10)',belowLineFillColorGrowingBottom:'rgba(8,153,129,0)',belowLineFillColorFallingBottom:'rgba(242,54,69,0)',symbolActiveColor:'rgba(0,0,0,0.04)',tabs:TVG.map(([t,l])=>({title:t,originalTitle:t,symbols:l.map(([s,d])=>({s,d}))}))},()=>{const rw=$('.rows',el);if(rw)rw.remove();$('.bb',el).textContent='Live data by TradingView';$('.bl',el).textContent='Real-time / delayed per exchange'});
    return c=>$$('.row',el).forEach(rw=>{const m=c==='all'||rw.dataset.c.split(' ').includes(c);rw.classList.toggle('dim',!m);rw.classList.toggle('hl',m&&c!=='all')})};
  function tryTV(host,widget,cfg,ok){if(host&&'IntersectionObserver' in window&&host.getBoundingClientRect().top>innerHeight*1.2){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();_tryTV(host,widget,cfg,ok)}},{rootMargin:'400px 0px'});io.observe(host);return null}return _tryTV(host,widget,cfg,ok)}
  const TVREG=[];window.TW_TVREG=TVREG;
  function _tryTV(host,widget,cfg,ok){const th=window.TW_TH?TW_TH():'light';if('colorTheme' in cfg)cfg.colorTheme=th;if('theme' in cfg)cfg.theme=th;const box=document.createElement('div');TVREG.push({host,widget,cfg,ok,box});box.className='tradingview-widget-container notranslate';box.setAttribute('translate','no');box.hidden=true;box.innerHTML='<div class="tradingview-widget-container__widget"></div>';
    const s=document.createElement('script');s.src=`https://s3.tradingview.com/external-embedding/embed-widget-${widget}.js`;s.async=true;s.innerHTML=JSON.stringify(cfg);
    s.onload=()=>{box.hidden=false;ok&&ok()};s.onerror=()=>box.remove();box.appendChild(s);host.appendChild(box);return box}
  window.TW_TV=tryTV;
  /* Re-draw our TradingView widgets in the new theme, without reloading the page */
  window.TW_TVRETHEME=()=>{const list=TVREG.splice(0);list.forEach(r=>{if(!r.box.isConnected)return;r.box.remove();_tryTV(r.host,r.widget,r.cfg,r.ok)});
    const ours=new Set(TVREG.map(r=>r.box));return [...document.querySelectorAll('.tradingview-widget-container')].some(b=>!ours.has(b)&&b.querySelector('iframe'))};
  if(tapeRun){W.forEach(w=>paintAll(w));tryTV($('#tape'),'ticker-tape',{symbols:TVSYM.map(x=>({proName:x.name,title:x.displayName})),showSymbolLogo:true,colorTheme:(window.TW_TH?TW_TH():"light"),isTransparent:true,displayMode:'regular',locale:window.TW_TVLOC},()=>{const ti=$('.tape-in');if(ti)ti.remove();$('#tapeLbl').textContent='Live';$('#tape').classList.add('tv')})}
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{const w=W[Math.floor(r()*W.length)],old=w.p;w.p*=1+(r()-.49)*.0016;w.h.push(w.p);w.h.shift();paintAll(w,w.p-old)},700);

  /* ---------- Reviews (real ones only) ---------- */
  window.TW_renderReviews=(el)=>{const R=window.TW_REVIEWS;if(!el)return;
    if(!R.length){el.innerHTML=`<div class="rev-empty"><div><b class="serif" style="font-size:44px">New</b><p class="mute">Just released</p></div><div><h3 style="margin-bottom:8px">No reviews yet. Yours could be the first.</h3><p class="mute" style="margin-bottom:18px">We only show reviews from people who actually bought, and we reply to every one of them publicly, the good and the critical. If something doesn't work for you, the 14-day fix-or-refund promise covers it.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><a data-buy="free" class="btn btn-line btn-sm">Read the free chapter first</a><a data-buy="bundle" class="btn btn-dark btn-sm">Get the Complete Edition</a></div></div></div>`;return}
    const avg=(R.reduce((a,x)=>a+x.stars,0)/R.length).toFixed(1);
    el.innerHTML=`<div class="rev-top"><b class="serif">${avg}</b><span>${'★'.repeat(Math.round(avg))}${'☆'.repeat(5-Math.round(avg))} · ${R.length} verified review${R.length>1?'s':''}</span></div>`+R.map(x=>`<div class="rev"><div class="stars">${'★'.repeat(x.stars)}${'☆'.repeat(5-x.stars)}</div><p class="rt">${x.text}</p><small class="mute">${x.name} · ${x.city||''} · Verified purchase${x.date?' · '+x.date:''}</small>${x.reply?`<div class="reply"><b>Response from TradeWise</b><p>${x.reply}</p></div>`:''}</div>`).join('')};
  window.TW_renderReviews($('#reviews-box'));

  /* ---------- Buy links, prices ---------- */
  $$('[data-buy]').forEach(a=>{a.href=C.links[a.dataset.buy]||C.links.bundle;a.target='_blank';a.rel='noopener'});
  $$('[data-price]').forEach(el=>{const k=el.dataset.price;el.textContent=fmtP(C.prices[k]);
    if(onSale&&k!=='separate'&&el.parentElement.classList.contains('amt'))el.insertAdjacentHTML('beforebegin',`<s class="was">${fmtP(C.list[k])}</s>`)});
  if(onSale)$$('.price .amt').forEach(a=>a.insertAdjacentHTML('beforebegin',`<span class="sale-tag">${S.label} · ends ${S.endsText}</span>`));

  /* ---------- Nav state, sticky CTA, mobile menu ---------- */
  const nav=$('.nav');
  const onScroll=()=>{if(nav)nav.classList.toggle('scrolled',scrollY>8);const sc=$('.scta');if(sc){const p=scrollY/(document.documentElement.scrollHeight-innerHeight);sc.classList.toggle('show',p>.6)}};
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  const bg=$('.burger'),mm=$('.mmenu');if(bg&&mm){bg.onclick=()=>mm.classList.toggle('open');$$('a',mm).forEach(a=>a.addEventListener('click',()=>mm.classList.remove('open')))}

  /* ---------- Reveal, count-up, accordion, carousel ---------- */
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
  $$('.rv').forEach(el=>io.observe(el));
  const io2=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target,to=+el.dataset.count,t0=performance.now();
    const tick=t=>{const k=Math.min(1,(t-t0)/1400);el.textContent=Math.round(to*(1-Math.pow(1-k,3))).toLocaleString()+(el.dataset.suf||'');if(k<1)requestAnimationFrame(tick)};requestAnimationFrame(tick);io2.unobserve(el)}),{threshold:.5});
  $$('[data-count]').forEach(el=>io2.observe(el));
  $$('.acc-q').forEach(q=>q.onclick=()=>{const i=q.parentElement,o=i.classList.contains('open');$$('.acc-i',i.parentElement).forEach(x=>{x.classList.remove('open');$('.acc-q',x).setAttribute('aria-expanded','false')});if(!o){i.classList.add('open');q.setAttribute('aria-expanded','true')}});
  $$('.car').forEach(car=>{const tr=$('.car-track',car),sl=$$('.car-slide',car),dots=$('.car-dots',car.parentElement);let i=0,timer;
    const per=()=>innerWidth>=900?2:1,max=()=>Math.max(0,sl.length-per());if(dots)dots.innerHTML=sl.map(()=>'<i></i>').join('');
    const go=n=>{i=n<0?max():n>max()?0:n;tr.style.transform=`translateX(-${i*100/per()}%)`;if(dots)$$('i',dots).forEach((d,k)=>d.classList.toggle('on',k===i))};
    const auto=()=>{clearInterval(timer);timer=setInterval(()=>go(i+1),6500)};
    const p=$('[data-prev]',car.parentElement),n=$('[data-next]',car.parentElement);if(p)p.onclick=()=>{go(i-1);auto()};if(n)n.onclick=()=>{go(i+1);auto()};
    let sx=0;car.addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});car.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>40){go(i+(d<0?1:-1));auto()}});
    addEventListener('resize',()=>go(i));go(0);auto()});

  startTranslate();
})();

/* Candlestick engine — TradingView-like colours. Illustrative data only. */
window.TWChart=function(canvas,o={}){
  const ctx=canvas.getContext('2d'),UP='#089981',DN='#f23645';
  let seed=o.seed||7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  let price=o.start||21480,step=o.step||6;const N=o.count||64,candles=[];
  const mk=()=>{const op=price,v=step*(.6+rnd()*1.6),dir=rnd()<.53?1:-1;let cl=op+dir*v*(.3+rnd());const hi=Math.max(op,cl)+rnd()*v*.8,lo=Math.min(op,cl)-rnd()*v*.8;price=cl;return{o:op,h:hi,l:lo,c:cl,v:.3+rnd()}};
  for(let k=0;k<N;k++)candles.push(mk());
  let W,H,dpr;const size=()=>{dpr=Math.min(2,devicePixelRatio||1);const r=canvas.getBoundingClientRect();W=r.width;H=r.height;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)};
  const draw=()=>{
    ctx.clearRect(0,0,W,H);const axis=o.axis===false?0:58,cw=(W-axis)/N,top=14,ch=H*(o.vol===false?.9:.76)-top;
    let hi=-1e9,lo=1e9;candles.forEach(c=>{hi=Math.max(hi,c.h);lo=Math.min(lo,c.l)});const pad=(hi-lo)*.08;hi+=pad;lo-=pad;
    const y=p=>top+(hi-p)/(hi-lo)*ch;
    const dk=document.documentElement.dataset.theme==='dark'&&!canvas.closest('.stage,.book');ctx.strokeStyle=o.grid||(dk?'#222':'#f0f0ed');ctx.lineWidth=1;ctx.font='10px Inter,sans-serif';ctx.fillStyle=o.text||'#8a8a8f';
    for(let g=0;g<=5;g++){const p=lo+(hi-lo)*g/5,yy=Math.round(y(p))+.5;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(W-axis,yy);ctx.stroke();if(axis)ctx.fillText(p.toFixed(2),W-axis+8,yy+3)}
    for(let g=0;g<N;g+=8){const xx=Math.round(g*cw)+.5;ctx.beginPath();ctx.moveTo(xx,top);ctx.lineTo(xx,top+ch);ctx.stroke()}
    if(o.ict){ // FVG zone + liquidity line
      const a=candles[N-26],b=candles[N-24];if(a&&b){const zt=Math.max(a.h,b.l),zb=Math.min(a.h,b.l);ctx.fillStyle='rgba(8,153,129,.08)';ctx.fillRect((N-25)*cw,y(Math.max(zt,zb)),(W-axis)-(N-25)*cw,Math.max(6,Math.abs(y(zt)-y(zb))));
      ctx.fillStyle=UP;ctx.font='600 9px Inter';ctx.fillText('FVG',(N-25)*cw+4,y(Math.max(zt,zb))-4)}
      let mx=-1e9,mi=0;candles.slice(0,N-8).forEach((c,k)=>{if(c.h>mx){mx=c.h;mi=k}});
      ctx.setLineDash([4,4]);ctx.strokeStyle=o.ink||'#0b0b0c';ctx.beginPath();ctx.moveTo(mi*cw,y(mx));ctx.lineTo(W-axis,y(mx));ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle=o.ink||'#0b0b0c';ctx.font='600 9px Inter';ctx.fillText('BSL',mi*cw+4,y(mx)-4)}
    candles.forEach((c,k)=>{const x=k*cw+cw/2,col=c.c>=c.o?UP:DN;ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(Math.round(x)+.5,y(c.h));ctx.lineTo(Math.round(x)+.5,y(c.l));ctx.stroke();
      const bt=y(Math.max(c.o,c.c)),bh=Math.max(1,Math.abs(y(c.o)-y(c.c)));ctx.fillRect(x-cw*.34,bt,cw*.68,bh);
      if(o.vol!==false){ctx.globalAlpha=.25;const vh=c.v*H*.16;ctx.fillRect(x-cw*.34,H-vh,cw*.68,vh);ctx.globalAlpha=1}});
    const last=candles[N-1],ly=y(last.c),col=last.c>=last.o?UP:DN;
    ctx.setLineDash([2,3]);ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(0,ly);ctx.lineTo(W-axis,ly);ctx.stroke();ctx.setLineDash([]);
    if(axis){ctx.fillStyle=col;ctx.fillRect(W-axis+2,ly-9,axis-4,18);ctx.fillStyle='#fff';ctx.font='600 10px Inter';ctx.fillText(last.c.toFixed(2),W-axis+7,ly+3.5)}
    if(o.onTick)o.onTick(last,candles);
  };
  size();draw();addEventListener('resize',()=>{size();draw()});
  let t=0;const live=()=>{const l=candles[N-1];t++;
    if(t%12===0){candles.shift();price=l.c;candles.push({o:l.c,h:l.c,l:l.c,c:l.c,v:.2})}
    else{const d=(rnd()-.48)*step*.7;l.c+=d;l.h=Math.max(l.h,l.c);l.l=Math.min(l.l,l.c);l.v+=.04;price=l.c}
    draw()};
  let iv;if(o.live!==false&&!matchMedia('(prefers-reduced-motion: reduce)').matches)iv=setInterval(live,o.speed||520);
  return{candles,stop:()=>clearInterval(iv)};
};

/* v82: anonymous funnel counts (no cookies, no personal data): buy-button clicks and email signups.
   Counts go to /backtest/ev (Cloudflare D1, daily totals only) and to Zaraz if it is loaded. */
(function () {
  var MAP = { v9Ark: 'buy_pro', Rx6DB: 'buy_complete', nRk8s: 'buy_guide', R12AY: 'buy_journal' };
  window.twTrack = function (e) {
    try { navigator.sendBeacon('/backtest/ev', new Blob([JSON.stringify({ e: e })], { type: 'application/json' })); } catch (x) {}
    try { if (window.zaraz && zaraz.track) zaraz.track(e); } catch (x) {}
  };
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null; if (!a) return;
    var h = a.getAttribute('href') || '', m = h.match(/payhip\.com\/b\/([A-Za-z0-9]+)/);
    if (m) window.twTrack(MAP[m[1]] || 'buy_other'); else if (/gumroad\.com\//.test(h)) window.twTrack('buy_other');
  }, true);
})();
