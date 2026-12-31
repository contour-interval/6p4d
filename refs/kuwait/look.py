import json,numpy as np,math
from collections import Counter
from PIL import Image,ImageDraw
from scipy.ndimage import median_filter
L=lambda n:json.load(open(n+'.json'))
i,w,l,r=map(L,['infra','water','landuse','roads'])
for n,D in[('infra',i),('water',w),('landuse',l),('roads',r)]:print(n,Counter((d.get('subtype'),d['class']) for d in D).most_common(26))
for d in l+i:
    if d['names'] and (d['class'] in('industrial','military','cemetery') or d.get('subtype') in('military','developed','airport')): print(d.get('subtype'),d['class'],d['names'],[round(v,3) for v in np.array(__import__('shapely.geometry',fromlist=['shape']).shape(d['geometry']).centroid.coords[0])])
E=np.load('ele.npy');z=12
h=median_filter(E,7);print(np.percentile(E,[0,.1,1,50,99,99.9,100]),h.min(),h.max())
B=(47.80,28.80,48.32,29.20);W=2000;K=W/(B[2]-B[0]);Hh=int((B[3]-B[1])*K/math.cos(math.radians(29)));q=lambda c:((c[0]-B[0])*K,(B[3]-c[1])/(B[3]-B[1])*Hh)
n=2**z;lo=np.linspace(B[0],B[2],W);la=np.linspace(B[3],B[1],Hh);cx=((lo+180)/360*n-2591)*256;cy=((1-np.arcsinh(np.tan(np.radians(la)))/np.pi)/2*n-1700)*256
G=h[np.clip(cy.astype(int),0,1535)][:,np.clip(cx.astype(int),0,2047)];im=np.stack([np.clip(60+G*1.3,0,255)]*3,-1).astype(np.uint8);im=Image.fromarray(im);D=ImageDraw.Draw(im)
from shapely.geometry import shape
def draw(d,c,w=1):
    g=d['geometry'];t=g['type'];a=g['coordinates']
    if t=='LineString':D.line([q(p) for p in a],fill=c,width=w)
    if t=='Point':x,y=q(a);D.ellipse((x-2,y-2,x+2,y+2),fill=c)
    for P in([a] if t=='Polygon' else a if t=='MultiPolygon' else []):D.line([q(p) for p in P[0]],fill=c,width=w)
for d in w:draw(d,(60,120,255),2)
for d in r:draw(d,{'motorway':(255,220,0),'trunk':(255,180,0),'primary':(255,140,0),'track':(90,70,40)}.get(d['class'],(130,110,60)),2 if d['class'] in('motorway','trunk','primary') else 1)
cl={'pipeline':(200,80,200),'storage_tank':(255,255,255),'petroleum_well':(255,0,0)}
for d in i:
    if d['class'] in cl:draw(d,cl[d['class']],1)
for d in l:
    if d['class'] in('industrial','military'):draw(d,(0,255,120),2)
im.save('../o/kmap.png');print(im.size)
