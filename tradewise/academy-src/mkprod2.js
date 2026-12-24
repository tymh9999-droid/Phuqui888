const fs=require('fs'),[,,REV,V]=process.argv;
const T=fs.readFileSync('target.js','utf8').replace(/\n+$/,'').split('\n'),L=fs.readFileSync('live_now.js','utf8').split('\n');
const at=(p,n=1)=>{const r=T.map((l,i)=>l.startsWith(p)?i:-1).filter(i=>i>=0);if(r.length!==n)throw new Error(r.length+' '+p);return r[0]};
const set=(p,...v)=>{const i=at(p);T.splice(i,1,...v)};
const ed=(p,a,b)=>{const i=at(p);if(T[i].split(a).length!==2)throw new Error('edit '+p+' '+a.slice(0,40));T[i]=T[i].split(a).join(b)};
set('const REV=',`const REV="${REV}",V="${V}";`);
set("const SEO={",...L.slice(26,35));
set('const LOCAL=','const LOCAL={};');
set('    r=new Response(/javascript',L[50]);
set("  if(/^\\/(app|tradewise-app)",L[68]);set('    let r=await env.APP.fetch(',L[69]);
ed("    if(p==='/tradewise-app/'",'<script src="/assets/support.js?v=85" data-endpoint="/api/support" defer>','<script src="https://jointradewise.com/assets/support.js?v=85" data-endpoint="https://jointradewise.com/api/support" defer>');
set("  if(SEO[p]&&p!=='/'",...L.slice(77,80));set('  const fh=new Headers',L[80]);
set('export default{',L[96]);
// licence: ask /license (does not depend on the old course file in KV); no device id, so a buyer's phone + laptop are not counted twice with the app
const i=at("  if(!(env.DEMO_KEY");T[i]="  if(!(OKKEY.get(k)>Date.now())){let r;try{const f=await env.LIC.fetch(new Request('https://tradewise-license.educationtradewise.workers.dev/license',{method:'POST',headers:{'content-type':'application/json',origin:'https://jointradewise.com','cf-connecting-ip':request.headers.get('cf-connecting-ip')||''},body:JSON.stringify({key:k})}));r=await f.json()}catch(e){return no(503,'check_failed')}";
const j=at("    if(!r||!r.ok||!r.course)");T[j]="    if(!r||r.error==='rate_limited'||r.error==='server_error')return no(503,'check_failed');if(!r.ok||r.course!==true)return no(403,'bad_key');if(OKKEY.size>500)OKKEY.clear();OKKEY.set(k,Date.now()+6e5)}";
ed("  const k=(request.headers.get('x-tw-key')",",d=(request.headers.get('x-tw-dev')||'').slice(0,64)","");
// review fixes
ed("  if(p==='/tw/ev')","||!env.DB)return no;","||!env.DB||!(+request.headers.get('content-length')>0&&+request.headers.get('content-length')<=64))return no;");
{const i=at("  if((p==='/academy'");T.splice(i,1,"  if(p==='/academy'&&request.method==='GET'){const a=await raw('academy.html',ctx,TYPES.html,300);if(a.ok)return noidx(geo(a,request),prod)}")}
{const i=at("  if((p==='/course'");T.splice(i,1,"  if((p==='/course'||p==='/course/')&&(request.method==='GET'||request.method==='HEAD')){const a=await raw('course.html',ctx,TYPES.html,300);return a.ok?noidx(geo(request.method==='HEAD'?new Response(null,a):a,request),prod):new Response('Temporarily unavailable. Please try again in a minute.',{status:503,headers:{'cache-control':'no-store','retry-after':'60'}})}")}
{const i=at("  if((p==='/product'");T.splice(i,1,"  if((p==='/product'||p==='/product.html'||p==='/product/')&&request.method==='GET'){let a=await raw('shop.html',ctx,TYPES.html,300);if(!a.ok){const f=await fetch(OLD+'/tw-src/shop.txt');a=new Response(f.body,{status:f.status,headers:{'content-type':TYPES.html,'cache-control':'no-store'}})}return noidx(classic(a),prod)}")}
{const i=at("async function gs(");T[i]=T[i].replace("+q,{cf","+(/^\\?[\\w=&:;,.%+-]{1,300}$/.test(q)&&/\\/l\\/font$/.test(p)?q:''),{cf")}
// same claims everywhere, versioned homepage scripts, /course in the sitemap
{const i=at("    if(p==='/tradewise-app/'");T.splice(i,0,"    if((p==='/tradewise-app/'||p==='/tradewise-app/index.html')&&r.status===200&&request.method==='GET'){const h3=new Headers(r.headers);h3.delete('content-length');h3.delete('etag');r=new Response((await r.text()).replaceAll('works on every device you use','works on up to 3 devices').replaceAll('$58.96','$43.97').replaceAll('Full Context Bundle','Complete Edition').replace('Trading Toolkit with 8 calculators</li>','Trading Toolkit with 8 calculators</li><li>Interactive course: 25 modules</li>'),{status:200,headers:h3})}")}
ed("  if(p==='/'||p==='/index.html')","s?new Response(s,","s?new Response(s.replaceAll('v=4218d3c','v='+V),");
{const i=at("  if(SEOA[p]&&");T.splice(i,0,"  if(p==='/sitemap.xml'&&request.method==='GET'){const a=await seoAsset(p,ctx);if(a){const t=await a.text();return new Response(t.includes('/course<')?t:t.replace('</urlset>','<url><loc>https://jointradewise.com/course</loc></url>\\n</urlset>'),{headers:{'content-type':'application/xml; charset=utf-8','cache-control':'public, max-age=3600'}})}}")}
// course in 21 languages: ?l=<code> serves the translation of the same module, behind the same key check
ed("  if(request.method!=='GET'||!/^(0[2-9]","2[0-3])$/.test(n))return no(404,'not_found');","2[0-5])$/.test(n))return no(404,'not_found');const l=url.searchParams.get('l')||'';if(l&&!/^(es|zh-cn|zh-tw|pt|fr|de|ru|ja|ko|id|ms|tr|ar|tl|hi|th|lo|km|my)$/.test(l))return no(404,'not_found');");
ed("  try{const f=await gh(RAW+'course/'","RAW+'course/'+n+'.bin'","RAW+'course/'+(l?l+'/':'')+n+'.bin'");
ed("async function course(","course(n,request,env){","course(n,request,env){const url=new URL(request.url);");
// wording and calculator corrections from the source check (24 Dec 2026), applied to the pages as they are served
ed("export default{async fetch(q,e,c){","const r=await H.fetch(q,e,c);","let r=await H.fetch(q,e,c);const TP=TXT[new URL(q.url).pathname.replace(/\\/$/,'')];if(TP&&r.status===200&&q.method==='GET'&&(r.headers.get('content-type')||'').includes('text/html')){let t=await r.text();for(const [a,b] of TP)t=t.replaceAll(a,()=>b);const h=new Headers(r.headers);h.delete('content-length');h.delete('etag');r=new Response(t,{status:200,headers:h})}");
T.splice(T.findIndex(l=>l.startsWith('const H={async fetch')),0,'const TXT='+fs.readFileSync(__dirname+'/txtfix.json','utf8').trim()+';');
const S=T.join('\n');if(/unhost|DEMO/.test(S))throw new Error('demo leftovers');fs.writeFileSync('prod.js',S);
console.log('ok',S.length,require('crypto').createHash('sha256').update(S).digest('hex'));
