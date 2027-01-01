// Drawing, thumbs, sound and menus. The flying itself is in flight.js.
{
const $=id=>document.getElementById(id);
const boot=()=>{
if(!window.THREE){$('load').innerHTML='<p>The 3D library did not load. Check your connection and open this again.</p>';return}
PAINTS.gw=[0xcfc8b4,0x4b4f35,0x25241f];
let SAVE={};try{SAVE=JSON.parse(localStorage.getItem('sixpedals')||'{}')||{}}catch(e){}
SAVE=Object.assign({best:{},tries:0,used:0,far:0,who:'us',craft:0,stage:0,sound:true},SAVE);if(SAVE.v!==6){SAVE.v=6;SAVE.best={};SAVE.craft=0;SAVE.stage=0}if(!STAGES[SAVE.stage])SAVE.stage=0;if(!CRAFT[SAVE.craft])SAVE.craft=0;if(!PAINTS[SAVE.who])SAVE.who='us';
// one graphics setting: 0 saves the battery, 1 is balanced, 2 is sharpest. Older saves had two switches
if(SAVE.gfx==null)SAVE.gfx=SAVE.sharp?2:SAVE.half?0:1;SAVE.half=SAVE.gfx===0;delete SAVE.sharp;
const keep=()=>{try{localStorage.setItem('sixpedals',JSON.stringify(SAVE))}catch(e){}};
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- the field, cut from TC89's Fulda ----------
const un=(s,T)=>{const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return new T(b.buffer)},R=mulberry(89),rnd=(a,b)=>a+Math.random()*(b-a),rs=(a,b)=>a+R()*(b-a);
const GN=A.G.n,GD=A.G.D,GH=un(A.G.h,Int16Array),GF=un(A.G.f,Uint8Array),HALF=(GN-1)/2*GD;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const HC=(x,z)=>{const u=clamp((x+HALF)/GD,0,GN-1.001),v=clamp((z+HALF)/GD,0,GN-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*GN+i;return((GH[k]*(1-a)+GH[k+1]*a)*(1-b)+(GH[k+GN]*(1-a)+GH[k+GN+1]*a)*b)/100*ss(12,32,Math.hypot(x,z))};
// past the edge of that piece the land goes on for ever, made up as you reach it
const hash=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let a=x-i,b=z-j;a*=a*(3-2*a);b*=b*(3-2*b);return(hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b};
const H=(x,z)=>{const r=Math.hypot(x,z);if(r<560)return HC(x,z);const f=ss(560,1700,r),c=r<890?HC(x,z)*(1-ss(620,890,r)):0;return c+f*(190*(vn(x/2900+3,z/2900)-.42)+52*(vn(x/900,z/900)-.5)+13*(vn(x/270,z/270)-.5))};
const wood=(x,z)=>{if(Math.abs(x)<HALF-10&&Math.abs(z)<HALF-10){const i=Math.round((x+HALF)/GD),j=Math.round((z+HALF)/GD);return!!GF[j*GN+i]}return vn(x/620+7,z/620)*.7+vn(x/150,z/150+5)*.3>.585};
// woods come in squares of 300 m, planted when you get near
const CELL=new Map(),PATCH=new Map(),PS=300,ck=(i,j)=>(i+9000)*20000+j+9000;
function plant(ci,cj){const L=[];for(let a=ci*PS+8;a<(ci+1)*PS;a+=17)for(let b=cj*PS+8;b<(cj+1)*PS;b+=17){const q=hash(a+31,b*3),far=Math.hypot(a,b)>380;if(far&&q<.42)continue;const x=a+hash(a,b+7)*14-7,z=b+hash(a+5,b)*14-7;if(!TER.wood(x,z)||Math.hypot(x,z)<72)continue;const t=TER.tree?{x,z,y:TER.H(x,z),e:hash(a,b),...TER.tree(x,z,hash(a+1,b+1))}:{x,z,h:14*(.72+.5*hash(a+1,b+1)),y:H(x,z),k:q>.75?1:0,e:hash(a,b)};L.push(t);const c=ck(Math.floor(x/12),Math.floor(z/12));if(!CELL.has(c))CELL.set(c,[]);CELL.get(c).push(t)}return L}
const near=(x,z)=>{const o=[],i=Math.floor(x/12),j=Math.floor(z/12);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=CELL.get(ck(i+a,j+b));if(c)o.push(...c)}return o};
const W={H,near,wood,pad:.3};
// which land is drawn: the green hills, or an island (parts/isle.js)
const HILLS={H,draw:H,wood,canopy:11};let TER=HILLS;

// ---------- scene ----------
const ren=new THREE.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'});let PR=Math.min(1.5,devicePixelRatio||1);ren.setPixelRatio(PR);
const HAZE=0xb9b79f,scene=new THREE.Scene();scene.background=new THREE.Color(HAZE);scene.fog=new THREE.Fog(HAZE,250,6800);
const cam=new THREE.PerspectiveCamera(55,1,.5,11000);
scene.add(new THREE.HemisphereLight(0xeef2ff,0x7d7658,.78));const sun=new THREE.DirectionalLight(0xffeccb,.75);sun.position.set(-5,9,4);scene.add(sun);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
{const sky=new THREE.Mesh(new THREE.SphereGeometry(1100,24,12,0,6.3,0,1.62),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false,map:canvas(256,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#6f8ea6');g.addColorStop(.62,'#a5b4b4');g.addColorStop(.9,'#b9b79f');g.addColorStop(1,'#b9b79f');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<70;i++){const y=60+Math.random()*130,l=20+Math.random()*60;for(const o of[-w,0,w]){x.fillStyle='rgba(236,234,218,.07)';x.beginPath();x.ellipse(Math.random()*4+(i*37)%w+o,y,l,3+l*.09,0,0,7);x.fill()}}})}));sky.renderOrder=-9;sky.frustumCulled=false;scene.add(sky);cam.userData.sky=sky}
const GROUND=new THREE.Group(),LEAFY=new THREE.Group();scene.add(GROUND,LEAFY);const LV=[];
{ // ground: four sheets, each coarser and wider than the last, that follow you about. Fields, hedges and roads are worked out per pixel
 const mat=new THREE.MeshBasicMaterial({vertexColors:true});mat.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('void main() {','attribute float wd;varying float vW;varying vec3 vG;void main() {vG=position;vW=wd;');q.fragmentShader=q.fragmentShader.replace('void main() {','varying float vW;varying vec3 vG;'+NOISE+'void main() {').replace('#include <color_fragment>',`#include <color_fragment>
  {float d=fogDepth,op=1.-smoothstep(.2,.7,vW);vec2 w=vec2((vG.x+vG.z*.3)/130.,(vG.z+40.)/170.),i=floor(w),e=min(fract(w),1.-fract(w))*vec2(130.,170.);float q=fract(sin(dot(mod(i,289.),vec2(12.9,78.2)))*437.585),q2=fract(q*37.);
  vec3 t=q2<.3?vec3(1.06,1.,.86):q2<.42?vec3(1.02,.9,.84):q2<.75?vec3(.86,.95,.84):vec3(.96);diffuseColor.rgb*=mix(vec3(1.),t*(.84+.26*q),op);
  float he=(1.-smoothstep(2.,4.,min(e.x,e.y)))*step(.35,fract(q*91.))*(1.-smoothstep(1500.,4000.,d))*step(170.,length(vG.xz));diffuseColor.rgb*=1.-.42*he*op;
  float ro=abs(mod(vG.z+130.*sin(vG.x*.0021)+520.,2400.)-1200.),rx=abs(mod(vG.x+170.*sin(vG.z*.0017)+700.,3100.)-1550.),rd=1.-smoothstep(3.5,5.,min(ro,rx));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.48,.42),rd*.85*(1.-smoothstep(1500.,5000.,d)));
  if(d<320.){float f=1.-smoothstep(60.,320.,d),a=n3(vec3(vG.x*.11,0.,vG.z*.11)),b=n3(vec3(vG.x*.8,0.,vG.z*.8));diffuseColor.rgb*=1.+f*((a-.5)*.42+(b-.5)*.34);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.36,.25),f*smoothstep(.62,.8,a)*.55);if(d<45.)diffuseColor.rgb*=1.+(1.-d/45.)*(n3(vec3(vG.x*5.,0.,vG.z*5.))-.5)*.5;}}`)};
 for(const[c,n]of[[10,64],[30,64],[120,64],[340,60]]){const m=n+1,N=m*m,ix=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*m+i;ix.push(k,k+m,k+1,k+1,k+m,k+m+1)}const q=new THREE.BufferGeometry(),at=(name,k)=>{const a=new THREE.BufferAttribute(new Float32Array(N*k),k);a.usage=THREE.DynamicDrawUsage;q.setAttribute(name,a);return a};const l={c,n,m,N,p:at('position',3),k:at('color',3),w:at('wd',1),row:0,on:false,cx:1e9,cz:1e9,bp:new Float32Array(N*3),bk:new Float32Array(N*3),bw:new Float32Array(N)};q.setIndex(ix);const o=new THREE.Mesh(q,mat);o.frustumCulled=false;GROUND.add(o);LV.push(l)}}
function rows(l,k){const{c,m,bp,bk,bw}=l,I=LV.indexOf(l),inner=I?LV[I-1].c*LV[I-1].n/2:0,drop=[0,1.5,9,30][I];for(;k-->0&&l.row<m;l.row++){const j=l.row,z=l.tz+(j-l.n/2)*c;for(let i=0;i<m;i++){const x=l.tx+(i-l.n/2)*c,a=j*m+i,h=TER.draw(x,z),w=TER.wood(x,z)?1:0,hid=I&&Math.abs(x-l.tx)<inner-LV[I-1].c*10&&Math.abs(z-l.tz)<inner-LV[I-1].c*10,s=j?(h-l.h0[i])/c*.1:0,v=clamp(.3+s-(w?I>1?.16:.09:0)+(hash(x|0,z|0)-.5)*.02,.08,.42);l.h0[i]=h;bp[a*3]=x;bp[a*3+1]=h+(I>1?w*TER.canopy:0)-(hid?drop:0);bp[a*3+2]=z;if(TER.shade){const c=TER.shade(x,z,h,w&&I>0,s);bk[a*3]=c[0];bk[a*3+1]=c[1];bk[a*3+2]=c[2]}else{bk[a*3]=v*1.95;bk[a*3+1]=v*1.98;bk[a*3+2]=v*1.05}bw[a]=w}}
 if(l.row>=m){l.p.array.set(bp);l.k.array.set(bk);l.w.array.set(bw);l.p.needsUpdate=l.k.needsUpdate=l.w.needsUpdate=true;l.on=false;l.cx=l.tx;l.cz=l.tz}}
// at most a few rows and one wood a frame, unless you have just arrived
function roam(x,z){let busy=0;for(const l of LV){const st=l.c*8;if(!l.on&&Math.hypot(x-l.cx,z-l.cz)>st*1.1){l.on=true;l.row=0;l.h0=new Float32Array(l.m);l.tx=Math.round(x/st)*st;l.tz=Math.round(z/st)*st}if(l.on){const all=Math.hypot(x-l.cx,z-l.cz)>l.c*l.n*.45;if(all||busy<2){rows(l,all?1e9:6);busy++}}}
 const ci=Math.floor(x/PS),cj=Math.floor(z/PS);let made=0;const first=!LEAFY.children.length;for(let r=0;r<=3&&(made<1||first);r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(Math.max(Math.abs(a),Math.abs(b))===r&&(made<1||first)&&!PATCH.has(ck(ci+a,cj+b))){made++;leaves(ci+a,cj+b)}
 if(made&&PATCH.size>90)for(const[k,o]of PATCH)if(Math.hypot(o.x-x,o.z-z)>1700){PATCH.delete(k);if(o.m){LEAFY.remove(o.m);o.m.geometry.dispose()}for(const t of o.L)CELL.delete(ck(Math.floor(t.x/12),Math.floor(t.z/12)))}}
// treeSheet() came across from TC89 and expects these two
var sheet=()=>document.createElement('canvas'),keepTex=c=>new THREE.CanvasTexture(c);globalThis.sheet=sheet;globalThis.keepTex=keepTex;
const leaf=new THREE.MeshBasicMaterial({map:treeSheet(),vertexColors:true,side:THREE.DoubleSide,alphaTest:.36}),tint=[[.5,.62,.34],[.62,.52,.34],[0,0,0],[.86,.84,.44]],put=(a,x,y,z,h,w,t,tone,r)=>{const u0=t%2*.5+.008,v0=1-(t>>1)*.5-.008;for(const o of[r,r+1.571]){const c=Math.cos(o)*w,s=Math.sin(o)*w;for(const[i,j]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){a.p.push(x+(i?c:-c),y+j*h,z+(i?s:-s));a.u.push(i?u0+.484:u0,j?v0:v0-.484);const e=tone*(j?1:.6);const T=(TER.tint||tint)[t];a.c.push(e*T[0],e*T[1],e*T[2])}}},sprout=(a,o)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(a.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(a.c,3));const m=new THREE.Mesh(g,TER.leaf||leaf);o.add(m);return m};
function leaves(ci,cj){const L=plant(ci,cj),o={L,x:(ci+.5)*PS,z:(cj+.5)*PS,m:null};if(L.length){const a={p:[],u:[],c:[]};for(const t of L)put(a,t.x,t.y-.25,t.z,t.h,t.h*(t.w||(t.k?.49:.31)),t.k,.74+.34*t.e,t.e*1.57);o.m=sprout(a,LEAFY)}PATCH.set(ck(ci,cj),o)}
// tufts of grass: without them you cannot see yourself drifting
{const T={p:[],u:[],c:[]};for(let i=0;i<620;i++){const a=R()*6.283,r=11+Math.pow(R(),.7)*105,x=Math.cos(a)*r,z=Math.sin(a)*r-10,h=rs(.5,1.25);if(Math.hypot(x,z)<11)continue;put(T,x,H(x,z)-.08,z,h,h*.8,3,rs(1.1,1.7),R()*1.57)}sprout(T,scene)}
roam(0,0);
const padTex=(bg,ink)=>canvas(256,256,(x,w)=>{x.fillStyle=bg;x.fillRect(0,0,w,w);for(let i=0;i<900;i++){x.fillStyle=Math.random()<.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)';x.fillRect(Math.random()*w,Math.random()*w,9,5)}x.strokeStyle=ink;x.lineWidth=13;x.beginPath();x.arc(128,128,104,0,7);x.stroke();x.lineWidth=19;x.beginPath();x.moveTo(96,78);x.lineTo(96,178);x.moveTo(160,78);x.lineTo(160,178);x.moveTo(96,128);x.lineTo(160,128);x.stroke()});
const disc=(r,h,t)=>new THREE.Mesh(new THREE.CylinderGeometry(r,r+.25,h,40),[new THREE.MeshLambertMaterial({color:0x77766a}),new THREE.MeshLambertMaterial({map:t}),new THREE.MeshLambertMaterial({color:0x333})]);
const pad=disc(PADR,.6,padTex('#8d8b7f','#f3efdf'));pad.position.y=W.pad-.3;scene.add(pad);

