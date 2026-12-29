// What hunts and vaults bring along: a mouth in the floor, the door of a vault, and the core that is its lock
// the maw: stones pushed aside, gums, two rows of teeth and a throat that glows. It lies in place of an altar, so it's seen from the same height
T_('x_maw',{yaw:0,pitch:31,floor:-9,fade:[0,0,1]},(S,o,M)=>{const g='#ff2a3c',st=S.mat('#1b1820',{r:.66,bump:[1,1.0,3.6],dirt:.6,worn:.3}),gum=S.mat('#4a0e16',{r:.24,bump:[3,.8,4],soft:.5,crack:[.5,3],g}),th=S.mat('#d2c4a2',{r:.36,bump:[5,.6,7],dirt:.6}),pit=S.mat('#0a0306',{r:.5}),hot=S.mat('#ff9a6a',{e:1.7,g}),R=rng32(5);
  for(let i=0;i<15;i++){const a=i/15*6.283+R()*.2,q=1.00+R()*.07;S.block([Math.sin(a)*q,.0+R()*.03,Math.cos(a)*q],[.17+R()*.05,.10+R()*.05,.13],.04,st,{rot:[(R()-.5)*22,a/D2R,(R()-.5)*20]})}
  S.ring([0,.06,0],.80,.155,gum,{rot:RX90});S.ring([0,-.04,0],.60,.14,gum,{rot:RX90,k:.05});S.cyl([0,-.42,0],.62,.05,.02,pit);S.ring([0,-.26,0],.50,.13,S.mat('#2a060c',{r:.3,bump:[3,.8,4],soft:.4,crack:[.8,3.2],g}),{rot:RX90,k:.05});S.ell([0,-.36,0],[.17,.05,.17],hot);
  for(let i=0;i<14;i++){const a=(i+.5)/14*6.283,x=Math.sin(a),z=Math.cos(a),l=.30+.14*((i*5)%3)/2;S.cone([x*.80,.12,z*.80],[x*.50,.16+l*.62,z*.50],.078,.008,th,{k:.03})}
  for(let i=0;i<11;i++){const a=i/11*6.283+.1,x=Math.sin(a),z=Math.cos(a);S.cone([x*.58,.0,z*.58],[x*.28,.12,z*.28],.052,.006,th)}
  // feelers that lie out over the stones
  for(const[a,l,b]of[[.5,.62,.3],[2.2,.55,-.3],[3.9,.60,.35],[5.5,.58,-.35]]){const x=Math.sin(a),z=Math.cos(a);S.sweep([[x*.78,.14,z*.78],[x*(.98)+z*b*.4,.24,z*(.98)-x*b*.4],[x*(.85+l)+z*b,.05,z*(.85+l)-x*b]],[.075,.014],gum,{k:.05})}
  S.lamp([0,-.16,0],g,3.2,1.0);S.lamp([0,.6,.6],g,.9,1.2)});
// the door of a vault: a wheel of iron in a wall that was there before the city
T_('x_vault',{yaw:13,pitch:4},(S,o,M)=>{const g='#ffb43a',st=S.mat('#211f29',{r:.72,bump:[1,1.0,3.4],dirt:.6}),ir=S.mat('#2a2d35',{r:.34,m:1,bump:[4,.45,4],worn:1,dirt:.5}),ir2=S.mat('#4a4f5b',{r:.28,m:1,bump:[4,.4,5],worn:1,dirt:.5}),br=S.mat('#7d5a26',{r:.30,m:1,bump:[4,.3,5],worn:.9,dirt:.6}),hot=S.mat('#ffd9a0',{e:1.5,g});
  for(let i=0;i<16;i++){const a=i/16*6.283;S.block([Math.sin(a)*1.13,1.22+Math.cos(a)*1.13,-.10],[.225,.16,.24],.05,st,{rot:[0,0,-a/D2R]})}both(s=>{S.block([s*1.16,.20,-.10],[.30,.24,.28],.05,st);S.block([s*1.02,.05,.10],[.40,.07,.34],.03,st)});
  /* the wall goes on behind the door: seen aslant there was a gap beside it */S.cyl([0,1.22,-.22],1.12,.05,.02,S.mat('#0c0a10',{r:.8}),{rot:RX90});const D=(z,fn)=>S.in([0,1.22,z],0,1,fn);D(.02,()=>{S.cyl([0,0,0],.93,.13,.05,ir,{rot:RX90});S.ring([0,0,.12],.86,.055,ir2);S.seam(()=>S.cyl([0,0,.12],.72,.09,0,hot,{rot:RX90}),.022,.022,hot);S.cyl([0,0,.13],.40,.05,.03,ir2,{rot:RX90});
   round(9,(x,z,a,i)=>{S.block([x*.57,z*.57,.15],[.085,.15,.045],.025,i%3?ir2:br,{rot:[0,0,-a]});S.cyl([x*.86,z*.86,.17],.055,.03,.012,br,{rot:RX90})});
   // the wheel, and the hole the light comes out of. Seven handles: with five it was a star in a circle from afar
   round(7,(x,z)=>{S.cone([x*.10,z*.10,.24],[x*.52,z*.52,.27],.040,.030,br);S.ell([x*.60,z*.60,.27],.062,br)});S.ring([0,0,.26],.46,.036,br);S.cyl([0,0,.25],.15,.05,.03,ir2,{rot:RX90});S.ell([0,.02,.30],[.050,.050,.05],hot);S.box([0,-.055,.30],[.018,.055,.03],.005,hot)});
  S.lamp([0,1.22,.75],g,1.5,1.0);S.lamp([0,.9,1.2],g,.9,1.4)});
// the lock: a core shut in on every side, with one keyhole
T_('x_lock',{yaw:20,pitch:10},(S,o,M)=>{const g='#ffb43a',ir=S.mat('#2c3038',{r:.30,m:1,bump:[4,.45,5],worn:1,dirt:.5}),ir2=S.mat('#565c69',{r:.26,m:1,bump:[4,.4,6],worn:1,dirt:.5}),br=S.mat('#8a6228',{r:.28,m:1,bump:[4,.3,6],worn:.9,dirt:.6}),hot=S.mat('#ffdba0',{e:1.8,g});
  S.turn([0,0,0],[[0,0],[.54,0],[.58,.08],[.52,.17],[.34,.25],[.30,.36],[0,.36]],ir);S.ell([0,1.02,0],.62,ir);S.seam(()=>S.cyl([0,1.02,0],.72,.17,0,hot),.020,.026,hot);for(const r of[58,-58])S.seam(()=>S.cyl([0,1.02,0],.72,.15,0,hot,{rot:[r,0,0]}),.014,.022,hot);
  ringY(S,[0,1.02,0],.655,.040,br);for(const r of[58,-58])S.ring([0,1.02,0],.650,.034,ir2,{rot:mm(eul([r,0,0]),eul(RX90))});round(8,(x,z)=>S.gem([x*.70,1.02,z*.70],.055,.02,.13,br,{rot:along([x,0,z])}),22.5);
  S.in([0,1.03,.665],0,1,()=>{S.cyl([0,0,0],.24,.055,.03,br,{rot:RX90});S.cyl([0,.045,.05],.062,.03,.004,hot,{rot:RX90});S.box([0,-.050,.05],[.024,.075,.03],.004,hot)});S.gem([0,1.70,0],.10,.03,.26,br);both(s=>horn(S,[[s*.40,1.46,0],[s*.72,1.70,-.02],[s*.66,2.02,.06]],.075,ir2));
  S.lamp([0,1.04,1.05],g,1.7,.9);S.lamp([.9,1.1,.4],g,.7,.9)});
// a beast's core: nobody built a housing for it. A heart between ribs, on whatever it dragged together
T_('x_wild',{yaw:22,pitch:11},(S,o,M)=>{const g=o.g||'#ff2e63',bo=S.mat('#b9ab8c',{r:.42,bump:[5,.8,6],dirt:.8,worn:.3}),st=S.mat('#1b1820',{r:.68,bump:[1,1.0,3.6],dirt:.6,worn:.3}),fl=S.mat(mixHex('#2a0c12',g,.10),{r:.26,bump:[3,.8,4],soft:.5,crack:[.9,2.4],g}),in_=S.mat(mixHex(g,'#ffffff',.45),{e:1.9,g:mixHex(g,'#ffffff',.35)}),R=rng32(11);
  for(let i=0;i<9;i++){const a=i/9*6.283+R()*.3,q=.40+R()*.14;S.block([Math.sin(a)*q,.10+R()*.05,Math.cos(a)*q],[.15+R()*.05,.10+R()*.05,.13],.05,st,{rot:[(R()-.5)*30,a/D2R,(R()-.5)*26]})}S.ell([0,.12,0],[.42,.16,.42],st);
  S.ell([0,1.02,0],[.47,.52,.45],fl);S.ell([0,1.02,0],[.44,.49,.42],in_);S.ell([.20,1.34,.02],[.24,.24,.24],fl,{k:.08});S.lamp([0,1.02,.95],g,2.4,1.4);S.lamp([.85,1.1,.3],g,1.2,1.2);S.lamp([-.85,.9,.3],g,1.2,1.2);
  // ribs that close over it
  round(7,(x,z,a,i)=>{const h=1.62+.14*((i*3)%4)/3;S.sweep([[x*.26,.22,z*.26],[x*.66,.50,z*.66],[x*.68,1.12,z*.68],[x*.22,h,z*.22]],u=>.072*(1-u*.72),bo,{k:.03})},26);
  // veins that hold it in place
  for(const[a,y]of[[.4,1.5],[2.4,1.56],[4.3,1.46]]){const x=Math.sin(a),z=Math.cos(a);S.sweep([[x*.18,1.36,z*.18],[x*.30,1.62,z*.30],[x*.58,y,z*.58],[x*.66,1.12,z*.66]],[.070,.028],fl,{k:.05})}
  S.sweep([[-.06,1.44,0],[-.14,1.82,.04],[.12,2.08,.06]],[.11,.055],fl,{k:.06});S.sweep([[.24,1.48,0],[.40,1.80,0],[.30,2.00,-.10]],[.08,.04],fl,{k:.05})});
