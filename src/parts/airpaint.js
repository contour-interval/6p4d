// ---------- paint, glass and fine detail for the aircraft drawn with forge() ----------
// A picture 2048 square holds what is too small to model: left side, right side, top, underneath. Red is light and shade (half is neutral), green is how much marking, blue is how light the marking is.
const firecol={value:new THREE.Color(0,0,0)},firedir={value:new THREE.Vector3(0,1,0)};
const AW=2048,skyA={value:new THREE.Color(.45,.57,.68)},skyB={value:new THREE.Color(0xb9b79f)},gndC={value:new THREE.Color(.36,.34,.24)};
const sheetOf=(z0,z1,ym,xm)=>{const k=AW/(z1-z0),ys=Math.ceil(ym*k),xs=Math.ceil(2*xm*k),total=2*ys+2*xs,s=Math.min(1,AW/total);return{z0,z1,k,s,ym,xm,row:[0,ys*s,2*ys*s,(2*ys+xs)*s],
 // where a point of the body lands, given which way its face looks
 uv:(x,y,z,n)=>{const f=Math.abs(n[0])>.62?(n[0]<0?0:1):n[1]>0?2:3,u=(f===1?z1-z:z-z0)*k,v=f<2?(ym-y)*k*s:(f===3?-1:1)*x*k*s+xm*k*s;return[u/AW,1-((f<2?[0,ys*s][f]:[2*ys*s,(2*ys+xs)*s][f-2])+v)/AW]}}};
const detail=(A,draw)=>{const t=canvas(AW,AW,x=>{x.fillStyle='rgb(128,0,0)';x.fillRect(0,0,AW,AW);const{k,s,ym,xm,z0,z1,row}=A,R=mulberry(7);
  // f: 0 left, 1 right, 2 top, 3 underneath, 'sides', 'all'. Lengths in metres; b is height on a side, or distance out to the right on top
  const faces=f=>f==='sides'?[0,1]:f==='decks'?[2,3]:f==='all'?[0,1,2,3]:[f];
  const on=(f,go)=>{for(const i of faces(f)){x.save();x.beginPath();x.rect(0,row[i],AW,(i<2?ym:2*xm)*k*s);x.clip();go((z)=>(i===1?z1-z:z-z0)*k,b=>row[i]+(i<2?(ym-b):(i===3?-b:b)+xm)*k*s,i);x.restore()}};
  const dk=a=>`rgba(0,0,0,${a})`,lt=a=>`rgb(${a*255|0},0,0)`;
  const D={R,on,line:(f,P,w,a)=>on(f,(X,Y)=>{x.strokeStyle=dk(a==null?.42:a);x.lineWidth=(w||.012)*k;x.beginPath();P.forEach(([z,b],i)=>i?x.lineTo(X(z),Y(b)):x.moveTo(X(z),Y(b)));x.stroke();x.globalCompositeOperation='lighter';x.strokeStyle=lt(.07);x.lineWidth=.008*k;x.translate(1.6,1.8);x.stroke()}),
   box:(f,z,b,Z,B,w,a)=>D.line(f,[[z,b],[Z,b],[Z,B],[z,B],[z,b]],w,a),
   fill:(f,z,b,Z,B,a)=>on(f,(X,Y)=>{x.globalCompositeOperation=a>0?'lighter':'source-over';x.fillStyle=a>0?lt(a):dk(-a);x.fillRect(Math.min(X(z),X(Z)),Math.min(Y(b),Y(B)),Math.abs(X(Z)-X(z)),Math.abs(Y(B)-Y(b)))}),
   rivets:(f,z,b,Z,B,st)=>on(f,(X,Y)=>{const n=Math.round(Math.hypot(Z-z,B-b)/(st||.05));for(let i=0;i<=n;i++){const u=X(lerp(z,Z,i/n)),v=Y(lerp(b,B,i/n));x.fillStyle=dk(.3);x.fillRect(u-1,v-.6,2,2);}}),
   soot:(f,z,b,rz,rb,a,n)=>on(f,(X,Y)=>{for(let i=0;i<(n||60);i++){const q=R(),u=X(z+rz*q),v=Y(b+(R()-.5)*rb*(.4+q)),r=k*(.06+.2*R());const g=x.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,dk(a*(1-q*.8)));g.addColorStop(1,dk(0));x.fillStyle=g;x.fillRect(u-r,v-r,2*r,2*r)}}),
   ink:(f,tone,go)=>on(f,(X,Y,i)=>{x.globalCompositeOperation='lighter';x.fillStyle=x.strokeStyle=`rgb(0,255,${tone*255|0})`;go(X,Y,x,k,i)}),
   // a strip a little paler than the paint
   tape:(f,P,w,g)=>on(f,(X,Y)=>{x.globalCompositeOperation='lighter';x.strokeStyle=`rgb(0,${g*255|0},${g*150|0})`;x.lineWidth=w*k;x.lineJoin='bevel';x.beginPath();P.forEach(([z,b],i)=>i?x.lineTo(X(z),Y(b)):x.moveTo(X(z),Y(b)));x.stroke()}),
   // a star with its bars, round whatever the sheet's own squeeze
   star:(f,z,b,r,tone,open)=>D.ink(f,tone,(X,Y,x,k)=>{x.save();x.translate(X(z),Y(b));x.scale(1,A.s);x.lineWidth=.1*r*k;x.beginPath();x.arc(0,0,r*k,0,7);x.stroke();x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=(i%2?r*.4:r*.94)*k;x[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}x.closePath();if(open)x.stroke();else x.fill();for(const d of[-1,1])x.strokeRect(d*r*k*1.55-r*k*.5,-r*k*.27,r*k,r*k*.54);x.restore()}),
   text:(f,s,z,b,h,tone,font)=>D.ink(f,tone,(X,Y)=>{x.font=`bold ${h*k*1.38}px ${font||'"Arial Narrow","Helvetica Neue",Arial,sans-serif'}`;x.textAlign='center';x.textBaseline='middle';x.save();x.translate(X(z),Y(b));x.scale(1,A.s);x.fillText(s,0,0);x.restore()})};
  // sheet metal is never quite even
  for(let i=0;i<700;i++){const r=20+R()*110,u=R()*AW,v=R()*AW,g=x.createRadialGradient(u,v,0,u,v,r),c=R()<.5;g.addColorStop(0,c?'rgba(150,0,0,.16)':'rgba(96,0,0,.16)');g.addColorStop(1,c?'rgba(150,0,0,0)':'rgba(96,0,0,0)');x.fillStyle=g;x.fillRect(u-r,v-r,2*r,2*r)}
  draw(D);x.globalCompositeOperation='source-over';for(let i=0;i<900;i++){x.fillStyle=`rgba(${R()<.6?70:170},0,0,.16)`;x.fillRect(R()*AW,R()*AW,1+R()*2,2+R()*16)}});t.anisotropy=4;t.encoding=THREE.LinearEncoding;return t};
const AIRM={},REFL=`vec3 rw=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);vec3 env=mix(gndC,mix(skyB,skyA,pow(clamp(rw.y,0.,1.),.55)),smoothstep(-.06,.04,rw.y));float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),4.);`;
// each scheme: a base, a second and a third colour, and how they are laid on
const airMat=(who,map)=>{const key=who+(map?map.uuid:'');if(AIRM[key])return AIRM[key];const S=SCHEME[who],P=S.c.map(c=>new THREE.Color(c)),m=new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,shininess:22,specular:0x2a2a26,map:map||null,transparent:true,blending:THREE.NoBlending}); // counted as see-through only so that it is drawn after the smoke behind it
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,{p0:{value:P[0]},p1:{value:P[1]},p2:{value:P[2]},firecol,firedir,dirt:nearMat.dirt,burn,skyA,skyB,gndC});
  q.vertexShader='attribute vec3 rest;varying vec3 vO;varying vec3 vN2;\n'+q.vertexShader.replace('void main() {','void main() {vO=rest;vN2=normal;');
  q.fragmentShader='uniform float burn;uniform vec3 firecol,firedir;uniform vec3 p0,p1,p2,dirt,skyA,skyB,gndC;varying vec3 vO;varying vec3 vN2;float gls;\n'+q.fragmentShader.replace('void main() {',NOISE+'\nvoid main() {').replace('#include <map_fragment>','').replace('#include <color_fragment>',`
   float M=floor(vColor.r*15.+.5),ao=vColor.g;vec3 o=vO;float g1=n3(o*2.2),g2=n3(o*9.),g3=n3(o*30.);vec3 paint=p0;gls=0.;
   ${S.how||''}
   ${map?'vec3 tx=texture2D(map,vUv).rgb;':'vec3 tx=vec3(.5,0.,0.);'}
   vec3 c=paint*(.94+.12*g2)*(.95+.1*g1);if(M<.5){c*=.36+1.28*tx.r;c=mix(c,vec3(.05+.8*tx.b),tx.g*(.72+.2*g3));float up=clamp(vN2.y,0.,1.);c=mix(c,c*1.08+.025,up*.7);
    float low=clamp((1.3-o.y)/1.3,0.,1.);c=mix(c,dirt*(.75+.4*g2),clamp(low*(.12+.6*g1)+up*.12*g2,0.,.6)*${(S.dirt==null?1:S.dirt).toFixed(2)});gls=.5;}
   else if(M<2.5)c=vec3(.045,.045,.042)*(.8+.5*g2);else if(M<3.5){c=vec3(.3,.3,.285)*(.75+.5*g2);gls=.6;}else if(M<4.5)c=vec3(.035)*(.8+.5*g2);else if(M<5.5)c=vec3(.2,.225,.18)*(.85+.25*g2);else if(M<6.5)c=vec3(.33,.27,.16)*(.8+.35*g3);
   else if(M<7.5)c=mix(vec3(.2,.16,.125),vec3(.1,.095,.09),g1)*(.7+.6*g2);else if(M<8.5)c=vec3(.02);else if(M<9.5)c=vec3(.72,.58,.1);else if(M<10.5)c=vec3(.6,.1,.05);else{c=vec3(.02,.13,.09);gls=1.1;}
   if(!gl_FrontFacing&&M<.5){c=vec3(.19,.21,.17)*(.8+.3*g2);ao*=.62;gls=0.;}
   c*=mix(.3,1.,ao);c=mix(c,vec3(.05,.047,.042)+.1*g2*g1,burn*smoothstep(-.3,.25,burn*1.15-g1*.8));gls*=1.-burn;diffuseColor.rgb=c;`)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {${REFL}reflectedLight.directSpecular*=gls*2.;reflectedLight.indirectSpecular+=env*gls*(.03+.3*fr)*ao;reflectedLight.directDiffuse+=diffuseColor.rgb*firecol*max(0.,dot(inverseTransformDirection(normal,viewMatrix),firedir)*.7+.3)*ao;}`)};m.customProgramCacheKey=()=>'air'+who+!!map;return AIRM[key]=m};
// glass: what the sky does on it, more at a slant, and a green tint to what is behind
const glassM=new THREE.MeshPhongMaterial({color:0x0c1210,transparent:true,opacity:.42,side:THREE.DoubleSide,shininess:140,specular:0xfff4dd,depthWrite:false});
glassM.onBeforeCompile=q=>{Object.assign(q.uniforms,{burn,skyA,skyB,gndC});q.fragmentShader='uniform float burn;uniform vec3 skyA,skyB,gndC;\n'+q.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {${REFL}reflectedLight.directSpecular*=2.2;reflectedLight.indirectSpecular+=env*(.16+.84*fr);diffuseColor.a=mix(clamp(.36+.6*fr+dot(reflectedLight.directSpecular,vec3(.4)),0.,1.),.9,burn);}`)};
// a forged shape as something that can bend: the same bookkeeping as air(), with paint, detail and glass
const forged=(kind,q,cell,S,map,ao)=>{const nv=q.P.length/3,col=new Uint8Array(nv*3),uv=new Float32Array(nv*2),A=ao?un(ao,Uint8Array):null;for(let i=0;i<nv;i+=3){const a=i*3,p=q.P,e=[p[a+3]-p[a],p[a+4]-p[a+1],p[a+5]-p[a+2]],f=[p[a+6]-p[a],p[a+7]-p[a+1],p[a+8]-p[a+2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)||1;for(let j=0;j<3;j++)n[j]/=l;for(let j=i;j<i+3;j++){col[j*3]=q.M[j]*17;col[j*3+1]=A?A[q.id[j]]:255;if(S){const w=S.uv(p[j*3],p[j*3+1],p[j*3+2],n);uv[j*2]=w[0];uv[j*2+1]=w[1]}}}
 const c=air(kind,q.P,q.N,new THREE.BufferAttribute(col,3,true),cell);c.skin.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));c.skin.geometry.addGroup(0,q.solid,0);c.skin.geometry.addGroup(q.solid,nv-q.solid,1);c.map=map;c.skin.material=[airMat('us',map),glassM];return c};
// a forged part that does not bend, such as a rotor blade
const rigid=(q,ao)=>{const g=new THREE.BufferGeometry(),nv=q.P.length/3,col=new Uint8Array(nv*3);for(let i=0;i<nv;i++){col[i*3]=q.M[i]*17;col[i*3+1]=ao||255}g.setAttribute('position',new THREE.BufferAttribute(q.P,3));g.setAttribute('rest',g.attributes.position);g.setAttribute('normal',new THREE.BufferAttribute(q.N,3));g.setAttribute('color',new THREE.BufferAttribute(col,3,true));const m=new THREE.Mesh(g,airMat('us'));m.userData.air=1;return m};
const CAMO='float k=sin(o.x*1.9+o.z*1.15)+sin(o.z*1.55-o.x*.8+o.y*2.)+sin((o.x+o.z)*1.05+2.)+(g1-.5)*.5+(g2-.5)*.12;paint=mix(p0,p1,smoothstep(1.02,1.07,k));paint=mix(paint,p2,1.-smoothstep(-1.27,-1.22,k));';
// the Marines' paint of the 1991 Gulf War, copied blob by blob from the photograph of a Huey of HMLA-167: pale sand, dark green and black with hard edges
const BLOB2=(L,v)=>L.map(([z,y,a,b])=>`${v}=max(${v},1.-length((q-vec2(${z.toFixed(2)},${y.toFixed(2)}))/vec2(${a.toFixed(2)},${b.toFixed(2)})));`).join('');
const GULF=`vec2 q=vec2(o.z+(o.x>0.?.3:0.),o.y)+vec2(g1-.5,n3(o*2.2+7.)-.5)*.42+(g2-.5)*.05;float gr=-1.,bk=-1.;`+BLOB2([[-3.1,1.6,2.3,1.15],[-1.6,2.5,1.75,.42],[.75,2.2,.62,.17],[-.05,1.0,.42,.55],[.62,2.72,.24,.36],[4.35,1.55,1.4,.62],[7.2,2.0,.75,.36],[1.45,1.15,.45,.5],[1.75,2.86,.3,.2]],'gr')+BLOB2([[-2.4,.42,2.2,.42],[.62,1.2,.24,1.0],[1.35,2.1,.24,.24],[2.65,1.25,.55,.5],[2.2,2.78,.45,.17],[8.5,3.25,.95,.95],[.2,.4,.9,.22],[5.9,1.4,.3,.2]],'bk')+`if(abs(o.x)>.42&&o.z>4.9)gr=1.;paint=p0;if(gr>0.)paint=p1;if(bk>0.)paint=p2;`;
const SCHEME={};for(const w in PAINTS)SCHEME[w]={c:PAINTS[w],how:w==='gw'?GULF:SPLINTER[w]?'vec3 c0=floor(o*vec3(1.1,1.5,.75)+.35*vec3(o.z,o.x,o.x+o.y));float k=h3(c0+floor(fract(o.x*.7+o.z*.45)*2.));paint=k<.4?p0:k<.72?p1:p2;':BLOCKS[w]?'vec3 bq=o*vec3(.62,.9,.5)+vec3(.31,.17,.43);vec3 c0=floor(bq);float k=h3(c0+3.);if(h3(c0+9.)>.55){c0=floor(bq*vec3(2.,1.,2.));k=h3(c0+5.);}paint=k<.36?p0:k<.7?p1:p2;':CAMO};
// the Marines' three greys of 1991 for the Harrier: dark on top in big soft-edged patches, middle grey on the sides, pale below
SCHEME.gj={c:[0x474e54,0x676e73,0x878f93],dirt:.55,how:`vec2 q=vec2(o.z,o.x+o.y*.6)+vec2(g1-.5,n3(o*2.2+7.)-.5)*.5;float k=sin(q.x*.95+q.y*.6+2.1)+sin(q.y*1.5-q.x*.5+.6)+.5*sin(q.x*1.9-1.);float up=vN2.y+(g1-.5)*.25;paint=mix(p1,p0,smoothstep(.25,.38,up)*smoothstep(-1.15,-1.05,k));paint=mix(paint,p0,smoothstep(1.0,1.1,k)*smoothstep(-.5,-.4,up));paint=mix(paint,p2,1.-smoothstep(-.62,-.5,up));paint=mix(paint,p0,1.-smoothstep(-6.05,-6.0,o.z));`};
// the Marines' Ospreys today: pale grey all over, touched up here and there with a darker one, paler still underneath
SCHEME.gv={c:[0x7c8588,0x656e72,0x8f9697],dirt:.8,how:`float k=sin(o.z*1.1+o.y*1.7+1.)+sin(o.x*1.6-o.z*.7)+(g1-.5)*1.4;float up=vN2.y+(g1-.5)*.2;paint=mix(p0,p1,smoothstep(1.35,1.5,k)*.7);paint=mix(paint,p1,smoothstep(.7,.85,up)*smoothstep(.1,.3,k)*.55);paint=mix(paint,p2,1.-smoothstep(-.6,-.45,up));`};
// the F-35's one dark grey, a little lighter where the sheets have been touched up
SCHEME.gn={c:[0x8d9aa2,0x7a8890,0x9aa6ad],dirt:.1,how:`paint=mix(p0,p1,smoothstep(.5,.6,n3(o*.5+3.)));if(o.z<-10.1)paint=vec3(.75);`};SCHEME.gk={c:[0x6d7276,0x6d7276,0x6d7276],dirt:.05,how:''};
SCHEME.go={c:[0x4d5238,0x4d5238,0x4d5238],dirt:.1,how:''};SCHEME.gl={c:[0xa9b0b3,0xa9b0b3,0xa9b0b3],dirt:.05,how:'if(o.z<-1.24)paint=vec3(.86);'};
SCHEME.gf={c:[0x52575a,0x5b6164,0x474c4e],dirt:.4,how:`paint=mix(p0,p1,smoothstep(.55,.62,n3(o*.9+3.)));paint=mix(paint,p2,1.-smoothstep(-.6,-.45,vN2.y));`};
