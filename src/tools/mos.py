import sys
from PIL import Image
out,w,h,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);f=sys.argv[5:];C=Image.new('RGB',(w*c,h*-(-len(f)//c)))
for i,k in enumerate(f):
    try:C.paste(Image.open(f'o/{k}.png').convert('RGB').resize((w,h)),(i%c*w,i//c*h))
    except Exception as e:print(e)
C.save('o/'+out+'.png')
