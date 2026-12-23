/* TradeWise Replay Lab: 21 languages for the sign-in page and the workspace, an Academy link and a first-use hint.
   Presentation only: it rewrites labels already on the page. It never touches input values, prices, symbols, the chart canvas,
   orders, the timer or the sign-in. Each language lives in its own file: replay-tr-<code>.js (window.TW_RTR). */
(()=>{
'use strict';
if(window.TW_REPLAY_I18N)return;
const LANGS=[['en','English'],['vi','Tiếng Việt'],['zh-CN','简体中文'],['zh-TW','繁體中文'],['th','ไทย'],['id','Bahasa Indonesia'],['ms','Bahasa Melayu'],['tl','Filipino'],['km','ភាសាខ្មែរ'],['lo','ພາສາລາວ'],['my','မြန်မာ'],['ja','日本語'],['ko','한국어'],['hi','हिन्दी'],['es','Español'],['pt','Português'],['fr','Français'],['de','Deutsch'],['ru','Русский'],['tr','Türkçe'],['ar','العربية']];
const SHORT={'zh-CN':'简','zh-TW':'繁'};
const me=document.currentScript,VER=me&&me.src.includes('?')?me.src.slice(me.src.indexOf('?')):'',root=document.documentElement;
const $=(s,r)=>(r||document).querySelector(s),UI=window.TWBT_UI,WS=!!UI;
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* ---------- which language ---------- */
function norm(v){
  if(!v)return '';v=String(v).trim().replace('_','-');const l=v.toLowerCase();
  if(l.startsWith('zh'))return /tw|hk|mo|hant/.test(l)?'zh-TW':'zh-CN';
  const b={fil:'tl',in:'id'}[l.split('-')[0]]||l.split('-')[0];return LANGS.some(x=>x[0]===b)?b:'';
}
const cookie=()=>{const m=document.cookie.match(/(?:^|; )tw_lang=([^;]+)/);return m?decodeURIComponent(m[1]):''};
function remember(c){store.set('tw_lang',c);const d=/(^|\.)jointradewise\.com$/.test(location.hostname)?';domain=.jointradewise.com':'';
  document.cookie='tw_lang='+c+';path=/'+d+';max-age=31536000;samesite=lax'+(location.protocol==='https:'?';secure':'')}
const asked=norm(new URLSearchParams(location.search).get('lang'));
let lang=asked||norm(store.get('tw_lang'))||norm(cookie())||(navigator.languages||[navigator.language]).map(norm).find(Boolean)||'en';
if(asked)remember(asked);

/* ---------- translate one string ---------- */
let D=null,P=[],cache=new Map(),dateFmt=null,dayFmt=null;
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DATE=/^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun), (\d\d) ([A-Z][a-z]{2})[a-z]* (\d{4}),? (?:at )?(\d\d):(\d\d)$/;
const intl=o=>{const opt=Object.assign({calendar:'gregory',numberingSystem:'latn',timeZone:'UTC'},o);try{return new Intl.DateTimeFormat(lang,opt)}catch(e){return new Intl.DateTimeFormat('en-GB',opt)}};
/* Arabic: keep amounts, ratios and untranslated bits in their own left-to-right order */
const iso=s=>'\u2066'+s+'\u2069';
const rtl=s=>lang!=='ar'||s.includes('\u2066')?s:s.replace(/(?<![\w-])[+−-]?\$?[+−-]?\d[\d.,:]*(?:\/\d+)?(?:%|R\b)?/g,m=>/^\d+$/.test(m)?m:iso(m));
/* order lines such as "Buy 1 unit ALPHA MKT", "BUY 2", "Sell limit @ 101.2" */
const ORDER=/^(BUY|SELL|Buy|Sell) (?=[\d.]|limit|stop|market|\S+ (?:MKT|LMT|STP)$)/i;
function order(k){const l=k[0]+k.slice(1).toLowerCase();if(D[l])return D[l];return k.split(' ').map((w,i)=>i?(/^(units?|lot|contract|share|coin|limit|stop)$/i.test(w)&&D[w.toLowerCase()]||w):D[w[0]+w.slice(1).toLowerCase()]||w).join(' ')}
function find(k){
  if(D[k]!==undefined)return D[k];
  if(!/[A-Za-z]{2}/.test(k)&&!/^[A-Z][a-z]/.test(k))return null;
  let m;
  if((m=k.match(DATE)))return dateFmt.format(Date.UTC(+m[3],MON.indexOf(m[2]),+m[1],+m[4],+m[5]));
  if(k.length===3&&DAYS.includes(k))return dayFmt.format(Date.UTC(2024,0,7+DAYS.indexOf(k)));
  if((m=k.match(/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat): (.+)$/)))return find(m[1])+': '+(tr1(m[2])||m[2]);
  if(ORDER.test(k))return order(k);
  /* arrows, colons and other signs around a label */
  m=k.match(/^([⌕＋+←✓×…·\s]*)([^]*?)([\s↗→✓…:×↓·]*)$/);
  if(m&&(m[1]||m[3])&&m[2]){const t=tr1(m[2]);return t===null?null:m[1]+t+m[3]}
  /* several labels in one node: paragraphs, "a · b", wide gaps */
  if((m=k.match(/\n+|\s+[·│]\s+|\s{3,}/g))){const parts=k.split(/\n+|\s+[·│]\s+|\s{3,}/);let hit=false;
    const o=parts.map((p,i)=>{const t=p.trim()?tr1(p):null;if(t!==null)hit=true;return (t!==null?t:lang==='ar'&&/\w/.test(p)?iso(p):p)+(m[i]||'')}).join('');return hit?o:null}
  /* a label with a key, number, count or time range behind it */
  if((m=k.match(/^(.+?)( \((?:Alt\+.|Esc|Del|[\d–]+ UTC)\)| #\d+| × \d+)$/))){const t=tr1(m[1]);if(t!==null)return t+m[2]}
  if((m=k.match(/^([\d.,]+) (units?|lot|contract|share|coin)$/)))return m[1]+' '+(D[m[2]]||m[2]);
  for(const [re,tpl] of P){m=k.match(re);if(m)return tpl.replace(/\$(\d)/g,(a,i)=>{const t=tr1(m[i]);return t===null?m[i]:t})}
  if((m=k.match(/^([^:.]{2,40}): ([A-Z].*)$/))){const a=tr1(m[1]),b=tr1(m[2]);if(a!==null&&b!==null)return a+': '+b}
  /* a paragraph made of known sentences */
  const ss=k.split(/(?<=[.?!])\s+(?=[A-Z])/);
  if(ss.length>1){let hit=false;const o=ss.map(x=>{const t=tr1(x);if(t!==null)hit=true;return t===null?x:t});if(hit)return o.join(/^(zh|ja)/.test(lang)?'':' ')}
  return null;
}
function tr1(s){
  let v=cache.get(s);if(v!==undefined)return v;
  v=find(s.trim());if(v!==null&&/^\s|\s$/.test(s))v=s.match(/^\s*/)[0]+v+s.match(/\s*$/)[0];
  if(v!==null&&lang==='ar')v=rtl(v);
  if(cache.size>4000)cache.clear();cache.set(s,v);return v;
}
const HASWORD=/[A-Za-z]{2}/;
function tr(s){
  if(!D||!HASWORD.test(s))return null;
  if(s.length>60&&!s.includes('\n\n')){const c=s.replace(/\s*\n\s*/g,' ');return tr1(c)}
  return tr1(s);
}

/* ---------- walk the page ---------- */
const SKIP='script,style,textarea,noscript,canvas,#legend,#chart,.wm,.brand,.graph b,.twsa-q,.notranslate .twsa-q,[data-noi18n],[data-notr],[data-user]';
const BAR='#twbar,.twbar,#tw-bar,.tw-bar,[data-twbar]';
const text=new WeakMap(),attr=new WeakMap(),ATTR=['title','aria-label','placeholder'];
/* cells that can hold words typed by the user: session names and trade notes */
function typed(p,s){
  if(p.closest('.sess-row span>b'))return !/^SIM · /.test(s);
  const td=p.closest('#mc td');return !!(td&&td.cellIndex===13);
}
/* "Close" on a window is a different word from closing a position in some languages */
const SHUT={ja:'閉じる',ko:'닫기',fr:'Fermer','zh-CN':'关闭','zh-TW':'關閉'};
const word=(e,s)=>lang==='en'?null:SHUT[lang]&&D&&s.trim()==='Close'&&!e.closest('#tbl,#levels71,#ctx71')?SHUT[lang]:tr(s);
function doText(n){
  const p=n.parentElement,cur=n.nodeValue;if(!p)return;
  let o=text.get(n);
  if(!o||(cur!==o.out&&cur!==o.src)){if(!HASWORD.test(cur))return;if(p.closest(SKIP)||p.closest(BAR)||typed(p,cur))return;o={src:cur,out:cur};text.set(n,o)}
  let t=word(p,o.src);
  if(t!==null&&p.tagName==='OPTION'){if(!p.hasAttribute('value'))p.setAttribute('value',o.src.trim());if(o.src==='Free'&&D['Free movement'])t=D['Free movement']}
  o.out=t===null?o.src:t;if(cur!==o.out)n.nodeValue=o.out;
}
function doAttr(e){
  let st=attr.get(e);
  for(const a of ATTR){const cur=e.getAttribute(a);if(cur===null)continue;
    let o=st&&st[a];if(!o||(cur!==o.out&&cur!==o.src)){if(!HASWORD.test(cur)||e.closest(BAR)||e.closest('.brand')&&WS)continue;o={src:cur,out:cur};if(!st)attr.set(e,st={});st[a]=o}
    const t=word(e,o.src);o.out=t===null?o.src:t;if(cur!==o.out)e.setAttribute(a,o.out)}
}
const filter={acceptNode:n=>n.nodeType===3?1:n.matches(SKIP)?2:1};
function walk(r){
  if(r.nodeType===3){doText(r);return}
  if(r.nodeType!==1||r.closest(SKIP))return;
  if(ATTR.some(a=>r.hasAttribute(a)))doAttr(r);
  if(!r.firstChild)return;
  const w=document.createTreeWalker(r,5,filter);let n;
  while((n=w.nextNode())){if(n.nodeType===3)doText(n);else if(n.hasAttribute('title')||n.hasAttribute('aria-label')||n.hasAttribute('placeholder'))doAttr(n)}
}
const mo=new MutationObserver(ms=>{
  for(const m of ms){
    if(m.type==='childList'){for(const n of m.addedNodes)if(n.isConnected){if(lang!=='en')walk(n);if(WS&&n.nodeType===1)added(n)}}
    else if(lang==='en')continue;
    else if(m.type==='characterData')doText(m.target);else if(!m.target.closest(SKIP))doAttr(m.target)}
  mo.takeRecords();
});

/* ---------- switch language ---------- */
const files={};
function load(c){
  if(c==='en')return Promise.resolve(null);
  return files[c]||(files[c]=new Promise((ok,no)=>{const s=document.createElement('script');s.src='/tw/replay-tr-'+c.toLowerCase()+'.js'+VER;
    s.onload=()=>{const r=window.TW_RTR;r&&r.code===c?ok(r):no(Error('language file'))};s.onerror=()=>{delete files[c];s.remove();no(Error('language file'))};document.head.append(s)}));
}
const title=document.title;let turn=0;
function paint(r){
  D=r&&r.d;P=r?r.p.map(x=>[new RegExp(x[0]),x[1]]):[];cache.clear();
  if(lang!=='en'){dateFmt=intl({weekday:'short',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});dayFmt=intl({weekday:'short'})}
  /* The workspace has its own older Vietnamese switch that reacts to lang="vi"; "vi-VN" is the same language for
     browsers and screen readers and keeps that switch quiet. */
  root.lang=WS&&lang==='vi'?'vi-VN':lang;root.dir=lang==='ar'&&!WS?'rtl':'ltr';
  document.title=(D&&D[title])||title;
  walk(document.body);mo.takeRecords();
  const s=$('#twLang');if(s){s.value=lang;s.previousElementSibling.textContent=SHORT[lang]||lang.toUpperCase();s.setAttribute('aria-label',D&&D.Language||'Language')}
}
function use(c,save){
  c=norm(c)||'en';const t=++turn;if(save)remember(c);
  return load(c).then(r=>{if(t===turn){lang=c;paint(r)}},()=>{if(t===turn&&lang!==c&&!D){lang='en';paint(null)}});
}
window.TW_ONLANG=c=>use(c,true);
window.TW_REPLAY_I18N={get lang(){return lang},t:s=>lang==='en'?s:tr(s)||s};
const ask=window.confirm.bind(window);window.confirm=m=>ask(lang==='en'?m:tr(String(m))||m);
const inp=window.prompt.bind(window);window.prompt=(m,v)=>inp(lang==='en'?m:tr(String(m))||m,v);

/* ---------- workspace extras ---------- */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
/* market search also understands the translated names shown in the list, with or without accents */
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').trim();
function symbols(box){
  const f=$('input',box),own=f&&f.oninput;if(!own)return;
  f.oninput=e=>{own.call(f,e);const q=fold(f.value);if(lang==='en'||!q||$('.r',box)||e.isComposing)return;
    const names=[...(window.TWSIM?window.TWSIM.list.map(x=>x.n.split(' practice')[0]):[]),'Momentum drill','Trend reversal drill','Range drill','Volatility drill'];
    const hit=names.filter(n=>fold(tr(n)||tr(n+' (simulated)')||n).includes(q));if(!hit.length)return;
    const same=hit[0].split(' ').filter(w=>hit.every(n=>n.split(' ').includes(w))).join(' ')||hit[0];
    const v=f.value,a=f.selectionStart,b=f.selectionEnd;f.value=same;own.call(f,e);f.value=v;try{f.setSelectionRange(a,b)}catch(x){}};
  f.addEventListener('compositionend',()=>f.oninput({}));
}
function added(n){
  if(n.id==='sym83')symbols(n);
  /* the plan dialog also offers one free exercise, so a finished session is not a dead end */
  const d=n.closest('#access77');if(!d||$('.twac',d))return;const box=d.lastElementChild;if(!box||!box.children.length||window.TW77.tier!=='free')return;
  const a=el('a','twac','Done for today? Practise one decision in the Academy');a.href='/academy#today';box.children[0].after(a);if(lang!=='en')walk(a);
}
function extras(){
  const old=$('#bLang');
  if(root.lang==='vi'&&old)old.click();                 // translate from one source language only
  const shop=$('#old'),ac=el('a','twacad','Academy');ac.href='/academy#today';ac.title='Back to the Academy';if(shop)shop.before(ac);
  if(old){const w=el('span','twlang');w.dataset.noi18n='';const s=el('select');s.id='twLang';s.setAttribute('aria-label','Language');
    for(const [c,n] of LANGS)s.append(new Option(n,c));s.value=lang;s.onchange=()=>use(s.value,true);s.onkeydown=e=>e.stopPropagation();
    w.append(el('b','','EN'),s);old.hidden=true;old.after(w)}
  /* brand candle colours, once, and only for people who never chose their own */
  if(UI.CS&&UI.CS.up==='#27abb8'&&UI.CS.dn==='#ef5260'&&!store.get('tw-rp-col')){UI.setCS({up:'#2fbf86',dn:'#f0616d'})}
  store.set('tw-rp-col','1');
  /* tool search also understands the translated names */
  const f=$('#findTool'),own=f&&f.oninput;
  if(own)f.oninput=e=>{own.call(f,e);const q=f.value.trim().toLowerCase(),box=$('#libraryList');
    if(lang==='en'||!q||box.children.length||e.isComposing)return;
    const v=f.value,a=f.selectionStart,b=f.selectionEnd;f.value='';own.call(f,e);f.value=v;try{f.setSelectionRange(a,b)}catch(x){}
    for(const r of [...box.children])if(!(tr(r.textContent.replace(/[★☆]|( · Alt\+.)/g,'').trim())||r.textContent).toLowerCase().includes(q))r.remove();
    const m=$('#deskMsg');m.textContent=m.textContent.replace(/\d+/,box.children.length)};
  if(f)f.addEventListener('compositionend',()=>f.dispatchEvent(new Event('input',{bubbles:true})));
  /* the Notebook app is another address and cannot see this browser setting: carry the language in the link */
  for(const ev of ['pointerdown','click','focusin'])document.addEventListener(ev,e=>{const a=e.target.closest&&e.target.closest('a[href*="//app.jointradewise.com"]');if(!a)return;
    try{const u=new URL(a.href);if(u.searchParams.get('lang')!==lang){u.searchParams.set('lang',lang);a.href=u.href}}catch(x){}},true);
  /* sign-in worked, so this address may be offered next time */
  try{const e=sessionStorage.getItem('tw-bt-try');if(e){sessionStorage.removeItem('tw-bt-try');store.set('tw-bt-email',e)}}catch(e){}
  hint();
}
function hint(){
  const S=UI.S,host=$('.cw');if(!host||store.get('tw-rp-tip')||S.eng&&S.eng.trades.length)return;
  const box=el('section','twtip');box.setAttribute('aria-label','Start in 3 steps');
  const x=el('button','twx','×');x.setAttribute('aria-label','Close');const ol=el('ol');
  const open=()=>window.ticket72&&window.ticket72('ticket');
  const steps=[['Press play','New candles appear one by one.',()=>S.playing,()=>$('#bPlay').click()],
    ['Set a stop','Tick Stop loss in the order ticket.',()=>!!$('#oSL').value||S.eng&&S.eng.pos.some(p=>p.sl!=null),()=>{open();const c=$('#cSL');c.focus();c.closest('.bk').scrollIntoView({block:'nearest'})}],
    ['Take a trade','Press Buy or Sell, then keep replaying.',()=>S.eng&&(S.eng.pos.length||S.eng.trades.length),()=>{open();$('#oGo').focus()}]];
  const li=steps.map(([a,b,,go],i)=>{const l=el('li'),t=el('button');t.type='button';t.append(el('i','',String(i+1)));const s=el('span');s.append(el('b','',a),el('small','',b));t.append(s);t.onclick=go;l.append(t);ol.append(l);return l});
  const ok=el('button','twok','Got it');box.append(x,el('strong','','Start in 3 steps'),ol,ok);
  let timer=0;const end=()=>{clearInterval(timer);store.set('tw-rp-tip','1');box.remove()};x.onclick=ok.onclick=end;
  for(const ev of ['pointerdown','contextmenu','wheel'])box.addEventListener(ev,e=>e.stopPropagation());
  box.addEventListener('keydown',e=>{if(e.key==='Escape')end();e.stopPropagation()});
  timer=setInterval(()=>{let all=true;steps.forEach(([,,done],i)=>{if(!li[i].classList.contains('on')){if(done())li[i].classList.add('on');else all=false}});if(all||S.eng&&S.eng.trades.length){clearInterval(timer);setTimeout(end,2500)}},600);
  host.append(box);
}

function boot(){
  if(WS)extras();
  mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
  if(lang==='en')paint(null);else use(lang,false);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
