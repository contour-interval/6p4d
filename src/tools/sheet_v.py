import json,math;from PIL import Image,ImageDraw,ImageFont,ImageChops
T=json.load(open('tools/trace_v.json'));F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
B=dict(cloud=(320,170,1180,580),vmmt204=(320,250,1090,620),gas377=(230,170,990,620),birds=(60,120,1230,660))
N=dict(dside='Drawing by Jetijones, CC BY 3.0 (cropped, recoloured): side',dfront='Same drawing: front, rotors up',dtop='Same drawing: top',cloud='VMM-262 over the Pacific',vmmt204='VMMT-204, North Carolina',gas377='Off Spain, 2015',birds='On a ship, rotors up')
W=1000;R=[]
for n in['dside','dfront','dtop','cloud','vmmt204','gas377','birds']:
    P=Image.open(f'ref/{n}.jpg').convert('RGB');G=Image.open(f'o/s_{n}.png').convert('RGB').resize(P.size,3)
    if n[0]=='d':
        # the drawing's lines in red over our render
        k=P.convert('L').point(lambda v:255 if v<140 else 0);q=G.copy();q.paste((235,0,0),mask=k);G=q;b=(0,0,*P.size)
    else:
        b=B[n]
    h=int((b[3]-b[1])*W/(b[2]-b[0]));k=W/(b[2]-b[0]);c=[]
    for m in(P,G):
        m=m.crop(b).resize((W,h),3);d=ImageDraw.Draw(m)
        for L in T.get(n,[]):d.line([((x-b[0])*k,(y-b[1])*k) for x,y in L],fill=(235,0,0),width=2)
        c.append(m)
    r=Image.new('RGB',(2*W+10,h+44),'white');r.paste(c[0],(0,40));r.paste(c[1],(W+10,40));ImageDraw.Draw(r).text((8,8),N[n],fill='black',font=F(20));R.append(r)
H=sum(r.size[1] for r in R);m=Image.new('RGB',(2*W+10,H),'white');y=0
for r in R:m.paste(r,(0,y));y+=r.size[1]
m.save('o/v22-sheet.jpg',quality=88);print(m.size)
