/* TradeWise 3D: one WebGL renderer shared by every scene on the page. Scenes change over time and with the pointer.
   <canvas data-3d="candles" data-c="#b15cff"></canvas> then TW3D.scan(root). Falls back to nothing (the page's own background) without WebGL2. */
(function(){'use strict';
if(window.TW3D)return;
var W=window,D=document,calm=matchMedia('(prefers-reduced-motion:reduce)'),gl,cv,prog,U={},buf,list=[],raf=0,MAX=1400,data=new Float32Array(MAX*11);
var UP=[.09,.78,.52],DN=[.93,.24,.3],INK=[.93,.93,.97];
function hex(h){var n=parseInt(h.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]}
function init(){
  cv=D.createElement('canvas');gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});if(!gl)return false;
  var sh=function(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
  prog=gl.createProgram();
  gl.attachShader(prog,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec3 p;in vec3 n;in vec3 o;in vec3 s;in vec4 c;in float g;uniform mat4 m;uniform vec3 e;uniform float fl;out vec3 N;out vec4 C;out float G;out vec3 V;out vec3 L;void main(){vec3 w=p*s+o;w.y*=fl;N=n*vec3(1.,fl,1.);C=c;G=g;V=e-w;L=p;gl_Position=m*vec4(w,1.);}'));
  gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;in vec3 N;in vec4 C;in float G;in vec3 V;in vec3 L;uniform vec2 fog;uniform float dim;out vec4 F;void main(){vec3 n=normalize(N),v=normalize(V);float d=max(dot(n,normalize(vec3(.45,.8,.55))),0.),r=pow(1.-max(dot(n,v),0.),3.),h=pow(max(dot(reflect(-normalize(vec3(.45,.8,.55)),n),v),0.),24.);vec3 a=abs(L)*2.;float k=smoothstep(.9,1.,max(min(a.x,a.y),max(min(a.y,a.z),min(a.x,a.z))));vec3 q=C.rgb*(.16+.62*d+G*.7)+C.rgb*r*.7+vec3(1.)*h*.16+C.rgb*k*.16;float f=1.-smoothstep(fog.x,fog.y,length(V));float A=C.a*f*dim;F=vec4(q*A,A);}'));
  gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
  ['m','e','fl','fog','dim'].forEach(function(k){U[k]=gl.getUniformLocation(prog,k)});
  var v=[],F=[[0,1,2],[1,2,0],[2,0,1]];F.forEach(function(ax){[-1,1].forEach(function(sg){var q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];if(sg<0)q.reverse();q.forEach(function(u){var p=[0,0,0],n=[0,0,0];p[ax[0]]=sg*.5;p[ax[1]]=u[0]*.5;p[ax[2]]=u[1]*.5;n[ax[0]]=sg;v.push.apply(v,p.concat(n))})})});
  var vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
  var at=function(k,n,st,of,dv){var l=gl.getAttribLocation(prog,k);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,st,of);gl.vertexAttribDivisor(l,dv)};
  at('p',3,24,0,0);at('n',3,24,12,0);
  buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
  at('o',3,44,0,1);at('s',3,44,12,1);at('c',4,44,24,1);at('g',1,44,40,1);
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);return true}
function mat(eye,at,fov,asp){var z=nz(sub(eye,at)),x=nz(cr([0,1,0],z)),y=cr(z,x),f=1/Math.tan(fov/2),a=f/asp,nr=.1,fr=200,q=(fr+nr)/(nr-fr),w=2*fr*nr/(nr-fr);
  var tx=-dot(x,eye),ty=-dot(y,eye),tz=-dot(z,eye);
  return[a*x[0],f*y[0],q*z[0],-z[0],a*x[1],f*y[1],q*z[1],-z[1],a*x[2],f*y[2],q*z[2],-z[2],a*tx,f*ty,q*tz+w,-tz]}
function sub(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]]}function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}function cr(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}function nz(a){var l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}
var cl=function(v,a,b){return Math.min(b==null?1:b,Math.max(a||0,v))},ea=function(v){v=cl(v);return v*v*(3-2*v)};
/* deterministic wave used when a scene is given no prices */
function wave(n,seed){var o=[],v=0,r=seed||7;for(var i=0;i<n;i++){r=(r*16807)%2147483647;v+=((r/2147483647)-.47)*1.1+Math.sin(i/6+seed)*.18;o.push(v)}var lo=Math.min.apply(0,o),hi=Math.max.apply(0,o);return o.map(function(x){return(x-lo)/(hi-lo)*3.4+.5})}
function candles(B,p,from,to,z,w,al,sc){for(var i=Math.max(1,from);i<to;i++){var a=p[i-1],c=p[i],t=c>=a?UP:DN,x=(i-p.length/2)*w,h=Math.max(.06,Math.abs(c-a)),g=cl(to-i);
  B(x,(a+c)/2*sc,z,w*.62,h*g*sc,w*.62,t,al,.12);B(x,(a+c)/2*sc,z,w*.09,(h+.42)*g*sc,w*.09,t,al,.3)}}
var SC={
 /* a market being built candle by candle, with rows of history behind it */
 candles:function(B,t,c,s){var n=34,p=s.p||(s.p=[wave(n,11),wave(n,29),wave(n,53),wave(n,71)]),k=(t*4.2)%(n+16);for(var r=3;r>0;r--)candles(B,p[r],0,n,-r*1.7,.36,.3-.06*r,.9);candles(B,p[0],0,Math.min(n,k+6),0,.36,1,1);
  var i=Math.min(n-1,Math.floor(k+5)),x=(i-n/2)*.36;B(x,p[0][i],0,.12,.12,.12,INK,1,1);B(0,p[0][i],0,13,.012,.012,c,.75,1);floor(B,c)},
 /* price reacting between a floor and a ceiling */
 zones:function(B,t,c,s){var n=40,p=s.p||(s.p=Array.from({length:n},function(_,i){return 2.2+1.45*Math.sin(i*.52)+.18*Math.sin(i*2.3)})),k=(t*5)%(n+18);candles(B,p,0,Math.min(n,k+8),0,.31,1,1);
  var hit=0,i=Math.min(n-1,Math.floor(k+7)),lo=p[i]<1.15,hi=p[i]>3.3;floor(B,c);B(0,.72,0,13,.5,1.8,c,lo?.32:.14,lo?.9:.25);B(0,3.72,0,13,.5,2.1,INK,hi?.32:.12,hi?.7:.1)},
 /* same money at risk: the wider the stop, the smaller the size */
 risk:function(B,t,c){var q=.5-.5*Math.cos(t*.7),stop=.9+2.5*q,size=3.4/stop,i,j,k,n=Math.round(size*7);floor(B,c);
  B(-2.7,stop/2,0,1.3,stop,1.3,DN,.85,.12);B(-2.7,stop+.05,0,1.7,.05,1.7,INK,.6,.1);
  for(i=0,k=0;k<n;k++){B(1.2+(k%3)*.78,.32+Math.floor(k/9)*.7,-.8+(Math.floor(k/3)%3)*.78,.62,.6,.62,c,1,.2+.12*Math.sin(t*2+k))}
  B(0,-.02,0,8,.04,3.4,c,.25,.3)},
 /* entry, stop and target decided before price moves */
 plan:function(B,t,c,s){var n=30,p=s.p||(s.p=Array.from({length:n},function(_,i){return i<11?1.9+.5*Math.sin(i*.9):1.9+(i-10)*.115+.28*Math.sin(i*1.1)})),k=(t*4)%(n+16);candles(B,p,0,Math.min(n,k+6),0,.38,1,1);
  var e=1.9,o=cl((k-5)/3);floor(B,c);B(1.9,e+1.15*o,0,7.6,2.3*o+.01,1.5,UP,.2,.3);B(1.9,e-.55*o,0,7.6,1.1*o+.01,1.5,DN,.22,.3);B(0,e,.8,12,.03,.03,INK,1,1);B(0,e,0,12,.02,1.6,INK,.18,.4);B(1.9,e+2.3*o,0,7.6,.04,1.6,UP,.75,.3);B(1.9,e-1.1*o,0,7.6,.04,1.6,DN,.75,.3)},
 /* outcomes of many trades piling up into a distribution */
 odds:function(B,t,c){var q=(.25+.75*ea(((t*.2)%1.6))),N=17,R=9,i,j;floor(B,c);for(j=0;j<R;j++)for(i=0;i<N;i++){var sd=1.2+j*.36,x=(i-N/2+.5),m=.25*j,h=Math.exp(-Math.pow((x-m)/sd,2)/2)*4.4/Math.sqrt(sd)*q*(.9+.1*Math.sin(t*1.6+i+j))+.04,l=x<0?DN:c;B(x*.62,h/2,(j-R/2)*.62,.5,h,.5,l,1,.08+h*.05)}},
 /* the whole course as a turning tower of module tiles */
 tower:function(B,t,c,s){var P=['#b15cff','#ff6b9a','#ffb454','#16c784','#d6fe51','#8f7bff','#f5f5f5'].map(hex),n=23,i;floor(B,c);for(i=0;i<n;i++){var a=i*.62+t*.35,y=.3+i*.2,r=2.1+.25*Math.sin(t+i*.5),k=P[Math.floor(i/3.4)%P.length],u=cl((t*7-i)*.6);B(Math.cos(a)*r,y,Math.sin(a)*r,1.05*u,.13,1.05*u,k,1,.22)}
  for(i=0;i<14;i++){var q=wave.t||(wave.t=wave(14,5)),h=q[i]*.8,z=i%3?UP:DN;B((i-7)*.13,1.1+h*.75,0,.09,.5+.2*Math.sin(t*2+i),.09,z,1,.5)}},
 /* a gym rack: decision, stop, size, target as four rising columns */
 /* a lesson's own chart: data-fig = {p closes, w wicks, Z zones, L lines, M marks} with labels already in the reader's language */
 fig:function(B,t,c,s){var f=s.f||(s.f=JSON.parse(s.el.dataset.fig)),p=f.p,n=p.length,q=s.q;
  if(!q){var v=p.slice();(f.Z||[]).forEach(function(z){v.push(z[0],z[1])});(f.L||[]).forEach(function(z){v.push(z[0])});p.forEach(function(x,i){var w=(f.w||{})[i]||[.3,.3],a=i?p[i-1]:p[0]-.6;v.push(Math.min(a,x)-w[0],Math.max(a,x)+w[1])});var lo=Math.min.apply(0,v),hi=Math.max.apply(0,v);q=s.q={lo:lo,k:4.1/(hi-lo)}}
  if(s.t0==null)s.t0=t;var Y=function(v){return(v-q.lo)*q.k+.35},W=8.6/n,X=function(i){return(i-(n-1)/2)*W},T=calm.matches?99:(t-s.t0)%16,K=T*n/3.2,C={up:UP,dn:DN,vi:hex('#b15cff'),am:hex('#ffb454'),ink:INK};s.lab=[];
  for(var i=0;i<n&&i<K;i++){var a=i?p[i-1]:p[0]-.6,x=p[i],g=ea(K-i),w=(f.w||{})[i]||[.3,.3],k=x>=a?UP:DN,m=(f.M||[]).some(function(r){return r[0]===i}),h=Math.max(.05,Math.abs(x-a)*q.k),l=Y(Math.min(a,x)-w[0]),u=Y(Math.max(a,x)+w[1]);
   B(X(i),(Y(a)+Y(x))/2,0,W*.6,h*g,W*.6,k,1,m?.3+.2*Math.sin(t*4):.08);B(X(i),(l+u)/2,0,W*.09,(u-l)*g,W*.09,k,1,.3)}
  var o=calm.matches?1:ea((T-2.6)/1.2);floor(B,c);
  (f.Z||[]).forEach(function(z){var b=Y(z[0]),d=Y(z[1]);B(0,(b+d)/2,0,9*o+.01,d-b,1.5,C[z[3]],.2,.35);if(o>.5)s.lab.push([-4.4,d,.75,z[2],C[z[3]],'left',-6])});
  (f.L||[]).forEach(function(z){B(0,Y(z[0]),0,9*o+.01,.045,.045,C[z[2]],1,.8);if(o>.5)s.lab.push([4.4,Y(z[0]),0,z[1],C[z[2]],'right',-7])});
  (f.M||[]).forEach(function(z){var i=z[0],w=(f.w||{})[i]||[.3,.3],a=i?p[i-1]:p[0]-.6,H=z[2]==='hi',y=H?Y(Math.max(a,p[i])+w[1])+.14:Y(Math.min(a,p[i])-w[0])-.14;if(K>i+1){B(X(i),y,0,.12,.12,.12,INK,1,1);s.lab.push([X(i),y,0,z[1],INK,'center',H?-9:22])}})},
 score:function(B,t,c){floor(B,c);var v=[.9,.55,.8,.35];v.forEach(function(q,i){var h=.3+3.6*q*ea((t*.5-i*.3)%6)*(1+.02*Math.sin(t*3+i)),x=(i-1.5)*1.6;B(x,1.95,0,1.02,3.9,1.02,INK,.07,.1);B(x,h/2,0,.8,h,.8,q<.5?DN:i===2?UP:c,1,.2)})}
};
function floor(B,c){for(var i=-7;i<=7;i++){B(i,-.02,0,.014,.01,12,c,.22,.6);B(0,-.02,i*.86,14,.01,.014,c,.22,.6)}}
var CAM={candles:[11.5,3.2,2],zones:[10.5,3,2],risk:[9.5,3.4,1.5],plan:[10.5,3.2,2.3],odds:[11,5.2,1.3],fig:[10.2,2.9,2.35],tower:[10.5,3.6,2.4],score:[9.5,2.8,1.7]};
function draw(o,t){var b=o.el.getBoundingClientRect(),dpr=Math.min(W.devicePixelRatio||1,1.6),w=Math.round(b.width*dpr),h=Math.round(b.height*dpr);if(!w||!h)return;if(w>1500){h=Math.round(h*1500/w);w=1500}
  if(o.el.width!==w||o.el.height!==h){o.el.width=w;o.el.height=h}
  if(cv.width<w||cv.height<h){cv.width=Math.max(cv.width,w);cv.height=Math.max(cv.height,h)}
  var n=0,tr=[],B=function(x,y,z,a,b2,d,c,al,g){var q=[x,y,z,a,b2,d,c[0],c[1],c[2],al,g];if(al<.99)tr.push(q);else if(n<MAX){data.set(q,n*11);n++}};
  var lt=D.documentElement.dataset.theme==='light'?.16:.93;INK[0]=INK[1]=lt;INK[2]=lt+.03;
  SC[o.k](B,t,o.c,o);var sol=n;tr.forEach(function(q){if(n<MAX){data.set(q,n*11);n++}});
  o.x+=(o.tx-o.x)*.07;o.y+=(o.ty-o.y)*.07;
  var m=CAM[o.k],asp=w/h,far=m[0]*(o.k==='fig'?Math.max(1,1.62/asp):asp<1.1?1.1/Math.max(asp,.55):1),a=o.k==='fig'?Math.sin(t*.35)*.2+o.x*.5:.55+Math.sin(t*.13)*.38+o.x*.55,off=+o.el.dataset.x||0,eye=[Math.sin(a)*far,m[1]+o.y*-1.6+Math.sin(t*.21)*.35,Math.cos(a)*far];
  var side=[Math.cos(a)*off*-far*.32,0,-Math.sin(a)*off*-far*.32],at=[side[0],m[2],side[2]];eye[0]+=side[0];eye[2]+=side[2];
  gl.viewport(0,0,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w,h);gl.clearColor(0,0,0,0);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,n*11);
  var M=mat(eye,at,.62,asp);gl.uniformMatrix4fv(U.m,false,M);gl.uniform3fv(U.e,eye);gl.uniform2f(U.fog,far*1.05,far*1.9);
  gl.uniform1f(U.fl,-1);gl.uniform1f(U.dim,.16);gl.cullFace(gl.FRONT);gl.drawArraysInstanced(gl.TRIANGLES,0,36,sol);
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1f(U.fl,1);gl.uniform1f(U.dim,1);gl.cullFace(gl.BACK);gl.drawArraysInstanced(gl.TRIANGLES,0,36,sol);
  if(n>sol){gl.depthMask(false);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,data,sol*11,(n-sol)*11);gl.drawArraysInstanced(gl.TRIANGLES,0,36,n-sol)}
  var g=o.g;g.clearRect(0,0,w,h);g.drawImage(cv,0,cv.height-h,w,h,0,0,w,h);
  /* glow: a small copy scaled back up */
  var sw=Math.max(8,w>>4),sh=Math.max(8,h>>4),q=o.b;if(q.width!==sw||q.height!==sh){q.width=sw;q.height=sh}var qg=q.getContext('2d');qg.clearRect(0,0,sw,sh);qg.drawImage(o.el,0,0,sw,sh);g.globalCompositeOperation='lighter';g.globalAlpha=.26;g.imageSmoothingQuality='high';g.drawImage(q,0,0,w,h);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  if(o.lab){var fs=Math.max(11.5,Math.min(15,b.width/42))*w/b.width;g.font='600 '+fs+'px "Be Vietnam Pro",Inter,sans-serif';g.lineJoin='round';var light=D.documentElement.dataset.theme==='light',used=[];o.lab.forEach(function(l){var W4=M[3]*l[0]+M[7]*l[1]+M[11]*l[2]+M[15],px=((M[0]*l[0]+M[4]*l[1]+M[8]*l[2]+M[12])/W4*.5+.5)*w,py=(.5-(M[1]*l[0]+M[5]*l[1]+M[9]*l[2]+M[13])/W4*.5)*h+l[6]*w/b.width,tw=g.measureText(l[3]).width,x=l[5]==='left'?px:l[5]==='right'?px-tw:px-tw/2;x=Math.max(8,Math.min(w-tw-8,x));for(var j=0,z;j<used.length;j++){z=used[j];if(x<z[0]+z[2]+6&&x+tw+6>z[0]&&Math.abs(py-z[1])<fs*1.15){py=z[1]+(l[6]>0?1:-1)*fs*1.25;j=-1;if(py<fs||py>h)break}}py=Math.max(fs,Math.min(h-6,py));used.push([x,py,tw]);g.fillStyle=light?'rgba(255,255,255,.86)':'rgba(11,11,11,.78)';g.beginPath();g.roundRect?g.roundRect(x-fs*.5,py-fs*1.05,tw+fs,fs*1.5,fs*.45):g.rect(x-fs*.5,py-fs*1.05,tw+fs,fs*1.5);g.fill();g.lineWidth=fs*.32;g.strokeStyle=light?'rgba(255,255,255,.95)':'rgba(11,11,11,.92)';g.strokeText(l[3],x,py);var c=l[4];g.fillStyle=c===INK?(light?'#0b0b0b':'#fff'):'rgb('+c.map(function(v){return Math.round((light?v*.55:v*.7+.3)*255)}).join(',')+')';g.fillText(l[3],x,py)})}}
var t0=performance.now(),last=0;
function loop(now){raf=0;list=list.filter(function(o){return o.el.isConnected});var vis=list.filter(function(o){return o.on});if(!vis.length||D.hidden)return;
  if(now-last>22){last=now;var t=(now-t0)/1000;try{vis.forEach(function(o){draw(o,t+o.d)})}catch(e){list=[];return}}
  if(!calm.matches)raf=requestAnimationFrame(loop)}
function kick(){if(!raf)raf=requestAnimationFrame(loop)}
var io=new IntersectionObserver(function(es){es.forEach(function(e){list.forEach(function(o){if(o.el===e.target)o.on=e.isIntersecting})});kick()},{rootMargin:'80px'});
D.addEventListener('visibilitychange',kick);addEventListener('resize',function(){if(calm.matches)kick()});
addEventListener('pointermove',function(e){var x=e.clientX/innerWidth*2-1,y=e.clientY/innerHeight*2-1;list.forEach(function(o){o.tx=x;o.ty=y})},{passive:true});
W.TW3D={scan:function(root){var a=(root||D).querySelectorAll('canvas[data-3d]');if(!a.length)return;try{if(!gl&&!init())return}catch(e){gl=null;return}
  a.forEach(function(el){if(el.__3||!SC[el.dataset['3d']])return;el.__3=1;el.dataset.on=1;var g=el.getContext('2d');if(!g)return;list.push({el:el,g:g,b:D.createElement('canvas'),k:el.dataset['3d'],c:hex(el.dataset.c||'#b15cff'),x:0,y:0,tx:0,ty:0,on:false,d:+el.dataset.t||(calm.matches?6:0)});io.observe(el)})}};
if(D.readyState!=='loading')TW3D.scan();else D.addEventListener('DOMContentLoaded',function(){TW3D.scan()});
})();
