/* TradeWise native bridge (Capacitor). Does nothing in a normal browser.
   In the iOS / Android app it provides: store subscriptions (RevenueCat over
   StoreKit and Google Play Billing), durable storage, native share for files,
   the Android back button, status bar, haptics and splash screen. */
(function(){
const C=window.Capacitor;
const isNative=!!(C&&typeof C.isNativePlatform==='function'&&C.isNativePlatform());
// RevenueCat public SDK keys (Project settings > API keys). Safe to ship in the app.
const RC_KEYS={ios:'appl_REPLACE_ME',android:'goog_REPLACE_ME'};
const ENTITLEMENT='pro';
const P=n=>isNative&&C.Plugins?C.Plugins[n]:null;
const platform=isNative?C.getPlatform():'web';
let configured=false,pkg=null;
const store=platform==='ios'?'Apple ID':'Google Play';
const manageUrl=platform==='ios'?'https://apps.apple.com/account/subscriptions':'https://play.google.com/store/account/subscriptions';

async function configure(){
  if(configured)return true;const R=P('Purchases');const key=RC_KEYS[platform];
  if(!R||!key||/REPLACE_ME/.test(key))return false;
  try{await R.configure({apiKey:key});configured=true}catch(e){configured=false}
  return configured;
}
const active=ci=>!!(ci&&ci.entitlements&&ci.entitlements.active&&ci.entitlements.active[ENTITLEMENT]);
function info(ci){const e=active(ci)?ci.entitlements.active[ENTITLEMENT]:null;return e?{ok:true,src:'store',ts:Date.now(),exp:e.expirationDate||null,will:e.willRenew!==false}:null}

window.TW_NATIVE={
  isNative,platform,store,manageUrl,
  /* durable copy of the app's data: iOS may clear WebView storage when space is low */
  async restore(key){const Pr=P('Preferences');if(!Pr)return;try{if(!localStorage.getItem(key)){const r=await Pr.get({key});if(r&&r.value)localStorage.setItem(key,r.value)}}catch(e){}},
  persist(key,val){const Pr=P('Preferences');if(Pr)Pr.set({key,value:val}).catch(()=>{})},
  /* subscriptions */
  async offer(){if(!(await configure()))return null;try{const o=await P('Purchases').getOfferings();const cur=o&&o.current;pkg=cur&&(cur.annual||(cur.availablePackages||[])[0])||null;return pkg?{price:pkg.product.priceString,title:pkg.product.title,period:'year'}:null}catch(e){return null}},
  async status(){if(!(await configure()))return undefined;try{const r=await P('Purchases').getCustomerInfo();return info(r.customerInfo)}catch(e){return undefined}},
  async buy(){if(!pkg)await this.offer();if(!pkg)throw new Error('unavailable');try{const r=await P('Purchases').purchasePackage({aPackage:pkg});return info(r.customerInfo)}catch(e){if(e&&(e.userCancelled||e.code==='1'||/cancel/i.test(e.message||'')))return 'cancelled';throw e}},
  async restorePurchases(){if(!(await configure()))throw new Error('unavailable');const r=await P('Purchases').restorePurchases();return info(r.customerInfo)},
  /* files: write to cache, then open the system share sheet (Save to Files, Photos, AirDrop, etc.) */
  async shareFile(name,blob){const F=P('Filesystem'),S=P('Share');if(!F||!S)return false;
    const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(blob)});
    const w=await F.writeFile({path:name,data:b64,directory:'CACHE'});
    try{await S.share({title:name,files:[w.uri]});return true}catch(e){return !/cancel/i.test(e&&e.message||'')}},
  open(url){window.open(url,'_system')},
  tap(){const H=P('Haptics');if(H)H.impact({style:'LIGHT'}).catch(()=>{})},
  bar(dark){const SB=P('StatusBar');if(SB)SB.setStyle({style:dark?'DARK':'LIGHT'}).catch(()=>{})},
  ready(){const SP=P('SplashScreen');if(SP)SP.hide().catch(()=>{})},
  onBack(fn){const A=P('App');if(A)A.addListener('backButton',fn)},
  exit(){const A=P('App');if(A)A.exitApp()},
  onResume(fn){const A=P('App');if(A)A.addListener('resume',fn)}
};
if(isNative)document.documentElement.classList.add('native',platform);
})();
