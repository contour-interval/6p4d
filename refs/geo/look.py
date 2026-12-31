import json,math,io,requests,numpy as np
from collections import Counter
from PIL import Image,ImageDraw
L=lambda n:json.load(open(n+'.json'))
i,w,l,r,b=map(L,['infra','water','landuse','roads','buildings'])
for n,D in[('infra',i),('water',w),('landuse',l),('roads',r)]:print(n,Counter((d.get('subtype'),d['class']) for d in D).most_common(18))
print(Counter(tuple(d['src']) for d in b).most_common(5),Counter(d['class'] for d in b).most_common(12))
for d in i+l+b:
    if d['names'] and any(k in d['names'].lower() for k in['airport','henderson','terminal','runway','police','hangar','tower']):print(d.get('subtype'),d['class'],d['names'],d['geometry']['type'],np.array(d['geometry']['coordinates'][0] if d['geometry']['type']=='Polygon' else d['geometry']['coordinates']).reshape(-1)[:4])
for d in i:
    if d['class'] in('runway','taxiway','apron','airport','control_tower','helipad','airport_gate','terminal'):print(d['class'],d['names'],d['geometry']['type'],[ [round(q,5) for q in p] for p in (d['geometry']['coordinates'][0] if d['geometry']['type']=='Polygon' else d['geometry']['coordinates'])][:6])
