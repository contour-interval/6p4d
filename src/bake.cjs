// Takes the scout helicopter, truck, carrier, paint, trees and a piece of the Fulda ground out of a built TC89, and writes assets.js.
//   TC89=/path/to/tc89 node bake.cjs     (run `npm install && npm run build` in tc89 first; needs playwright)
const {chromium}=require('playwright'),fs=require('fs'),R=(process.env.TC89||'/home/user/tc89')+'/';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',String(e).slice(0,300)));
const lib=fs.readFileSync(R+'node_modules/three/build/three.min.js','utf8');await p.route('**/three.min.js',r=>r.fulfill({body:lib,contentType:'application/javascript'}));
const h=fs.readFileSync(R+'dist/index.html','utf8'),i=h.lastIndexOf('resize();requestAnimationFrame(frame);');fs.writeFileSync(R+'dist/_open.html',h.slice(0,i)+'window.__v={nearGeo,nearMat,treeSheet,mulberry,NOISE,PAINTS,SPLINTER,BLOCKS,H,forest,THREE};'+h.slice(i));
await p.goto('file://'+R+'dist/_open.html');await p.waitForFunction('window.__v');
const o=await p.evaluate(()=>{const V=__v,b64=a=>{const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)};
 const pack=g=>{const P=g.attributes.position.array,N=g.attributes.normal.array,C=g.attributes.color.array;return{p:b64(Int16Array.from(P,v=>Math.round(v*1000))),n:b64(Int8Array.from(N,v=>Math.round(v*127))),c:b64(Uint8Array.from(C,v=>Math.round(Math.max(0,Math.min(1,v))*255)))}};
 const M={};for(const t of['LIGHT','TRUK','M113','J_Harrier']){const s=V.nearGeo(t,'us');M[t]=[pack(s.hull)];if(s.tur)M[t].push({...pack(s.tur),z:s.z})}
 // a flat open field with woods around it
 setGeo('fulda');let best=null,bs=1e9;for(let x=-400;x<2400;x+=40)for(let z=-3400;z<1600;z+=40){let lo=1e9,hi=-1e9,bad=0,w=0;for(let r=0;r<=80;r+=16)for(let a=0;a<12;a++){const u=x+Math.sin(a*.5236)*r,v=z+Math.cos(a*.5236)*r,h=V.H(u,v);if(r<=66){lo=Math.min(lo,h);hi=Math.max(hi,h)}if(V.forest(u,v))bad++}if(bad)continue;for(let r=95;r<=230;r+=25)for(let a=0;a<18;a++)if(V.forest(x+Math.sin(a*.349)*r,z+Math.cos(a*.349)*r))w++;const s=(hi-lo)-Math.min(w,45)*.09;if(s<bs){bs=s;best={x,z,relief:hi-lo,w}}}
 const n=91,D=20,h=new Int16Array(n*n),f=new Uint8Array(n*n),y0=V.H(best.x,best.z);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=best.x+(i-45)*D,z=best.z+(j-45)*D;h[j*n+i]=Math.round((V.H(x,z)-y0)*100);f[j*n+i]=V.forest(x,z)?1:0}
 const who=['us','se','bb','no','ma','su'];return{best,out:{M,G:{n,D,h:b64(h),f:b64(f)},PAINTS:Object.fromEntries(who.map(w=>[w,V.PAINTS[w]]))},src:'const NOISE='+JSON.stringify(V.NOISE)+',NMAT={},SPLINTER={se:1},BLOCKS={bb:1},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));\n'+V.mulberry+'\n'+V.nearMat+'\n'+V.treeSheet}});
console.log(o.best,o.out.PAINTS);fs.writeFileSync(__dirname+'/assets.js','// made by bake.cjs from TC89; do not edit\nconst A='+JSON.stringify(o.out)+',PAINTS=A.PAINTS;\n'+o.src+'\n');await b.close()})()
