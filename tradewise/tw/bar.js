/* TradeWise shared navigation: top bar, Menu sheet, phone bottom bar, 21 languages.
   Self-contained, loads with defer, safe to load twice. Styles: bar.css (in <head>).
   Pages can use: TW_BAR.setLang(code) (silent), TW_BAR.lang, TW_BAR.setActive(key), window.TW_ONLANG(code),
   and the window event "tw-lang" {detail:{lang}} (preventDefault() stops the page reload). */
(function(){
'use strict';
if(window.TW_BAR||window.__twBar)return;window.__twBar=1;
var W=window,D=document,R=D.documentElement;
var LANGS=[['en','English'],['vi','Tiếng Việt'],['zh-CN','简体中文'],['zh-TW','繁體中文'],['th','ไทย'],['id','Bahasa Indonesia'],['ms','Bahasa Melayu'],['tl','Filipino'],['km','ភាសាខ្មែរ'],['lo','ພາສາລາວ'],['my','မြန်မာ'],['ja','日本語'],['ko','한국어'],['hi','हिन्दी'],['es','Español'],['pt','Português'],['fr','Français'],['de','Deutsch'],['ru','Русский'],['tr','Türkçe'],['ar','العربية']];
var KEYS='learn practice tools app profile menu close language prep academy lessons glossary markets calendar demo shop about contact terms privacy refunds risk academy_ lessons_ glossary_ markets_ tools_ calendar_ demo_ app_ shop_ about_ contact_ streak light dark home nav skip'.split(' ');
var T={
en:'Learn|Practice|Tools|App|Profile|Menu|Close|Language|Trade prep|Academy|Lessons|Glossary|Markets|Calendar|Dashboard demo|Shop|About|Contact|Terms|Privacy|Refunds|Risk disclosure|Step-by-step lessons with practice|Articles on risk, markets and psychology|Trading terms in plain words|Heatmaps, prices and headlines|Position size, risk and expectancy|CPI, NFP and FOMC in your time zone|A sample journal with its statistics|Trading journal for phone and computer|Guide, journal and toolkit|Who we are and how we work|Support, orders and refunds|Streak: {n} days|Light mode|Dark mode|Home|Main navigation|Skip to content',
vi:'Học|Luyện tập|Công cụ|App|Hồ sơ|Menu|Đóng|Ngôn ngữ|Chuẩn bị giao dịch|Academy|Bài học|Thuật ngữ|Thị trường|Lịch kinh tế|Bảng thống kê mẫu|Cửa hàng|Giới thiệu|Liên hệ|Điều khoản|Quyền riêng tư|Hoàn tiền|Cảnh báo rủi ro|Bài học từng bước kèm thực hành|Bài viết về rủi ro, thị trường và tâm lý|Thuật ngữ giao dịch, giải thích dễ hiểu|Bản đồ nhiệt, giá và tin tức|Khối lượng lệnh, rủi ro và kỳ vọng|CPI, NFP và FOMC theo múi giờ của bạn|Nhật ký mẫu kèm số liệu thống kê|Nhật ký giao dịch trên điện thoại và máy tính|Sách hướng dẫn, nhật ký và bộ công cụ|Chúng tôi là ai và làm việc thế nào|Hỗ trợ, đơn hàng và hoàn tiền|Chuỗi {n} ngày|Giao diện sáng|Giao diện tối|Trang chủ|Điều hướng chính|Đến nội dung chính',
'zh-CN':'学习|练习|工具|应用|我的|菜单|关闭|语言|交易准备|学院|文章|术语表|市场|财经日历|数据面板演示|商店|关于我们|联系我们|条款|隐私|退款|风险披露|循序渐进的课程与练习|关于风险、市场和心理的文章|用通俗的话解释交易术语|热力图、价格与新闻|仓位大小、风险与期望值|按您的时区显示 CPI、NFP 和 FOMC|带统计数据的示例日志|手机和电脑上的交易日志|指南、日志与工具包|我们是谁，如何工作|支持、订单与退款|连续 {n} 天|浅色模式|深色模式|首页|主导航|跳到正文',
'zh-TW':'學習|練習|工具|應用程式|我的|選單|關閉|語言|交易準備|學院|文章|術語表|市場|財經日曆|數據面板示範|商店|關於我們|聯絡我們|條款|隱私|退款|風險披露|循序漸進的課程與練習|關於風險、市場與心理的文章|用白話解釋交易術語|熱力圖、價格與新聞|部位大小、風險與期望值|以您的時區顯示 CPI、NFP 和 FOMC|附統計數據的範例日誌|手機與電腦上的交易日誌|指南、日誌與工具包|我們是誰，如何運作|支援、訂單與退款|連續 {n} 天|淺色模式|深色模式|首頁|主導覽|跳到內容',
th:'เรียน|ฝึก|เครื่องมือ|แอป|โปรไฟล์|เมนู|ปิด|ภาษา|เตรียมเทรด|Academy|บทความ|คำศัพท์|ตลาด|ปฏิทินเศรษฐกิจ|แดชบอร์ดตัวอย่าง|ร้านค้า|เกี่ยวกับเรา|ติดต่อ|ข้อกำหนด|ความเป็นส่วนตัว|การคืนเงิน|คำเตือนความเสี่ยง|บทเรียนทีละขั้นพร้อมแบบฝึก|บทความเรื่องความเสี่ยง ตลาด และจิตวิทยา|คำศัพท์การเทรดแบบเข้าใจง่าย|ฮีตแมป ราคา และข่าว|ขนาดสถานะ ความเสี่ยง และค่าคาดหวัง|CPI, NFP และ FOMC ตามเขตเวลาของคุณ|บันทึกตัวอย่างพร้อมสถิติ|บันทึกการเทรดบนมือถือและคอมพิวเตอร์|คู่มือ บันทึก และชุดเครื่องมือ|เราเป็นใครและทำงานอย่างไร|ช่วยเหลือ คำสั่งซื้อ และการคืนเงิน|ต่อเนื่อง {n} วัน|โหมดสว่าง|โหมดมืด|หน้าแรก|เมนูหลัก|ข้ามไปที่เนื้อหา',
id:'Belajar|Latihan|Alat|Aplikasi|Profil|Menu|Tutup|Bahasa|Persiapan trading|Academy|Artikel|Glosarium|Pasar|Kalender ekonomi|Demo dasbor|Toko|Tentang|Kontak|Ketentuan|Privasi|Pengembalian dana|Pengungkapan risiko|Pelajaran bertahap dengan latihan|Artikel tentang risiko, pasar, dan psikologi|Istilah trading dengan bahasa sederhana|Heatmap, harga, dan berita utama|Ukuran posisi, risiko, dan ekspektansi|CPI, NFP, dan FOMC dalam zona waktu Anda|Contoh jurnal beserta statistiknya|Jurnal trading untuk ponsel dan komputer|Panduan, jurnal, dan toolkit|Siapa kami dan cara kami bekerja|Bantuan, pesanan, dan pengembalian dana|{n} hari beruntun|Mode terang|Mode gelap|Beranda|Navigasi utama|Langsung ke konten',
ms:'Belajar|Latihan|Alat|Aplikasi|Profil|Menu|Tutup|Bahasa|Persediaan dagangan|Academy|Artikel|Glosari|Pasaran|Kalendar ekonomi|Demo papan pemuka|Kedai|Tentang kami|Hubungi|Terma|Privasi|Bayaran balik|Pendedahan risiko|Pelajaran langkah demi langkah dengan latihan|Artikel tentang risiko, pasaran dan psikologi|Istilah dagangan dalam bahasa mudah|Peta haba, harga dan tajuk berita|Saiz posisi, risiko dan jangkaan|CPI, NFP dan FOMC mengikut zon waktu anda|Contoh jurnal dengan statistiknya|Jurnal dagangan untuk telefon dan komputer|Panduan, jurnal dan kit alat|Siapa kami dan cara kami bekerja|Sokongan, pesanan dan bayaran balik|{n} hari berturut-turut|Mod cerah|Mod gelap|Laman utama|Navigasi utama|Langkau ke kandungan',
tl:'Matuto|Magsanay|Mga tool|App|Profile|Menu|Isara|Wika|Paghahanda sa trade|Academy|Mga artikel|Glosaryo|Mga merkado|Kalendaryo|Demo ng dashboard|Tindahan|Tungkol sa amin|Makipag-ugnayan|Mga tuntunin|Privacy|Mga refund|Babala sa panganib|Sunod-sunod na aralin na may pagsasanay|Mga artikulo sa risk, merkado at sikolohiya|Mga salita sa trading sa simpleng paliwanag|Heatmap, presyo at mga balita|Laki ng posisyon, risk at expectancy|CPI, NFP at FOMC sa iyong time zone|Halimbawang journal na may estadistika|Trading journal sa telepono at computer|Gabay, journal at toolkit|Sino kami at paano kami gumagawa|Suporta, order at refund|{n} araw na sunod-sunod|Maliwanag na mode|Madilim na mode|Home|Pangunahing nabigasyon|Lumaktaw sa nilalaman',
km:'រៀន|អនុវត្ត|ឧបករណ៍|កម្មវិធី|គណនី|ម៉ឺនុយ|បិទ|ភាសា|ត្រៀមជួញដូរ|Academy|អត្ថបទ|សទ្ទានុក្រម|ទីផ្សារ|ប្រតិទិនសេដ្ឋកិច្ច|ផ្ទាំងស្ថិតិគំរូ|ហាង|អំពីយើង|ទំនាក់ទំនង|លក្ខខណ្ឌ|ឯកជនភាព|ការសងប្រាក់វិញ|ការបង្ហាញហានិភ័យ|មេរៀនមួយជំហានម្តងៗ ជាមួយការអនុវត្ត|អត្ថបទអំពីហានិភ័យ ទីផ្សារ និងចិត្តសាស្ត្រ|ពាក្យជួញដូរពន្យល់ងាយយល់|ផែនទីកម្ដៅ តម្លៃ និងព័ត៌មាន|ទំហំការជួញដូរ ហានិភ័យ និងតម្លៃរំពឹងទុក|CPI, NFP និង FOMC តាមម៉ោងរបស់អ្នក|កំណត់ហេតុគំរូជាមួយស្ថិតិ|កំណត់ហេតុជួញដូរលើទូរសព្ទ និងកុំព្យូទ័រ|សៀវភៅណែនាំ កំណត់ហេតុ និងឧបករណ៍|យើងជានរណា និងធ្វើការយ៉ាងណា|ជំនួយ ការបញ្ជាទិញ និងការសងប្រាក់|បន្តបន្ទាប់ {n} ថ្ងៃ|ផ្ទៃភ្លឺ|ផ្ទៃងងឹត|ទំព័រដើម|ការរុករកមេ|រំលងទៅមាតិកា',
lo:'ຮຽນ|ຝຶກ|ເຄື່ອງມື|ແອັບ|ໂປຣໄຟລ໌|ເມນູ|ປິດ|ພາສາ|ກຽມເທຣດ|Academy|ບົດຄວາມ|ຄຳສັບ|ຕະຫຼາດ|ປະຕິທິນເສດຖະກິດ|ແດຊບອດຕົວຢ່າງ|ຮ້ານຄ້າ|ກ່ຽວກັບພວກເຮົາ|ຕິດຕໍ່|ເງື່ອນໄຂ|ຄວາມເປັນສ່ວນຕົວ|ການຄືນເງິນ|ຄຳເຕືອນຄວາມສ່ຽງ|ບົດຮຽນເທື່ອລະຂັ້ນພ້ອມການຝຶກ|ບົດຄວາມເລື່ອງຄວາມສ່ຽງ ຕະຫຼາດ ແລະ ຈິດຕະວິທະຍາ|ຄຳສັບການເທຣດແບບເຂົ້າໃຈງ່າຍ|ແຜນທີ່ຄວາມຮ້ອນ ລາຄາ ແລະ ຂ່າວ|ຂະໜາດສະຖານະ ຄວາມສ່ຽງ ແລະ ຄ່າຄາດຫວັງ|CPI, NFP ແລະ FOMC ຕາມເຂດເວລາຂອງທ່ານ|ບັນທຶກຕົວຢ່າງພ້ອມສະຖິຕິ|ບັນທຶກການເທຣດໃນມືຖື ແລະ ຄອມພິວເຕີ|ຄູ່ມື ບັນທຶກ ແລະ ຊຸດເຄື່ອງມື|ພວກເຮົາແມ່ນໃຜ ແລະ ເຮັດວຽກແນວໃດ|ຊ່ວຍເຫຼືອ ຄຳສັ່ງຊື້ ແລະ ການຄືນເງິນ|ຕໍ່ເນື່ອງ {n} ມື້|ໂໝດສະຫວ່າງ|ໂໝດມືດ|ໜ້າຫຼັກ|ເມນູຫຼັກ|ຂ້າມໄປເນື້ອຫາ',
my:'လေ့လာ|လေ့ကျင့်|ကိရိယာများ|အက်ပ်|ပရိုဖိုင်|မီနူး|ပိတ်|ဘာသာစကား|ထရိတ်ပြင်ဆင်မှု|Academy|ဆောင်းပါးများ|ဝေါဟာရ|ဈေးကွက်များ|စီးပွားရေးပြက္ခဒိန်|ဒက်ရှ်ဘုတ်နမူနာ|ဆိုင်|ကျွန်ုပ်တို့အကြောင်း|ဆက်သွယ်ရန်|စည်းကမ်းချက်များ|ကိုယ်ရေးလုံခြုံမှု|ငွေပြန်အမ်းခြင်း|စွန့်စားမှုသတိပေးချက်|လေ့ကျင့်ခန်းပါ အဆင့်ဆင့်သင်ခန်းစာများ|စွန့်စားမှု၊ ဈေးကွက်နှင့် စိတ်ပညာဆောင်းပါးများ|ထရိတ်ဝေါဟာရများကို ရိုးရှင်းစွာရှင်းပြထားသည်|အပူမြေပုံ၊ ဈေးနှုန်းနှင့် သတင်းများ|ပိုစီရှင်အရွယ်အစား၊ စွန့်စားမှုနှင့် မျှော်မှန်းတန်ဖိုး|CPI၊ NFP နှင့် FOMC ကို သင့်ဒေသစံတော်ချိန်ဖြင့်|စာရင်းအင်းပါ နမူနာမှတ်တမ်း|ဖုန်းနှင့် ကွန်ပျူတာအတွက် ထရိတ်မှတ်တမ်း|လမ်းညွှန်၊ မှတ်တမ်းနှင့် ကိရိယာစုံ|ကျွန်ုပ်တို့ ဘယ်သူလဲ၊ ဘယ်လိုလုပ်ဆောင်သလဲ|အကူအညီ၊ မှာယူမှုနှင့် ငွေပြန်အမ်းခြင်း|{n} ရက်ဆက်တိုက်|အလင်းမုဒ်|အမှောင်မုဒ်|ပင်မ|ပင်မလမ်းညွှန်|အကြောင်းအရာသို့ သွားရန်',
ja:'学ぶ|練習|ツール|アプリ|プロフィール|メニュー|閉じる|言語|取引の準備|アカデミー|記事|用語集|マーケット|経済カレンダー|ダッシュボードのデモ|ショップ|TradeWiseについて|お問い合わせ|利用規約|プライバシー|返金|リスク開示|練習しながら進む段階式レッスン|リスク、相場、心理についての記事|取引用語をやさしく解説|ヒートマップ、価格、ニュース|ポジションサイズ、リスク、期待値|CPI、NFP、FOMCを現地時間で表示|統計つきのサンプル記録|スマホとパソコンで使える取引日誌|ガイド、日誌、ツールキット|私たちについてと運営方針|サポート、注文、返金|{n}日連続|ライトモード|ダークモード|ホーム|メインナビゲーション|本文へ移動',
ko:'학습|연습|도구|앱|프로필|메뉴|닫기|언어|거래 준비|아카데미|아티클|용어집|시장|경제 캘린더|대시보드 데모|스토어|소개|문의|이용약관|개인정보|환불|위험 고지|연습과 함께하는 단계별 강의|리스크, 시장, 심리에 관한 글|쉬운 말로 풀어쓴 거래 용어|히트맵, 가격, 뉴스|포지션 크기, 리스크, 기대값|내 시간대로 보는 CPI, NFP, FOMC|통계가 포함된 샘플 매매일지|휴대폰과 컴퓨터에서 쓰는 매매일지|가이드, 매매일지, 툴킷|우리가 누구이고 어떻게 일하는지|지원, 주문, 환불|{n}일 연속|라이트 모드|다크 모드|홈|주 메뉴|본문으로 건너뛰기',
hi:'सीखें|अभ्यास|टूल|ऐप|प्रोफ़ाइल|मेन्यू|बंद करें|भाषा|ट्रेड की तैयारी|अकादमी|लेख|शब्दावली|बाज़ार|आर्थिक कैलेंडर|डैशबोर्ड डेमो|दुकान|हमारे बारे में|संपर्क|शर्तें|गोपनीयता|रिफ़ंड|जोखिम की सूचना|अभ्यास के साथ चरण-दर-चरण पाठ|जोखिम, बाज़ार और मनोविज्ञान पर लेख|ट्रेडिंग के शब्द, आसान भाषा में|हीटमैप, भाव और सुर्खियाँ|पोज़िशन साइज़, जोखिम और एक्सपेक्टेंसी|आपके समय क्षेत्र में CPI, NFP और FOMC|आँकड़ों के साथ नमूना जर्नल|फ़ोन और कंप्यूटर के लिए ट्रेडिंग जर्नल|गाइड, जर्नल और टूलकिट|हम कौन हैं और कैसे काम करते हैं|सहायता, ऑर्डर और रिफ़ंड|लगातार {n} दिन|लाइट मोड|डार्क मोड|होम|मुख्य नेविगेशन|सामग्री पर जाएँ',
es:'Aprender|Practicar|Herramientas|App|Perfil|Menú|Cerrar|Idioma|Preparar el trade|Academia|Artículos|Glosario|Mercados|Calendario|Demo del panel|Tienda|Nosotros|Contacto|Términos|Privacidad|Reembolsos|Aviso de riesgo|Lecciones paso a paso con práctica|Artículos sobre riesgo, mercados y psicología|Términos de trading en palabras sencillas|Mapas de calor, precios y titulares|Tamaño de posición, riesgo y esperanza|IPC, NFP y FOMC en tu zona horaria|Un diario de ejemplo con sus estadísticas|Diario de trading para móvil y ordenador|Guía, diario y kit de herramientas|Quiénes somos y cómo trabajamos|Soporte, pedidos y reembolsos|Racha: {n} días|Modo claro|Modo oscuro|Inicio|Navegación principal|Ir al contenido',
pt:'Aprender|Praticar|Ferramentas|App|Perfil|Menu|Fechar|Idioma|Preparar o trade|Academia|Artigos|Glossário|Mercados|Calendário|Demo do painel|Loja|Sobre|Contato|Termos|Privacidade|Reembolsos|Aviso de risco|Lições passo a passo com prática|Artigos sobre risco, mercados e psicologia|Termos de trading em palavras simples|Mapas de calor, preços e manchetes|Tamanho da posição, risco e expectativa|CPI, NFP e FOMC no seu fuso horário|Um diário de exemplo com estatísticas|Diário de trading para celular e computador|Guia, diário e kit de ferramentas|Quem somos e como trabalhamos|Suporte, pedidos e reembolsos|Sequência: {n} dias|Modo claro|Modo escuro|Início|Navegação principal|Ir para o conteúdo',
fr:'Apprendre|Pratiquer|Outils|App|Profil|Menu|Fermer|Langue|Préparer un trade|Académie|Articles|Glossaire|Marchés|Calendrier|Démo du tableau de bord|Boutique|À propos|Contact|Conditions|Confidentialité|Remboursements|Avertissement sur les risques|Leçons pas à pas avec exercices|Articles sur le risque, les marchés et la psychologie|Les termes du trading en mots simples|Cartes thermiques, prix et actualités|Taille de position, risque et espérance|CPI, NFP et FOMC dans votre fuseau horaire|Un journal d’exemple avec ses statistiques|Journal de trading sur téléphone et ordinateur|Guide, journal et boîte à outils|Qui nous sommes et comment nous travaillons|Assistance, commandes et remboursements|Série : {n} jours|Mode clair|Mode sombre|Accueil|Navigation principale|Aller au contenu',
de:'Lernen|Üben|Tools|App|Profil|Menü|Schließen|Sprache|Trade-Vorbereitung|Academy|Artikel|Glossar|Märkte|Wirtschaftskalender|Dashboard-Demo|Shop|Über uns|Kontakt|Nutzungsbedingungen|Datenschutz|Erstattungen|Risikohinweis|Lektionen Schritt für Schritt mit Übungen|Artikel über Risiko, Märkte und Psychologie|Trading-Begriffe einfach erklärt|Heatmaps, Kurse und Schlagzeilen|Positionsgröße, Risiko und Erwartungswert|CPI, NFP und FOMC in deiner Zeitzone|Ein Beispieljournal mit Statistiken|Trading-Journal für Handy und Computer|Leitfaden, Journal und Toolkit|Wer wir sind und wie wir arbeiten|Support, Bestellungen und Erstattungen|Serie: {n} Tage|Heller Modus|Dunkler Modus|Startseite|Hauptnavigation|Zum Inhalt springen',
ru:'Обучение|Практика|Инструменты|Приложение|Профиль|Меню|Закрыть|Язык|Подготовка к сделке|Академия|Статьи|Глоссарий|Рынки|Календарь|Демо статистики|Магазин|О нас|Контакты|Условия|Конфиденциальность|Возврат средств|О рисках|Пошаговые уроки с практикой|Статьи о риске, рынках и психологии|Термины трейдинга простыми словами|Тепловые карты, цены и новости|Размер позиции, риск и матожидание|CPI, NFP и FOMC в вашем часовом поясе|Пример журнала со статистикой|Журнал сделок для телефона и компьютера|Руководство, журнал и набор инструментов|Кто мы и как работаем|Поддержка, заказы и возвраты|Дней подряд: {n}|Светлая тема|Тёмная тема|Главная|Основная навигация|Перейти к содержанию',
tr:'Öğren|Pratik|Araçlar|Uygulama|Profil|Menü|Kapat|Dil|İşleme hazırlık|Akademi|Makaleler|Sözlük|Piyasalar|Ekonomik takvim|Panel demosu|Mağaza|Hakkımızda|İletişim|Koşullar|Gizlilik|İadeler|Risk bildirimi|Pratikle ilerleyen adım adım dersler|Risk, piyasalar ve psikoloji üzerine yazılar|Trading terimleri sade bir dille|Isı haritaları, fiyatlar ve haberler|Pozisyon büyüklüğü, risk ve beklenen değer|CPI, NFP ve FOMC kendi saat diliminizde|İstatistikleriyle örnek bir günlük|Telefon ve bilgisayar için işlem günlüğü|Rehber, günlük ve araç seti|Biz kimiz ve nasıl çalışıyoruz|Destek, siparişler ve iadeler|Seri: {n} gün|Açık tema|Koyu tema|Ana sayfa|Ana gezinme|İçeriğe geç',
ar:'تعلّم|تدرّب|الأدوات|التطبيق|الملف|القائمة|إغلاق|اللغة|التحضير للصفقة|الأكاديمية|المقالات|المصطلحات|الأسواق|التقويم الاقتصادي|لوحة إحصاءات تجريبية|المتجر|من نحن|اتصل بنا|الشروط|الخصوصية|استرداد المال|الإفصاح عن المخاطر|دروس خطوة بخطوة مع التدريب|مقالات عن المخاطر والأسواق وعلم النفس|مصطلحات التداول بكلمات بسيطة|خرائط حرارية وأسعار وعناوين|حجم الصفقة والمخاطرة والقيمة المتوقعة|CPI وNFP وFOMC بتوقيتك المحلي|نموذج سجل تداول مع إحصاءاته|سجل تداول للهاتف والكمبيوتر|الدليل والسجل ومجموعة الأدوات|من نحن وكيف نعمل|الدعم والطلبات واسترداد المال|أيام متتالية: {n}|الوضع الفاتح|الوضع الداكن|الرئيسية|التنقل الرئيسي|انتقل إلى المحتوى'};
var dict={};
function t(k,n){var d=dict[lang]||(dict[lang]=(T[lang]||T.en).split('|')),i=KEYS.indexOf(k),s=d[i]||T.en.split('|')[i]||k;return n==null?s:s.replace('{n}',n)}
function known(c){return LANGS.some(function(l){return l[0]===c})}
function norm(v){v=String(v||'').toLowerCase().replace('_','-');if(!v)return '';
  if(v.indexOf('zh')===0)return /tw|hk|mo|hant/.test(v)?'zh-TW':'zh-CN';
  if(v==='fil'||v.indexOf('fil-')===0)return 'tl';if(v==='in'||v.indexOf('in-')===0)return 'id';
  var b=v.split('-')[0];return known(b)?b:''}
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function ckGet(){var m=D.cookie.match(/(?:^|;\s*)tw_lang=([^;]+)/);return m?norm(decodeURIComponent(m[1])):''}
function ckSet(c){var h=location.hostname;D.cookie='tw_lang='+c+';path=/;max-age=31536000;samesite=lax'+(/(^|\.)jointradewise\.com$/.test(h)?';domain=.jointradewise.com':'')+(location.protocol==='https:'?';secure':'')}

var path=location.pathname.replace(/\/+$/,'')||'/',isApp=R.getAttribute('data-tw-app')==='academy';
var isSign=/^\/backtest/.test(path);
/* The signed-in Replay Lab workspace is a full-screen app: no bar there */
if(isSign&&!D.getElementById('card')){R.setAttribute('data-tw-nobar','');return}

/* ---------- language ---------- */
var q=norm(new URLSearchParams(location.search).get('lang')),saved=norm(lsGet('tw_lang')),ck=ckGet(),lang;
if(q){lang=q;lsSet('tw_lang',q)}
else if(saved)lang=saved;
else if(ck){lang=ck;lsSet('tw_lang',ck);
  /* tw.js cannot read the cookie: when it guessed another language, load the page once more in the right one */
  if(W.TW_LANG&&norm(W.TW_LANG)!==ck&&lsGet('tw_lang')===ck){ckSet(ck);location.reload();return}}
else lang=norm(W.TW_LANG)||(function(){var n=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'en'];for(var i=0;i<n.length;i++){var x=norm(n[i]);if(x)return x}return 'en'})();
if(q||saved)ckSet(lang);
/* the homepage has its own EN/VI switch: keep it on the same language */
function homeLang(c){var h=c==='vi'?'vi':'en';lsSet('tw-lang',h);lsSet('tw_hl',h)}
if(q)homeLang(lang);

/* ---------- markup ---------- */
var P={
 learn:'<path d="M3 9.5 12 5l9 4.5L12 14z"/><path d="M7 12v4.2c2.6 2.1 7.4 2.1 10 0V12"/>',
 practice:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M12 1.8v3.4M12 18.8v3.4M1.8 12h3.4M18.8 12h3.4"/>',
 replay:'<path d="M7 4v3M7 15v3M17 6v3M17 17v3"/><rect x="4.5" y="7" width="5" height="8" rx="1"/><rect x="14.5" y="9" width="5" height="8" rx="1"/>',
 tools:'<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/>',
 profile:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3 3.2 15 0 18M12 3c-3.2 3-3.2 15 0 18"/>',
 theme:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.500v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>'};
function ic(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+P[k]+'</svg>'}
function hatch(x,y,h){var o='';for(var i=0;i<10;i++){var sw=1.6+i*.550;o+='<rect x="'+x+'" y="'+(y+h/10*i+h/20-sw/2).toFixed(1)+'" width="37" height="'+sw.toFixed(1)+'"/>'}return o}
var LOGO='<svg viewBox="0 0 155 200" aria-hidden="true"><g fill="currentColor">'+hatch(7,117,79)+'<rect x="59" y="46" width="37" height="108"/>'+hatch(111,7,78)+'</g></svg>';
var A=isApp?'':'/academy',APP='https://app.jointradewise.com/app/';
/* Learn on other pages goes to /academy without a hash */
var NAV=[['learn',isApp?'#learn':'/academy'],['practice',A+'#today'],['replay','/backtest/'],['tools','/tools'],['app',APP]];
/* same order as the homepage's own menu */
var TOP=[['markets','/markets'],['tools','/tools'],['replay','/backtest/'],['app','https://app.jointradewise.com/tradewise-app/'],['lessons','/blog'],['academy',isApp?'#learn':'/academy'],['shop','/product']];
var GROUPS=[['learn',[['academy',isApp?'#learn':'/academy'],['lessons','/blog'],['glossary','/glossary']]],
 ['prep',[['markets','/markets'],['tools','/tools'],['calendar','/calendar'],['demo','/dashboard']]],
 ['TradeWise',[['app',APP],['shop','/product'],['about','/about'],['contact','/contact']]]];
var LEGAL=[['terms','/terms'],['privacy','/privacy'],['refunds','/refund'],['risk','/risk-disclosure']];
function cur(h){return h.charAt(0)==='/'&&h.indexOf('#')<0&&h.replace(/\/+$/,'')===path.replace(/\.html$/,'')?' aria-current="page"':''}
function lab(k,cls){return '<span'+(cls?' class="'+cls+'"':'')+' data-k="'+k+'"></span>'}
function name(k,short){return k==='replay'?'<span>'+(short?'Replay':'Replay Lab')+'</span>':lab(k)}

var bar=D.createElement('div');bar.id='twbar';bar.className='notranslate';bar.setAttribute('translate','no');
bar.innerHTML='<a class="tb-skip" href="#main" data-k="skip"></a>'+
 '<div class="tb-top"><div class="tb-in"><a class="tb-logo" href="/">'+LOGO+'<b>TradeWise</b></a>'+
 '<nav class="tb-nav">'+TOP.map(function(n){return '<a href="'+n[1]+'" data-nav="'+n[0]+'">'+name(n[0])+'</a>'}).join('')+'</nav>'+
 '<div class="tb-end"><label class="tb-lang">'+ic('globe')+'<span class="tb-ln"></span><span class="tb-lc"></span><svg class="tb-ch" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m3 4.5 3 3 3-3"/></svg><select>'+
 LANGS.map(function(l){return '<option value="'+l[0]+'" lang="'+l[0]+'">'+l[1]+'</option>'}).join('')+'</select></label>'+
 '<a class="tb-prof" href="'+A+'#profile" data-nav="profile">'+lab('profile')+'<i class="tb-sk" hidden></i></a>'+
 '<button class="tb-menu" type="button" aria-expanded="false" aria-controls="twbar-sheet"><i aria-hidden="true"></i>'+lab('menu','tb-mt')+'</button></div></div></div>'+
 '<div class="tb-sheet" id="twbar-sheet" hidden><div class="tb-pan"><div class="tb-cols">'+GROUPS.map(function(g){
   return '<div><h2'+(g[0]==='TradeWise'?'>TradeWise':' data-k="'+g[0]+'">')+'</h2><ul>'+g[1].map(function(i){return '<li><a href="'+i[1]+'"'+cur(i[1])+'><b data-k="'+i[0]+'"></b><small data-k="'+i[0]+'_"></small></a></li>'}).join('')+'</ul></div>'}).join('')+
 '</div><div class="tb-foot">'+LEGAL.map(function(l){return '<a href="'+l[1]+'"'+cur(l[1])+' data-k="'+l[0]+'"></a>'}).join('')+'<button type="button" class="tb-theme" hidden>'+ic('theme')+'<span></span></button></div></div></div>'+
 '<nav class="tb-tabs">'+[NAV[0],NAV[1],NAV[2],NAV[3],['profile',A+'#profile']].map(function(n){return '<a href="'+n[1]+'" data-nav="'+n[0]+'">'+ic(n[0])+name(n[0],1)+(n[0]==='profile'?'<i class="tb-sk" hidden></i>':'')+'</a>'}).join('')+'</nav>';
function $(s){return bar.querySelector(s)}
function $$(s){return Array.prototype.slice.call(bar.querySelectorAll(s))}
var sel=$('select'),btn=$('.tb-menu'),sheet=$('.tb-sheet'),theme=$('.tb-theme'),opened=false;

/* ---------- text, streak, active item ---------- */
function day(i){var d=new Date();d.setHours(12);d.setDate(d.getDate()-i);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function streak(){var n=0;try{var dl=JSON.parse(lsGet('tw-academy')||'{}').dl||{},i=dl[day(0)]?0:1;while(dl[day(i)]){n++;i++}}catch(e){}
  n=n>0?Math.floor(n):0;$$('.tb-sk').forEach(function(i){i.hidden=!n;i.textContent=n;i.title=n?t('streak',n):''});
  $$('[data-nav=profile]').forEach(function(a){if(n)a.setAttribute('aria-label',t('profile')+', '+t('streak',n));else a.removeAttribute('aria-label')})}
function themeText(){if(theme.hidden=!D.getElementById('twThm'))return;theme.lastChild.textContent=t(R.getAttribute('data-theme')==='light'?'dark':'light')}
function paint(){
  bar.lang=lang;bar.dir=lang==='ar'?'rtl':'ltr';var cx=/^(zh|ja|ko|th|km|lo|my|hi|ar)/.test(lang);bar.classList.toggle("tb-cx",cx);R.classList.toggle("tw-cx",cx);
  $$('[data-k]').forEach(function(e){e.textContent=t(e.getAttribute('data-k'))});
  sel.value=lang;sel.setAttribute('aria-label',t('language'));
  $('.tb-ln').textContent=LANGS.filter(function(l){return l[0]===lang})[0][1];
  $('.tb-lc').textContent=lang==='zh-CN'?'简':lang==='zh-TW'?'繁':lang.toUpperCase();
  btn.setAttribute('aria-label',t(opened?'close':'menu'));$('.tb-mt').textContent=t(opened?'close':'menu');
  $('.tb-nav').setAttribute('aria-label',t('nav'));$('.tb-tabs').setAttribute('aria-label',t('nav'));
  $('.tb-logo').setAttribute('aria-label','TradeWise, '+t('home'));
  streak();themeText();appLinks()}
var manual=false;
function active(k){if(k==='today')k='practice';$$('[data-nav]').forEach(function(a){if(a.getAttribute('data-nav')===k)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})}
function fromUrl(){
  if(isApp){var h=location.hash.slice(1).split(/[\/?&]/)[0];return /^(today|practice|drill|check|test)$/.test(h)?'practice':/^(profile|me)$/.test(h)?'profile':/^(calc|tools)$/.test(h)?'tools':'learn'}
  if(isSign)return 'replay';if(/^\/tools/.test(path))return 'tools';
  if(/^\/(academy|learn|blog|glossary)(\/|\.html|$)/.test(path))return 'learn';return ''}
/* carry the language to the app subdomain, which cannot read this site's storage */
function appLink(a){try{var u=new URL(a.href);if(u.hostname!=='app.jointradewise.com'||u.searchParams.get('lang')===lang)return;u.searchParams.set('lang',lang);a.href=u.href}catch(e){}}
function appLinks(){Array.prototype.forEach.call(D.querySelectorAll('a[href*="//app.jointradewise.com"]'),appLink)}
['pointerdown','click','focusin'].forEach(function(ev){D.addEventListener(ev,function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href*="//app.jointradewise.com"]');if(a)appLink(a)},true)});

/* ---------- menu ---------- */
function items(){return [btn].concat($$('.tb-sheet a,.tb-sheet button').filter(function(e){return e.offsetParent!==null}))}
function open(v,keep){if(v===opened)return;opened=v;
  if(v){themeText();var g=innerWidth-R.clientWidth;R.style.setProperty('--tb-gap',g+'px');sheet.hidden=false;void sheet.offsetWidth}
  R.classList.toggle('tb-open',v);btn.setAttribute('aria-expanded',String(v));btn.setAttribute('aria-label',t(v?'close':'menu'));$('.tb-mt').textContent=t(v?'close':'menu');
  if(v)sheet.scrollTop=0;else{setTimeout(function(){if(!opened)sheet.hidden=true},220);if(!keep)btn.focus({preventScroll:true})}}
btn.addEventListener('click',function(){open(!opened)});
sheet.addEventListener('click',function(e){if(e.target===sheet)open(false);else if(e.target.closest('a'))open(false,true)});
$('.tb-top').addEventListener('click',function(e){if(opened&&e.target.closest('a'))open(false,true)});
theme.addEventListener('click',function(){var b=D.getElementById('twThm');if(b)b.click();themeText()});
D.addEventListener('keydown',function(e){if(!opened)return;
  if(e.key==='Escape'){e.preventDefault();open(false);return}
  if(e.key!=='Tab')return;
  var l=items(),i=l.indexOf(D.activeElement),n=e.shiftKey?(i<=0?l.length-1:i-1):(i<0||i===l.length-1?0:i+1);e.preventDefault();l[n].focus()});

/* ---------- language change ---------- */
function dropQ(){try{var u=new URL(location.href);if(u.searchParams.has('lang')){u.searchParams.delete('lang');history.replaceState(history.state,'',u.pathname+u.search+u.hash)}}catch(e){}}
/* the choice is saved, so an old ?lang= must not win on reload or Back */
addEventListener('load',function(){setTimeout(dropQ,0)});
function setLang(c){dropQ();if(known(c))homeLang(c);c=norm(c);if(!c)return;lang=c;BAR.lang=c;lsSet('tw_lang',c);ckSet(c);paint()}
sel.addEventListener('change',function(){setLang(sel.value);
  var ev=new CustomEvent('tw-lang',{detail:{lang:lang},cancelable:true}),go=W.dispatchEvent(ev);
  if(typeof W.TW_ONLANG==='function'){W.TW_ONLANG(lang);return}
  if(isApp||!go)return;
  var u=new URL(location.href);u.searchParams.delete('lang');history.replaceState(history.state,'',u.href);location.reload()});
var BAR=W.TW_BAR={lang:lang,setLang:setLang,setActive:function(k){manual=true;active(k);streak()},refresh:function(){streak();if(isApp&&!manual)active(fromUrl())},close:function(){open(false,true)}};

/* ---------- mount ---------- */
$('.tb-skip').addEventListener('click',function(e){e.preventDefault();var m=D.querySelector('main')||D.body;m.setAttribute('tabindex','-1');m.focus()});
function mount(){if(D.getElementById('twbar'))return;D.body.insertBefore(bar,D.body.firstChild);R.classList.add('tb-on');paint();active(fromUrl());
  /* fonts: only when the page head does not already load Be Vietnam Pro */
  if(!D.querySelector('link[href*="Vietnam"],style[data-manrope]')&&/jointradewise\.com$/.test(location.hostname)){var l=D.createElement('link');l.rel='stylesheet';l.href='/tw/gf?family=Be+Vietnam+Pro:wght@600&family=Inter:wght@400;500;600&display=swap';D.head.appendChild(l)}
  if(isApp){['pushState','replaceState'].forEach(function(m){var o=history[m];history[m]=function(){var r=o.apply(this,arguments);BAR.refresh();return r}});
    ['hashchange','popstate'].forEach(function(e){addEventListener(e,BAR.refresh)})}
  addEventListener('storage',function(e){if(e.key==='tw-academy')streak()});addEventListener('pageshow',function(e){if(e.persisted)streak()});
  /* phone keyboard: get the bottom bar out of the way while typing */
  var typing=function(e){var x=e.target;R.classList.toggle('tb-type',e.type==='focusin'&&!!(x.matches&&x.matches('textarea,input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit])')))};
  D.addEventListener('focusin',typing);D.addEventListener('focusout',typing)}
if(D.body)mount();else D.addEventListener('DOMContentLoaded',mount);
})();

/* chat button hides while scrolling down; app links always go to the app host */
(function(){var y=0,h=document.documentElement;addEventListener('scroll',function(){var d=scrollY-y;if(Math.abs(d)>6){h.classList.toggle('cs-away',d>0&&scrollY>300);y=scrollY}},{passive:true});
if(location.hostname.indexOf('app.')!==0)addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="/tradewise-app/"]');if(a&&a.host===location.host)a.host='app.jointradewise.com'},true)})();
