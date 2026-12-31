// Bending metal. The way BeamNG does it: points with weight, joined by beams that spring back a little, stay bent if pushed too far,
// and snap if pulled too far. The skin of the aircraft hangs on the points. No drawing here.
const rotor3=s=>{const a=Math.cos(s.yaw),b=Math.sin(s.yaw),c=Math.cos(s.pitch),d=Math.sin(s.pitch),e=Math.cos(s.roll),f=Math.sin(s.roll);return[[a*e+b*d*f,b*d*e-a*f,b*c],[c*f,c*e,-d],[a*d*f-b*e,b*f+a*d*e,a*c]]};
const toWorld=(M,x,y,z)=>[M[0][0]*x+M[0][1]*y+M[0][2]*z,M[1][0]*x+M[1][1]*y+M[1][2]*z,M[2][0]*x+M[2][1]*y+M[2][2]*z];
// which piece a bit of the skin belongs to: x, y, z in metres, nose to minus z. Piece 0 is the middle
const PIECES={heli:(x,y,z)=>z>7.4?2:z>2.3?1:y<.44?3:x<-1.16?4:x>1.16?5:0,jet:(x,y,z)=>z>4.1?4:z<-3.7?1:x<-1.2?2:x>1.2?3:0,tilt:(x,y,z)=>z>4.4?4:z<-3.9?1:x<-1.9?2:x>1.9?3:0};
const NAMED={heli:['cabin','tail boom','tail rotor','skids','left side','right side'],jet:['fuselage','nose','left wing','right wing','tail'],tilt:['fuselage','nose','left wing','right wing','tail']};
function lattice(P,kind,cell){const nv=P.length/3,cls=PIECES[kind],pt=new Uint8Array(nv),np=NAMED[kind].length,box=Array.from({length:np},()=>[[1e9,1e9,1e9],[-1e9,-1e9,-1e9]]);
 for(let i=0;i<nv;i+=3){let x=0,y=0,z=0;for(let k=0;k<3;k++){x+=P[(i+k)*3]/3;y+=P[(i+k)*3+1]/3;z+=P[(i+k)*3+2]/3}const p=cls(x,y,z);for(let k=0;k<3;k++){pt[i+k]=p;for(let j=0;j<3;j++){const v=P[(i+k)*3+j];box[p][0][j]=Math.min(box[p][0][j],v);box[p][1][j]=Math.max(box[p][1][j],v)}}}
 const X=[],part=[],beams=[],G=[];
 for(let p=0;p<np;p++){const[lo,hi]=box[p];for(let j=0;j<3;j++)if(hi[j]-lo[j]<.3){const m=(hi[j]+lo[j])/2;lo[j]=m-.15;hi[j]=m+.15}const n=[0,1,2].map(j=>Math.max(2,Math.min(8,Math.round((hi[j]-lo[j])/(cell||(kind==='heli'?.95:1.25)))+1))),o=X.length/3,at=(i,j,k)=>o+(k*n[1]+j)*n[0]+i;G.push({lo,hi,n,o,c:n[0]*n[1]*n[2]});
  for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){X.push(lo[0]+(hi[0]-lo[0])*i/(n[0]-1),lo[1]+(hi[1]-lo[1])*j/(n[1]-1),lo[2]+(hi[2]-lo[2])*k/(n[2]-1));part.push(p)}
  for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++)for(let c=0;c<2;c++)for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!c&&(b<0||!b&&a<=0))continue;const u=i+a,v=j+b,w=k+c;if(u<0||v<0||w<0||u>=n[0]||v>=n[1]||w>=n[2])continue;beams.push([at(i,j,k),at(u,v,w),0])}}
 const N=part.length,D=(a,b)=>Math.hypot(X[a*3]-X[b*3],X[a*3+1]-X[b*3+1],X[a*3+2]-X[b*3+2]);
 for(let p=1;p<np;p++){const L=[];for(let a=G[p].o;a<G[p].o+G[p].c;a++)for(let b=0;b<N;b++)if(part[b]<p)L.push([a,b,1,D(a,b)]);L.sort((a,b)=>a[3]-b[3]);const m=L.filter(l=>l[3]<L[0][3]+.75).slice(0,26);beams.push(...m)}
 const B=beams.length,a=new Uint16Array(B),b=new Uint16Array(B),r=new Float32Array(B),jt=new Uint8Array(B);beams.forEach((q,i)=>{a[i]=q[0];b[i]=q[1];jt[i]=q[2];r[i]=D(q[0],q[1])});
 const idx=new Uint16Array(nv*8),wt=new Float32Array(nv*8);for(let i=0;i<nv;i++){const g=G[pt[i]],c=[],f=[];for(let j=0;j<3;j++){const t=Math.max(0,Math.min(.9999,(P[i*3+j]-g.lo[j])/(g.hi[j]-g.lo[j])))*(g.n[j]-1);c[j]=Math.min(g.n[j]-2,Math.floor(t));f[j]=t-c[j]}for(let k=0;k<8;k++){const u=k&1,v=k>>1&1,w=k>>2;idx[i*8+k]=g.o+((c[2]+w)*g.n[1]+c[1]+v)*g.n[0]+c[0]+u;wt[i*8+k]=(u?f[0]:1-f[0])*(v?f[1]:1-f[1])*(w?f[2]:1-f[2])}}
 const rest=Float32Array.from(X);return{kind,N,B,a,b,r,jt,part:Uint8Array.from(part),G,rest,cur:rest.slice(),idx,wt,nv,np}}
// the skin, from the points
function drape(L,X,out){const{idx,wt,nv}=L;for(let i=0;i<nv;i++){let x=0,y=0,z=0;for(let k=i*8;k<i*8+8;k++){const n=idx[k]*3,w=wt[k];x+=X[n]*w;y+=X[n+1]*w;z+=X[n+2]*w}out[i*3]=x;out[i*3+1]=y;out[i*3+2]=z}}
// a landing hard enough to bend it and not hard enough to end it
function dent(L,sev,side){const X=L.cur,h=L.kind==='heli'?2.4:2.6;for(let i=0;i<L.N;i++){const k=i*3,x=X[k],y=X[k+1],z=X[k+2],n=Math.sin(i*12.9+sev*31)*.5,low=Math.max(0,1-y/h);X[k+1]+=low*sev*(.42+.25*n);X[k]+=low*sev*.5*Math.sign(x)*(.6+n)+n*sev*.07;const t=Math.max(0,z-1.8);X[k+1]-=t*sev*.13;X[k]+=t*sev*.06*side;if(L.kind!=='heli'&&Math.abs(x)>1.2)X[k+1]-=(Math.abs(x)-1.2)*sev*(.16+.1*n)}}
function newWreck(L,s,craft){const n=L.N,M=rotor3(s),x=new Float32Array(n*3),v=new Float32Array(n*3),w=[s.wp,s.wy,s.wr],R=()=>Math.random()-.5;
 for(let i=0;i<n;i++){const l=toWorld(M,L.cur[i*3],L.cur[i*3+1],L.cur[i*3+2]);x[i*3]=s.x+l[0];x[i*3+1]=s.y+l[1];x[i*3+2]=s.z+l[2];v[i*3]=s.vx+w[1]*l[2]-w[2]*l[1]+R()*.5;v[i*3+1]=s.vy+w[2]*l[0]-w[0]*l[2]+R()*.5;v[i*3+2]=s.vz+w[0]*l[1]-w[1]*l[0]+R()*.5}
 const r=new Float32Array(L.B);for(let i=0;i<L.B;i++){const a=L.a[i]*3,b=L.b[i]*3;r[i]=Math.hypot(L.cur[a]-L.cur[b],L.cur[a+1]-L.cur[b+1],L.cur[a+2]-L.cur[b+2])}
 return{L,craft,x,v,p:x.slice(),r,live:new Uint8Array(L.B).fill(1),t:0,from:[s.x,s.y,s.z],hits:[],bent:0,far:0,pieces:1,push:craft==='jet'?s.power:0,rot:craft==='heli'?{ang:0,om:34,on:[1,1]}:null,out:[]}}
// where a place on one piece has got to: its middle and three directions
function frameOf(w,p){const g=w.L.G[p],X=w.x,R=w.L.rest,at=(i,j,k)=>(g.o+(k*g.n[1]+j)*g.n[0]+i)*3,[a,b,c]=g.n.map(v=>v-1);const ax=(s,e)=>{let x=0,y=0,z=0;for(const[q,r]of s.map((v,i)=>[v,e[i]])){x+=X[r]-X[q];y+=X[r+1]-X[q+1];z+=X[r+2]-X[q+2]}const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]};
 const ex=ax([at(0,0,0),at(0,b,c)],[at(a,0,0),at(a,b,c)]),z0=ax([at(0,0,0),at(a,b,0)],[at(0,0,c),at(a,b,c)]),cr=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],nm=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l)},ey=nm(cr(z0,ex)),ez=nm(cr(ex,ey));let m=[0,0,0],r=[0,0,0];for(let i=g.o;i<g.o+g.c;i++)for(let j=0;j<3;j++){m[j]+=X[i*3+j]/g.c;r[j]+=R[i*3+j]/g.c}
 return{m,r,ex,ey,ez,at:(x,y,z)=>[0,1,2].map(j=>m[j]+ex[j]*(x-r[0])+ey[j]*(y-r[1])+ez[j]*(z-r[2]))}}
function stepWreck(w,dt,W,floor){const{L,x,p,v,r,live}=w,n=L.N,h=1/dt;w.t+=dt;p.set(x);
 if(w.push>.02){const f=frameOf(w,0),g=L.G[0];w.push*=Math.exp(-dt*1.1);for(let i=g.o;i<g.o+g.c;i++)for(let j=0;j<3;j++)v[i*3+j]+=(-f.ez[j]*13+f.ex[j]*Math.sin(w.t*7)*5)*w.push*dt}
 for(let i=0;i<n;i++){v[i*3+1]-=9.81*dt;for(let j=0;j<3;j++)x[i*3+j]+=v[i*3+j]*dt}
 const hurt=w.hurt||(w.hurt=new Float32Array(n));
 for(let it=0;it<5;it++){for(let i=0;i<L.B;i++){if(!live[i])continue;const a=L.a[i]*3,b=L.b[i]*3,dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,j=L.jt[i];
   if(it===1){const e=(d-r[i])/L.r[i],y=j?.04:.016;if(e>y||e<-y){const c=(e-Math.sign(e)*y)*L.r[i]*.85;r[i]=Math.max(L.r[i]*.28,Math.min(L.r[i]*1.55,r[i]+c));w.bent+=Math.abs(c)}const q=hurt[L.a[i]]+hurt[L.b[i]];if(q>1.5){const c=Math.min(.34,q*.02)*(.35+Math.random());r[i]=Math.max(L.r[i]*.3,r[i]*(1-c));w.bent+=L.r[i]*c;if(j&&Math.random()<q*.012){live[i]=0;continue}}if(d>L.r[i]*(j?1.2:2.6)+(j?.1:0)){live[i]=0;if(j)w.snap=(w.snap||0)+1;continue}}
   const f=(d-r[i])/d*(j?.3:.42);x[a]+=dx*f;x[a+1]+=dy*f;x[a+2]+=dz*f;x[b]-=dx*f;x[b+1]-=dy*f;x[b+2]-=dz*f}
  if(it===1)hurt.fill(0);
  for(let i=0;i<n;i++){const k=i*3,g=floor(x[k],x[k+2],p[k+1])+.06;if(x[k+1]<g){if(!it){const s=-v[k+1]+Math.hypot(v[k],v[k+2])*.12;if(s>1.6)hurt[i]=s;if(s>2.2&&w.hits.length<4)w.hits.push([x[k],g,x[k+2],s])}x[k+1]=g;const f=.24;x[k]+=(p[k]-x[k])*f;x[k+2]+=(p[k+2]-x[k+2])*f}}}
 for(const t of W.near(w.x[0],w.x[2]))for(let i=0;i<n;i++){const k=i*3,dx=x[k]-t.x,dz=x[k+2]-t.z,d=Math.hypot(dx,dz)||.01;if(d<.55&&x[k+1]<t.y+t.h*.8){x[k]=t.x+dx/d*.55;x[k+2]=t.z+dz/d*.55}}

 // in the water it slows down and sinks, and hitting it fast bends things too
 const wet=[];if(W.water)for(let i=0;i<n;i++){const k=i*3,h=W.water(x[k],x[k+2]);if(x[k+1]<h){wet.push(i);const s=-v[k+1];if(p[k+1]>=h-.05&&s>3){hurt[i]=s*.7;if(w.hits.length<4)w.hits.push([x[k],h,x[k+2],s,1])}}}
 let far=0;for(let i=0;i<n*3;i++){const lim=60;v[i]=Math.max(-lim,Math.min(lim,(x[i]-p[i])*h*.9992))}
 for(const i of wet){const k=i*3;v[k]*=.955;v[k+1]=v[k+1]*.94+.066;v[k+2]=v[k+2]*.955+.02}
 // the rotor goes on turning until there is nothing left of it, and it kicks the rest about each time a blade finds the ground
 if(w.rot){const R=w.rot,f=frameOf(w,0),hub=f.at(0,3.95,0);R.hub=hub;R.f=f;R.om*=Math.exp(-dt*.25);R.ang+=R.om*dt;for(let b=0;b<2;b++){if(!R.on[b])continue;const a=R.ang+b*Math.PI,c=Math.cos(a),s=-Math.sin(a),t=[0,1,2].map(j=>hub[j]+(f.ex[j]*c+f.ez[j]*s)*7.1);if(t[1]<floor(t[0],t[2],t[1]+1)){R.on[b]=0;const tv=[0,1,2].map(j=>(f.ex[j]*-Math.sin(a)-f.ez[j]*Math.cos(a))*R.om);w.out.push({x:t,v:[tv[0]*.13,7+Math.abs(tv[1])*.1+Math.random()*7,tv[2]*.13],a});const g=L.G[0];for(let i=g.o;i<g.o+g.c;i++){v[i*3]-=tv[0]*.022;v[i*3+1]+=1.7;v[i*3+2]-=tv[2]*.022}R.om*=.72}}}
 }
function blast(w,k){const L=w.L,f=w.x,c=frameOf(w,0).m,R=()=>Math.random()-.5,kick=Array.from({length:L.np},()=>[R()*9,7+Math.random()*9,R()*9]);const off=Array.from({length:L.np},()=>Math.random()<.85);for(let i=0;i<L.B;i++)if(L.jt[i]?off[L.part[L.a[i]]]||off[L.part[L.b[i]]]||Math.random()<.5:Math.random()<.06)w.live[i]=0;w.pushed=true;w.push=0;for(let i=0;i<L.N;i++){const j=i*3,dx=f[j]-c[0],dy=f[j+1]-c[1]+1,dz=f[j+2]-c[2],d=Math.hypot(dx,dy,dz)+.7,q=kick[L.part[i]],s=k*8/d;w.v[j]+=(dx*s/d*2+q[0])*k;w.v[j+1]+=(Math.abs(dy)*s/d*2+q[1])*k;w.v[j+2]+=(dz*s/d*2+q[2])*k}}
function tally(w){const L=w.L,g=Array.from({length:L.np},(_,i)=>i),find=i=>g[i]===i?i:g[i]=find(g[i]);for(let i=0;i<L.B;i++)if(L.jt[i]&&w.live[i])g[find(L.part[L.a[i]])]=find(L.part[L.b[i]]);w.pieces=new Set(g.map((_,i)=>find(i))).size;for(let p=0;p<L.np;p++){const f=frameOf(w,p),o=w.home?w.home[p]:f.m;(w.home1||(w.home1=[]))[p]=f.m;w.far=Math.max(w.far,Math.hypot(f.m[0]-o[0],f.m[2]-o[2]))}for(const o of w.out)w.far=Math.max(w.far,Math.hypot(o.x[0]-w.from[0],o.x[2]-w.from[2]));w.home=w.home||w.home1;w.crush=w.bent/L.r.reduce((a,b)=>a+b,0);return w}
