# all the photos at once: where each camera stood, and the real positions of a few landmarks. s=side (-1 left)
import numpy as np,json
from fit import R,SIZE
# landmark: first guess, how unsure (m)
from PIL import Image
L={'NT':[(0,1.91,-6.7),(.001,.02,.02)],'TT':[(0,1.46,7.42),(.001,.02,.03)],'FN':[(0,3.55,6.95),(.001,.1,.3)],'FB':[(0,1.75,6.5),(.001,.2,.3)],'VB':[(0,.5,6.2),(.001,.2,.3)],'FF':[(0,2.13,3.9),(.001,.2,.3)],'FG':[(0,2.2,3.05),(.001,.2,.3)],'CT':[(0,3.05,-3.7),(.001,.15,.3)],'AR':[(0,2.95,-4.1),(.001,.2,.4)],
'NW':[(0,-.05,-2.4),(.001,.4,.3)],'MW':[(0,-.1,1.2),(.001,.4,.3)],'OW':[(2.59,.2,2.5),(.01,.4,.3)],'TP':[(2.12,1.2,7.4),(.03,.3,.4)],'WF':[(4.55,1.5,1.5),(.04,.5,.8)],'WR':[(4.55,1.5,2.8),(.04,.5,.8)],'IW':[(1.15,1.7,-2.3),(.15,.3,.6)]}
O={'vic1':{('NT',0):(784,799),('TT',0):(278,815),('FN',0):(295,740),('FB',0):(310,805),('VB',0):(322,850),('FF',0):(405,791),('CT',0):(677,758),('AR',0):(693,761),('NW',0):(630,869),('MW',0):(503,871),('OW',1):(455,861),('TP',1):(277,823)},
'side87':{('NT',0):(336,318),('TT',0):(1061,345),('FN',0):(1041,213),('FB',0):(1010,327),('VB',0):(975,405),('FF',0):(852,302),('CT',0):(473,254),('AR',0):(457,259),('NW',0):(524,425),('MW',0):(704,433),('OW',-1):(648,418),('OW',1):(808,446),('TP',-1):(958,360),('TP',1):(1078,388),('WF',-1):(577,331),('WR',-1):(642,334)},
'nassau90':{('NT',0):(524,220),('CT',0):(526,177),('OW',-1):(665,345),('OW',1):(407,346),('TP',-1):(645,313),('TP',1):(441,313),('WF',-1):(763,293),('WF',1):(311,295),('NW',0):(529,322),('MW',0):(535,345),('IW',-1):(588,240),('IW',1):(471,238)},
'fly':{('NT',0):(641,656),('FN',0):(628,57),('FG',0):(636,329),('AR',0):(637,434),('TP',-1):(906,372),('TP',1):(372,389),('WF',-1):(1243,480),('WF',1):(42,515)},
'form513':{('NT',0):(630,1568),('AR',0):(640,1250),('WF',-1):(1268,1148),('WF',1):(60,1132),('WR',-1):(1264,1092),('WR',1):(60,1080),('IW',-1):(806,1290),('IW',1):(478,1290)},
'mk246':{('NT',0):(1175,409),('TT',0):(380,409),('FN',0):(417,250),('FB',0):(447,388),('VB',0):(478,486),('FG',0):(702,366),('CT',0):(1040,339),('OW',1):(881,540),('OW',-1):(702,501),('MW',0):(800,515),('TP',1):(452,458),('TP',-1):(409,441),('WF',1):(1000,470),('WR',1):(928,466)},
'afsoc':{('FN',0):(873,72),('FG',0):(712,303),('AR',0):(392,393),('TP',-1):(1070,393),('TP',1):(612,320),('WF',-1):(1215,567),('WR',-1):(1236,533),('WF',1):(136,376)}}
SIZE={n:Image.open(f'../ref/{n}.jpg').size for n in O}
ST={'vic1':[60,0,0,1.571,.05,0,1.5],'side87':[-30,0,15,-1.05,.05,0,1.0],'nassau90':[0,-3,-50,3.14159,.12,0,1.0],'fly':[0,8,-14,3.14159,-.45,0,.3],'form513':[0,14,-14,3.14159,-.75,0,.3],'mk246':[24,4,9,1.2,-.05,0,.5],'afsoc':[-9,5,-13,-2.55,-.2,-.2,.5]}
N=list(O);K=list(L);nc=9;q0=np.concatenate([np.r_[ST[n],0,0] for n in N]+[np.array(L[k][0],float) for k in K])
I0=nc*len(N)
def pj(c,X,wh):
    C=(X-c[:3])@R(c[3:6]);z=-C[:,2];return np.c_[wh[0]/2+c[7]*50+np.exp(c[6])*1000*C[:,0]/z,wh[1]/2+c[8]*50-np.exp(c[6])*1000*C[:,1]/z]
def pts(q,n):
    P=q[I0:].reshape(-1,3);X=[]
    for (k,s) in O[n]:
        p=P[K.index(k)].copy();p[0]*=(s or 1);X.append(p)
    return np.array(X)
def e(q):
    r=[]
    for i,n in enumerate(N):
        c=q[i*nc:i*nc+nc];d=(pj(c,pts(q,n),SIZE[n])-np.array(list(O[n].values()),float));a=np.hypot(*d.T);w=1/np.sqrt(1+(a/cut)**2);r+=[(d*w[:,None]/3).ravel(),c[7:9]]
    P=q[I0:].reshape(-1,3);r.append(((P-np.array([L[k][0] for k in K]))/np.array([L[k][1] for k in K])).ravel());return np.concatenate(r)
def lm(q,act,n=400):
    lam=1e-1;r=e(q);c=r@r
    for it in range(n):
        J=np.stack([(e(q+np.eye(len(q))[i]*1e-5)-r)/1e-5 for i in act],1);A=J.T@J;d=np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-9),-J.T@r);t=q.copy();t[act]+=d;rr=e(t)
        if rr@rr<c:
            done=c-rr@rr<1e-7*c;q=t;r=rr;c=rr@rr;lam=max(lam/3,1e-9)
            if done:break
        else:
            lam*=4
            if lam>1e10:break
    return q
q=q0.copy();cut=300.
q=lm(q,[i for i in range(I0) if i%nc<6]);q=lm(q,[i for i in range(I0) if i%nc<7]);q=lm(q,list(range(len(q))));cut=12.;q=lm(q,list(range(len(q))))
for i,n in enumerate(N):
    k=q[i*nc:i*nc+nc];d=pj(k,pts(q,n),SIZE[n])-np.array(list(O[n].values()),float);print(n,'eye',k[:3].round(1),'ypr',(k[3:6]*57.3).round(1),'f',round(np.exp(k[6])*1000),'centre',(k[7:9]*50).round());print('   ',' '.join(f'{a}{s:+d}:{x:.0f},{y:.0f}' for (a,s),(x,y) in zip(O[n],d)))
for k,p in zip(K,q[I0:].reshape(-1,3)):print(k,p.round(2),'was',L[k][0])
json.dump({n:q[i*nc:i*nc+nc].tolist() for i,n in enumerate(N)},open('../cams_h.json','w'))
