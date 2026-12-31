// src/ -> ../six-pedals.html, one file apart from three.js, which comes from cdnjs
import{readFileSync as r,writeFileSync as w}from'node:fs';const f=n=>r(new URL(n,import.meta.url),'utf8');
let h=f('index.template.html');for(const[k,n]of[['WRECK','wreck.js'],['FLIGHT','flight.js'],['KGEO','kgeo.js'],['DESERT','desert.js'],['GEO','geo.js'],['ISLE','isle.js'],['PILOT','pilot.js'],['COMBAT','combat.js'],['ROUTE','route.js'],['ASSETS','assets.js'],['GAME','game.js']])h=h.split(`/*${k}*/`).join(f(n));
w(new URL('../six-pedals.html',import.meta.url),h);console.log(h.length);
