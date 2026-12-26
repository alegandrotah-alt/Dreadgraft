// The sculpting kit: turns "a ball here, a horn there" into the numbers the renderer reads.
// Runs in the worker on the phone and in tools/bake.js. No DOM in here.
const D2R=Math.PI/180,I3=[1,0,0,0,1,0,0,0,1];
const mm=(A,B)=>{const o=new Array(9);for(let r=0;r<3;r++)for(let c=0;c<3;c++)o[r*3+c]=A[r*3]*B[c]+A[r*3+1]*B[3+c]+A[r*3+2]*B[6+c];return o};
const mv=(A,v)=>[A[0]*v[0]+A[1]*v[1]+A[2]*v[2],A[3]*v[0]+A[4]*v[1]+A[5]*v[2],A[6]*v[0]+A[7]*v[1]+A[8]*v[2]];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],scl=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.sqrt(dot(a,a)),nrm=a=>{const l=len(a)||1;return scl(a,1/l)};
const crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const lerp=(a,b,t)=>a+(b-a)*t;
// degrees: roll (z) first, then pitch (x), then yaw (y)
function eul(r){if(!r)return I3;const x=(r[0]||0)*D2R,y=(r[1]||0)*D2R,z=(r[2]||0)*D2R,cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z);
  return mm([cy,0,sy,0,1,0,-sy,0,cy],mm([1,0,0,0,cx,-sx,0,sx,cx],[cz,-sz,0,sz,cz,0,0,0,1]))}
const cols=(x,y,z)=>[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]];
function along(d){const y=nrm(d),u=Math.abs(y[2])>.95?[1,0,0]:[0,0,1],x=nrm(crs(y,u)),z=crs(x,y);return cols(x,y,z)} // +y points along d, z stays near the viewer
function facing(n){const z=nrm(n),u=Math.abs(z[1])>.97?[0,0,-Math.sign(z[1])]:[0,1,0],x=nrm(crs(u,z)),y=crs(z,x);return cols(x,y,z)} // +z points along n
const lin=c=>{c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)};
const rgb=h=>{const n=parseInt(h.slice(1),16);return [lin(n>>16&255),lin(n>>8&255),lin(n&255)]};
const hexOf=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mixHex=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return hexOf(A.map((v,i)=>lerp(v,B[i],t)))};
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

class Clay{
  constructor(){this.q=[];this.m=[];this.mk=new Map();this.pr=[];this.T={R:I3,t:[0,0,0],s:1}}
  // a colour of clay. o: g gloss, e glow, mb marble share (0-1) with colour c2, f swirl size, soft, clean (no finger marks)
  mat(c,o={}){const k=c+JSON.stringify(o);if(this.mk.has(k))return this.mk.get(k);const a=rgb(c),b=rgb(o.c2||c),i=this.m.length;
    this.m.push([a[0],a[1],a[2],o.g??.12,o.e||0,o.mb||0,b[0],b[1],b[2],o.seed||0,o.f||1.5,o.soft??.25,o.clean?1:0,0,0,0]);this.mk.set(k,i);return i}
  place(p,R){const T=this.T;return{t:add(T.t,mv(T.R,scl(p,T.s))),R:R?mm(T.R,R):T.R}}
  in(t,r,s,fn){const T=this.T,p=this.place(t,Array.isArray(r)&&r.length===9?r:eul(r));this.T={R:p.R,t:p.t,s:T.s*(s||1)};const v=fn();this.T=T;return v}
  at(F,fn,s=1){const T=this.T;this.T={R:F.R,t:F.t,s:F.s*s};const v=fn();this.T=T;return v} // work inside a remembered frame
  mark(t=[0,0,0],r,s=1){const p=this.place(t,Array.isArray(r)&&r.length===9?r:eul(r));return{R:p.R,t:p.t,s:this.T.s*s}} // remember a frame
  put(ty,p,R,a,b,c,d,br,m,o={}){const w=this.place(p,R),T=w.R,i=[ty,o.op||0,m,(o.k||0)*this.T.s,w.t[0],w.t[1],w.t[2],T[0],T[3],T[6],T[1],T[4],T[7],T[2],T[5],T[8],a,b,c,d,br,(o.lift||0)*this.T.s,(o.edge||0)*this.T.s,o.str||0];
    if(i.some(v=>!Number.isFinite(v))){if(typeof console!=='undefined')console.warn('bad shape',ty,p,a,b,c,d);return i}
    if(this.q.length<318)this.q.push(i);return i}
  r(o){return o&&o.rot?(o.rot.length===9?o.rot:eul(o.rot)):null}
  ell(p,r,m,o){const s=this.T.s;if(typeof r==='number')r=[r,r,r];return this.put(0,p,this.r(o),r[0]*s,r[1]*s,r[2]*s,0,Math.max(...r)*s,m,o)}
  cone(p,q,r1,r2,m,o={}){const s=this.T.s,d=sub(q,p),h=len(d);if(h<=Math.abs(r1-r2)*1.02+1e-4)return this.ell(r1>r2?p:q,Math.max(r1,r2),m,o);
    let R=along(d);if(o.spin)R=mm(R,eul([0,o.spin,0]));return this.put(1,p,R,r1*s,r2*s,h*s,o.flat||1,(h+Math.max(r1,r2))*s,m,o)}
  box(p,h,r,m,o){const s=this.T.s;return this.put(2,p,this.r(o),h[0]*s,h[1]*s,h[2]*s,Math.min(r,...h)*s,len(h)*s,m,o)}
  ring(p,R,r,m,o={}){const s=this.T.s,a=(o.arc??180)*D2R;return this.put(3,p,this.r(o),R*s,r*s,Math.sin(a),Math.cos(a),(R+r)*s,m,o)} // arc = half its opening in degrees
  cyl(p,r,h,e,m,o){const s=this.T.s;return this.put(4,p,this.r(o),r*s,h*s,Math.min(e,r,h)*s,0,len2(r,h)*s,m,o)}
  cut(p,r,y,m,o){const s=this.T.s;return this.put(5,p,this.r(o),r[0]*s,r[1]*s,r[2]*s,y*s,Math.max(...r)*s,m,o)} // the part of an egg above height y
  leaf(p,l,w,t,m,o={}){const s=this.T.s;w=Math.min(w,l*.49);return this.put(6,p,this.r(o),l*s,w*s,t*s,(o.bend||0)/s,l*(1.05+Math.abs(o.bend||0)*l*.3)*s,m,o)}
  star(p,r,t,m,o={}){const s=this.T.s;return this.put(7,p,this.r(o),r*s,(o.in||.5),t*s,0,(r+t)*s,m,o)}
  heart(p,r,t,m,o){const s=this.T.s;return this.put(8,p,this.r(o),r*s,0,t*s,0,r*1.2*s,m,o)}
  bolt(p,h,t,m,o){const s=this.T.s;return this.put(9,p,this.r(o),h*s,0,t*s,0,h*1.25*s,m,o)}
  turn(p,pts,m,o={}){const s=this.T.s;const n=Math.min(15,pts.length),v=[n,0];for(let i=0;i<n;i++)v.push(pts[i][0],pts[i][1]);const i=this.pr.length;this.pr.push(v);return this.put(10,p,this.r(o),i,(o.sc||1)*s,(o.round??.03)*s,0,Math.max(...pts.map(q=>len2(q[0],q[1])))*(o.sc||1)*s+.05*s,m,o)}
  word(p,h,t,m,o={}){const s=this.T.s;return this.put(11,p,this.r(o),h*s,t*s,(o.round??.05)*s,0,h*(o.wide||1)*s,m,o)}
  gem(p,r,b,h,m,o){const s=this.T.s;return this.put(12,p,this.r(o),r*s,b*s,h*s,0,(h+r*.4)*s,m,o)}
  tube(pts,rs,m,o={}){const n=pts.length;for(let i=0;i<n-1;i++){const a=typeof rs==='number'?rs:rs[Math.min(i,rs.length-1)],b=typeof rs==='number'?rs:rs[Math.min(i+1,rs.length-1)];this.cone(pts[i],pts[i+1],a,b,m,{k:o.k??Math.min(a,b)*.8,flat:o.flat,op:o.op,edge:o.edge})}}
  // a smooth curve through points, cut into n pieces with radius going from r0 to r1
  curve(pts,n,r0,r1,m,o={}){const P=[],Rr=[],N=pts.length-1;for(let i=0;i<=n;i++){const u=i/n*N,j=Math.min(N-1,Math.floor(u)),t=u-j,g=k=>pts[Math.max(0,Math.min(N,k))],a=g(j-1),b=g(j),c=g(j+1),d=g(j+2);
      P.push([0,1,2].map(x=>.5*((2*b[x])+(-a[x]+c[x])*t+(2*a[x]-5*b[x]+4*c[x]-d[x])*t*t+(-a[x]+3*b[x]-3*c[x]+d[x])*t*t*t)));Rr.push(typeof r0==='function'?r0(i/n):lerp(r0,r1,i/n))}
    this.tube(P,Rr,m,o);return P[n]}
  // an egg you can stick things on by angle. E = {T, r}
  egg(p,r,m,o={}){if(typeof r==='number')r=[r,r,r];this.ell(p,r,m,o);const w=this.place(p,this.r(o)||undefined);return{T:{R:w.R,t:w.t,s:this.T.s},r}}
  spot(E,y,p){const a=y*D2R,b=p*D2R,d=[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)];return{p:[d[0]*E.r[0],d[1]*E.r[1],d[2]*E.r[2]],n:nrm([d[0]/E.r[0],d[1]/E.r[1],d[2]/E.r[2]])}}
  on(E,y,p,fn,up=0){const s=this.spot(E,y,p);return this.at(E.T,()=>this.in(add(s.p,scl(s.n,up)),facing(s.n),1,fn))} // work on the surface: +z points out of it
  anchor(E,y,p,up=0,s=1){return this.on(E,y,p,()=>this.mark([0,0,0],[90,0,0],s),up)} // +y points out of the surface
  line(E,pts,r,m,o={}){this.at(E.T,()=>{const P=pts.map(a=>{const s=this.spot(E,a[0],a[1]);return add(s.p,scl(s.n,o.up||0))});this.tube(P,typeof r==='number'?P.map((_,i)=>r*(i===0||i===P.length-1?.75:1)):r,m,{k:.01,...o})})}
}
const len2=(a,b)=>Math.sqrt(a*a+b*b);

// what the camera and the lamps do; angles in degrees
const VIEW={yaw:28,pitch:11,dist:9,half:1.5,ty:.98,key:[-.62,.86,.72],keyc:[2.05,1.86,1.62],sky:[.50,.56,.74],gnd:[.42,.30,.30],rim:[.7,.45,-.75],rimc:[1.5,1.35,1.6],exp:.92,lump:.015,print:.34,ring:8.5,shade:12,off:0};
class Studio{ // the renderer
  constructor(ex,maxPx=512*512){this.x=ex;ex._initialize&&ex._initialize();ex.init(maxPx)}
  f32(p,n){return new Float32Array(this.x.memory.buffer,p,n)}
  load(S,v,w,h,boil=0){const x=this.x,n=S.q.length,P=this.f32(x.prims(),n*24),M=this.f32(x.mats(),S.m.length*16),L=this.f32(x.prof(),16*32),C=this.f32(x.cam(),64);
    for(let i=0;i<n;i++)P.set(S.q[i],i*24);S.m.forEach((a,i)=>M.set(a,i*16));S.pr.slice(0,16).forEach((a,i)=>L.set(a,i*32));
    const c={...VIEW,...v},y=c.yaw*D2R,p=c.pitch*D2R,cy=Math.cos(y),sy=Math.sin(y),turn=d=>nrm([d[0]*cy+d[2]*sy,d[1],-d[0]*sy+d[2]*cy]);
    C.fill(0);C[2]=c.dist;C[3]=c.half;C[4]=c.tx||0;C[5]=c.ty;C[6]=c.tz||0;C.set(turn(c.key),7);C.set(c.keyc,10);C.set(c.sky,13);C.set(c.gnd,16);C.set(turn(c.rim),19);C.set(c.rimc,22);
    C[25]=c.exp;C[26]=c.lump;C[27]=boil*5.3;C[28]=c.print;C[29]=c.ring;C[30]=c.half/w*.55;C[31]=c.shade;C[32]=sy;C[33]=cy;C[34]=Math.sin(p);C[35]=Math.cos(p);C[36]=c.off;C[39]=c.floor??-.03;C[37]=c.aa??.10;
    x.prep(n,w,h)}
  // moves and zooms the camera so that all given poses fit; returns the view
  fit(figs,v,o={}){const c={...VIEW,...v},n=60,H=o.wide||2.1;let x0=9,x1=-9,y0=9,y1=-9;
    for(const S of figs){const p=this.shoot(S,{...c,half:H,shade:1,lump:0,print:0,aa:9,ty:.95},n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(p[(y*n+x)*4+3]>60){const X=((x+.5)/n*2-1)*H,Y=(1-(y+.5)/n*2)*H;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}}
    if(x1<x0)return c;const m=H/n*1.6,cx=(x0+x1)/2,cy=(y0+y1)/2,half=Math.max((x1-x0)/2,(y1-y0)/2)+m,Y=c.yaw*D2R,P=c.pitch*D2R,rt=[Math.cos(Y),0,-Math.sin(Y)],up=[-Math.sin(Y)*Math.sin(P),Math.cos(P),-Math.cos(Y)*Math.sin(P)];
    const t=[0,1,2].map(i=>rt[i]*cx+up[i]*cy+[0,.95,0][i]);
    // where the floor point under the figure lands in the picture, and how big one unit is there (both as a share of the picture)
    return{...c,tx:t[0],ty:t[1],tz:t[2],half,gx:.5-cx/(2*half),gy:.5+(.95*Math.cos(P)+cy)/(2*half),u:1/(2*half)}}
  shoot(S,v,w,h,boil=0,all=0){this.load(S,v,w,h,boil);this.x.rows(0,h);const o=this.x.finish(0,h,all);return new Uint8ClampedArray(this.x.memory.buffer.slice(o,o+w*h*4))}
}
