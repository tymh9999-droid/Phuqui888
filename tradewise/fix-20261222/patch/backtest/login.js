(()=>{
const $=id=>document.getElementById(id),form=document.querySelector('form')
/* Anonymous funnel counts (no email, no cookies) */
const ev=e=>{try{navigator.sendBeacon('/backtest/ev',new Blob([JSON.stringify({e})],{type:'application/json'}))}catch{}try{window.zaraz&&zaraz.track(e)}catch{}}
/* Opt-in only when the box is ticked: same MailerLite form as the site's free-preview signup */
async function optin(email){
 try{const b=new URLSearchParams();b.append('fields[email]',email.trim());b.append('ml-submit','1');b.append('anticsrf','true');b.append('fields[signup_source]','replay-lab')
 await fetch('https://assets.mailerlite.com/jsonp/2749047/forms/205437594098468149/subscribe',{method:'POST',mode:'no-cors',body:b});ev('optin_replay');try{localStorage.setItem('tw_cap_v1_done','1')}catch{}}catch{}
}
let pro
function select(p){
 pro=p;$('paid').hidden=!p;$('license').required=p
 $('free').setAttribute('aria-pressed',!p);$('pro').setAttribute('aria-pressed',p)
 $('explain').textContent=p?'Use your App Pro or lifetime bundle key. No replay time limit. Sign in again after 24 hours.':'45 minutes of active replay every 24 hours. The timer pauses when you close or leave this tab. 32 simulated practice markets: forex, gold, NQ, ES, oil, crypto and stocks, 15m and 1h charts, basic drawings and order practice.'
 $('privacy').textContent=p?'App key checked by TradeWise. Activation can count as a separate device. Your key is not stored here. We only add your email to our list if you tick the box above.':'We use your email to track your free minutes. We only add it to our email list if you tick the box above. Access records are deleted after 90 days of inactivity.'
 $('go').textContent=p?'Unlock Pro →':'Start free replay →'
 $('msg').textContent=''
}
$('free').onclick=()=>select(false);$('pro').onclick=()=>select(true);select(new URLSearchParams(location.search).has('pro'))
form.onsubmit=async e=>{
 e.preventDefault();$('go').disabled=true;$('msg').className='busy';$('msg').textContent='Checking access…'
 try{
 const data={email:form.querySelector('input').value,tier:pro?'pro':'free'}
 if(pro){data.key=$('license').value;data.dev=localStorage.getItem('tw_dev')||crypto.randomUUID();localStorage.setItem('tw_dev',data.dev)}
 const r=await fetch('/backtest/access',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const j=await r.json()
 if(!r.ok||!j.ok){$('msg').className='';$('msg').textContent=(j.error||'Please try again.')+(j.retry?' '+new Date(j.retry).toLocaleString():'');return}
 if($('optin').checked)await optin(data.email)
 ev(pro?'bt_login_pro':'bt_login_free')
 const check=await fetch('/backtest/status',{cache:'no-store'})
 if(!check.ok){$('msg').className='';$('msg').textContent='Please enable site cookies and sign in again.';return}
 $('license').value=''
 location.replace('/backtest/'+(pro?'?continue=1':''))
 }catch{$('msg').className='';$('msg').textContent='Could not connect. Check your connection and try again.'}
 finally{$('go').disabled=false}
}
const c=document.querySelector('canvas'),g=c.getContext('2d')
function draw(){c.width=c.clientWidth*2;c.height=c.clientHeight*2;let y=.73;for(let i=0;i<76;i++){const x=(i+1)*c.width/83,h=c.height,n=.73-i*.005+Math.sin(i*.24)*.106+Math.sin(i*1.83)*.044;g.fillStyle=n<y?'#18ad9b':'#e45362';g.fillRect(x,(Math.min(y,n)-.028)*h,2,(Math.abs(y-n)+.056)*h);g.fillRect(x-c.width/270,Math.min(y,n)*h,c.width/135,Math.max(2,Math.abs(n-y)*h));y=n}}
draw();window.addEventListener('resize',draw)
})()
