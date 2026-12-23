/* 3D scene behind the top of every page. The scene fits the page's subject; colours come from pro-site.css. */
(function(){'use strict';if(window.__pro)return;window.__pro=1;
var p=location.pathname.replace(/\.html$/,'').replace(/\/+$/,'')||'/',M={
'/tools':['risk','#ffb454'],'/markets':['candles','#b15cff'],'/blog':['zones','#ff6b9a'],'/glossary':['score','#c6ee4a'],'/calendar':['odds','#ff7d5c'],'/about':['tower','#b15cff'],'/contact':['plan','#16c784'],'/backtest':['candles','#16c784'],'/tradewise-app':['odds','#b15cff'],'/terms':['score','#b15cff'],'/privacy':['score','#16c784'],'/refund':['plan','#16c784'],'/risk-disclosure':['risk','#ff6b9a']};
var A=[['candles','#b15cff'],['zones','#c6ee4a'],['plan','#16c784'],['risk','#ffb454'],['odds','#ff6b9a']],k=M[p];
if(!k&&/^\/learn\//.test(p)){var h=0;for(var i=0;i<p.length;i++)h=(h*31+p.charCodeAt(i))>>>0;k=/risk|size|sizing|drawdown|streak/.test(p)?A[3]:/win-rate|expectancy|probab|long-to/.test(p)?A[4]:A[h%5]}
function run(){if(k&&!document.querySelector('.tw3h')){var d=document.createElement('div');d.className='tw3h';d.setAttribute('aria-hidden','true');d.style.setProperty('--c',k[1]);d.innerHTML='<canvas data-3d="'+k[0]+'" data-c="'+k[1]+'" data-t="4"></canvas>';document.body.insertBefore(d,document.body.firstChild);document.documentElement.classList.add('has3h');document.documentElement.style.setProperty('--pc',k[1])}if(window.TW3D)TW3D.scan()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();addEventListener('load',run)})();
