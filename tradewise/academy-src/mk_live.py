import json,os,sys,re
D='/home/user/Phuqui888/tradewise/tw/'
rd=lambda p:dict(l.split('\t',1) for l in open(p,encoding='utf8').read().strip('\n').split('\n'))
b=rd('base.txt');b.update(rd('ext.txt'));en=json.load(open('en_live.json'));inv={v:k for k,v in b.items()}
FX=json.load(open('fixes.json'));al={k:v for k,v in FX.items() if isinstance(v,str)}
for k,v in al.items():inv.setdefault(k,inv[v])
miss=[t for t in en if t not in inv and t not in FX and any(c.isalpha() for c in t)];print('not in source:',miss)
out=0
for c in ['es','zh-CN','pt','fr','de','ru','id','ms','ja','ko','tr','ar','tl','hi','th','lo','km','my']:
    if not(os.path.exists(f'trsrc/{c}.txt') and os.path.exists(f'trsrc2/{c}.txt')):print('waiting',c);continue
    d=rd(f'trsrc/{c}.txt')
    if len(d)!=907:print('incomplete',c,len(d));continue
    d.update(rd(f'trsrc2/{c}.txt'));gap=[k for k in b if not d.get(k,'').strip()]
    if gap:print('gap',c,len(gap),gap[:5]);continue
    a=[FX[t][c] if t in FX and t not in al else d[inv[t]].rstrip() if t in inv and not t.endswith(' ') else d[inv[t]] if t in inv else t for t in en]
    json.dump(a,open(D+f'ac-{c.lower()}.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));out+=1
    if c=='zh-CN':
        sys.path.insert(0,'../occ/lib');from opencc import OpenCC
        f=OpenCC('s2twp');json.dump([f.convert(x).replace('賬','帳') for x in a],open(D+'ac-zh-tw.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));out+=1
print('languages written',out)
