# red outline of the public domain three-view drawing, laid over our own render at the same scale
import json,subprocess,sys
from PIL import Image,ImageFilter,ImageDraw,ImageChops
import numpy as np
S='scratch/'
PPM=17.3;K=6 # drawing pixels per metre, enlargement
D=Image.open(S+'ref/d3v.png').convert('L')
V={'side':((250,205,560,300),(378.7,293.3)),'front':((335,55,435,155),(385.0,147.4)),'under':((90,20,190,335),(138.4,156.3))}
views={}
for n,((a,b,c,d),(ox,oy)) in V.items():
    w,h=(c-a)*K,(d-b)*K;l,r,t,bt=(a-ox)/PPM,(c-ox)/PPM,(oy-b)/PPM,(oy-d)/PPM
    if n=='side':v=dict(ortho=[l,r,bt,t],eye=[-30,0,0],look=[0,0,0])
    if n=='front':v=dict(ortho=[l,r,bt,t],eye=[0,0,-30],look=[0,0,0])
    if n=='under':v=dict(ortho=[l,r,bt,t],eye=[0,-30,0],look=[0,0,0],up=[0,0,-1],sun=[-5,-9,-4])
    views[n]=dict(v,w=w,h=h)
json.dump(views,open(S+'tools/v3.json','w'));print(subprocess.run(['node','sheet.cjs','hueyMesh',S+'o/d_','v3.json'],cwd=S+'tools',capture_output=True,text=True).stdout)
for n,((a,b,c,d),_) in V.items():
    im=D.crop((a,b,c,d)).resize(((c-a)*K,(d-b)*K),Image.LANCZOS);ink=im.point(lambda v:255 if v<150 else 0)
    f=ink.copy();ImageDraw.floodfill(f,(2,2),128);sil=f.point(lambda v:0 if v==128 else 255)
    solid=sil.filter(ImageFilter.MinFilter(13)).filter(ImageFilter.MaxFilter(13)) if n!='x' else sil
    e=ImageChops.subtract(sil.filter(ImageFilter.MaxFilter(5)),sil)
    o=Image.open(S+f'o/d_{n}.png').convert('RGB');red=Image.new('RGB',o.size,(230,0,0));o.paste(red,(0,0),e.convert('L'));o.save(S+f'o/x_{n}.png')
