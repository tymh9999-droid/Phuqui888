const fs = require('fs');
const esbuild = require('esbuild');
const [, , DIR, VER] = process.argv;
let h = fs.readFileSync(DIR + '/home-base.html', 'utf8');
const one = (a, b) => { if (h.split(a).length !== 2) throw new Error('not unique: ' + a.slice(0, 80)); h = h.replace(a, b); };

/* fonts: drop Google Fonts, inline local @font-face */
const gl = h.match(/<link href="https:\/\/fonts\.googleapis\.com\/css2[^>]*>/)[0];
one('<link rel="preconnect" href="https://fonts.googleapis.com" />', '');
one('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />', '');
const fcss = fs.readFileSync(DIR + '/fonts.css', 'utf8');
const interLatin = fs.readdirSync(DIR + '/fonts').find(f => /^inter-normal-latin-[a-f0-9]+\.woff2$/.test(f));
one(gl, '<link rel="preload" href="/tw/fonts/' + interLatin + '" as="font" type="font/woff2" crossorigin><style>' + fcss + '</style>');

/* no-flash for Vietnamese readers: hide body until the VI translation is applied */
const theme = '<script>try{var t=localStorage.getItem("tw-theme");if(t)document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>';
one(theme, theme + '<script>try{var l=localStorage.getItem("tw-lang");if(l!=="vi"&&l!=="en")l=(navigator.language||"").toLowerCase().indexOf("vi")===0?"vi":"en";if(l==="vi"){document.documentElement.lang="vi";document.documentElement.classList.add("tw-vi-wait");setTimeout(function(){document.documentElement.classList.remove("tw-vi-wait")},2500)}}catch(e){}</script><style>html.tw-vi-wait body{visibility:hidden}</style>');

/* minify the big inline stylesheet */
const sm = h.match(/<style>([^<]{20000,})<\/style>/);
const css = esbuild.transformSync(sm[1], { loader: 'css', minify: true }).code.trim();
one(sm[0], '<style>' + css + '</style>');

/* version + minified scripts */
h = h.split('__V__').join(VER);
fs.mkdirSync(DIR + '/out/tw/fonts', { recursive: true });
for (const f of ['home.js', 'home-i18n.js']) {
  const code = esbuild.transformSync(fs.readFileSync(DIR + '/' + f, 'utf8'), { loader: 'js', minify: true, target: 'es2019', charset: 'utf8' }).code;
  fs.writeFileSync(DIR + '/out/tw/' + f, code);
}
for (const f of fs.readdirSync(DIR + '/fonts')) fs.copyFileSync(DIR + '/fonts/' + f, DIR + '/out/tw/fonts/' + f);
fs.writeFileSync(DIR + '/out/home.html', h);
console.log('home', h.length, 'css', sm[1].length, '->', css.length, 'js', fs.statSync(DIR + '/out/tw/home.js').size, fs.statSync(DIR + '/out/tw/home-i18n.js').size);
