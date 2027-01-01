// ---------- where the head points in the seat ----------
// Three things move it: the computer's own attention in Watch, your thumb on the sky, and a little by itself, into a turn and towards the landing spot. A phone shows about a third of what a pilot sees
const HEAD={y:0,p:0,r:0,ly:0,lp:0,id:null,x:0,y0:0,keep:0,scan:0,why:'',next:'',since:0,X:0,Y:0,on:0},SEATFOV=port=>port?88:70;
const eyes=()=>!!WATCH&&!!SAVE.eyes&&SAVE.seat;
// which view a flight begins in. Hard starts in the seat, and remembers its own choice
const seatPick=()=>{if(SAVE.seatE==null)SAVE.seatE=!!SAVE.seat;SAVE.seat=SAVE.hard?SAVE.seatH!==false:SAVE.seatE};
const seatKeep=()=>{SAVE[SAVE.hard?'seatH':'seatE']=SAVE.seat;keep()};
const cenFit=()=>$('bCen').classList.toggle('hide',!TL.on||eyes());
const HQ=new THREE.Quaternion(),HV=new THREE.Vector3();
// how far round, and how far up, a point is from the nose
const fromNose=(q,p)=>{HV.set(p.x-cam.position.x,p.y-cam.position.y,p.z-cam.position.z).applyQuaternion(HQ.copy(q).conjugate()).normalize();return[Math.atan2(-HV.x,-HV.z),Math.asin(clamp(HV.y,-1,1))]};
function headMove(dt,q){const s=g,h=HEAD,k=clamp(dt,0,.05);if(eyes())TL.y=TL.p=0;let Y=0,P=0,R=0,v=3;
 if(eyes()){const e=s.eyeP;h.since+=dt;if(e&&e.why!==h.why&&(h.since>2.6||e.hold>0||!h.why)){h.why=e.why;h.since=0}h.scan+=dt;const at=e&&e.at;
  if(at==='panel'||h.scan%9<.7&&s.speed<60&&s.agl<90){P=-.5}else if(at){[Y,P]=fromNose(q,at);const d=near3(s,at);if(d<30){Y*=d/30;P=lerp(-.17,P,d/30)}Y=clamp(Y,-2.3,2.3);P=clamp(P,-.62,.75)}v=5;R=-clamp(s.roll,-.7,.7)*.2}
 else if(!WATCH&&SAVE.head!==false&&!CALM&&!s.down){const b=ss(8,30,s.speed||0);Y=clamp(s.roll,-1,1)*.36*b;R=-clamp(s.roll,-1,1)*.22;if((s.phase==='out'||s.phase==='land'||s.phase==='gates')&&!s.S.free){const T=s.phase==='gates'?s.ring:target(s),d=Math.hypot(T.x-s.x,T.z-s.z),w=(1-ss(500,1300,d))*ss(6,40,d);if(w>0){const[a,e]=fromNose(q,T);if(Math.abs(a)<1.9){Y+=clamp(a*.7,-.85,.85)*w;P+=clamp(e*.6,-.3,.25)*w}}}}
 h.y+=(Y-h.y)*Math.min(1,k*v);h.p+=(P-h.p)*Math.min(1,k*v);h.r+=(R-h.r)*Math.min(1,k*v);
 // your own look round: held by the thumb or a key, and let go a moment later
 const K=(KEY.KeyJ?1:0)-(KEY.KeyL?1:0),kd=KEY.KeyK?1:0;if(K||kd){h.ly+=(K*1.5-h.ly)*Math.min(1,k*9);h.lp+=(-kd*.6-h.lp)*Math.min(1,k*9);h.keep=.25}else if(h.id==null&&(h.keep-=dt)<0){const f=Math.exp(-k*7);h.ly*=f;h.lp*=f}
 const a=Math.min(1,Math.abs(h.ly)*2+Math.abs(h.lp)*2+(Math.abs(TL.y)+Math.abs(TL.p))*2);return[h.y*(1-a)+h.ly+TL.y,h.p*(1-a)+h.lp+TL.p,h.r]}
const lookStart=e=>{const u=UI(),h=HEAD;if(!inSeat()||h.id!=null)return false;const mid=u.land&&e.clientX>u.L+u.w+72&&e.clientX<u.R-14&&e.clientY<u.py-6;if(e.clientY>u.top-24&&!mid)return false;h.id=e.pointerId;h.x=e.clientX;h.y0=e.clientY;h.gx=h.ly;h.gy=h.lp;try{hud.setPointerCapture(e.pointerId)}catch(q){}if(!SAVE.looked){SAVE.looked=1;keep()}return true};
hud.addEventListener('pointermove',e=>{const h=HEAD;if(h.id!==e.pointerId)return;const n=Math.min(WW,430);h.ly=clamp(h.gx-(e.clientX-h.x)/(n*.3)*1.5,-2.3,2.3);h.lp=clamp(h.gy-(e.clientY-h.y0)/(n*.3)*.8,-.75,.9)});
for(const n of['pointerup','pointercancel','lostpointercapture'])hud.addEventListener(n,e=>{if(HEAD.id===e.pointerId){HEAD.id=null;HEAD.keep=.7}});
// brackets round what the computer is looking at
function eyesHud(){const e=g.eyeP;if(!eyes()||!inSeat()||!e||e.at==='panel'||!e.at||GL())return;v3.set(e.at.x-cam.position.x,e.at.y-cam.position.y,e.at.z-cam.position.z);const d=v3.length();if(d<25)return;v3.multiplyScalar(Math.min(1,4e3/d)).add(cam.position).project(cam);if(v3.z>1||Math.abs(v3.x)>1||Math.abs(v3.y)>1)return;const X=(v3.x*.5+.5)*WW,Y=(.5-v3.y*.5)*HH,r=26,c=9;x.strokeStyle='rgba(255,212,92,.95)';x.lineWidth=2.5;x.beginPath();for(const a of[-1,1])for(const b of[-1,1]){x.moveTo(X+a*r,Y+b*(r-c));x.lineTo(X+a*r,Y+b*r);x.lineTo(X+a*(r-c),Y+b*r)}x.stroke()}
// ---------- the corner of the eye ----------
// Hard, from the seat: what a crew would call out. Only things that are shooting at you or going down beside you, and only by the clock
const CALLS=[];let callT=0;const clockAt=o=>{const a=wrapF(Math.atan2(-(o.x-g.x),-(o.z-g.z))-g.yaw),h=Math.round(12-a/.5236)%12||12;return[a,h]};
function corner(u){const s=g,w=s.war;if(!w||!SAVE.hard||WATCH||!inSeat()||s.dead||s.result||w.trip||!s.flown){CALLS.length=0;return}const now=performance.now()/1000;
 if(now>callT){callT=now+.3;const say=(k,t,o,p)=>{let c=CALLS.find(c=>c.k===k);if(!c)CALLS.push(c={k});Object.assign(c,{t,o:{x:o.x,z:o.z},p,end:now+1.6})};for(const m of w.missiles)if((m.T||m.at||m.o)===s)say('m','Missile',m,0);for(const m of w.aam)if(m.T===s)say('m','Missile',m,0);let n=0;for(const q of w.all)if(q.on&&q.at===s&&q.lock>WAR.kinds[q.kind].react&&n++<2)say(q,FOEN[q.kind],q,1);w.wing.forEach((q,i)=>{if(q.go==='down'&&airborne(q))say('w'+i,(['Two','Three'][i]||'One')+', going down',q,2)})}
 for(let i=CALLS.length;i--;)if(CALLS[i].end<now)CALLS.splice(i,1);const row=[0,0];for(const c of CALLS.slice().sort((a,b)=>a.p-b.p)){const[a,h]=clockAt(c.o),r=a>0?0:1;if(row[r]>1)continue;const X=u.land?r?u.R-12:u.L+u.w+12:r?WW-10:10,Y=HH*(u.land?.42:.25)+row[r]++*42,col=c.p?'#ffb09a':'#ff6a45';word(c.t,X,Y,14,col,r?'right':'left',1);word(h+" o'clock",X,Y+17,14,col,r?'right':'left',1)}}
// ---------- turn the phone to look round ----------
// Only the change from one reading to the next counts, so it makes no difference how the phone is held, and thumbs can stay on the controls. Taken from TC89. It looks, it never steers
const TL={on:false,y:0,p:0,was:null,t:0,seen:false};
const canTilt=()=>'DeviceOrientationEvent'in window&&matchMedia('(pointer:coarse)').matches;
// the phone's own axes on the ground's, by rows: x east, y north, z up
function stance(a,b,c){const k=Math.PI/180,A=Math.cos(a*k),B=Math.cos(b*k),C=Math.cos(c*k),a1=Math.sin(a*k),b1=Math.sin(b*k),c1=Math.sin(c*k);return[A*C-a1*b1*c1,-a1*B,A*c1+a1*b1*C,a1*C+A*b1*c1,A*B,a1*c1-A*b1*C,-B*c1,b1,B*C]}
// how far the phone turned between two stances, as [left, up] on the screen, in radians
function swung(R,Q,face){const d=(i,j)=>R[i]*Q[j]+R[i+3]*Q[j+3]+R[i+6]*Q[j+6],a=(d(2,1)-d(1,2))/2,b=(d(0,2)-d(2,0))/2,z=(d(1,0)-d(0,1))/2,f=face*Math.PI/180,c=Math.cos(f),s=Math.sin(f);
 const left=a*Q[6]+b*Q[7]+z*Q[8],most=Math.hypot(a*s+b*c,z);return[Math.sign(left)*Math.min(Math.abs(left)*1.41,most),a*c-b*s]}
function tilted(e){if(!TL.on||e.alpha==null||e.beta==null||e.gamma==null)return;TL.seen=true;const t=performance.now(),Q=stance(e.alpha,e.beta,e.gamma),R=TL.was,dt=(t-TL.t)/1000;TL.was=Q;TL.t=t;if(!R||dt>.25||mode!=='fly'||eyes())return;
 const face=typeof window.orientation==='number'?window.orientation:screen.orientation?screen.orientation.angle:0;let[l,u]=swung(R,Q,face);const v=Math.hypot(l,u)*57.3/Math.max(dt,.008);if(v>900)return;
 // a hand is never quite still
 const k=(1.4+clamp((v-8)/50,0,1))*Math.min(1,v/1.5);TL.y=clamp(TL.y+l*k,-2.7,2.7);TL.p=clamp(TL.p+u*k,-.9,1.1)}
const tiltOff=()=>{TL.on=false;TL.was=null;TL.y=TL.p=0;removeEventListener('deviceorientation',tilted);$('bCen').classList.add('hide')};
// an iPhone asks, and only straight after a tap
async function tiltOn(){if(TL.on||!canTilt())return;const no=t=>{toast=t;toastT=5;tiltOff()};try{const ask=DeviceOrientationEvent.requestPermission;if(ask&&await ask.call(DeviceOrientationEvent)!=='granted')return no('The phone said no to motion. Close the browser completely to be asked again. Drag still works.')}catch(e){return no('The phone would not ask for motion here. Drag still works.')}
 Object.assign(TL,{on:true,seen:false,was:null,y:0,p:0});addEventListener('deviceorientation',tilted);cenFit();setTimeout(()=>{if(TL.on&&!TL.seen)no('No motion readings reach the game here. Drag still works.')},4000)}
const tiltSet=v=>{SAVE.tilt=v;keep();v?tiltOn():tiltOff()};
// the first battle asks once which way to look round
const askFirst=go=>{if(SAVE.tilt!=null||!canTilt()||!STAGES[SAVE.stage].war){if(SAVE.tilt)tiltOn();return go()}$('tiltAsk').classList.remove('hide');for(const[id,v]of[['bTiltY',true],['bTiltN',false]])$(id).onclick=()=>{$('tiltAsk').classList.add('hide');tiltSet(v);go()}};
$('bCen').onclick=()=>{TL.y=TL.p=0;TL.was=null};
$('kTilt').onclick=()=>{tiltSet(!SAVE.tilt);fillKw()};
$('bHow').onclick=()=>$('how').classList.remove('hide');$('bHowX').onclick=()=>$('how').classList.add('hide');
// the real things in the stories, linked where the words first stand
const WIKI=[['USS Nassau','USS_Nassau_(LHA-4)'],['oil wells','Kuwaiti_oil_fires'],['Marines','United_States_Marine_Corps'],['Guadalcanal','Guadalcanal'],['Harrier','McDonnell_Douglas_AV-8B_Harrier_II'],['F-35B','Lockheed_Martin_F-35_Lightning_II'],['V-22','Bell_Boeing_V-22_Osprey'],['Huey','Bell_UH-1N_Twin_Huey'],['Cobra','Bell_AH-1_SuperCobra'],['57 mm guns','AZP_S-60'],['J-15','Shenyang_J-15'],['destroyer','Destroyer']];
const wiki=t=>{for(const[w,a]of WIKI){const i=t.indexOf(w);if(i>=0&&!/<a [^>]*>[^<]*$/.test(t.slice(0,i)))t=t.slice(0,i)+`<a href="https://en.wikipedia.org/wiki/${a}" target="_blank" rel="noopener">${w}</a>`+t.slice(i+w.length)}return t};
