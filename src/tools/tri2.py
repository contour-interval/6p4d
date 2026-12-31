# the same spot seen in two photos: where it is
import numpy as np;from back import C,R,SIZE
def ray(n,u):
    c=np.array(C[n]);w,h=SIZE[n];f=np.exp(c[6])*1000;d=R(c[3:6])@np.array([(u[0]-w/2-c[7]*50)/f,-(u[1]-h/2-c[8]*50)/f,-1]);return c[:3],d/np.linalg.norm(d)
def tri(a,b):
    A=np.zeros((3,3));v=np.zeros(3)
    for o,d in(ray(*a),ray(*b)):M=np.eye(3)-np.outer(d,d);A+=M;v+=M@o
    p=np.linalg.solve(A,v);return p.round(2),[round(float(np.linalg.norm((np.eye(3)-np.outer(d,d))@(p-o))),2) for o,d in(ray(*a),ray(*b))]
for k,a,b in[('lamp',('gulf',(287,492)),('mombasa',(527,385))),('chin top front',('gulf',(322,500)),('mombasa',(540,396))),('chin top rear',('gulf',(374,497)),('mombasa',(586,404))),('chin low front',('gulf',(340,517)),('mombasa',(545,430))),('ws lower corner',('gulf',(372,481)),('mombasa',(620,353))),('ws upper corner',('gulf',(400,397)),('mombasa',(640,280))),('post base',('gulf',(330,437)),('mombasa',(541,335))),('post top',('gulf',(368,387)),('mombasa',(588,278))),('blade aerial foot',('gulf',(447,391)),('mombasa',(642,274))),('blade n2',('n2',(301,709)),('mombasa',(642,274))),('intake top',('gulf',(590,381)),('mombasa',(815,268))),('intake bottom',('gulf',(622,420)),('mombasa',(838,308))),('blister mouth',('gulf',(724,427)),('mombasa',(925,335))),('pilot door rear top',('n2',(267,722)),('mombasa',(697,299))),('body corner',('n2',(607,745)),('mombasa',(934,362))),('housing rear top',('gulf',(774,388)),('mombasa',(947,312)))]:print(k,*tri(a,b))
