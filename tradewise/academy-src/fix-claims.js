// One-off (23 Dec 2026): same claims everywhere (3 devices, $43.97, Complete Edition, course) + chat and course note in the Notebook app.
const fs=require('fs'),vm=require('vm'),T='/home/user/Phuqui888/tradewise/tw/',rd=f=>fs.readFileSync(T+f,'utf8');
const run=(f,k)=>{const w={};vm.runInNewContext(rd(f),{window:w});return w[k]};
// [device sentence, course line for the plan card, "AI assistant · replies in seconds", course note, link label]
const X={
ar:['يعمل مفتاح Pro على 3 أجهزة كحد أقصى.','دورة تفاعلية: 23 وحدة','مساعد بالذكاء الاصطناعي · يرد خلال ثوانٍ','نص هذه الدورة بالإنجليزية.'],
de:['Dein Pro-Schlüssel funktioniert auf bis zu 3 Geräten.','Interaktiver Kurs: 23 Module','KI-Assistent · antwortet in Sekunden','Der Text dieses Kurses ist auf Englisch.'],
es:['Tu clave Pro funciona en un máximo de 3 dispositivos.','Curso interactivo: 23 módulos','Asistente de IA · responde en segundos','El texto de este curso está en inglés.'],
fr:['Votre clé Pro fonctionne sur 3 appareils au maximum.','Cours interactif : 23 modules','Assistant IA · répond en quelques secondes','Le texte de ce cours est en anglais.'],
hi:['आपकी Pro key अधिकतम 3 डिवाइस पर काम करती है।','इंटरैक्टिव कोर्स: 23 मॉड्यूल','AI सहायक · कुछ सेकंड में जवाब','इस कोर्स का पाठ अंग्रेज़ी में है।'],
id:['Kunci Pro berlaku di maksimal 3 perangkat.','Kursus interaktif: 23 modul','Asisten AI · menjawab dalam hitungan detik','Teks kursus ini berbahasa Inggris.'],
ja:['Proキーは最大3台の端末で使えます。','インタラクティブ講座：23モジュール','AIアシスタント · 数秒で返信','この講座の本文は英語です。'],
km:['Key Pro របស់អ្នកប្រើបានលើឧបករណ៍ច្រើនបំផុត 3។','វគ្គសិក្សាអន្តរកម្ម៖ 23 ម៉ូឌុល','ជំនួយការ AI · ឆ្លើយក្នុងប៉ុន្មានវិនាទី','អត្ថបទវគ្គសិក្សានេះជាភាសាអង់គ្លេស។'],
ko:['Pro 키는 최대 3대의 기기에서 작동해요.','인터랙티브 강의: 23개 모듈','AI 도우미 · 몇 초 안에 답변','이 강의의 본문은 영어예요.'],
lo:['key Pro ຂອງເຈົ້າໃຊ້ໄດ້ສູງສຸດ 3 ເຄື່ອງ','ຄອສແບບໂຕ້ຕອບ: 23 ໂມດູນ','ຜູ້ຊ່ວຍ AI · ຕອບພາຍໃນບໍ່ເທົ່າໃດວິນາທີ','ເນື້ອໃນຄອສນີ້ເປັນພາສາອັງກິດ'],
ms:['Kunci Pro anda berfungsi pada maksimum 3 peranti.','Kursus interaktif: 23 modul','Pembantu AI · membalas dalam beberapa saat','Teks kursus ini dalam bahasa Inggeris.'],
my:['သင့် Pro key ကို စက် 3 လုံးအထိ သုံးနိုင်ပါတယ်။','အပြန်အလှန် သင်တန်း- module 23 ခု','AI အကူ · စက္ကန့်ပိုင်းအတွင်း ဖြေပါတယ်','ဒီသင်တန်းရဲ့ စာသားက အင်္ဂလိပ်လို ဖြစ်ပါတယ်။'],
pt:['Sua chave Pro funciona em até 3 aparelhos.','Curso interativo: 23 módulos','Assistente de IA · responde em segundos','O texto deste curso está em inglês.'],
ru:['Ключ Pro работает максимум на 3 устройствах.','Интерактивный курс: 23 модуля','ИИ-помощник · отвечает за секунды','Текст этого курса на английском языке.'],
th:['คีย์ Pro ใช้ได้สูงสุด 3 อุปกรณ์','คอร์สแบบโต้ตอบ: 23 โมดูล','ผู้ช่วย AI · ตอบภายในไม่กี่วินาที','เนื้อหาคอร์สนี้เป็นภาษาอังกฤษ'],
tl:['Gumagana ang Pro key mo sa hanggang 3 device.','Interactive na kurso: 23 module','AI assistant · sumasagot sa loob ng ilang segundo','Nasa Ingles ang teksto ng kursong ito.'],
tr:['Pro anahtarın en fazla 3 cihazda çalışır.','Etkileşimli kurs: 23 modül','Yapay zekâ asistanı · saniyeler içinde yanıtlar','Bu kursun metni İngilizcedir.'],
vi:['Mã Pro dùng được trên tối đa 3 thiết bị.','Khoá học tương tác: 23 module','Trợ lý AI · trả lời trong vài giây','Nội dung khoá học này bằng tiếng Anh.'],
'zh-cn':['你的 Pro 密钥最多可在 3 台设备上使用。','互动课程：23 个模块','AI 助手 · 几秒内回复','本课程正文为英文。'],
'zh-tw':['你的 Pro 金鑰最多可在 3 台裝置上使用。','互動課程：23 個模組','AI 助理 · 幾秒內回覆','本課程正文為英文。']};
const EN=['Your Pro key works on up to 3 devices.','Interactive course: 23 modules','AI assistant · replies in seconds','This course text is in English.'];
const DEV=/[^.。．។।၊]*(\.(?=\s*$)|[。។။।])?\s*$/;
const OLDDEV={ar:'ومفتاح Pro يعمل على كل أجهزتك.',de:'Dein Pro-Schlüssel funktioniert auf allen deinen Geräten.',es:'Tu clave Pro funciona en todos los dispositivos que uses.',fr:'Votre clé Pro fonctionne sur tous vos appareils.',hi:'आपकी Pro key आपके हर डिवाइस पर काम करती है।',id:'Kunci Pro berlaku di semua perangkat yang Anda pakai.',ja:'Proキーは、お使いのすべての端末で使えます。',km:'Key Pro របស់អ្នកប្រើបានលើគ្រប់ឧបករណ៍។',ko:'Pro 키는 사용하는 모든 기기에서 작동해요.',lo:'key Pro ຂອງເຈົ້າໃຊ້ໄດ້ທຸກເຄື່ອງທີ່ເຈົ້າໃຊ້',ms:'Kunci Pro anda berfungsi pada setiap peranti yang anda gunakan.',my:'သင့် Pro key ကို သင်သုံးတဲ့ စက်တိုင်းမှာ သုံးနိုင်ပါတယ်။',pt:'Sua chave Pro funciona em todos os seus aparelhos.',ru:'Ключ Pro работает на всех ваших устройствах.',th:'คีย์ Pro ใช้ได้กับทุกอุปกรณ์ที่คุณใช้',tl:'Gumagana ang Pro key mo sa lahat ng device na ginagamit mo.',tr:'Pro anahtarın kullandığın her cihazda çalışır.',vi:'Mã Pro dùng được trên mọi thiết bị của bạn.','zh-cn':'你的 Pro 密钥可在你使用的每台设备上生效。','zh-tw':'你的 Pro 金鑰可在你使用的每台裝置上生效。'};
const ART=[['Das Full Context Bundle','Die Complete Edition'],['El Full Context Bundle','La Complete Edition'],['Le Full Context Bundle','La Complete Edition'],['O Full Context Bundle','A Complete Edition'],['Gói Full Context','Complete Edition'],['Full Context Bundle','Complete Edition']];
const nm=s=>ART.reduce((a,[x,y])=>a.split(x).join(y),s);
// landing page
let sk=rd('app-skin.js');const m=sk.match(/var K=(\[.*?\]);\n/s),K=JSON.parse(m[1]);
const OLDK=K.slice();if(K.length>90&&K.includes(EN[1]))throw 'already applied';
K[32]=K[32].replace('Your Pro key works on every device you use.',EN[0]);K[58]=K[58].replace('$58.96','$43.97');const K2=K.map(nm);K2.push(EN[1]);
sk=sk.replace(m[0],()=>'var K='+JSON.stringify(K2)+';\n');fs.writeFileSync(T+'app-skin.js',sk);
const page=OLDK.map((k,i)=>[k,K2[i]]).filter(([a,b])=>a!==b);
for(const c in X){const f='app-skin-'+c+'.js',a=run(f,'TW_LDTR');if(a.length!==OLDK.length)throw f;if(!a[32].includes(OLDDEV[c])||!a[58].includes('$58.96'))throw c;
 a[32]=a[32].replace(OLDDEV[c],X[c][0]);a[58]=a[58].replace('$58.96','$43.97');const b=nm2(a);b.push(X[c][1]);fs.writeFileSync(T+f,'window.TW_LDTR='+JSON.stringify(b)+';\n')}
function nm2(a){return a.map(nm)}
// Notebook app: chat + course note
let ap=rd('app-plus.js');const x=ap.match(/var XK=(\[.*?\]);\n/s),XK=JSON.parse(x[1]);
const CH=["TradeWise Support","Hi! I'm the TradeWise assistant. Ask me about plans, prices, Replay Lab, the app, your order or refunds.","What do I get for free?","Pro vs Complete Edition?","I didn't get my files","How do refunds work?","AI answers can be wrong. Education only, not financial advice. Never share card details or passwords. Need a person?","Email us","Your question","Close chat","Send","Open TradeWise support chat","TradeWise support chat"];
const NEW=[...CH,'Thinking…','Type your question…',...EN.slice(2)];
ap=ap.replace(x[0],()=>'var XK='+JSON.stringify([...XK,...NEW])+';\n');
const nt="/* the in-app course is English only: say so when the app is used in another language */\n(function(){var L=D.getElementById('lCourse');if(!L)return;var p=D.createElement('p');p.className='sub tw-cn';p.textContent='"+EN[3]+"';L.insertBefore(p,L.children[1]||null);var f=function(){p.hidden=(I.lang||'en')==='en'};f();new MutationObserver(f).observe(R,{attributes:true,attributeFilter:['lang']})})();\n";
const e=ap.lastIndexOf('})();');ap=ap.slice(0,e)+nt+ap.slice(e);fs.writeFileSync(T+'app-plus.js',ap);
for(const c in X){const f='app-tr-x-'+(c==='zh-cn'?'zh':c)+'.js',a=run(f,'TW_APPX');if(a.length!==XK.length)throw f;const d=run('replay-tr-'+c+'.js','TW_RTR').d;
 const b=CH.map(k=>{if(!d[k])throw c+k;return d[k]});b.push(d['Thinking'].replace(/[.…]+$/,'')+'…',d['Type your question'].replace(/[.…]+$/,'')+'…',...X[c].slice(2));fs.writeFileSync(T+f,'window.TW_APPX='+JSON.stringify([...a,...b])+';\n')}
// homepage: only the course line
for(const [f,p] of [['home.js',[['24 module + 3 phụ lục trong app','Khoá học tương tác: 23 module, 121 bài']]],['home-i18n.js',[['24 module + 3 phụ lục trong app','Khoá học tương tác: 23 module, 121 bài'],['24 modules + 3 appendices in the app','Interactive course: 23 modules, 121 lessons']]]]){let s=rd(f);for(const[a,b]of p){const n=s.split(a).length-1;if(!n)throw f+a;console.log(f,a,n);s=s.split(a).join(b)}fs.writeFileSync(T+f,s)}
fs.writeFileSync('/tmp/claude-0/s/639180247220/scratchpad/wk/page.json',JSON.stringify(page));console.log(page);
