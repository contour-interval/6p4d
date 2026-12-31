# makes the game's Guadalcanal from the map data. Local metres: origin at the middle of the runway, x = west, z = north (the game looks south along minus z)
import json,math,base64,sys,numpy as np
from shapely.geometry import shape,Polygon,LineString,box,Point
from shapely.ops import unary_union
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf,map_coordinates as mc
L=lambda n:json.load(open('geo/'+n+'.json'))
I,B,R,Wt=L('infra'),L('buildings'),L('roads'),L('water')
run=[i for i in I if i['class']=='runway'][0]['geometry']['coordinates'];a,b=run[0],run[-1];LO,LA=(a[0]+b[0])/2,(a[1]+b[1])/2;KX,KZ=111320*math.cos(math.radians(LA)),110600
P=lambda c:(-(c[0]-LO)*KX,(c[1]-LA)*KZ)
A_,B_=P(a),P(b);print('runway',A_,B_,'len',math.dist(A_,B_),'centre',LO,LA)
N,CS=512,28;X0,Z0=-N*CS/2,-10300
def ras(polys,n=N,cs=CS,ss=4):
    im=Image.new('L',(n*ss,n*ss));d=ImageDraw.Draw(im)
    for p,v in polys:
        d.polygon([((x-X0)/cs*ss,(z-Z0)/cs*ss) for x,z in p],fill=v)
    return im
def geoms(G):
    g=G['geometry'];t=g['type'];c=g['coordinates']
    return [c] if t=='Polygon' else c if t=='MultiPolygon' else []

loc=lambda ring:[P(c) for c in ring]
sea=[(loc(p[0]),255) for w in Wt if w['class']=='ocean' for p in geoms(w)]+[(loc(h),0) for w in Wt if w['class']=='ocean' for p in geoms(w) for h in p[1:]]
seaM=np.asarray(ras(sea))>127
# rivers: the mapped banks, and the thin ones by their middle lines
riv=[(loc(p[0]),255) for w in Wt if w['class'] in('river','water','pond','reservoir') for p in geoms(w)]
for w in Wt:
    if w['class'] in('river','stream') and w['geometry']['type']=='LineString':
        g=LineString(loc(w['geometry']['coordinates'])).buffer(9 if w['class']=='river' else 1.6)
        for q in ([g] if g.geom_type=='Polygon' else g.geoms):riv.append((list(q.exterior.coords),255))
rivM=np.asarray(ras(riv))>127
ss=4;c2=CS/ss;d=np.where(seaM,-edt(seaM),edt(~seaM))*c2;d=d.reshape(N,ss,N,ss).mean((1,3));sdf=np.clip(np.round(d/4)+128,0,255).astype(np.uint8)
# height, from the zoom 13 tiles, smoothed, on 56 m squares; and a coarse sheet of everything
E=np.load('geo/ele.npy');n13=2**13;tx=lambda lo:((lo+180)/360*n13-7735)*256;ty=lambda la:((1-np.arcsinh(np.tan(np.radians(la)))/np.pi)/2*n13-4309)*256
def ele(cs,n,x0,z0,m,sig):
    g=gf(E,sig);x=x0+np.arange(n)*cs;z=z0+np.arange(m)*cs;XX,ZZ=np.meshgrid(x,z);lo=LO-XX/KX;la=LA+ZZ/KZ
    return mc(g,[ty(la)-.5,tx(lo)-.5],order=1,mode='nearest')
H1=ele(56,257,X0,Z0,257,1.3);H2=ele(300,97,-15000,-14700,76,6)
print('H near runway',[round(float(H1[int((z-Z0)/56),int((x-X0)/56)]),1) for x,z in[(0,0),(1000,-400),(-1000,400),(0,-500),(0,600),(0,1200),(0,1800)]],H1.min(),H1.max(),H2.max())
# woods
wc=np.load('geo/wc.npy');print('wc',wc.shape)
x=X0+(np.arange(N)+.5)*CS;z=Z0+(np.arange(N)+.5)*CS;XX,ZZ=np.meshgrid(x,z);lo=LO-XX/KX;la=LA+ZZ/KZ;h,w=wc.shape;ci=np.clip(((lo-159.92)/(160.19-159.92)*w).astype(int),0,w-1);ri=np.clip(((-9.36-la)/.2*h).astype(int),0,h-1);C=wc[ri,ci]
tree=np.zeros((N,N))
for a_ in(-1,0,1):
    for b_ in(-1,0,1):tree+=(wc[np.clip(ri+a_,0,h-1),np.clip(ci+b_,0,w-1)]==10)
cls=np.where(tree>=5,1,np.where((C==60)|(C==50),2,np.where((C==20)|(C==40)|(C==90),3,0))).astype(np.uint8);print('classes',np.bincount(cls.ravel()))
# buildings within 5.2 km of the runway, as turned boxes
out=[];airside=0
for b_ in B:
    for p in geoms(b_):
        g=Polygon(loc(p[0]))
        if not g.is_valid or g.area<14:continue
        c=g.centroid;r=math.hypot(c.x,c.y)
        if r>5200:continue
        m=g.minimum_rotated_rectangle
        if m.geom_type!='Polygon':continue
        q=list(m.exterior.coords);e1,e2=(q[1][0]-q[0][0],q[1][1]-q[0][1]),(q[2][0]-q[1][0],q[2][1]-q[1][1]);l1,l2=math.hypot(*e1),math.hypot(*e2)
        if l1<l2:e1,l1,l2=e2,l2,l1
        an=math.atan2(e1[1],e1[0])%math.pi;hh=b_['height'] or (b_['num_floors'] or 0)*3.2 or (7.5 if g.area>900 else 5 if g.area>250 else 3.2)
        out.append((c.x,c.y,min(l1,127),min(l2,127),an,min(hh,60),b_['names'],b_['class'],g.area/m.area))
out.sort(key=lambda o:-o[2]*o[3]);print('buildings',len(out),'big',[ (round(o[0]),round(o[1]),round(o[2]),round(o[3]),o[6],o[7]) for o in out[:14]])
near=[o for o in out if abs(o[0])<1600 and abs(o[1])<900];print('near the airfield',len(near))
for o in out:
    if o[6] and any(k in o[6].lower() for k in('airport','terminal','tower','hangar','airline','honiara','police')):print(o[6],[round(v,1) for v in o[:6]])
bb=np.zeros(len(out)*5+0,dtype=np.int16).reshape(-1,5) if 0 else None
bi=np.array([[round(o[0]*4),round(o[1]*4)] for o in out],np.int16);bu=np.array([[min(255,round(o[2]*2)),min(255,round(o[3]*2)),int(o[4]/math.pi*255.99),round(o[5]*4)] for o in out],np.uint8)
def simp(ls,t):
    return [[round(x),round(z)] for x,z in ls.simplify(t).coords]
rd=[]
dom=box(X0,Z0,X0+N*CS,Z0+N*CS)
W={'motorway':9,'trunk':9,'primary':8,'secondary':7,'tertiary':6,'residential':4.5,'unclassified':4.5,'service':4,'track':3}
for r in R:
    if r['class'] not in W or r['geometry']['type']!='LineString':continue
    g=LineString(loc(r['geometry']['coordinates'])).intersection(dom)
    for q in([g] if g.geom_type=='LineString' else getattr(g,'geoms',[])):
        if q.is_empty or q.geom_type!='LineString' or q.length<30:continue
        if q.distance(Point(0,0))>5500 and W[r['class']]<6:continue
        rd.append([W[r['class']],simp(q,2.5)])
tw=[[simp(LineString(loc(i['geometry']['coordinates'])),.8)] for i in I if i['class']=='taxiway'];ap=[[ [round(x,1),round(z,1)] for x,z in loc(i['geometry']['coordinates'][0])] for i in I if i['class']=='apron']
tk=[[round(v) for v in P(np.array(i['geometry']['coordinates'][0]).mean(0) if i['geometry']['type']=='Polygon' else i['geometry']['coordinates'])] for i in I if i['class']=='storage_tank'];print('tanks',tk[:30]);print('aprons',ap,'taxi',[t[0][:2] for t in tw][:30])
rv=[]
for p,_ in riv:
    g=Polygon(p)
    if not g.is_valid:g=g.buffer(0)
    g=g.intersection(dom)
    for q in([g] if g.geom_type=='Polygon' else getattr(g,'geoms',[])):
        if q.geom_type=='Polygon' and q.area>300:rv.append([[round(x),round(z)] for x,z in q.simplify(2).exterior.coords])
b6=lambda a:base64.b64encode(a.tobytes()).decode()
cp=np.zeros(N*N//4,np.uint8);f=cls.ravel()
for k in range(4):cp|=f[k::4]<<(2*k)
rm=(np.asarray(Image.fromarray((rivM*255).astype(np.uint8)).resize((N,N),Image.BOX))>90);rb=np.packbits(rm.ravel(),bitorder='little')
G=dict(n=N,cs=CS,x0=X0,z0=Z0,run=[A_,B_],sdf=b6(sdf),cls=b6(cp),riv=b6(rb),h1=b6(np.round(H1*10).astype(np.int16)),h2=b6(np.round(H2).astype(np.int16)),bi=b6(bi),bu=b6(bu),roads=rd,taxi=[t[0] for t in tw],apron=ap,rivers=rv,tanks=tk)
s='// Guadalcanal round Honiara airport. Buildings, roads, coast and rivers (c) OpenStreetMap contributors, by way of Overture Maps, ODbL. Land cover: ESA WorldCover 2021, CC BY 4.0. Heights: Mapzen terrain tiles.\nconst GEO='+json.dumps(G,separators=(',',':'))+';\n';open('geo/geo.js','w').write(s);print({k:len(json.dumps(v)) for k,v in G.items()},len(s))
im=np.zeros((N,N,3),np.uint8);im[cls==0]=(120,140,70);im[cls==1]=(30,70,30);im[cls==2]=(170,160,140);im[cls==3]=(100,120,80);im[rm]=(80,80,40);im[d<0]=(30,60,120);im=Image.fromarray(im).resize((1536,1536),0);D=ImageDraw.Draw(im);q=lambda x,z:((x-X0)/CS*3,(z-Z0)/CS*3)
for wd,l in rd:D.line([q(*p) for p in l],fill=(220,200,160))
for o in out:D.point(q(o[0],o[1]),fill=(255,60,60))
D.line([q(*A_),q(*B_)],fill=(255,255,255),width=5);im.transpose(Image.FLIP_TOP_BOTTOM).crop((0,0,1536,1200)).save('o/geo.png')
