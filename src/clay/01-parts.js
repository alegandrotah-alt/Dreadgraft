// Faces, limbs and small pieces shared by all figures.
// o = pose: f frame 0-3, sw sway -1..1, br breath 0..1, hit (lunging), ow (hurt), shut (blink)
function pose(name){ // the frames every figure has
  const P={i0:{f:0,sw:0,br:0},i1:{f:1,sw:1,br:.6},i2:{f:2,sw:0,br:1},i3:{f:3,sw:-1,br:.4},hit:{f:4,sw:.3,br:1,hit:1},ow:{f:5,sw:-.6,br:0,ow:1},shut:{f:6,sw:0,br:.2,shut:1}};
  return{hit:0,ow:0,shut:0,...P[name]}}
const EYE={ // look of the eyes, chosen by the element
  round:{},big:{s:1.22},bead:{bead:1},sleepy:{lid:.12},angry:{lid:.34,tilt:20},sad:{lid:.42,tilt:-20},glow:{glow:1},one:{one:1},slit:{slit:1},wide:{s:1.12,small:1},button:{button:1}};
function eyes(S,E,e,o,M,style){
  const y=e.y??24,p=e.p??6,st=EYE[style||e.st||'round']||{},one=st.one&&!e.no1,r=(e.r||.16)*(st.s||1),Lk=e.look||[0,0];
  const list=one?[[0,p+2,r*1.45,1]]:[[-y,p,r,-1],[y,p,r,1]];
  for(const[yy,pp,q,s]of list)S.on(E,yy,pp,()=>{
    if(o.ow&&!st.glow){S.tube([[s*q*.8,q*.62,q*.05],[-s*q*.55,0,q*.3],[s*q*.8,-q*.62,q*.05]],q*.17,M.k,{k:.01});return}
    if(o.shut&&!st.bead){S.ring([0,q*.5,q*.12],q*.85,q*.13,M.k,{arc:58,rot:[0,0,180]});return}
    if(st.bead){S.ell([0,0,0],[q*.72,q*.8,q*.55],M.k);S.ell([-q*.2,q*.3,q*.42],q*.2,M.wg);return}
    if(st.glow){S.ell([0,0,-q*.05],[q*1.02,q*.95,q*.5],M.k);S.ell([0,o.ow?-q*.1:0,q*.24],[q*.62,o.ow?q*.16:q*.62,q*.36],M.gl);return}
    if(st.button){S.cyl([0,0,q*.1],q*.92,q*.2,q*.1,M.k,{rot:[90,0,0]});for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])S.ell([a*q*.26,b*q*.26,q*.3],q*.12,M.wg);return}
    S.ell([0,0,0],[q,q*1.08,q*.72],M.w);
    const px=Lk[0]*q*.35-s*q*.08*(one?0:1),py=Lk[1]*q*.35,k=st.small?.36:.56;
    if(st.slit){S.ell([px,py,q*.36],[q*.62,q*.66,q*.42],M.gl);S.ell([px,py,q*.6],[q*.17,q*.52,q*.26],M.k)}
    else S.ell([px,py,q*.46],[q*k,q*k*1.12,q*.34],M.k);
    S.ell([px-q*.2,py+q*.28,q*.76],q*.17,M.wg);
    const lid=o.hit?.36:st.lid,t=o.hit?22:st.tilt||0;if(lid!=null)S.cut([0,0,-q*.04],[q*1.13,q*1.2,q*.9],q*lid,e.lid??M.a,{rot:[0,0,t*(one?0:s)]});
  },(e.up||0)-r*.06)}
// a closed mouth is a pressed line; an open one is scooped out, with tongue and teeth
function mouth(S,E,e,o,M){const p=e.p??-18,w=e.w??22,c=e.c??7,open=o.hit||e.open;
  if(o.ow){S.line(E,[[-w*.7,p-2],[-w*.3,p+3],[0,p-2],[w*.3,p+3],[w*.7,p-2]],e.r||.022,M.k);return}
  if(!open){S.line(E,[-1,-.6,-.2,.2,.6,1].map(t=>[t*w,p+c*(t*t-.35)]),e.r||.022,M.k);if(e.fang)for(const s of[-1,1])S.on(E,s*w*.5,p-1,()=>S.cone([0,.02,.01],[0,-.10*(e.fang),.03],.032*e.fang,.006,M.t));return}
  S.on(E,0,p,()=>{const a=w*D2R*E.r[0]*.95,h=(e.h||.13)*(o.hit?1.15:1);S.ell([0,-h*.1,0],[a,h,.16],M.r,{op:1,k:.03});S.ell([0,-h*.62,-.05],[a*.62,h*.5,.09],M.g);
    const n=e.teeth??2;for(let i=0;i<n;i++){const x=n===1?0:lerp(-a*.62,a*.62,i/(n-1));S.cone([x,h*.8,-.02],[x,h*(e.fang?.05:.35),.0],.035*(e.fang||1),.012,M.t)}})}
function snout(S,p,r,m,o,M,e={}){const E=S.egg(p,r,m,{k:e.k??.08});if(e.nose!==0)S.on(E,0,e.np??32,()=>S.ell([0,0,.0],[r[0]*(e.nw||.42),r[1]*(e.nh||.36),r[2]*.3],e.nm??M.n));return E}
const both=fn=>{fn(-1);fn(1)};
function leg(S,x,y,z,r,m,mf,e={}){S.cone([x,y,z],[x*(e.out||1),r*.95,z+(e.fwd||0)],r*(e.r1||1.1),r,m,{k:e.k??.1});S.ell([x*(e.out||1),r*.72,z+(e.fwd||0)+r*.45],[r*1.12,r*.74,r*1.42],mf??m,{k:.05});
  if(e.toes)for(let i=-1;i<=1;i++)S.ell([x*(e.out||1)+i*r*.62,r*.45,z+(e.fwd||0)+r*1.72],[r*.26,r*.3,r*.26],e.toes)}
function arm(S,p,q,r,m,mh,e={}){S.cone(p,q,r*1.05,r*.85,m,{k:e.k??.08});S.ell(q,r*(e.h||1.35),mh??m,{k:.04})}
function flame(S,p,h,r,M,o={}){S.in(p,o.rot,1,()=>{const b=(o.b||0)+.05*h,t=[[0,0,0],[b,h*.34,0],[-b*.7,h*.68,0],[b*.9,h,0]];S.curve(t,5,r,r*.12,M.f1,{k:r*.4});S.curve(t.map(v=>[v[0]*.7,v[1]*.62,r*.5]),4,r*.62,r*.1,M.f2,{k:r*.3})})}
function sprig(S,p,l,w,m,ms,o={}){S.in(p,o.rot,1,()=>{S.leaf([0,0,0],l,w,l*.09,m,{bend:o.bend??.5});S.cone([0,0,l*.05],[0,l*.72,l*.05-(o.bend??.5)*0],l*.03,l*.008,ms,{k:.01})})}
function curl(S,p,r,t,m,o={}){ // a spiral, flat in the local xy plane, growing from p upwards
  S.in(p,o.rot,1,()=>{const P=[],n=o.n||13,turns=o.turns||1.6,h=o.h||r*1.4;P.push([0,0,0]);P.push([-r*.15,h*.55,0]);for(let i=0;i<=n;i++){const u=i/n,a=Math.PI-u*turns*2*Math.PI,q=r*(1-u*.86);P.push([r+Math.cos(a)*q-r*.9,h+Math.sin(a)*q,(o.z||0)*u])}S.tube(P,P.map((_,i)=>lerp(t,t*.62,i/P.length)),m,{k:t*.35})})}
function scatter(E,n,seed,fn,o={}){ // even spread over the front of an egg
  const R=rng32(seed),g=2.39996;let k=0;for(let i=0;i<n*4&&k<n;i++){const y=1-2*(i+.5)/(n*2.2),p=Math.asin(Math.max(-1,Math.min(1,y)))/D2R+(R()-.5)*10,a=((i*g/D2R)%360+360)%360-180+(R()-.5)*14;
    if(p<(o.p0??-50)||p>(o.p1??75)||Math.abs(a)>(o.a1??150))continue;if((o.no||[]).some(q=>Math.hypot(((a-q[0]+540)%360-180)*Math.cos(p*D2R),p-q[1])<q[2]))continue;fn(a,p,R,k++)}}
const FACE=[[0,-4,46]]; // keep patterns off the face
