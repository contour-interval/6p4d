# a photo pixel, taken to lie on the plane x = const, back to metres
import numpy as np,json
from fit import R
from PIL import Image
C=json.load(open('../cams_h.json'))
SIZE={n:Image.open(f'../ref/{n}.jpg').size for n in C}
def back(n,u,x):
    c=np.array(C[n]);w,h=SIZE[n];f=np.exp(c[6])*1000;d=R(c[3:6])@np.array([(u[0]-w/2-c[7]*50)/f,-(u[1]-h/2-c[8]*50)/f,-1]);t=(x-c[0])/d[0];return (c[:3]+t*d)[[2,1]].round(2).tolist()
def cut(n,u,ax,val):
    # where the ray through a pixel meets the plane (axis ax)=val
    c=np.array(C[n]);w,h=SIZE[n];f=np.exp(c[6])*1000;d=R(c[3:6])@np.array([(u[0]-w/2-c[7]*50)/f,-(u[1]-h/2-c[8]*50)/f,-1]);t=(val-c[ax])/d[ax];return (c[:3]+t*d).round(2).tolist()
