// Bones, claws, horns and hides shared by all monsters.
// o = pose: f frame, sw sway -1..1, br breath 0..1, hit (lunging), ow (hurt), shut (eyes dim)
function pose(name){const P={i0:{f:0,sw:0,br:0},i1:{f:1,sw:1,br:.6},i2:{f:2,sw:0,br:1},i3:{f:3,sw:-1,br:.4},hit:{f:4,sw:.3,br:1,hit:1},ow:{f:5,sw:-.6,br:0,ow:1},shut:{f:6,sw:0,br:.2,shut:1}};return{hit:0,ow:0,shut:0,...P[name]}}
const both=fn=>{fn(-1);fn(1)};
// a tongue of fire: red outside, yellow at the heart. It flickers with the frame. n tongues, d where it blows
const flame=(S,p,h,w,M,o,e={})=>{const n=e.n||5,sd=e.sd||0,f=o.f||0,d=e.d||[0,1,0];for(let i=0;i<n;i++){const u=n>1?(i/(n-1)-.5)*2:0,l=h*(1-.42*Math.abs(u))*(1+.10*Math.sin(i*2.3+f*1.9+sd)),q=add(p,[u*w*.8,0,-.01*Math.abs(u)]),dr=[d[0]+u*(e.sp??.34),d[1],d[2]],b=u*1.1/Math.max(.5,h*2)+.3*Math.sin(i*1.7+f+sd);S.blade(q,dr,l,w*.62,.02,M.fl,{face:e.face||[0,0,1],bend:b});S.blade(add(q,scl(e.face||[0,0,1],.022)),dr,l*.60,w*.36,.016,M.fl2,{face:e.face||[0,0,1],bend:b})}if(e.lamp!==0)S.lamp(add(p,[d[0]*h*.45,h*.45*d[1],.1]),M.gl,e.e||2,h*1.6)};
// the seven bloodlines: what they are made of and what burns inside
const FAM={
 moss:{n:'blight',g:'#8dff2a',g2:'#e2ff8a',skin:['#34301f',{r:.78,bump:[1,1.0,4.6],dirt:.5}],dark:['#191a12',{r:.7,bump:[1,.8,6]}],pale:['#a79f7a',{r:.62,bump:[5,.7,6],dirt:.6,coat:.25}],bone:['#c3b78f',{r:.55,bump:[5,.7,7],dirt:.65}],plate:['#4a4a2c',{r:.6,bump:[7,.8,5],worn:.3,dirt:.4}],web:['#5a6a24',{r:.5,back:.9,bump:[5,.5,6]}]},
 ember:{n:'inferno',g:'#ff4d0a',g2:'#ffc04a',skin:['#231a19',{r:.62,bump:[1,1.0,4.4],crack:[.62,3.0]}],dark:['#120d0e',{r:.55,bump:[1,.8,6]}],pale:['#5b2a1c',{r:.6,bump:[1,.7,6],crack:[.4,4.2]}],bone:['#2a2020',{r:.42,bump:[5,.7,7],coat:.4}],plate:['#1c1516',{r:.34,bump:[1,.5,5],worn:.35,coat:.55,film:.22}],web:['#2a0a08',{r:.55,back:.85,bump:[5,.9,5],crack:[.25,3.2]}]},
 tide:{n:'abyss',g:'#18d2ff',g2:'#b6fbff',skin:['#123746',{r:.24,bump:[2,.55,9],soft:.4,dirt:.3,film:.46,coat:.3}],dark:['#071821',{r:.22,bump:[7,.5,6],soft:.3,film:.3,coat:.3}],pale:['#86a9a8',{r:.3,bump:[7,.4,8],soft:.8,film:.34}],bone:['#c9d3c8',{r:.35,bump:[5,.5,7],dirt:.4}],plate:['#1c4a5a',{r:.26,bump:[7,.6,5],worn:.25,dirt:.5,film:.55,coat:.4}],web:['#0a3a4c',{r:.25,back:1.0,bump:[5,.6,6],film:.5}]},
 volt:{n:'storm',g:'#ffd21a',g2:'#fff7c4',skin:['#565d68',{r:.34,m:1,bump:[4,.5,6],worn:.9,dirt:.6}],dark:['#121419',{r:.5,m:.2,bump:[4,.3,9],dirt:.3,film:.34,coat:.3}],pale:['#c98f12',{r:.42,m:.25,bump:[4,.3,7],worn:.8,dirt:.65,coat:.5}],bone:['#aab2bf',{r:.24,m:1,worn:.6,dirt:.3}],plate:['#2a2f38',{r:.36,m:1,bump:[4,.4,6],worn:1,dirt:.5,film:.55}],web:['#3a4454',{r:.2,m:.6,back:.6,film:.4}]},
 gloom:{n:'void',g:'#9a3dff',g2:'#e8c4ff',skin:['#1d1826',{r:.42,bump:[3,1.0,7],soft:.15,crack:[.30,3.4],dirt:.4,film:.34}],dark:['#0d0b12',{r:.5,bump:[3,.8,8],film:.25}],pale:['#3d3150',{r:.5,bump:[3,.7,8]}],bone:['#8d7f68',{r:.5,bump:[5,1.0,8],dirt:.9}],plate:['#241d33',{r:.3,m:.6,bump:[4,.4,6],worn:.7,dirt:.4,film:.7}],web:['#2a1a48',{r:.5,back:.8,bump:[6,.8,6],film:.35}]},
 sugar:{n:'flesh',g:'#ff1f4b',g2:'#ffb0b8',skin:['#5e141a',{r:.30,bump:[3,1.2,5.5],soft:.8,dirt:.6,coat:.6}],dark:['#2c070c',{r:.25,bump:[3,.9,6],soft:.6}],pale:['#b36a5e',{r:.34,bump:[3,.6,6],soft:1,dirt:.3,coat:.45}],bone:['#d8c8a6',{r:.42,bump:[5,.8,7],dirt:.7}],plate:['#6b5a4c',{r:.4,m:.8,bump:[4,.6,6],worn:.7,dirt:.8}],web:['#5a1218',{r:.3,back:.9,bump:[3,.9,6]}]},
 stone:{n:'iron',g:'#cfe6ff',g2:'#ffffff',skin:['#9aa1ad',{r:.30,m:1,bump:[4,.45,5],worn:1,dirt:.75}],dark:['#23262d',{r:.42,m:.8,bump:[4,.4,6],worn:.5,dirt:.4}],pale:['#8c6a34',{r:.32,m:1,bump:[4,.35,6],worn:.8,dirt:.7}],bone:['#c9c2b2',{r:.45,bump:[5,.6,7],dirt:.6}],plate:['#5d636f',{r:.34,m:1,bump:[4,.5,5],worn:1,dirt:.8,film:.20}],web:['#4c1016',{r:.8,bump:[6,1,5]}]}};
// materials of one monster. ov: changes per part {skin:[colour, options]}; graft: a second bloodline growing into it
function hides(S,fam,ov={},graft){const F={...FAM[fam],...ov},gl=ov.g||F.g,g2=ov.g2||F.g2,G=graft?{c:FAM[graft.f].skin[0],n:graft.n,seed:graft.seed,f:1.25}:null,gg=graft?FAM[graft.f].g:gl;
  const mk=(k,gr)=>{const[c,o]=F[k],q={...o};if(q.crack||gr)q.g=gr?gg:gl;if(gr&&G)q.graft=G;return S.mat(c,q)};
  return{fam,gl,gl2:g2,skin:mk('skin',1),dark:mk('dark'),pale:mk('pale',1),bone:mk('bone'),plate:mk('plate'),web:mk('web'),
   glow:S.mat(gl,{r:.4,e:1.5,g:gl}),hot:S.mat(g2,{r:.4,e:2.2,g:g2}),dim:S.mat(gl,{r:.4,e:.55,g:gl}),fl:S.mat(gl,{r:.7,e:.40,g:gl}),fl2:S.mat(g2,{r:.7,e:.60,g:g2}),pit:S.mat('#050406',{r:.6}),maw:S.mat('#2a0709',{r:.2,soft:.6}),tooth:S.mat('#d9ceb2',{r:.32,bump:[5,.4,9],dirt:.35}),
   steel:S.mat('#8f97a5',{r:.24,m:1,worn:.9,bump:[4,.3,7],dirt:.45,brush:.9}),iron:S.mat('#2c3038',{r:.36,m:1,worn:.9,bump:[4,.45,6],dirt:.5}),gold:S.mat('#b0812f',{r:.27,m:1,worn:.7,dirt:.6,brush:.5}),cloth:S.mat('#17121e',{r:.9,bump:[6,1.1,4.2]}),red:S.mat('#4e0d12',{r:.85,bump:[6,1.1,4.2]}),leather:S.mat('#2b1c15',{r:.6,bump:[7,.6,7],dirt:.4,coat:.2})}}
// an eye: a slit or ember sunk in a socket, with its light on the face around it
function eye(S,E,y,p,r,M,o,e={}){S.on(E,y,p,()=>{const sg=Math.sign(y)||1,t=e.tilt??18,dim=o.shut||o.ow;S.ell([0,0,0],[r*1.7,r*1.05,r*1.1],M.pit,{op:1,k:r*.5,rot:[0,0,-t*sg]});
  if(e.round)S.ell([0,0,-r*.35],[r*(dim?.5:.9),r*(dim?.5:.9),r*.6],dim?M.dim:M.hot);else S.ell([0,-r*.05,-r*.25],[r*1.15,r*(dim?.12:.42),r*.55],dim?M.dim:M.hot,{rot:[0,0,-t*sg]});
  if(!dim)S.lamp([0,0,r*1.4],M.gl,e.e??1.6,r*(e.reach||7))},e.up||0)}
// a horn, tusk or spike that bends: points, thickness at the root
function horn(S,pts,r,m,o={}){S.sweep(pts,u=>r*Math.pow(1-u,.8)+.004,m,{k:o.k??r*.5,flat:o.flat})}
const spike=(S,p,d,l,r,m,o={})=>{const n=nrm(d),b=o.bend||[0,0,0];S.bow(p,add(p,add(scl(n,l*.5),scl(b,l*.18))),add(p,add(scl(n,l),scl(b,l*.55))),r,.004,m,{k:o.k??r*.5})};
// a row of spikes along a line; size(u) and dir(u) say how
function spines(S,pts,n,size,m,o={}){ride(pts,n,(p,h,u,i)=>{const up=o.dir?o.dir(u,p,h):[0,1,-.35],l=size(u);if(o.blade)S.blade(sub(p,scl(nrm(up),l*.12)),up,l,l*(o.w||.24),l*.06,m,{face:o.face||crs(h,nrm(up)),bend:0});else spike(S,p,up,l,l*(o.w||.20),m,{bend:o.bend||[0,-.1,-.6],n:o.n||2})},o.u0||0,o.u1??1)}
// fingers with claws, from a wrist along d
function claws(S,p,d,s,m,mc,o={}){const n=o.n||4,D=nrm(d),side=nrm(o.side||crs(D,[0,0,1])),pal=nrm(crs(side,D));S.ell(p,[s*.95,s*.8,s*.95],m,{k:s*.5});
  for(let i=0;i<n;i++){const a=(i-(n-1)/2)/(n-1||1),q=add(p,scl(side,a*s*1.5)),dr=nrm(add(add(D,scl(side,a*(o.spread??.9))),scl(pal,o.curl??.25)));const k=add(q,scl(dr,s*.95)),t=add(k,scl(nrm(add(dr,scl(pal,(o.curl??.25)*1.6))),s*.7));S.cone(q,k,s*.34,s*.27,m,{k:s*.18});S.cone(k,t,s*.27,s*.2,m,{k:s*.1});
    const e=nrm(add(sub(t,k),scl(pal,s*.75*(o.hook??1))));horn(S,[t,add(t,scl(e,s*.7*(o.long||1))),add(t,add(scl(e,s*1.15*(o.long||1)),scl(pal,s*.55*(o.hook??1)*(o.long||1))))],s*.22,mc,{n:3,k:.01})}
  if(o.thumb!==0){const q=add(p,scl(side,-s*(o.thumb||1)*.9)),dr=nrm(add(scl(side,-(o.thumb||1)),scl(D,.7)));const k=add(q,scl(dr,s*.7));S.cone(q,k,s*.36,s*.26,m,{k:s*.2});horn(S,[k,add(k,scl(D,s*.6)),add(k,add(scl(D,s*1.05),scl(side,s*.25)))],s*.2,mc,{n:3,k:.01})}}
// a foot with talons on the floor
function talons(S,p,s,m,mc,o={}){const n=o.n||3,a0=(o.yaw||0)*D2R;S.ell(add(p,[0,s*.42,0]),[s*.62,s*.48,s*.75],m,{k:s*.3});for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*(o.fan||34)*D2R,d=[Math.sin(a),0,Math.cos(a)];const k=add(p,add(scl(d,s*.85),[0,s*.34,0]));S.cone(add(p,add(scl(d,s*.2),[0,s*.42,0])),k,s*.36,s*.26,m,{k:s*.15});horn(S,[k,add(p,add(scl(d,s*1.35),[0,s*.34,0])),add(p,add(scl(d,s*1.75),[0,s*.03,0]))],s*.23,mc,{n:3,k:.015})}
  if(o.back!==0){const d=[Math.sin(a0),0,Math.cos(a0)];horn(S,[add(p,[0,s*.35,-s*.2]),add(p,add(scl(d,-s*.85),[0,s*.4,0])),add(p,add(scl(d,-s*1.15),[0,s*.05,0]))],s*.2,mc,{n:3,k:.02})}}
// a leg: hip, knee, ankle, foot. thick = [hip, knee, ankle]
function limb(S,pts,rs,m,o={}){for(let i=0;i<pts.length-1;i++){S.cone(pts[i],pts[i+1],rs[i],rs[i+1],m,{k:o.k??Math.min(rs[i],rs[i+1])*.7});if(o.bulge&&i<pts.length-2){const a=pts[i],b=pts[i+1],r=(rs[i]+rs[i+1])*.5;S.ell(add(mix3(a,b,.38),scl(o.bulge,r*.35)),[r*1.12,len(sub(b,a))*.36,r*1.12],m,{k:r*.5,rot:along(sub(b,a))})}}}
// a wing. dir = side, bones = tips of the fingers seen from the wrist
function batwing(S,root,sd,o,M,e={}){const s=e.s||1,up=(e.up||0)+o.sw*.05+(o.hit?.12:0)-(o.ow?.18:0),el=add(root,[sd*.34*s,(.42+up)*s,-.22*s]),wr=add(el,[sd*.30*s,(.50+up*.6)*s,.02*s]),mb=e.m||M.skin,web=e.web||M.web;
  S.curve([root,el],3,.075*s,.055*s,mb,{k:.05});S.curve([el,wr],3,.055*s,.04*s,mb,{k:.03});horn(S,[wr,add(wr,[sd*.02*s,.16*s,.05*s]),add(wr,[-sd*.06*s,.27*s,.10*s])],.035*s,M.bone,{n:3});
  const tips=(e.tips||[[.98,.40],[1.10,-.16],[.86,-.70],[.40,-1.00]]).map(([x,y],i)=>add(wr,[sd*x*s,(y+up*.3)*s,(-.06-.16*Math.abs(x))*s]));
  const mids=tips.map((t,i)=>add(mix3(wr,t,.5),[0,(.09-.01*i)*s,(.05-.02*i)*s]));tips.forEach((t,i)=>S.bow(wr,mids[i],t,.033*s,.013*s,mb,{k:.02*s}));
  // the skin between the fingers, one piece for each gap, hollowed out at the edge
  const skin=(c,p,q,mp,mq,deep=.24)=>{const X=nrm(sub(p,c)),Z=nrm(crs(X,sub(q,c))),Y=crs(Z,X),R=cols(X,Y,Z),to=v=>{const d=sub(v,c);return[dot(d,X),dot(d,Y)]},P=to(p),Q=to(q),MP=to(mp),MQ=to(mq),m=[(P[0]+Q[0])/2,(P[1]+Q[1])/2],n=[m[0]*(1-deep),m[1]*(1-deep)],w=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    const N=[m[0]*(1-2*deep),m[1]*(1-2*deep)],q2=t=>[0,1].map(i=>(1-t)*(1-t)*P[i]+2*t*(1-t)*N[i]+t*t*Q[i]);S.sheet(c,[[0,0],P,q2(.18),q2(.36),q2(.5),q2(.64),q2(.82),Q],.007*s,web,{rot:R})};
  for(let i=0;i<tips.length-1;i++)skin(wr,tips[i],tips[i+1],mids[i],mids[i+1],e.deep||.24);const hip=add(root,[sd*.03*s,-.46*s,-.10*s]);skin(wr,tips[tips.length-1],hip,mids[mids.length-1],mix3(wr,hip,.5),.22);skin(el,wr,hip,mix3(el,wr,.5),mix3(el,hip,.5),0.02);skin(root,el,hip,mix3(root,el,.5),mix3(root,hip,.5),.02);
  return{el,wr,tips}}
// plates of armour that overlap down a limb or a back
function plates(S,pts,n,r,m,o={}){ride(pts,n,(p,h,u,i)=>{const R=typeof r==='function'?r(u):r,out=nrm(o.out||[0,0,1]);S.cut(add(p,scl(out,R*(o.up??.12))),[R*1.12,R*1.25,R*1.12],R*.1,m,{rot:along(add(scl(out,1),scl(h,-(o.lean??.55)))),k:0})},o.u0||0,o.u1??1)}
const ribs=(S,p,w,h,n,r,m,o={})=>{for(let i=0;i<n;i++){const u=i/(n-1),y=lerp(h*.5,-h*.5,u),W=w*(1-.55*Math.pow(Math.abs(u-.35)*1.35,2));both(s=>S.curve([add(p,[s*.02,y+.05*h,-(o.d||w)*.9]),add(p,[s*W*1.02,y+.03*h,-(o.d||w)*.25]),add(p,[s*W*.72,y-.09*h,(o.d||w)*.72]),add(p,[s*W*.12,y-.10*h,(o.d||w)*.98])],5,r,r*.6,m,{k:r*.3}))}};
// a pauldron: shell, rim, spikes
function pauldron(S,p,sd,r,m,mt,o={}){S.in(p,[o.pitch||0,0,-sd*(o.tilt??38)],1,()=>{S.cut([0,-r*.2,0],[r*1.08,r*1.0,r*1.12],-r*.05,m);S.ring([0,-r*.24,0],r*1.05,r*.07,mt,{rot:[90,0,0]});if(o.lay)S.cut([0,-r*.5,0],[r*1.18,r*.95,r*1.2],-r*.02,m);(o.sp||[]).forEach(([a,l])=>spike(S,[Math.sin(a*D2R)*r*.62*0+Math.sin(a*D2R)*r*.35,r*.62,Math.cos(a*D2R)*r*.35],[Math.sin(a*D2R)*.55,1,Math.cos(a*D2R)*.55],r*l,r*.17,mt))})}
// rings that lie flat, n of something round a circle, a skull, a chain
const RX90=[90,0,0],ringY=(S,p,R,r,m,o)=>S.ring(p,R,r,m,{rot:RX90,...o}); // a ring lying flat
const round=(n,fn,a0=0)=>{for(let i=0;i<n;i++){const a=(a0+i*360/n)*D2R;fn(Math.sin(a),Math.cos(a),a/D2R,i)}};
const skull_=(S,p,s,M,m,g)=>S.in(p,null,s,()=>{const b=m||M.bone;S.ell([0,.10,0],[.50,.46,.52],b);S.ell([0,-.26,.20],[.33,.26,.30],b,{k:.10});both(q=>{S.ell([q*.20,.01,.42],[.165,.115,.20],M.pit,{op:1,k:.035,rot:[0,0,q*24]});S.ell([q*.21,.17,.40],[.20,.05,.10],b,{k:.04,rot:[0,0,q*20]});if(g)S.ell([q*.19,-.005,.30],[.085,.035,.06],g,{rot:[0,0,q*20]})});S.ell([0,-.17,.50],[.055,.09,.12],M.pit,{op:1,k:.03});for(let i=-2;i<=2;i++)S.box([i*.09,-.42,.40-Math.abs(i)*.03],[.036,.10,.05],.015,M.tooth)});
const chain_=(S,a,b,n,r,m)=>{const d=sub(b,a),h=nrm(d),R=along(h);for(let i=0;i<n;i++){const p=add(a,scl(d,(i+.5)/n));S.ring(p,r,r*.30,m,{rot:mm(R,eul([0,i%2*90,0]))})}};
