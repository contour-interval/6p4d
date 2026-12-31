import sys;from PIL import Image,ImageDraw
n,x0,y0,x1,y1,st=sys.argv[1],*map(int,sys.argv[2:7]);out=sys.argv[7]
m=Image.open(f'ref/{n}.jpg').convert('RGB').crop((x0,y0,x1,y1));k=min(1900/(x1-x0),1500/(y1-y0));m=m.resize((int(m.size[0]*k),int(m.size[1]*k)),3);d=ImageDraw.Draw(m)
for x in range((x0//st+1)*st,x1,st):d.line([((x-x0)*k,0),((x-x0)*k,m.size[1])],fill=(255,255,0));d.text(((x-x0)*k+2,2),str(x),fill=(255,0,0))
for y in range((y0//st+1)*st,y1,st):d.line([(0,(y-y0)*k),(m.size[0],(y-y0)*k)],fill=(255,255,0));d.text((2,(y-y0)*k+2),str(y),fill=(255,0,0))
m.save(out)
