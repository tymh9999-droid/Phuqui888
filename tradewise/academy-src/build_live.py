import re,json,os,sys
VER=sys.argv[1] if len(sys.argv)>1 else 'dev'
D='/home/user/Phuqui888/tradewise/'
h=open('index.html').read();cases=re.search(r'const CASES=(\[.*?\]), VIS=48',h,re.S).group(1)
logo=re.search(r'<svg[^>]*viewBox="0 0 155 200".*?</svg>',open(D+'home-en.html').read(),re.S).group(0)
s=open('src_live.html').read()
LANG=['en','vi','zh-CN','zh-TW','th','id','ms','tl','km','lo','my','ja','ko','hi','es','pt','fr','de','ru','tr','ar']
s=s.replace('__CASES__',cases).replace('__LOGO__',logo).replace('__LESSONS__',open('lessons.js').read()+open('deep.js').read()).replace('__READY__',json.dumps(LANG)).replace('@@VER@@',VER)
css=re.search(r'<style>(.*?)</style>',s,re.S).group(1);css+=''.join(re.findall(r'<style>(.*?)</style>',s,re.S)[1:])
body=s[s.index('<body>')+6:s.index('</body>')];js=re.search(r'<script>(.*)</script>',body,re.S).group(1);shell=re.sub(r'<script>.*</script>','',body,flags=re.S).strip()
assert '__' not in re.sub(r'__proto__','',re.sub(r'\s','',re.sub(r'__tw\w+','',js))) or print('left',re.findall(r'__[A-Z]+__',js))
open(D+'tw/academy.css','w').write('/* TradeWise front page + Academy */\n'+css.strip()+'\n')
open(D+'tw/academy.js','w').write('/* TradeWise front page + Academy. Built from lessons and real XAUUSD history. */\n'+js.strip()+'\n')
og=lambda u,t,d:f'<link rel="canonical" href="{u}"><meta property="og:type" content="website"><meta property="og:site_name" content="TradeWise"><meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:url" content="{u}"><meta property="og:image" content="https://jointradewise.com/og-cover.jpg"><meta name="twitter:card" content="summary_large_image">'
old=open(D+'home-en.html').read();ld=json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',old,re.S).group(1))
pre=json.load(open('pre.json')) if os.path.exists('pre.json') else {'home':['',''],'academy':['',''],'faq':[],'les':[]}
ld['@graph'].append({"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q[0],"acceptedAnswer":{"@type":"Answer","text":q[1]}} for q in pre['faq']]})
course={"@context":"https://schema.org","@type":"Course","name":"TradeWise Academy","url":"https://jointradewise.com/academy","description":"A free trading course in 15 lessons: read price, find a location, control risk, plan the trade and think in probabilities.","isAccessibleForFree":True,"provider":{"@type":"Organization","name":"TradeWise","url":"https://jointradewise.com/"},"offers":{"@type":"Offer","price":"0","priceCurrency":"USD","category":"Free"},"hasCourseInstance":{"@type":"CourseInstance","courseMode":"online","courseWorkload":"PT3H"},"hasPart":[{"@type":"LearningResource","name":x} for x in pre['les']]}
P={'home-new.html':('home','TradeWise: Learn to Trade by Practising Decisions','Free trading academy: 15 step-by-step lessons, chart drills on real gold prices with a decision score, a replay simulator and calculators. No signals, no hype.','https://jointradewise.com/',ld,''),
'academy.html':('academy','TradeWise Academy: Free Trading Course, Step by Step','A free trading course in 15 lessons, with worked examples, questions that explain every answer, scored chart drills on real gold prices and a trader profile.','https://jointradewise.com/academy',course,' data-tw-app="academy"')}
for f,(k,t,d,u,l,at) in P.items():
    b=shell.replace('<main id="app" aria-live="off"></main>','<main id="app" aria-live="off">'+pre[k][0]+'</main>').replace('<footer id="ft"></footer>','<footer id="ft">'+pre[k][1]+'</footer>')
    open(D+f,'w').write(f'''<!DOCTYPE html>
<html lang="en" data-theme="dark"{at}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{t}</title><meta name="description" content="{d}"><meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1"><meta name="theme-color" content="#000000"><link rel="icon" href="/assets/logo.svg">{og(u,t,d)}
<script>try{{var l=(new URLSearchParams(location.search).get("lang"))||localStorage.getItem("tw_lang")||(document.cookie.match(/(?:^|; )tw_lang=([^;]+)/)||[])[1]||(navigator.languages||[navigator.language])[0]||"en";if(l.toLowerCase().indexOf("en")!==0||(location.hash.length>1)){{document.documentElement.classList.add("tw-w");setTimeout(function(){{document.documentElement.classList.remove("tw-w")}},3000)}}}}catch(e){{}}</script>
<link rel="stylesheet" href="/tw/gf?family=Be+Vietnam+Pro:wght@500;600;700&family=Inter:wght@400;500;600&display=swap"><link rel="stylesheet" href="/tw/bar.css?v={VER}"><link rel="stylesheet" href="/tw/academy.css?v={VER}">
<script type="application/ld+json">{json.dumps(l,ensure_ascii=False)}</script></head><body>
{b}
<script src="/tw/bar.js?v={VER}" defer></script><script>try{{var h=localStorage.getItem("tw-lang"),s=localStorage.getItem("tw_lang");if(h&&h!==localStorage.getItem("tw_hl")){{localStorage.setItem("tw_hl",h);if(h==="vi"&&s!=="vi"||h==="en"&&s==="vi")localStorage.setItem("tw_lang",h)}}}}catch(e){{}}</script><script src="/tw/tw3d.js?v={VER}" defer></script><script src="/tw/academy.js?v={VER}" defer></script>
</body></html>
''')
print('built',{f:os.path.getsize(D+f) for f in P},os.path.getsize(D+'tw/academy.js'))
