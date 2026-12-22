/* TradeWise Support chat widget v84 (dark mode follows the site's theme switch). One file, no libraries.
   Site: script tag src="/assets/support.js?v=83" with defer, before the closing body tag.
   App:  script tag src="support.js" with data-endpoint="https://jointradewise.com/api/support" and defer. */
(function(){
 if(window.__twsa)return;window.__twsa=1
 const me=document.currentScript||{dataset:{}}
 const EP=me.dataset.endpoint||'/api/support', PREVIEW=me.dataset.preview==='1'
 const MAIL='hello@jointradewise.com', KEY='twsa-chat', MAX=800
 const HOSTS=['jointradewise.com','www.jointradewise.com','app.jointradewise.com','payhip.com']
 const GREET='Hi! I\'m the TradeWise assistant. Ask me about plans, prices, Replay Lab, the app, your order or refunds.'
 const css=`.twsa-b{position:fixed;right:18px;bottom:18px;z-index:70;display:flex;align-items:center;gap:8px;padding:12px 16px;border:0;border-radius:999px;background:#0b0b0c;color:#fff;font:600 14px/1 Inter,system-ui,-apple-system,sans-serif;box-shadow:0 10px 30px -8px rgba(0,0,0,.45);cursor:pointer;transition:bottom .3s}
.twsa-b:focus-visible,.twsa-p button:focus-visible,.twsa-p textarea:focus-visible{outline:2px solid #089981;outline-offset:2px}
.twsa-b svg{width:18px;height:18px}
.twsa-p{position:fixed;right:18px;bottom:18px;z-index:10000;width:380px;max-width:calc(100vw - 24px);height:min(600px,calc(100vh - 36px));display:none;flex-direction:column;background:#fff;color:#0b0b0c;border:1px solid #e7e7e4;border-radius:16px;box-shadow:0 30px 80px -30px rgba(0,0,0,.45);font:14px/1.5 Inter,system-ui,-apple-system,sans-serif;overflow:hidden}
.twsa-p.open{display:flex}
.twsa-h{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#0b0b0c;color:#fff}
.twsa-h b{font-size:15px}.twsa-h small{display:block;color:#9b9b9b;font-size:12px}
.twsa-h button{margin-left:auto;background:none;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:4px 8px}
.twsa-dot{width:9px;height:9px;border-radius:50%;background:#089981;flex:none}
.twsa-m{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#fafaf8}
.twsa-q,.twsa-a{max-width:86%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}
.twsa-q{align-self:flex-end;background:#0b0b0c;color:#fff;border-bottom-right-radius:4px}
.twsa-a{align-self:flex-start;background:#fff;border:1px solid #e7e7e4;border-bottom-left-radius:4px}
.twsa-a a{color:#067a67;text-decoration:underline}
.twsa-a.wait{color:#6e6e73}.twsa-a.err{border-color:#f23645}
.twsa-s{display:flex;flex-wrap:wrap;gap:6px}
.twsa-s button{border:1px solid #d9d9d5;background:#fff;color:#0b0b0c;border-radius:999px;padding:6px 10px;font:13px Inter,system-ui,sans-serif;cursor:pointer}
.twsa-f{display:flex;gap:8px;padding:10px;border-top:1px solid #e7e7e4;background:#fff}
.twsa-f textarea{flex:1;resize:none;border:1px solid #d9d9d5;border-radius:10px;padding:9px 10px;font:14px/1.4 Inter,system-ui,sans-serif;max-height:110px;color:#0b0b0c;background:#fff}
.twsa-f button{border:0;border-radius:10px;background:#089981;color:#fff;font-weight:600;padding:0 14px;cursor:pointer}
.twsa-f button:disabled{opacity:.5;cursor:default}
.twsa-n{padding:6px 12px 10px;font-size:11.5px;color:#6e6e73;background:#fff;text-align:center}
.twsa-n a{color:inherit}
html[data-theme=dark] .twsa-p{background:#0e0e0e;color:#f4f4f4;border-color:#222}html[data-theme=dark] .twsa-m{background:#0a0a0a}html[data-theme=dark] .twsa-a{background:#121212;border-color:#222}html[data-theme=dark] .twsa-a a{color:#2bc4a8}html[data-theme=dark] .twsa-f,html[data-theme=dark] .twsa-n{background:#0e0e0e;border-color:#222}html[data-theme=dark] .twsa-f textarea{background:#121212;color:#f4f4f4;border-color:#333}html[data-theme=dark] .twsa-s button{background:#121212;color:#f4f4f4;border-color:#333}html[data-theme=dark] .twsa-b{background:#f4f4f4;color:#0b0b0c}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) .twsa-p{background:#0e0e0e;color:#f4f4f4;border-color:#222}html:not([data-theme=light]) .twsa-m{background:#0a0a0a}html:not([data-theme=light]) .twsa-a{background:#121212;border-color:#222}html:not([data-theme=light]) .twsa-a a{color:#2bc4a8}html:not([data-theme=light]) .twsa-f,html:not([data-theme=light]) .twsa-n{background:#0e0e0e;border-color:#222}html:not([data-theme=light]) .twsa-f textarea{background:#121212;color:#f4f4f4;border-color:#333}html:not([data-theme=light]) .twsa-s button{background:#121212;color:#f4f4f4;border-color:#333}html:not([data-theme=light]) .twsa-b{background:#f4f4f4;color:#0b0b0c}}
@media (max-width:520px){.twsa-p{right:0;bottom:0;width:100vw;max-width:100vw;height:100%;border-radius:0}.twsa-b{right:12px;padding:12px 14px}}`
 const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e}
 function rich(node,text){ // plain text + safe links only (allowed hosts, support email)
  const re=/(https:\/\/[^\s<>()"']+[^\s<>()"'.,;:!?])|([a-z0-9._-]+@[a-z0-9.-]+\.[a-z]{2,})/gi;let i=0,m
  while((m=re.exec(text))){
   node.append(text.slice(i,m.index));i=re.lastIndex
   let href=null
   if(m[1]){try{const u=new URL(m[1]);if(u.protocol==='https:'&&HOSTS.includes(u.hostname))href=u.href}catch{}}
   else if(m[2].toLowerCase()===MAIL)href='mailto:'+MAIL
   if(href){const a=el('a',null,m[0]);a.href=href;if(m[1]){a.target='_blank';a.rel='noopener noreferrer'}node.append(a)}else node.append(m[0])
  }
  node.append(text.slice(i))
 }
 let hist=[];try{hist=JSON.parse(sessionStorage.getItem(KEY)||'[]').filter(x=>x&&['user','assistant'].includes(x.role)&&typeof x.content==='string').slice(-12)}catch{}
 const save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(hist.slice(-12)))}catch{}}
 function build(){
  const st=el('style');st.textContent=css;document.head.append(st)
  const b=el('button','twsa-b');b.type='button';b.setAttribute('aria-label','Open TradeWise support chat');b.setAttribute('aria-expanded','false')
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
  b.append(el('span',null,'Ask TradeWise'))
  const p=el('div','twsa-p');p.setAttribute('role','dialog');p.setAttribute('aria-label','TradeWise support chat')
  const h=el('div','twsa-h');h.append(el('span','twsa-dot'));const t=el('div');t.append(el('b',null,'TradeWise Support'),el('small',null,'AI assistant · replies in seconds'));h.append(t)
  const x=el('button',null,'×');x.type='button';x.setAttribute('aria-label','Close chat');h.append(x)
  const m=el('div','twsa-m');m.setAttribute('aria-live','polite');m.classList.add('notranslate');m.setAttribute('translate','no')
  const f=el('form','twsa-f');const ta=el('textarea');ta.rows=1;ta.maxLength=MAX;ta.placeholder='Type your question…';ta.setAttribute('aria-label','Your question')
  const go=el('button',null,'Send');go.type='submit';f.append(ta,go)
  const n=el('div','twsa-n');n.append('AI answers can be wrong. Education only, not financial advice. Never share card details or passwords. Need a person? ');const ml=el('a',null,'Email us');ml.href='mailto:'+MAIL;n.append(ml)
  p.append(h,m,f,n);document.body.append(b,p)
  const add=(role,text,cls)=>{const d=el('div',role==='user'?'twsa-q':'twsa-a'+(cls?' '+cls:''));if(role==='user')d.textContent=text;else rich(d,text);m.append(d);m.scrollTop=m.scrollHeight;return d}
  const chips=()=>{const s=el('div','twsa-s');['What do I get for free?','Pro vs Complete Edition?','I didn\'t get my files','How do refunds work?'].forEach(q=>{const c=el('button',null,q);c.type='button';c.onclick=()=>{s.remove();ask(q)};s.append(c)});m.append(s)}
  add('assistant',GREET);hist.forEach(x=>add(x.role,x.content));if(!hist.length)chips()
  let busy=false
  async function ask(q){
   q=String(q).trim().slice(0,MAX);if(!q||busy)return
   busy=true;go.disabled=true;ta.value='';add('user',q);const w=add('assistant','Thinking…','wait')
   const msgs=hist.concat({role:'user',content:q})
   try{
    let data
    if(PREVIEW&&window.twFaq){await new Promise(r=>setTimeout(r,500));data={answer:window.twFaq(q),mode:'faq'}}
    else{
     const r=await fetch(EP,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:msgs}),credentials:'omit'})
     data=await r.json().catch(()=>({}))
     if(!r.ok||!data.answer)throw new Error(data.error||'busy')
    }
    w.remove();add('assistant',data.answer);if(data.credit==='llama'&&!n.querySelector('.twsa-c')){const c=el('a','twsa-c','Built with Llama');c.href='https://developer.meta.com/ai/llama3_3/license/';c.target='_blank';c.rel='noopener noreferrer';n.append(' · ',c)};hist=msgs.concat({role:'assistant',content:data.answer}).slice(-12)
    while(hist.length&&hist[0].role!=='user')hist.shift()
    save()
   }catch(e){w.remove();const em=e&&e.message&&e.message!=='busy'&&!/fetch|network|load/i.test(e.message)?e.message:'Sorry, I can\'t answer right now.';add('assistant',em.includes(MAIL)?em:em+' You can also email '+MAIL+'.','err')}
   busy=false;go.disabled=false;ta.focus()
  }
  const open=v=>{p.classList.toggle('open',v);b.style.display=v?'none':'';b.setAttribute('aria-expanded',String(v));if(v){ta.focus();m.scrollTop=m.scrollHeight}else b.focus()}
  b.onclick=()=>open(true);x.onclick=()=>open(false)
  p.addEventListener('keydown',e=>{if(e.key==='Escape')open(false)})
  f.onsubmit=e=>{e.preventDefault();ask(ta.value)}
  ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();ask(ta.value)}})
  const lift=()=>{const s=document.querySelector('.scta.show'),u=document.querySelector('.sub:not(.gone)');let h=0;if(s&&innerWidth<1100)h=s.offsetHeight+30;if(u)h=Math.max(h,u.offsetHeight+12);if(h)b.style.setProperty('bottom',h+'px','important');else b.style.removeProperty('bottom')}
  const sc=document.querySelector('.scta'),sb=document.querySelector('.sub');[sc,sb].forEach(e=>{if(e)new MutationObserver(lift).observe(e,{attributes:true,attributeFilter:['class']})});if(sc||sb){addEventListener('resize',lift);lift()}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build()
})();
