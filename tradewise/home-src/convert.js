// Convert TradeWise homepage: English static base, VI via translation; split scripts out.
const fs = require('fs');
const parse5 = require('parse5');
const [, , SRCF, OUTDIR] = process.argv;
const src = fs.readFileSync(SRCF, 'utf8');

/* ---- locate the big inline script ---- */
const mainRe = /<script>\n\(\(\)=>\{[\s\S]*?<\/script>/;
const mm = src.match(mainRe);
if (!mm) throw new Error('main script not found');
const mainTag = mm[0];
const mainJs = mainTag.slice('<script>'.length, -'</script>'.length);
const cut = mainJs.indexOf('/* ===== i18n');
const partA = mainJs.slice(0, cut);
const partB = mainJs.slice(cut);

/* ---- build tr() exactly as the page does ---- */
const dEnd = partB.indexOf('\n};') + 3;
const dStart = partB.indexOf('const D={');
const rxStart = partB.indexOf('const MK=');
const rxEnd = partB.indexOf("const C={");
const trSrc = partB.slice(dStart, dEnd) + '\n' + partB.slice(rxStart, rxEnd) +
  "\nconst tr=t=>{const m=t.match(/^(\\s*)([\\s\\S]*?)(\\s*)$/),k=m[2];if(!k)return t;let v=D[k];if(v===undefined)for(const [r,f] of RX){if(r.test(k)){v=k.replace(r,f);break}}return v===undefined?t:m[1]+v+m[3]};\nreturn {D,tr};";
if (!partB.includes("const tr=t=>{const m=t.match(/^(\\s*)([\\s\\S]*?)(\\s*)$/),k=m[2];if(!k)return t;let v=D[k];")) throw new Error('tr changed');
const { tr } = new Function(trSrc)();

/* ---- walk the static HTML with source offsets ---- */
const doc = parse5.parse(src, { sourceCodeLocationInfo: true });
const AT = ['placeholder', 'aria-label', 'title', 'alt', 'content'];
const edits = []; // [start,end,newText]
const pairs = new Map(); // en -> Set(vi)
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escA = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (n, k) => (n.attrs || []).find(a => a.name === k);
const hasCls = (n, re) => { const c = attr(n, 'class'); return c && re.test(' ' + c.value + ' '); };
function note(vi, en) {
  const k = en.trim(), v = vi.trim();
  if (!pairs.has(k)) pairs.set(k, new Set());
  pairs.get(k).add(v);
}
function visit(n, inBody, blocked) {
  if (n.nodeName === 'script' || n.nodeName === 'style' || n.nodeName === 'template') return;
  if (n.attrs && attr(n, 'data-notr')) blocked = true;
  if (n.attrs && hasCls(n, / (twsa-p|twsa-b) /)) blocked = true;
  if (n.nodeName === 'body') inBody = true;
  const loc = n.sourceCodeLocation;
  // title + meta description in head
  if (n.nodeName === 'title' && n.childNodes[0]) {
    const t = n.childNodes[0], v = t.value, o = tr(v);
    if (o !== v) { edits.push([t.sourceCodeLocation.startOffset, t.sourceCodeLocation.endOffset, esc(o)]); note(v, o); }
  }
  if (n.nodeName === 'meta' && attr(n, 'name') && attr(n, 'name').value === 'description') {
    const a = attr(n, 'content'), v = a.value, o = tr(v);
    if (o !== v) { const L = loc.attrs.content; edits.push([L.startOffset, L.endOffset, 'content="' + escA(o) + '"']); note(v, o); }
  }
  if (inBody && !blocked) {
    if (n.nodeName === '#text') {
      const v = n.value, o = tr(v);
      if (o !== v) { edits.push([loc.startOffset, loc.endOffset, esc(o)]); note(v, o); }
    } else if (n.attrs) {
      for (const k of AT) {
        const a = attr(n, k); if (!a) continue;
        if (k === 'content' && !(attr(n, 'name') && attr(n, 'name').value === 'description')) continue;
        const v = a.value, o = tr(v);
        if (o !== v) { const L = loc.attrs[k]; edits.push([L.startOffset, L.endOffset, k + '="' + escA(o) + '"']); note(v, o); }
      }
    }
  }
  for (const c of n.childNodes || []) visit(c, inBody, blocked);
  if (n.content) for (const c of n.content.childNodes || []) visit(c, inBody, blocked);
}
visit(doc, false, false);

/* ---- inverse map en -> vi ---- */
const INV = {}; const amb = [];
for (const [en, vis] of pairs) { if (vis.size > 1) amb.push([en, [...vis]]); INV[en] = [...vis][0]; }

/* ---- apply edits (back to front) ---- */
edits.sort((a, b) => b[0] - a[0]);
let out = src;
for (const [s, e, t] of edits) out = out.slice(0, s) + t + out.slice(e);

/* ---- new i18n: English static source, VI via INV, JS-made VI strings via D/RX ---- */
let nb = partB;
const rep = (a, b) => { if (nb.split(a).length !== 2) throw new Error('i18n pattern: ' + a.slice(0, 60)); nb = nb.replace(a, b); };
rep("/* ===== i18n: VI (source) <-> EN ===== */", "/* ===== i18n: EN (static source) <-> VI. Static English text uses VI map V; Vietnamese text made by scripts uses D/RX for English ===== */");
rep("const SRC='vi',KEY='tw-lang';", "const KEY='tw-lang';\nconst V=" + JSON.stringify(INV) + ";");
rep("const tr=t=>{", "const trV=t=>{const m=t.match(/^(\\s*)([\\s\\S]*?)(\\s*)$/),k=m[2];if(!k)return t;const v=V[k];return v===undefined?t:m[1]+v+m[3]};\nconst pick=ch=>ch?(lang==='en'?null:trC):(lang==='en'?tr:trV);\nconst tr=t=>{");
rep("function doText(n){if(skip(n))return;const ch=isChat(n),S=ch?'en':SRC,T=ch?trC:tr;const cur=n.nodeValue,known=orig.has(n)&&last.get(n)===cur,src=known?orig.get(n):cur;\n  if(lang===S){orig.delete(n);if(known&&cur!==src)n.nodeValue=src;return}\n  const out=T(src);if(out===src){orig.delete(n);return}orig.set(n,src);last.set(n,out);if(cur!==out)n.nodeValue=out}",
  "function doText(n){if(skip(n))return;const T=pick(isChat(n));const cur=n.nodeValue,known=orig.has(n)&&last.get(n)===cur,src=known?orig.get(n):cur;\n  const out=T?T(src):src;if(out===src){orig.delete(n);if(known&&cur!==src)n.nodeValue=src;return}orig.set(n,src);last.set(n,out);if(cur!==out)n.nodeValue=out}");
rep("out=lang===(ch?'en':SRC)?src:(ch?trC:tr)(src);", "T=pick(ch),out=T?T(src):src;");
rep("document.title=lang===SRC?titleSrc:tr(titleSrc);", "document.title=lang==='en'?tr(titleSrc):trV(titleSrc);document.documentElement.classList.remove('tw-vi-wait');");

/* ---- assemble ---- */
fs.mkdirSync(OUTDIR, { recursive: true });
fs.writeFileSync(OUTDIR + '/home.js', partA);
fs.writeFileSync(OUTDIR + '/home-i18n.js', nb);
out = out.replace(mainTag, '<script src="/tw/home.js?v=__V__" defer></script><script src="/tw/home-i18n.js?v=__V__" defer></script>');
out = out.replace('<html lang="vi"', '<html lang="en"');
fs.writeFileSync(OUTDIR + '/home-base.html', out);
fs.writeFileSync(OUTDIR + '/report.json', JSON.stringify({ edits: edits.length, pairs: pairs.size, ambiguous: amb }, null, 1));
console.log('edits', edits.length, 'pairs', pairs.size, 'ambiguous', amb.length, 'sizes', out.length, partA.length, nb.length);
