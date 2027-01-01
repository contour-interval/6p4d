// ---------- holding the frame rate, and watch mode ----------
// Quality follows the clock, not the name of the phone: too many late frames and it drops a step, a long quiet spell and it tries one up.
const LEVEL=[{pr:3,div:3,keep:1},{pr:2.5,div:3,keep:1},{pr:2,div:3,keep:1},{pr:1.5,div:3,keep:1},{pr:1.25,div:3,keep:.8},{pr:1,div:3,keep:.65},{pr:.8,div:3.5,keep:.45}],GOV={lv:2,n:0,late:0,bad:0,good:0,up:0,ban:0,fell:0,hz:60,probe:0,half:false,on:!globalThis.__shots};
// Most of the drawing cost follows the number of dots, so it stops at 2x unless Settings says otherwise
const TOPL=()=>SAVE.gfx===2?0:SAVE.gfx===0?3:2,setLevel=l=>{l=Math.max(l,TOPL());GOV.lv=l;const q=LEVEL[l];PR=Math.min(q.pr,devicePixelRatio||1);QUAL.div=q.div*Math.max(.7,PR/1.5);QUAL.keep=q.keep;size()};
const frameGap=()=>SAVE.half||GOV.half?1/30:GOV.hz>100?1/60:0;
// What the phone itself offers: a quarter of a second with nothing drawn at all, before each flight. Measured any other way, a slow game looks just like a slow phone.
let PRB=null;const listen=()=>{PRB=[]};function probing(now){if(!PRB)return false;PRB.push(now);if(PRB.length<16)return true;const d=PRB.slice(2).map((v,i)=>v-PRB[i+1]).sort((a,b)=>a-b);PRB=null;GOV.hz=Math.round(1000/Math.max(4,d[d.length>>1]));GOV.n=GOV.late=0;return false}
function govern(raw){const G=GOV;if(raw<=0||raw>.4){G.n=G.late=0;return}
 const want=Math.max(frameGap(),1/Math.min(60,Math.max(30,G.hz)));G.n++;if(raw>want*1.5)G.late++;if(G.n<90)return;const f=G.late/G.n;G.n=G.late=0;if(!G.on)return;G.ban=Math.max(0,G.ban-1);
 if(f>.1){G.good=0;if(++G.bad<2)return;G.bad=0;if(G.up>0){G.fell++;G.ban=G.fell>1?1e9:120}G.up=0;if(G.lv<LEVEL.length-1)setLevel(G.lv+1);else if(!SAVE.half)G.half=true}
 else{G.bad=0;if(G.up>0)G.up--;if(f<.02&&++G.good>=8&&!G.ban&&G.lv>TOPL()&&LEVEL[G.lv].pr<(devicePixelRatio||1)-.01){G.good=0;G.up=8;setLevel(G.lv-1)}}}
// ---------- watch mode: the computer flies the battle on your controls ----------
// Drag to look round, pinch or scroll to zoom, double tap to put the camera back. It starts again by itself, so it can also be left running.
let WATCH=null,lock=null;const VIEW={a:0,e:0,z:1,p:{},tap:0};
const awake=async()=>{try{lock=await navigator.wakeLock.request('screen')}catch(e){lock=null}},asleep=()=>{if(lock)try{lock.release()}catch(e){}lock=null};document.addEventListener('visibilitychange',()=>{if(WATCH&&!document.hidden)awake()});
function watchGo(){const o=WATCH;WATCH=o||{t:0,n:0,f:0,s:0,fps:0};if(!o){Object.assign(VIEW,{a:0,e:0,z:1,p:{}});awake()}WATCH.k=0;WATCH.odd=0;WATCH.again=0;start()}
function watchEnd(){if(!WATCH)return;WATCH=null;asleep();barFit()}
const watchRate=()=>WATCH&&SAVE.fast&&!film&&!(g.war&&g.war.trip)?3:1;
// before every second step of the flight, which is sixty times a second
function watchStep(){const q=WATCH;if(q.odd^=1)return;if(!g.war&&g.t>420){watchGo();return}pilot(g,C,q.k++,PILOTM[SAVE.craft],{bomb,convert:press});const n=C.noz;C.nv=n<=JET.hoverStop?n/JET.hoverStop*.8:.86+(n-JET.hoverStop)/(1-JET.hoverStop)*.14;if(Math.abs(n-JET.hoverStop)<.001)C.nv=.83}
function watchTick(raw){const q=WATCH;if(raw<.5){q.t+=raw;q.s+=raw;q.f++}if(q.s>=5){q.fps=Math.round(q.f/q.s);q.s=q.f=0}if(mode==='end'){q.again+=raw;$('bRetry').textContent='Again in '+Math.max(0,Math.ceil(7-q.again));if(q.again>=7)watchGo()}}
const watchLine=()=>{if(!(g.war&&g.war.trip)&&g.eyeP&&g.eyeP.why){if(eyes()&&HEAD.why)return HEAD.why;const h=HEAD;if(g.eyeP.why!==h.why&&(performance.now()-(h.lt||0)>2600||g.eyeP.hold>0)){h.why=g.eyeP.why;h.lt=performance.now()}return h.why}const s=g,d=target(s),far=Math.hypot(d.x-s.x,d.z-s.z)>60;if(!s.war)return s.S.legs?'Part '+(s.leg+1)+': '+s.S.legs[s.leg].name+'.':s.go?'Now.':'Waiting for the deck to calm down.';if(s.war.trip)return'';return s.craft.men?s.phase==='land'?far?'On its way home.':'Landing.':s.down&&s.flown?'Letting the Marines out.':s.leg2==='hold'?'Holding out of range until the jets are done.':far?'Going in low, from the quiet side.':'Into the field.':s.phase==='land'?far?'On its way home.':'Landing.':'After the guns.'};
function watchTouch(){const P=VIEW.p,two=()=>{const[a,b]=Object.values(P);return Math.hypot(a.x-b.x,a.y-b.y)},zoom=k=>{VIEW.z=clamp(VIEW.z*k,.4,6)};
 hud.addEventListener('pointerdown',e=>{if(!WATCH||film||mode!=='fly')return;P[e.pointerId]={x:e.clientX,y:e.clientY};const n=performance.now(),one=Object.keys(P).length===1;if(one&&n-VIEW.tap<300)Object.assign(VIEW,{a:0,e:0,z:1});VIEW.tap=one?n:0;try{hud.setPointerCapture(e.pointerId)}catch(x){}});
 hud.addEventListener('pointermove',e=>{const q=P[e.pointerId];if(!q||!WATCH)return;const dx=e.clientX-q.x,dy=e.clientY-q.y,n=Object.keys(P).length;if(n===1){q.x+=dx;q.y+=dy;if(Math.abs(dx)+Math.abs(dy)>4)VIEW.tap=0;const k=SAVE.seat?.0035:.007;VIEW.a-=dx*k;VIEW.e=clamp(VIEW.e+dy*k,-1.3,1.3)}else if(n===2){const o=two();q.x+=dx;q.y+=dy;zoom(o/Math.max(20,two()))}});
 for(const n of['pointerup','pointercancel','lostpointercapture'])hud.addEventListener(n,e=>{delete P[e.pointerId]});hud.addEventListener('wheel',e=>{if(WATCH)zoom(Math.exp(e.deltaY*.0015))},{passive:true})}
