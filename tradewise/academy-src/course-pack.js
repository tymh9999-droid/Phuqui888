// Paid modules leave this folder only as AES-GCM ciphertext. Key: pro/secret.json (never in git).
// en+vi: course/NN.bin · other languages: course/<code>/NN.bin (array of translations in reading order) · public: module 01, titles and interface.
const fs=require('fs'),c=require('crypto'),O=__dirname+'/out/',R='/home/user/Phuqui888/tradewise/',TR=__dirname+'/tr/';
const k=Buffer.from(JSON.parse(fs.readFileSync(__dirname+'/secret.json')).CKEY,'base64');fs.mkdirSync(R+'course',{recursive:true});
const seal=b=>{const iv=c.randomBytes(12),x=c.createCipheriv('aes-256-gcm',k,iv);return Buffer.concat([iv,x.update(b),x.final(),x.getAuthTag()])};
const walk=(o,f)=>{if(Array.isArray(o)){if(o.length===2&&typeof o[0]==='string'&&typeof o[1]==='string')f(o);else o.forEach(i=>walk(i,f))}else if(o&&typeof o==='object')for(const k in o)walk(o[k],f)};
const N=fs.readdirSync(O).filter(f=>/^m\d\d\.json$/.test(f)).length,M=[],toc=[];
for(let i=1;i<=N;i++){const n=String(i).padStart(2,'0'),d=JSON.parse(fs.readFileSync(O+`m${n}.json`));M.push(d);toc.push({t:d.t,s:d.sum,l:d.lessons.map(l=>l.t),q:d.lessons.reduce((a,l)=>a+l.q.length,0),c:d.lessons.filter(l=>l.fig.k==='c').length});
 const b=Buffer.from(JSON.stringify(d));i===1?fs.writeFileSync(R+'tw/course-01.json',b):fs.writeFileSync(R+`course/${n}.bin`,seal(b))}
fs.writeFileSync(R+'tw/course-toc.json',JSON.stringify(toc));
const js=fs.readFileSync(R+'tw/course.js','utf8'),UI=new Function(js.slice(js.indexOf('var PART='),js.indexOf('/* 21 languages'))+';return[PART,U]')(),ids=JSON.parse(fs.readFileSync(TR+'ids.json'));
const langs=process.argv.slice(2);for(const g of langs){const lc=g.toLowerCase(),D={};for(const f of fs.readdirSync(TR+'out/'+g))if(/^\d\d\.txt$/.test(f))for(const l of fs.readFileSync(TR+`out/${g}/${f}`,'utf8').split('\n')){const i=l.indexOf('\t');if(i>0)D[l.slice(0,i)]=l.slice(i+1).trim()}
 const t=s=>D[ids[s]]||'';let gap=0;const ui={};walk([UI,toc],p=>{if(/[A-Za-z]/.test(p[0])){ui[p[0]]=t(p[0]);if(!ui[p[0]])gap++}});fs.writeFileSync(R+`tw/cl-${lc}.json`,JSON.stringify(ui));fs.mkdirSync(R+'course/'+lc,{recursive:true});
 M.forEach((d,i)=>{const a=[];walk(d,p=>{const v=/[A-Za-z]/.test(p[0])?t(p[0]):p[0];if(!v)gap++;a.push(v)});const b=Buffer.from(JSON.stringify(a));i?fs.writeFileSync(R+`course/${lc}/${String(i+1).padStart(2,'0')}.bin`,seal(b)):fs.writeFileSync(R+`tw/c01-${lc}.json`,b)});console.log(g,'missing',gap)}
const s=f=>toc.reduce((a,t)=>a+f(t),0);console.log(N,'modules',s(t=>t.l.length),'lessons',s(t=>t.q),'questions',s(t=>t.c),'charts',langs.length,'languages');
