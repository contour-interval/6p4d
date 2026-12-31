// AV-8B Harrier II as the Marines flew it from USS Nassau and King Abdul Aziz in 1991: the first model, with the glass eye in the nose and no bump on top.
// Measured off seven photographs (src/tools/bundle_h.py). z = 0 is a little behind the middle; the ground is y = 0 with the legs squashed
function harrierMesh(){const{tri,quad,grid,tube,box,wing,foil,both,done}=forge();
 // the front body: half width, underside and top along its length
 const nose=table([[-6.68,.09,1.82,2.0],[-6.57,.13,1.78,2.07],[-6.4,.2,1.72,2.14],[-6.1,.285,1.63,2.24],[-5.7,.37,1.52,2.36],[-5.25,.43,1.42,2.45],[-4.9,.455,1.35,2.45],[-4.3,.47,1.27,2.44],[-3.7,.475,1.19,2.44],[-3.0,.475,1.12,2.44],[-2.5,.47,1.08,2.44]]);
 const NR=[...Array(13).keys()].map(i=>{const a=i/12*Math.PI,q=Math.sin(a),c=-Math.cos(a);return[Math.abs(q)**.9,.5+.5*Math.sign(c)*Math.abs(c)**.95]});
const hood=table([[-5.12,.06,.01,2.45],[-4.95,.235,.115,2.44],[-4.7,.34,.24,2.43],[-4.4,.425,.385,2.42],[-4.05,.48,.54,2.42],[-3.62,.495,.625,2.41],[-3.25,.485,.56,2.41],[-2.95,.455,.455,2.4],[-2.6,.4,.34,2.4],[-2.2,.33,.245,2.42],[-1.9,.28,.2,2.42]]); const sill=z=>hood(z)[0]*1.01,nat=(z,i,s)=>{const[w,b,t]=nose(z),k=clamp((z+5.5)/.42,0,1);let x=w*NR[i][0],y=b+(t-b)*NR[i][1];if(i>6){const e=z<-5.1?.06:sill(z),m=b+(t-b)*.5,Q=i===7?[w*.5+Math.max(w*.47,e*.5),lerp(m,2.42,.55)]:[e*(12-i)/4,2.425];x=lerp(x,Q[0],k);y=lerp(y,Q[1],k)}return[s*x,y,z]},NZ=[-6.68,-6.55,-6.35,-6.05,-5.7,-5.42,-5.1,-4.75,-4.4,-4.05,-3.7,-3.3,-2.95,-2.5];
 both(s=>grid(NZ.map(z=>NR.map((_,i)=>nat(z,i,s))),(i,j)=>i>=6&&i<=11&&j>=8?null:0,o=>[0,1.85,o[2]]));
 tube([[0,1.91,-6.64],[0,1.91,-6.72]],[.115,.095],12,3,3);tube([[0,1.91,-6.71],[0,1.91,-6.745]],[.07,.05],10,11);
 // the tub, seat and panel under the glass
 {const z0=-5.06,z1=-2.96;quad([-.36,1.75,z0],[.36,1.75,z0],[.36,1.75,z1],[-.36,1.75,z1],5,[0,1,0]);both(s=>{const T=[-5.06,-4.75,-4.4,-4.05,-3.7,-3.3,-2.96].map(z=>{const p=nat(z,8,s);return[p,[s*Math.min(.36,Math.abs(p[0])),1.75,z]]});grid(T,5,o=>[s*2,o[1],o[2]])});quad([-.36,1.75,z1],[.36,1.75,z1],[.4,2.5,z1],[-.4,2.5,z1],5,[0,0,-1])}
 box(0,2.36,-4.62,.62,.2,.24,2,-.35);box(0,2.56,-4.62,.16,.18,.1,3,-.3);box(0,2.1,-3.72,.44,.34,.42,6);box(0,2.42,-3.4,.42,.66,.14,6,.2);box(0,2.76,-3.29,.28,.2,.16,2,.2);both(s=>box(s*.33,2.18,-3.95,.12,.22,.7,2));tube([[0,1.8,-4.2],[0,2.22,-4.12]],.02,5,2);
 // the big bubble: windscreen, arch, sliding hood, then the solid fairing behind it that slopes into the spine
 const HZ=[-5.12,-4.95,-4.7,-4.4,-4.07,-4.02,-3.62,-3.25,-2.98,-2.92,-2.55,-2.2,-1.9],HN=12;
 const hat=(z,k)=>{const[w,h,b]=hood(z),a=k/HN*Math.PI,lean=z>-4.4&&z<-3.2?.1*(1-Math.sin(a)):0;return[-w*Math.cos(a)*(1+.03*Math.sin(2*a)**2),b+h*Math.sin(a)**.92,z+lean]};
 grid(HZ.map(z=>[...Array(HN+1).keys()].map(k=>hat(z,k))),(i,k)=>i===4?2:i>=9?0:i===8?2:1,o=>[0,2.3,o[2]]);
 both(s=>tube(HZ.slice(1,9).map(z=>{const p=hat(z,s<0?0:HN);return[p[0],p[1]+.012,p[2]]}),.02,4,0,false));
 {const L=[];for(let i=0;i<13;i++){const z=-3.88+i*.07;for(const k of[i%2?4.2:5.1]){const p=hat(z,k);L.push([p[0]*.985,p[1]-.012,z])}}both(s=>tube(L.map(p=>[p[0]*s,p[1],p[2]]),.006,3,3,false))}
 // the wide middle, from the intake lips back to the tail
 const A=[[0,0],[.3,.004],[.5,.025],[.7,.1],[.87,.22],[.975,.385],[1,.54],[.965,.67],[.88,.78],[.74,.87],[.56,.935],[.38,.97],[.2,.99],[0,1]],B=[[0,0],[.2,.012],[.4,.05],[.6,.12],[.78,.22],[.93,.36],[1,.52],[.97,.66],[.88,.78],[.74,.875],[.56,.94],[.38,.975],[.2,.993],[0,1]];
 const mid=table([[-3.3,1.13,1.07,2.56],[-2.8,1.155,1.05,2.58],[-2.2,1.15,1.02,2.61],[-1.6,1.09,.94,2.64],[-1.0,1.0,.86,2.62],[0,.93,.79,2.53],[1,.87,.77,2.41],[2,.78,.77,2.285],[3,.68,.785,2.165],[3.85,.575,.81,2.055],[4.8,.44,.89,1.92],[5.5,.335,1.02,1.835],[6.1,.25,1.17,1.77],[6.6,.19,1.33,1.72]]);
 const mat=(z,i,s,d,dz)=>{const[w,b,t]=mid(z),k=clamp((z+1)/4,0,1),fx=lerp(A[i][0],B[i][0],k),fy=lerp(A[i][1],B[i][1],k);let x=w*fx,y=b+(t-b)*fy;if(d){const cx=.62,cy=1.82,l=Math.hypot(x-cx,y-cy)||1;if(x>.3||y<1.8){x-=(x-cx)/l*d;y-=(y-cy)/l*d}}return[s*x,y,z+(dz||0)]};
 const rake=i=>.12*(A[i][1]-.5)-.09*A[i][0],MZ=[-3.12,-2.9,-2.5,-2.1,-1.6,-1.0,-.4,.3,1,1.7,2.4,3.1,3.85,4.5,5.1,5.7,6.2,6.6];
 both(s=>{const N=A.map((_,i)=>i);
  // lips: rounded, from the duct wall out over the edge
  grid([[-2.3,.23,0],[-2.75,.2,0],[-3.1,.16,0],[-3.24,.115,0],[-3.3,.07,0],[-3.27,.025,0]].map(([z,d])=>N.map(i=>{const p=mat(-3.3,i,s,d);p[2]=z+rake(i)*clamp((-2.3-z)/.7,0,1);return p})).concat([N.map(i=>{const p=mat(-3.12,i,s);p[2]+=rake(i)*.9;return p})]),(i,j)=>i<1?8:i<2?5:0,o=>i0(o,s));
  grid(MZ.map((z,k)=>N.map(i=>{const p=mat(z,i,s);if(k<2)p[2]+=rake(i)*(k?.5:.9);return p})),0,o=>[0,(mid(o[2])[1]+mid(o[2])[2])/2,o[2]]);
  // the front of the engine, a long way in
  const F=N.map(i=>{const p=mat(-3.3,i,s,.23);p[2]=-2.3;return p});for(let i=0;i<F.length-1;i++)tri([s*.6,1.8,-2.32],F[i],F[i+1],8,[0,0,-1]);tri([s*.6,1.8,-2.32],F[0],F[F.length-1],8,[0,0,-1])});
 function i0(o,s){const l=Math.hypot(Math.abs(o[0])-.62,o[1]-1.82)||1,d=o[2]>-3.2?-1:0;return d?[o[0]+(o[0]-s*.62)/l,o[1]+(o[1]-1.82)/l,o[2]]:[o[0],o[1],o[2]+1]}
 tube([[0,1.71,6.3],[0,1.6,6.55],[0,1.54,6.8],[0,1.5,7.1],[0,1.47,7.3],[0,1.46,7.4]],[[.16,.14],[.185,.185],[.19,.19],[.175,.18],[.11,.115],[.04,.04]],10,0);tube([[0,1.46,7.39],[0,1.46,7.45]],.025,6,3);
 // fin, with the cooling scoop that runs into its foot, and the keel fin below
 foil([[1.72,5.0,6.6,.15],[2.1,4.0,6.7,.14],[2.17,4.35,6.71,.14],[2.24,4.72,6.73,.14],[2.38,5.02,6.76,.135],[2.63,5.35,6.82,.125],[2.87,5.68,6.88,.115],[3.12,6.0,6.94,.1],[3.34,6.31,6.99,.08],[3.45,6.55,7.01,.06],[3.51,6.86,7.03,.03]].map(([y,a,b,h])=>[[0,y,a],[0,y,b],h]),[1,0,0],0,5);
 tube([[0,2.1,3.84],[0,2.1,4.05],[0,2.08,4.5],[0,2.0,5.0]],[[.085,.075],[.09,.08],[.085,.08],[.05,.05]],8,0,false);tube([[0,2.1,3.85],[0,2.1,3.87]],.07,8,8);
 foil([[1.35,4.6,6.52,.13],[.9,4.45,6.42,.13],[.72,4.9,6.36,.1],[.6,5.45,6.29,.07],[.53,5.95,6.18,.03]].map(([y,a,b,h])=>[[0,y,a],[0,y,b],h]),[1,0,0],0,4);
 both(s=>foil([[[s*.2,1.84,5.05],[s*.2,1.57,6.55],.13],[[s*1.2,1.42,5.78],[s*1.2,1.28,6.7],.09],[[s*2.05,1.06,6.4],[s*2.05,1.02,6.82],.045],[[s*2.12,1.04,6.5],[s*2.12,1.01,6.8],.02]],[.35*s,.93,0],0,5));
 // wings: x, front edge (y, z), back edge (y, z), thickness. They droop, and the thick inner part grows out of the spine
 const W=[[.55,2.36,-1.55,2.2,1.75,.36],[.95,2.31,-1.22,2.12,1.72,.35],[1.45,2.12,-.77,1.98,1.93,.3],[2.35,1.76,.1,1.76,2.27,.23],[2.6,1.69,.32,1.68,2.34,.21],[3.5,1.41,1.04,1.42,2.56,.14],[4.35,1.2,1.62,1.19,2.72,.09],[4.52,1.15,1.8,1.15,2.73,.07],[4.62,1.13,2.05,1.13,2.66,.03]];
 both(s=>{foil(W.map(([x,a,b,c,d,h])=>[[s*x,a,b],[s*x,c,d],h]),[.22*s,.975,0],0,6);
  // the small extra wing in front of the root
  foil([[[s*.62,2.43,-2.25],[s*.62,2.36,-.6],.07],[[s*1.0,2.34,-1.75],[s*1.0,2.28,-.6],.05],[[s*1.44,2.16,-.95],[s*1.44,2.13,-.6],.03]],[.3*s,.95,0],0,4);
  // the flap, hanging a little, and the aileron joint
  foil([[[s*.98,1.98,1.5],[s*.98,1.66,2.42],.13],[[s*2.45,1.67,2.08],[s*2.45,1.46,2.8],.09]],[.2*s,.95,.3],0,3);
  // the leg's pod sticks out behind the wing, with the leg's fairing under it
  tube([[s*2.59,1.6,.9],[s*2.59,1.6,1.4],[s*2.59,1.62,2.1],[s*2.59,1.63,2.75],[s*2.59,1.64,3.02]],[[.05,.06],[.13,.15],[.15,.15],[.13,.13],[.09,.1]],8,0);tube([[s*2.59,1.64,3.02],[s*2.59,1.64,3.04]],[.075,.07],8,2);
  wing([s*2.59,1.55,1.45],[s*2.59,1.55,2.12],[s*2.59,1.0,1.58],[s*2.59,1.0,1.98],.3,[1,0,0],0,3);wing([s*2.6,1.76,.16],[s*2.6,1.76,.9],[s*2.6,1.9,.3],[s*2.6,1.86,.7],.05,[1,0,0],0,3);
  // racks for bombs: three a side
  for(const[x,z,y,l,h]of[[1.97,-.15,1.78,1.55,.44],[3.28,1.0,1.4,1.15,.3],[3.95,1.35,1.23,1.0,.24]]){wing([s*x,y,z+.1],[s*x,y,z+l],[s*x,y-h,z-.12],[s*x,y-h,z+l-.18],.09,[1,0,0],0,3);tube([[s*x,y-h,z-.14],[s*x,y-h,z+l*.5],[s*x,y-h,z+l-.2]],[.04,.065,.045],6,0)}
  // guns in one long pod, the other holds the rounds, each with a strake to trap the warm air
  tube([[s*.4,.74,-2.0],[s*.4,.71,-1.72],[s*.4,.67,-1.1],[s*.4,.61,0],[s*.4,.6,.7],[s*.4,.68,1.25]],[[.07,.08],[.15,.18],[.2,.24],[.21,.25],[.2,.24],[.08,.1]],9,0);
  if(s<0){tube([[-.4,.74,-1.95],[-.4,.745,-2.28]],.045,8,3);tube([[-.4,.745,-2.27],[-.4,.745,-2.29]],.03,6,8)}
  wing([s*.52,.62,-1.2],[s*.52,.62,1.0],[s*.7,.3,-.9],[s*.7,.3,1.0],.018,[1,.4*s,0],0,2);
  // rear: hot plate behind the nozzle, blade aerials, tail lamps
  box(s*.36,2.02,3.32,.02,.02,.02,0)});
 // left side only: the refuelling arm, folded along the top of the intake
 tube([[-.86,2.47,-.75],[-.95,2.52,-1.2],[-1.0,2.52,-1.9],[-1.03,2.54,-2.3]],[[.05,.05],[.1,.1],[.1,.1],[.075,.075]],8,0);tube([[-1.03,2.54,-2.3],[-1.05,2.57,-2.55]],[.05,.045],8,3);
 // on the back: two little scoops, a lamp, the blade aerial; on the nose: the yaw vane and the air data probes; below, more aerials
 both(s=>{tube([[s*.3,2.63,-1.95],[s*.3,2.6,-1.55]],[.07,.045],7,0);tube([[s*.3,2.635,-1.96],[s*.3,2.635,-1.97]],.05,7,8);tube([[s*.33,1.72,-5.98],[s*.47,1.7,-6.02],[s*.47,1.7,-6.3]],.012,4,3)});
 tube([[0,2.44,1.0],[0,2.52,1.0]],[.06,.04],8,10);wing([0,2.46,.52],[0,2.45,.72],[0,2.72,.4],[0,2.72,.5],.12,[1,0,0],2,2);tube([[0,2.35,-5.72],[0,2.53,-5.74]],.01,4,2);box(0,2.55,-5.72,.012,.07,.12,2);wing([0,1.5,-5.62],[0,1.5,-5.45],[0,1.36,-5.56],[0,1.36,-5.48],.12,[1,0,0],2,2);wing([0,.8,2.1],[0,.8,2.32],[0,.58,2.22],[0,.58,2.32],.12,[1,0,0],2,2);
 return done(38)}
// what is stuck on: four nozzles that turn, the wheels
const harrierNoz=hot=>{const m=hot?7:0;return s=>{
 // a square-ended box with three blades across its mouth
 const R=[[-.52,.2,.05],[-.3,.33,.2],[-.1,.34,.26],[.25,.29,.27],[.52,.24,.26]].map(([z,h,w])=>[[-w,-h*.7],[-w*.7,-h],[w*.7,-h],[w,-h*.7],[w,h*.7],[w*.7,h],[-w*.7,h],[-w,h*.7],[-w,-h*.7]].map(([x,y])=>[s*(.12+x),y,z]));
 const f=forge();f.grid(R,m,o=>[s*.12,0,o[2]]);f.tube([[-s*.16,0,0],[s*.04,0,0]],.34,14,m);const I=R.slice(2).reverse().map((r,i)=>r.map(p=>[s*.12+(p[0]-s*.12)*.88,p[1]*.88,p[2]-(i?0:.01)]));f.grid(I,8,o=>[s*.12+(o[0]-s*.12)*3,o[1]*3,o[2]]);f.grid([R[4],I[0]],3,[s*.12,0,-1]);for(const x of[-.09,.09])f.box(s*.12+x,0,.33,.02,.46,.36,m);return rigid(f.done(40),165)}};
const harrierLeg=(r,h,two,small)=>{const f=forge(),X=two?[-.19,.19]:[0],y=r-h;for(const x of X){f.tube([[x-r*.26,y,0],[x-r*.18,y,0],[x+r*.18,y,0],[x+r*.26,y,0]],[r*.86,r,r,r*.86],18,4);f.tube([[x-r*.28,y,0],[x+r*.28,y,0]],r*.52,12,3);f.tube([[x-r*.3,y,0],[x+r*.3,y,0]],r*.2,8,2)}
 if(two){f.tube([[-.3,y,0],[.3,y,0]],.045,7,3);f.tube([[0,y,0],[0,0,-.03]],[.07,.085],9,3);f.tube([[0,y+.2,.02],[0,-.02,.4]],.03,6,3)}
 else{f.tube([[-r*.42,y,0],[-r*.42,y+r*.9,small?0:.1],[0,y+r*1.22,small?0:.12],[r*.42,y+r*.9,small?0:.1],[r*.42,y,0]],r*.11,6,3);f.tube([[0,y+r*1.2,small?0:.12],[0,lerp(y,0,.62),small?0:.1]],small?.035:.055,8,3);f.tube([[0,lerp(y,0,.5),small?0:.1],[0,.1,small?0:.06]],small?.055:.075,8,0);if(!small){f.tube([[.0,lerp(y,0,.62),.0],[0,-.02,-.42]],.025,6,3);f.tube([[.13,lerp(y,0,.7),.0],[.13,lerp(y,0,.7),-.06]],.06,8,3,11)}}
 return rigid(f.done(40))};
// where the nozzles and legs go: x, y, z
const HNOZ=[[.9,1.68,-1.62,0],[.84,1.5,.12,1]],HLEG=[[0,1.12,-2.4,.33,0,0],[0,.8,1.21,.33,1,0],[-2.59,1.05,1.76,.17,0,1],[2.59,1.05,1.76,.17,0,1]];
const harrierSheet=D=>{const{line,box:bx,rivets,fill,soot,text,ink}=D;
 // skin seams: frames down the body, long seams, rows of rivets
 for(const z of[-6.02,-5.3,-3.2,-2.05,-.7,.85,1.9,2.9,3.95,4.95,6.0])line('sides',[[z,.7],[z,2.7]],.012);for(const z of[-5.26,-2.0,-.66,.9,1.95,2.95,4.0,5.0])rivets('sides',z,.8,z,2.5);
 line('sides',[[-6,1.82],[-3.4,1.8]],.01,.35);line('sides',[[-.7,2.12],[4.9,1.62]],.01,.35);line('sides',[[.9,1.2],[6,1.35]],.01,.35);rivets('sides',.9,1.24,5.9,1.38,.06);
 // blow-in doors: a ring of small dark doors round each intake, just behind the lip
 for(const y of[1.3,1.54,1.78,2.02,2.22])for(const s of[0]){fill('sides',-2.98,y,-2.72,y+.17,-.86);bx('sides',-2.99,y-.01,-2.71,y+.18,.012,.7)}for(const q of[.62,.84])for(const s of[-1,1]){fill(2,-2.98,s*q,-2.72,s*(q+.15),-.86)}
 // nose: the camera's joint, the numbers' panel, steps and catches
 line('all',[[-6.46,-1.4],[-6.46,3]],.014);rivets('sides',-5.98,1.6,-5.98,2.2);bx('sides',-5.62,1.55,-5.36,1.84,.012,.5);bx('sides',-4.9,1.4,-4.45,1.7,.012,.5);bx('sides',-4.2,1.32,-3.85,1.55,.012,.45);bx('sides',-3.66,1.95,-3.48,2.2,.012,.45);fill('sides',-4.56,2.0,-4.5,2.1,-.5);
 for(const[a,b]of[[-5.55,-5.1],[-4.75,-4.3]])fill('sides',a,1.5,b,1.53,.34);
 // nozzle bays: scorched metal behind the back pair, scuffed paint behind the front pair
 fill('sides',.35,1.12,1.75,1.86,-.2);for(let i=0;i<6;i++)line('sides',[[.45+i*.22,1.12],[.45+i*.22,1.86]],.01,.5);bx('sides',.35,1.12,1.75,1.86,.016,.6);soot('sides',.5,1.5,2.6,.6,.12,150);soot('sides',-1.2,1.6,1.0,.4,.07,60);
 // cooling grilles and doors on the back body
 for(const z of[3.12,3.4])for(let i=0;i<5;i++)fill('sides',z+i*.045,1.82,z+i*.045+.022,2.02,-.62);bx('sides',3.06,1.79,3.68,2.05,.012,.55);bx('sides',2.3,1.2,2.75,1.5,.012,.45);bx('sides',4.2,1.15,4.6,1.4,.012,.45);bx('sides',5.05,1.2,5.4,1.42,.012,.45);
 // fin: rudder, tip, the pale strip light
 line('sides',[[6.12,1.76],[6.62,3.3]],.016,.55);line('sides',[[6.45,3.24],[7.0,3.24]],.012);line('sides',[[4.9,2.34],[6.2,2.34]],.01,.35);rivets('sides',5.3,2.5,6.45,3.3);ink('sides',.6,(X,Y,x,k)=>{x.lineWidth=.035*k;x.beginPath();x.moveTo(X(5.72),Y(2.38));x.lineTo(X(6.12),Y(2.92));x.stroke()});
 // wing: spars, ribs, fuel caps, the joints of flap and aileron, dark walkways by the root
 for(const s of[-1,1]){const P=[[.95,-1.1,1.6],[4.5,1.85,2.68]],at=(x,q)=>{const t=(x-P[0][0])/(P[1][0]-P[0][0]),a=lerp(P[0][1],P[1][1],t),b=lerp(P[0][2],P[1][2],t);return[lerp(a,b,q),s*x]};
  for(const q of[.1,.34,.58])line('decks',[at(1,q),at(4.4,q)],.012,.4);line('decks',[at(2.75,.76),at(4.3,.74)],.02,.7);line('decks',[at(1,.86),at(2.45,.84)],.02,.7);for(const x of[1.45,2.0,2.72,3.3,3.85,4.3])line('decks',[at(x,.02),at(x,.8)],.01,.38);for(const x of[1.4,2.05,2.77,3.35,3.9])rivets('decks',...at(x,.05),...at(x,.75));for(const q of[.13,.37,.55])rivets('decks',...at(1.05,q),...at(4.35,q),.07);
  for(const[x,q]of[[1.7,.45],[2.3,.22],[3.05,.48]])bx('decks',at(x,q)[0]-.09,s*(x-.09),at(x,q)[0]+.09,s*(x+.09),.012,.5);for(let i=0;i<9;i++){const p=at(2.9+i*.17,.3);fill(2,p[0]-.05,p[1]-.012,p[0]+.05,p[1]+.012,-.6)}fill(2,-.7,s*.98,1.2,s*1.28,-.14);
  line('decks',[[5.5,s*.5],[6.55,s*1.95]],.012,.4);line('decks',[[6.15,s*.3],[6.6,s*2.0]],.012,.4);rivets('decks',5.6,s*.7,6.5,s*1.9)}
 for(const z of[-6.02,-5.3,-2.05,-.7,.85,1.9,2.9,3.95])line('decks',[[z,-.95],[z,.95]],.011,.38);line('decks',[[-1.9,0],[3.8,0]],.01,.35);for(const s of[-1,1])line('decks',[[-1.9,s*.5],[3.8,s*.3]],.01,.35);
 // engine cover on the back, and the underside: wheel doors, soot from the jets, oil
 bx(2,-1.7,-.42,1.6,.42,.018,.6);for(const s of[-1,1])rivets(2,-1.65,s*.45,1.55,s*.45);bx(3,-2.9,-.26,-1.9,.26,.018,.65);bx(3,.5,-.32,1.95,.32,.018,.65);bx(3,2.3,-.32,3.4,.32,.014,.55);soot(3,.2,0,4.5,1.2,.13,200);soot(3,-1.4,0,2,1.2,.08,80);soot(2,1.2,0,3,.9,.05,60);soot('sides',-3.2,1.2,1.4,.3,.06,50);
 // markings, small and dark as they were that year
 const W='"Arial Narrow","Helvetica Neue",Arial,sans-serif';text('sides','05',-5.72,1.96,.3,.08,W);text('sides','MARINES',5.72,2.0,.17,.08,W);text('sides','CG',6.3,2.72,.27,.08,W);text('sides','VMA-231',4.35,1.72,.1,.08,W);text('sides','JET INTAKE',-2.35,2.02,.07,.1);text('sides','DANGER',-2.35,1.68,.09,.1);
 ink('sides',.08,(X,Y,x,k,f)=>{const d=f===1?-1:1;x.lineWidth=.05*k;x.beginPath();x.moveTo(X(-2.68),Y(2.3));x.lineTo(X(-1.95),Y(1.85));x.lineTo(X(-2.68),Y(1.4));x.stroke()});
 D.star('sides',-.6,1.86,.15,.08);D.star(2,1.65,-3.45,.24,.08);D.star(3,1.75,3.45,.24,.08)};
