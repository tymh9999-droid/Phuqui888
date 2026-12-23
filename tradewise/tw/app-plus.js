/* TradeWise Notebook add-on for app.jointradewise.com/app/ (deferred, after the app's own scripts).
   Language carry-over (?lang= / cookie), 7 extra languages, black by default, links to Academy and Replay Lab.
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
function dict(c){
  if(DICT[c])return Promise.resolve(DICT[c]);
  return (KEYS?Promise.resolve():load('app-tr-keys.js').then(function(){KEYS=W.TW_APPKEYS})).then(function(){return load('app-tr-'+c.toLowerCase()+'.js')}).then(function(){
    var a=W.TW_APPTR,n=KEYS.k.length;if(!Array.isArray(a)||a.length!==n+KEYS.p.length)throw new Error('app-tr '+c);
    var m=new Map();KEYS.k.forEach(function(k,i){m.set(k,a[i])});
    return DICT[c]={m:m,p:KEYS.p.map(function(r,i){return [r,String(a[n+i]).replace('$$$1','$$$$1')]})}})}
function tr(s){
  if(!cur||s==null)return null;s=String(s);var k=s.trim();if(!k)return null;
  var i=s.indexOf(k),wrap=function(o){return s.slice(0,i)+o+s.slice(i+k.length)};
  if(cur.m.has(k))return wrap(cur.m.get(k));
  for(var j=0;j<cur.p.length;j++){var m=k.match(cur.p[j][0]);if(m)return wrap(cur.p[j][1].replace(/\$([1-3])/g,function(_,g){var x=m[g];return x==null?'':tr(x)||x}))}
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
I.t=function(k){if(!cur)return baseT(k);var t=tr(k);return t===null?k:t};
Object.defineProperty(I,'locale',{configurable:true,get:function(){return EXTRA[I.lang]||baseLoc.call(I)}});
function apply(c){
  if(on){mo.disconnect();on=false}restore();cur=DICT[c]||null;
  baseSet(c);          /* the app's engine stores tw_lang, redraws and sends "tw-lang" */
  if(cur)overlay();links()}
function set(c,quiet){c=norm(c);if(!c)return Promise.resolve();var id=++seq;
  return (EXTRA[c]?dict(c):Promise.resolve()).then(function(){if(id===seq){apply(c);if(!quiet||q||st)ckSet(c)}},
    /* file did not load: keep what is on screen (at start: English) and store nothing */
    function(){if(id!==seq)return;if(!quiet)note();else{R.lang='en';R.dir='ltr'}})}
function note(){var t=D.getElementById('toast'),b=t&&t.querySelector('span');if(b){b.textContent='Could not load this language. Please try again.';t.hidden=false;setTimeout(function(){t.hidden=true},3500)}}
I.set=function(c){set(c)};

/* ---------- black by default ----------
   "Auto" used to follow the device. Dark is the TradeWise look, so Auto now means dark; Light stays one tap away. */
var mm=W.matchMedia.bind(W);
W.matchMedia=function(q){if(/prefers-color-scheme:\s*dark/.test(q))return mm('all');return mm(q)};
if(typeof W.applyTheme==='function')try{W.applyTheme()}catch(e){}

/* ---------- links to the rest of TradeWise ---------- */
var nav=D.createElement('nav');nav.className='twx';nav.setAttribute('aria-label','TradeWise');
nav.innerHTML='<b aria-current="true">Notebook</b><a data-noi18n href="https://jointradewise.com/academy">Academy</a><a data-noi18n href="https://jointradewise.com/backtest/">Replay Lab</a>';
function links(){nav.querySelectorAll('a').forEach(function(a){a.href=a.href.split('?')[0]+'?lang='+pub(I.lang)})}
var top=D.querySelector('.app>.top');if(top)top.after(nav);links();

/* ---------- start: ?lang=, storage, cookie, device ---------- */
var u=new URL(location.href),q=norm(u.searchParams.get('lang')),ls=lsGet(),st=norm(ls),ck=ckGet();
if(u.searchParams.has('lang')){u.searchParams.delete('lang');history.replaceState(history.state,'',u.pathname+u.search+u.hash)}
var want=q||st||ck||(navigator.languages||[navigator.language||'en']).map(norm).filter(Boolean)[0]||'en';
if((q||st)&&!EXTRA[want])ckSet(want);
function go(){if(EXTRA[want]||want!==I.lang||(ls&&ls!==want)){if(EXTRA[want]){R.classList.add('tw-wait');setTimeout(done,1500)}set(want,true).then(done,done)}}
function done(){R.classList.remove('tw-wait')}
/* the app's engine starts on DOMContentLoaded and was registered first, so this runs right after it */
if(D.readyState==='complete')go();else D.addEventListener('DOMContentLoaded',go);
})();
