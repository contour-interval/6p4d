# a metre grid over the straight views: gridf.py view x0 x1 y0 y1 scale out ; coordinates in metres: along from the nose tip, height above the lowest point, side
import sys
from PIL import Image,ImageDraw
n,x0,x1,y0,y1,k,out=sys.argv[1],*map(float,sys.argv[2:7]),sys.argv[7]
S=115.3;m=Image.open(f'reff/{n}.jpg').convert('RGB')
O={'side':(33,911,1,-1),'top':(34,752,1,1),'front':(960,911,1,-1)}[n]
P=lambda x,y:(O[0]+x*S,O[1]+O[3]*y*S)
a=P(x0,y0);b=P(x1,y1);B=[min(a[0],b[0]),min(a[1],b[1]),max(a[0],b[0]),max(a[1],b[1])]
q=m.crop([int(v) for v in B]).resize((int((B[2]-B[0])*k),int((B[3]-B[1])*k)),3);d=ImageDraw.Draw(q)
st=.25 if k>=2 else .5
i=int(x0/st)
while i*st<=x1:
    X=(P(i*st,0)[0]-B[0])*k;w=abs(i*st%1)<.01;d.line([(X,0),(X,q.size[1])],fill=(255,60,60) if w else (150,200,255));w and d.text((X+2,2),f'{i*st:g}',fill=(255,0,0));i+=1
i=int(min(y0,y1)/st)
while i*st<=max(y0,y1):
    Y=(P(0,i*st)[1]-B[1])*k;w=abs(i*st%1)<.01;d.line([(0,Y),(q.size[0],Y)],fill=(255,60,60) if w else (150,200,255));w and d.text((2,Y+2),f'{i*st:g}',fill=(255,0,0));i+=1
q.save(out)
