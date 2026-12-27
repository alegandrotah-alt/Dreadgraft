// The landscapes of the road: one tall picture per region, seen from above at an angle and without perspective,
// so a stop's place in the data is its place in the picture. Lit from behind by the dead sun: real shapes, long shadows.
//   wastes <name> <w> <h> <samples> <layout> <out>  -> h rows of w pixels, 11 floats each: light, glow, colour, height, how wet   (tools/wastes.py does it)
// The regions themselves are in wastes_lands.h.
// layout: lines "N id x v r" (a stop) and "E x v x v ..." (a stretch of road), in widths of the picture, v from the top
#define main arena_main
#include "arena.c"
#undef main
#define SP .7660f
#define CP .6428f
#define HM .46f
static F VH=2,ZH;
// ---- stops and roads
typedef struct{char id[6];F x,z,r;}ST;static ST st_[64];static int nst;static F seg_[6000][5];static int nseg;static F*RD;static int RW,RH;
static const ST*stop(const char*id){for(int i=0;i<nst;i++)if(!strcmp(st_[i].id,id))return st_+i;return 0;}
static F rdraw(F x,F z,F*al){F m=9;for(int i=0;i<nseg;i++){F ax=seg_[i][0],ay=seg_[i][1],dx=seg_[i][2]-ax,dy=seg_[i][3]-ay,l=dx*dx+dy*dy+1e-9f,t=cl(((x-ax)*dx+(z-ay)*dy)/l,0,1),d=hypotf(x-ax-dx*t,z-ay-dy*t);if(d<m){m=d;*al=seg_[i][4]+t*sqrtf(l);}}return m;}
static F sdraw(F x,F z){F m=9;for(int i=0;i<nst;i++)m=mn(m,hypotf(x-st_[i].x,z-st_[i].z)-st_[i].r);return m;}
#define RK 340
static void*mkrd(void*a){for(int j=(int)(intptr_t)a;j<RH;j+=2)for(int i=0;i<RW;i++){F x=(i-20)/(F)RK,z=(j-120)/(F)RK;F al=0;RD[(j*RW+i)*3]=rdraw(x,z,&al);RD[(j*RW+i)*3+1]=sdraw(x,z);RD[(j*RW+i)*3+2]=al;}return 0;}
static F rget(F x,F z,int k){F u=cl(x*RK+20,0,RW-1.01f),v=cl(z*RK+120,0,RH-1.01f);int i=(int)u,j=(int)v;u-=i;v-=j;const F*p=RD+((size_t)j*RW+i)*3+k;return mixf(mixf(p[0],p[3],u),mixf(p[RW*3],p[RW*3+3],u),v);}
#define road(x,z) rget(x,z,0)
#define pad(x,z) rget(x,z,1)
// along the road; near a junction the exact way, because two roads meet there
static F along(F x,F z){F a=0;rdraw(x,z,&a);return a;}
// free ground: how far from anything the player has to see
static F clear_(F x,F z){return mn(road(x,z)-.026f,pad(x,z)-.012f);}
// ---- shapes: everything that stands on the ground
enum{CAP,BOX,ELL,ARCH,CYL,RING,DISC};
typedef struct{uint8_t t,m;V a,b;F r1,r2,cs,sn,ct,st,lo[3],hi[3];}PR;static PR*pr;static int np_,cap_;
typedef struct{V c,c2;F ro,me;V e;F bump,veins;}MT;static MT mt[40];
static void mat(int i,uint32_t c,uint32_t c2,F ro,F me,uint32_t e,F ek,F bump){mt[i]=(MT){hex(c),hex(c2),ro,me,vs(hex(e),ek),bump,0};}
static void put(PR p){if(np_==cap_){cap_=cap_?cap_*2:4096;pr=realloc(pr,cap_*sizeof*pr);}F R=0;V c=p.a;
  if(p.t==CAP){R=mx(p.r1,p.r2);p.lo[0]=mn(p.a.x,p.b.x)-R;p.lo[1]=mn(p.a.y,p.b.y)-R;p.lo[2]=mn(p.a.z,p.b.z)-R;p.hi[0]=mx(p.a.x,p.b.x)+R;p.hi[1]=mx(p.a.y,p.b.y)+R;p.hi[2]=mx(p.a.z,p.b.z)+R;}
  else if(p.t==DISC||(p.t==BOX&&p.st!=0)){F q=p.t==DISC?hypotf(p.b.x*1.12f,p.b.y):sqrtf(p.b.x*p.b.x+p.b.y*p.b.y+p.b.z*p.b.z)+p.r1;for(int i=0;i<3;i++){F o=i==0?c.x:i==1?c.y:c.z;p.lo[i]=o-q;p.hi[i]=o+q;}}
  else{F q=p.t==CYL?mx(p.r1,p.r2):p.t==ARCH?p.b.x+p.r1*1.5f:p.t==RING?p.b.x+p.r1:hypotf(p.b.x,p.b.z)+p.r1,h=p.t==CYL?p.b.y:p.t==ARCH?p.b.y+p.b.x+p.r1*1.5f:p.t==RING?p.r1:p.b.y+p.r1;p.lo[0]=c.x-q;p.hi[0]=c.x+q;p.lo[2]=c.z-q;p.hi[2]=c.z+q;p.lo[1]=p.t==CYL||p.t==ARCH?c.y:c.y-h;p.hi[1]=c.y+h;}
  pr[np_++]=p;}
static void capsule(int m,V a,V b,F r1,F r2){put((PR){CAP,m,a,b,r1,r2,1,0});}
static void box(int m,V c,V half,F yaw,F round,F taper){put((PR){BOX,m,c,half,round,taper,cosf(yaw),sinf(yaw),1,0});}
// leaning over by tilt, in the direction it faces
static void lean(int m,V c,V half,F yaw,F tilt,F round,F taper){put((PR){BOX,m,c,half,round,taper,cosf(yaw),sinf(yaw),cosf(tilt),sinf(tilt)});}
// a wheel standing up: R, half its thickness, teeth
static void disc(int m,V c,F R,F half,int teeth,F yaw){put((PR){DISC,m,c,v3(R,half,teeth),0,0,cosf(yaw),sinf(yaw),1,0});}
static void ell(int m,V c,V r,F yaw){put((PR){ELL,m,c,r,0,0,cosf(yaw),sinf(yaw)});}
static void arch(int m,V foot,F half,F leg,F r,F yaw){put((PR){ARCH,m,foot,v3(half,leg,0),r,0,cosf(yaw),sinf(yaw)});}
static void cyl(int m,V foot,F h,F r1,F r2){put((PR){CYL,m,foot,v3(0,h,0),r1,r2,1,0});}
static void ring(int m,V c,F R,F r){put((PR){RING,m,c,v3(R,0,0),r,0,1,0});}
static inline F dprim(const PR*p,V q){switch(p->t){
  case CAP:{V ab=v3(p->b.x-p->a.x,p->b.y-p->a.y,p->b.z-p->a.z),ap=v3(q.x-p->a.x,q.y-p->a.y,q.z-p->a.z);F t=cl(vd(ap,ab)/(vd(ab,ab)+1e-12f),0,1);F x=ap.x-ab.x*t,y=ap.y-ab.y*t,z=ap.z-ab.z*t;return sqrtf(x*x+y*y+z*z)-(p->r1+(p->r2-p->r1)*t);}
  case BOX:{F x=q.x-p->a.x,z=q.z-p->a.z,y=q.y-p->a.y;F X=x*p->cs+z*p->sn,Z=-x*p->sn+z*p->cs;if(p->st!=0){F q_=X*p->ct-y*p->st;y=X*p->st+y*p->ct;X=q_;}F k=1-p->r2*cl((y+p->b.y)/(2*p->b.y),0,1);F dx=fabsf(X)-p->b.x*k+p->r1,dy=fabsf(y)-p->b.y+p->r1,dz=fabsf(Z)-p->b.z*k+p->r1;F ox=mx(dx,0),oy=mx(dy,0),oz=mx(dz,0);return (sqrtf(ox*ox+oy*oy+oz*oz)+mn(mx(dx,mx(dy,dz)),0)-p->r1)*(p->r2>0?.85f:1);}
  case ELL:{F x=q.x-p->a.x,z=q.z-p->a.z,y=q.y-p->a.y;F X=(x*p->cs+z*p->sn)/p->b.x,Z=(-x*p->sn+z*p->cs)/p->b.z,Y=y/p->b.y;F k0=sqrtf(X*X+Y*Y+Z*Z),k1=sqrtf(X*X/(p->b.x*p->b.x)+Y*Y/(p->b.y*p->b.y)+Z*Z/(p->b.z*p->b.z));return k0<.02f?-mn(p->b.x,p->b.y):k0*(k0-1)/k1;}
  case ARCH:{F x=q.x-p->a.x,z=q.z-p->a.z,y=q.y-p->a.y;F X=x*p->cs+z*p->sn,Z=-x*p->sn+z*p->cs;F u=y>p->b.y?hypotf(X,y-p->b.y)-p->b.x:fabsf(X)-p->b.x;F a=fabsf(u)-p->r1,b=fabsf(Z)-p->r1*1.25f;F ox=mx(a,0),oz=mx(b,0);return sqrtf(ox*ox+oz*oz)+mn(mx(a,b),0);}
  case CYL:{F y=q.y-p->a.y,h=p->b.y;F t=cl(y/h,0,1),r=hypotf(q.x-p->a.x,q.z-p->a.z)-(p->r1+(p->r2-p->r1)*t),d=mx(-y,y-h);F ox=mx(r,0),oy=mx(d,0);return (sqrtf(ox*ox+oy*oy)+mn(mx(r,d),0))*.9f;}
  case DISC:{F x=q.x-p->a.x,z=q.z-p->a.z,y=q.y-p->a.y;F X=x*p->cs+z*p->sn,Z=-x*p->sn+z*p->cs;F r=hypotf(X,y),R=p->b.x;if(p->b.z>0&&r>R*.8f)R*=1+.09f*ss(-.25f,.25f,sinf(atan2f(y,X)*p->b.z));F a=r-R,b=fabsf(Z)-p->b.y;return (hypotf(mx(a,0),mx(b,0))+mn(mx(a,b),0))*.88f;}
  default:{F r=hypotf(q.x-p->a.x,q.z-p->a.z)-p->b.x;return hypotf(r,q.y-p->a.y)-p->r1;}}}
// which shapes are near a place on the ground
#define GC .020f
#define GM .034f
static int GW,GH;static int*gs,*gi;
static void grid(){GW=(int)(1.24f/GC)+1;GH=(int)((ZH+.9f)/GC)+1;gs=calloc((size_t)GW*GH+1,4);for(int pass=0;pass<2;pass++){if(pass){int s=0;for(int i=0;i<=GW*GH;i++){int n=gs[i];gs[i]=s;s+=n;}gi=malloc(4*(size_t)mx(1,s));}
    for(int k=0;k<np_;k++){PR*p=pr+k;int x0=(int)floorf((p->lo[0]-GM+.12f)/GC),x1=(int)floorf((p->hi[0]+GM+.12f)/GC),z0=(int)floorf((p->lo[2]-GM+.45f)/GC),z1=(int)floorf((p->hi[2]+GM+.45f)/GC);x0=x0<0?0:x0;z0=z0<0?0:z0;x1=x1>=GW?GW-1:x1;z1=z1>=GH?GH-1:z1;
      for(int j=z0;j<=z1;j++)for(int i=x0;i<=x1;i++){size_t c=(size_t)j*GW+i;if(!pass)gs[c]++;else gi[gs[c]++]=k;}}
    if(pass){for(int i=GW*GH;i>0;i--)gs[i]=gs[i-1];gs[0]=0;}}}
static inline F props(V q,int*id){int i=(int)floorf((q.x+.12f)/GC),j=(int)floorf((q.z+.45f)/GC);if(i<0||j<0||i>=GW||j>=GH)return GM;size_t c=(size_t)j*GW+i;F m=GM;for(int k=gs[c];k<gs[c+1];k++){const PR*p=pr+gi[k];F by=mx(p->lo[1]-q.y,q.y-p->hi[1]);if(by>m)continue;F bx=mx(p->lo[0]-q.x,q.x-p->hi[0]),bz=mx(p->lo[2]-q.z,q.z-p->hi[2]);if(mx(bx,bz)>m)continue;F d=dprim(p,q);if(d<m){m=d;if(id)*id=gi[k];}}return m;}
// ---- what the regions are made of
static F gh(F x,F z){return hat(x,z);} // height of the ground, once it is baked
static V at(F x,F y,F z){return v3(x,gh(x,z)+y,z);}
static uint32_t rs=1;static F rr(){rs=rs*1664525u+1013904223u;return (rs>>8)/16777216.f;}
static F ru(F a,F b){return a+(b-a)*rr();}
// a dead tree: branches out of branches
static void tree(int m,V p,V d,F len,F r,int n,F wild){V q=vadd(p,vs(d,len));capsule(m,p,q,r,r*.70f);if(n<=0)return;int k=n>2?2+(rr()<.45f):2;for(int i=0;i<k;i++){V e=vn(v3(d.x+ru(-1,1)*wild,d.y+ru(-.35f,.55f)*wild*.7f,d.z+ru(-1,1)*wild));tree(m,q,e,len*ru(.60f,.82f),r*.66f,n-1,wild);}}
// a rib or a root: an arc out of the ground
static void arc(int m,V a,V b,F up,F r1,F r2,int n){V o=a;for(int i=1;i<=n;i++){F t=i/(F)n,y=4*up*t*(1-t);V q=v3(mixf(a.x,b.x,t),mixf(a.y,b.y,t)+y,mixf(a.z,b.z,t));capsule(m,o,q,mixf(r1,r2,(i-1.f)/n),mixf(r1,r2,t));o=q;}}
static void claw(int m,V a,F yaw,F reach,F h,F r,int n){V o=a;for(int i=1;i<=n;i++){F t=i/(F)n,an=t*1.9f;V q=vadd(a,v3(cosf(yaw)*reach*(1-cosf(an))*.75f,h*sinf(mn(an,1.57f))*(t<.8f?1:.97f),sinf(yaw)*reach*(1-cosf(an))*.75f));capsule(m,o,q,r*(1-(i-1.f)/n*.85f),r*(1-t*.85f));o=q;}}
static void ribs(int m,F x,F z,F yaw,F len,F w,F h,F r,int n){F c=cosf(yaw),s=sinf(yaw);V o=at(x-c*len/2,h*.10f,z-s*len/2);for(int i=0;i<n;i++){F u=i/(F)(n-1)-.5f,k=1-u*u*2.1f;F X=x+c*u*len,Z=z+s*u*len;V sp=at(X,h*k*.98f,Z);if(i)capsule(m,o,sp,r*1.35f,r*1.35f);o=sp;for(int q=-1;q<=1;q+=2){V a=at(X-s*q*w*k*.95f,-.01f,Z+c*q*w*k*.95f),mid=v3(X-s*q*w*k*1.12f,a.y+h*k*.62f,Z+c*q*w*k*1.12f);V m2=v3(X-s*q*w*k*.62f,a.y+h*k*.95f,Z+c*q*w*k*.62f);capsule(m,a,mid,r*.55f,r);capsule(m,mid,m2,r,r);capsule(m,m2,sp,r,r*.9f);}}}
// a tower with a pointed roof, slits of light in it
static void gothic(int m,int roof,int lit,F x,F z,F w,F h,F yaw){V b=at(x,0,z);box(m,v3(x,b.y+h*.28f,z),v3(w,h*.34f,w),yaw,.002f,.10f);box(roof,v3(x,b.y+h*.61f,z),v3(w*1.06f,h*.012f,w*1.06f),yaw,.001f,0);capsule(roof,v3(x,b.y+h*.60f,z),v3(x,b.y+h,z),w*1.02f,w*.02f);
  for(int i=0;i<4;i++){F a=yaw+.785f+i*1.571f,X=x+cosf(a)*w*1.32f,Z=z+sinf(a)*w*1.32f;capsule(m,v3(X,b.y-.03f,Z),v3(X,b.y+h*.62f,Z),w*.17f,w*.13f);capsule(roof,v3(X,b.y+h*.62f,Z),v3(X,b.y+h*.80f,Z),w*.14f,.0005f);}
  if(!lit)return;for(int f=0;f<4;f++)for(int j=0;j<3;j++)for(int i=-1;i<=1;i+=2)if(rr()<.62f){F a=yaw+f*1.571f,q=w*(1.0f-.10f*(.2f+.22f*j));V p=v3(x+cosf(a)*q-sinf(a)*i*w*.38f,b.y+h*(.14f+.16f*j),z+sinf(a)*q+cosf(a)*i*w*.38f);box(lit,p,v3(.0012f,h*.042f,w*.12f),a,.0004f,0);}}
static void block(int m,int lit,F x,F z,F w,F d,F h,F yaw,F dens){V b=at(x,0,z);box(m,v3(x,b.y+h*.5f-.02f,z),v3(w,h*.5f+.02f,d),yaw,.0015f,.02f);F c=cosf(yaw),s=sinf(yaw);if(rr()<.6f){F q=ru(.3f,.7f);box(m,v3(x+c*w*ru(-.3f,.3f),b.y+h+.006f,z),v3(w*q,.010f,d*q),yaw,.001f,0);}
  if(lit)
    for(int f=0;f<4;f++){F L=f&1?w:d,q=f&1?d:w,a=yaw+f*1.571f;int n=(int)mx(1,L*2/.013f),k=(int)mx(1,h/.016f);for(int i=0;i<n;i++)for(int j=0;j<k;j++)if(rr()<dens){F o=((i+.5f)/n*2-1)*L*.86f;V p=v3(x+cosf(a)*q-sinf(a)*o,b.y+(j+.55f)/k*h,z+sinf(a)*q+cosf(a)*o);box(lit,p,v3(.0010f,.0032f,.0026f),a,.0003f,0);}}
  (void)s;}
static void rock(int m,F x,F z,F r,F h){V b=at(x,0,z);for(int i=0;i<4;i++)ell(m,v3(x+ru(-.5f,.5f)*r,b.y+h*ru(.0f,.45f),z+ru(-.5f,.5f)*r),v3(r*ru(.5f,.9f),h*ru(.4f,.8f),r*ru(.5f,.9f)),ru(0,3));}
static void lamp(int post,int light,F x,F z,F h){V b=at(x,0,z);capsule(post,v3(x,b.y-.005f,z),v3(x,b.y+h,z),.0020f,.0014f);ell(light,v3(x,b.y+h+.0025f,z),v3(.0034f,.0044f,.0034f),0);}
// is there room: far enough from the road, and not in front of a stop (what stands up covers what lies behind it)
static int room(F x,F z,F w,F h,F gap){if(clear_(x,z)<gap+w)return 0;F up=h*CP/SP;for(int i=0;i<nst;i++){const ST*s=st_+i;if(s->r<.01f)continue;if(fabsf(x-s->x)<s->r+w&&z>s->z-s->r&&z-up<s->z+s->r*.6f)return 0;}
  for(F t=.15f;t<1;t+=.17f){F q=z-up*t;if(rget(x,q,0)<w*.6f+.008f)return 0;}return 1;}
static int sides(F*x){*x=rr()<.5f?ru(-.03f,.20f):ru(.80f,1.03f);return 1;}
// scatters: n tries, keeps what lies far enough from the road
#define SCATTER(n,gap) for(int i_=0;i_<(n);i_++){F x=ru(-.03f,1.03f),z=ru(-.05f,ZH+.04f);if(clear_(x,z)<(gap))continue;
#define END }

// lights that stand about: what they shine on is lit for real (no shadows of their own)
typedef struct{V p,c;F r;}PL;static PL pls[900];static int npl;static int*ls_,*li_;
static void light(V p,uint32_t c,F k,F r){if(npl<900)pls[npl++]=(PL){p,vs(hex(c),k),r};}
static void lgrid(){ls_=calloc((size_t)GW*GH+1,4);for(int pass=0;pass<2;pass++){if(pass){int s=0;for(int i=0;i<=GW*GH;i++){int n=ls_[i];ls_[i]=s;s+=n;}li_=malloc(4*(size_t)mx(1,s));}
    for(int k=0;k<npl;k++){PL*p=pls+k;int x0=(int)floorf((p->p.x-p->r+.12f)/GC),x1=(int)floorf((p->p.x+p->r+.12f)/GC),z0=(int)floorf((p->p.z-p->r+.45f)/GC),z1=(int)floorf((p->p.z+p->r+.45f)/GC);x0=x0<0?0:x0;z0=z0<0?0:z0;x1=x1>=GW?GW-1:x1;z1=z1>=GH?GH-1:z1;
      for(int j=z0;j<=z1;j++)for(int i=x0;i<=x1;i++){size_t c=(size_t)j*GW+i;if(!pass)ls_[c]++;else li_[ls_[c]++]=k;}}
    if(pass){for(int i=GW*GH;i>0;i--)ls_[i]=ls_[i-1];ls_[0]=0;}}}
static V plight(V q,V n,V c){int i=(int)floorf((q.x+.12f)/GC),j=(int)floorf((q.z+.45f)/GC);V o=v3(0,0,0);if(i<0||j<0||i>=GW||j>=GH)return o;size_t g=(size_t)j*GW+i;for(int k=ls_[g];k<ls_[g+1];k++){const PL*p=pls+li_[k];V d=v3(p->p.x-q.x,p->p.y-q.y,p->p.z-q.z);F l=sqrtf(vd(d,d))+1e-5f;if(l>p->r)continue;F a=1-l/p->r,f=a*a/(1+l*l*900);F nl=.25f+.75f*mx(0,vd(n,d)/l);o=vadd(o,vs(vmul(c,p->c),f*nl));}return o;}
// lamps along the road, on alternating sides
static void lamps(int post,int glow,uint32_t c,F every,F h,F k,F r){F run=every*.4f;int side=1;for(int i=0;i<nseg;i++){F dx=seg_[i][2]-seg_[i][0],dz=seg_[i][3]-seg_[i][1],l=hypotf(dx,dz);if(l<1e-5f||l>.2f)continue;run+=l;if(run<every)continue;run=0;side=-side;F x=seg_[i][0]-dz/l*side*.026f,z=seg_[i][1]+dx/l*side*.026f;if(rget(x,z,0)<.018f||rget(x,z,1)<.012f)continue;V b=at(x,0,z);capsule(post,v3(x,b.y-.005f,z),v3(x,b.y+h,z),.0017f,.0012f);V t=v3(x-side*-dz/l*-.007f,b.y+h+.003f,z);(void)t;ell(glow,v3(x,b.y+h+.003f,z),v3(.0032f,.0042f,.0032f),0);light(v3(x,b.y+h*.9f,z),c,k,r);}}

#include "wastes_lands.h"
static const MAP*mp;static int SMP=4;
static void*mkland(void*a){F lo=9,hi=-9;for(int j=(int)(intptr_t)a;j<TT;j+=2)for(int i=0;i<TW;i++){S s;mp->g(TX0+(i+.5f)/TK,TZ0+(j+.5f)/TK,&s);size_t o=(size_t)j*TW+i;TH[o]=s.h;lo=mn(lo,s.h);hi=mx(hi,s.h);F*c=&s.c.x,*e=&s.e.x;for(int k=0;k<3;k++){TC[o*6+k]=(uint8_t)(sqrtf(cl(c[k],0,1))*255+.5f);TE[o*3+k]=(uint16_t)(cl(e[k],0,15.9f)*4096);}TC[o*6+3]=(uint8_t)(cl(s.ro,0,1)*255);TC[o*6+4]=(uint8_t)(cl(s.me,0,1)*255);TC[o*6+5]=(uint8_t)(cl(s.wet,0,1)*255);}
  pthread_mutex_lock(&mu);hlo=mn(hlo,lo);hhi=mx(hhi,hi);pthread_mutex_unlock(&mu);return 0;}
static inline F dist(V q,int*id){int k=-1;F p=props(q,&k),t=(q.y-hat(q.x,q.z))*.62f;if(id)*id=t<p?-1:k;return mn(p,t);}
static V LD;
static int trace(V o,V d,F tmax,F*T,int*id){F t=0;for(int i=0;i<260;i++){V q=vadd(o,vs(d,t));F r=dist(q,id);if(r<.00035f){*T=t;return 1;}t+=mx(r,.0004f);if(t>tmax)break;}*T=t;return 0;}
static F shade(V o){F t=.004f,sh=1;for(int i=0;i<54;i++){V q=vadd(o,vs(LD,t));if(q.y>HM)break;F r=dist(q,0);if(r<.0002f)return 0;sh=mn(sh,r*13/t);t+=cl(r,.0016f,.05f);}return cl(sh,0,1);}
static void sample(F px,F py,F*o){F x=px/W,v=py/W;V D=v3(0,-SP,-CP),O=v3(x,HM,v/SP+HM*CP/SP);F t;int id=-1;trace(O,D,(HM+.12f)/SP,&t,&id);V q=vadd(O,vs(D,t));V n,c,e=v3(0,0,0);F ro,me,wet=0;
  if(id<0){S s;q.y=hat(q.x,q.z);fetch(q.x,q.z,&s);F h=mx(.0011f,1.1f/TK);n=vn(v3(hat(q.x-h,q.z)-hat(q.x+h,q.z),2*h,hat(q.x,q.z-h)-hat(q.x,q.z+h)));c=s.c;ro=mx(s.ro,.12f);me=s.me;e=s.e;wet=s.wet;}
  else{const F h=.0006f;const PR*p=pr+id;F a=props(v3(q.x+h,q.y-h,q.z-h),0),b=props(v3(q.x-h,q.y-h,q.z+h),0),g=props(v3(q.x-h,q.y+h,q.z-h),0),f=props(v3(q.x+h,q.y+h,q.z+h),0);n=vn(v3(a-b-g+f,-a-b+g+f,-a+b-g+f));const MT*m=mt+p->m;F k=.5f+.5f*fbm(q.x*46+q.y*31,q.z*46-q.y*27,3,p->m+3);c=vm(m->c,m->c2,k);ro=m->ro;me=m->me;e=m->e;
    if(m->bump>0){F fq=mixf(170,70,me),bx=noise(q.x*fq+q.y*fq*.4f,q.z*fq,5),by=noise(q.y*fq,q.x*fq*.5f+q.z*fq*.65f,6),bz=noise(q.z*fq+q.y*fq*.4f,q.x*fq,7);n=vn(vadd(n,vs(v3(bx,by,bz),m->bump*mixf(.55f,.16f,me))));}}
  F sh=shade(vadd(q,vs(n,.0012f)));F ao=0;{F k=1;for(int i=1;i<=5;i++){F h=.0045f*i*i*.55f+.002f;ao+=(h-dist(vadd(q,vs(n,h)),0))*k*11;k*=.62f;}ao=cl(1-ao*.62f,0,1);}
  V vv=vs(D,-1);V dirs[3]={LD,vn(v3(-1.f,.42f,-.25f)),vn(v3(1.f,.42f,-.20f))},lights[3]={sun,sl,sr};F ks[3]={mp->sunk,mp->sidek,mp->sidek};V f0=vm(v3(.04f,.04f,.04f),vs(c,1.6f),me),r=v3(0,0,0);
  for(int i=0;i<3;i++){F f,nl=mx(vd(n,dirs[i]),0),g=ggx(n,vv,dirs[i],mx(ro,.22f),1,&f);V h=vn(vadd(dirs[i],vv));F fz=1-mx(vd(h,vv),0);fz=fz*fz*fz*fz*fz;V sp=vadd(f0,vs(v3(1,1,1),fz*(1-ro)*.7f));F w=ks[i]*(i?ao*(.35f+.65f*ao):sh);r=vadd(r,vs(vmul(lights[i],vadd(vs(c,nl*(1-me)),vs(sp,mn(g,6)))),w));}
  // light that finds its way through thin things from behind, and the sky
  F back=mx(0,-vd(n,LD));r=vadd(r,vs(vmul(sun,c),back*.05f*sh));r=vadd(r,vs(vmul(c,sky),mp->skyk*(.35f+.65f*n.y)*ao));r=vadd(r,vs(vmul(f0,vadd(sky,vs(sun,.25f))),(1-ro)*.9f*ao));
  r=vadd(r,plight(q,n,vadd(vs(c,1-me),vs(f0,1.5f))));
  if(wet>0){V nw=vn(v3(noise(q.x*70,q.z*70,5)*.05f,1,noise(q.x*70+7,q.z*70,7)*.05f));F f,g=ggx(nw,vv,LD,.14f,1,&f);F fz=1-nw.y*SP;fz=fz*fz*fz*fz*fz;V rf=v3(0,SP,-CP);(void)rf;r=vadd(vs(r,1-wet*.35f),vs(vadd(vs(sun,mn(g,8)*.05f*sh*mp->sunk),vs(vadd(sky,vs(sun,.35f)),.05f+.9f*fz)),wet));}
  o[0]=r.x;o[1]=r.y;o[2]=r.z;o[3]=e.x;o[4]=e.y;o[5]=e.z;o[6]=c.x;o[7]=c.y;o[8]=c.z;o[9]=q.y;o[10]=wet;}
static void*paint(void*a){static const F O4[4][2]={{-.125f,-.375f},{.375f,-.125f},{.125f,.375f},{-.375f,.125f}};static volatile int line=0;(void)a;for(;;){int y=__sync_fetch_and_add(&line,1);if(y>=H)return 0;for(int x=0;x<W;x++){F s[11]={0},c[11];for(int k=0;k<SMP;k++){F ox=SMP==1?0:O4[k][0],oy=SMP==1?0:O4[k][1];sample(x+.5f+ox,y+.5f+oy,c);for(int j=0;j<11;j++)s[j]+=(j<6?mn(c[j],10):c[j])/SMP;}memcpy(out+((size_t)y*W+x)*11,s,44);}}}
int main(int c,char**v){if(c<7)return 1;for(unsigned i=0;i<sizeof MAPS/sizeof*MAPS;i++)if(!strcmp(MAPS[i].n,v[1]))mp=MAPS+i;if(!mp)return 2;W=atoi(v[2]);H=atoi(v[3]);SMP=atoi(v[4])>1?4:1;VH=(F)H/W;ZH=VH/SP;seed=11;sun=hex(mp->sun);sky=hex(mp->sky);sl=hex(mp->l);sr=hex(mp->r);LD=vn(v3(-.42f,.74f,-1.f));
  FILE*f=fopen(v[5],"r");char buf[8192];while(f&&fgets(buf,sizeof buf,f)){if(buf[0]=='N'){ST*s=st_+nst++;F y;sscanf(buf+1,"%5s %f %f %f",s->id,&s->x,&y,&s->r);s->z=y/SP;}else if(buf[0]=='E'){char*p=buf+1;F q[2],o[2],run=0;int n=0,k=0;while(sscanf(p,"%f%n",q+(k&1),&n)==1){p+=n;if(k&1){q[1]/=SP;if(k>1&&nseg<6000){seg_[nseg][0]=o[0];seg_[nseg][1]=o[1];seg_[nseg][2]=q[0];seg_[nseg][3]=q[1];seg_[nseg][4]=run;run+=hypotf(q[0]-o[0],q[1]-o[1]);nseg++;}o[0]=q[0];o[1]=q[1];}k++;}}}if(f)fclose(f);
  RW=RK+40;RH=(int)(ZH*RK)+300;RD=malloc((size_t)RW*RH*12);both(mkrd);
  TK=W*1.15f;TX0=-.10f;TZ0=-.42f;TW=(int)(1.20f*TK);TT=(int)((ZH+.84f)*TK);TH=malloc((size_t)TW*TT*4);TC=malloc((size_t)TW*TT*6);TE=malloc((size_t)TW*TT*6);both(mkland);rs=77;mp->p();grid();lgrid();
  out=malloc((size_t)W*H*44);both(paint);fprintf(stderr,"%s: %d shapes, ground %.3f..%.3f\n",v[1],np_,hlo,hhi);f=fopen(v[6],"wb");fwrite(out,44,(size_t)W*H,f);fclose(f);return 0;}
