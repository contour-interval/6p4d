# a photo pixel, taken to lie on the plane x = const, back to metres
import numpy as np,json
from fit import R,SIZE
C=json.load(open('../cams.json'))
def back(n,u,x):
    c=np.array(C[n]);w,h=SIZE[n];f=np.exp(c[6])*1000;d=R(c[3:6])@np.array([(u[0]-w/2-c[7]*50)/f,-(u[1]-h/2-c[8]*50)/f,-1]);t=(x-c[0])/d[0];return (c[:3]+t*d)[[2,1]].round(2).tolist()
if __name__=='__main__':
    T=json.load(open('trace.json'))
    for n,L,x in[('n2',0,0),('n2',1,-.6),('n2',1,-1.2),('n2',2,-1.25),('n2',3,-1.28),('n2',4,-1.2),('n2',5,-1.28),('n2',6,-1.28),('n2',7,-1.1),('n2',8,-1.05),('n2',9,-1.0),('n2',10,-.6),('n2',11,-.55),('n2',12,-.65),('n2',13,-.55),('n2',14,-1.32),('n2',15,-.0),('gulf',0,0),('gulf',1,0),('gulf',3,-.9),('gulf',4,-.95),('gulf',5,-.6),('gulf',6,-.6),('gulf',7,-.6),('gulf',8,-.7)]:print(n,L,'x',x,[back(n,p,x) for p in T[n][L]])
    for n,u in[('n2',(188,785)),('n2',(195,833)),('mombasa',(526,390)),('gulf',(287,492)),('gulf',(590,372)),('gulf',(520,650-100))]:print(n,u,back(n,u,-.9))
