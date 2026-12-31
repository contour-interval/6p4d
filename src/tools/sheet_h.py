import json;from PIL import Image,ImageDraw,ImageFont
T=json.load(open('tools/trace_h.json'));F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
B=dict(vic1=(255,715,805,900),side87=(310,190,1100,470),nassau90=(290,160,780,380),fly=(0,40,1280,690),mk246=(360,230,1190,560),afsoc=(60,60,1250,690))
N=dict(vic1='June 1991, the victory flypast in Washington',side87='South Korea, 1987',nassau90='USS Nassau, on the way to the Gulf, 1990',fly='From in front and above. A later Harrier with tanks and a lump on the nose',mk246='USS Wasp, 2016. A later Harrier with fuel tanks',afsoc='2025. A later Harrier: radar nose, longer than ours')
W=1000;R=[]
for n in['vic1','side87','nassau90','fly','mk246','afsoc']:
    x0,y0,x1,y1=B[n];h=int((y1-y0)*W/(x1-x0));k=W/(x1-x0);c=[]
    for f in(f'ref/{n}.jpg',f'o/s_{n}.png'):
        m=Image.open(f).convert('RGB');q=m.size[0]/1280;m=m.crop([int(v*q) for v in B[n]]).resize((W,h),3);d=ImageDraw.Draw(m)
        for L in T[n]:d.line([((x-x0)*k,(y-y0)*k) for x,y in L],fill=(235,0,0),width=2)
        c.append(m)
    r=Image.new('RGB',(2*W+10,h+44),'white');r.paste(c[0],(0,40));r.paste(c[1],(W+10,40));ImageDraw.Draw(r).text((8,8),N[n],fill='black',font=F(20));R.append(r)
H=sum(r.size[1] for r in R);m=Image.new('RGB',(2*W+10,H),'white');y=0
for r in R:m.paste(r,(0,y));y+=r.size[1]
m.save('o/harrier-sheet.jpg',quality=88);print(m.size)
