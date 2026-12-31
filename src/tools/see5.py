import sys;from PIL import Image
p=sys.argv[1];N=sys.argv[2].split(',');m=Image.new('RGB',(2000,560*((len(N)+1)//2)))
for i,n in enumerate(N):m.paste(Image.open(f'o/{p}_{n}.png').convert('RGB'),(i%2*1000,i//2*560))
m.save('o/H.png')
