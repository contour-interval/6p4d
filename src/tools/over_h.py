# our aircraft drawn from where each photo was taken, with the photo's outline in red; and the photo beside it with the same lines
import json,subprocess,sys;from PIL import Image,ImageDraw
from back_h import SIZE
S='scratch/';C=json.load(open(S+'cams_h.json'));T=json.load(open(S+'tools/trace_h.json'));KK=dict(vic1=1)
BOX=dict(vic1=(265,725,800,895),side87=(320,200,1090,465),nassau90=(290,160,780,375),fly=(20,40,1260,690),form513=(20,980,1280,1590),mk246=(370,235,1190,560),afsoc=(60,60,1250,690));NZ=dict(vic1=.5,side87=.3,nassau90=1.35,mk246=1.0)
names=sys.argv[1:] or list(T);V={'zz':dict(w=64,h=64,fov=30,eye=[-9,3,-9],look=[0,2,0])}|{n:dict(w=SIZE[n][0]*KK.get(n,2),h=SIZE[n][1]*KK.get(n,2),size=SIZE[n],cam=C[n],hr=1,noz=NZ.get(n,0),gear=.24 if n in NZ else 0) for n in names};json.dump(V,open('ov.json','w'));print(subprocess.run(['node','sheet.cjs','harrierMesh',S+'o/v_','ov.json'],capture_output=True,text=True).stdout)
for n in names:
    K=KK.get(n,2);b=[v*K for v in BOX[n]];r=Image.open(S+f'o/v_{n}.png').convert('RGB');p=Image.open(S+f'ref/{n}.jpg').convert('RGB').resize(r.size,3)
    for m in(r,p):
        d=ImageDraw.Draw(m)
        for L in T.get(n,[]):d.line([(x*K,y*K) for x,y in L],fill=(235,0,0),width=3,joint='curve')
    r=r.crop(b);p=p.crop(b);o=Image.new('RGB',(r.size[0],r.size[1]*2+6),(255,255,255));o.paste(p,(0,0));o.paste(r,(0,r.size[1]+6));o.save(S+f'o/w_{n}.png')
