"""Add the black/white light-dark theme to every page of the main site (idempotent).

- tw.css: theme variables for light and dark, hard-coded whites replaced by variables, dark overrides.
- every .html page: a tiny head script that applies the saved theme before first paint and flips
  TradingView embeds to their dark theme, plus the same colour replacements inside page <style> blocks.
Run: python3 -I tools/theme_site.py
"""
import os, re, sys

SITE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'site')
MARK = '/*tw-theme*/'
HEAD = ('<script>' + MARK + '(function(){var d=document.documentElement,t;try{t=localStorage.getItem("tw-theme")}catch(e){}'
        'if(t!=="dark"&&t!=="light")t="light";d.dataset.theme=t;'
        'window.TW_TH=function(){return d.dataset.theme==="dark"?"dark":"light"};'
        'if(t==="dark"&&window.MutationObserver){var o=new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){'
        'if(n.tagName==="SCRIPT"&&/tradingview\\.com\\/external-embedding/.test(n.src||"")&&n.textContent)'
        'n.textContent=n.textContent.replace(/"colorTheme":\\s*"light"/g,\'"colorTheme": "dark"\')})})});'
        'o.observe(d,{childList:true,subtree:true});document.addEventListener("DOMContentLoaded",function(){o.disconnect()})}})()</script>')

REPL = [
    (r'background:#fff(?![0-9a-fA-F])', 'background:var(--card)'),
    (r'background: #fff(?![0-9a-fA-F])', 'background:var(--card)'),
    (r'background:#ffffff(?![0-9a-fA-F])', 'background:var(--card)'),
    (r'background:#(?:fcfcfb|fafaf8|fbfaf6|fafafa)(?![0-9a-fA-F])', 'background:var(--card2)'),
    (r'background:#(?:f6f4ef|f4f4f1|f3f2ee)(?![0-9a-fA-F])', 'background:var(--cream)'),
    (r'background:var\(--ink\);color:#fff', 'background:var(--ink);color:var(--bg)'),
    (r"colorTheme:'light'", 'colorTheme:(window.TW_TH?TW_TH():"light")'),
]

DARK_CSS = MARK + '''
:root{--card:#fff;--card2:#fcfcfb;--cream:#f6f4ef;color-scheme:light}
html[data-theme=dark]{color-scheme:dark;--bg:#000;--paper:#0a0a0a;--card:#0e0e0e;--card2:#121212;--cream:#141414;--ink:#f4f4f4;--ink2:#d2d2d2;--mute:#9b9b9b;--line:#222;--line2:#2f2f2f;--upbg:#0b2420;--downbg:#2a0f13;--sh:0 1px 2px rgba(0,0,0,.6),0 8px 24px -8px rgba(0,0,0,.7);--sh2:0 30px 80px -30px rgba(0,0,0,.9)}
html[data-theme=dark] body{background:var(--bg);color:var(--ink)}
html[data-theme=dark] .bg-paper{background:var(--paper)}
html[data-theme=dark] .nav{background:rgba(0,0,0,.86)!important;border-color:var(--line)}
html[data-theme=dark] .price.feat{background:#161616;color:var(--ink);border-color:#3a3a3a}
html[data-theme=dark] .price.feat .btn-dark,html[data-theme=dark] .price.feat .sale-tag{background:var(--ink);color:#000}
html[data-theme=dark] .scta{background:rgba(20,20,20,.94);border:1px solid #333}
html[data-theme=dark] .scta .btn{background:var(--ink);color:#000}
html[data-theme=dark] .btn-dark{color:#000;box-shadow:none}
html[data-theme=dark] .prose .callout{border-left-color:#bdbdbd}
html[data-theme=dark] img.inv,html[data-theme=dark] .logo img{filter:invert(1)}
html[data-theme=dark] input,html[data-theme=dark] select,html[data-theme=dark] textarea{background:var(--card);color:var(--ink);border-color:var(--line2)}
html[data-theme=dark] .tradingview-widget-container{background:var(--card)!important}
html[data-theme=dark] .cap-f input[type=email]{border-color:#3a3a3a}
.thm{width:34px;height:34px;display:inline-grid;place-items:center;border:1px solid var(--line2);border-radius:10px;background:var(--card);color:var(--ink);flex:none}
.thm:hover{border-color:var(--ink)}.thm svg{width:16px;height:16px}
.thm .sun{display:none}html[data-theme=dark] .thm .sun{display:block}html[data-theme=dark] .thm .moon{display:none}
.nav-free{background:var(--ink)!important;color:var(--bg)!important}
'''


def sub_all(s):
    for a, b in REPL:
        s = re.sub(a, b, s)
    return s


def main():
    css = os.path.join(SITE, 'assets', 'tw.css')
    c = open(css, encoding='utf-8').read()
    if MARK not in c:
        c = sub_all(c)
        # theme block goes right after the :root block so the dark variables win
        i = c.index(':root{')
        j = c.index('}', i) + 1
        c = c[:j] + '\n' + DARK_CSS + c[j:]
        open(css, 'w', encoding='utf-8').write(c)
    js = os.path.join(SITE, 'assets', 'tw.js')
    t = open(js, encoding='utf-8').read()
    t2 = sub_all(t)
    if t2 != t:
        open(js, 'w', encoding='utf-8').write(t2)
    n = 0
    for root, _, files in os.walk(SITE):
        if os.sep + 'backtest' in root:
            continue
        for f in files:
            if not f.endswith('.html'):
                continue
            p = os.path.join(root, f)
            h = open(p, encoding='utf-8').read()
            o = h
            if MARK not in h:
                m = re.search(r'<meta charset="utf-8">', h, re.I)
                if not m:
                    m = re.search(r'<head>', h, re.I)
                h = h[:m.end()] + HEAD + h[m.end():]
            h = sub_all(h)
            if h != o:
                open(p, 'w', encoding='utf-8').write(h)
                n += 1
    print('pages updated:', n)


main()
