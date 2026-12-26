// Claymash's sculptor: draws figures made of soft shapes (signed distance fields) as if they were
// plasticine under a lamp. The same code runs in node (tools/bake.js) and on the phone (a worker),
// so a creature fused in a duel looks exactly like the ones that were made beforehand.
#include <math.h>
#include <stdint.h>
#define EX(n) __attribute__((export_name(#n)))
typedef float F;
#define MAXP 320
#define PS 24
#define MAXM 96
#define MS 16
#define GC 7
#define GF 4
#define G (GC*GF)
#define CL 26
static F P[MAXP*PS], M[MAXM*MS], C[64], PR[16*32];
static int np;
static uint16_t cell[G*G*G][CL], coarse[GC*GC*GC][MAXP+1];
static F cellD[G*G*G];
static F bx0,by0,bz0,bx1,by1,bz1,cs[3],gi[3],cr;
static F NT[32*32*32];
static F *acc; static uint8_t *out; static F *aux; static int cap;
static uint32_t rs=1;
static F *GL; static int glw,glh;          // a 2D distance picture for letters and digits
extern unsigned char __heap_base;
static uint8_t *heap;

static void* grab(uint32_t n){
  n=(n+15)&~15u; if(!heap) heap=&__heap_base;
  heap=(uint8_t*)(((uintptr_t)heap+15)&~(uintptr_t)15);
  uint8_t*r=heap; heap+=n;
  uint32_t need=((uintptr_t)heap+65535)>>16, have=__builtin_wasm_memory_size(0);
  if(need>have) __builtin_wasm_memory_grow(0,need-have);
  return r;
}
static inline F mn(F a,F b){return a<b?a:b;}
static inline F mx(F a,F b){return a>b?a:b;}
static inline F cl(F x,F a,F b){return x<a?a:x>b?b:x;}
static inline F ab(F x){return __builtin_fabsf(x);}
static inline F sq(F x){return __builtin_sqrtf(x);}
static inline F fl(F x){return __builtin_floorf(x);}
static inline F ss(F a,F b,F x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static F rnd(void){rs^=rs<<13;rs^=rs>>17;rs^=rs<<5;return (rs&0xffffff)/16777216.f;}

EX(prims) F* prims(void){return P;}
EX(mats) F* mats(void){return M;}
EX(cam) F* camp(void){return C;}
EX(prof) F* prof(void){return PR;}
EX(init) void init(int maxPixels){
  cap=maxPixels; acc=grab(maxPixels*16); out=grab(maxPixels*4); aux=grab(maxPixels*8);
  rs=77; for(int i=0;i<32*32*32;i++) NT[i]=rnd()*2-1;
}
EX(glyph) F* glyph(int w,int h){glw=w;glh=h;GL=grab(w*h*4);return GL;}

static inline F noise(F x,F y,F z){ // tileable value noise, -1..1
  F fx=fl(x),fy=fl(y),fz=fl(z); int ix=(int)fx,iy=(int)fy,iz=(int)fz;
  x-=fx;y-=fy;z-=fz; x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
  int x0=ix&31,x1=(ix+1)&31,y0=(iy&31)<<5,y1=((iy+1)&31)<<5,z0=(iz&31)<<10,z1=((iz+1)&31)<<10;
  F a=NT[x0|y0|z0]+(NT[x1|y0|z0]-NT[x0|y0|z0])*x, b=NT[x0|y1|z0]+(NT[x1|y1|z0]-NT[x0|y1|z0])*x;
  F c=NT[x0|y0|z1]+(NT[x1|y0|z1]-NT[x0|y0|z1])*x, d=NT[x0|y1|z1]+(NT[x1|y1|z1]-NT[x0|y1|z1])*x;
  a+=(b-a)*y; c+=(d-c)*y; return a+(c-a)*z;
}
static inline F len2(F a,F b){return sq(a*a+b*b);}
static inline F len3(F a,F b,F c){return sq(a*a+b*b+c*c);}
static F poly(const F*v,int n,F x,F y){ // 2D polygon
  F d=1e9; int s=1;
  for(int i=0,j=n-1;i<n;j=i,i++){
    F ex=v[j*2]-v[i*2],ey=v[j*2+1]-v[i*2+1],wx=x-v[i*2],wy=y-v[i*2+1];
    F h=cl((wx*ex+wy*ey)/(ex*ex+ey*ey+1e-9f),0,1),qx=wx-ex*h,qy=wy-ey*h; d=mn(d,qx*qx+qy*qy);
    int c1=y>=v[i*2+1],c2=y<v[j*2+1],c3=ex*wy>ey*wx; if((c1&&c2&&c3)||(!c1&&!c2&&!c3)) s=-s;
  }
  return s*sq(d);
}
static const F BOLT[14]={.10f,1.f, .52f,1.f, .30f,.58f, .58f,.58f, -.02f,0.f, .10f,.42f, -.18f,.42f};
static F ell(F x,F y,F z,F a,F b,F c){
  F ux=x/a,uy=y/b,uz=z/c,k0=len3(ux,uy,uz); ux/=a;uy/=b;uz/=c; F k1=len3(ux,uy,uz);
  return k1>1e-5f? k0*(k0-1)/k1 : -mn(a,mn(b,c));
}
static inline F ext(F d,F z,F h,F r){ // give a flat shape thickness h (half) and round edges r
  F a=d+r,b=ab(z)-h+r; return mn(mx(a,b),0)+len2(mx(a,0),mx(b,0))-r;
}
static F prim(const F*q,F wx,F wy,F wz){
  F px=wx-q[4],py=wy-q[5],pz=wz-q[6];
  F x=q[7]*px+q[8]*py+q[9]*pz,y=q[10]*px+q[11]*py+q[12]*pz,z=q[13]*px+q[14]*py+q[15]*pz;
  F a=q[16],b=q[17],c=q[18],d=q[19];
  switch((int)q[0]){
    case 0: return ell(x,y,z,a,b,c);
    case 1:{ // round cone: radius a at the origin, b at height c, squeezed in z by d
      F f=1; if(d<.999f){z/=d;f=d;} F qx=len2(x,z),h=c,m=(a-b)/h,n=sq(mx(1-m*m,0)),k=-m*qx+n*y,r;
      if(k<0) r=len2(qx,y)-a; else if(k>n*h) r=len2(qx,y-h)-b; else r=qx*n+y*m-a;
      return r*f; }
    case 2:{ F X=ab(x)-a+d,Y=ab(y)-b+d,Z=ab(z)-c+d; return len3(mx(X,0),mx(Y,0),mx(Z,0))+mn(mx(X,mx(Y,Z)),0)-d; }
    case 3:{ // arc of a ring in the xy plane, centred on +y; c,d = sin,cos of half its angle
      F X=ab(x),k=(d*X>c*y)?(X*c+y*d):len2(X,y); return sq(mx(x*x+y*y+z*z+a*a-2*a*k,0))-b; }
    case 4:{ F X=len2(x,z)-a+c,Y=ab(y)-b+c; return mn(mx(X,Y),0)+len2(mx(X,0),mx(Y,0))-c; }
    case 5:{ F e=ell(x,y,z,a,b,c),f=d-y,k=.05f,h=k-ab(e-f); return mx(e,f)+(h>0?h*h/(4*k):0); }
    case 6:{ // leaf: from the origin up, length a, half width b, half thickness c, bent back by d
      F yy=y-a*.5f; z+=d*yy*yy; F h=a*.5f,w=b,D=(h*h-w*w)/(2*w),R=w+D,X=ab(x),Y=ab(yy);
      F e=((Y-h)*D>X*h)?len2(X,Y-h):len2(X+D,Y)-R; F t=c*(1-.45f*cl(X/w,0,1)); return ext(e,z,t,mn(t*.9f,.05f))*.9f; }
    case 7:{ // star with five points: outer radius a, inner share b, half thickness c
      F X=ab(x),Y=y; const F k1x=.809017f,k1y=-.587785f; F t=2*mx(k1x*X+k1y*Y,0);X-=t*k1x;Y-=t*k1y;
      t=2*mx(-k1x*X+k1y*Y,0);X+=t*k1x;Y-=t*k1y; X=ab(X);Y-=a; F bx=b*-k1y,by=b*k1x-1; F h=cl((X*bx+Y*by)/(bx*bx+by*by),0,a);
      F r=len2(X-bx*h,Y-by*h)*((Y*bx-X*by)<0?-1:1); return ext(r-.02f,z,c,mn(c*.8f,.05f)); }
    case 8:{ // heart, height about a
      F X=ab(x)/a,Y=y/a+.45f,r; if(Y+X>1) r=len2(X-.25f,Y-.75f)-.35355f; else { F u=mx(X+Y,0)*.5f; r=sq(mn(X*X+(Y-1)*(Y-1),(X-u)*(X-u)+(Y-u)*(Y-u)))*(X-Y<0?-1:1);} return ext(r*a,z,c,mn(c*.8f,.06f)); }
    case 9:{ F r=poly(BOLT,7,x/a,y/a)*a; return ext(r-.01f,z,c,mn(c*.7f,.04f)); }
    case 10:{ // turned shape (pots, bottles, bulbs): a = profile number, b = scale, c = rounding, d = hollow
      const F*v=PR+(int)a*32; int n=(int)v[0]; F r=poly(v+2,n,len2(x,z)/b,y/b)*b-c; return r; }
    case 11:{ // letters: a = height, b = half thickness, c = rounding; the picture spans glw x glh
      if(!GL) return 1e3f; F s=a/glh,u=x/s+glw*.5f-.5f,v=glh*.5f-y/s-.5f; F U=cl(u,0,glw-1.01f),V=cl(v,0,glh-1.01f); int i=(int)U,j=(int)V; F fu=U-i,fv=V-j;
      const F*t=GL+j*glw+i; F e=(t[0]*(1-fu)+t[1]*fu)*(1-fv)+(t[glw]*(1-fu)+t[glw+1]*fu)*fv; e=e*s+len2(u-U,v-V)*s; return ext(e,z,b,c); }
    case 12:{ // crystal: six-sided, radius a, body up to b, point up to c, squash d
      F X=ab(x),Z=ab(z); F r=mx(X*.866f+Z*.5f,Z); F t=cl((y-b)/(c-b),0,1); F e=mx(r-a*(1-t),mx(y-c,-y)); if(y>b){F sl=a/(c-b);e=mx((r-a+(y-b)*sl)/sq(1+sl*sl),y-c);} return e-.012f; }
  }
  return 1e3f;
}
static inline int NI(F v){return (int)v;}
static inline F lumps(F x,F y,F z){
  F A=C[26]; if(A<=0) return 0; F b=C[27];
  return A*(noise(x*2.7f+3,y*2.7f+7,z*2.7f)+.42f*noise(x*7.3f+b,y*7.3f,z*7.3f+b)+.2f*noise(x*15+b,y*15,z*15));
}
static F mapL(const uint16_t*l,int n,F x,F y,F z){
  F d=1e3f;
  for(int i=0;i<n;i++){
    const F*q=P+l[i]*PS; F e=prim(q,x,y,z); int op=NI(q[1]);
    if(op==0){ F k=q[3]; F h=k-ab(d-e); d=mn(d,e)-(h>0?h*h/(4*k):0); }
    else if(op==1){ e=-e; F k=q[3],h=k-ab(d-e); d=mx(d,e)+(h>0?h*h/(4*k):0); }
    else if(op==2){ if(q[21]>0&&e<.03f&&d<.1f) d-=q[21]*ss(.025f,-.02f,e); }
  }
  return d;
}
static inline int listOf(int ix,int iy,int iz,const uint16_t**l){ // the shapes that matter in a cell
  const uint16_t*c=cell[(iz*G+iy)*G+ix]; if(c[0]!=0xffff){*l=c+1;return c[0];}
  c=coarse[((iz/GF)*GC+iy/GF)*GC+ix/GF]; *l=c+1; return c[0];
}
static F map(F x,F y,F z){
  F ux=(x-bx0)*gi[0],uy=(y-by0)*gi[1],uz=(z-bz0)*gi[2];
  if(ux<0||uy<0||uz<0||ux>=G||uy>=G||uz>=G){
    F X=mx(mx(bx0-x,x-bx1),0),Y=mx(mx(by0-y,y-by1),0),Z=mx(mx(bz0-z,z-bz1),0); return len3(X,Y,Z)+.03f; }
  int ix=(int)ux,iy=(int)uy,iz=(int)uz; const uint16_t*l; int n=listOf(ix,iy,iz,&l);
  if(n==0){ F dx=(ux-ix-.5f)*cs[0],dy=(uy-iy-.5f)*cs[1],dz=(uz-iz-.5f)*cs[2]; F e=cellD[(iz*G+iy)*G+ix]-.03f-len3(dx,dy,dz)*1.05f; return mx(e,.02f); }
  F d=mapL(l,n,x,y,z);
  return d>.05f?d-.03f:d-lumps(x,y,z);
}
static F near(F x,F y,F z,int fine){ // distance for shade and shadow: smooth, taken from the grid unless it must be exact
  F ux=(x-bx0)*gi[0]-.5f,uy=(y-by0)*gi[1]-.5f,uz=(z-bz0)*gi[2]-.5f;
  F out_=0; if(ux<0||uy<0||uz<0||ux>=G-1||uy>=G-1||uz>=G-1){ F ox=mx(mx(-ux,ux-G+1),0)*cs[0],oy=mx(mx(-uy,uy-G+1),0)*cs[1],oz=mx(mx(-uz,uz-G+1),0)*cs[2]; out_=len3(ox,oy,oz);
    ux=cl(ux,0,G-1.01f);uy=cl(uy,0,G-1.01f);uz=cl(uz,0,G-1.01f); }
  int ix=(int)ux,iy=(int)uy,iz=(int)uz; F vx=ux-ix,vy=uy-iy,vz=uz-iz; const F*c=cellD+(iz*G+iy)*G+ix;
  F a=c[0]+(c[1]-c[0])*vx,b=c[G]+(c[G+1]-c[G])*vx; a+=(b-a)*vy; c+=G*G; F e=c[0]+(c[1]-c[0])*vx,f=c[G]+(c[G+1]-c[G])*vx; e+=(f-e)*vy; a+=(e-a)*vz+out_;
  if(!fine||a>.13f) return a;
  const uint16_t*l; int n=listOf((int)(ux+.5f),(int)(uy+.5f),(int)(uz+.5f),&l); if(!n) return a;
  e=mapL(l,n,x,y,z); return a<.06f?e:e+(a-e)*ss(.06f,.13f,a);
}
static int cull(const uint16_t*from,int nf,F x,F y,F z,F r,uint16_t*to,int max,F*D){ // which shapes can touch a ball of radius r here
  static F e[MAXP]; F U=1e3f,d=1e3f; const F S=1.12f;
  for(int i=0;i<nf;i++){ const F*q=P+(from?from[i]:i)*PS; F v=e[i]=prim(q,x,y,z); int op=NI(q[1]);
    if(op==0){ F k=q[3],h=k-ab(U-v); U=mn(U,v)-(h>0?h*h/(4*k):0); h=k-ab(d-v); d=mn(d,v)-(h>0?h*h/(4*k):0); } else if(op==1) d=mx(d,-v); }
  *D=d; int n=0;
  for(int i=0;i<nf;i++){ const F*q=P+(from?from[i]:i)*PS; int op=NI(q[1]),keep;
    if(op==0) keep=e[i]<=U+2*r*S+q[3]; else if(op==1) keep=e[i]<=r*S+q[3]+.02f; else keep=e[i]<=r*S+.04f;
    if(keep){ if(n>=max) return -1; to[n++]=from?from[i]:i; } }
  return n;
}
static void build(void){
  bx0=by0=bz0=1e9f;bx1=by1=bz1=-1e9f;
  for(int i=0;i<np;i++){ const F*q=P+i*PS; if(NI(q[1])!=0) continue; F r=q[20];
    bx0=mn(bx0,q[4]-r);by0=mn(by0,q[5]-r);bz0=mn(bz0,q[6]-r);bx1=mx(bx1,q[4]+r);by1=mx(by1,q[5]+r);bz1=mx(bz1,q[6]+r); }
  F m=.06f; bx0-=m;by0-=m;bz0-=m;bx1+=m;by1+=m;bz1+=m;
  cs[0]=(bx1-bx0)/G;cs[1]=(by1-by0)/G;cs[2]=(bz1-bz0)/G; for(int i=0;i<3;i++)gi[i]=1/cs[i]; cr=.5f*len3(cs[0],cs[1],cs[2]);
  for(int cz=0;cz<GC;cz++)for(int cy=0;cy<GC;cy++)for(int cx=0;cx<GC;cx++){
    uint16_t*o=coarse[(cz*GC+cy)*GC+cx]; F D; int n=cull(0,np,bx0+(cx+.5f)*GF*cs[0],by0+(cy+.5f)*GF*cs[1],bz0+(cz+.5f)*GF*cs[2],cr*GF,o+1,MAXP,&D); o[0]=n;
    for(int iz=cz*GF;iz<cz*GF+GF;iz++)for(int iy=cy*GF;iy<cy*GF+GF;iy++)for(int ix=cx*GF;ix<cx*GF+GF;ix++){
      int c=(iz*G+iy)*G+ix; uint16_t*l=cell[c]; F d; int k=cull(o+1,n,bx0+(ix+.5f)*cs[0],by0+(iy+.5f)*cs[1],bz0+(iz+.5f)*cs[2],cr,l+1,CL-1,&d);
      cellD[c]=d; l[0]=d>cr*1.15f+.09f?0:k<0?0xffff:k; } }
}
static void matcol(int m,F x,F y,F z,F*o){
  const F*q=M+m*MS; F r=q[0],g=q[1],b=q[2];
  if(q[5]>0){ // two clays kneaded together: swirls that follow a bent field
    F s=q[9]; F w=noise(x*1.1f+s,y*1.1f,z*1.1f)*1.9f+noise(x*2.6f,y*2.6f+s,z*2.6f)*.55f; F v=x*.9f+y*1.5f+z*.7f+w*1.15f+s;
    F t=__builtin_fabsf(v*q[10]-2*fl(v*q[10]*.5f)-1); t=ss(1-q[5]-.07f,1-q[5]+.07f,t);
    r+=(q[6]-r)*t; g+=(q[7]-g)*t; b+=(q[8]-b)*t; }
  F n=1+.07f*noise(x*5+9,y*5,z*5)+.035f*noise(x*21,y*21+4,z*21);
  o[0]=r*n;o[1]=g*n;o[2]=b*n;o[3]=q[3];o[4]=q[4];o[5]=q[11];o[6]=q[12];
}
static void mapc(F x,F y,F z,F*o){
  F d=1e3f,t[7]; for(int i=0;i<7;i++)o[i]=0;
  F ux=(x-bx0)*gi[0],uy=(y-by0)*gi[1],uz=(z-bz0)*gi[2]; int ix=(int)cl(ux,0,G-1),iy=(int)cl(uy,0,G-1),iz=(int)cl(uz,0,G-1);
  const uint16_t*li; int n=listOf(ix,iy,iz,&li); if(!n){ const uint16_t*c=coarse[((iz/GF)*GC+iy/GF)*GC+ix/GF]; li=c+1; n=c[0]; }
  for(int i=0;i<n;i++){
    const F*q=P+li[i]*PS; F e=prim(q,x,y,z); int op=NI(q[1]);
    if(op==0){ F kc=cl(q[3]*.35f,.008f,.045f); if(q[22]>0) kc=q[22]; F w=cl(.5f+.5f*(d-e)/kc,0,1); if(w>0){ matcol(NI(q[2]),x,y,z,t); for(int j=0;j<7;j++)o[j]+=(t[j]-o[j])*w; }
      F k=q[3],h=k-ab(d-e); d=mn(d,e)-(h>0?h*h/(4*k):0); }
    else if(op==1){ F v=-e; if(q[2]>=0&&v>d-.012f){ F w=ss(-.012f,.004f,v-d); matcol(NI(q[2]),x,y,z,t); for(int j=0;j<7;j++)o[j]+=(t[j]-o[j])*w; } F k=q[3],h=k-ab(d-v); d=mx(d,v)+(h>0?h*h/(4*k):0); }
    else if(op==2){ F w=ss(.008f,-.008f,e); if(w>0){ matcol(NI(q[2]),x,y,z,t); F s=q[23]>0?q[23]:1; for(int j=0;j<7;j++)o[j]+=(t[j]-o[j])*w*s; } if(q[21]>0&&e<.03f) d-=q[21]*ss(.025f,-.02f,e); }
  }
}
static F prints(F x,F y,F z){ // finger marks: patches of fine rings
  F s=2.1f; F cx=fl(x*s),cy=fl(y*s),cz=fl(z*s); int h=((int)cx*73856093)^((int)cy*19349663)^((int)cz*83492791); h=(h^(h>>13))*1274126177; 
  if((h&7)<3) return 0; F jx=((h>>4)&15)/15.f,jy=((h>>8)&15)/15.f,jz=((h>>12)&15)/15.f;
  F dx=x*s-cx-.3f-.4f*jx,dy=y*s-cy-.3f-.4f*jy,dz=z*s-cz-.3f-.4f*jz; F r=len3(dx,dy*(.7f+.3f*jx),dz); F m=ss(.5f,.2f,r); if(m<=0) return 0;
  r+=.08f*noise(x*7,y*7,z*7); F w=r*C[29]; w-=fl(w); w=w<.5f?4*w-1:3-4*w; w=w*(1.5f-.5f*w*w); return w*m;
}
static void norm(F*v){F l=len3(v[0],v[1],v[2]);l=l>1e-8f?1/l:0;v[0]*=l;v[1]*=l;v[2]*=l;}
static inline F powi(F x,int n){F r=1;while(n){if(n&1)r*=x;x*=x;n>>=1;}return r;}
static F ex(F x){ // e^-x, x>=0
  F r=1/(1+x*(.0625f)+x*x*.001953125f+x*x*x*.0000407f); r*=r;r*=r;r*=r;return r*r; }

static int shade(F rx,F ry,F rz,F ox,F oy,F oz,F*res){
  // enter the box
  F t0=0,t1=1e3f; F o[3]={ox,oy,oz},r[3]={rx,ry,rz},lo[3]={bx0,by0,bz0},hi[3]={bx1,by1,bz1};
  for(int i=0;i<3;i++){ F iv=1/(ab(r[i])<1e-6f?1e-6f:r[i]); F a=(lo[i]-o[i])*iv,b=(hi[i]-o[i])*iv; if(a>b){F s=a;a=b;b=s;} t0=mx(t0,a);t1=mn(t1,b); }
  if(t0>=t1) return 0;
  F t=t0,d=1; int i; F eps=C[30];
  for(i=0;i<96;i++){ d=map(ox+rx*t,oy+ry*t,oz+rz*t); if(d<eps) break; t+=d*.86f; if(t>t1) return 0; }
  if(d>eps*6) return 0;
  F x=ox+rx*t,y=oy+ry*t,z=oz+rz*t,h=.0045f; if(y<C[39]) return 0;
  F a=map(x+h,y-h,z-h),b=map(x-h,y-h,z+h),c=map(x-h,y+h,z-h),e=map(x+h,y+h,z+h);
  F n[3]={a-b-c+e,-a-b+c+e,-a+b-c+e}; norm(n);
  F col[7]; mapc(x,y,z,col); F gloss=col[3],em=col[4],soft=col[5],mark=1-col[6];
  F k=C[28]*mark; if(k>0){ F q=.006f,p0=prints(x,y,z); n[0]-=k*(prints(x+q,y,z)-p0);n[1]-=k*(prints(x,y+q,z)-p0);n[2]-=k*(prints(x,y,z+q)-p0); norm(n); }
  // light
  const F*L=C+7; F nl=n[0]*L[0]+n[1]*L[1]+n[2]*L[2];
  F ao=0,s=1; for(int j=1;j<=4;j++){ F u=.015f+.055f*j*j*.5f; F q=near(x+n[0]*u,y+n[1]*u,z+n[2]*u,u<.1f); ao+=mx(u-q,0)*s; s*=.62f; } ao=1-cl(ao*2.4f,0,1); 
  F sh=1; if(nl>-.25f){ F u=.035f; int steps=NI(C[31]); for(int j=0;j<steps;j++){ F q=near(x+L[0]*u+n[0]*.02f,y+L[1]*u+n[1]*.02f,z+L[2]*u+n[2]*.02f,u<.22f); sh=mn(sh,8*q/u); u+=cl(q,.03f,.22f); if(sh<.01f||u>2.8f) break; } sh=ss(0,1,cl(sh,0,1)); }
  F w=.28f+soft*.4f; F df=cl((nl+w)/(1+w),0,1); df*=.12f+.88f*sh; 
  F hv[3]={L[0]-rx,L[1]-ry,L[2]-rz}; norm(hv); F nh=mx(n[0]*hv[0]+n[1]*hv[1]+n[2]*hv[2],0),nv=mx(-(n[0]*rx+n[1]*ry+n[2]*rz),0);
  F fr=powi(1-nv,4); F sp=gloss<.5f? powi(nh,14)*(.05f+gloss*.5f)+powi(nh,60)*gloss*.35f : powi(nh,40)*.35f*gloss+powi(nh,220)*1.6f*gloss; sp*=sh*mx(nl,0)>0?1:.0f; sp*=sh;
  const F*R=C+19; F rl=mx(n[0]*R[0]+n[1]*R[1]+n[2]*R[2],0); F rim=rl*powi(1-nv,2)*ao;
  F up=n[1]*.5f+.5f; F bou=mx(-n[1]*.6f+.3f,0)*ss(1.2f,0,y);
  for(int j=0;j<3;j++){
    F alb=mx(col[j],0); F lit=C[10+j]*df + (C[16+j]*(1-up)+C[13+j]*up)*ao*(.75f+.25f*ao) + C[16+j]*bou*.6f*ao;
    F v=alb*lit; 
    F edge=ss(.55f,0,ab(nl-.02f))*.16f*(1+soft*2); v+=alb*alb*edge*C[10+j]*(.3f+.7f*sh)*ao; // light that sinks in and comes out warmer
    v+=C[22+j]*rim*(.35f+.65f*alb); v+=(C[10+j]*sp+C[13+j]*fr*(.10f+gloss*.35f)*ao);
    v+=alb*em*2.2f; res[j]=v; }
  res[3]=t; res[4]=n[0]*.5f+n[1]*.9f+n[2]*.2f; return 1;
}
static F tone(F v){ v*=C[25]; v=v*(1+v*.10f)/(1+v*.62f); return cl(v,0,1); }
static F gam(F v){ // linear to sRGB, close enough
  F s1=sq(v),s2=sq(s1),s3=sq(s2); return cl(.585122381f*s1+.783140355f*s2-.368262736f*s3,0,1); }
static F bas[9],eye[3];
static void rays(F u,F v,F*r){ for(int i=0;i<3;i++) r[i]=bas[6+i]+bas[i]*u+bas[3+i]*v; norm(r); }

// draws rows y0..y1 of a w x h picture; call prep first, then rows (in slices if you like), then finish
static int W,H;
EX(prep) void prep(int n,int w,int h){
  np=n; W=w;H=h; build();
  F sy=C[32],cy=C[33],sp=C[34],cp=C[35],D=C[2],hw=C[3];
  F f[3]={-sy*cp,-sp,-cy*cp}; eye[0]=C[4]-f[0]*D;eye[1]=C[5]-f[1]*D;eye[2]=C[6]-f[2]*D;
  F rt[3]={cy,0,-sy},up[3]={-sy*sp,cp,-cy*sp}; F s=hw/D;
  for(int i=0;i<3;i++){bas[i]=rt[i]*s;bas[3+i]=up[i]*s;bas[6+i]=f[i];}
}
EX(rows) void rows(int y0,int y1){
  F asp=(F)H/W; F r[3],c[5];
  for(int y=y0;y<y1&&y<H;y++)for(int x=0;x<W;x++){
    F u=(x+.5f)/W*2-1,v=(1-(y+.5f)/H*2)*asp-C[36]; rays(u,v,r); F*a=acc+(y*W+x)*4,*q=aux+(y*W+x)*2;
    if(shade(r[0],r[1],r[2],eye[0],eye[1],eye[2],c)){ for(int j=0;j<3;j++)a[j]=tone(c[j]); a[3]=1; q[0]=c[3];q[1]=c[4]; }
    else { a[0]=a[1]=a[2]=a[3]=0; q[0]=1e3f;q[1]=0; }
  }
}
static int differ(int p,int q){ F*a=acc+p*4,*b=acc+q*4; if(a[3]!=b[3]) return 1; if(a[3]==0) return 0;
  return ab(aux[p*2]-aux[q*2])>.06f||ab(a[0]-b[0])+ab(a[1]-b[1])+ab(a[2]-b[2])>C[37]; }
EX(finish) uint8_t* finish(int y0,int y1,int all){ // smooth the edges, then write the picture
  static const F O[4][2]={{-.125f,-.375f},{.375f,-.125f},{.125f,.375f},{-.375f,.125f}}; F asp=(F)H/W; F r[3],c[5];
  for(int y=y0;y<y1&&y<H;y++)for(int x=0;x<W;x++){ int p=y*W+x; int e=all;
    if(!e&&x>0) e=differ(p,p-1); if(!e&&x<W-1) e=differ(p,p+1); if(!e&&y>0) e=differ(p,p-W); if(!e&&y<H-1) e=differ(p,p+W);
    F s[4]={0,0,0,0};
    if(e){ for(int k=0;k<4;k++){ F u=(x+.5f+O[k][0])/W*2-1,v=(1-(y+.5f+O[k][1])/H*2)*asp-C[36]; rays(u,v,r); if(shade(r[0],r[1],r[2],eye[0],eye[1],eye[2],c)){ for(int j=0;j<3;j++)s[j]+=tone(c[j]); s[3]+=1; } }
      if(s[3]>0){ for(int j=0;j<3;j++)s[j]/=s[3]; s[3]*=.25f; } }
    else { F*a=acc+p*4; for(int j=0;j<4;j++)s[j]=a[j]; }
    uint8_t*o=out+p*4; for(int j=0;j<3;j++)o[j]=(uint8_t)(gam(s[j])*255+.5f); o[3]=(uint8_t)(s[3]*255+.5f);
  }
  return out;
}
EX(probe) F probe(F x,F y,F z){return map(x,y,z);}
