// The way in that shows you to the fewest guns, worked out from what each gun can really see: its range, the ground, the woods and the smoke. The green path in easy mode, the map and the computer's pilots all use it.
const posts=w=>w.all.filter(g=>g.on);
const watchers=(s,x,z,agl)=>{const o={x,z,y:Math.max(0,s.W.H(x,z))+agl};let n=0;for(const g of s.war.all)if(g.on&&Math.abs(g.x-x)<3700&&Math.abs(g.z-z)<3700&&sees(s,g,o,reachOf(s,g,agl)))n+=g.kind==='mg'||g.kind==='boat'?1:2;return n};
const seen=s=>posts(s.war).some(g=>sees(s,g,s,reachOf(s,g)));
const tankish=(W,x,z)=>W.shore&&x>430&&x<4500&&z-W.oz>10200&&z-W.oz<14300;
// places to keep out of for other reasons: the refinery and the burning wells
const rough=(s,x,z)=>(tankish(s.W,x,z)?50:0)+(s.W.shore&&s.W.wells.some(q=>Math.hypot(q.x-x,q.z-z)<150)?25:0);
function wayFor(s,agl){const w=s.war,L=w.lz,W=s.W,off=TRIP[s.craft.id].off,C=250,X0=L.x-4500,nx=38,Z0=L.z-1000;let far=beach(W,L.x)+off+500;const nz=Math.ceil((far+3000-Z0)/C),N=nx*nz,D=new Float64Array(N).fill(1e12),P=new Int32Array(N).fill(-1),E=new Float32Array(N).fill(-1),px=i=>X0+(i%nx)*C,pz=i=>Z0+(i/nx|0)*C,B=Array.from({length:nx},(_,i)=>beach(W,X0+i*C)+off);
 const cost=i=>{if(E[i]<0){const x=px(i),z=pz(i);E[i]=1+9*watchers(s,x,z,agl)+rough(s,x,z)}return E[i]},heap=[],push=(d,i)=>{let k=heap.length;heap.push([d,i]);while(k){const p=k-1>>1;if(heap[p][0]<=d)break;heap[k]=heap[p];k=p}heap[k]=[d,i]},pop=()=>{const t=heap[0],e=heap.pop();if(heap.length){let k=0;for(;;){let c=2*k+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=e[0])break;heap[k]=heap[c];k=c}heap[k]=e}return t};
 const s0=Math.round((L.z-Z0)/C)*nx+Math.round((L.x-X0)/C);D[s0]=0;push(0,s0);let end=-1;while(heap.length){const[d,i]=pop();if(d>D[i])continue;if(pz(i)>=B[i%nx]){end=i;break}const x=i%nx,y=i/nx|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b||x+a<0||x+a>=nx||y+b<0||y+b>=nz)continue;const j=(y+b)*nx+x+a,q=d+C*Math.hypot(a,b)*(cost(i)+cost(j))/2+Math.max(0,(pz(j)<pz(i)?120:0));if(q<D[j]){D[j]=q;P[j]=i;push(q,j)}}}
 if(end<0)return null;let R=[];for(let i=end;i>=0;i=P[i])R.push([px(i),pz(i)]);R[R.length-1]=[L.x,L.z];
 // pull it straight where that shows you to nobody new
 const cellCost=(x,z)=>cost(clampF(Math.round((z-Z0)/C),0,nz-1)*nx+clampF(Math.round((x-X0)/C),0,nx-1)),worst=(a,b)=>{let m=0;const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/110);for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;m+=(cellCost(x,z)-1)/(n+1)*Math.hypot(b[0]-a[0],b[1]-a[1])}return m},Q=[R[0]];for(let i=0;i<R.length-1;){let k=i+1;const base=[0];for(let j=i+1;j<R.length&&j<i+14;j++)base.push(base[base.length-1]+worst(R[j-1],R[j]));for(let j=Math.min(R.length-1,i+13);j>i+1;j--)if(worst(R[i],R[j])<=base[j-i]+60){k=j;break}Q.push(R[k]);i=k}
 let T=Q;for(let r=0;r<3;r++){const U=[T[0]];for(let i=0;i<T.length-1;i++){const a=T[i],b=T[i+1];U.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}U.push(T[T.length-1]);T=U}
 // a point every 100 metres
 const O=[];let left=0;for(let i=0;i<T.length-1;i++){const a=T[i],b=T[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;left<l;left+=100)O.push({x:a[0]+(b[0]-a[0])*left/l,z:a[1]+(b[1]-a[1])*left/l});left-=l}O.push({x:L.x,z:L.z});let shown=0;for(const p of O){p.n=watchers(s,p.x,p.z,agl);if(p.n)shown+=100}return{P:O,agl,shown}}
const TIERS=[15,25,40,60,90,130,200,320,500];
// the whole thing for this aircraft, worked out again when a gun stops. top: the greatest height at each point that shows you to nobody extra. floor: for the jets, if high is safer than low
function wayIs(s){const w=s.war,k=posts(w).length;if(w.way&&w.way.k===k&&w.way.id===s.craft.id)return w.way;if(s.craft.id==='f35')return w.way={P:[],agl:1300,shown:0,k,id:'f35',high:false}; // nothing down there can reach it
 const heli=!s.jet||s.tilt,deck=s.craft.id==='jet'&&!s.tilt,try_=(deck?[DECK+150]:heli?[s.tilt?30:14]:[90,1300]).map(h=>wayFor(s,h)).filter(Boolean).sort((a,b)=>a.shown-b.shown),q=try_[0]||{P:[],agl:14,shown:0};q.k=k;q.id=s.craft.id;q.high=q.agl>1000;if(deck)q.gate=DECK+150;
 for(const p of q.P){p.y=Math.max(0,s.W.H(p.x,p.z));if(deck){p.lo=DECK;p.top=9999}else if(q.high){p.lo=900;for(const h of[1500,1300,1100])if(watchers(s,p.x,p.z,h)<=p.n)p.lo=h;else break;p.top=9999}else{p.lo=0;p.top=q.agl;for(const h of TIERS)if(h>q.agl){if(watchers(s,p.x,p.z,h)>p.n)break;p.top=h}}}
 // a ceiling that comes down gives warning: nobody can drop 100 metres in a second
 if(!q.high)for(const d of[1,-1])for(let i=d>0?1:q.P.length-2;i>=0&&i<q.P.length;i+=d)q.P[i].top=Math.min(q.P[i].top,q.P[i-d].top+18);
 w.way=q;w.wi=0;return q}
// where you are along it: the nearest point, how far to the side, and a point some distance further on. dir 1 is towards the field, -1 towards the sea
function along(s,dir,m){const q=wayIs(s),P=q.P;if(P.length<3)return null;let b=0,bd=1e12;P.forEach((p,i)=>{const d=(p.x-s.x)**2+(p.z-s.z)**2;if(d<bd){bd=d;b=i}});const j=Math.max(0,Math.min(P.length-1,b+dir*Math.round(m/100)));return{i:b,p:P[b],d:Math.sqrt(bd),to:P[j],end:j===0||j===P.length-1,q}}

// ---------- the other two in your flight ----------
// You fly last of three, so that you can see the other two: one ahead on each side. They steer by you. Where you go low they go low, and where you are careless they pay for it. They can be hit and go down. The helicopters land beside you with their own Marines. The jets each drop one bomb
const FLIGHT={cobra:{fore:[120,-60],side:[-38,45],hp:3,men:0,v:78,heli:true,miss:5,reach:2600},heli:{fore:[95,150],side:[-30,40],hp:2,men:8,v:62},v22:{fore:[150,230],side:[-46,60],hp:3,men:24,v:140},jet:{fore:[170,290],side:[-50,75],hp:4,men:0,v:260,miss:24},f35:{fore:[190,320],side:[-55,85],hp:6,men:0,v:300,miss:9}},TANK=600;
function startFlight(s){const w=s.war,F=FLIGHT[s.craft.id];w.left=TANK+(s.craft.id==='jet'?240:0);w.hd=[0,-1];w.wing=[0,1].map(i=>({i,x:s.x+F.side[i]*2.2,y:s.y+26+i*8,z:s.z-F.fore[i]*1.2,vx:0,vy:0,vz:0,yaw:s.yaw,pitch:0,roll:0,hp:F.hp,flares:3,men:0,go:'wait',sore:0,agl:40,t:0,bomb:i===0||s.craft.id==='jet'?F.men?0:1:0}));for(const q of w.wing)q.huey=!!s.craft.gun&&q.i===1;{const q=w.wing[1],h=w.h;if(q.huey&&h)Object.assign(q,{x:h.x+34,y:h.y+9,z:h.z+42,go:'with',hp:4,yaw:0,agl:50})}w.wing0={x:s.x,z:s.z}}
const lost=w=>w.wing.filter(q=>!flying(q)).length,flying=q=>q.go!=='down'&&q.go!=='gone',airborne=q=>flying(q)&&q.go!=='wait'&&q.go!=='home'&&q.go!=='set';
function wings(s,dt){const w=s.war,F=FLIGHT[s.craft.id],L=w.lz,H=(x,z)=>Math.max(0,s.W.H(x,z)),heli=!!(F.men||F.heli);if(s.flown){const o=w.left;w.left=Math.max(0,o-dt);if(o>120&&w.left<=120)s.ev.push('bingo');if(o>25&&w.left<=25&&!s.off){s.off=true;s.ev.push('empty')}if(!w.left&&!s.dead&&!s.result){die(s,'Time is up, and the tanks are dry.','fuel');return}}
 // over the empty sea the lead jumps ahead. The others go with it
 {const p=w.wing0,jx=s.x-p.x,jz=s.z-p.z;if(Math.hypot(jx,jz)>400){for(const q of w.wing)if(!q.huey){q.x+=jx;q.z+=jz;if(q.px!=null){q.px+=jx;q.pz+=jz}}}p.x=s.x;p.z=s.z}
 // the way the flight is going: your own course, smoothed. Standing still, it is where your nose points
 {const v=Math.hypot(s.vx,s.vz),k=clampF((v-6)/12,0,1),x=-Math.sin(s.yaw)*(1-k)+(v>.1?s.vx/v*k:0),z=-Math.cos(s.yaw)*(1-k)+(v>.1?s.vz/v*k:0),f=Math.min(1,dt*1.3),h=w.hd;h[0]+=(x-h[0])*f;h[1]+=(z-h[1])*f;const l=Math.hypot(...h)||1;h[0]/=l;h[1]/=l}
 const home=Math.hypot(s.x,s.z);for(const q of w.wing){q.sore-=dt;q.t+=dt;if(q.go==='gone')continue;
  if(q.go==='down'){q.vy-=(heli?6.5:9)*dt;q.vx*=1-.25*dt;q.vz*=1-.25*dt;q.yaw+=q.spin*dt;q.roll+=q.spin*.35*dt;q.pitch=Math.max(-.9,q.pitch-.25*dt);q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.y<=H(q.x,q.z)+1){q.y=H(q.x,q.z);q.go='gone';q.at=[q.x,q.y,q.z];w.booms.push([q.x,q.y+1,q.z,1]);s.ev.push('bang')}continue}
  if(q.hp<=0){q.go='down';q.spin=(q.i?-1:1)*(heli?2.4:1.5);q.vy=Math.max(q.vy,0);s.ev.push(q.i?'lost3':'lost2');continue}
  if(q.go==='wait'){if(s.agl>10&&s.flown)q.go='with';else{q.y+=Math.sin(q.t*.8+q.i)*.12*dt;continue}}
  const side=F.side[q.i];let P,land=false;
  if(q.huey){const h=w.h;if(q.go==='with'&&h.go==='out'&&near3(h,L)<260){q.go='in';if(!q.spot){const[a,b]=openGround(s.W,L.x+26,L.z+30,9);q.spot={x:a,z:b}}}if((q.go==='in'||q.go==='set')&&(h.go==='back'||h.go==='home'))q.go='with'}
  if(q.go==='with'&&F.men&&s.phase==='out'&&near3(s,L)<F.fore[q.i]+(s.tilt?420:230)){q.go='in';if(!q.spot){const u=w.hd[0],v=w.hd[1],f=s.tilt?46:31,l=(q.i?1:-1)*(s.tilt?30:20),[a,b]=openGround(s.W,L.x+u*f-v*l,L.z+v*f+u*l,9);q.spot={x:a,z:b}}}
  if(!q.huey&&(q.go==='in'||q.go==='set')&&s.phase==='land'&&s.agl>5){q.go='with'}
  if(q.go==='with'&&s.phase==='land'&&home<900&&!q.huey)q.go='home';
  if(q.go==='in'||q.go==='set'){const d=Math.hypot(q.spot.x-q.x,q.spot.z-q.z),g=H(q.spot.x,q.spot.z);P={x:q.spot.x,z:q.spot.z,y:g+(d<5?0:4+Math.min(26,d*.16))};land=true;if(d<5&&q.y<g+.25){q.go='set';q.y=g;q.vx=q.vy=q.vz=0;q.men=Math.min(q.huey?8:F.men,q.men+dt*w.rate)}}
  else if(q.go==='home'){const a=q.t*.09*(heli?1:1.6)+q.i*3.14,R=heli?420:1500;P={x:Math.sin(a)*R,z:Math.cos(a)*R,y:heli?90:420}}
  else if(q.huey){const h=w.h,c=Math.cos(h.yaw),n=Math.sin(h.yaw);P={x:h.x+c*34+n*46,z:h.z-n*34+c*46,y:h.y+7};P.y=Math.max(P.y,H(P.x,P.z)+9)}
  else{const[a,b]=w.hd,f=F.fore[q.i];P={x:s.x+a*f-b*side,z:s.z+b*f+a*side,y:s.y+(q.i?2:0)};if(heli&&s.agl<60)P.y=H(P.x,P.z)+Math.max(9,s.agl);P.y=Math.max(P.y,H(P.x,P.z)+(heli?9:40)+(woody(s.W,P.x,P.z)?14:0))}
  // a spring that knows how fast its place is moving. At 4x the place moves four times as fast, and so do they
  const X=q.px==null?P:{x:q.px,y:q.py,z:q.pz},tv=[(P.x-X.x)/dt,(P.y-X.y)/dt,(P.z-X.z)/dt],cap=F.v*4.4,f=Math.min(1,dt*3);if(Math.hypot(tv[0],tv[2])<cap)q.tv=(q.tv||[0,0,0]).map((v,i)=>v+(tv[i]-v)*f);else q.tv=[0,0,0];q.px=P.x;q.py=P.y;q.pz=P.z;
  if(w.trip&&!land&&q.go==='with'&&!q.huey){const f=Math.min(1,dt*1.2);q.vx=q.tv[0]/Math.max(1,w.trip.m);q.vz=q.tv[2]/Math.max(1,w.trip.m);q.vy=0;q.x+=q.tv[0]*dt+(P.x-q.x)*f;q.z+=q.tv[2]*dt+(P.z-q.z)*f;q.y=Math.max(H(q.x,q.z)+8,q.y+(P.y-q.y)*f);q.agl=q.y-H(q.x,q.z);const t=wrapF(Math.atan2(-w.hd[0],-w.hd[1])-q.yaw);q.yaw=wrapF(q.yaw+t*Math.min(1,dt*2));q.roll+=(clampF(t*1.5,-.6,.6)-q.roll)*Math.min(1,dt*2);q.pitch+=((heli&&!s.tilt?-.09:.03)-q.pitch)*Math.min(1,dt*2);continue}
  if(q.go==='set'){q.pitch*=1-dt*2;q.roll*=1-dt*2;q.agl=0;continue}
  const k1=land?.35:.8,k2=land?1.5:1.9,mx=(land?7:heli?14:34)*(w.trip?6:1),ax=(P.x-q.x)*k1+(q.tv[0]-q.vx)*k2,az=(P.z-q.z)*k1+(q.tv[2]-q.vz)*k2,al=Math.hypot(ax,az)||1,c=Math.min(1,mx/al);q.vx+=ax*c*dt;q.vz+=az*c*dt;q.vy+=clampF((P.y-q.y)*1.1+(q.tv[1]-q.vy)*2,-12,12)*(w.trip?3:1)*dt;if(land)q.vy=Math.max(q.vy,-1-Math.max(0,q.y-H(q.x,q.z))*.35);const gy=H(q.x,q.z);q.x+=q.vx*dt;q.y=Math.max(gy+(land?0:3),q.y+q.vy*dt);q.z+=q.vz*dt;q.agl=q.y-gy;
  const v=Math.hypot(q.vx,q.vz),to=v>8?Math.atan2(-q.vx,-q.vz):q.yaw,t=wrapF(to-q.yaw),fw=-(Math.sin(q.yaw)*ax+Math.cos(q.yaw)*az)*c;q.yaw=wrapF(q.yaw+t*Math.min(1,dt*2));q.roll+=(clampF(t*(heli?1.1:2.6),-1,1)-q.roll)*Math.min(1,dt*2);q.pitch+=((heli&&!s.tilt?clampF(-fw*.03-v*.0018*(w.trip?.3:1),-.25,.25):.03)-q.pitch)*Math.min(1,dt*2);
  // one bomb each, once you have dropped yours
  if(q.bomb&&w.bombs<WAR.bombs[s.craft.id]&&q.go==='with'){const G=alive(w).find(g=>near3(g,q)<(F.reach||520)&&!w.wing.some(o=>o.aim===g)&&!w.tow.some(m=>m.g===g));if(G){q.bomb=0;q.aim=G;q.fall=F.reach?near3(G,q)/190:Math.sqrt(2*Math.max(20,q.agl)/9.8)}}
  if(q.fall>0&&(q.fall-=dt)<=0){const n=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.6*F.miss,x=q.aim.x+n(),z=q.aim.z+n();if(Math.hypot(x-s.x,z-s.z)>90||s.agl>120)bang(s,x,H(x,z),z,F.reach?.7:1)}}}
