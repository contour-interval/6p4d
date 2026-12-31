// Kuwait as the game's rules see it: flat sand, where the wells are, and what the smoke hides. No drawing here (that is parts/kuwait.js).
// Some wells are "low": their smoke rolls along the ground, and it is the only cover there is.
const KW=[.93,.37],DUNE=[[.021,.013,.9],[-.011,.027,.7],[.05,-.043,.16]],WELL=(()=>{let a=1991;const r=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},L=[],low=[[-420,-1560,1],[-190,-2085,1],[-430,-2750,1],[270,-3330,1],[420,-1180,.9],[400,-2235,.9]].map(([x,z,k])=>({x,z,k,e:r(),lo:true}));let tries=0;
 while(L.length<30&&tries++<4000){const n=L.length<3,x=(r()-.5)*(n?1500:7200),z=(r()-.5)*(n?1500:7200);if(Math.hypot(x,z)<380||L.some(q=>Math.hypot(q.x-x,q.z-z)<560))continue;L.push({x,z,k:.65+.6*r(),e:r()})}
 return[...low,...L.filter(q=>Math.hypot(q.x-300,q.z+2700)>950&&low.every(p=>Math.hypot(p.x-q.x,p.z-q.z)>330))]})();
// the real lie of the land (kgeo.js): 200 m squares, blended. The pad in the middle of the field is level
const KHT=new Uint16Array(Uint8Array.from(atob(KGEO.h),c=>c.charCodeAt(0)).buffer),landK=(x,z)=>{const{cs,n,m,x0,z0}=KGEO,u=clampF((x-x0)/cs,0,n-1.001),v=clampF((z-z0)/cs,0,m-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*n+i;return((KHT[k]*(1-a)+KHT[k+1]*a)*(1-b)+(KHT[k+n]*(1-a)+KHT[k+n+1]*a)*b)/50-20},K0=landK(0,0);
// where the beach is, metres east of the middle of the field
const shoreK=x=>{const u=clampF((x-KGEO.sx)/KGEO.sd,0,KGEO.shore.length-1.001),i=u|0;return KGEO.shore[i]+(KGEO.shore[i+1]-KGEO.shore[i])*(u-i)};
const WK={H:(x,z)=>{const d=clampF((Math.hypot(x,z)-30)/110,0,1),f=d*d*(3-2*d);let h=0;if(f){h=landK(x,z)-K0;for(const[a,b,c]of DUNE)h+=c*Math.sin(a*x+b*z)}return h*f},near:()=>[],pad:.3,boxes:[],wells:WELL,
 smoky:(...a)=>smokeBetween(WELL,...a)};
for(const q of WELL)q.y=WK.H(q.x,q.z);
// the same field for the raid of 1991, with the ship at 0,0. The map runs on to the real coast by Mina Abdullah, 14 km east of the field, with the Ahmadi ridge in between. Heights here are above the sea
const KOZ=-42000,WELR=WELL.map(q=>({...q,z:q.z+KOZ,y:q.y+K0})),WKR=(()=>({...WK,far:true,oz:KOZ,shore:shoreK,wells:WELR,pad:.02,ship:(x,z)=>WG.ship(x,z),hit:(x,y,z)=>WG.hit(x,y,z),wet:(x,z)=>!WG.ship(x,z)&&z-KOZ>shoreK(x),tar:()=>false,
 H:(x,z)=>{if(z>KOZ+30000)return WG.ship(x,z)?IWO.deck:0;const u=shoreK(x)-(z-KOZ);if(u<0)return 0;const b=Math.min(1,u/250);return Math.max(.5,K0+WK.H(x,z-KOZ))*b+.5*(1-b)},smoky:(...a)=>smokeBetween(WELR,...a)}))(),WKH=WKR;

// how thick the smoke is at a point, 0 to 1: the middle of each plume is a curve that leans with the wind and widens
function smokeAt(L,x,y,z){let t=0;for(const q of L){const dx=x-q.x,dz=z-q.z,u=dx*KW[0]+dz*KW[1];if(u<-12||u>520)continue;const s=Math.max(0,u/9.5),v=dz*KW[0]-dx*KW[1],c=q.lo?.1:1,yc=q.y+q.k*((q.lo?6:26)+(170*(1-Math.exp(-s/11))+s*2.2)*c),r=(15+s*3)*q.k*.62,e=(v*v+(y-yc)**2)/(r*r);if(e<1)t=Math.max(t,Math.min(1,(1-e)*2.5)*(1-s/70))}return t}
// is there smoke between two points?
function smokeBetween(L,x0,y0,z0,x1,y1,z1){const d=Math.hypot(x1-x0,z1-z0),n=Math.min(40,Math.ceil(d/45));let t=0;for(let i=0;i<=n;i++){const k=(i+.5)/(n+1);t+=smokeAt(L,x0+(x1-x0)*k,y0+(y1-y0)*k,z0+(z1-z0)*k);if(t>.75)return true}return false}
