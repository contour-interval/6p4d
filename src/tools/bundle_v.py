# all the photos at once: where each camera stood, and the real positions of a few landmarks. s=side (-1 left)
import numpy as np,json
from fit import R,SIZE
# landmark: first guess, how unsure (m)
from PIL import Image
L={'HT':[(7.1,3.96,-4.42),(.12,.25,.3)],'HH':[(7.1,7.11,-.45),(.12,.3,.3)],'FT':[(2.65,5.41,10.1),(.12,.2,.05)],'FL':[(2.65,5.38,8.85),(.12,.2,.3)],'FB':[(2.65,1.92,10.05),(.12,.25,.25)],'WS':[(0,1.93,-6.0),(.001,.25,.3)],'FR':[(0,.25,-6.55),(.001,.25,.3)],'NW':[(0,0,-5.1),(.001,.01,.5)],'NN':[(0,1.19,-7.13),(.001,.2,.05)],'WL':[(1.25,3.35,-1.4),(.2,.3,.3)],'WO':[(6.1,3.8,-1.85),(.3,.25,.3)],'TJ':[(0,2.9,8.0),(.001,.3,.5)]}
O={'cloud':{('HT',-1):(666,427),('HT',1):(512,392),('FT',-1):(1163,386),('FT',1):(1091,373),('FL',-1):(1117,384),('FL',1):(1048,369),('WS',0):(484,482),('NN',0):(442,513)},
'vmmt204':{('HT',1):(345,345),('HT',-1):(972,440),('FT',-1):(988,304),('FL',-1):(973,306),('FT',1):(766,279),('FL',1):(749,279),('WS',0):(592,493),('FR',0):(572,570),('WL',-1):(735,412),('WL',1):(628,398),('WO',1):(405,358),('WO',-1):(945,430)},
'gas377':{('HT',1):(334,234),('HT',-1):(945,561),('FL',1):(456,237),('FL',-1):(650,342),('FB',1):(396,361),('WS',0):(633,500),('FR',0):(610,577),('WL',1):(566,372),('WL',-1):(680,437),('WO',1):(362,250),('WO',-1):(880,532)},
'birds':{('HH',1):(145,144),('HH',-1):(1136,142),('FL',1):(493,314),('FL',-1):(771,313),('FB',1):(493,489),('FB',-1):(774,487),('WS',0):(643,474),('NW',0):(650,638),('FR',0):(650,600),('WL',1):(555,365),('WL',-1):(730,367)},
'cp781':{('FT',-1):(854,196),('FL',-1):(828,205),('FT',1):(994,245),('FL',1):(967,256),('FB',1):(990,348),('FR',0):(543,506),('WO',-1):(533,290),('WL',-1):(675,357)}}
SIZE={n:Image.open(f'../ref/{n}.jpg').size for n in O}

# where did each camera stand: try many places, with the landmarks held at their first guesses
def start(n):
    rng=np.random.default_rng(3);X=np.array([[L[k][0][0]*(q or 1),*L[k][0][1:]] for k,q in O[n]]);U=np.array(list(O[n].values()),float);wh=SIZE[n];best=None
    def r(q):
        C=(X-q[:3])@R(q[3:6]);z=np.minimum(C[:,2],-.5);f=np.exp(q[6])*1000;return (np.c_[wh[0]/2-f*C[:,0]/z,wh[1]/2+f*C[:,1]/z]-U).ravel()/20
    for t in range(60):
        d=rng.uniform(20,90);a=rng.uniform(0,6.283);b=rng.uniform(-.6,.6);e=np.array([d*np.cos(a)*np.cos(b),2+d*np.sin(b),d*np.sin(a)*np.cos(b)]);v=np.array([0,2,1])-e;v/=np.linalg.norm(v);q=np.r_[e,np.arctan2(-v[0],-v[2]),np.arcsin(v[1]),0,np.log(d*.05)];lam=1e-2;x=r(q);c=x@x
        for it in range(80):
            J=np.stack([(r(q+np.eye(7)[i]*1e-5)-x)/1e-5 for i in range(7)],1);A=J.T@J;T=q-np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-9),J.T@x);y=r(T)
            if np.isfinite(y).all() and y@y<c and 0<T[6]+3<5:q,x,c=T,y,y@y;lam=max(lam/3,1e-9)
            else:
                lam*=4
                if lam>1e8:break
        if best is None or c<best[0]:best=(c,q)
    print(n,'start rms px',round((best[0]*400/len(X))**.5,1),best[1].round(2));return best[1].tolist()
ST={n:start(n) for n in O}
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
json.dump({n:q[i*nc:i*nc+nc].tolist() for i,n in enumerate(N)},open('../cams_v.json','w'))
