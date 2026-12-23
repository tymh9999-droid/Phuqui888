/* TradeWise app landing (app.jointradewise.com/tradewise-app/): shared top bar, 21 languages, light mode, quiet scroll motion.
   Translations: app-skin-<code>.js (window.TW_LDTR, same order as K). A missing file or string stays in English.
   Storage: only tw_lang is written (same origin as the Notebook app and its journals). */
(function(){
'use strict';
if(window.__twLanding)return;window.__twLanding=1;
var W=window,D=document,R=D.documentElement,SITE='https://jointradewise.com';
var me=D.currentScript&&D.currentScript.src||'/tw/app-skin.js',V=(me.match(/\?.*$/)||[''])[0],BASE=me.replace(/[^\/]*$/,'');
var K=["TradeWise App: trading journal and risk calculators in your pocket","New · Free to start","Your trading notebook, in your pocket.","Size every trade correctly, log it in seconds and see exactly where your money is made and lost. Built for stocks, crypto, forex and futures traders who want discipline, not signals.","Open the free app →","Get Pro · $9.99 / year","No sign-up. Works in your phone's browser, add it to your home screen. Your data stays on your device.","calculators","lessons","signals or hype","Most accounts don't die from bad entries. They die from bad habits.","Oversized positions, revenge trades and no record of what works. TradeWise App is built to stop each one before it costs you.","Exact size before every click","Enter entry and stop, get shares, units, lots or contracts for your risk %. Futures presets for MNQ, MES, NQ, ES, MGC and more.","A guard that says stop","Daily loss limit, max trades and an automatic cool-down after losses in a row. The Trade gate locks when you hit a limit.","See where money leaks","Win rate, expectancy, P&L calendar, TradeWise Score, plus the real cost of FOMO, moved stops and broken rules.","Learn while you trade","Short lessons on risk, probability and psychology, plus 8 Full Context Trading lessons in Pro.","How to use it: one routine, every trade.","Two minutes per trade is all it takes. The habit is what makes you better.","Set your rules once","Add your accounts (prop firm, futures, crypto, stocks, forex), your risk % and daily loss limit in Settings.","Size it before you enter","Calc → Size gives the exact position. Tick the 5-point Trade gate. No GO, no trade.","Log it when you close","Result, risk, setup, emotion and any mistakes. Your balance arrow turns green or red instantly.","Review every Friday","Stats shows your best setup, your costliest mistake and your best session. Keep what works, cut what doesn't.","App screens show sample data.","Start free. Upgrade when it earns its place.","Pro is $9.99 a year, less than $1 a month. Your Pro key works on up to 3 devices.","Free","Everything you need to trade with a plan.","Size, P&L, DCA and odds calculators","Journal, equity curve, P&L calendar","TradeWise Score and coach notes","Daily loss limit and cool-down guard","11 lessons, 1 account","Open the free app","Most popular","/ year","For traders running real or funded accounts.","Everything in Free","Edge Lab: the odds each setup has a real edge","Tilt guard and discipline streak","Unlimited accounts with live balances","Prop-firm target and drawdown room","Cost of mistakes and session stats","8 Full Context Trading lessons","Get App Pro","one time","The complete system. App Pro included.","App Pro license key (lifetime)","Full Context Trading guide (152 pages)","Trading Journal Pro (Excel / Sheets)","Trading Toolkit with 8 calculators","Worth $43.97 bought separately","Get the Bundle","14-day fix-or-refund promise on every purchase. Secure checkout by Payhip.","Questions","Do I need to download anything?","No. Open app.jointradewise.com/app in Safari or Chrome and add it to your home screen. It opens like an app, works offline and runs on iPhone, Android, Windows and Mac, in 21 languages.","Where is my data stored?","Only on your device. Nothing is uploaded to our servers. Use Settings → Download backup file to keep a copy, and Restore from file to move to a new phone.","How do I unlock Pro?","After checkout, your license key is on your receipt. In the app, tap Settings → TradeWise Pro → Unlock and paste it.","Is Pro a subscription?","No auto-renewal. $9.99 gives you one full year of Pro, and you can buy again when it ends. The Complete Edition includes lifetime Pro.","Does it work for prop firm accounts?","Yes. Add a Prop firm account with your profit target and trailing max loss, and Home shows your distance to target and drawdown room after every trade. Always check your firm's exact rules.","Will it give me trade signals?","No. TradeWise is a discipline and education tool. It helps you size, record and review your own trades.","What if it doesn't work for me?","Email us within 14 days and we'll fix the problem or refund you.","Trade with a plan you can measure.","© TradeWise · Education and tools only, not financial advice. Trading involves a real risk of loss. Past performance does not guarantee future results.","Ask TradeWise","TradeWise Support","AI assistant · replies in seconds","Hi! I'm the TradeWise assistant. Ask me about plans, prices, Replay Lab, the app, your order or refunds.","What do I get for free?","Pro vs Complete Edition?","I didn't get my files","How do refunds work?","Send","Thinking…","Email us","Sorry, I can't answer right now.","AI answers can be wrong. Education only, not financial advice. Never share card details or passwords. Need a person?","Type your question…","Your question","Close chat","Open TradeWise support chat","TradeWise support chat","TradeWise App on two phones: account balances, discipline status and the position size calculator","Home screen with account balances and discipline status","Position size calculator","Stats screen showing the cost of each mistake","Interactive course: 23 modules"];
/* the page's own text still says 14 languages; the app now has 21 */
var OLD=K.findIndex(function(k){return k.indexOf('in 21 languages')>0}),IDX=new Map();K.forEach(function(k,i){IDX.set(k,i)});
IDX.set(K[OLD].replace('in 21 languages','in 14 languages'),OLD);
function $(s){return D.querySelector(s)}

/* ---------- light mode (switch lives in the Menu of the shared bar) ---------- */
function ck(n){var m=D.cookie.match(new RegExp('(?:^|;\\s*)'+n+'=([^;]+)'));return m?decodeURIComponent(m[1]):''}
var th=ck('tw_theme');if(th==='light'||th==='dark')R.setAttribute('data-theme',th);
var tm=$('meta[name=theme-color]');function color(){if(tm)tm.content=R.getAttribute('data-theme')==='light'?'#ffffff':'#000000'}color();
var tb=D.createElement('button');tb.id='twThm';tb.type='button';tb.hidden=true;D.body.appendChild(tb);
tb.onclick=function(){var t=R.getAttribute('data-theme')==='light'?'dark':'light';R.setAttribute('data-theme',t);D.cookie='tw_theme='+t+';path=/;max-age=31536000;samesite=lax'+(location.protocol==='https:'?';secure':'');color()};

/* ---------- screenshots of the current app (sample data) ---------- */
var PIC={'app-hero':['app-hero-dark',1275,1300],'screen-home':['app-screen-home',540,1169],'screen-calc':['app-screen-calc',540,1169],'screen-stats':['app-screen-stats',540,1169]};
D.querySelectorAll('.stage img,.shots img').forEach(function(i){var k=((i.getAttribute('src')||'').match(/([a-z-]+)\.webp/)||[])[1],n=PIC[k],old=i.src;if(!n)return;
  i.onerror=function(){i.onerror=null;i.src=old};i.width=n[1];i.height=n[2];i.src=BASE+n[0]+'.webp'+V;i.setAttribute('data-tw','')});
if($('.stage')){var cap=D.createElement('p');cap.className='fine cap';cap.textContent='App screens show sample data.';$('.stage').appendChild(cap)}

/* ---------- language ---------- */
var CODES='en vi zh-CN zh-TW th id ms tl km lo my ja ko hi es pt fr de ru tr ar'.split(' ');
function norm(v){v=String(v||'').toLowerCase().replace('_','-');if(!v)return '';if(v.indexOf('zh')===0)return /tw|hk|mo|hant/.test(v)?'zh-TW':'zh-CN';
  var b=v.split('-')[0];if(b==='fil')b='tl';if(b==='in')b='id';return CODES.indexOf(b)>=0?b:''}
function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
/* the Notebook app on this same address keeps "zh" for Simplified Chinese */
function store(c){try{localStorage.setItem('tw_lang',c==='zh-CN'?'zh':c)}catch(e){}D.cookie='tw_lang='+c+';path=/;max-age=31536000;samesite=lax'+(/(^|\.)jointradewise\.com$/.test(location.hostname)?';domain=.jointradewise.com':'')+(location.protocol==='https:'?';secure':'')}
var u=new URL(location.href),q=norm(u.searchParams.get('lang')),saved=norm(ls('tw_lang'))||norm(ck('tw_lang'))||norm(ls('tw-lang')); /* tw-lang: this page's old key, read only */
var lang=q||saved||(navigator.languages||[navigator.language||'en']).map(norm).filter(Boolean)[0]||'en';
if(q){u.searchParams.delete('lang');history.replaceState(history.state,'',u.pathname+u.search+u.hash)}
if(q||saved)store(lang);
var DICT={en:K},cur=K,AT=['placeholder','aria-label','title','alt'],txt=new Map(),att=new Map();
function dict(c){if(DICT[c])return Promise.resolve(DICT[c]);return new Promise(function(ok){var s=D.createElement('script');s.src=BASE+'app-skin-'+c.toLowerCase()+'.js'+V;
  s.onload=function(){var a=W.TW_LDTR;W.TW_LDTR=null;ok(DICT[c]=Array.isArray(a)&&a.length===K.length?a:K)};s.onerror=function(){s.remove();ok(K)};D.head.appendChild(s)})}
function tr(t){var k=t.trim().replace(/\s+/g,' '),i=k?IDX.get(k):undefined;if(i===undefined)return null;return t.match(/^\s*/)[0]+(cur[i]||K[i])+t.match(/\s*$/)[0]}
function skip(e){return !e||e.closest('script,style,#twbar,[data-notr]')}
function doText(n){if(skip(n.parentElement))return;var v=n.nodeValue,o=txt.get(n),s=o&&o.o===v?o.s:v,t=tr(s);if(t===null){txt.delete(n);return}txt.set(n,{s:s,o:t});if(t!==v)n.nodeValue=t}
function doEl(e){if(skip(e))return;AT.forEach(function(a){if(!e.hasAttribute(a))return;var v=e.getAttribute(a),m=att.get(e)||{},s=m[a]&&m[a].o===v?m[a].s:v,t=tr(s);if(t===null)return;m[a]={s:s,o:t};att.set(e,m);if(t!==v)e.setAttribute(a,t)})}
function walk(r){if(r.nodeType===3)return doText(r);if(r.nodeType!==1)return;var w=D.createTreeWalker(r,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode()))doText(n);doEl(r);r.querySelectorAll('[placeholder],[aria-label],[title],[alt]').forEach(doEl)}
var title=D.title,seq=0;
function carry(){D.querySelectorAll('a[href]').forEach(function(a){var h=a.getAttribute('href');
  if(a.closest('#twbar')&&/^\/(?!app\/|tradewise-app\/)/.test(h))h=SITE+h;   /* the bar's own links are relative to the main site */
  else if(!/^\/app\/|^https:\/\/(app\.)?jointradewise\.com/.test(h))return;
  var x=new URL(h,location.href);if(x.searchParams.get('lang')!==lang){x.searchParams.set('lang',lang);a.setAttribute('href',x.href)}else if(h!==a.getAttribute('href'))a.setAttribute('href',h)})}
function apply(c){var id=++seq;lang=c;return dict(c).then(function(d){if(id!==seq)return;cur=d;
  var shown=d===K?'en':c;R.lang=shown;R.dir=shown==='ar'?'rtl':'ltr';
  R.classList.toggle('cx',/^(zh|ja|ko|th|km|lo|my|hi|ar|ru)/.test(shown));R.classList.toggle('tall',/^(th|km|lo|my|hi)/.test(shown));R.classList.toggle('long',/^(de|fr|es|pt|vi|ms|id|tl|tr)$/.test(shown));
  D.title=(tr(title)||title);walk(D.body);carry()})}
new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')doText(m.target);else if(m.type==='attributes')doEl(m.target);else m.addedNodes.forEach(walk)})})
  .observe(D.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:AT});
W.TW_ONLANG=function(c){c=norm(c)||'en';store(c);apply(c)};

/* ---------- shared bar ---------- */
var mf=D.createElement('style');mf.setAttribute('data-manrope','');D.head.appendChild(mf);   /* fonts already come from app-skin.css */
var css=D.createElement('link');css.rel='stylesheet';css.href=BASE+'bar.css'+V;css.onload=function(){
  var s=D.createElement('script');s.src=BASE+'bar.js'+V;s.onload=function(){if(!W.TW_BAR)return;
    if(norm(W.TW_BAR.lang)!==lang)W.TW_BAR.setLang(lang);store(lang);W.TW_BAR.setActive('app');carry();
    D.querySelectorAll('#twbar [data-nav=app]').forEach(function(a){a.setAttribute('aria-current','page')})};D.head.appendChild(s)};D.head.appendChild(css);
apply(lang);

/* ---------- motion ---------- */
var calm=W.matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!calm&&'IntersectionObserver' in W){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px -5% 0px'});
  D.querySelectorAll('.head,.card,.st,.shots img,.plans,.faq details,.final .w>*').forEach(function(e){if(e.getBoundingClientRect().top<innerHeight)return;
    e.classList.add('twrv');e.style.setProperty('--d',Math.min(Array.prototype.indexOf.call(e.parentElement.children,e),5)*.06+'s');io.observe(e)});
  /* jumped past (End key, #links): never leave a skipped block invisible */
  var late=0;addEventListener('scroll',function(){clearTimeout(late);late=setTimeout(function(){D.querySelectorAll('.twrv:not(.in)').forEach(function(e){if(e.getBoundingClientRect().top<innerHeight)e.classList.add('in')})},120)},{passive:true});
  var st=$('.stage'),tick=false;if(st){st.classList.add('twst');addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;st.style.setProperty('--p',Math.min(1,scrollY/innerHeight).toFixed(3))})},{passive:true})}
}
})();
