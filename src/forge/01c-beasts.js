// Bodies that several monsters share: four legs, jaws, feet. And the list of what grows on other bodies.
const GQ=[],graft=(k,at,g)=>GQ.push([k,at,g]);
const LN=(o,a=.18,b=.12)=>o.hit?a:o.ow?-b:0,off_=o=>o.shut||o.ow;
const hoof=(S,p,s,m,mc)=>{S.ell(add(p,[0,s*.95,-s*.08]),[s*.50,s*.36,s*.52],m,{k:s*.25});S.cone(add(p,[0,s*.72,-s*.06]),add(p,[0,s*.10,s*.14]),s*.44,s*.62,mc,{k:.01});S.box(add(p,[0,s*.35,s*.72]),[s*.05,s*.5,s*.25],0,mc,{op:1})};
const padf=(S,p,s,m,mc)=>{S.cyl(add(p,[0,s*.45,0]),s*.86,s*.46,s*.14,m,{k:s*.2});for(let i=-1;i<=1;i++)S.cut(add(p,[i*s*.46,s*.14,s*.70]),[s*.25,s*.34,s*.24],0,mc)};
function foot(S,kind,p,s,M,m){if(kind==='hoof')hoof(S,p,s,m,M.dark);else if(kind==='pad')padf(S,p,s,m,M.bone);else if(kind==='iron')S.block(add(p,[0,s*.42,s*.16]),[s*.82,s*.42,s*1.15],s*.22,M.plate);else talons(S,p,s,m,M.bone,{fan:26})}
// four legs under a trunk. y height, l half its length, ch chest, ru rump, t thickness of the legs, w how far apart they stand
function beast(S,o,M,q){const L=LN(o),b=o.br*.015,y=q.y+b,l=q.l||.52,m=q.m||M.skin,ch=q.ch||[.30,.34,.36],ru=q.ru||[.24,.26,.30],t=q.t||[.17,.11,.07,.08],w=q.w||.26,ft=q.ft||.14,z1=l*.62+L*.5,z2=-l*.92;
  S.ell([0,y-.02,-l*.86],ru,m,{k:.13});S.ell([0,y-.05,-.06],[(ch[0]+ru[0])*.43,(ch[1]+ru[1])*.42,l*.8],m,{k:.13});const C=S.egg([0,y+(q.hump||0),l*.5+L*.6],ch,m,{k:.14});
  both(s=>{const f=o.hit?.22:0,lx=s*w;limb(S,[[lx*.86,y+.02,z1],[lx*1.10,y*.60,z1-.07],[lx*1.05,y*.28,z1+.07+f],[lx*1.08,.08,z1+.10+f]],t,m,{bulge:[s*.6,0,-1]});foot(S,q.foot,[lx*1.08,0,z1+.13+f],ft,M,m);
    limb(S,[[lx*.76,y-.04,z2+.06],[lx*1.02,y*.64,z2+.22],[lx*.98,y*.34,z2-.14],[lx*1.0,.08,z2-.04]],[t[0]*1.15,t[1]*1.05,t[2],t[3]],m,{bulge:[s*.4,0,-1]});foot(S,q.foot,[lx*1.0,0,z2+.02],ft*.95,M,m)});
  return{L,y,l,C,z1,z2,top:y+ch[1]*.86}}
// a skull with a snapping jaw. p where, w wide, h high, l how far the snout sticks out, open degrees, n teeth a side, big the fang (which one, how long)
function jaws(S,o,M,p,q={}){const w=q.w||.17,h=q.h||.145,l=q.l||.42,m=q.m||M.skin,jm=q.jm||m,tip=q.tip||.46,n=q.n||6,open=q.open??24,ja=o.hit?open+20:o.ow?open+8:open,H=S.egg(p,[w,h,w*1.15],m,{k:q.k??.08}),tl=q.tl||.062,tr=q.tr||.014;
  S.cone(add(p,[0,-h*.05,.06]),add(p,[0,-h*.28,l]),h*.78,h*tip,m,{k:.05,flat:q.flat});if(q.brow!==0)both(s=>S.ell(add(p,[s*w*.50,h*.50,w*.68]),[w*.42,h*.24,w*.70],q.bm||M.bone,{k:.03,rot:[12,0,s*18]}));
  S.in(add(p,[0,-h*.55,.02]),[ja,0,0],1,()=>{S.cone([0,-h*.22,.02],[0,-h*.12,l-.05],h*.58,h*tip*.72,jm,{k:.04,flat:q.flat});for(let i=0;i<n-1;i++)both(s=>{const u=i/(n-1),x=s*lerp(w*.36,h*tip*.62,u),z=.10+u*(l-.18),b=i===n-2?1.7:1;horn(S,[[x,h*.02,z],[x*1.1,h*.02+tl*.6*b,z+.01],[x,h*.02+tl*1.1*b,z+.01]],tr*(b>1?1.35:1),M.tooth,{k:0})})});
  for(let i=0;i<n;i++)both(s=>{const u=i/(n-1),x=s*lerp(w*.48,h*tip*.72,u),yy=-lerp(h*.42,h*.62,u),z=.10+u*(l-.12),b=i===n-1?1.9:1;horn(S,[add(p,[x,yy,z]),add(p,[x*1.06,yy-tl*.7*b,z+.01]),add(p,[x*.98,yy-tl*1.2*b,z+.01])],tr*(b>1?1.4:1),M.tooth,{k:0})});
  if(q.fire!==0){S.ell(add(p,[0,-h*.60,.10]),[w*.34,h*.30,.14],q.fire===2?M.maw:M.hot);if(q.fire!==2)S.lamp(add(p,[0,-h*.9,.24]),M.gl,q.fl||1.9,.65)}
  if(q.eyes!==0){eye(S,H,-(q.ey||32),q.ep??18,q.er||.036,M,o,{tilt:q.et??26});eye(S,H,q.ey||32,q.ep??18,q.er||.036,M,o,{tilt:q.et??26})}
  if(q.nose!==0){both(s=>S.ell(add(p,[s*h*tip*.42,-h*.10,l+h*tip*.70]),[.013,.011,.02],M.pit,{op:1}))}return H}
// drapes: strips of m that hang from a line
const drape=(S,pts,n,l,w,m,m2,sw=0,sd=3)=>{const R=rng32(sd);ride(pts,n,(p,h,u,i)=>S.blade(p,[(R()-.5)*.3+sw,-1,(R()-.5)*.2],l*(.65+.6*R()),w*(.8+.4*R()),.013,i%3===1?m2:m,{face:nrm([p[0]*.6,0,1]),bend:(R()-.5)*1.4}))};
// a feathered or skinned wing out of long blades
const fan=(S,root,s,n,l,w,a0,a1,m,m2,o,e={})=>{for(let i=0;i<n;i++){const u=i/(n-1),a=lerp(a0,a1,u)*D2R,L_=l*(1-.42*u*(e.fall??1)),z=e.z??-.18;S.blade(add(root,[s*u*(e.sp||.05),-u*(e.dn||.06),-.004*i]),[s*Math.sin(a),Math.cos(a)+o.sw*.03+(o.hit?.12:0)-(o.ow?.14:0),z],L_,w*(1-.25*u),e.t||.012,i%2&&m2!=null?m2:m,{face:[0,e.fy||0,1],bend:s*(e.bend??.35)})}};
// a neck and a snapping head that grow out of a shoulder
const headOn=(S,o,M,e={})=>{ // long: length of the snout
  const l=e.l||.46,r=e.r||.12,N=[[0,-.04,0],[0,l*.55,-.05],[0,l*.92,.10],[0,l,.26]];S.sweep(N,[r*1.25,r*.85],M.skin,{k:.06});const y=l+.02,z=.34,q=e.q||1;S.ell([0,y,z],[.125*q,.110*q,.15*q],M.skin,{k:.05});S.cone([0,y-.01,z+.06],[0,y-.03,z+(e.long||.30)],.085*q,.045*q,M.skin,{k:.04});
  S.in([0,y-.05,z+.01],[o.hit?44:o.ow?30:22,0,0],1,()=>{S.cone([0,-.02,.02],[0,-.01,(e.long||.30)-.02],.062*q,.032*q,M.skin,{k:.03});for(let i=0;i<4;i++)both(s=>horn(S,[[s*(.044-.005*i)*q,.0,.09+i*.05],[s*(.048-.005*i)*q,.035,.10+i*.05],[s*(.044-.005*i)*q,.07,.10+i*.05]],.012,M.tooth,{k:0}))});for(let i=0;i<4;i++)both(s=>horn(S,[[s*(.062-.006*i)*q,y-.045,z+.09+i*.05],[s*(.066-.006*i)*q,y-.09,z+.10+i*.05],[s*(.060-.006*i)*q,y-.125,z+.10+i*.05]],.012,M.tooth,{k:0}));
  const dim=o.shut||o.ow;both(s=>{S.ell([s*.085*q,y+.045,z+.075],[.035,.024,.04],M.pit,{op:1,k:.01});S.ell([s*.083*q,y+.043,z+.065],[.024,dim?.004:.012,.025],dim?M.dim:M.hot)});if(!dim)S.lamp([0,y+.04,z+.22],M.gl,1,.35);if(e.more)e.more(y,z,q)};
