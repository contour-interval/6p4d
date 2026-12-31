import sys;from PIL import Image
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);I=[Image.open(f'o/{n}.png').convert('RGB') for n in sys.argv[4:]];s=[i.resize((w,int(i.size[1]*w/i.size[0]))) for i in I];h=max(i.size[1] for i in s);r=-(-len(s)//c);m=Image.new('RGB',(w*c,h*r))
for k,i in enumerate(s):m.paste(i,(k%c*w,k//c*h))
m.save(o)
