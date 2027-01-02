"""Reads KTMB's ETS timetable PDFs into ets.json. python3 atlas/source/ets.py south.pdf north.pdf"""
import re,sys,json,subprocess,html
out=[]
for f in sys.argv[1:]:
    x=subprocess.run(['pdftotext','-bbox',f,'-'],capture_output=True,text=True).stdout
    W=[((float(a)+float(c))/2,(float(b)+float(d))/2,html.unescape(t)) for a,b,c,d,t in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>',x)]
    heads=[w for w in W if re.fullmatch(r'E[PG]\d{4}',w[2])]
    ys=sorted({round(w[1]) for w in heads}); rows=[]
    for y in ys:
        if not rows or y-rows[-1]>6: rows.append(y)
    for k,y in enumerate(rows):
        H=sorted(w for w in heads if abs(w[1]-y)<6); end=rows[k+1]-25 if k+1<len(rows) else 1e9
        ticks=[w for w in W if w[2]=='√' and y-40<w[1]<y]; ty=sorted({round(t[1]) for t in ticks})
        runs=[dict(no=h[2],x=h[0],stops=[]) for h in H]
        for r in runs:
            t=min(ticks,key=lambda t:abs(t[0]-r['x'])); r['wk']=int(t[1]>sum(ty)/len(ty)) if ty[-1]-ty[0]>4 else 0
        gap=min(b[0]-a[0] for a,b in zip(H,H[1:]))
        left=H[0][0]-gap*.6
        for w in sorted((w for w in W if re.fullmatch(r'\d\d:\d\d',w[2]) and y<w[1]<end),key=lambda w:w[1]):
            r=min(runs,key=lambda r:abs(r['x']-w[0])); assert abs(r['x']-w[0])<gap*.45,(f,w,r['no'])
            name=' '.join(v[2] for v in sorted(v for v in W if v[0]<left and abs(v[1]-w[1])<3 and re.fullmatch(r"[A-Z/-]+",v[2])))
            assert name,(w,r['no']); r['stops'].append([name,w[2]])
        out+= [{k:v for k,v in r.items() if k!='x'} for r in runs]
json.dump(out,open('atlas/source/ets.json','w'),separators=(',',':'))
print(len(out),'trains',sum(len(r['stops']) for r in out),'times; Fri to Sun only:',[r['no'] for r in out if r['wk']])
for r in out: 
    if r['no'] in('EP9235','EP9523','EG9562','EP9238'): print(r)
