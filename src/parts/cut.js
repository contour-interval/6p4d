// ---------- the end of the Guadalcanal raid: two KC-130Js bring in the anti-ship missile truck, the radar and the air defence launcher. Short, and a tap skips it ----------
let CUT=null;const CUTS=14;
function cutModels(){const M=h=>new THREE.MeshLambertMaterial({color:h}),grey=M(0x7d868c),dark=M(0x2a2e30),tan=M(0x8d8262),
 put=(o,geo,m,x,y,z,rx,ry,rz)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.rotation.set(rx||0,ry||0,rz||0);o.add(q);return q},B=(a,b,c)=>new THREE.BoxGeometry(a,b,c),Y=(a,b,l,n)=>new THREE.CylinderGeometry(a,b,l,n||12);
 // nose towards -z
 const herc=()=>{const o=new THREE.Group(),props=[];put(o,Y(2.15,2.15,20),grey,0,3.4,0,Math.PI/2);put(o,new THREE.SphereGeometry(2.15,12,10),grey,0,3.4,-10).scale.z=1.7;put(o,Y(2.15,.5,10),grey,0,4.2,14.6,Math.PI/2-.16);
  put(o,B(40,.5,4.2),grey,0,5.7,-1);for(const x of[-11.5,-6,6,11.5]){put(o,Y(.65,.75,4.6),grey,x,5.2,-2.4,Math.PI/2);const p=new THREE.Group();p.position.set(x,5.2,-4.9);for(let i=0;i<6;i++)put(p,B(.28,2.1,.08),dark,Math.sin(i*1.047)*-1.05,Math.cos(i*1.047)*1.05,0,0,0,i*1.047);o.add(p);props.push(p)}
  put(o,B(.45,7,4.2),grey,0,9,17,-.25);put(o,B(15,.35,2.8),grey,0,5.4,18.3);for(const x of[-2.5,2.5]){put(o,B(1.5,1.4,6),grey,x*.9,1.7,.5);put(o,Y(.75,.75,1),dark,x,.75,0,0,0,Math.PI/2)}put(o,Y(.5,.5,.9),dark,0,.5,-8.5,0,0,Math.PI/2);
  const ramp=new THREE.Group();ramp.position.set(0,2,10.5);put(ramp,B(3,.2,5),dark,0,0,2.5);o.add(ramp);return{o,props,ramp}};
 const truck=body=>{const o=new THREE.Group();put(o,B(2.5,.8,6),tan,0,1.15,0);put(o,B(2.4,1.2,1.9),tan,0,2.1,-1.9);put(o,B(2.2,.5,.1),dark,0,2.35,-2.88);for(const z of[-2,.6,2.2])for(const x of[-1.25,1.25])put(o,Y(.6,.6,.45),dark,x,.6,z,0,0,Math.PI/2);body(o);return o};
 return{planes:[herc(),herc()],trucks:[
  truck(o=>{for(const x of[-.6,.6]){put(o,B(.95,.95,4.3),M(0x6f6a52),x,2.5,1,.22);put(o,B(.6,.6,.08),dark,x,2.98,-1.1,.22)}}),
  truck(o=>{put(o,Y(.25,.25,1),dark,0,2,1.2);put(o,B(3.1,2.5,.35),M(0x9a9272),0,3.5,1.2,.35);put(o,B(2.7,2.1,.05),dark,0,3.56,1.0,.35)}),
  truck(o=>{const p=new THREE.Group();p.position.set(0,2.5,1.1);p.rotation.x=.6;put(p,B(2.3,1.7,2.6),M(0x6f6a52),0,0,0);for(let i=0;i<5;i++)for(let j=0;j<4;j++)put(p,Y(.17,.17,.06,8),dark,-.82+i*.41,-.57+j*.38,-1.31,Math.PI/2);o.add(p)})]}}
function cutStart(){CUT={t:0,...cutModels()};CUT.at=offRun(-75,46);for(const p of CUT.planes)scene.add(p.o);for(const q of CUT.trucks)scene.add(q);$('bar').classList.add('hide')}
function cutEnd(){for(const p of CUT.planes)scene.remove(p.o);for(const q of CUT.trucks)scene.remove(q);CUT=null;ended()}
// where a thing on the runway is: u metres along it, v to the side, h above it, facing the way it goes
function cutPut(o,u,v,h){const[x,z]=offRun(u,v),a=RUNWAY.a;o.position.set(x,g.W.H(x,z)+h,z);o.rotation.set(0,Math.atan2(-Math.cos(a),-Math.sin(a)),0)}
function cutFrame(dt){const c=CUT;c.t+=dt;const t=c.t,ease=k=>k<0?0:k>1?1:k*k*(3-2*k),[A,B2]=c.planes;
 // the first one lands and stops; the second is on its way down behind
 const land=ease(t/6),u=-620+land*650;cutPut(A.o,u,0,Math.max(0,34*(1-t/2.6)));A.o.rotation.order='YXZ';A.o.rotation.x=t>1.8&&t<2.8?.07:0;A.ramp.rotation.x=.33*ease((t-5.8)/1.2);
 cutPut(B2.o,-1500+t*62,-4,Math.max(16,150-t*9.5));for(const p of c.planes)for(const q of p.props)q.rotation.z+=dt*37;
 c.trucks.forEach((q,i)=>{const s=t-6.8-i*1.7;q.visible=s>0;const d=Math.max(0,s)*8,off=ease((s-1.6)/2.2);cutPut(q,30-12-d,off*(9+i*.5),Math.max(0,1.9-d*.38));if(off>0&&off<1)q.rotation.y+=Math.sin(off*Math.PI)*.35});
 const[cx,cz]=offRun(-75+ease((t-6)/7)*45,46),[lx,lz]=offRun(t<6?u:30-14-Math.max(0,t-7)*3,0);cam.position.set(cx,g.W.H(cx,cz)+(t<6?7:9),cz);cam.up.set(0,1,0);cam.lookAt(lx,g.W.H(lx,lz)+3,lz);cam.fov=WH>WW*1.1?58:40;cam.near=.5;cam.updateProjectionMatrix();if(t>CUTS||c.skip)cutEnd()}
function cutHud(){const h=HH*.09;x.fillStyle='#000';x.fillRect(0,0,WW,h+SA[0]);x.fillRect(0,HH-h-SA[2]-30,WW,h+SA[2]+30);const line=CUT.t<6?'The Marines hold the runway. The first C-130 is coming in.':CUT.t<9?'Anti-ship missiles first.':CUT.t<11?'Then the radar.':'Then the air defence launcher. A second C-130 is behind.';wrap(line,Math.floor((WW-36)/9)).forEach((q,i)=>word(q,WW/2,HH-h-SA[2]+i*20,15,INK,'center'));word('tap to skip',WW-SA[1]-12,SA[0]+24,12,INK,'right')}
