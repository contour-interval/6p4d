// The flying, with no drawing, so it can be tested in Node. Metres, seconds, radians. The nose points to minus z.
// Everything worth tuning is in CRAFT, JET and STAGES. rotor3 and toWorld are in wreck.js.
// One set of handling per aircraft, as near the real thing as a thumb can stand. Which aircraft you pick is how hard it is.
// To add one: a line here, a skin in game.js, and a branch in step() if it flies in a new way (fly 'rotor', 'vector' or 'wire').
// real: how much of the awkward truth is left in (rotor lag and cross-coupling, sideways drift, sinking in your own downwash, sideslip roll)
const CRAFT=[
 {id:'f35',name:'F-35B',fly:'wire',hover:.6,note:'The computer flies, you make suggestions. Get up some speed, then press Convert and it turns into a fighter.',K:{hitV:4,hitH:4,hitT:.45,real:0,level:3}},
 {id:'jet',name:'Harrier',fly:'vector',hover:.75,note:'It can stall, spin and roll over, and the real pilot has throttle and nozzles in one hand.',K:{level:.4,drag:.22,sink:.5,wobble:.05,hitV:3.6,hitH:3,hitT:.3,real:.7}},
 {id:'heli',name:'Huey',fly:'rotor',men:8,hover:.5,note:'A UH-1N at full weight. Every control upsets all the others, and there is not much engine to spare.',K:{torque:1.1,yawDamp:1.1,level:1.1,drag:.08,sink:.5,lag:.28,wobble:.09,hitV:3.4,hitH:3,hitT:.35,real:1}},
 {id:'v22',name:'V-22',fly:'tilt',men:24,hover:.7,note:'A helicopter that becomes an aeroplane if you tilt the rotors slowly enough. Do not come straight down in it.',K:{level:1.5,drag:.1,sink:.3,wobble:.05,hitV:3.7,hitH:3,hitT:.3,real:.6}},
 {id:'cobra',name:'Cobra',fly:'rotor',gun:true,hover:.53,note:'An AH-1W, which is a Huey rotor on something a metre wide. You fly and pick the target. The gunner does the aiming.',K:{torque:1.1,yawDamp:1.2,level:1.1,drag:.08,sink:.5,lag:.24,wobble:.07,hitV:3.7,hitH:3,hitT:.35,real:.9},
  // AH-1W at 13,400 lb: the same 48 ft, two blades with a much wider chord, and 2,030 horsepower through the gearbox
  rotor:{m:6100,R:7.315,A:168.1,om:32.6,sig:.0729,a:5.73,I:4900,P:1.515e6,f:2.15,hub:4.05}}];
// Real sizes and weights, in SI units. numbers.test.cjs flies each aircraft to its limits and compares them with the published figures.
const KT=.5144,SOUND=y=>340-Math.min(45,Math.max(0,y)*.0041),AIRD=y=>Math.exp(-Math.max(0,y)/9300);
// AV-8B at 8,000 kg: wing 22.6 square metres, 104.5 kN. wing is the speed at which it carries the aircraft at a lift coefficient of 1.
// ram: the drag of swallowing 208 kg of air a second, which is what limits its top speed
const JET={push:1.332,spool:.38,wing:75,slope:4.2,base:.4,stall:.3,arm:2.4,nozDeg:98.5,hoverStop:.914,nozRate:1.1,cd:6.6e-5,ram:.026,maxG:7.8};
// F-35B at 20 tonnes: wing 42.7 square metres, 120 kN dry and 182 kN with the afterburner. In hover mode the lift fan, the tail nozzle and the roll posts hold it up
const F35={wing:86.6,slope:3.6,base:.15,clmax:1.5,dry:6,wet:9.1,cd:2.6e-5,maxG:7,fast:128,down:240*KT,up:150*KT,conv:10};
// UH-1N at 10,500 lb: 48 ft rotor with two blades, 324 turns a minute, 1,290 horsepower through the gearbox. A blade-element and momentum rotor
const HUEY={m:4763,R:7.315,A:168.1,om:33.9,sig:.0514,a:5.73,I:4100,P:962e3,f:3.05,hub:3.9};
const STAGES=[
 {name:'Training',place:'Training field',brief:'Hover, land, move, wind, a lap, land. One run, against the clock. If you crash you carry on from there, for twenty seconds.',legs:[
  {name:'Hover',ring:[0,10,0]},{name:'Land',land:true},{name:'Move',ring:[34,8,-30]},{name:'Wind',ring:[-24,8,-26],wind:5.5},{name:'Lap',gates:[[25,14,-140],[110,17,-240],[245,20,-245],[335,18,-130],[300,16,25],[170,14,125]]},{name:'Land',land:true}]},
 {name:'Storm deck',brief:'A destroyer in a storm, with twenty foot swells. Wait for a quiet moment, and put it down before the fuel runs out.',sea:true,wind:7,fuel:120},
 {name:'Just fly',brief:'No clock, no fuel, no job. Climb high before you try anything clever.',free:true,wind:0},
 {name:'Guadalcanal 2031',brief:'',war:true,isle:true,wind:2,who:['v22','f35']},
 {name:'Just fly',brief:'No clock, no fuel, no job, and a great deal of smoke.',free:true,kuwait:true,wind:3},
 {name:'Kuwait 1991',brief:'',war:true,kuwait:true,raid:true,wind:3,who:['heli','cobra','jet']}];
// the menu: where, then what to do there. Each entry of PLACES is one place and the numbers of its jobs in STAGES
const PLACES=[[0,2],[1],[5,4],[3]],JOB=['Training run','','Free flight','','Free flight','Raid'],flies=(st,id)=>!STAGES[st].who||STAGES[st].who.includes(id);
// training times to beat for the third star, in seconds
const PAR={f35:190,jet:270,heli:190,v22:270,cobra:190},PENALTY=20;
// the ship: z runs from the bow (minus) to the stern. The flight deck is right at the back, 45 m from the middle, so pitching throws it about most.
// The whole job is seen from the ship: it steams into the wind, and the sea goes past
const SHIP={mid:-45,deck:8,half:7.6,fwd:-11,aft:12.5,hang:6.6},SWELL=[[.02,.058,.83,1.75],[-.03,.047,.7,.9],[.09,.05,1.05,.45],[-.12,.16,1.6,.28]];
const wave=(x,z,t)=>{let h=0;for(const[a,b,w,k]of SWELL)h+=k*Math.sin(a*x-b*z+w*t);return h};
// roll, pitch and heave come and go, as they do at sea. Every 20 seconds or so there is a lull
function shipAt(t){const E=.26+.74*(.5-.5*Math.cos(t*.29))*(.85+.15*Math.sin(t*.11)),roll=.26*E*Math.sin(.66*t+1)+.02*Math.sin(1.3*t),pitch=.085*E*Math.sin(.8*t)+.008*Math.sin(1.7*t),yaw=.03*E*Math.sin(.37*t),M=rotor3({yaw,pitch,roll}),o=toWorld(M,0,SHIP.deck,-SHIP.mid);return{roll,pitch,yaw,M,E,m:[1.3*E*Math.sin(.45*t+2),1.4*E*Math.sin(.72*t+.8),SHIP.mid],o:[o[0]+1.3*E*Math.sin(.45*t+2),o[1]+1.4*E*Math.sin(.72*t+.8),o[2]+SHIP.mid]}}
function driveShip(s,dt){s.st+=dt;const a=s.ship=shipAt(s.st),b=shipAt(s.st+.02);s.shipN=b;a.v=[0,1,2].map(i=>(b.o[i]-a.o[i])*50)}
const deckY=(a,x,z)=>a.o[1]-(a.M[0][1]*(x-a.o[0])+a.M[2][1]*(z-a.o[2]))/a.M[1][1],aboard=(a,x,y,z)=>{const d=[x-a.o[0],y-a.o[1],z-a.o[2]];return[0,1,2].map(j=>a.M[0][j]*d[0]+a.M[1][j]*d[1]+a.M[2][j]*d[2])};
const onDeck=(a,x,z)=>{const l=aboard(a,x,deckY(a,x,z),z);return Math.abs(l[0])<SHIP.half&&l[2]>SHIP.fwd&&l[2]<SHIP.aft};
// how long until it is quiet: 0 means the next three seconds are good
function lull(s){for(let w=0;w<12;w+=.5){let ok=true;for(let q=0;q<=3&&ok;q+=.375){const t=s.st+w+q,a=shipAt(t);ok=Math.abs(a.roll)<.115&&Math.abs(shipAt(t+.05).o[1]-a.o[1])*20<1.25}if(ok)return w}return 12}
const HOLD=3,RING=4.2,PADR=9,TRUCKR=5,TRUCKH=4.35,GRAV=9.81,EDGE=14000;
const clampF=(v,a,b)=>Math.max(a,Math.min(b,v)),wrapF=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Hard is a different enemy as well as fewer symbols. The game sets this before each flight
let HARD=false;const setHard=v=>{HARD=!!v};
function newTry(stage,W,craft,from){const S=STAGES[stage],cr=CRAFT[craft],wire=cr.fly==='wire',jet=cr.fly!=='rotor',s={tilt:cr.fly==='tilt',S,K:cr.K,W,craft:cr,jet,wire,t:0,full:S.fuel||1,fuel:S.fuel||1,hard:HARD,phase:S.free?'free':'ring',leg:0,clock:from?from.clock:0,breeze:0,spin:0,nr:1,vi:10,torque:0,conv:1,mode:1,want:1,g:1,mach:0,off:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,roll:0,wy:0,wp:0,wr:0,dp:0,dr:0,noz:JET.hoverStop,speed:0,
  lever:0,power:0,down:true,flown:false,hold:0,still:0,top:0,moves:0,bent:0,bias:[0,0,0],sgn:[0,0,0],result:null,dead:null,touch:0,wind:[0,0],truck:{x:0,z:0,yaw:0,vx:0,vz:0,a:0},ev:[]};
 s.y=W.H(0,0)+W.pad;driveTruck(s,0);if(S.sea){s.st=1.5+Math.random()*3;driveShip(s,0);s.phase='land';s.x=4;s.z=42;s.y=17;s.flown=true;s.down=false;s.wait=true;s.lever=s.power=cr.hover;s.cable=0;s.trap=false}if(S.legs)setLeg(s,from?from.leg:0);if(S.war)startWar(s);return s}
function setLeg(s,n){const L=s.S.legs[n],W=s.W;s.leg=n;s.hold=0;s.still=0;s.inRing=false;s.phase=L.land?'land':L.gates?'gates':'ring';s.breeze=L.wind||0;
 if(L.ring){const[a,b,c]=L.ring;s.ring={x:a,y:W.H(a,c)+b+(a||c?0:W.pad),z:c}}
 if(L.gates){const k=s.jet?6:1.7;s.gateR=s.jet?75:17;s.gates=L.gates.map(([x,y,z])=>({x:x*k,y:W.H(x*k,z*k)+y*(s.jet?6:1.8),z:z*k}));s.gate=0;s.ring=s.gates[0]}}
// the next part of the training run. True when there is no next part
const nextLeg=s=>{if(!s.S.legs||s.leg>=s.S.legs.length-1)return true;setLeg(s,s.leg+1);s.ev.push('leg');return false};
function driveTruck(s,dt){const T=s.truck,R=36,v=2.6;T.a+=v/R*dt;T.x=Math.sin(T.a+.5)*R;T.z=-8-Math.cos(T.a+.5)*R;T.vx=Math.cos(T.a+.5)*v;T.vz=Math.sin(T.a+.5)*v;T.yaw=Math.atan2(-T.vx,-T.vz);T.y=s.W.H(T.x,T.z)}
const target=s=>s.war&&s.phase==='out'?{...s.war.lz,vx:0,vz:0,r:30}:s.war&&s.phase==='strike'?{...(airAim(s)||alive(s.war).sort((a,b)=>near3(s,a)-near3(s,b))[0]||s.war.h),vx:0,vz:0,r:30}:s.S.sea?{x:s.ship.o[0],y:s.ship.o[1],z:s.ship.o[2],vx:s.ship.v[0],vz:s.ship.v[2],r:5}:s.S.truck?{x:s.truck.x,z:s.truck.z,y:s.truck.y+TRUCKH,vx:s.truck.vx,vz:s.truck.vz,r:TRUCKR}:{x:0,z:0,y:s.W.H(0,0)+s.W.pad,vx:0,vz:0,r:PADR};
// what is under it: a pad, the truck, or the field
function floorAt(s,x,z,y){if(s.S.sea){const h=deckY(s.ship,x,z);return onDeck(s.ship,x,z)&&y>h-1.4?h:wave(x,z,s.st)}let g=s.W.H(x,z);if(Math.hypot(x,z)<PADR)g=s.W.H(0,0)+s.W.pad;if(s.S.truck){const T=s.truck;if(Math.hypot(x-T.x,z-T.z)<TRUCKR&&y>T.y+TRUCKH-1.1)g=T.y+TRUCKH}return g}
function under(s){if(s.S.sea){const a=s.ship;if(onDeck(a,s.x,s.z)){const y=deckY(a,s.x,s.z);if(s.y>y-1.4){const c=Math.cos(s.yaw),n=Math.sin(s.yaw);return{y,vx:a.v[0],vz:a.v[2],vy:(deckY(s.shipN,s.x,s.z)-y)*50,on:'deck',pitch:a.pitch*c-a.roll*n,roll:a.roll*c+a.pitch*n}}}return{y:wave(s.x,s.z,s.st),vx:0,vz:0,on:'sea'}}if(s.W.wet&&s.W.wet(s.x,s.z))return{y:0,vx:0,vz:0,on:'sea'};const y=floorAt(s,s.x,s.z,s.y),T=s.truck;if(s.S.truck&&Math.hypot(s.x-T.x,s.z-T.z)<TRUCKR&&s.y>T.y+TRUCKH-1.1)return{y,vx:T.vx,vz:T.vz,on:'truck'};return{y,vx:0,vz:0,on:Math.hypot(s.x,s.z)<PADR?'pad':''}}
function die(s,why,kind){if(s.dead||s.result)return;if(kind==='hard'&&Math.cos(s.pitch)*Math.cos(s.roll)<-.2){why='It landed on its hat.'}s.dead={why,kind,t:s.t,v:Math.hypot(s.vx,s.vy,s.vz)};s.ev.push('crash')}
// c: lever 0..1, noz 0 (aft)..1 (braking), pedal -1 (left)..1, sx -1..1 (right), sy -1..1 (forward)
// MV-22B at 52,600 lb: two 38 ft rotors on one gearbox, tilting from straight up to straight ahead, and a 382 square foot wing that is not enough below about 130 knots
const V22={m:23860,A:210.7,P:9.05e6,P0:.95e6,S:35.5,f:3.05,nac:.105,low:.6};
// fly by wire: the thumbs ask for speeds, and the computer sorts out how. Let go and it stops where it is
// In hover mode the lever asks for a speed, the stick asks for up or down, and sideways is drift when slow and a banked turn when fast
const wireV=l=>F35.fast*Math.pow(l,1.7),wireL=v=>Math.pow(clampF(v/F35.fast,0,1),1/1.7);
function wire(s,c,dt,dry,agl){const sn=Math.sin(s.yaw),cs=Math.cos(s.yaw),f=-s.vx*sn-s.vz*cs,r=s.vx*cs-s.vz*sn,q=clampF((f-14)/26,0,1),q2=clampF((f-25)/50,0,1),go=(v,t,a)=>v+clampF(t-v,-a*dt,a*dt);if(s.down&&c.sy>-.1)return;
 // the fan needs time to open up and spin up. Until it has, the wing must do the work, so the computer will not slow down
 const ask=Math.max(wireV(c.lever),s.conv<1?F35.up:0),up=dry?-14:c.sy>0?-Math.min(c.sy*(4+11*q2),.9+Math.max(0,agl)*.4):-c.sy*(3.6+13*q2),nf=go(f,agl<1.5?0:ask,ask>f?4:4.6),nr=go(r,c.sx*7*(1-q)*(agl<.3?.3:1),6),vy=go(s.vy,up,dry?6:7);
 const bank=c.sx*q*(.55+.45*q2),turnR=-GRAV*Math.tan(bank)/Math.max(f,14);s.wy=go(s.wy,-c.pedal*1.1*(1-.85*q)+turnR,3);s.yaw+=s.wy*dt;const S2=Math.sin(s.yaw),C2=Math.cos(s.yaw),w=s.wind[0]*.02*Math.sin(s.t*2.1);
 s.vx=-S2*nf+C2*nr;s.vz=-C2*nf-S2*nr;s.vy=vy;const k=Math.min(1,dt*3);s.pitch+=((f-nf)/dt*.012*(1-q2)+vy*.012*q+.03+.09*q2-s.pitch)*k;s.roll+=(-(nr-r)/dt*.03-nr*.012-bank+w-s.roll)*k;s.cruise=q;s.g=1/Math.max(.3,Math.cos(bank));s.alpha=.1;
 s.noz+=clampF((.914*(1-q*.35-q2*.45)*s.conv-(nf-f)/dt*.02)-s.noz,-dt*.6,dt*.6);s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt}
// the Convert button. Returns what the computer thinks of the idea
function convert(s,c){if(s.dead||s.result||!s.wire)return'';if(s.conv>0&&s.conv<1)return'It is still busy with the last one.';
 if(s.want){if(s.speed<F35.up)return`The computer says no. It needs ${Math.round(F35.up/KT)} knots before the wing can hold it up.`;s.want=0;return'Fan off, doors closing, nozzle going aft.'}
 if(s.speed>F35.down)return`The computer says no. Slow down below ${Math.round(F35.down/KT)} knots first.`;if(Math.abs(s.roll)>.6||Math.abs(s.pitch)>.5)return'The computer says no. Wings level first.';s.want=1;s.mode=1;c.lever=wireL(s.speed);return'Doors open, clutch in, fan turning, nozzle coming down.'}
// Fighter mode. The stick asks for a pull and a rate of roll, and the computer never gives more than the wing or the airframe can stand. It cannot be stalled or spun
function fighter(s,c,dt,dry,agl){const M=rotor3(s),ro=j=>M[0][j]*(s.vx-s.wind[0]*.35)+M[1][j]*s.vy+M[2][j]*(s.vz-s.wind[1]*.35),vr=ro(0),vu=ro(1),vf=-ro(2),V=Math.max(20,Math.hypot(vf,vu)),dn=AIRD(s.y),q=V*V/F35.wing**2*dn,mach=s.mach=V/SOUND(s.y),al=Math.atan2(-vu,Math.max(vf,5)),slip=Math.atan2(vr,V),l=s.power;
 const hold=clampF(M[1][1],-1,1)+clampF((1-Math.abs(M[1][1]))*.0,0,1),top=Math.min(F35.maxG,q*F35.clmax),bot=-Math.min(3,q*.7),nz=clampF(c.sy<0?hold+(top-hold)*-c.sy:hold+(bot-hold)*c.sy,bot,top),want=clampF((nz/q-F35.base)/F35.slope,-.2,.42),cl=F35.base+F35.slope*clampF(al,-.3,.45),lift=clampF(q*cl,-3.5,7.6)*GRAV;
 const ss=(a,b,x)=>{x=clampF((x-a)/(b-a),0,1);return x*x*(3-2*x)},wave=1+2.27*ss(.9,1.06,mach)-.3*ss(1.1,1.6,mach),T=dry?0:(l<.8?F35.dry*l/.8:F35.dry+(F35.wet-F35.dry)*(l-.8)/.2)*Math.pow(dn,.7)*(1+.2*mach),D=F35.cd*dn*V*V*wave*(s.conv>0?1+s.conv*2:1)*(c.lever<.04?6:1) /* lever right back: it splits its rudders and droops its flaps against each other as an airbrake */+.1*lift*lift/(GRAV*Math.max(q,.05));
 s.wp+=((want-al)*22-(s.wp-(lift-GRAV*M[1][1])/V)*8)*dt;s.wr+=(-c.sx*4*Math.min(1,V/170)-s.wr)*Math.min(1,dt*6);s.wy+=(-Math.sin(slip)*9-c.pedal*.5-s.wy*3+GRAV*M[1][0]/V*3)*dt;
 const F=T-D,A=-vr*.9;s.vx+=(M[0][0]*A+M[0][1]*lift-M[0][2]*F)*dt;s.vy+=(M[1][0]*A+M[1][1]*lift-M[1][2]*F-GRAV)*dt;s.vz+=(M[2][0]*A+M[2][1]*lift-M[2][2]*F)*dt;s.g=lift/GRAV;s.alpha=al;s.slip=slip;s.cruise=1;s.noz+=clampF(-s.noz,-dt*.6,dt*.6);turn(s,dt)}
// wind over the deck: stronger higher up, gusting, veering, and torn up behind the hangar
function seaWind(s,dt){const t=s.st,l=aboard(s.ship,s.x,s.y,s.z),up=clampF((s.y-2)/16,.35,1.35),g=1+.3*Math.sin(t*.7)+.22*Math.sin(t*1.9+1)+.12*Math.sin(t*4.1),lee=clampF(1-Math.abs(l[0])/11,0,1)*clampF((14-l[2])/8,0,1)*clampF((SHIP.hang+3-l[1])/5,0,1);
 const f=s.S.wind*up*g*(1-.7*lee),side=2.6*Math.sin(t*.53)+1.5*Math.sin(t*1.4+2);s.lee=lee;s.wind=[side*up*(1-.3*lee)+lee*2.2*Math.sin(t*3.1),f];s.burble=lee*(1.1*Math.sin(t*2.7)+.7*Math.sin(t*4.9+1))-.5*lee}
// the Beartrap: once it is steady over the spot, a cable goes on. It pulls towards the trap, and it makes the helicopter keep time with the deck
function haul(s,dt,q){const T=target(s),dx=T.x-s.x,dz=T.z-s.z,d=Math.hypot(dx,dz),h=s.y-T.y;if(!s.trap&&s.cable<1){const ok=d<4.5&&h<9&&h>0&&Math.hypot(s.vx-T.vx,s.vz-T.vz)<3;s.cable=ok?s.cable+dt/1.1:Math.max(0,s.cable-dt);if(s.cable>=1){s.cable=1;s.ev.push('cable')}}
 if(s.cable>=1&&!s.down){if(d>9||h>14){s.cable=0;s.ev.push('snap');return}s.vx+=(dx*.8+(T.vx-s.vx)*2)*dt;s.vz+=(dz*.8+(T.vz-s.vz)*2)*dt;s.vy+=((s.ship.v[1]-s.vy)*.9-.7)*dt}}
// The Harrier, with two wings that fly separately. Each meets the air at its own speed and angle, so each can stall on its own.
// Nothing here says "spin" or "roll over": they come out of one wing lifting while the other does not
const wingLift=al=>{const p=JET.base+JET.stall*JET.slope;if(al>JET.stall)return Math.max(.7,p-(al-JET.stall)*7);const n=JET.base+al*JET.slope;return n<-1?Math.min(-.55,-1-(n+1)*1.5):n};
// turning rates are about the aircraft's own axes, so it can go right over
function turn(s,dt){const cr=Math.cos(s.roll),sr=Math.sin(s.roll),yr=(s.wp*sr+s.wy*cr)/Math.max(.06,Math.cos(s.pitch));s.pitch+=(s.wp*cr-s.wy*sr)*dt;s.yaw+=yr*dt;s.roll+=(s.wr+yr*Math.sin(s.pitch))*dt;if(Math.abs(s.pitch)>Math.PI/2){s.pitch=Math.sign(s.pitch)*Math.PI-s.pitch;s.yaw+=Math.PI;s.roll+=Math.PI}s.roll=wrapF(s.roll);s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt}
// The Huey's rotor. Lift comes from the angle of the blades and the air coming through them, and the power to turn them comes out of the same sums.
// So ground effect, translational lift, climb, top speed, settling with power and autorotation are all one calculation, not separate tricks
function rotorWing(s,c,dt,dry,agl){const K=s.K,U=s.craft.rotor||HUEY,M=rotor3(s),sea=.45,vx=s.vx-s.wind[0]*sea,vz=s.vz-s.wind[1]*sea,ro=j=>M[0][j]*vx+M[1][j]*s.vy+M[2][j]*vz,vr=ro(0),vu=ro(1),vf=-ro(2),air=Math.hypot(vf,vr),p=s.power,ss2=(a,b,x)=>{x=clampF((x-a)/(b-a),0,1);return x*x*(3-2*x)},rho=1.225*AIRD(s.y),Vt=Math.max(20,U.om*U.R*s.nr),mu=air/Vt,vh=10.6;s.airspeed=air;
 const e5=p-.5,th=.135+.13*e5+.24*e5**3,ge=1+.16*Math.exp(-Math.max(0,agl)/4.5)*(1-ss2(4,14,air));s.etl=ss2(6,12,air);
 let ct=U.sig*U.a/2*(th/3*(1+1.5*mu*mu)-(s.vi+vu)/Vt/2);
 // retreating blade stall: the blade going backwards runs out of air, sooner if it is working hard. The nose comes up and it rolls left
 const lim=.183-.34*mu,rb=air>25?ss2(0,.022,ct/U.sig-lim):0;s.rbs=rb>.3;ct=clampF(ct,-U.sig*.05,U.sig*.16)*(1-.15*rb);
 // settling with power: straight down, into the air it has just thrown down. More lever makes it worse. Fly out forwards
 const x=-vu/vh,v=!dry&&agl>3?ss2(.42,.75,x)*(1-ss2(1.8,2.4,x))*(1-ss2(6,12,air)):0;s.vrs=v>.25;
 const T0=ct*rho*U.A*Vt*Vt,T=T0*ge*(1-v*(.15+.4*p)),want=T0/(2*rho*U.A*Math.max(4,Math.hypot(air,s.vi+vu)));s.vi+=(clampF(want,-3,18)-s.vi)*Math.min(1,dt*7);
 const need=1.08*(T0*(s.vi*1.15+vu)+U.sig*.0095/8*rho*U.A*Vt**3*(1+4.65*mu*mu)*(1+rb+2.5*ss2(.105,.155,ct/U.sig))),E=U.I*U.om*U.om;s.pe=dry?0:(s.pe||0)+(clampF(need+E*(1-s.nr)*2.2,0,U.P)-(s.pe||0))*Math.min(1,dt*3);s.torque=s.pe/U.P;s.nr=clampF(s.nr+(s.pe-need)/(E*Math.max(.2,s.nr))*dt,.1,1.1);
 const L=T/U.m/GRAV;if(s.down&&L*M[1][1]<=1){s.wy*=1-Math.min(1,dt*3);return}
 const g=L*GRAV,lat=.3*clampF(agl,0,1)*s.torque,wob=K.wobble*Math.min(1,agl/2),shake=s.etl*(1-s.etl)*4*.5+v*2.2+rb*1.6,t=s.t,tq=(s.torque-.9)*(dry?.25:.5);s.g=L;
 // the disc blows back as speed builds, so it needs more and more forward stick, and the front of the disc works better than the back while it is passing through its own wash
 const back=.05*vf/(1+air/50),wash=.45*s.etl*(1-s.etl)*4*Math.sign(vf);
 let ap=-s.dp*4.2-s.wp*3.8-Math.sin(s.pitch)*K.level+back*.55+rb*1.7+.5*s.wr,ar=-s.dr*4.2-s.wr*3.8-Math.sin(s.roll)*Math.cos(s.pitch)*K.level+wash*.35-vr*.03+rb*2.1-.5*s.wp;// The blades hang on one hinge, and the body hangs under them. The stick only tilts the disc: it is the pull of the disc that turns the body. With no weight on the rotor there is no pull, so the stick goes dead, and the tail rotor, which sits higher than the weight, rolls it to the right
 const load=ss2(.02,.5,L),auth=clampF(s.nr*s.nr*1.05,.1,1)*(1-v*.35)*(.08+.92*load);ap*=auth;ar*=auth;s.light=agl>3&&!s.down&&load<.45;if(s.light)ar-=(1-load)*(.5+s.torque)*1.5;
 // stick against that roll tilts the disc and not the body, until the hub meets the mast
 const bump=s.light?clampF(-s.dr,0,1.2)*1.15+Math.max(0,Math.abs(s.dp)-.85)*.5:0;s.bump=clampF((s.bump||0)+(bump>.3?bump*dt/(s.hard?.75:1.5):-dt*1.6),0,1);if(s.bump>.3&&!(s.bumpT>s.t)){s.bumpT=s.t+.28;s.ev.push('mast')}if(s.bump>=1){die(s,'The hub hit the mast, and the rotor left without you. With no weight on the blades, ease the stick back first. Never fight the roll.','mast');return}
 s.wp+=(ap+(wob*Math.sin(t*1.7)*2+shake*Math.sin(t*13)))*dt;s.wr+=(ar+(wob*Math.sin(t*1.27+2)*2+shake*Math.sin(t*11+1)))*dt;
 // turning the blades one way pushes the nose the other. The fin helps once it is moving, and banking at speed turns it
 s.wy+=(-tq*4.6*K.torque-(c.pedal+s.bias[2])*2.7*(.3+.7*s.nr)-s.wy*(K.yawDamp+air*.03)-vr*Math.min(air,40)*.012)*dt;
 const lo=.09/(1+air*air/60),dr=lo+.5*rho*U.f/U.m*Math.abs(vf),ds=lo+.5*rho*9/U.m*Math.abs(vr),du=.5*rho*14/U.m*Math.abs(vu),X=-vr*ds+lat,Y=g-vu*du,Z=vf*dr;
 s.vx+=(M[0][0]*X+M[0][1]*Y+M[0][2]*Z)*dt;s.vy+=(M[1][0]*X+M[1][1]*Y+M[1][2]*Z-GRAV)*dt;s.vz+=(M[2][0]*X+M[2][1]*Y+M[2][2]*Z)*dt;turn(s,dt)}
// a Harrier with bombs on is too heavy to go straight up: about .89 of its own weight in thrust with all six, so it takes a run along the deck
const heft=s=>s.war&&s.craft.id==='jet'?s.war.bombs/6:0;
function vector(s,c,dt,dry,agl){if(heft(s)>.3&&s.down&&!s.flown&&c.lever>.9&&s.noz>.7&&!s.toldRoll){s.toldRoll=true;s.note='Too heavy to go straight up. Nozzles to fly, full throttle, then half way down near the bow.'}if(s.war&&s.craft.id==='jet'&&s.phase==='land'&&s.war.bombs>2&&s.noz>.7&&(s.speed||0)<70){s.war.bombs=0;s.war.cbu=0;s.note='Too heavy to hover. Spare bombs dropped in the sea.'}const K=s.K,M=rotor3(s),vx=s.vx-s.wind[0]*.35,vz=s.vz-s.wind[1]*.35,ro=j=>M[0][j]*vx+M[1][j]*s.vy+M[2][j]*vz,vr=ro(0),vu=ro(1),vf=-ro(2),pw=dry?s.power*.3:s.power,n=s.noz*JET.nozDeg*Math.PI/180,cruise=clampF((vf-28)/42,0,1),hov=1-cruise,dn=AIRD(s.y);s.cruise=cruise;
 s.mach=Math.hypot(vf,vu)/SOUND(s.y);const T=pw*JET.push/(1+.5*heft(s))*GRAV*Math.pow(dn,.8)*(1-.05*Math.exp(-Math.max(0,agl)/2.5)),slip=Math.atan2(vr,Math.max(Math.abs(vf),18)),b=JET.arm;const bv=s.stall?JET.arm*2.6:JET.arm,sw=1.2+20*clampF(Math.atan2(-vu,Math.max(vf,2)),0,.35);let lift=0,drag=0,roll=0,yaw=0,st=0;
 for(const e of[-1,1]){const f=Math.max(0,vf+e*bv*s.wy),u=vu+e*bv*s.wr,al=Math.atan2(-u,Math.max(f,2)),q=dn*(f*f+.35*u*u*clampF(f/36,0,1))/JET.wing**2*Math.max(.2,1+e*slip*sw),cl=wingLift(al),far=Math.max(0,al-JET.stall),L=clampF(GRAV*q*cl/2,-2*GRAV,4.2*GRAV),D=GRAV*q/2*(cl*cl*.1+far*1.5);if(far>0&&q>.06)st++;lift+=L;drag+=D;roll+=e*L*b*.42;yaw-=e*D*b*.55}
 const al=Math.atan2(-vu,Math.max(vf,2)),q=dn*Math.max(0,vf)**2/JET.wing**2,Q=Math.min(q,2);s.alpha=al;s.slip=slip;s.stall=st>0&&vf>28;s.g=lift/GRAV;const blank=st?.35:1;
 // controls: the tail and ailerons work with speed. Puffers at the nose, tail and wing tips work while the nozzles are down, on air stolen from the engine
 const puff=clampF(Math.sin(n)*1.25-.15,0,1)*(.45+.55*Math.min(1,pw/.6)),wob=K.wobble*Math.min(1,agl/2)*puff;
 // hands off it is trimmed to fly level. At speed the stick gets heavier, so that a full pull is about 8 g
 const trim=clampF((1/Math.max(q,.6)-JET.base)/JET.slope,-.1,.14),pull=s.dp<0?Math.min(.44,(JET.maxG-1)/Math.max(q,.1)/JET.slope):Math.min(.3,3.5/Math.max(q,.1)/JET.slope);
 let ap=puff*(-s.dp*2.6-s.pitch*1.5*hov-s.wp*1.9)+Q*blank*((trim-s.dp*pull-al)*(7+(st?0:5*Q)))-s.wp*(.5+2.6*Q);
 let ar=puff*(-s.dr*2.6-s.roll*1.5*hov-s.wr*1.9)-s.dr*7.5*Q*(st?.45:1)+roll-s.wr*.35;
 // the engine swallows air from ahead, which tries to swing the nose away from where it is going. Only the fin holds it, and only at speed
 let ay=-(c.pedal+s.bias[2])*(2.1*puff+1.6*Q)-s.wy*(.55+.7*puff+1.1*Q*blank)+yaw-Math.sin(slip)*Q*7*blank*Math.min(1,.25+Q*.9)+vr*.075*pw*hov;
 ap+=wob*Math.sin(s.t*1.7)*2;ar+=wob*Math.sin(s.t*1.27+2)*2;s.wp+=ap*dt;s.wr=clampF(s.wr+ar*dt,-6,6);s.wy=clampF(s.wy+ay*dt,-4,4);
 const F=T*Math.cos(n)-vf*(JET.ram*pw*dn+JET.cd*dn*Math.abs(vf)*(1+3*Math.max(0,s.mach-.92)*10))-drag-vf*K.drag*hov*Math.sin(n)*.8/(1+vf*vf/300),U=T*Math.sin(n)+lift-vu*(.0004*Math.abs(vf)+.05*hov),A=-vr*(K.drag*hov+.011*Math.abs(vf)+.05);
 s.vx+=(M[0][0]*A+M[0][1]*U-M[0][2]*F)*dt;s.vy+=(M[1][0]*A+M[1][1]*U-M[1][2]*F-GRAV-s.vy*K.sink*hov*Math.sin(n)*(dry?.1:1))*dt;s.vz+=(M[2][0]*A+M[2][1]*U-M[2][2]*F)*dt;
 turn(s,dt);
 // for the messages: out of control means turning fast with at least one wing stalled, or rolling against the stick
 const wild=st&&Math.abs(s.wr)+Math.abs(s.wy)>1.7&&vf*vf+vu*vu>900,was=s.spin;s.spin=wild?Math.min(1.5,s.spin+dt):Math.max(0,s.spin-dt*1.2);if(was<.5&&s.spin>=.5&&!s.lost){s.lost=true;s.lostAt=s.t;s.ev.push('depart')}if(s.lost&&s.spin<=0){s.lost=false;s.ev.push('recovered')}s.slide=vf>12&&vf<72&&Math.abs(slip)>.3&&al>.08}
// The V-22. The lever is power. Two rotors push along whichever way they point, a small wing helps when there is enough air over it, and the computer keeps it steady
// The thrust comes out of the power, the air already going through the rotors, and the air they add, so hover, climb and top speed are one sum
function tiltRotor(s,c,dt,dry,agl){const K=s.K,U=V22,M=rotor3(s),sea=.4,vx=s.vx-s.wind[0]*sea,vz=s.vz-s.wind[1]*sea,ro=j=>M[0][j]*vx+M[1][j]*s.vy+M[2][j]*vz,vr=ro(0),vu=ro(1),vf=-ro(2),n=s.noz*JET.nozDeg*Math.PI/180,sn=Math.sin(n),cn=Math.cos(n),h=clampF(sn*1.15,0,1),W0=U.m*GRAV,rho=1.225*AIRD(s.y),ss=(a,b,x)=>{x=clampF((x-a)/(b-a),0,1);return x*x*(3-2*x)},air=Math.hypot(vf,vr);s.airspeed=air;s.mach=air/SOUND(s.y);
 const ax=vf*cn+vu*sn,ed=vf*sn-vu*cn,Pw=U.P*(h+(1-h)*s.power)*Math.pow(rho/1.225,.7),ask=dry?0:W0*Math.max(0,s.power/s.craft.hover-(agl>.3?clampF(vu,-4,4)*.06*h*Math.min(1,s.power*3):0)),most=Math.max(0,(Pw-U.P0))/(1.13*Math.max(4,ax*1.03+s.vi)),T0=Math.min(ask,most);
 s.vi+=(clampF(T0/(2*rho*U.A*Math.max(5,Math.hypot(ax+s.vi,ed))),0,32)-s.vi)*Math.min(1,dt*5);s.torque=dry?0:clampF((T0*1.13*Math.max(4,ax*1.03+s.vi)+U.P0)/U.P,0,1);
 // one rotor goes into its own wash before the other does. More power makes it worse, and it rolls over. Tilt the rotors forwards to fly out of it
 const v=!dry&&agl>4?ss(.36,.62,-vu/21)*(1-ss(10,19,air))*h:0;s.vrs=v>.2;if(v<.02)s.side=Math.sin(s.t*7)>0?1:-1;
 const ge=1+.12*Math.exp(-Math.max(0,agl)/5)*h,T=T0*ge*(1-.07*h*(1-ss(15,40,air)))*(1-v*.4)/U.m;
 // the wing, with flaps that look after themselves
 const fl=1-ss(72,112,vf),al=Math.atan2(-vu,Math.max(vf,3)),q=.5*rho*Math.max(0,vf)**2*U.S/U.m,top=1.45+.85*fl,base=.22+.8*fl,lim=(top-base)/4.7,st=al>lim&&vf>22,cl=st?Math.max(.6,top-(al-lim)*5):Math.max(-1,base+al*4.7),lift=q*cl;s.alpha=al;s.stall=st&&h<.75&&vf>30&&s.agl>2;s.g=(lift+T*sn)/GRAV;
 // rotors that point up do not like going fast
 const vmax=58+82*Math.pow(1-clampF(n/1.571,0,1),1.3),over=ss(vmax,vmax+12,vf);s.rbs=over>.3;
 const D=q*(.098*cl*cl+(st?.5*(al-lim):0))+.5*rho*(U.f+9*h*h+30*over)*vf*Math.abs(vf)/U.m,Q=clampF(.5*rho*vf*vf*U.S/W0*.75,0,1.6),F=T*cn-D+lift*Math.sin(clampF(al,-.4,.6)),Up=T*sn+lift*Math.cos(clampF(al,-.4,.6))-vu*(.12*h+.0012*Math.abs(vf)),A=-vr*(.07*h+.006*Math.abs(vf)+.02),slip=Math.atan2(vr,Math.max(18,Math.abs(vf)));s.slip=slip;s.cruise=1-h;
 if(s.down&&Up*M[1][1]<=GRAV){s.wy*=1-Math.min(1,dt*3);return}
 const pwr=dry?.35:1,H=h*pwr*(1-.4*v),wob=K.wobble*Math.min(1,agl/2),need=Math.max(.25,1-T*sn/GRAV),trim=clampF((need/Math.max(q/GRAV,.3)-base)/4.7,-.12,lim*.8),pull=s.dp<0?Math.min(.3,2.9/Math.max(q/GRAV,.1)/4.7):Math.min(.22,1.8/Math.max(q/GRAV,.1)/4.7),cr=1-h;
 let ap=H*(-s.dp*3.4-s.pitch*7*(1-Q*.45)-s.wp*4.6)+cr*Math.min(Q,1.3)*((trim-s.dp*pull-al)*13-(st?1.2:0))-s.wp*(.6+3*Math.min(Q,1.3)*cr);
 let ar=H*(-s.dr*3-s.roll*6*(1-Q*.6)-s.wr*4.3)-s.dr*4.4*Math.min(Q,1.1)*(st?.35:1)*(.35+.65*cr)-s.wr*(.4+2.2*Q)-slip*Q*.6+v*s.side*16+(s.stall?Math.sin(s.t*2.3)*1.1:0);
 const co=air>30?GRAV*Math.tan(clampF(s.roll,-1.1,1.1))/air:0;let ay=-(c.pedal+s.bias[2])*(1.35*H+.5*Q)-s.wy*(1.1*H+1.2*Q+.3)+(co)*(1.1*H+1.2*Q+.3)*ss(30,50,air)*M[1][1]-Math.sin(slip)*Q*4.5;
 s.wp+=(ap+wob*Math.sin(s.t*1.5)*2+over*Math.sin(s.t*17)*2)*dt;s.wr=clampF(s.wr+(ar+wob*Math.sin(s.t*1.1+2)*2)*dt,-4,4);s.wy=clampF(s.wy+ay*dt,-3,3);
 s.vx+=(M[0][0]*A+M[0][1]*Up-M[0][2]*F)*dt;s.vy+=(M[1][0]*A+M[1][1]*Up-M[1][2]*F-GRAV)*dt;s.vz+=(M[2][0]*A+M[2][1]*Up-M[2][2]*F)*dt;turn(s,dt)}
function step(s,c,dt){if(s.dead||s.result)return;if(s.war&&s.war.far){const w=s.war;if(w.trip){tripStep(s,c,dt);return}if(!w.tripOff&&(s.tripT=(s.tripT||0)+dt)>.25){s.tripT=0;const k=tripReady(s);if(k&&++w.ready>5){w.ready=0;tripStart(s,k)}else if(!k)w.ready=0}}const K=s.K,S=s.S,jet=s.jet;if(S.sea){driveShip(s,dt);if(s.wait){if(Math.abs(c.lever-s.craft.hover*(s.wire?0:1))>.01||c.sx||c.sy||c.pedal)s.wait=false;else{s.agl=s.y-wave(s.x,s.z,s.st);s.under=under(s);return}}}s.t+=dt;if(S.truck)driveTruck(s,dt);
 // for the score: how often the thumbs changed their mind
 [c.pedal,c.sx,c.sy].forEach((v,i)=>{const g=Math.abs(v)<.12?0:Math.sign(v);if(g&&g!==s.sgn[i]){s.sgn[i]=g;s.moves++}});
 const dry=s.off||!!S.fuel&&s.fuel<=0;s.dry=dry;if(s.flown&&S.legs)s.clock+=dt;if(s.flown&&S.fuel){const f=s.fuel;s.fuel=Math.max(0,s.fuel-dt);if(f>10&&s.fuel<=10)s.ev.push('low');if(f>0&&!s.fuel)s.ev.push('dry')}
 s.lever=c.lever;s.power+=((dry&&jet?0:c.lever)-s.power)*Math.min(1,dt/(dry&&jet?.7:jet?JET.spool:K.lag));if(s.wire&&s.mode)s.power=s.down&&c.sy>-.1?.3:dry?.1:.66;
 const u=under(s),agl=s.y-u.y,air=Math.hypot(s.vx,s.vz);s.agl=agl;s.under=u;s.speed=air;if(!jet||s.down)s.stall=false;s.vrs=false;
 s.gust=(s.gust||0)+((S.wind||s.breeze)-(s.gust||0))*Math.min(1,dt*.6);const w=s.gust>.05?s.gust*(1+.45*Math.sin(s.t*.9)+.25*Math.sin(s.t*2.3+1)):0;s.wind=[w*.8,w*.6];if(S.sea)seaWind(s,dt);
 // a rotor answers late, because each blade needs part of a turn to rise or fall. The disc tilts first and the body follows it
 const tau=jet?.04:.03+.09*K.real,B=s.bias;s.dp+=(clampF(c.sy+B[0],-1.2,1.2)-s.dp)*Math.min(1,dt/tau);s.dr+=(clampF(c.sx+B[1],-1.2,1.2)-s.dr)*Math.min(1,dt/tau);
 if(jet){const goal=c.noz==null?JET.hoverStop:c.noz,r=(s.tilt?V22.nac:JET.nozRate)*dt;s.noz+=clampF(goal-s.noz,-r,r)}
 const L=jet&&!s.tilt?s.power*JET.push*Math.sin(s.noz*JET.nozDeg*Math.PI/180):0;
 if(s.wire){s.conv+=clampF(s.want-s.conv,-dt/F35.conv,dt/F35.conv);if(s.mode&&!s.want&&!s.conv){s.mode=0;c.lever=.7;s.power=.7;s.ev.push('jetmode')}if(s.want&&s.conv>=1&&s.busy)s.ev.push('hovermode');s.busy=s.conv<1&&s.conv>0;if(s.mode)wire(s,c,dt,dry,agl);else fighter(s,c,dt,dry,agl)}else if(s.craft.fly==='vector'){if(!s.down||L>1||c.lever>.6&&s.noz<.6||s.down&&Math.hypot(s.vx,s.vz)>3)vector(s,c,dt,dry,agl)}else if(s.tilt)tiltRotor(s,c,dt,dry,agl);else{rotorWing(s,c,dt,dry,agl)}
 if(S.sea&&!s.down){s.vy+=(s.burble||0)*(s.wire?.25:1)*dt;if(s.craft.fly==='rotor')haul(s,dt)}
 const q=under(s);if(S.sea&&s.down&&s.power<s.craft.hover*.95&&s.y-q.y<.9)s.y=q.y;s.top=Math.max(s.top,s.y-q.y);
 if(s.y-q.y>2.5)s.aloft=true;if(s.y-q.y>.35){if(!s.flown){s.flown=true;s.ev.push('off')}s.down=false}
 const lean=Math.hypot(s.pitch,s.roll);
 if(s.S.truck){const T=s.truck;if(Math.hypot(s.x-T.x,s.z-T.z)<3.3&&s.y<T.y+TRUCKH-1.1)return die(s,'You flew into the truck. The driver has questions.','truck')}
 if(s.W.hit){const e=s.W.hit(s.x,s.y+.2,s.z)||s.W.hit(s.x,s.y+2.6,s.z);if(e)return die(s,e,'ship')}
 if(s.W.roofAt&&s.y<s.W.roofAt(s.x,s.z,s.tilt?3.5:2.5))return die(s,'That was somebody\'s roof. They will want a word.','box');
 for(const b of s.W.boxes||[])if(Math.hypot(s.x-b.x,s.z-b.z)<b.r&&s.y<b.y+b.h)return die(s,'That was an armoured carrier. The carrier is fine.','box');
 for(const t of s.W.near(s.x,s.z))if(s.y-t.y<t.h*.9&&Math.hypot(t.x-s.x,t.z-s.z)<(s.tilt?6:jet?3:3.6))return die(s,'That was a tree. It was there before you.','tree');
 if(Math.hypot(s.x,s.W.far?s.z-clampF(s.z,-42000,0):s.z)>EDGE)return die(s,'You flew right off the map. Somebody else is coming to look for you.','lost');
 if(q.on==='sea'&&s.y<=q.y+.3)return die(s,'That is the sea. The ship was the grey thing.','sea');if(S.sea){const l=aboard(s.ship,s.x,s.y+1.5,s.z);if(Math.abs(l[0])<SHIP.half+(l[2]<SHIP.fwd-1?1:0)&&l[2]<SHIP.aft&&l[2]>-108&&l[1]<(l[2]<SHIP.fwd+(jet?3.5:1)?l[2]<-40?13:SHIP.hang+1:-.2))return die(s,l[1]<0?'You found the ship. Aim higher.':'That was the hangar door. It was closed.','ship')}
 if(s.y<=q.y){const sink=(q.vy||0)-s.vy,slide=Math.hypot(s.vx-q.vx,s.vz-q.vz),fw=!s.S.sea?Math.abs((s.vx-q.vx)*Math.sin(s.yaw)+(s.vz-q.vz)*Math.cos(s.yaw)):0,side=Math.sqrt(Math.max(0,slide*slide-fw*fw));
  if(!s.down){s.touch=sink;s.ev.push('touch');
   if(s.tilt&&s.noz<V22.low)return die(s,'The rotors are longer than the legs. Tilt them up before you land.','prop');
   if(sink>K.hitV)return die(s,s.spin>.4?'It was still spinning when the ground arrived. Stick forward, opposite pedal, and more height next time.':s.off?`No engine, and ${sink.toFixed(0)} metres a second. ${s.tilt?'It autorotates about as well as a piano.':jet?'It does not glide so much as arrive.':'Lever down early, keep some speed, then pull up and spend the rotor at the very end.'}`:dry?'Out of fuel. The ground was closer than it looked.':`It came down at ${sink.toFixed(1)} metres a second. It gives up at ${K.hitV}. ${s.wire?'Pull the stick back sooner.':jet?'More throttle before you arrive.':'More lever before you arrive.'}`,dry&&!s.off?'dry':'hard');
   if(side>K.hitH||fw>(jet?17:10))return die(s,`Still sliding at ${slide.toFixed(0)} metres a second. Stop first, then land.`,'slide');
   if(Math.hypot(s.pitch-(q.pitch||0),s.roll-(q.roll||0))>K.hitT)return die(s,jet?'It landed leaning over, and a wing got there first.':'It landed leaning over, and a blade got there first.','lean');
   // hard, but not hard enough: it bends, and flies crooked from then on
   const sev=(sink/K.hitV-.5)*2;if(sev>0){const n=s.t*37;s.bent=Math.min(2.5,s.bent+sev);s.bias=[s.bias[0]+Math.sin(n)*.2*sev,s.bias[1]+Math.cos(n*1.7)*.2*sev,s.bias[2]+Math.sin(n*2.3)*.16*sev];s.dent=sev;s.ev.push('bend')}}
  s.y=q.y;s.vy=Math.max(q.vy||0,s.vy);if(q.on==='deck'&&s.cable>=1&&!s.trap){s.trap=true;s.ev.push('trap')}const k=Math.min(1,dt*7),roll=Math.min(1,dt*(jet?c.lever<.2?1.3:c.lever>.6&&s.noz<.6?.04:.3:1.6));if(!s.S.sea&&(slide>2.5&&(jet||fw>2)||jet&&!s.tilt&&s.noz<.6&&c.lever>.6)){const nx=-Math.sin(s.yaw),nz=-Math.cos(s.yaw),v=(s.vx*nx+s.vz*nz)*(1-roll);s.vx=nx*v;s.vz=nz*v}else{s.vx+=(q.vx-s.vx)*k;s.vz+=(q.vz-s.vz)*k}s.wy*=1-k;s.wp*=1-k;s.wr*=1-k;s.pitch+=((q.pitch||0)-s.pitch)*k;s.roll+=((q.roll||0)-s.roll)*k;s.down=true;
  s.x+=s.vx*dt;s.z+=s.vz*dt}
 else if(s.y-q.y>.12)s.down=false;
 if(s.W.wells)for(const q of s.W.wells)if(Math.abs(s.x-q.x)<9&&Math.abs(s.z-q.z)<9&&s.y<q.y+42*q.k&&Math.hypot(s.x-q.x,s.z-q.z)<8*q.k){die(s,'That was a burning oil well. It was fairly easy to see.','fire');return}
 if(s.war){war(s,dt);if(s.dead)return}
 // the job
 if(s.phase==='ring'){const d=Math.hypot(s.x-s.ring.x,s.y+1.6-s.ring.y,s.z-s.ring.z);s.inRing=d<RING;s.hold=s.inRing?s.hold+dt:Math.max(0,s.hold-dt*.6);if(s.hold>=HOLD)nextLeg(s)}
 if(s.phase==='gates'&&Math.hypot(s.x-s.ring.x,s.y+1.6-s.ring.y,s.z-s.ring.z)<s.gateR){s.gate++;s.ev.push('gate');if(s.gate>=s.gates.length)nextLeg(s);else s.ring=s.gates[s.gate]}
 if(s.phase==='land'&&s.down){const T=target(s),d=Math.hypot(s.x-T.x,s.z-T.z),need=S.sea?'deck':s.S.truck?'truck':'pad',ok=(s.aloft||S.sea)&&q.on===need&&s.power<s.craft.hover*.92&&Math.hypot(s.vx-q.vx,s.vz-q.vz)<1;s.still=ok?s.still+dt:0;s.wrong=q.on!==need;
  if(s.still>.6&&nextLeg(s)){const soft=s.touch<1.3,mid=d<2;s.result={touch:s.touch,miss:d,left:s.fuel,clock:s.clock,quick:s.clock<PAR[s.craft.id],moves:s.moves,stars:s.war?warStars(s,soft):1+soft+(S.legs?s.clock<PAR[s.craft.id]:mid),soft,mid};s.ev.push('win')}}else{s.still=0;s.wrong=false}
 if(dry&&s.down&&s.off&&s.flown&&!s.dead&&!s.saved){s.saved=true;s.ev.push('deadstick')}
 if(dry&&!s.off&&s.down&&!s.result&&(s.phase!=='land'||s.wrong))die(s,s.wrong?'Out of fuel, and parked in the wrong place.':'Out of fuel, but in one piece. Quicker next time.','fuel')}
