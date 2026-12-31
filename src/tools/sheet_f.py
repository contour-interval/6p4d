import json,sys;from PIL import Image,ImageDraw,ImageFont,ImageChops,ImageFilter
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
T=json.load(open('tools/trace_f.json'))
B=dict(side=(10,470,1860,960),top=(10,110,1860,1400),front=(330,490,1590,930),a2a=(120,150,1820,680),gr159=(30,440,1750,1080),vland=(200,130,1700,1380))
N=dict(side='Straight side view (public domain)',top='Straight top view',front='Straight front view',a2a='In flight with VMFAT-501',gr159='On the ground, Patuxent River test aircraft',vland='First vertical landing test, from behind and below')
W=1000;R=[]
for n in B:
    P=Image.open(f'reff/{n}.jpg').convert('RGB');G=Image.open(f'o/s_{n}.png').convert('RGB');b=B[n];k=W/(b[2]-b[0]);h=int((b[3]-b[1])*k);L=T.get(n,[])
    if n in('side','top','front'):
        q=P.convert('L').point(lambda v:255 if v<246 else 0);e=ImageChops.subtract(q.filter(ImageFilter.MaxFilter(5)),q)
        P.paste((235,0,0),mask=e);G.paste((235,0,0),mask=e)
    c=[]
    for m in(P,G):
        m=m.crop(b).resize((W,h),1);d=ImageDraw.Draw(m)
        for l in L:d.line([((x-b[0])*k,(y-b[1])*k) for x,y in l],fill=(235,0,0),width=2)
        c.append(m)
    r=Image.new('RGB',(2*W+10,h+44),'white');r.paste(c[0],(0,40));r.paste(c[1],(W+10,40));ImageDraw.Draw(r).text((8,8),N[n],fill='black',font=F(20));R.append(r)
m=Image.new('RGB',(2*W+10,sum(r.size[1] for r in R)),'white');y=0
for r in R:m.paste(r,(0,y));y+=r.size[1]
m.save('o/f35-sheet.jpg',quality=86);print(m.size)
