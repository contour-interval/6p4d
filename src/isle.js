// Guadalcanal round Honiara airport as the game's rules see it, from real map data (geo.js), and USS Iwo Jima 42 km out at sea. No drawing here (that is parts/isle.js).
// South is minus z and west is plus x. The ship's landing spot is 0,0. The middle of the runway is at 0,OZ. Anything called "local" is measured from there.
const OZ=-42000,IWO={deck:19.8,x0:-9,x1:23,z0:-110,z1:147,isl:[14,22.6,14,66],mate:[0,-66]},RUNWAY={x:0,z:OZ,a:Math.atan2(GEO.run[0][1]-GEO.run[1][1],GEO.run[0][0]-GEO.run[1][0]),l:1102,w:22.5};
const ihash=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},ivn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let a=x-i,b=z-j;a*=a*(3-2*a);b*=b*(3-2*b);return(ihash(i,j)*(1-a)+ihash(i+1,j)*a)*(1-b)+(ihash(i,j+1)*(1-a)+ihash(i+1,j+1)*a)*b},iss=(a,b,x)=>{x=clampF((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const onRun=(x,z)=>{const c=Math.cos(RUNWAY.a),n=Math.sin(RUNWAY.a),a=x-RUNWAY.x,b=z-RUNWAY.z;return[a*c+b*n,b*c-a*n]},offRun=(u,v)=>{const c=Math.cos(RUNWAY.a),n=Math.sin(RUNWAY.a);return[RUNWAY.x+u*c-v*n,RUNWAY.z+u*n+v*c]};
const GX=(()=>{const un=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),o={};for(const[k,T]of[['sdf',Uint8Array],['cls',Uint8Array],['riv',Uint8Array],['h1',Int16Array],['h2',Int16Array],['bi',Int16Array],['bu',Uint8Array]])o[k]=un(GEO[k],T);return o})();
// a sheet of numbers, read smoothly between its points. off is where the first point sits inside its square
const sheetAt=(A,n,m,cs,x0,z0)=>(x,z)=>{const u=clampF((x-x0)/cs,0,n-1.001),v=clampF((z-z0)/cs,0,m-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*n+i;return(A[k]*(1-a)+A[k+1]*a)*(1-b)+(A[k+n]*(1-a)+A[k+n+1]*a)*b};
const G1=GEO.n,GC=GEO.cs,sdfAt=sheetAt(GX.sdf,G1,G1,GC,GEO.x0+GC/2,GEO.z0+GC/2),h1At=sheetAt(GX.h1,257,257,56,GEO.x0,GEO.z0),h2At=sheetAt(GX.h2,97,76,300,-15000,-14700),
 cell=(x,z)=>{const i=Math.floor((x-GEO.x0)/GC),j=Math.floor((z-OZ-GEO.z0)/GC);return i<0||j<0||i>=G1||j>=G1?-1:j*G1+i},classAt=(x,z)=>{const k=cell(x,z);return k<0?1:GX.cls[k>>2]>>(k&3)*2&3},riverAt=(x,z)=>{const k=cell(x,z);return k>=0&&!!(GX.riv[k>>3]>>(k&7)&1)};
// smoke from what was hit before you came. Sizes against a burning oil well
const FIRES=[[880,-70,.62],[-420,420,.42],[1930,1900,.95],[-1500,-250,.36],[380,-900,.45],[2950,-810,.7],[-60,1150,.3]].map(([x,z,k],i)=>({x,z:z+OZ,k,e:ihash(i,77)}));
const WG={far:true,
 // metres inland from the beach; minus is out at sea
 inland(x,z){const l=z-OZ;if(l>4000)return-510;return(sdfAt(x,l)-128)*4},
 // height of the land, below nought where there is water
 raw(x,z){const d=WG.inland(x,z);if(d<0)return Math.max(-14,d*.06-.05);const l=z-OZ,e=Math.max(Math.abs(x)-6900,-9900-l,0);let h=e>0?h1At(x,l)/10*(1-iss(0,260,e))+h2At(x,l)*iss(0,260,e):h1At(x,l)/10;h=Math.min(Math.max(h,.4+Math.min(2.4,d*.05)),1+d*.09);
  const[u,v]=onRun(x,z),a=Math.abs(u),k=Math.max((1-iss(120,230,Math.abs(v)))*(1-iss(1160,1330,a)),(1-iss(120,190,Math.abs(v-170)))*(1-iss(420,540,Math.abs(u-880))));if(k)h+=(4.6-h)*k;if(d>30&&riverAt(x,z))h-=1.2;return h},
 ship:(x,z)=>x>IWO.x0&&x<IWO.x1&&z>IWO.z0&&z<IWO.z1,
 H:(x,z)=>WG.ship(x,z)?IWO.deck:Math.max(0,WG.raw(x,z)),wet:(x,z)=>!WG.ship(x,z)&&(WG.inland(x,z)<0||riverAt(x,z)),
 tar:(x,z)=>{const[u,v]=onRun(x,z);return Math.abs(u)<1120&&Math.abs(v)<34},
 wood(x,z){if(z-OZ>4000)return false;const q=x+22*(ivn(x/19,z/19)-.5),r=z+22*(ivn(x/19+50,z/19)-.5);if(classAt(q,r)!==1||WG.inland(x,z)<14||riverAt(x,z))return false;const[u,v]=onRun(x,z);if(Math.abs(u)<1300&&Math.abs(v)<150||Math.abs(u-880)<330&&Math.abs(v-190)<150)return false;
  if(WG.built(x,z))return false;const l=Math.hypot(x,z-OZ);return l>1900||ivn(x/60+4,z/60)>.36-.1*iss(900,1900,l)},
 palm:(x,z)=>WG.inland(x,z)<520||Math.hypot(x,z-OZ)<2600&&ivn(x/90,z/90)>.55,near:()=>[],pad:.02,boxes:[],deck:null,lz:offRun(-250,-78),sites:[[560,150],[-250,-800],[-1030,560],[-1500,-180]].map(([x,z])=>[x,z+OZ]),
 // what part of the ship is at this point, if any
 hit(x,y,z){if(!WG.ship(x,z))return'';if(y<IWO.deck-1.6)return'You flew into the side of the ship. It hardly noticed.';const[a,b,c,e]=IWO.isl,h=y-IWO.deck;if(x>a&&x<b&&z>c&&z<e&&h<14)return'That was the bridge. The captain was in it.';for(const[u,t]of[[25,32],[57,38]])if(Math.hypot(x-18.5,z-u)<3&&h<t)return'That was the mast. It had all the radars on it.';return''}};
// every mapped building within five kilometres, as a turned box: x, z, long, wide, angle, height. Those near the runway did not all survive the bombardment
WG.town=[];const BGRID=new Map(),bk=(x,z)=>Math.floor(x/40)*4096+Math.floor((z-OZ)/40);WG.boxAt=(x,z)=>BGRID.get(bk(x,z))||[];WG.built=(x,z)=>WG.roofAt(x,z,3)>0;
for(let i=0;i<GX.bi.length/2;i++){const x=GX.bi[i*2]/4,lz=GX.bi[i*2+1]/4,l=GX.bu[i*4]/2,w=GX.bu[i*4+1]/2,a=GX.bu[i*4+2]/255.99*Math.PI,r=Math.hypot(x,lz),[u,v]=onRun(x,lz+OZ),q=ihash(i,21);if(r>3600&&l*w<70||Math.abs(v)<70&&Math.abs(u)<1200)continue;let t=GX.bu[i*4+3]/4*(.9+.3*ihash(i,4));
 const hurt=q<.5*(1-iss(500,1500,Math.max(0,Math.abs(u)-900)+Math.abs(v-60)))?1+(ihash(i,8)<.5):0;if(hurt)t*=hurt===1?.75:.3+.2*ihash(i,9);const b={x,z:lz+OZ,y:0,l,w,a,t,hurt,i};b.y=WG.raw(b.x,b.z);WG.town.push(b);
 const R=Math.hypot(l,w)+4,seen=new Set();for(let p=-R;p<R+40;p+=40)for(let q2=-R;q2<R+40;q2+=40)seen.add(bk(x+Math.min(p,R),b.z+Math.min(q2,R)));for(const g of seen){const L=BGRID.get(g);if(L)L.push(b);else BGRID.set(g,[b])}}
// how high the top of the building over this point is, counting m metres round it. Nought if there is none
WG.roofAt=(x,z,m)=>{let t=0;for(const b of WG.boxAt(x,z)){const c=Math.cos(b.a),n=Math.sin(b.a),u=x-b.x,v=z-b.z,p=Math.abs(u*c+v*n)-b.l-m,q=Math.abs(v*c-u*n)-b.w-m;if(p<0&&q<0)t=Math.max(t,b.y+b.t+(b.hurt?0:Math.min(b.w,9)*.3))}return t};
for(const f of FIRES)f.y=WG.H(f.x,f.z);WG.smoky=(...a)=>smokeBetween(FIRES,...a);
