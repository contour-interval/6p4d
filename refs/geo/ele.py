import math,io,requests,numpy as np
from PIL import Image
z=13;B=(159.92,-9.56,160.19,-9.36)
tx=lambda lo:(lo+180)/360*2**z
ty=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*2**z
x0,x1,y0,y1=int(tx(B[0])),int(tx(B[2])),int(ty(B[3])),int(ty(B[1]));A=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
for x in range(x0,x1+1):
    for y in range(y0,y1+1):
        a=np.asarray(Image.open(io.BytesIO(requests.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png').content)).convert('RGB')).astype(np.float32);A[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
np.save('ele.npy',A);print(x0,y0,A.shape,A.min(),A.max())
