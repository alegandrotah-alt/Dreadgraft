// The monsters. Each one: fam (bloodline), view, build(S,o,M) -> the places other parts can grow on:
// head {T,r} for horns and crowns, back [points], sh shoulders, hand, tail, core
const MON={};
// 1. the pact demon: a horned giant with an open chest
MON.fox={fam:'gloom',view:{yaw:24},build(S,o,M){const L=o.hit?.16:o.ow?-.12:0,b=o.br*.018,y=1.46+b-(o.hit?.06:0);
  both(s=>{const h=[s*.22,.98,-.06],k=[s*.40,.64,.16],a=[s*.40,.30,-.14];limb(S,[h,k,a,[s*.42,.08,.0]],[.21,.145,.08,.085],M.skin,{bulge:[0,0,1]});talons(S,[s*.42,0,.02],.17,M.skin,M.bone);S.cut([s*.405,.62,.17],[.115,.15,.11],-.02,M.bone,{rot:[62,s*8,0]})});
  S.ell([0,1.02,-.05],[.27,.19,.20],M.skin,{k:.1});S.ell([0,1.20,L*.4],[.23,.24,.17],M.skin,{k:.10});
  const C=S.egg([0,y,.02+L],[.44,.31,.29],M.skin,{k:.12});both(s=>{S.ell([s*.20,y+.05,.19+L],[.19,.15,.13],M.skin,{k:.05});S.ell([s*.30,y+.26,-.04+L],[.24,.15,.19],M.skin,{k:.08})});
  // the wound in the chest where the pact burns
  S.ell([0,y-.05,.33+L],[.10,.22,.15],M.maw,{op:1,k:.03});S.ell([0,y-.05,.20+L],[.07,.16,.07],M.hot);S.lamp([0,y-.05,.42+L],M.gl,2.6,.9);for(let i=0;i<4;i++)both(s=>S.curve([[s*.17,y+.08-i*.085,.27+L],[s*.10,y+.055-i*.085,.36+L],[s*.015,y+.02-i*.085,.36+L]],3,.026,.008,M.bone,{k:.01}));
  for(let i=0;i<3;i++)both(s=>S.ell([s*.085,1.28-i*.105,.155+L*(.6-i*.2)],[.075,.052,.05],M.skin,{k:.02}));
  // arms
  both(s=>{const sh=[s*.52,y+.17,-.02+L],e=[s*.80,y-.20+(o.hit&&s>0?.28:0),.08+L+(o.hit&&s>0?.12:0)],w=o.hit&&s>0?[s*.66,y+.10,.62+L]:[s*.78,y-.52+o.sw*.02*s,.34+L];limb(S,[sh,e,w],[.185,.12,.10],M.skin,{bulge:[s,.2,.2]});S.ell(mix3(e,w,.4),[.135,.135,.17],M.skin,{k:.08});claws(S,w,sub(w,e),.115,M.skin,M.bone,{side:[s,0,-.2],thumb:1,curl:.35,long:1.25});horn(S,[add(e,[s*.02,0,-.08]),add(e,[s*.10,.08,-.24]),add(e,[s*.08,.22,-.36])],.055,M.bone);
   for(let i=0;i<3;i++)horn(S,[add(sh,[s*(.02+i*.05),.12-i*.05,-.05-i*.03]),add(sh,[s*(.12+i*.10),.26-i*.06,-.10-i*.04]),add(sh,[s*(.16+i*.15),.44-i*.13,-.12-i*.05])],.055-i*.008,M.bone,{n:4})});
  // neck and head: long jaw, no nose, horns that sweep up and in
  S.curve([[0,y+.20,.05+L],[0,y+.33,.15+L],[0,y+.42,.22+L]],3,.17,.12,M.skin,{k:.1});const hy=y+.50,hz=.30+L,H=S.egg([0,hy,hz],[.155,.155,.185],M.skin,{k:.06});
  S.ell([0,hy-.06,hz+.14],[.095,.085,.12],M.bone,{k:.03});both(s=>{S.ell([s*.10,hy-.04,hz+.08],[.05,.06,.08],M.bone,{k:.03});S.ell([s*.075,hy+.055,hz+.145],[.075,.028,.06],M.bone,{k:.02,rot:[0,0,s*24]})});S.ell([0,hy-.045,hz+.24],[.03,.05,.04],M.pit,{op:1,k:.01});
  S.in([0,hy-.10,hz+.03],[o.hit?34:o.ow?26:14,0,0],1,()=>{S.ell([0,-.055,.10],[.085,.045,.14],M.bone,{k:.02});for(let i=0;i<6;i++){const u=(i-2.5)/2.5;horn(S,[[u*.066,-.03,.20-u*u*.09],[u*.07,.015,.215-u*u*.09],[u*.068,.055,.215-u*u*.09]],.013,M.tooth,{n:2,k:0})}});
  for(let i=0;i<6;i++){const u=(i-2.5)/2.5;horn(S,[[u*.062,hy-.115,hz+.235-u*u*.08],[u*.064,hy-.16,hz+.245-u*u*.08],[u*.06,hy-.20,hz+.245-u*u*.08]],.013,M.tooth,{n:2,k:0})}
  eye(S,H,-27,3,.040,M,o,{tilt:24,e:1.5});eye(S,H,27,3,.040,M,o,{tilt:24,e:1.5});
  both(s=>{horn(S,[[s*.10,hy+.09,hz-.02],[s*.34,hy+.20,hz-.14],[s*.50,hy+.47,hz-.12],[s*.38,hy+.78,hz+.06],[s*.24,hy+.92,hz+.16]],.085,M.bone,{n:9});horn(S,[[s*.13,hy+.0,hz-.04],[s*.26,hy-.02,hz-.10],[s*.32,hy-.12,hz+.02]],.045,M.bone,{n:4})});
  spines(S,[[0,y+.42,.02+L],[0,y+.18,-.22+L],[0,1.2,-.20],[0,.98,-.24]],7,u=>.20-.10*u,M.bone,{dir:u=>[0,.5-u*.6,-1],w:.22});
  const tl=[[0,1.0,-.20],[.06,.72,-.46],[.26+o.sw*.05,.42,-.66],[.55+o.sw*.10,.34,-.56],[.72+o.sw*.14,.52,-.40]];S.curve(tl,9,.10,.022,M.skin,{k:.05});S.blade(cat(tl,.98),heading(tl,.99),.24,.075,.022,M.bone,{face:[0,0,1]});
  return{m:{head:S.mark([0,hy+.13,hz-.03]),back:S.mark([0,y+.16,-.26+L],[-38,0,0]),shR:S.mark([.56,y+.26,-.04+L],[-6,0,-34]),shL:S.mark([-.56,y+.26,-.04+L],[-6,0,34]),chest:S.mark([0,y+.02,.30+L],[84,0,0])}}}};
// 2. the hellhound: all jaw and mane, fire in its throat
MON.hound={fam:'ember',view:{yaw:38,pitch:8},build(S,o,M){const L=o.hit?.20:o.ow?-.10:0,b=o.br*.015,y=.92+b;
  const back=[[0,y-.02,-.72],[0,y+.05,-.36],[0,y+.10,.05+L*.4],[0,y+.22,.42+L]];S.ell([0,y-.02,-.48],[.23,.25,.30],M.skin,{k:.12});S.ell([0,y-.06,-.10],[.21,.23,.34],M.skin,{k:.12});const C=S.egg([0,y,.28+L*.6],[.30,.35,.36],M.skin,{k:.14});
  for(let i=0;i<4;i++)both(s=>S.bow([s*.13,y+.16,.12-i*.15],[s*.275-s*i*.012,y-.02,.18-i*.15],[s*.13,y-.24,.22-i*.13],.030,.016,M.bone,{k:.02}));
  // legs
  both(s=>{const f=o.hit?.26:0,p=s*o.sw*.02;limb(S,[[s*.23,y+.06,.36+L*.6],[s*.29,.56,.28+L*.4],[s*.28,.26,.42+f+L*.4],[s*.29,.08,.46+f+L*.4]],[.17,.11,.07,.075],M.skin,{bulge:[s*.6,0,-1]});talons(S,[s*.29,0,.50+f+L*.4],.14,M.skin,M.bone,{fan:26});
    limb(S,[[s*.19,y-.02,-.52],[s*.27,.58,-.34],[s*.26,.32,-.70],[s*.27,.08,-.62]],[.20,.115,.062,.07],M.skin,{bulge:[s*.4,0,-1]});talons(S,[s*.27,0,-.56],.135,M.skin,M.bone,{fan:26});horn(S,[[s*.29,.58,.22+L*.4],[s*.36,.66,.10+L*.4],[s*.38,.80,.02+L*.4]],.05,M.bone)});
  // neck, skull
  S.sweep([[0,y+.12,.30+L*.7],[0,y+.34,.50+L],[0,y+.36,.74+L]],[.24,.16],M.skin,{k:.1});const hz=.86+L,hy=y+.40+(o.hit?.05:0),H=S.egg([0,hy,hz],[.17,.145,.20],M.skin,{k:.08});
  S.cone([0,hy-.01,hz+.08],[0,hy-.035,hz+.42],.115,.066,M.skin,{k:.05});S.ell([0,hy+.0,hz+.47],[.05,.04,.045],M.dark,{k:.02});both(s=>{S.ell([s*.085,hy+.075,hz+.12],[.07,.035,.13],M.bone,{k:.03,rot:[12,0,s*18]});});
  const ja=o.hit?42:o.ow?30:24;S.in([0,hy-.08,hz+.02],[ja,0,0],1,()=>{S.cone([0,-.03,.02],[0,-.02,.38],.085,.045,M.skin,{k:.04});for(let i=0;i<5;i++)both(s=>horn(S,[[s*(.056-.006*i),.0,.13+i*.062],[s*(.062-.006*i),.05,.14+i*.062],[s*(.058-.006*i),i===4?.14:.085,.14+i*.062]],i===4?.020:.014,M.tooth,{k:0}))});
  for(let i=0;i<6;i++)both(s=>horn(S,[[s*(.080-.006*i),hy-.055,hz+.13+i*.060],[s*(.084-.006*i),hy-.11,hz+.14+i*.060],[s*(.078-.006*i),hy-(i===5?.21:.145),hz+.145+i*.060]],i===5?.022:.015,M.tooth,{k:0}));
  S.ell([0,hy-.09,hz+.10],[.055,.05,.15],M.hot);S.lamp([0,hy-.14,hz+.22],M.gl,2.4,.75);
  eye(S,H,-30,16,.040,M,o,{tilt:26});eye(S,H,30,16,.040,M,o,{tilt:26});
  both(s=>{horn(S,[[s*.11,hy+.09,hz-.04],[s*.20,hy+.24,hz-.20],[s*.20,hy+.34,hz-.44],[s*.15,hy+.52,hz-.58]],.060,M.bone);horn(S,[[s*.14,hy+.01,hz-.06],[s*.27,hy+.06,hz-.18],[s*.30,hy+.10,hz-.36]],.045,M.bone)});
  // the mane burns
  const R=rng32(5);for(let i=0;i<13;i++){const u=i/12,p=cat([[0,hy+.10,hz-.12],[0,y+.38,.36+L*.8],[0,y+.24,.02],[0,y+.15,-.40]],u),l=(.36-.17*u)*(1+.12*Math.sin(i*2.1+o.f*1.7)),sx=(i%3-1)*.09;S.blade([sx,p[1]-.04,p[2]],[sx*2.4+(R()-.5)*.3,1,-.85-.3*u],l,.052,.016,i%2?M.hot:M.glow,{face:[1,0,.4],bend:(R()-.5)*1.2});spike(S,[-sx*1.1,p[1]-.02,p[2]+.05],[-sx*2,1,-.7],l*.72,.042,M.dark,{bend:[0,0,-.5]})}
  S.lamp([0,y+.52,.34+L],M.gl,1.3,.9);
  const t=[[0,y+.02,-.74],[0,y+.12,-1.02],[.06+o.sw*.10,y+.36,-1.16],[.14+o.sw*.18,y+.56,-1.02]];S.sweep(t,[.085,.024],M.skin,{k:.06});for(let i=0;i<4;i++)S.blade(cat(t,.86+i*.045),[(i-1.5)*.35,1,.2-i*.1],.26-.02*i,.045,.014,i%2?M.hot:M.glow,{face:[1,0,.3],bend:.5});spines(S,back,5,u=>.10,M.bone,{dir:()=>[0,1,-.7]});
  return{m:{head:S.mark([0,hy+.13,hz-.05],[-10,0,0]),back:S.mark([0,y+.14,-.14],[-14,0,0],.95),shR:S.mark([.24,y+.20,.30+L*.6],[14,0,-40],.85),shL:S.mark([-.24,y+.20,.30+L*.6],[14,0,40],.85),chest:S.mark([0,y-.02,.56+L*.6],[96,0,0],.8)}}}};
// 3. the wraith: nothing under the hood but a skull and cold light; its hands are blades
MON.wisp={fam:'gloom',view:{yaw:22,pitch:6},build(S,o,M){const L=o.hit?.16:o.ow?-.12:0,y=1.42+o.br*.03,w=o.sw*.05;
  // the robe: a tall bell torn into strips at the hem
  S.turn([0,.0,L*.3],[[0,1.62],[.10,1.60],[.23,1.44],[.27,1.20],[.23,.96],[.27,.66],[.36,.36],[.33,.30],[.20,.34],[0,.5]],M.cloth,{round:.012});
  const R=rng32(9);for(let i=0;i<15;i++){const a=i/15*6.283+.2,r=.31,l=.34+.30*R(),x=Math.sin(a),z=Math.cos(a);S.blade([x*r*.92,.62,z*r*.92+L*.3],[x*.40+w,-1,z*.34-.12],l+.16,.085,.016,i%3?M.cloth:M.web,{face:[x,0,z],bend:(R()-.5)*1.4})}
  S.ell([0,1.46,L*.6],[.34,.17,.21],M.cloth,{k:.08});
  // hood
  const hy=y+.30,hz=.10+L,H=S.shell([0,hy,hz],[.17,.20,.18]);S.ell([0,hy+.02,hz-.03],[.215,.265,.225],M.cloth,{k:.06});S.sweep([[0,hy+.18,hz-.06],[0,hy+.32,hz-.14],[0,hy+.28,hz-.34]],[.13,.03],M.cloth,{k:.08});S.ell([0,hy-.03,hz+.17],[.150,.215,.20],M.pit,{op:1,k:.02});
  S.ell([0,hy+.02,hz+.03],[.115,.13,.12],M.bone);S.ell([0,hy-.105,hz+.085],[.062,.052,.06],M.bone,{k:.03});S.ell([0,hy-.055,hz+.150],[.020,.032,.03],M.pit,{op:1,k:.008});both(s=>{S.ell([s*.052,hy+.012,hz+.135],[.040,.034,.05],M.pit,{op:1,k:.012,rot:[0,0,s*16]});S.ell([s*.052,hy+.010,hz+.108],[.022,o.shut?.006:.015,.02],o.shut?M.dim:M.hot)});S.lamp([0,hy,hz+.24],M.gl,1.7,.42);
  for(let i=0;i<5;i++)S.cone([(i-2)*.022,hy-.115,hz+.138],[(i-2)*.021,hy-.15,hz+.134],.010,.007,M.tooth);
  // arms: long sleeves, iron claws, a sickle
  both(s=>{const sh=[s*.28,1.50,.0+L],up=o.hit&&s>0,e=up?[s*.60,1.72,.18+L]:[s*.56,1.22,.14+L],h=up?[s*.50,1.92,.62+L]:s>0?[s*.66,1.28+w,.52+L]:[s*.62,.98,.46+L+w];S.sweep([sh,e,h],[.125,.075],M.cloth,{k:.07});for(let i=0;i<4;i++)S.blade(mix3(e,h,.25+i*.2),[s*.12,-1,-.1],.30+.08*(i%2),.062,.014,M.cloth,{face:[s,0,.4],bend:(i-1.5)*.4});
    if(s<0)claws(S,h,sub(h,e),.075,M.bone,M.steel,{side:[s,0,-.2],curl:.4,long:2.1,thumb:.9});
    else{claws(S,h,[0,.4,1],.055,M.bone,M.bone,{side:[1,0,0],curl:1,long:.6});const d=nrm(up?[-.15,.75,.65]:[.10,1,.05]),q0=add(h,scl(d,-.72)),q1=add(h,scl(d,.72));S.cone(q0,q1,.024,.024,M.iron);for(let i=0;i<3;i++)S.ring(add(h,scl(d,-.5+i*.34)),.028,.010,M.gold,{rot:along(d).slice()&&[90,0,0]});
      const P=q1,B=nrm(crs(d,[0,.25,1]));S.blade(add(P,scl(B,-.12)),nrm(add(B,scl(d,.30))),1.02,.125,.020,M.steel,{face:crs(B,d),bend:.52});S.blade(add(P,scl(B,.05)),nrm(add(scl(B,-1),scl(d,.25))),.30,.060,.018,M.steel,{face:crs(B,d)});S.ell(P,[.060,.080,.055],M.iron);S.lamp(add(P,[0,0,.2]),M.gl,.8,.4);S.ell(add(P,[0,0,.05]),.030,M.hot);}});
  // chains and a light where the heart was
  S.ell([0,1.40,.20+L*.6],[.05,.06,.03],M.hot);S.lamp([0,1.40,.34+L*.6],M.gl,1.5,.5);S.ring([0,1.44,.10+L*.6],.20,.014,M.iron,{rot:[62,0,0]});
  return{m:{head:S.mark([0,hy+.26,hz-.08]),back:S.mark([0,1.46,-.20+L*.6],[-42,0,0]),shR:S.mark([.34,1.56,0+L*.7],[0,0,-34],.9),shL:S.mark([-.34,1.56,0+L*.7],[0,0,34],.9),chest:S.mark([0,1.30,.24+L*.5],[88,0,0],.8)}}}};
// 4. the iron colossus: a gate that walks
MON.golem={fam:'stone',view:{yaw:26,pitch:6},build(S,o,M){const L=o.hit?.12:o.ow?-.10:0,b=o.br*.012,y=1.34+b;
  both(s=>{const x=s*.27,f=o.hit&&s>0?.16:0;S.cone([x*.9,.86,-.02],[x,.52,.03+f*.6],.165,.135,M.dark);S.block([x,.60,.10+f*.6],[.135,.16,.09],.05,M.skin,{rot:[-6,0,0]});S.cone([x,.50,.02+f*.6],[x,.16,-.01+f],.125,.15,M.dark);S.block([x*1.02,.30,.055+f],[.165,.20,.155],.06,M.skin);S.block([x*1.02,.085,.10+f],[.185,.085,.27],.05,M.skin);S.cut([x,.52,.14+f*.6],[.11,.12,.09],-.02,M.pale,{rot:[70,0,0]});S.seam(()=>S.box([x*1.02,.34,0],[.5,.0,.5],0,M.dark),.012,.012,M.pit)});
  S.block([0,.88,0],[.27,.12,.19],.06,M.dark);S.block([0,.86,.17],[.10,.15,.05],.04,M.pale,{rot:[-6,0,0]});
  // chest: an iron box of plates around a furnace slit
  for(let i=0;i<3;i++)S.block([0,1.02+i*.085,.02+L*.3+i*.010],[.215+.018*i,.036,.155+.012*i],.03,M.plate,{rot:[-4,0,0]});S.block([0,y+.05,-.02+L*.6],[.37,.25,.22],.12,M.dark);both(s=>{S.block([s*.205,y+.10,.15+L*.6],[.185,.150,.105],.075,M.skin,{rot:[-10,s*16,s*-7]});S.block([s*.175,y-.135,.13+L*.6],[.150,.075,.095],.05,M.skin,{rot:[14,s*14,s*9]});S.seam(()=>S.box([s*.205,y+.035,.2+L*.6],[.3,.0,.3],0,M.dark,{rot:[0,0,-s*8]}),.012,.014,M.pit)});S.block([0,y+.03,.235+L*.6],[.045,.21,.05],.025,M.pale,{rot:[-3,0,0]});S.box([0,y+.03,.285+L*.6],[.011,.155,.02],.004,M.hot);S.lamp([0,y,.48+L*.6],M.gl,1.2,.55);
  S.ring([0,y+.30,.0+L*.6],.23,.045,M.pale,{rot:[80,0,0]});
  // helmet: no face, one slit
  const hy=y+.47,hz=.09+L,H=S.shell([0,hy,hz],[.17,.21,.19]);S.turn([0,hy-.20,hz-.02],[[0,0],[.155,0],[.175,.08],[.18,.22],[.145,.36],[.07,.44],[0,.46]],M.skin);S.block([0,hy-.05,hz+.16],[.052,.16,.05],.03,M.skin,{rot:[4,0,0]});S.box([0,hy+.035,hz+.17],[.135,.018,.10],.006,M.pit,{op:1});S.box([0,hy+.035,hz+.115],[.12,.012,.03],.004,o.shut||o.ow?M.dim:M.hot);S.lamp([0,hy+.03,hz+.30],M.gl,1.2,.4);for(let i=0;i<3;i++)both(s=>S.box([s*(.062+i*.026),hy-.09-i*.012,hz+.17-i*.02],[.006,.04,.06],0,M.pit,{op:1}));
  both(s=>horn(S,[[s*.14,hy+.10,hz-.02],[s*.36,hy+.16,hz-.04],[s*.44,hy+.42,hz+.02]],.062,M.bone));S.blade([0,hy+.18,hz+.06],[0,1,-.45],.36,.10,.02,M.pale,{face:[1,0,0]});
  // shoulders and arms
  both(s=>{const sh=[s*.55,y+.20,-.01+L*.6];pauldron(S,add(sh,[s*.03,.06,0]),s,.27,M.skin,M.pale,{tilt:34,lay:1,sp:[[0,.75],[62,.6],[-62,.6]]});const e=s>0?[s*.72,y-.16,.12+L]:[s*.70,y-.16,.18+L],w=s>0?(o.hit?[s*.60,y+.0,.66+L]:[s*.70,y-.40,.40+L]):[s*.50,y-.26,.52+L];
    S.cone(sh,e,.12,.10,M.dark);S.ell(e,[.115,.115,.115],M.skin);S.cone(e,w,.10,.12,M.dark);S.in(mix3(e,w,.55),along(sub(w,e)),1,()=>{S.cyl([0,0,0],.145,.13,.03,M.skin);S.ring([0,.12,0],.145,.02,M.pale,{rot:[90,0,0]})});S.block(w,[.12,.10,.12],.05,M.skin,{rot:along(sub(w,e))});
    if(s<0){// tower shield
      S.in([s*.44,y-.30,.70+L],[-4,-16,3],1,()=>{const P=[[-.34,.52],[0,.64],[.34,.52],[.36,-.10],[.24,-.46],[0,-.72],[-.24,-.46],[-.36,-.10]];S.sheet([0,0,0],P,.045,M.skin,{bend:.45});S.sheet([0,0,.03],P,.035,M.dark,{bend:.45,sc:.86});S.sheet([0,0,.05],P,.030,M.plate,{bend:.45,sc:.78});S.blade([0,-.52,.07],[0,1,0],1.02,.05,.03,M.pale,{face:[0,0,1]});S.ell([0,.12,.09],[.10,.10,.05],M.pale);S.gem([0,.12,.11],.045,.02,.07,M.glow,{rot:[90,0,0]});both(q=>S.blade([q*.03,.12,.07],[q,.12,0],.24,.035,.02,M.pale,{face:[0,0,1]}));S.lamp([0,.12,.24],M.gl,.8,.4)})}
    else{// maul
      const d=nrm(o.hit?[-.1,.55,.8]:[.06,1,.10]),q=add(w,scl(d,-.42)),t=add(w,scl(d,.86));S.cone(q,t,.03,.03,M.dark);S.in(t,along(d),1,()=>{S.block([0,0,0],[.22,.13,.13],.04,M.skin);both(k=>{S.block([k*.22,0,0],[.05,.155,.155],.04,M.pale);S.gem([k*.26,0,0],.09,.03,.17,M.skin,{rot:[0,0,-k*90]})});S.seam(()=>S.box([0,0,0],[.012,.5,.5],0,M.dark),.018,.02,M.glow);S.gem([0,.12,0],.05,.03,.16,M.skin)})}});
  return{m:{head:S.mark([0,hy+.25,hz-.02],0,.9),back:S.mark([0,y+.20,-.26+L*.6],[-42,0,0]),shR:S.mark([.62,y+.42,-.02+L*.6],[0,0,-26]),shL:S.mark([-.62,y+.42,-.02+L*.6],[0,0,26]),chest:S.mark([0,y+.02,.28+L*.6],[88,0,0],.9)}}}};
// 5. the wrath wyrm: a black dragon with a furnace in its belly
MON.dragon={fam:'ember',view:{yaw:34,pitch:6},build(S,o,M){const L=o.hit?.18:o.ow?-.12:0,b=o.br*.02,y=1.10+b;
  both(s=>{limb(S,[[s*.24,.96,-.18],[s*.38,.62,.06],[s*.36,.30,-.20],[s*.38,.09,-.04]],[.24,.15,.075,.085],M.skin,{bulge:[s*.4,0,.6]});talons(S,[s*.39,0,.02],.17,M.skin,M.bone)});
  S.ell([0,.98,-.16],[.28,.27,.30],M.skin,{k:.12});const C=S.egg([0,y+.14,.10+L*.5],[.34,.36,.32],M.skin,{k:.14});
  // belly plates with light between them
  for(let i=0;i<6;i++)S.cut([0,y+.36-i*.105,.24+L*(.55-i*.08)-Math.abs(i-1.5)*.012],[.20-.008*i,.10,.20],.0,M.pale,{rot:[58-i*3,0,0]});
  // neck
  const nk=[[0,y+.36,.12+L*.6],[0,y+.66,.16+L*.7],[0,y+.90,.34+L],[0,y+.96,.58+L]];S.sweep(nk,[.22,.13],M.skin,{k:.1});ride(nk,5,(p,h)=>S.cut(add(p,scl(nrm([0,-.35,1]),.075)),[.115,.07,.11],0,M.pale,{rot:along(add([0,-.3,1],scl(h,-.4)))}),.12,.82);
  const hz=.68+L,hy=y+.98,H=S.egg([0,hy,hz],[.15,.125,.19],M.skin,{k:.06});S.cone([0,hy-.015,hz+.08],[0,hy-.035,hz+.44],.105,.060,M.skin,{k:.05});both(s=>{S.ell([s*.045,hy+.012,hz+.45],[.026,.022,.04],M.skin,{k:.02});S.ell([s*.045,hy+.01,hz+.49],[.012,.010,.02],M.pit,{op:1});S.sweep([[s*.10,hy+.085,hz-.04],[s*.095,hy+.075,hz+.14],[s*.05,hy+.045,hz+.34]],[.036,.012],M.bone,{k:.02})});
  const ja=o.hit?40:o.ow?26:15;S.in([0,hy-.07,hz-.01],[ja,0,0],1,()=>{S.cone([0,-.03,.04],[0,-.015,.42],.080,.042,M.skin,{k:.04});for(let i=0;i<6;i++)both(s=>horn(S,[[s*(.055-.005*i),-.005,.14+i*.052],[s*(.060-.005*i),.035,.15+i*.052],[s*(.055-.005*i),.070,.15+i*.052]],.013,M.tooth,{k:0}));horn(S,[[0,-.04,.36],[0,-.10,.42],[0,-.13,.52]],.025,M.bone)});
  for(let i=0;i<7;i++)both(s=>horn(S,[[s*(.078-.006*i),hy-.055,hz+.12+i*.052],[s*(.080-.006*i),hy-.09,hz+.13+i*.052],[s*(.074-.006*i),hy-(i===1||i===6?.15:.12),hz+.13+i*.052]],.013,M.tooth,{k:0}));
  if(o.hit){S.ell([0,hy-.10,hz+.20],[.06,.05,.22],M.hot);S.lamp([0,hy-.12,hz+.45],M.gl,3,.9)}else S.lamp([0,hy-.10,hz+.30],M.gl,.8,.4);
  eye(S,H,-34,14,.034,M,o,{tilt:26});eye(S,H,34,14,.034,M,o,{tilt:26});
  both(s=>{horn(S,[[s*.09,hy+.08,hz-.10],[s*.17,hy+.20,hz-.30],[s*.16,hy+.20,hz-.56],[s*.12,hy+.36,hz-.76]],.055,M.bone);horn(S,[[s*.12,hy+.0,hz-.10],[s*.22,hy+.02,hz-.24],[s*.23,hy+.0,hz-.42]],.038,M.bone);horn(S,[[s*.11,hy-.06,hz-.06],[s*.18,hy-.12,hz-.16],[s*.18,hy-.16,hz-.30]],.030,M.bone);
   batwing(S,[s*.20,y+.38,-.14+L*.4],s,o,M,{s:1.05,up:.06})});
  // small arms
  both(s=>{const w=o.hit?[s*.30,y+.10,.72+L]:[s*.30,y-.02,.52+L+s*o.sw*.02];limb(S,[[s*.28,y+.24,.18+L*.6],[s*.42,y+.02,.26+L],w],[.10,.065,.05],M.skin);claws(S,w,[s*-.1,-.35,1],.062,M.skin,M.bone,{side:[s,0,0],curl:.6,long:1.3})});
  const tl=[[0,.94,-.38],[.02,.70,-.78],[.14+o.sw*.05,.42,-1.10],[.44+o.sw*.10,.30,-1.18],[.74+o.sw*.16,.44,-1.02]];S.sweep(tl,[.19,.03],M.skin,{k:.1});for(const[a,l]of[[-26,.26],[0,.34],[26,.26]])spike(S,cat(tl,.97),mv(eul([0,0,a]),heading(tl,.98)),l,.042,M.bone);
  spines(S,[[0,hy+.06,hz-.18],nk[2],nk[1],[0,y+.42,-.12],[0,1.18,-.42],tl[1],tl[2]],13,u=>.20-.11*Math.abs(u-.45),M.bone,{blade:1,w:.34,dir:(u,p,h)=>[0,h[2]<-.5?1:.55,h[2]<-.5?-.55:-1],face:[1,0,0]});
  return{m:{head:S.mark([0,hy+.12,hz-.04],0,.9),back:S.mark([0,y+.36,-.20+L*.4],[-48,0,0]),shR:S.mark([.30,y+.36,.10+L*.6],[10,0,-46],.9),shL:S.mark([-.30,y+.36,.10+L*.6],[10,0,46],.9),chest:S.mark([0,y+.20,.42+L*.5],[80,0,0],.9)}}}};
// 6. the conduit: a war machine on four blades, lightning between its scythes
MON.mantis={fam:'volt',view:{yaw:32,pitch:7},build(S,o,M){const L=o.hit?.20:o.ow?-.14:0,b=o.br*.02,y=1.28+b;
  // abdomen: ringed reactor behind
  const ab=[[0,1.0,-.12],[0,1.10,-.52],[0,.98,-.92+o.sw*.03]];S.sweep(ab,u=>.17+.07*Math.sin(u*3.1),M.dark,{k:.06});ride(ab,5,(p,h,u)=>S.ring(p,.20+.055*Math.sin(u*3.1),.034,M.skin,{rot:mm(along(h),eul([90,0,0]))}),.1,.95);for(let i=0;i<3;i++)S.ell(cat(ab,.28+i*.27),[.215,.215,.03],i===1?M.hot:M.glow,{rot:mm(along(heading(ab,.3+i*.27)),eul([90,0,0]))});horn(S,[cat(ab,1),add(cat(ab,1),[0,-.10,-.16]),add(cat(ab,1),[0,-.30,-.20])],.07,M.bone);S.lamp([0,1.30,-.5],M.gl,1.4,.6);
  // four legs: thigh up, long blade down
  both(s=>{for(const[z,x,zz]of[[.02,.74,.42],[-.20,.78,-.62]]){const h=[s*.13,1.0,z],k=[s*.50,1.34+s*o.sw*.01,z+(zz>0?.16:-.16)],f=[s*x,.0,zz];S.cone(h,k,.055,.042,M.skin);S.ell(k,.070,M.dark);S.cyl(k,.05,.075,.01,M.pale,{rot:[90,0,0]});S.blade(k,sub(f,k),len(sub(f,k)),.070,.030,M.steel,{face:[s*.2,0,1]});S.cone(add(k,[s*.02,-.02,0]),add(k,scl(nrm(sub(f,k)),.42)),.040,.026,M.plate)}});
  // body: an armoured spine rising to the chest
  S.sweep([[0,.98,-.08],[0,1.14,.10+L*.4],[0,y+.16,.08+L]],[.15,.11],M.dark,{k:.05});for(let i=0;i<4;i++)S.block([0,1.04+i*.105,.09+L*(.2+i*.2)+i*.012],[.135-.012*i,.036,.12],.03,M.plate,{rot:[-14,0,0]});
  S.block([0,y+.24,.06+L],[.21,.13,.15],.07,M.skin,{rot:[-8,0,0]});S.block([0,y+.235,.18+L],[.09,.09,.06],.04,M.dark);S.cyl([0,y+.235,.235+L],.058,.02,.008,M.hot,{rot:[90,0,0]});S.ring([0,y+.235,.24+L],.068,.014,M.pale);S.lamp([0,y+.235,.36+L],M.gl,1.8,.6);both(s=>S.block([s*.14,y+.33,.02+L],[.09,.035,.15],.025,M.pale,{rot:[0,0,-s*20]}));
  // scythe arms
  both(s=>{const sh=[s*.25,y+.28,.08+L],up=o.hit?(s>0?1:.4):.0,e=[s*.50,y+.02+up*.40,.34+L],w=[s*.42,y+.46+up*.10,.62+L+up*.10];S.ell(sh,.095,M.dark);S.cut(add(sh,[s*.02,.02,0]),[.13,.13,.14],-.02,M.pale,{rot:[0,0,-s*36]});S.cone(sh,e,.055,.045,M.skin);S.ell(e,.066,M.dark);S.cone(e,w,.055,.040,M.plate);S.cone(add(e,[s*.03,0,.05]),add(w,[s*.03,-.03,.02]),.018,.018,M.pale);S.ell(w,.060,M.dark);S.ell(add(w,[s*.03,0,.02]),.034,M.hot);
    const d=nrm(up>.5?[-s*.10,-.75,.75]:[-s*.12,-1,.42]);S.blade(add(w,scl(d,-.10)),d,.98,.105,.024,M.steel,{face:[s,.0,.2],bend:s*.20});S.blade(add(w,scl(d,.0)),d,.62,.045,.034,M.glow,{face:[s,.0,.2],bend:s*.20});for(let i=0;i<4;i++)S.gem(add(w,scl(d,.16+i*.15)),.018,.01,.05,M.steel,{rot:along([0,.4,1])})});
  S.lamp([0,y+.3,.75+L],M.gl,1,.6);
  // head: a wedge with four lenses
  const hy=y+.50,hz=.20+L,H=S.shell([0,hy,hz],[.16,.10,.15]);S.cone([0,y+.36,.06+L],[0,hy-.02,hz-.04],.05,.045,M.dark);S.block([0,hy+.02,hz],[.16,.055,.10],.05,M.skin,{rot:[10,0,0]});S.block([0,hy-.05,hz+.06],[.075,.07,.06],.035,M.dark,{rot:[18,0,0]});both(s=>{S.ell([s*.115,hy+.02,hz+.075],[.062,.036,.05],o.shut||o.ow?M.dim:M.hot,{rot:[0,s*24,s*20]});S.ell([s*.045,hy-.035,hz+.115],.016,M.glow);S.lamp([s*.14,hy+.02,hz+.18],M.gl,.8,.3);S.blade([s*.05,hy-.10,hz+.09],[-s*.25,-1,.35],.17,.030,.014,M.bone,{face:[0,0,1]});S.sweep([[s*.06,hy+.06,hz-.02],[s*.20,hy+.34,hz-.04],[s*.40,hy+.44,hz+.10+o.sw*.03]],[.014,.005],M.bone);S.blade([s*.15,hy+.05,hz-.06],[s*.8,.5,-.5],.24,.05,.016,M.pale,{face:[0,1,.4]})});
  return{m:{head:S.mark([0,hy+.07,hz-.02],0,.8),back:S.mark([0,1.26,-.40],[-24,0,0],.95),shR:S.mark([.26,y+.36,.0+L],[-10,0,-36],.8),shL:S.mark([-.26,y+.36,.0+L],[-10,0,36],.8),chest:S.mark([0,y+.10,.22+L],[86,0,0],.7)}}}};
// 7. the leviathan's child: a sea serpent risen out of black water
MON.snake={fam:'tide',view:{yaw:30,pitch:8},build(S,o,M){const L=o.hit?.26:o.ow?-.14:0,w=o.sw*.05,b=o.br*.02;
  const P=[[.10,.10,-.62],[-.62,.14,-.40],[-.66,.16,.26],[.02,.15,.52],[.66,.18,.20],[.52,.36,-.36],[-.08,.62,-.42],[-.30+w,1.06,-.12],[-.04+w,1.52+b,.02+L*.5],[.04+w,1.74+b,.34+L]];S.sweep(P,u=>.10+.13*Math.sin(Math.min(1,u*1.25)*2.2)*(1-.28*u),M.skin,{k:.05});S.sweep([[.10,.10,-.62],[.40,.10,-.86],[.78,.20,-.84+w]],[.10,.012],M.skin,{k:.05});
  // a pale throat, ribbed
  const br_=u=>.10+.13*Math.sin(Math.min(1,u*1.25)*2.2)*(1-.28*u);ride(P,16,(p,h,u,i)=>{const f=nrm(sub([-.35,-.1,1],scl(h,dot(h,[-.35,-.1,1])))),r=br_(u);S.ell(add(p,scl(f,r*.75)),[r*.80,.040,r*.75],M.pale,{op:2,lift:.012,edge:.010,rot:along(h,f)})},.58,.95);
  // dorsal sail with light in it
  const R=rng32(3);ride(P,15,(p,h,u,i)=>{const back=nrm(sub([0,h[1]>.5?.35:1,h[1]>.5?-1:0],scl(h,dot(h,[0,h[1]>.5?.35:1,h[1]>.5?-1:0])))),l=(.20+.24*Math.sin(u*3))*(1+.15*(i%2));S.blade(add(p,scl(back,.09)),add(back,scl(h,-.55)),l,.075,.010,M.web,{face:nrm(crs(h,back)),bend:.2});horn(S,[add(p,scl(back,.10)),add(p,add(scl(back,.12+l*.55),scl(h,-l*.30))),add(p,add(scl(back,.12+l*.9),scl(h,-l*.75)))],.024,M.bone)},.24,.93);
  // lanterns along the flank
  ride(P,15,(p,h,u,i)=>{const sd=nrm(crs(h,[0,h[1]>.5?0:1,h[1]>.5?1:0]));both(s=>S.ell(add(p,add(scl(sd,s*br_(u)*.97),[0,.02,0])),.017+.008*(i%3===0),i%3?M.glow:M.hot))},.05,.93);
  const hd=[.05+w,1.80+b,.50+L],H=S.egg(hd,[.19,.14,.23],M.skin,{k:.10}),[hx,hy,hz]=hd;S.cone([hx,hy-.02,hz+.10],[hx,hy-.05,hz+.42],.125,.070,M.skin,{k:.05});both(s=>S.sweep([[hx+s*.12,hy+.09,hz-.08],[hx+s*.13,hy+.085,hz+.12],[hx+s*.06,hy+.03,hz+.38]],[.040,.014],M.bone,{k:.03}));
  const ja=o.hit?52:o.ow?30:28;S.ell([hx,hy-.12,hz+.12],[.09,.09,.20],M.maw,{op:1,k:.03});S.in([hx,hy-.08,hz-.04],[ja,0,0],1,()=>{S.cone([0,-.02,.03],[0,-.01,.40],.100,.050,M.skin,{k:.04});S.ell([0,.03,.22],[.05,.03,.18],M.maw);for(let i=0;i<7;i++)both(s=>horn(S,[[s*(.075-.007*i),.02,.10+i*.050],[s*(.085-.007*i),.08,.12+i*.050],[s*(.076-.007*i),i%3===2?.18:.13,.11+i*.050]],.012,M.tooth,{k:0}))});
  for(let i=0;i<7;i++)both(s=>horn(S,[[hx+s*(.098-.008*i),hy-.07,hz+.10+i*.050],[hx+s*(.104-.008*i),hy-.13,hz+.12+i*.050],[hx+s*(.094-.008*i),hy-(i%3===1?.24:.17),hz+.12+i*.050]],.013,M.tooth,{k:0}));S.lamp([hx,hy-.14,hz+.26],M.gl,1.6,.6);S.ell([hx,hy-.13,hz+.02],[.05,.04,.08],M.hot);
  eye(S,H,-42,14,.032,M,o,{tilt:20});eye(S,H,42,14,.032,M,o,{tilt:20});eye(S,H,-58,28,.018,M,o,{tilt:20,e:.4});eye(S,H,58,28,.018,M,o,{tilt:20,e:.4});
  // fins like a crown
  both(s=>{for(let i=0;i<4;i++){const d=nrm([s*(1-.18*i),.05+.36*i,-.55-.1*i]);S.blade([hx+s*.13,hy+.0+.02*i,hz-.10],d,.42-.03*i,.075,.009,M.web,{face:[0,1-.2*i,.8],bend:0});horn(S,[[hx+s*.13,hy+.02*i,hz-.10],add([hx+s*.13,hy+.02*i,hz-.10],scl(d,.25)),add([hx+s*.13,hy+.02*i+.03,hz-.10],scl(d,.50-.03*i))],.020,M.bone)}});
  return{m:{head:S.mark([hx,hy+.13,hz-.06],0,.9),back:S.mark([-.16+w,1.24,-.20],[-52,0,0],.9),shR:S.mark([.10+w,1.44+b,.04+L*.4],[0,20,-62],.85),shL:S.mark([-.26+w,1.40+b,.04+L*.4],[0,-20,62],.85),chest:S.mark([-.10+w,1.36+b,.14+L*.4],[80,0,0],.8)}}}};
// 8. the stitched brute: too many bodies in one
MON.ape={fam:'sugar',view:{yaw:28,pitch:6},build(S,o,M){const L=o.hit?.18:o.ow?-.12:0,b=o.br*.022,y=1.28+b;
  both(s=>{const k=[s*.36,.46,.14];limb(S,[[s*.22,.80,-.06],k,[s*.36,.09,.02]],[.23,.17,.12],M.skin,{bulge:[s*.5,0,.6]});S.ell([s*.37,.07,.12],[.15,.08,.23],M.dark,{k:.05});for(let i=0;i<4;i++)horn(S,[[s*(.27+i*.065),.06,.28],[s*(.27+i*.065),.08,.36],[s*(.27+i*.065),.01,.40]],.030,M.bone,{k:.01})});
  S.ell([0,.88,-.04],[.32,.26,.26],M.skin,{k:.1});S.ell([0,1.06,.06+L*.4],[.36,.28,.30],M.skin,{k:.12});const C=S.egg([0,y+.12,-.02+L],[.50,.38,.36],M.skin,{k:.14});S.ell([0,y+.38,-.18+L*.8],[.40,.26,.28],M.skin,{k:.12});
  // a mouth where the belly should be
  S.ell([0,1.02,.34+L*.5],[.24,.12+(o.hit?.05:0),.16],M.maw,{op:1,k:.03});S.ell([0,1.02,.20+L*.5],[.15,.06,.06],M.glow);S.lamp([0,1.02,.42+L*.5],M.gl,1.8,.55);for(let i=0;i<9;i++){const u=(i-4)/4,z=.36+L*.5-u*u*.10;horn(S,[[u*.22,1.11-u*u*.07,z],[u*.215,1.06-u*u*.03,z+.02],[u*.20,1.01-u*u*.0,z-.005]],.020,M.tooth,{k:.005});horn(S,[[u*.20+.02,.93+u*u*.07,z],[u*.20+.02,.98+u*u*.03,z+.02],[u*.185+.02,1.02,z-.005]],.018,M.tooth,{k:.005})}
  // seams with iron staples
  const seam=(E,pts,n)=>{S.line(E,pts,.012,M.pit,{op:0,up:-.004});ride(pts.map(p=>[p[0],p[1],0]),n,p=>S.on(E,p[0],p[1],()=>{S.sweep([[-.050,.012,-.012],[0,.0,.030],[.050,-.012,-.012]],[.011,.011],M.steel,{k:0});},.0),.08,.92)};seam(C,[[-50,38],[-20,12],[14,18],[52,40]],7);seam(C,[[18,48],[22,22],[30,-8]],4);
  // arms: one far too big
  const big=(s,r)=>{const sh=[s*.50,y+.28,-.04+L],e=s>0?[s*.86,y+.02,.10+L]:[s*.74,y-.06,.12+L],w=s>0?(o.hit?[s*.62,y+.12,.78+L]:[s*.90,y-.52,.34+L+o.sw*.02]):[s*.70,y-.44,.40+L];limb(S,[sh,e,w],[.22*r,.16*r,.14*r],M.skin,{bulge:[s,.3,.2]});S.ell(mix3(e,w,.45),[.17*r,.17*r,.19*r],M.skin,{k:.1});if(s>0){S.ring(mix3(e,w,.12),.165*r,.030,M.plate,{rot:mm(along(sub(w,e)),eul([90,0,0]))});S.ring(mix3(e,w,.78),.165*r,.032,M.plate,{rot:mm(along(sub(w,e)),eul([90,0,0]))});for(let i=0;i<6;i++){const a=i*1.047;S.in(mix3(e,w,.78),along(sub(w,e)),1,()=>spike(S,[Math.cos(a)*.18*r,0,Math.sin(a)*.18*r],[Math.cos(a),0,Math.sin(a)],.11,.028,M.steel))}}claws(S,w,nrm(add(sub(w,e),[0,0,.2])),.125*r,M.skin,M.bone,{side:[s,0,-.25],curl:.5,long:.9})};big(1,1.28);big(-1,.92);
  both(s=>{for(let i=0;i<3;i++)spike(S,[s*(.24+i*.13),y+.52-i*.06,-.12+L],[s*(.35+i*.25),1,-.35],.24-.03*i,.048,M.bone,{bend:[0,0,-.5]})});
  // head sunk between the shoulders, half iron
  const hy=y+.50,hz=.28+L,H=S.egg([0,hy,hz],[.155,.16,.17],M.skin,{k:.06});S.ell([0,hy-.075,hz+.075],[.115,.085,.115],M.skin,{k:.04});S.cut([.035,hy+.03,hz-.01],[.155,.165,.185],-.02,M.plate,{rot:[8,0,-38]});for(let i=0;i<4;i++)S.ell([.02+i*.042,hy+.125-i*.045,hz+.115-i*.006],.012,M.steel);const j=o.hit?.045:.018;S.ell([0,hy-.085,hz+.165],[.085,.025+j,.06],M.maw,{op:1,k:.01});for(let i=0;i<6;i++){const u=(i-2.5)/2.5;S.box([u*.062,hy-.055-j*.5,hz+.17-u*u*.04],[.0115,.018,.012],.004,M.tooth);S.box([u*.060,hy-.115-j*.7,hz+.165-u*u*.04],[.0110,.018,.012],.004,M.tooth)}
  eye(S,H,-26,8,.030,M,o,{tilt:14});S.on(H,27,10,()=>{S.cyl([0,0,.01],.045,.03,.01,M.iron,{rot:[90,0,0]});S.ell([0,0,.035],[.026,.026,.012],o.shut||o.ow?M.dim:M.hot);S.lamp([0,0,.08],M.gl,1.2,.25)});
  for(const[x,z,a]of[[-.18,-.20,.2],[.14,-.26,-.1],[.30,-.14,-.5]])S.sweep([[x,y+.48,z+L],[x*1.3,y+.78,z-.16+L],[x*.6+a*.2,y+.66,z+.16+L],[x*.3,hy+.06,hz-.06]],[.024,.020],M.dark,{k:.02});
  return{m:{head:S.mark([0,hy+.14,hz-.04],0,.9),back:S.mark([0,y+.46,-.30+L*.8],[-34,0,0],1.05),shR:S.mark([.52,y+.48,-.06+L],[-4,0,-26],1.05),shL:S.mark([-.52,y+.46,-.06+L],[-4,0,30],1.05),chest:S.mark([0,y+.10,.36+L],[86,0,0])}}}};
// 9. the mire stag: antlers, moss and an empty skull
MON.stag={fam:'moss',view:{yaw:40,pitch:6},build(S,o,M){const L=o.hit?.18:o.ow?-.12:0,b=o.br*.015,y=1.20+b;
  both(s=>{const f=o.hit?.20:0;limb(S,[[s*.17,y+.02,.34+L*.5],[s*.20,.76,.30+L*.4],[s*.18,.40,.42+f+L*.3],[s*.18,.07,.40+f+L*.3]],[.135,.080,.045,.050],M.skin,{bulge:[s*.4,0,-1]});S.cone([s*.18,.09,.42+f+L*.3],[s*.18,.0,.47+f+L*.3],.055,.070,M.dark);limb(S,[[s*.15,y-.04,-.52],[s*.20,.80,-.40],[s*.18,.46,-.68],[s*.18,.07,-.58]],[.165,.090,.045,.050],M.skin,{bulge:[s*.3,0,-1]});S.cone([s*.18,.09,-.56],[s*.18,.0,-.51],.055,.070,M.dark)});
  // an open ribcage with a green light inside
  S.sweep([[0,y+.10,-.62],[0,y+.18,-.20],[0,y+.16,.20+L*.4],[0,y+.24,.42+L*.7]],[.075,.085],M.bone,{k:.03});S.ell([0,y-.02,-.50],[.18,.20,.22],M.skin,{k:.09});S.ell([0,y+.02,.32+L*.5],[.20,.26,.20],M.skin,{k:.09});for(let i=0;i<6;i++)both(s=>S.bow([s*.03,y+.17,-.32+i*.105+L*.1*i*.3],[s*.235,y+.0,-.30+i*.105+L*.1*i*.3],[s*.04,y-.25,-.24+i*.095+L*.1*i*.3],.022,.014,M.bone,{k:.01}));S.ell([0,y-.04,-.08],[.085,.10,.18],M.glow);S.lamp([0,y-.02,-.06],M.gl,2.6,.8);
  S.sweep([[0,y+.08,.36+L*.6],[0,y+.40,.50+L*.8],[0,y+.66,.56+L]],[.17,.085],M.skin,{k:.09});
  // hanging moss
  const R=rng32(4);for(let i=0;i<16;i++){const u=i/15,z=lerp(-.56,.50+L*.7,u),x=(i%2?1:-1)*(.10+R()*.09),yy=y+(u>.8?.30:.10);S.blade([x,yy,z],[x*.9,-1,(R()-.5)*.4],.26+R()*.24,.040,.010,i%3?M.web:M.plate,{face:[Math.sign(x),0,.3],bend:(R()-.5)*1.4})}
  // skull
  const hy=y+.76,hz=.64+L,H=S.egg([0,hy,hz],[.115,.115,.15],M.bone,{k:.04});S.cone([0,hy-.03,hz+.06],[0,hy-.115,hz+.38],.082,.046,M.bone,{k:.04});S.ell([0,hy-.10,hz+.385],[.026,.030,.05],M.pit,{op:1,k:.01});both(s=>{S.ell([s*.085,hy+.02,hz+.055],[.040,.042,.05],M.pit,{op:1,k:.012});S.ell([s*.070,hy+.018,hz+.050],o.shut?.010:.020,o.shut||o.ow?M.dim:M.hot);S.lamp([s*.13,hy+.02,hz+.10],M.gl,1.0,.26)});
  S.in([0,hy-.10,hz+.02],[o.hit?30:o.ow?22:10,0,0],1,()=>{S.cone([0,-.01,.0],[0,-.045,.30],.040,.022,M.bone,{k:.02});for(let i=0;i<5;i++)both(s=>S.cone([s*.020,-.01-i*.007,.12+i*.035],[s*.020,.014-i*.007,.12+i*.035],.009,.005,M.tooth))});
  // antlers: branch on branch
  both(s=>{const A=[[s*.06,hy+.09,hz-.05],[s*.26,hy+.26,hz-.20],[s*.52,hy+.56,hz-.22],[s*.50,hy+.98,hz-.06]];S.sweep(A,[.040,.008],M.bone,{k:.02});for(const[u,d,l]of[[.16,[s*.1,.5,1],.30],[.36,[-s*.25,1,.55],.36],[.54,[s*1,.35,.35],.36],[.72,[s*1,.5,-.2],.34],[.84,[-s*.7,1,.2],.26]]){const p=cat(A,u);S.bow(p,add(p,add(scl(nrm(d),l*.55),[0,-.03,0])),add(p,add(scl(nrm(d),l),[0,l*.30,0])),.026,.004,M.bone,{k:.02})}for(let i=0;i<4;i++){const p=cat(A,.25+i*.18);S.blade(p,[(R()-.5)*.5,-1,0],.16+R()*.18,.020,.006,M.web,{face:[0,0,1],bend:(R()-.5)*2});if(i%2)S.ell(add(p,[0,.03,.03]),.022,M.hot)}});
  // toadstools on its back
  for(const[x,z,r]of[[.05,-.40,.085],[-.08,-.22,.065],[.09,-.10,.05],[-.02,.10,.07]]){S.cone([x,y+.18,z],[x*1.4,y+.28+r,z-.02],.020,.016,M.pale);S.cut([x*1.4,y+.27+r,z-.02],[r*1.1,r*.8,r*1.1],0,M.plate);S.ell([x*1.4,y+.268+r,z-.02],[r*.9,.012,r*.9],M.glow)}
  S.sweep([[0,y+.08,-.70],[0,y+.02,-.86],[.03+o.sw*.05,y-.22,-.94]],[.05,.008],M.skin,{k:.04});
  return{m:{head:S.mark([0,hy+.11,hz-.04],0,.85),back:S.mark([0,y+.18,-.20],[-10,0,0],.95),shR:S.mark([.18,y+.22,.32+L*.5],[14,0,-38],.8),shL:S.mark([-.18,y+.22,.32+L*.5],[14,0,38],.8),chest:S.mark([0,y+.02,.52+L*.5],[96,0,0],.7)}}}};
