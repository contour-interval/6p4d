import subprocess,sys;from PIL import Image
n=sys.argv[1:] or ['vic1','side87','nassau90'];subprocess.run(['python3','over_h.py',*n]);S='../o/'
I=[Image.open(S+f'w_{k}.png') for k in n];I=[i.crop((0,i.size[1]//2,i.size[0],i.size[1])) for i in I];I=[i.resize((1600,i.size[1]*1600//i.size[0])) for i in I]
m=Image.new('RGB',(1600,sum(i.size[1] for i in I)));y=0
for i in I:m.paste(i,(0,y));y+=i.size[1]
m.save(S+'W.png')
