# makes the game's Kuwait from the map data. Local metres: origin in the north-east of the Burgan field, x = north, z = east (the game flies in from the Gulf, along minus z)
import json,math,base64,numpy as np
from shapely.geometry import shape,LineString,Point,box
from shapely.ops import unary_union,transform
from shapely.prepared import prep
from scipy.ndimage import median_filter,gaussian_filter as gf,map_coordinates as mc
L=lambda n:json.load(open(n+'.json'))
I,W,U,R=map(L,['infra','water','landuse','roads'])
LO,LA=47.80+850/2000*.52,29.20-885/1759*.40;KX,KZ=111320*math.cos(math.radians(LA)),110850;print('origin',LO,LA)
P=lambda lo,la:((la-LA)*KZ,(lo-LO)*KX);T=lambda g:transform(lambda x,y,z=None:((np.asarray(y)-LA)*KZ,(np.asarray(x)-LO)*KX),g)
# heights: zoom 12 tiles, spikes taken out, smoothed
E=median_filter(np.load('ele.npy'),9);E=gf(np.clip(E,0,300),5);n=2**12
CS,N,M,X0,Z0=200,131,151,-13000,-12000
XX,ZZ=np.meshgrid(X0+np.arange(N)*CS,Z0+np.arange(M)*CS);lo,la=LO+ZZ/KX,LA+XX/KZ
H=mc(E,[(((1-np.arcsinh(np.tan(np.radians(la)))/np.pi)/2*n-1700)*256-.5),(((lo+180)/360*n-2591)*256-.5)],order=1,mode='nearest')
f=lambda x,z:round(float(H[int((z-Z0)/CS),int((x-X0)/CS)]),1);print('heights along the way in',[(z,f(200,z)) for z in range(14000,-7000,-1000)],'across the ridge',[(x,f(x,5000)) for x in range(-8000,9000,2000)])
# the shore: going east from inland, where the sea starts
sea=unary_union([T(shape(w['geometry'])).buffer(0) for w in W if w['class']=='ocean' and 'Polygon' in w['geometry']['type']]);print('sea',sea.geom_type,sea.bounds)
SX0,SD,SN=-14000,100,281;sh=[]
for i in range(SN):
    q=LineString([(SX0+i*SD,4000),(SX0+i*SD,34000)]).intersection(sea);sh.append(q.bounds[1] if not q.is_empty else np.nan)
sh=np.array(sh);k=np.arange(SN);sh=np.interp(k,k[~np.isnan(sh)],sh[~np.isnan(sh)]);sh=gf(median_filter(sh,7),1);print('shore',[(SX0+i*SD,int(sh[i])) for i in range(0,SN,20)])
shz=lambda x:np.interp(x,SX0+k*SD,sh)
# post-1991 or not known to be older: leave out. Camp Arifjan and the other camps, the Mina Abdullah storage yards, the new industrial blocks west of the coast road, new towns
new=unary_union([T(shape(u['geometry'])).buffer(60) for u in U if u['class']=='military' or u['class'] in('industrial','construction','greenfield') and 'Polygon' in u['geometry']['type'] and shape(u['geometry']).centroid.x>48.04 and shape(u['geometry']).centroid.x<48.137 and shape(u['geometry']).centroid.y<29.045]);new=new.buffer(0)
dom=box(-13000,-12000,13000,19000);WD={'motorway':14,'trunk':12,'primary':9,'secondary':7,'tertiary':6,'unclassified':5,'track':4};rd=[];ln={}
res=unary_union([T(shape(u['geometry'])).buffer(30) for u in U if u['class']=='residential' and 'Polygon' in u['geometry']['type']])
for r in R:
    c=r['class']
    if c not in WD or r['geometry']['type']!='LineString':continue
    g=T(shape(r['geometry'])).intersection(dom)
    if WD[c]<8:g=g.difference(new)
    for q in getattr(g,'geoms',[g]):
        if q.geom_type!='LineString' or q.length<120:continue
        ln[c]=ln.get(c,0)+q.length;rd.append([WD[c],[[round(x/2),round(z/2)] for x,z in q.simplify(9).coords]])
print('roads',len(rd),{k:int(v/1000) for k,v in ln.items()},'km')
tk=[]
for i in I:
    if i['class']!='storage_tank':continue
    g=T(shape(i['geometry']));c=g.centroid;r=math.sqrt(g.area/math.pi) if g.area else 6
    if r<5 or not dom.contains(c) or new.contains(c):continue
    tk.append([round(c.x),round(c.y),round(r)])
print('tanks',len(tk),'field',[t for t in tk if abs(t[0])<4200 and abs(t[1])<4200])
pipe=[[[round(x/2),round(z/2)] for x,z in q.simplify(9).coords] for i in I if i['class']=='pipeline' for q in getattr(T(shape(i['geometry'])).intersection(dom),'geoms',[T(shape(i['geometry'])).intersection(dom)]) if q.geom_type=='LineString' and q.length>150 and q.centroid.y<shz(q.centroid.x)]
def polys(sel,t):
    o=[]
    for u in U:
        if not sel(u) or 'Polygon' not in u['geometry']['type']:continue
        g=T(shape(u['geometry'])).buffer(0).intersection(dom)
        for q in getattr(g,'geoms',[g]):
            if q.geom_type=='Polygon' and q.area>2e4:o.append([[round(x/2),round(z/2)] for x,z in q.simplify(t).exterior.coords])
    return o
town=polys(lambda u:u['class']=='residential' and shape(u['geometry']).centroid.y>29.04,15)
cx=lambda u:shape(u['geometry']).centroid
ref=polys(lambda u:u['class'] in('industrial','works') and cx(u).x>48.12 and cx(u).y>28.985 and not new.contains(T(cx(u))),12)
print('town',len(town),'refinery',[ (len(p),p[0]) for p in ref],'pipes',len(pipe))
b=lambda a:base64.b64encode(a.tobytes()).decode()
G=dict(cs=CS,n=N,m=M,x0=X0,z0=Z0,h=b(np.round((np.maximum(H,0)+20)*50).astype('<u2')),sx=SX0,sd=SD,shore=[int(v) for v in sh],roads=rd,pipes=pipe,tanks=tk,town=town,ref=ref)
s='// Kuwait from the Gulf to the Burgan field. Roads, tanks, pipelines and coast (c) OpenStreetMap contributors, by way of Overture Maps, ODbL. Heights: Mapzen terrain tiles. Baked by refs/kuwait/bake.py. x is north, z is east\nconst KGEO='+json.dumps(G,separators=(',',':'))+';\n';open('kgeo.js','w').write(s);print({k:len(json.dumps(v)) for k,v in G.items()},len(s))
