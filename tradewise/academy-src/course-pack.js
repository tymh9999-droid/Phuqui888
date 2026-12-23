// Paid modules leave this folder only as AES-GCM ciphertext. Key: pro/secret.json (never in git).
const fs=require('fs'),c=require('crypto'),O=__dirname+'/out/',R='/home/user/Phuqui888/tradewise/',S=__dirname+'/secret.json';
if(!fs.existsSync(S))fs.writeFileSync(S,JSON.stringify({CKEY:c.randomBytes(32).toString('base64'),DEMO:'DEMO-'+c.randomBytes(9).toString('hex').toUpperCase()}),{mode:0o600});
const k=Buffer.from(JSON.parse(fs.readFileSync(S)).CKEY,'base64');fs.mkdirSync(R+'course',{recursive:true});const toc=[];
for(let i=1;i<=23;i++){const n=String(i).padStart(2,'0'),d=JSON.parse(fs.readFileSync(O+`m${n}.json`));toc.push({t:d.t,s:d.sum,l:d.lessons.map(l=>l.t),q:d.lessons.reduce((a,l)=>a+l.q.length,0),c:d.lessons.filter(l=>l.fig.k==='c').length});
 const b=Buffer.from(JSON.stringify(d));if(i===1)fs.writeFileSync(R+'tw/course-01.json',b);else{const iv=c.randomBytes(12),x=c.createCipheriv('aes-256-gcm',k,iv),e=Buffer.concat([iv,x.update(b),x.final(),x.getAuthTag()]);fs.writeFileSync(R+`course/${n}.bin`,e)}}
fs.writeFileSync(R+'tw/course-toc.json',JSON.stringify(toc));console.log(toc.length,toc.reduce((a,t)=>a+t.l.length,0),'lessons',toc.reduce((a,t)=>a+t.q,0),'questions',toc.reduce((a,t)=>a+t.c,0),'charts');
