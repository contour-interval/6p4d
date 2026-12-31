// UH-1N as the Marines flew it in 1991: two engines, long nose, two blades, cabin doors slid open. The mast is at z = 0
const HUBAT=[3.96,-.06],TAILAT=[.42,3.6,8.86];
function hueyMesh(){const{tri,quad,grid,tube,box,wing,both,done}=forge();
 // Measured off photographs: src/tools/bundle.py found where four cameras stood, back.py turned the outlines into metres
 // half width, bottom and top of the body along its length. Aft of the doors the top falls away beside the engine housing
 const body=table([[-3.12,1.06,.61,2.38],[-2.7,1.16,.58,2.4],[-2.2,1.24,.54,2.43],[-1.2,1.28,.45,2.42],[0,1.28,.44,2.39],[.8,1.24,.5,2.36],[1.2,1.14,.56,2.26],[1.6,1.0,.63,2.12],[2.0,.82,.73,2.0],[2.4,.62,.83,1.93],[2.72,.47,.92,1.9]]);
 const ring=[[0,0],[.66,0],[.83,.045],[.945,.13],[.985,.25],[1,.42],[.985,.64],[.925,.855],[.885,.93],[.78,.975],[.45,.995],[0,1]],SILL=1.35;
 const at=(z,i,s)=>{const[w,b,t]=body(z),[fx,fy]=ring[i];let y=b+(t-b)*fy;const f=clamp((-2.1-z)/.9,0,1),l=f*.46;return[s*w*fx,y,z+Math.max(0,y-SILL)*l-(i>7?f*.2*(1-fx*fx):0)]};
 const Z=[-3.12,-2.98,-2.55,-2.48,-2.08,-1.93,-1.19,-.5,.15,.8,.94,1.3,1.7,2.05,2.4,2.72],inner=o=>[0,o[1]>2.1?1.8:o[1]<.7?1.1:o[1],o[2]];
 both(s=>grid(Z.map(z=>ring.map((_,i)=>at(z,i,s))),(i,j)=>(i===1||i===3)&&(j===5||j===6)?1:i>=6&&i<=8&&j>=4&&j<=7?null:i>=1&&i<=3&&(j===8||j===9)?i===2?0:11:0,inner));
 // the windscreen fills the gap between the first ring's two sides
 const A=s=>ring.map((_,i)=>at(-3.12,i,s)),AL=A(-1),AR=A(1),top=[7,8,9,10].map(i=>AL[i]).concat([AR[11]],[10,9,8,7].map(i=>AR[i]));
 const S9=[-1,-.93,-.62,-.32,-.03,.03,.32,.62,.93,1],along=(L,s)=>{const x=s*AR[7][0];let k=0;while(k<L.length-2&&x>L[k+1][0])k++;return mix3(L[k],L[k+1],clamp((x-L[k][0])/(L[k+1][0]-L[k][0]),0,1))};
 const cowl=s=>{const c=1-Math.abs(s)**2.4;return[s*AR[5][0],AR[5][1]+.31*c,-3.12-.27*c]},SIDE=t=>t<.5?mix3(AR[5],AR[6],t*2):mix3(AR[6],AR[7],t*2-1);
 const T7=[0,.04,.35,.65,.95,1];grid(T7.map(t=>S9.map(s=>{const a=cowl(s),b=along(top,s),e=SIDE(t),p=mix3(a,b,t),k=Math.abs(s)**4,lx=lerp(AR[5][0],AR[7][0],t),bul=.05*Math.sin(Math.PI*t)*(1-s*s);return[p[0]+Math.sign(s)*k*(e[0]-lx),p[1]+k*(e[1]-lerp(AR[5][1],AR[7][1],t))+bul,p[2]+k*(e[2]-lerp(AR[5][2],AR[7][2],t))-bul]})),(i,j)=>i===0||i===4||j===0||j===4||j===8?0:1,[0,1.5,-1]);
 // the nose: long, broad and blunt, like a shoe. Width, underside and top as shares of where the windscreen starts
 const nose=table([[0,1,1,1],[.25,.95,.955,.93],[.5,.83,.84,.78],[.75,.63,.64,.61],[.92,.44,.46,.43],[1.03,.27,.29,.26],[1.09,.13,.15,.13],[1.12,0,0,0]]),TIP=1.14,base=s=>[0,1,2,3,4,5].map(i=>A(s)[i]).concat([1,.85,.6,.3,0].map(q=>cowl(s*q)).slice(1));
 both(s=>{const B=base(s);grid([0,.07,.3,.52,.74,.9,1.02,1.09,1.12].map(q=>{const[w,l,u]=nose(q);return B.map((p,i)=>{const d=p[1]-TIP,back=(p[2]+3.12)*(1-q/1.12);return[p[0]*w,TIP+d*(d>0?u:l),-3.12-q+back]})}),(i,j)=>i>=1&&i<=3&&(j===2||j===3)?1:0,o=>[0,TIP,Math.max(o[2],-3.5)+.35])});
 // inside: floor, instrument panel, seats, back wall with the gearbox housing, bench and door guns
 box(0,.7,-1.05,2.1,.06,4,5);box(0,1.24,-3.0,1.35,.4,.22,2,.25);box(0,.95,-2.75,.34,.5,.7,2);both(s=>{box(s*.52,.95,-2.05,.5,.34,.5,6);box(s*.52,1.4,-1.8,.5,.74,.12,6,-.12);box(s*.52,1.86,-1.76,.3,.2,.1,6,-.12);tube([[s*.52,.74,-2.55],[s*.52,1.0,-2.48],[s*.52,1.24,-2.45]],.018,5,2)});
 {const W=ring.map((_,i)=>at(.84,i,1)),O=[0,1.4,.84];for(const s of[-1,1])for(let i=0;i<11;i++)tri(O,[W[i][0]*s*.99,W[i][1],.84],[W[i+1][0]*s*.99,W[i+1][1],.84],5,[0,0,-1])}
 box(0,1.5,.55,.78,1.7,.6,5);both(s=>{box(s*.78,1.05,.5,.72,.06,.5,6);box(s*.78,1.36,.77,.72,.6,.05,6)});box(0,1.05,-.95,1.7,.05,.42,6);box(0,1.34,-1.16,1.7,.52,.04,6);both(s=>{for(const z of[-1.12,-.75])tube([[s*.8,.72,z],[s*.8,1.05,z]],.016,4,3)});
 both(s=>{tube([[s*1.22,.66,.3],[s*1.4,.9,.28],[s*1.42,1.2,.25]],.028,6,3);box(s*1.45,1.29,.2,.12,.15,.62,2);tube([[s*1.46,1.31,-.1],[s*1.46,1.3,-.85]],[.028,.018],6,2);box(s*1.36,1.22,.28,.1,.2,.2,5);box(s*1.3,.72,.3,.3,.05,.5,3)});
 // cabin door, slid back along the outside
 both(s=>{const D=[.84,.92,1.66,1.78,1.88,2.62,2.74],off=z=>1.325-.02*(z-1);grid(D.map(z=>[3,4,5,6,7,8].map(i=>{const p=at(-.4,i,s);return[s*(Math.abs(p[0])/1.28*off(z)),p[1],z]})),(i,j)=>(i===1||i===4)&&(j===2||j===3)?1:0,[0,1.5,1.8]);tube([[s*1.29,.86,.8],[s*1.28,.86,2.74]],.022,4,3);tube([[s*1.13,2.29,-1.2],[s*1.13,2.26,.95]],.022,4,3)});
 // tail boom, the drive shaft cover on top, the swept fin with its two gearboxes, the tail skid and the elevators
 const boom=table([[2.56,.47,.9,1.9],[3.4,.42,1.02,1.94],[4.25,.36,1.17,1.99],[5.1,.3,1.34,2.04],[5.95,.245,1.47,2.09],[6.8,.19,1.61,2.14],[7.5,.145,1.73,2.18],[8.15,.1,1.88,2.2],[8.4,.05,2.0,2.2]]),N8=[...Array(17).keys()];
 grid([2.56,3,3.5,4.2,5,5.8,6.6,7.4,8.1,8.4].map(z=>{const[w,b,t]=boom(z);return N8.map(k=>{const a=k/16*6.2832,c=Math.cos(a),q=Math.sin(a),f=v=>Math.sign(v)*Math.abs(v)**.8;return[w*f(q),(b+t)/2+(t-b)/2*f(c),z]})}),0,o=>[0,(boom(o[2])[1]+boom(o[2])[2])/2,o[2]]);
 tube([[0,1.92,2.7],[0,1.95,3.4],[0,2.05,5.2],[0,2.15,6.8],[0,2.21,7.35]],[[.11,.08],[.1,.08],[.09,.08],[.08,.075],[.07,.07]],8,0);for(const z of[3.7,4.9,6.1])box(0,2.17-(6.1-z)*.062,z,.15,.05,.05,3);
 wing([0,2.14,7.26],[0,1.96,8.34],[0,3.56,8.66],[0,3.24,9.12],.1,[1,0,0],0,6);tube([[0,2.2,7.2],[0,2.42,7.48],[0,3.42,8.52]],[[.07,.07],[.085,.08],[.07,.07]],7,0);tube([[0,2.16,7.14],[0,2.3,7.36]],.13,8,0);tube([[-.12,3.6,8.86],[.36,3.6,8.86]],[.13,.09],10,3);tube([[0,3.5,8.7],[0,3.68,8.78]],.12,8,3);tube([[0,3.4,9.05],[0,4.5,9.36]],[.014,.005],4,2);
 tube([[0,1.93,8.2],[0,1.83,8.95],[0,1.88,9.4]],[.035,.028,.02],6,3);both(s=>wing([s*.2,1.78,5.55],[s*.2,1.78,6.35],[s*1.45,1.78,5.55],[s*1.45,1.78,6.3],.11,[0,1,0],0,5));
 // gearbox and engine housing on the roof: a rounded front, then it steps out behind the two intakes, and ends in a tall flat back
 const cow=table([[-1.0,.3,2.3,2.42],[-.89,.4,2.3,2.57],[-.74,.47,2.3,2.7],[-.5,.52,2.3,2.8],[-.04,.55,2.3,2.88],[.6,.6,2.28,2.9],[1.2,.6,2.18,2.91],[1.6,.58,2.02,2.91],[2.0,.55,1.92,2.9],[2.45,.5,1.88,2.87],[2.62,.48,1.86,2.84],[2.7,.46,1.86,2.52]]),half=[[1.03,0],[1.02,.3],[1,.6],[.95,.8],[.8,.94],[.42,1],[0,1]];
 const lay=(z,k)=>{const[w,b,t]=cow(z);return half.map(([x,y])=>[-w*x*k,b+(t-b)*y,z+(z>-.3&&z<.5?.55*(.45-y):0)]).concat(half.slice(0,-1).reverse().map(([x,y])=>[w*x*k,b+(t-b)*y,z+(z>-.3&&z<.5?.55*(.45-y):0)]))};
 grid([[-1,1],[-.89,1],[-.74,1],[-.5,1],[-.2,.99],[-.02,.93],[.1,1.27],[.4,1.18],[.8,1.05],[1.2,1.02],[1.6,1],[2.0,1],[2.45,1],[2.62,1],[2.7,.97]].map(([z,k])=>lay(z,k)),(i,j)=>i===5&&(j<=2||j>=9)?8:0,o=>[0,2.3,o[2]]);
 {const[w,b,t]=cow(2.7);for(const s of[-1,1])quad([0,b,2.7],[s*w,b,2.7],[s*w*.8,t-.02,2.7],[0,t,2.7],0,[0,0,1]);box(0,2.25,2.7,.6,.42,.05,8);both(s=>box(s*.33,2.25,2.71,.05,.48,.06,0));box(0,2.49,2.71,.7,.05,.06,0)}
 // two wide exhausts side by side, sunk in the back of the housing
 both(s=>{const X=s*.235;tube([[X,2.7,2.1],[X,2.71,2.45],[X,2.72,2.82]],[[.2,.14],[.24,.17],[.235,.165]],14,0,false);tube([[X,2.72,2.82],[X,2.71,2.7]],[[.205,.135],[.19,.12]],14,7,false);tube([[X,2.71,2.69],[X,2.71,2.71]],[[.19,.12],[.19,.12]],10,8)});
 // the long blister on each side, with its own small air scoop at the front
 both(s=>{tube([[s*.52,2.36,1.72],[s*.53,2.37,1.95],[s*.47,2.42,2.3],[s*.38,2.48,2.66]],[[.17,.19],[.17,.2],[.13,.16],[.06,.08]],10,0);tube([[s*.53,2.36,1.68],[s*.53,2.36,1.73]],[[.135,.155],[.135,.155]],10,8)});
 // on the roof: a low box and a red lamp at the back, the blade aerial, steps, the wire cutters above and below the nose, lamps on the nose
 box(-.16,2.93,2.0,.3,.14,.42,0);tube([[.2,2.86,2.35],[.2,2.97,2.35]],[.05,.045],8,10);wing([0,2.4,-1.9],[0,2.4,-1.66],[0,2.77,-1.86],[0,2.77,-1.72],.2,[1,0,0],2,3);both(s=>{tube([[s*.5,2.38,-1.12],[s*.5,2.55,-1.2],[s*.5,2.55,-1.0],[s*.5,2.38,-.94]],.014,4,3);tube([[s*.97,2.38,-.2],[s*.99,2.44,-.2]],.035,6,10);tube([[s*.7,1.2,-3.68],[s*.74,1.2,-3.84]],[.065,.055],8,3);tube([[s*.74,1.2,-3.83],[s*.743,1.2,-3.85]],.04,8,9)});
 wing([-.06,2.36,-2.72],[-.06,2.36,-2.35],[-.06,2.92,-3.02],[-.06,2.86,-2.94],.12,[1,0,0],2,3);tube([[-.06,2.4,-2.05],[-.06,2.62,-2.62]],.013,4,2);wing([0,.68,-3.35],[0,.62,-3.0],[0,.3,-3.55],[0,.34,-3.47],.12,[1,0,0],2,3);
 tube([[-.35,2.38,-2.4],[-.35,2.55,-2.42],[-.35,2.56,-2.8]],[.016,.014,.01],5,3);tube([[.75,2.3,1.45],[.75,2.75,1.55]],[.012,.006],4,2);
 // skids: two curved cross tubes, two long shoes with turned up toes
 both(s=>{tube([[s*1.3,.29,-2.74],[s*1.3,.17,-2.55],[s*1.3,.08,-2.28],[s*1.3,.055,-1.95],[s*1.3,.055,1.07]],[.035,.045,.05,.052,.05],8,3);tube([[s*1.3,.28,-2.72],[s*1.3,.26,-2.48],[s*1.3,.12,-2.42]],.018,5,3);for(const z of[-1.78,.62]){tube([[0,.45,z],[s*.5,.46,z],[s*.9,.38,z],[s*1.18,.23,z],[s*1.3,.08,z]],.042,7,3,false);box(s*1.3,.09,z,.12,.11,.2,3)}});
 // small things that catch the eye: door handles, landing light, belly aerial, the armour of the pilots' seats
 both(s=>{box(s*1.255,1.25,-2.02,.03,.03,.14,3);box(s*1.27,1.3,-1.35,.03,.1,.05,3)});tube([[0,.52,-2.2],[0,.42,-2.2]],.09,10,3,3);box(0,.41,.2,.12,.08,.12,2);box(0,.4,-1.4,.5,.1,.7,2);
 return done(40)}
const hueySheet=D=>{const{line,box:bx,rivets,fill,soot,text,ink}=D;
 // skin seams and rivets on the body
 for(const z of[-3.12,-2.0,.9,1.7,2.72])line('sides',[[z,.5],[z,2.36]],.012);line('sides',[[-3.1,.88],[2.7,.93]],.01,.3);line('sides',[[.9,1.32],[2.7,1.36]],.01,.4);line('sides',[[.9,1.85],[2.7,1.74]],.01,.4);
 for(const z of[-3.06,-1.94,-1.24,.95,1.65,1.76,2.66])rivets('sides',z,.56,z,2.3);rivets('sides',-3,.66,2.6,.68);rivets('sides',.95,1.38,2.65,1.42);rivets('sides',.95,1.8,2.65,1.7);
 // pilot's door, the narrow panel behind it with its hinges and handles
 bx('sides',-2.94,.78,-2.02,2.24,.016,.6);bx('sides',-1.9,.72,-1.21,2.26,.016,.6);bx('sides',-1.72,1.42,-1.42,1.9,.012,.5);fill('sides',-1.7,1.44,-1.44,1.88,-.25);bx('sides',-1.7,.86,-1.35,1.16,.018,.5);for(const y of[.95,1.5,2.1])fill('sides',-1.93,y,-1.86,y+.07,-.4);
 bx('sides',1.0,.98,1.6,1.28,.012,.45);bx('sides',1.8,1.02,2.4,1.28,.012,.45);bx('sides',1.0,1.4,1.6,1.8,.012,.45);bx('sides',1.15,1.52,1.45,1.68,.01,.6);fill('sides',1.17,1.54,1.43,1.66,-.35);
 for(let i=0;i<5;i++)fill('sides',2.02+i*.08,1.62,2.05+i*.08,1.86,-.5);
 // nose: the hatch line on top, the seam round it, the joint with the cabin
 line('all',[[-3.5,.5],[-3.5,1.7]],.012);rivets('sides',-3.46,.66,-3.46,1.5);line('sides',[[-4.1,1.24],[-3.2,1.4]],.012,.5);for(const b of[-.42,.42])line(2,[[-4.1,b*.8],[-3.45,b]],.01);line(2,[[-3.48,-.7],[-3.48,.7]],.012,.5);rivets(2,-3.52,-.6,-3.52,.6);
 // tail boom: rings of rivets, a stringer line, access doors
 for(let z=2.95;z<8.2;z+=.62){line('all',[[z,-1.4],[z,2.4]],.008,.3);rivets('sides',z+.04,.9,z+.04,2.2,.045)}line('sides',[[2.8,1.46],[8.2,2.05]],.009,.3);rivets('sides',2.9,1.42,8.2,2.01,.06);line('sides',[[2.75,1.8],[7.2,2.08]],.012,.45);bx('sides',5.2,1.6,5.5,1.8,.01,.45);fill('sides',3.28,1.4,3.62,1.72,.16);bx('sides',3.28,1.4,3.62,1.72,.014,.5);
 // fin
 line('sides',[[7.55,2.3],[8.72,3.45]],.01);line('sides',[[8.05,2.1],[8.95,3.2]],.01);rivets('sides',7.6,2.26,8.78,3.42);rivets('sides',8.15,2.1,8.98,3.1);line('sides',[[7.75,2.5],[8.6,2.5]],.01);line('sides',[[8.15,2.9],[8.85,2.9]],.01);
 // engine housing: door seams, latches, and the two wire screens each side
 line('sides',[[-.1,2.64],[.75,2.64]],.012);for(const z of[-.45,.45,.72,1.1,1.66,2.35])line('sides',[[z,2.0],[z,2.86]],.012);rivets('sides',.5,2.3,.5,2.8);rivets('sides',2.3,2.0,2.3,2.8);
 for(const[a,b,y]of[[.8,1.03,2.3],[1.16,1.6,2.24]]){fill('sides',a,y,b,2.7,-.62);bx('sides',a-.02,y-.02,b+.02,2.72,.02,.7);for(let z=a+.05;z<b;z+=.055)fill('sides',z,y,z+.012,2.7,.10);for(let q=y+.05;q<2.7;q+=.055)fill('sides',a,q,b,q+.012,.10)}
 for(const y of[2.5])for(const z of[-.6,.55])fill('sides',z,y,z+.07,y+.05,-.4);
 for(const z of[-.45,.3,1.1,1.8,2.35])line(2,[[z,-.6],[z,.6]],.012);line(2,[[-.9,0],[2.5,0]],.01);for(const s of[-1,1])for(let i=0;i<5;i++)fill(2,.55+i*.1,s*.15,.6+i*.1,s*.42,-.45);
 // roof and underside seams; the anti-slip patches people climb on
 for(const z of[-2.4,-1.7,-.9,0,.9,1.7])line('decks',[[z,-1.3],[z,1.3]],.01,.35);for(const b of[-.7,.7])line('decks',[[-2.7,b],[2.6,b*.6]],.01,.35);for(const s of[-1,1]){fill(2,-1.9,s*.66,-.4,s*1.0,-.3);rivets('decks',-2.6,s*.64,2.4,s*.45)}
 // soot from the exhausts, oil under the gearbox, scuffs round the doors
 soot('sides',2.6,2.1,3.4,.5,.12,120);soot(2,2.6,0,5,.7,.14,140);soot('sides',7.1,2.2,1.5,.5,.06,40);soot('sides',.85,1.3,.9,1.1,.05,40);soot('sides',-1.9,.7,3,.25,.07,60);soot(3,-.6,0,3.4,.6,.1,80);
 // markings, as on a squadron aircraft of 1991: big white letters on the fin, everything else black
 const W='"Arial Narrow","Helvetica Neue",Arial,sans-serif';text('sides','TV',8.5,2.93,.36,1,W);text('sides','MARINES',5.0,1.7,.19,.05,W);text('sides','UH-1N',7.0,1.86,.09,.05);text('sides','HMLA-167',6.7,1.72,.08,.05);text('sides','RESCUE',-2.5,.94,.07,.75);text('sides','DANGER',6.75,2.02,.07,.7);
 D.star('sides',3.98,1.58,.15,.05,1);
 ink('sides',.75,(X,Y,x,k)=>{x.lineWidth=.02*k;x.strokeRect(Math.min(X(-2.85),X(-2.15)),Y(1.0),.7*k,.13*k)})};
// the turning parts
const hueyHub=()=>{const{tube,box,both,done}=forge();tube([[0,-1.08,0],[0,-.35,0],[0,.12,0]],[.1,.075,.07],10,2);tube([[0,-1.12,0],[0,-1.0,0]],[.3,.24],14,2);tube([[0,-.86,0],[0,-.76,0]],[.19,.16],12,2);box(0,-.8,0,.52,.07,.12,2);
 // the thick yoke, the grips on the blade roots, two long control rods, and the little bar with weights on top
 box(0,0,0,1.0,.15,.26,2);both(s=>{box(s*.62,0,0,.5,.12,.34,2);tube([[s*.24,-.8,.04],[s*.2,-.05,.16]],.022,5,2);tube([[s*.2,-.05,.17],[s*.46,.02,.24]],.03,5,3);box(s*.5,0,.22,.16,.1,.1,3);tube([[0,.13,s*.05],[0,.2,s*.42]],.022,5,3);tube([[0,.2,s*.4],[0,.2,s*.52]],.05,7,3)});tube([[0,.08,0],[0,.24,0]],[.1,.07],8,2);return rigid(done(40))};
const hueyBlade=()=>{const{wing,box,done}=forge();wing([.72,0,-.15],[.72,0,.38],[7.05,0,-.15],[7.05,0,.38],.13,[0,1,0],2,4);wing([7.05,0,-.15],[7.05,0,.38],[7.3,0,-.15],[7.3,0,.38],.12,[0,1,0],9,4);box(.95,.01,.05,.55,.09,.3,3);return rigid(done(40))};
const hueyTail=()=>{const{wing,tube,box,done}=forge();for(const s of[-1,1]){wing([0,s*.12,-.13],[0,s*.12,.13],[0,s*1.16,-.13],[0,s*1.16,.13],.12,[1,0,0],2,3);wing([0,s*1.16,-.13],[0,s*1.16,.13],[0,s*1.3,-.13],[0,s*1.3,.13],.12,[1,0,0],9,3)}tube([[-.12,0,0],[.1,0,0]],.09,8,3);box(0,0,0,.08,.4,.1,3);return rigid(done(40))};
