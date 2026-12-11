// Copies the web app from ../app into www/ for the native builds.
// Native builds use the system font (SF Pro / Roboto) and skip web-only files.
import {cpSync,mkdirSync,rmSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
const src=new URL('../../app/',import.meta.url),out=new URL('../www/',import.meta.url);
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
const files=['index.html','i18n.js','i18n2.js','assets.js','lessons.js','native.js','privacy.html','terms.html','manifest.webmanifest','icon-32.png','icon-180.png','icon-192.png','icon-512.png'];
for(const f of files){if(!existsSync(new URL(f,src)))throw new Error('missing '+f);cpSync(new URL(f,src),new URL(f,out))}
let h=readFileSync(new URL('index.html',out),'utf8');
h=h.replace(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*/,'').replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>\s*/,'');
if(/fonts\.googleapis/.test(h))throw new Error('Google Fonts link still present');
writeFileSync(new URL('index.html',out),h);
console.log('www/ ready:',files.length,'files');
