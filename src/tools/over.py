# our aircraft drawn from where each photo was taken, with the photo's outline in red; and the photo beside it with the same lines
import json,subprocess,sys;from PIL import Image,ImageDraw
from fit import SIZE
S='scratch/';C=json.load(open(S+'cams.json'));T=json.load(open(S+'tools/trace.json'));K=2
BOX=dict(n2=(125,560,1145,895),mombasa=(425,130,1245,550),gulf=(240,240,1230,625),essex11=(60,130,560,460));ROT=dict(n2=(1.45,.55),mombasa=(1.1,.3),gulf=(1.2,.2),essex11=(1.2,.2))
names=sys.argv[1:] or list(T);V={n:dict(w=SIZE[n][0]*K,h=SIZE[n][1]*K,size=SIZE[n],cam=C[n],rot=ROT[n][0],trot=ROT[n][1]) for n in names};json.dump(V,open('ov.json','w'));print(subprocess.run(['node','sheet.cjs','hueyMesh',S+'o/v_','ov.json'],capture_output=True,text=True).stdout)
for n in names:
    b=[v*K for v in BOX[n]];r=Image.open(S+f'o/v_{n}.png').convert('RGB');p=Image.open(S+f'ref/{n}.jpg').convert('RGB').resize(r.size,3)
    for m in(r,p):
        d=ImageDraw.Draw(m)
        for L in T.get(n,[]):d.line([(x*K,y*K) for x,y in L],fill=(235,0,0),width=3,joint='curve')
    r=r.crop(b);p=p.crop(b);o=Image.new('RGB',(r.size[0],r.size[1]*2+6),(255,255,255));o.paste(p,(0,0));o.paste(r,(0,r.size[1]+6));o.save(S+f'o/w_{n}.png')
