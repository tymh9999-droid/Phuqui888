/* TradeWise chart art for the classic pages: article covers, Learn list thumbnails, Learn feature chart.
   Drawn once from the page's own title (illustrative candles, no prices), no running animation. */
(function(){
if(window.__twFx)return;window.__twFx=1;
var UP='#2fbf86',DN='#f0616d',VI='#b15cff';
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function rng(x){return function(){x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function chart(seed,x,y,w,h,n,line){
  var r=rng(seed),v=50,d=[],lo=1e9,hi=-1e9,o='',p='',i,k;
  for(i=0;i<n;i++){var a=v;v+=(r()-.46)*9;k=[a,v,Math.max(a,v)+r()*4,Math.min(a,v)-r()*4];d.push(k);lo=Math.min(lo,k[3]);hi=Math.max(hi,k[2])}
  var Y=function(q){return +(y+h-(q-lo)/(hi-lo)*h).toFixed(1)},cw=w/n;
  d.forEach(function(k,i){var cx=+(x+i*cw+cw/2).toFixed(1),c=k[1]>=k[0]?UP:DN,t=Y(Math.max(k[0],k[1]));
    o+='<path d="M'+cx+' '+Y(k[2])+'V'+Y(k[3])+'" stroke="'+c+'"/><rect x="'+(cx-cw*.33).toFixed(1)+'" y="'+t+'" width="'+(cw*.66).toFixed(1)+'" height="'+Math.max(1.2,Y(Math.min(k[0],k[1]))-t).toFixed(1)+'" fill="'+c+'"/>';
    p+=(i?'L':'M')+cx+' '+Y((k[0]+k[1])/2)});
  return o+(line?'<path d="'+p+'" fill="none" stroke="'+VI+'" stroke-width="'+line+'" stroke-linejoin="round"/>':'')}
function grid(w,h,s){var o='';for(var y=s;y<h;y+=s)o+='M0 '+y+'H'+w;return '<path d="'+o+'" stroke="#fff" stroke-opacity=".07"/>'}
function wrap(t,max){var L=[],c='';t.split(' ').forEach(function(x){if(c&&(c+' '+x).length>max){L.push(c);c=x}else c=(c+' '+x).trim()});if(c)L.push(c);return L.slice(0,4)}
function cover(title,label){
  var L=wrap(title.split(':')[0],20),fs=58,top=330-(L.length-1)*34;
  return '<svg class="twcov notranslate" translate="no" viewBox="0 0 1200 630" role="img" aria-label="'+esc(title)+'"><rect width="1200" height="630" fill="#000"/>'+grid(1200,630,105)+
    '<g>'+chart(hash(title),660,130,480,370,30,2.5)+'</g>'+
    '<text x="64" y="96" font-family="Inter,sans-serif" font-weight="500" font-size="24" fill="#a2a2ae">'+esc(label)+'</text>'+
    L.map(function(l,i){return '<text x="64" y="'+(top+i*68)+'" font-family="Be Vietnam Pro,Inter,sans-serif" font-weight="600" font-size="'+fs+'" letter-spacing="-1.6" fill="#f4f4f6">'+esc(l)+'</text>'}).join('')+
    '<text x="64" y="566" font-family="Be Vietnam Pro,Inter,sans-serif" font-weight="600" font-size="24" fill="#f4f4f6">TradeWise</text></svg>'}
function thumb(title){return '<svg class="twthumb" viewBox="0 0 320 200" aria-hidden="true"><rect width="320" height="200" fill="#000"/>'+grid(320,200,40)+chart(hash(title),16,30,288,140,20,1.8)+'</svg>'}
var CSS='.twcov{display:block;width:100%;height:auto;border-radius:16px;border:1px solid var(--line);margin:0 0 28px}'+
 '#feat .cv{height:auto!important;aspect-ratio:2/1;padding:0!important}.twfeat{display:block;width:100%;height:100%;background:#000}'+
 '.post.twp-has{grid-template-columns:32px 1fr 168px!important;align-items:center}.post .twthumb{width:168px;height:105px;border-radius:12px;border:1px solid var(--line)}'+
 '@media(max-width:640px){.post.twp-has{grid-template-columns:1fr!important}.post.twp-has .n{display:none}.post .twthumb{width:100%;height:auto;order:-1}}';
function run(){
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  var cats=window.TW_CATS||{},by={};(window.TW_ARTICLES||[]).forEach(function(a){by[a.slug]=a});
  var ac=document.querySelector('img.acover');
  if(ac){var a=by[location.pathname.split('/').pop()]||{},h=document.querySelector('h1'),d=document.createElement('div');d.innerHTML=cover((a.title||(h&&h.textContent)||ac.alt).trim(),cats[a.cat]||'TradeWise Learn');ac.replaceWith(d.firstChild)}
  var f=document.querySelector('#feat .cv');
  if(f)f.innerHTML='<svg class="twfeat" viewBox="0 0 600 300" aria-hidden="true">'+grid(600,300,50)+chart(2650,16,24,568,252,48,2)+'</svg>';
  document.querySelectorAll('#posts .post').forEach(function(p){var a=by[(p.getAttribute('href')||'').split('/').pop()];if(!a||p.querySelector('.twthumb'))return;p.classList.add('twp-has');p.insertAdjacentHTML('beforeend',thumb(a.title))})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else setTimeout(run,0);
})();
/* Links from the old home page: its #plans, #check and #free-chapter sections no longer exist there. */
(function(){
var MAP={'/#plans':'/tradewise-app/#pricing','/#check':'/academy#today'};
function fix(r){r.querySelectorAll('a[href^="/#"]').forEach(function(a){var h=a.getAttribute('href');
  if(h==='/#free-chapter'){if(document.querySelector('script[src*="/capture.js"]'))a.setAttribute('data-buy','free')}else if(MAP[h])a.setAttribute('href',MAP[h])})}
/* Calculators: a negative amount, or a win rate above 100%, gave a nonsense answer ("OK: trade -1 contracts"). Runs before the page's own handler. */
var PCT=/^(rr_w|ex_w|ls_w|pf_w|ps_r|ls_r|dd_r|pf_c)$/;
function clamp(e){var i=e.target;if(!i.matches||!i.matches('.twp .card input[type=number],.tw-calc input[data-k][type=number]')||i.value==='')return;
  var v=+i.value,k=i.getAttribute('data-k'),p=PCT.test(i.id)||k==='r'&&/%/.test((i.previousElementSibling||{}).textContent)||k==='w'&&/%/.test((i.previousElementSibling||{}).textContent);
  if(v<0&&i.id!=='dd_e')i.value=v=-v;if(p&&v>100)i.value=100;
  /* the losing-streak calculator crashed the tab on very large numbers */
  if(i.closest('[data-calc=streak]')){if(k==='N'&&v>10000)i.value=10000;if(k==='n'&&v>100)i.value=100}}
function run(){fix(document);document.addEventListener('input',clamp,true)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
