/* TradeWise Notebook add-on for app.jointradewise.com/app/ (deferred, after the app's own scripts).
   Language carry-over (?lang= / cookie), 7 extra languages, strings the app never translated, black by default, links to Academy and Replay Lab.
   The only storage key written here is tw_lang. Trades, accounts and licence are never touched. */
(function(){
'use strict';
var W=window,D=document,R=D.documentElement,I=W.TW_I18N;
if(!I||W.__twPlus)return;W.__twPlus=1;
var me=D.currentScript&&D.currentScript.src||'/tw/app-plus.js',V=(me.match(/\?.*$/)||[''])[0],BASE=me.replace(/[^\/]*$/,'');
/* spec order; the app itself keeps "zh" for Simplified Chinese */
var LANGS=[['en','English'],['vi','Tiếng Việt'],['zh','简体中文'],['zh-TW','繁體中文'],['th','ไทย'],['id','Bahasa Indonesia'],['ms','Bahasa Melayu'],['tl','Filipino'],['km','ភាសាខ្មែរ'],['lo','ພາສາລາວ'],['my','မြန်မာ'],['ja','日本語'],['ko','한국어'],['hi','हिन्दी'],['es','Español'],['pt','Português'],['fr','Français'],['de','Deutsch'],['ru','Русский'],['tr','Türkçe'],['ar','العربية']];
var EXTRA={'zh-TW':'zh-TW',ms:'ms-MY',tl:'fil-PH',km:'km-KH-u-nu-latn',lo:'lo-LA-u-nu-latn',my:'my-MM-u-nu-latn',tr:'tr-TR'};
function known(c){return LANGS.some(function(l){return l[0]===c})}
function norm(v){v=String(v||'').toLowerCase().replace('_','-');if(!v)return '';
  if(v.indexOf('zh')===0)return /tw|hk|mo|hant/.test(v)?'zh-TW':'zh';
  var b=v.split('-')[0];if(b==='fil')b='tl';if(b==='in')b='id';return known(b)?b:''}
function pub(c){return c==='zh'?'zh-CN':c}
function lsGet(){try{return localStorage.getItem('tw_lang')}catch(e){return null}}
function ckGet(){var m=D.cookie.match(/(?:^|;\s*)tw_lang=([^;]+)/);return m?norm(decodeURIComponent(m[1])):''}
function ckSet(c){D.cookie='tw_lang='+pub(c)+';path=/;max-age=31536000;samesite=lax'+(/(^|\.)jointradewise\.com$/.test(location.hostname)?';domain=.jointradewise.com':'')+(location.protocol==='https:'?';secure':'')}

/* ---------- extra languages: a small overlay beside the app's own engine ----------
   For a language the app does not know, its engine leaves the English text alone; this overlay then translates it. */
I.LANGS.splice.apply(I.LANGS,[0,I.LANGS.length].concat(LANGS));
var baseSet=I.set,baseT=I.t,baseLoc=Object.getOwnPropertyDescriptor(I,'locale').get,KEYS=null,DICT={},cur=null,seq=0,on=false;
function load(f){return new Promise(function(ok,no){var s=D.createElement('script');s.src=BASE+f+V;s.onload=ok;s.onerror=function(){s.remove();no(new Error(f))};D.head.appendChild(s)})}
/* app-tr-*.js: the app's own strings for the 7 languages it lacks. app-tr-x-*.js: strings its dictionary misses, for every language but English. */
var XK=["Review your journal and come back tomorrow fresh.","Unlocks in",". Step away and review the last trade.","Reached","gross win ÷ loss","No trades match this filter.","Your journal is empty. Log your first trade after you close it.","Log 5 or more trades to see your edge","Your numbers appear here as you log trades.","No mistakes tagged. Tag them when you log trades.","See exactly what each mistake costs you in money.","Find your best and worst trading session.","No trades yet.","No trades this month.","this month","Stop too wide for 0.01 lot at this risk.","Your risk budget is smaller than one share at this stop.","Risk","Reward","Breakeven win rate","Set a target on the profit side","Enter entry, exit and quantity.","Check the inputs: win rate 0–100, trades 1–1,000.","Show all","Pro lesson","Try again","The full course could not be loaded. Check your connection and try again. Once loaded it stays on this device for offline reading.","Education only, not financial advice.","That doesn't look like a license key. Copy it from your Payhip or Gumroad receipt.","Too many tries. Please wait 10 minutes.","Server busy. Please try again.","Key not found, refunded or disabled. Check your receipt email.","Could not reach the server. Check your connection and try again.","Bought Pro or the Full Context Bundle on Payhip or Gumroad? Paste the license key from your receipt email.","No key yet? Get Pro at","Checking…","The free plan includes one account of your own. Pro unlocks unlimited accounts.","Daily loss limit for this account (optional)","Trailing max loss follows your highest balance and stops at the starting balance, like most prop firms. Check your firm's exact rules.","Prop-firm target and drawdown tracking is a Pro feature.","Keep at least one account","Tap again to delete","Account deleted","Undo","What did you see? What would you repeat or change?","Add a symbol.","Add the result in money, negative for a loss.","Trade deleted","Paste CSV with the same columns as the backup","Select all and copy","License key removed","Select the text and copy it","No valid rows found. Check the header row.","Sample data removed","Tap again to confirm","All trades cleared","Could not open the document","Log 3 or more trades per setup to test its edge.","Could not share the file","That file is not a TradeWise backup","Tap Share, then Add to Home Screen","Use your browser menu: Install app / Add to Home screen","Your Pro license is no longer active","Log at least 5 trades first","210 or -100","GO: all 5 checks pass and R:R is 2 or better","Cool-down after {1} losses in a row","Average win {1}R vs loss {2}R means you break even at a {3} win rate. You're at","No edge yet: {1} per trade","{1} win rate","average win {1}R vs average loss {2}R","{1} win","Stop too wide: 1 contract risks {1}, above your {2} budget.","{1} pts × {2}/pt = {3} risk per contract","{1} pips × $10 per pip per standard lot (USD-quoted pairs)","Position value {1}, {2}× your balance (needs margin)","Position value {1}","size for {1} risk","Locked: {1}","{1}, no valid target","{1}, R:R under 2","P&L is in {1}. Convert it to your account currency.","No section matches “{1}”. Without the full course, search covers section titles only.","No section matches “{1}”.","Next: {1}","Pick the kind of account. Every new account starts at {1}, then you set your own balance.","Result, P&L ({1})","Risk on trade ({1})","{1} already in journal","{1} rows skipped (opening fills, deposits or rows without profit)","{1} duplicates skipped","started {1}","Copied {1} trades as CSV","{1} / year: Edge Lab, Tilt guard, prop firm, unlimited accounts","License key ending {1}","{1} stars","Restored {1} trades","Using {1} journal trades","contracts {1}","fee {1}","shares","units","lots","This trade = {1}","TradeWise Support","Hi! I'm the TradeWise assistant. Ask me about plans, prices, Replay Lab, the app, your order or refunds.","What do I get for free?","Pro vs Complete Edition?","I didn't get my files","How do refunds work?","AI answers can be wrong. Education only, not financial advice. Never share card details or passwords. Need a person?","Email us","Your question","Close chat","Send","Open TradeWise support chat","TradeWise support chat","Thinking…","Type your question…","AI assistant · replies in seconds","This course text is in English."];
var XR={'{1} win rate':/^(\S+) win rate$/,'{1} win':/^(\d+%) win$/,'contracts {1}':/^contracts? (.+)$/,'fee {1}':/^fee (\S+)$/};
function rx(k){return XR[k]||new RegExp('^'+k.replace(/[.*+?^$()|[\]\\\/]/g,'\\$&').replace(/\{\d\}/g,'(.+)')+'$')}
function extra(c){return load('app-tr-x-'+c.toLowerCase()+'.js').then(function(){var a=W.TW_APPX;W.TW_APPX=null;return Array.isArray(a)&&a.length===XK.length?a:null},function(){return null})}
/* the chat button's label is not in the app's own dictionary */
var ASK={"vi": "Hỏi TradeWise", "zh": "咨询 TradeWise", "zh-TW": "諮詢 TradeWise", "th": "ถาม TradeWise", "id": "Tanya TradeWise", "ms": "Tanya TradeWise", "km": "សួរ TradeWise", "tl": "Magtanong sa TradeWise", "lo": "ຖາມ TradeWise", "my": "TradeWise ကို မေးပါ", "ko": "TradeWise에 묻기", "ja": "TradeWiseに質問", "hi": "TradeWise से पूछें", "es": "Pregunta a TradeWise", "pt": "Pergunte ao TradeWise", "fr": "Demandez à TradeWise", "de": "TradeWise fragen", "ru": "Спросить TradeWise", "tr": "TradeWise'a sor", "ar": "اسأل TradeWise"};
function dict(c){
  if(DICT[c])return Promise.resolve(DICT[c]);
  if(c==='en')return Promise.resolve(null);
  var main=!EXTRA[c]?Promise.resolve(null):(KEYS?Promise.resolve():load('app-tr-keys.js').then(function(){KEYS=W.TW_APPKEYS})).then(function(){return load('app-tr-'+c.toLowerCase()+'.js')}).then(function(){
    var a=W.TW_APPTR;W.TW_APPTR=null;if(!Array.isArray(a)||a.length!==KEYS.k.length+KEYS.p.length)throw new Error('app-tr '+c);return a});
  return main.then(function(a){return extra(c).then(function(x){
    if(!a&&!x)return null;
    var m=new Map(),p=[];
    if(x)XK.forEach(function(k,i){if(k.indexOf('{1}')<0)m.set(k,x[i]);else p.push([rx(k),x[i]])});
    if(a){var n=KEYS.k.length;KEYS.k.forEach(function(k,i){m.set(k,a[i])});KEYS.p.forEach(function(r,i){p.push([r,String(a[n+i]).replace('$$$1','$$$$1').replace(/\$([1-3])(?!\d)/g,'{$1}')])})}
    if(ASK[c])m.set('Ask TradeWise',ASK[c]);
    return DICT[c]={m:m,p:p}})})}
function tr(s){
  if(!cur||s==null)return null;s=String(s);var k=s.trim();if(!k)return null;
  var i=s.indexOf(k),wrap=function(o){return s.slice(0,i)+o+s.slice(i+k.length)};
  if(cur.m.has(k))return wrap(cur.m.get(k));
  for(var j=0;j<cur.p.length;j++){var m=k.match(cur.p[j][0]);if(m)return wrap(cur.p[j][1].replace(/\{([1-3])\}/g,function(_,g){var x=m[g];return x==null?'':tr(x)||baseT(x)}))}
  if(k.indexOf(' · ')>0){var hit=false,o=k.split(' · ').map(function(p){var t=tr(p);if(t!==null){hit=true;return t}return p}).join(' · ');if(hit)return wrap(o)}
  return null}
var SKIP='SCRIPT,STYLE,TEXTAREA,INPUT,.prose,[data-noi18n]',AT=['placeholder','aria-label'],txt=new Map(),att=new Map();
function doText(n){var p=n.parentElement;if(!p||p.closest(SKIP))return;var v=n.nodeValue,o=txt.get(n);if(o&&o.o===v)return;
  var t=tr(v);if(t===null||t===v){txt.delete(n);return}txt.set(n,{s:v,o:t});n.nodeValue=t}
function doEl(e){if(e.closest('[data-noi18n]'))return;AT.forEach(function(a){if(!e.hasAttribute(a))return;var v=e.getAttribute(a),m=att.get(e)||{};if(m[a]&&m[a].o===v)return;
  var t=tr(v);if(t===null||t===v){delete m[a];return}m[a]={s:v,o:t};att.set(e,m);e.setAttribute(a,t)})}
function walk(r){if(r.nodeType===3)return doText(r);if(r.nodeType!==1)return;
  var w=D.createTreeWalker(r,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode()))doText(n);
  doEl(r);r.querySelectorAll('[placeholder],[aria-label]').forEach(doEl)}
function restore(){txt.forEach(function(o,n){if(n.nodeValue===o.o)n.nodeValue=o.s});att.forEach(function(m,e){AT.forEach(function(a){if(m[a]&&e.getAttribute(a)===m[a].o)e.setAttribute(a,m[a].s)})});txt.clear();att.clear()}
var mo=new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')doText(m.target);else if(m.type==='attributes')doEl(m.target);else m.addedNodes.forEach(walk)});
  if(txt.size>4000)txt.forEach(function(o,n){if(!n.isConnected)txt.delete(n)});if(att.size>1500)att.forEach(function(o,n){if(!n.isConnected)att.delete(n)})});
function overlay(){walk(D.body);if(!on){on=true;mo.observe(D.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:AT})}}
I.t=function(k){var b=baseT(k),t=cur?tr(b):null;return t===null?b:t};
Object.defineProperty(I,'locale',{configurable:true,get:function(){return EXTRA[I.lang]||baseLoc.call(I)}});
function apply(c){
  if(on){mo.disconnect();on=false}restore();cur=DICT[c]||null;
  baseSet(c);          /* the app's engine stores tw_lang, redraws and sends "tw-lang" */
  if(cur)overlay();links()}
function set(c,quiet){c=norm(c);if(!c)return Promise.resolve();var id=++seq;
  return dict(c).then(function(){if(id===seq){apply(c);if(!quiet||q||st)ckSet(c)}},
    /* file did not load: keep what is on screen (at start: English) and store nothing */
    function(){if(id!==seq)return;if(!quiet)note();else{R.lang='en';R.dir='ltr'}})}
function note(){var t=D.getElementById('toast'),b=t&&t.querySelector('span');if(b){b.textContent='Could not load this language. Please try again.';t.hidden=false;setTimeout(function(){t.hidden=true},3500)}}
I.set=function(c){set(c)};

/* ---------- black by default ----------
   "Auto" used to follow the device. Dark is the TradeWise look, so Auto now means dark; Light stays one tap away. */
var mm=W.matchMedia.bind(W);
W.matchMedia=function(q){if(/prefers-color-scheme:\s*dark/.test(q))return mm('all');return mm(q)};
if(typeof W.applyTheme==='function')try{W.applyTheme()}catch(e){}

/* ---------- P&L calculator, USD/JPY and other USD-first pairs ----------
   The app converts these to dollars at the exit price but only refreshed the multiplier when the pair changed, so a new
   exit price kept the old rate. Refresh it with the exit price, unless the multiplier was typed by hand. */
var ownMult=false;
D.addEventListener('input',function(e){var i=e.target&&e.target.id;
  if(i==='pMult')ownMult=e.isTrusted;else if(i==='pType'||i==='pSym')ownMult=false;
  else if(i==='pExit'&&!ownMult&&typeof W.applyMult==='function'&&D.getElementById('pType').value==='Forex'&&/^USD[A-Z]{3}$/.test(D.getElementById('pSym').value.toUpperCase().replace(/[^A-Z]/g,'')))try{W.applyMult()}catch(x){}},true);

/* ---------- links to the rest of TradeWise ---------- */
var nav=D.createElement('nav');nav.className='twx';nav.setAttribute('aria-label','TradeWise');
nav.innerHTML='<b aria-current="true">Notebook</b><a data-noi18n href="https://jointradewise.com/academy">Academy</a><a data-noi18n href="https://jointradewise.com/backtest/">Replay Lab</a>';
function links(){nav.querySelectorAll('a').forEach(function(a){a.href=a.href.split('?')[0]+'?lang='+pub(I.lang)})}
var top=D.querySelector('.app>.top');if(top)top.after(nav);links();

/* the Replay Lab link inside the Journal carries the language too */
['pointerdown','click','focusin'].forEach(function(t){D.addEventListener(t,function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href*="jointradewise.com/backtest/"]');if(a)a.href=a.href.split('?')[0]+'?lang='+pub(I.lang)},true)});

/* ---------- start: ?lang=, storage, cookie, device ---------- */
var u=new URL(location.href),q=norm(u.searchParams.get('lang')),ls=lsGet(),st=norm(ls),ck=ckGet();
if(u.searchParams.has('lang')){u.searchParams.delete('lang');history.replaceState(history.state,'',u.pathname+u.search+u.hash)}
var want=q||st||ck||(navigator.languages||[navigator.language||'en']).map(norm).filter(Boolean)[0]||'en';
if((q||st)&&!EXTRA[want])ckSet(want);
/* a language the app already speaks: only add the missing strings, nothing is stored or redrawn */
function top_up(){var c=I.lang,id=++seq;dict(c).then(function(d){if(id===seq&&d){cur=d;overlay()}})}
function go(){if(EXTRA[want]||want!==I.lang||(ls&&ls!==want)){if(EXTRA[want]){R.classList.add('tw-wait');setTimeout(done,1500)}set(want,true).then(done,done)}else top_up()}
function done(){R.classList.remove('tw-wait')}
/* the app's engine starts on DOMContentLoaded and was registered first, so this runs right after it */
if(D.readyState==='complete')go();else D.addEventListener('DOMContentLoaded',go);
/* one course for web and app: the tab opens jointradewise.com/course in the app's language. The key travels in the #fragment, which is never sent to a server.
   The older English text below stays readable (also offline). */
(function(){var L=D.getElementById('lCourse');if(!L)return;
var E=["The full course now lives on one page: 3D charts, right and wrong decisions, questions and your progress, in your language.","Open the course","All 25 modules","Module 01","The full course comes with the Complete Edition: the book, the Excel journal and lifetime Pro.","Your license key opens it automatically."],
VN=["Khoá học đầy đủ giờ nằm trên một trang: chart 3D, quyết định đúng và sai, câu hỏi và tiến độ của bạn, bằng ngôn ngữ của bạn.","Mở khoá học"],DC={};
var c=D.createElement('div'),p=D.createElement('p'),a=D.createElement('a');c.className='card tw-one';c.setAttribute('data-tw-own','');a.className='btn acc';a.target='_blank';a.rel='noopener';a.style.marginTop='12px';c.appendChild(p);c.appendChild(a);L.insertBefore(c,L.firstChild);
function code(){var l=I.lang||'en';return l==='zh'?'zh-CN':l}
function put(t){p.textContent=t[0];a.textContent=t[1]}
function go(){var l=code();a.href='https://jointradewise.com/course?lang='+l;if(l==='en'||l==='vi')return put(l==='vi'?VN:E);put(E);(DC[l]?Promise.resolve(DC[l]):fetch(BASE+'cl-'+l.toLowerCase()+'.json'+V).then(function(r){return r.json()}).then(function(d){return DC[l]=d})).then(function(d){if(code()===l)put([d[E[0]]||E[0],d[E[1]]||E[1]])},function(){if(code()===l)put([E[0].replace(', in your language',''),E[1]])})}
a.addEventListener('click',function(){var k='';try{var o=(JSON.parse(localStorage.getItem('tradewise_notebook_v1')||'{}')||{}).pro;k=o&&o.course&&o.key||''}catch(e){}a.href='https://jointradewise.com/course?lang='+code()+(/^[\w-]{4,80}$/.test(k)?'#key='+k:'')});
go();new MutationObserver(go).observe(R,{attributes:true,attributeFilter:['lang']})})();
})();
