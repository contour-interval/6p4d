# where each camera stood, from points whose place on the aircraft is known from the straight views
import numpy as np,json,math,re
src=open('tools/bundle_v.py').read();exec(re.search(r'^import.*?(?=^L=)',src,re.S|re.M).group(0) if re.search(r'^L=',src,re.M) else 'import numpy as np')
G=dict(nose=(0,.845,.05),ftl=(2.2,3.42,13.38),ftt=(2.215,3.42,14.76),frl=(1.46,1.27,11.47),wl=(5.3,1.1,9.93),wt=(5.3,1.1,11.47),tt=(3.6,1.245,14.87),tl=(3.6,1.245,14.0),tr=(.98,1.03,15.5),it=(1.46,1.03,4.25),il=(1.2,.38,4.8))
S={'a2a':(1920,872),'gr159':(1920,1536),'vland':(1920,1536)}
O={'a2a':{('nose',1):(1766,475),('ftt',1):(202,317),('ftl',1):(316,317),('ftt',-1):(484,196),('ftl',-1):(598,192),('frl',1):(584,499),('wt',1):(331,634),('wl',1):(473,651),('il',1):(1231,576)},
'gr159':{('nose',1):(1689,771),('ftt',1):(187,478),('ftl',1):(287,475),('ftt',-1):(645,483),('ftl',-1):(749,483),('frl',1):(530,730),('il',1):(1123,841)},
'vland':{('nose',1):(1649,1182),('ftt',1):(808,169),('ftl',1):(890,230),('ftt',-1):(270,428),('wl',1):(1590,495),('wt',1):(1475,409),('wt',-1):(243,984),('wl',-1):(370,1060),('tl',1):(1060,409),('tr',1):(651,517)}}
P=lambda k,s:(s*G[k][0],G[k][1]+.95,G[k][2]-8.5)
def R(a):
    y,p,r=a;c,s=math.cos,math.sin
    Y=np.array([[c(y),0,s(y)],[0,1,0],[-s(y),0,c(y)]]);X=np.array([[1,0,0],[0,c(p),-s(p)],[0,s(p),c(p)]]);Z=np.array([[c(r),-s(r),0],[s(r),c(r),0],[0,0,1]]);return Y@X@Z
def go(n):
    rng=np.random.default_rng(3);K=list(O[n]);X=np.array([P(*k) for k in K]);U=np.array(list(O[n].values()),float);wh=S[n];best=None
    def r(q):
        C=(X-q[:3])@R(q[3:6]);z=np.minimum(C[:,2],-.5);f=np.exp(q[6])*1000;return (np.c_[wh[0]/2-f*C[:,0]/z,wh[1]/2+f*C[:,1]/z]-U).ravel()/20
    for t in range(120):
        d=rng.uniform(20,150);a=rng.uniform(0,6.283);b=rng.uniform(-1.2,.8);e=np.array([d*np.cos(a)*np.cos(b),2+d*np.sin(b),d*np.sin(a)*np.cos(b)]);v=np.array([0,2,1])-e;v/=np.linalg.norm(v);q=np.r_[e,np.arctan2(-v[0],-v[2]),np.arcsin(v[1]),rng.uniform(-.8,.8),np.log(d*.1)];lam=1e-2;x=r(q);c=x@x
        for it in range(80):
            J=np.stack([(r(q+np.eye(7)[i]*1e-5)-x)/1e-5 for i in range(7)],1);A=J.T@J;T=q-np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-9),J.T@x);y=r(T)
            if np.isfinite(y).all() and y@y<c and -3<T[6]<4.5:q,x,c=T,y,y@y;lam=max(lam/3,1e-9)
            else:
                lam*=4
                if lam>1e8:break
        if best is None or c<best[0]:best=(c,q)
    q=best[1];e=(r(q)*20).reshape(-1,2);print(n,'rms px',round((best[0]*400/len(X))**.5,1),q.round(2),{k[0]+('' if k[1]>0 else '-'):(int(a),int(b)) for k,(a,b) in zip(K,e)});return q.tolist()+[0,0]
C={n:go(n) for n in O}
k=115.3;D=400
C['side']=[-D,(911-768)/k+.95,(960-33)/k-8.5,-math.pi/2,0,0,math.log(k*D/1000),0,0]
C['front']=[0,(911-768)/k+.95,-D,math.pi,0,0,math.log(k*D/1000),0,0]
C['top']=[-(768-752)/k,D,(960-34)/k-8.5,-math.pi/2,-math.pi/2,0,math.log(k*D/1000),0,0]
json.dump(C,open('cams_f.json','w'))
