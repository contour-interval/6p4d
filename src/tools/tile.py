import sys;from PIL import Image,ImageDraw
o='o/';p,c=sys.argv[1],int(sys.argv[2]);L=[Image.open(f'{o}{p}_{n}.png').convert('RGB') for n in sys.argv[3:]];w,h=L[0].size;s=Image.new('RGB',(w*c,h*-(-len(L)//c)))
for i,m in enumerate(L):s.paste(m.resize((w,h)),(i%c*w,i//c*h))
s.save(o+p+'.png')
