# where did the camera stand? least squares on points picked by hand: model metres against photo pixels
import numpy as np,json,sys
SIZE=dict(n2=(1280,1033),mombasa=(1280,853),essex11=(1280,731),u165=(1280,573),gulf=(1280,832))
SK=1.38
PT={
'n2':[((-SK,.06,1.45),(481,873)),((SK,.06,1.45),(509,865)),((-SK,.09,-1.72),(273,874)),((-SK,.09,.82),(452,870)),((SK,.09,-1.72),(325,868)),((SK,.09,.82),(480,866)),((0,4.09,0),(417,607)),((.4,3.75,8.87),(1050,617)),((-.42,1.1,2.77),(606,812)),((-1.3,.6,.92),(459,824))],
'mombasa':[((-SK,.06,1.45),(904,534)),((-SK,.09,-1.72),(708,518)),((-SK,.09,.82),(872,532)),((SK,.09,-1.72),(548,510)),((0,4.09,0),(765,165)),((.4,3.75,8.87),(1192,309)),((-.42,1.1,2.77),(934,456))],
'essex11':[((SK,.06,1.45),(293,441)),((SK,.06,-1.9),(383,446)),((-SK,.06,1.45),(449,435)),((0,4.09,0),(395,190)),((.4,3.75,8.87),(138,156)),((1.45,1.98,6.1),(130,315)),((-1.45,1.98,6.0),(300,311))],
'gulf':[((-SK,.06,1.45),(658,597)),((-SK,.09,-1.72),(455,596)),((-SK,.09,.82),(628,596)),((0,4.09,0),(585,290)),((.4,3.75,8.87),(1165,345)),((-1.45,1.98,6.0),(1030,498))],
}
def R(a):
    y,p,r=a;c,s=np.cos,np.sin
    Y=np.array([[c(y),0,s(y)],[0,1,0],[-s(y),0,c(y)]]);P=np.array([[1,0,0],[0,c(p),-s(p)],[0,s(p),c(p)]]);Q=np.array([[c(r),-s(r),0],[s(r),c(r),0],[0,0,1]]);return Y@P@Q
def proj(q,X,wh):
    C=(np.asarray(X,float)-q[:3])@R(q[3:6]);z=-C[:,2];return np.c_[wh[0]/2+q[6]*1000*C[:,0]/z,wh[1]/2-q[6]*1000*C[:,1]/z]
def solve(n,start,fixf=None,verbose=1):
    X=[p[0] for p in PT[n]];U=np.array([p[1] for p in PT[n]],float);q=np.array(start,float);wh=SIZE[n];lam=1e-2
    act=[0,1,2,3,4,5]+([] if fixf else [6]);
    if fixf:q[6]=fixf
    e=lambda q:(proj(q,X,wh)-U).ravel();r=e(q);c=r@r
    for it in range(400):
        J=np.stack([(e(q+np.eye(7)[i]*1e-5)-r)/1e-5 for i in act],1);A=J.T@J;d=np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-9),-J.T@r);t=q.copy();t[act]+=d;rr=e(t)
        if rr@rr<c:q,r,c=t,rr,rr@rr;lam=max(lam/3,1e-9)
        else:lam*=4
        if lam>1e9:break
    if verbose:
        print(n,'eye',q[:3].round(2),'yaw pitch roll',(q[3:6]*57.3).round(1),'f',round(q[6]*1000),'rms px',round((c/len(X))**.5,1))
        for (a,b),z in zip(PT[n],r.reshape(-1,2)):print('  ',a,b,z.round(1))
    return q
ST={'n2':[-19,2,1,-1.571,0,0,1.3],'mombasa':[-16,1.5,-12,-2.3,0,0,1.3],'essex11':[14,1,16,.75,0,0,1.6],'gulf':[-22,6,-2,-1.66,-.15,0,1.5]}
if __name__=='__main__':
    out={n:solve(n,ST[n]).tolist() for n in ST};json.dump(out,open('cams.json','w'))
