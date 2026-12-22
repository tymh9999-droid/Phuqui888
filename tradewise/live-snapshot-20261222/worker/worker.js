// Live Cloudflare Worker "tradewise-preview" (routes: jointradewise.com, www, app.jointradewise.com)
// Snapshot taken 22 Dec 2026. Bindings: service APP -> summer-mouse-79d5. compatibility_date 2026-12-01.
const REV="d1932fca286ecfe372141bfa421ee4e33ce97958",V="4218d3a";
// Trust fixes (21 Dec 2026): these three files are served from the tradewise-access Pages project, folder tw-src
const LOCAL={'index.html':'home','shop.html':'shop','tw/site-nav.js':'site-nav'};
const SEC={'strict-transport-security':'max-age=31536000','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','x-frame-options':'SAMEORIGIN','permissions-policy':'camera=(), microphone=(), geolocation=(), payment=(self "https://payhip.com")'};
const secure=(q,r)=>{if(!/^(www\.)?jointradewise\.com$/.test(new URL(q.url).hostname))return r;const h=new Headers(r.headers);for(const k in SEC)if(!h.has(k))h.set(k,SEC[k]);return new Response(r.body,{status:r.status,headers:h})};
const RAW="https://raw.githubusercontent.com/tymh9999-droid/Phuqui888/"+REV+"/tradewise/";
const OLD="https://tradewise-access.pages.dev";
const THEME='<script>try{var t=localStorage.getItem("tw-theme");if(t)document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>';
const TYPES={css:'text/css; charset=utf-8',js:'application/javascript; charset=utf-8',html:'text/html; charset=utf-8'};
async function raw(path,ctx,type,maxAge){const url=LOCAL[path]?OLD+'/tw-src/'+LOCAL[path]+'.txt?v='+V:RAW+path,cache=caches.default,key=new Request(url);let r=await cache.match(key);
  if(!r){const f=await fetch(url,{cf:{cacheTtl:86400,cacheEverything:true}});if(!f.ok)return new Response('Not found',{status:404});
    r=new Response(await f.arrayBuffer(),{headers:{'content-type':type,'cache-control':'public, max-age='+maxAge,'access-control-allow-origin':'*'}});ctx.waitUntil(cache.put(key,r.clone()))}
  return r}
async function gf(request,url){const r=await fetch('https://fonts.googleapis.com/css2'+url.search,{headers:{'user-agent':request.headers.get('user-agent')||'Mozilla/5.0'},cf:{cacheTtl:86400,cacheEverything:true}});
  if(!r.ok)return new Response('',{status:r.status,headers:{'content-type':'text/css'}});
  return new Response((await r.text()).replaceAll('https://fonts.gstatic.com/','/tw/gs/'),{headers:{'content-type':'text/css; charset=utf-8','cache-control':'public, max-age=86400'}})}
async function gs(p){const r=await fetch('https://fonts.gstatic.com/'+p.slice(7),{cf:{cacheTtl:2592000,cacheEverything:true}});
  return new Response(r.body,{status:r.status,headers:{'content-type':r.headers.get('content-type')||'font/woff2','cache-control':'public, max-age=2592000','access-control-allow-origin':'*'}})}
const inj=(res,head,body)=>new HTMLRewriter().on('head',{element(e){if(head)e.append(head,{html:true})}}).on('body',{element(e){if(body)e.append(body,{html:true})}}).transform(res);
const noidx=(res,prod)=>{if(prod)return res;const h=new Headers(res.headers);h.set('x-robots-tag','noindex');return new Response(res.body,{status:res.status,headers:h})};
const FONTS='<link rel="stylesheet" href="/tw/gf?family=Be+Vietnam+Pro:wght@600;700;800&family=Playfair+Display:ital,wght@1,500;1,600;1,700&display=swap">';
const classic=res=>new HTMLRewriter().on('head',{element(e){e.prepend('<script>try{if(!localStorage.getItem("tw-theme"))localStorage.setItem("tw-theme","dark")}catch(e){}</script>',{html:true});e.append('<meta name="theme-color" content="#0b0b0b">'+FONTS+'<link rel="stylesheet" href="/tw/fey-site.css?v='+V+'"><link rel="stylesheet" href="/tw/chat-skin.css?v='+V+'">',{html:true})}}).on('body',{element(e){e.append('<script src="/tw/site-nav.js?v='+V+'" defer></script><script src="/tw/page-fx.js?v='+V+'" defer></script>',{html:true})}}).transform(res);
const geo=(res,req)=>{const cc=String((req.cf&&req.cf.country)||'').replace(/[^A-Z]/g,'').slice(0,2);return new HTMLRewriter().on('head',{element(e){e.prepend('<script>window.TW_CC="'+cc+'"</script>',{html:true})}}).transform(res)};
const H={async fetch(request,env,ctx){
  const url=new URL(request.url),host=url.hostname,p=url.pathname,prod=host.endsWith('jointradewise.com');
  if(p==='/tw/gf')return gf(request,url);
  if(p.startsWith('/tw/gs/')&&/^\/tw\/gs\/[a-z0-9\/._-]+$/i.test(p))return gs(p);
  if(p.startsWith('/tw/')){const f=p.slice(4);if(!/^[a-z0-9-]+\.(css|js)$/.test(f))return new Response('Not found',{status:404});return raw('tw/'+f,ctx,TYPES[f.split('.').pop()],86400)}
  if(host==='app.jointradewise.com'){
    const r=await env.APP.fetch(request);const ct=r.headers.get('content-type')||'';
    if(!ct.includes('text/html'))return r;
    if(p==='/tradewise-app/'||p==='/tradewise-app/index.html')return inj(r,THEME+'<link rel="stylesheet" href="/tw/app-skin.css?v='+V+'">','<script src="/tw/app-skin.js?v='+V+'" defer></script><script src="https://jointradewise.com/assets/support.js?v=85" data-endpoint="https://jointradewise.com/api/support" defer></script>');
    if(p==='/app/'||p==='/app/index.html')return inj(r,'<link rel="stylesheet" href="/tw/app-notebook.css?v='+V+'"><link rel="stylesheet" href="/tw/chat-skin.css?v='+V+'">','');
    return r}
  if(p==='/'||p==='/index.html')return noidx(geo(await raw('index.html',ctx,TYPES.html,300),request),prod);
  if((p==='/product'||p==='/product.html'||p==='/product/')&&request.method==='GET')return noidx(classic(await raw('shop.html',ctx,TYPES.html,300)),prod);
  const fh=new Headers(request.headers);if(p!=='/api/support'){const o=fh.get('origin');if(o&&/^https:\/\/(www\.)?jointradewise\.com$/.test(o))fh.set('origin',OLD);const rf=fh.get('referer');if(rf&&/^https:\/\/(www\.)?jointradewise\.com\//.test(rf))fh.set('referer',OLD+new URL(rf).pathname+new URL(rf).search)}
  const r=await fetch(OLD+p+url.search,{method:request.method,headers:fh,body:['GET','HEAD'].includes(request.method)?undefined:request.body,redirect:'manual'});
  const h=new Headers(r.headers),loc=h.get('location');if(loc&&loc.startsWith(OLD))h.set('location',loc.slice(OLD.length)||'/');if(!prod)h.set('x-robots-tag','noindex');
  const sc=r.headers.getSetCookie?r.headers.getSetCookie():[];if(sc.length){h.delete('set-cookie');for(const c of sc)h.append('set-cookie',c.replace(/;\s*domain=[^;]*/i,''))}
  if(p==='/backtest/'&&(h.get('content-type')||'').includes('text/html')){const txt=await r.text();h.delete('content-length');
    if(txt.includes('id="card"')&&txt.includes('login.js'))return new Response(txt.replace('</head>',THEME+'<link rel="stylesheet" href="/tw/backtest-skin.css?v='+V+'"></head>').replace('</body>','<script src="/tw/backtest-skin.js?v='+V+'" defer></script></body>'),{status:r.status,headers:h});
    if(txt.includes('</head>'))return new Response(txt.replace('</head>','<link rel="stylesheet" href="/tw/replay-skin.css?v='+V+'"></head>'),{status:r.status,headers:h});
    return new Response(txt,{status:r.status,headers:h})}
  const res=new Response(r.body,{status:r.status,headers:h});
  if((h.get('content-type')||'').includes('text/html')&&!p.startsWith('/api/'))return classic(res);
  return res
}};
export default{async fetch(q,e,c){const r=await H.fetch(q,e,c);const ct=r.headers.get('content-type')||'';if(!ct.includes('text/html'))return r;return new HTMLRewriter().on('head',{element(el){el.append('<script src="/tw/protect.js?v='+V+'" defer></script>',{html:true})}}).transform(secure(q,r))}};
