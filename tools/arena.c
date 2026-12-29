// The floors of the arenas, lit from behind by the eclipse. Runs only here, never on the phone.
//   gcc -O3 -march=native -ffast-math -o /tmp/arena tools/arena.c -lm     (tools/arenas.py does it)
//   arena <name> <w> <h> <zoom> <seed> <out> <sky> <sky w> <sky h> <sun x> <stretch> <gaps>   -> h rows of w pixels, 9 floats each: light and glow (linear), then the slope across and towards you, and how well it mirrors
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <pthread.h>
typedef float F;
typedef struct{F x,y,z;}V;
static inline V v3(F x,F y,F z){V r={x,y,z};return r;}
static inline V vadd(V a,V b){return v3(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V vs(V a,F s){return v3(a.x*s,a.y*s,a.z*s);}
static inline V vmul(V a,V b){return v3(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline F vd(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V vn(V a){F l=1/sqrtf(vd(a,a)+1e-20f);return vs(a,l);}
static inline V vm(V a,V b,F t){return v3(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);}
static inline F mn(F a,F b){return a<b?a:b;}
static inline F mx(F a,F b){return a>b?a:b;}
static inline F cl(F x,F a,F b){return x<a?a:x>b?b:x;}
static inline F ss(F a,F b,F x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline F mixf(F a,F b,F t){return a+(b-a)*t;}
static inline uint32_t hs(int a,int b,int c){uint32_t h=(uint32_t)a*374761393u+(uint32_t)b*668265263u+(uint32_t)c*2147483647u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static inline F h1(int a,int b,int c){return (hs(a,b,c)&0xffffff)/16777216.f;}
static F lin(int c){F v=c/255.f;return v<=.04045f?v/12.92f:powf((v+.055f)/1.055f,2.4f);}
static V hex(uint32_t c){return v3(lin(c>>16&255),lin(c>>8&255),lin(c&255));}
static F noise(F x,F y,int s){F fx=floorf(x),fy=floorf(y);int i=(int)fx,j=(int)fy;x-=fx;y-=fy;F u=x*x*x*(x*(x*6-15)+10),v=y*y*y*(y*(y*6-15)+10);
  #define GR(a,b,dx,dy) ({uint32_t q=hs(i+a,j+b,s);F an=(q&1023)*.00613592f;cosf(an)*(dx)+sinf(an)*(dy);})
  F a=GR(0,0,x,y),b=GR(1,0,x-1,y),c=GR(0,1,x,y-1),d=GR(1,1,x-1,y-1);return (a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)*1.5f;}
static F fbm(F x,F y,int o,int s){F a=.5f,r=0;for(int i=0;i<o;i++){r+=a*noise(x,y,s+i);x=x*2.03f+3.1f;y=y*2.03f-1.7f;a*=.5f;}return r;}
static F ridge(F x,F y,int o,int s){F a=.5f,r=0;for(int i=0;i<o;i++){F n=1-fabsf(noise(x,y,s+i))*1.6f;r+=a*n*n;x=x*2.07f+1.3f;y=y*2.07f+4.1f;a*=.5f;}return r;}
// nearest and second nearest point of a scattered grid: *e = distance to the border between them
static F vor(F x,F y,F jit,int s,F*e,uint32_t*id,F*cx,F*cy){int i=(int)floorf(x),j=(int)floorf(y);F d1=9,bx=0,by=0;int bi=0,bj=0;
  for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++){F px=i+a+.5f+(h1(i+a,j+b,s)-.5f)*jit-x,py=j+b+.5f+(h1(i+a,j+b,s+9)-.5f)*jit-y,d=px*px+py*py;if(d<d1){d1=d;bx=px;by=py;bi=i+a;bj=j+b;}}
  F m=9;for(int b=-2;b<=2;b++)for(int a=-2;a<=2;a++){int p=bi+a,q=bj+b;if(!a&&!b)continue;F px=p+.5f+(h1(p,q,s)-.5f)*jit-x,py=q+.5f+(h1(p,q,s+9)-.5f)*jit-y,dx=px-bx,dy=py-by,l=sqrtf(dx*dx+dy*dy);m=mn(m,((px+bx)*dx+(py+by)*dy)*.5f/l);}
  *e=m;*id=hs(bi,bj,s+3);if(cx){*cx=-bx;*cy=-by;}return sqrtf(d1);}
// slabs in rows that don't line up: distance to the joint, and which slab
static F slab(F x,F y,F w,F h,int s,uint32_t*id,F*lx,F*ly){F r=floorf(y/h);F off=h1((int)r,7,s)*w,ww=w*(.8f+.4f*h1((int)r,3,s));F c=floorf((x+off)/ww);F u=(x+off)-c*ww,v=y-r*h;*id=hs((int)c,(int)r,s);if(lx){*lx=u/ww-.5f;*ly=v/h-.5f;}return mn(mn(u,ww-u),mn(v,h-v));}
static F hexd(F x,F y,uint32_t*id,F*cx,F*cy){const F sx=1.7320508f;F ax=x/sx,ay=y/3;F bx=ax-floorf(ax)-.5f,by=ay-floorf(ay)-.5f;F ax2=ax+.5f,ay2=ay+.5f;F b2=ax2-floorf(ax2)-.5f,b3=ay2-floorf(ay2)-.5f;F X1=bx*sx,Y1=by*3,X2=b2*sx,Y2=b3*3;int f=X1*X1+Y1*Y1<X2*X2+Y2*Y2;F X=f?X1:X2,Y=f?Y1:Y2;*id=f?hs((int)floorf(ax),(int)floorf(ay),1):hs((int)floorf(ax2),(int)floorf(ay2),2);if(cx){*cx=X;*cy=Y;}F a=fabsf(X),b=fabsf(Y);return .8660254f-mx(a,a*.5f+b*.8660254f);}
static F seg(F x,F y,F ax,F ay,F bx,F by){F dx=bx-ax,dy=by-ay,t=cl(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy+1e-9f),0,1);x-=ax+dx*t;y-=ay+dy*t;return sqrtf(x*x+y*y);}
// a made-up sign in a unit square, out of strokes on a 3x3 grid
static F glyph(F x,F y,uint32_t id){F d=9;int n=3+(id&1),px=(id>>1)%3,py=(id>>3)%3;for(int i=0;i<n;i++){uint32_t q=hs(id,i,77);int nx=q%3,ny=(q>>4)%3;if(nx==px&&ny==py){nx=(nx+1)%3;}d=mn(d,seg(x,y,(px-1)*.32f,(py-1)*.36f,(nx-1)*.32f,(ny-1)*.36f));px=nx;py=ny;}return d;}

typedef struct{F h;V c;F ro,me;V e;F wet;}S;
typedef void(*Fn)(F x,F z,S*s);
static int seed=1;
static F grime(F x,F z,F k){return .5f+.5f*fbm(x*k,z*k,4,seed+40);}

// 1. the rotwood: soaked earth, roots as thick as arms, a net of glowing threads in the cracks
static F roots(F x,F z,F k,int s,F*w){F wx=x*k+fbm(x*k*.7f,z*k*.7f,3,s)*1.1f,wz=z*k*.62f+fbm(x*k*.7f+9,z*k*.7f,3,s+5)*1.1f;F n=fabsf(noise(wx,wz,s+11));*w=n;return n;}
static void rotwood(F x,F z,S*s){F e;uint32_t id;F w1,w2;F base=fbm(x*3.2f,z*3.2f,4,seed)*.045f+fbm(x*17,z*17,3,seed+2)*.006f;roots(x,z,2.6f,seed+20,&w1);roots(x+4,z,5.2f,seed+30,&w2);
  F r1=sqrtf(mx(0,1-(w1/.085f)*(w1/.085f)))*.075f*ss(-.35f,.15f,noise(x*1.3f,z*1.3f,seed+3)),r2=sqrtf(mx(0,1-(w2/.075f)*(w2/.075f)))*.034f*ss(-.25f,.2f,noise(x*2.1f+5,z*2.1f,seed+4));
  F d=vor(x*6.5f+fbm(x*4,z*4,2,seed+8)*.5f,z*6.5f,.9f,seed+6,&e,&id,0,0);(void)d;F crack=ss(.075f,.0f,e);F rt=mx(r1,r2);F bark=ridge(x*9+w1*9,z*30,2,seed+7);
  s->h=base-crack*.018f*(rt<.004f)+rt+(rt>.004f?bark*.010f:0);F m=ss(.0f,.35f,fbm(x*2.4f+7,z*2.4f,4,seed+12)+.06f);s->c=vm(hex(0x2a2217),hex(0x3b3322),h1(id,1,1));s->c=vm(s->c,hex(0x41330f),rt>.004f?.7f:0);s->c=vm(s->c,hex(0x3e5a12),m*.75f*(rt>.004f?.55f:1));s->ro=mixf(.42f,.95f,m);s->me=0;
  F pulse=ss(-.10f,.35f,noise(x*1.7f+3,z*1.7f,seed+13));s->e=vs(hex(0x7dff1c),crack*pulse*.9f*(rt<.004f));F pit=ss(.30f,.44f,noise(x*2.0f+2,z*2.0f+8,seed+15));s->wet=pit*(rt<.01f);if(s->wet>0){s->h=mixf(s->h,-.03f,s->wet);s->c=vm(s->c,hex(0x0a1405),s->wet);s->e=vs(s->e,1-s->wet);s->e=vadd(s->e,vs(hex(0x62d810),.035f*s->wet));}}
// 2. the drowned nave: a chequered marble floor under a hand of black water
static void nave(F x,F z,S*s){F k=5.2f;F u=(x+z)*.7071f*k,v=(z-x)*.7071f*k;F iu=floorf(u),iv=floorf(v),fu=u-iu,fv=v-iv;int b=((int)iu+(int)iv)&1;F e=mn(mn(fu,1-fu),mn(fv,1-fv));uint32_t id=hs((int)iu,(int)iv,seed);
  F ver=ridge(x*6+fbm(x*5,z*5,3,seed)*1.4f,z*6,3,seed+3);F br=ss(.86f,.93f,h1(id,5,5));F e2;uint32_t i2;vor(x*22,z*22,.9f,seed+9,&e2,&i2,0,0);
  s->h=(h1(id,1,1)-.5f)*.010f-ss(.030f,.0f,e)*.014f-br*(.012f+.012f*h1(i2,1,1)+ss(.12f,0,e2)*.01f);s->c=b?vm(hex(0x9fb2b6),hex(0x60747c),ss(.45f,.8f,ver)):vm(hex(0x0f1a20),hex(0x37505a),ss(.62f,.9f,ver)*.7f);s->c=vs(s->c,.5f+.5f*grime(x,z,3));s->ro=.16f+.2f*grime(x+3,z,7);s->me=0;s->e=v3(0,0,0);
  F lev=.0005f+fbm(x*1.7f,z*1.7f,3,seed+17)*.012f;F dp=lev-s->h;s->wet=ss(-.002f,.006f,dp);if(s->wet>0){F c1=1-fabsf(noise(x*9+fbm(x*7,z*7,2,seed+1),z*9,seed+22)),c2=1-fabsf(noise(x*9-4,z*9+fbm(x*7+3,z*7,2,seed+2),seed+23));F ca=powf(mn(c1,c2),9);s->e=vs(hex(0x18c8ff),ca*.16f*s->wet);s->c=vmul(s->c,vm(v3(1,1,1),v3(.35f,.7f,.8f),s->wet));}}
// 3. the flesh pits: sinew stretched over bone; what runs through it still beats
static void pits(F x,F z,S*s){F w=fbm(x*2.1f,z*2.1f,3,seed)*1.3f,w2=fbm(x*2.1f+7,z*2.1f+3,3,seed+4)*1.3f;F a=1-fabsf(noise(x*7+w*3,z*2.1f+w2,seed+6))*2.0f,b=1-fabsf(noise(x*17+w*5,z*5+w2*2,seed+7))*2;F e;uint32_t id;F cx,cy;F d=vor(x*2.6f+w*.35f,z*2.6f+w2*.35f,.95f,seed+9,&e,&id,&cx,&cy);
  int bone=h1(id,2,2)<.30f;F in=ss(.05f,.13f,e);F hump=.055f*ss(.62f,0,d);s->h=hump*.7f+mx(a,0)*.020f+mx(b,0)*.006f-ss(.10f,0,e)*.03f;s->c=vm(hex(0x3d0a10),hex(0x6b1a1c),mx(a,0));s->ro=.30f;s->me=0;
  if(bone){F rr=ridge(x*13+w,z*13,3,seed+12);s->c=vm(s->c,vm(hex(0xb59c78),hex(0x6d5238),ss(.3f,.75f,rr)),in);s->h=mixf(s->h,.050f+hump*.5f-rr*.010f,in);s->ro=mixf(s->ro,.55f,in);}
  F v=fabsf(noise(x*3.1f+w*.8f,z*3.1f+w2*.8f,seed+15));F vein=ss(.040f,.006f,v)*ss(-.35f,.2f,noise(x*1.4f,z*1.4f,seed+16));s->h+=vein*.014f*(bone?1-in:1);s->e=vs(hex(0xff1d3f),vein*.34f*(bone?1-in:1));s->wet=ss(.12f,.35f,fbm(x*3+4,z*3,3,seed+19))*(1-(bone?in:0))*.6f;}
// 4. the foundry: iron plates over a river of slag
static void foundry(F x,F z,S*s){uint32_t id;F lx,ly;F d=slab(x+.02f*fbm(x*6,z*6,2,seed),z,.46f,.30f,seed,&id,&lx,&ly);int gr=h1(id,1,1)<.38f;F g=grime(x,z,5);F n=fbm(x*26,z*26,3,seed+3);s->me=.85f;s->ro=.38f+.22f*g;s->e=v3(0,0,0);s->wet=0;F jo=ss(.012f,.004f,d);
  if(gr){F p=.042f,ux=fabsf(fmodf(fabsf(lx*.46f+3),p)/p-.5f),fr=ss(.022f,.030f,d);F bar=ss(.20f,.28f,.5f-ux)*fr;F hole=(1-bar)*fr*1.f;hole=ss(.3f,.7f,(1-ss(.26f,.34f,ux))*fr);F lava=fbm(x*5+fbm(x*4,z*4,2,seed+8)*2,z*5,4,seed+5);F hot=ss(-.25f,.45f,lava);s->h=mixf(.0f,-.07f,hole)+(1-hole)*n*.0008f;s->c=vm(hex(0x3a3535),hex(0x1a0d08),hole);s->me*=1-hole;s->ro=mixf(s->ro,.8f,hole);s->e=vs(vm(hex(0xb81c02),hex(0xffb03a),hot*hot),hole*(.20f+2.0f*hot*hot*hot));}
  else{F t=(h1(id,3,3)-.5f);s->h=t*.012f+n*.0010f-jo*.02f;s->c=vs(vm(hex(0x4a4440),hex(0x6b4a34),ss(.45f,.8f,g)),.8f+.3f*h1(id,4,4));for(int i=0;i<4;i++){F rx=(i&1?.5f:-.5f)*.46f*.86f,rz=(i&2?.5f:-.5f)*.30f*.78f,q=hypotf(lx*.46f-rx,ly*.30f-rz);s->h+=sqrtf(mx(0,1-q*q/(.013f*.013f)))*.012f;}
    if(h1(id,6,6)<.35f){F dx=fmodf(fabsf(x*17+z*17),1.f)-.5f,dz=fmodf(fabsf(x*17-z*17)+50,1.f)-.5f;s->h+=ss(.2f,.1f,fabsf(dx)+0*dz)*ss(.03f,.05f,d)*.003f;}}
  F sm=ss(.006f,.0f,d);s->e=vadd(s->e,vs(hex(0xff5a10),sm*.9f*ss(-.2f,.3f,noise(x*3,z*3,seed+21))));}
// 5. the storm array: hexagonal plates, live lines between them
static void array_(F x,F z,S*s){uint32_t id;F cx,cy;F k=7.2f;F d=hexd(x*k,z*k,&id,&cx,&cy);F g=grime(x,z,6);F r=h1(id,1,1);s->h=(r-.5f)*.016f-ss(.09f,.03f,d)*.016f+fbm(x*24,z*24,3,seed)*.0008f;s->me=.8f;s->ro=.30f+.25f*g;s->c=vs(vm(hex(0x39414f),hex(0x565f70),r),.75f+.35f*g);s->e=v3(0,0,0);s->wet=ss(.10f,.32f,fbm(x*2.3f,z*2.3f,3,seed+4));
  F live=ss(.0f,.30f,noise(x*1.6f+3,z*1.6f,seed+6));s->e=vs(hex(0xffc21c),ss(.045f,.012f,d)*live*.75f);int t=(int)(h1(id,2,2)*8);F q=hypotf(cx,cy);
  if(t==0){F a=fabsf(q-.50f);s->h-=ss(.05f,.03f,a)*.006f;s->e=vadd(s->e,vs(hex(0xffc21c),ss(.034f,.012f,a)*.8f));F gl=glyph(cx/.44f,cy/.44f,id);s->e=vadd(s->e,vs(hex(0xffd95a),ss(.10f,.05f,gl)*.7f));}
  else if(t==1){for(int i=-2;i<=2;i++){F a=fabsf(cx-i*.17f);s->h-=ss(.05f,.03f,a)*ss(.56f,.5f,fabsf(cy))*.018f;}}
  else if(t<=4){F a=ss(.10f,.13f,d)*ss(.17f,.14f,d);s->h+=a*.004f;for(int i=0;i<6;i++){F an=i*1.0472f+.5236f;F p=hypotf(cx-cosf(an)*.70f,cy-sinf(an)*.70f);s->h+=sqrtf(mx(0,1-p*p/(.055f*.055f)))*.008f;}}}
// 6. the iron vault: riveted plates and the teeth of a lock as big as a square
static void vault(F x,F z,S*s){uint32_t id;F lx,ly;F d=slab(x,z,.62f,.62f,seed,&id,&lx,&ly);F g=grime(x,z,4),n=fbm(x*30,z*30,3,seed+2),dents=fbm(x*7,z*7,3,seed+5);s->me=.95f;s->ro=.27f+.26f*g;s->c=vs(vm(hex(0x6a7380),hex(0x4a3e36),ss(.55f,.85f,g)),.75f+.4f*h1(id,3,3));s->e=v3(0,0,0);s->wet=0;
  s->h=(h1(id,1,1)-.5f)*.014f+dents*.0045f+n*.0006f-ss(.012f,.003f,d)*.03f;F bev=ss(.05f,.012f,d);s->h-=bev*.008f;for(int i=0;i<8;i++){F a=i<4?(i-1.5f)*.26f:(i&1?.44f:-.44f),b=i<4?(h1(id,7,7)<.5f?.44f:-.44f):((i>>1)&1?.2f:-.2f);F q=hypotf(lx-a,ly-b)*.62f;s->h+=sqrtf(mx(0,1-q*q/(.015f*.015f)))*.013f;}
  if(h1(id,9,9)<.30f){F q=hypotf(lx,ly),a=atan2f(ly,lx);F tooth=.27f+.045f*ss(-.2f,.2f,sinf(a*12));s->h-=ss(tooth+.012f,tooth-.004f,q)*.022f;s->h+=ss(.17f,.155f,q)*.022f-ss(.07f,.055f,q)*.03f;s->e=vs(hex(0xbfe2ff),ss(.055f,.04f,q)*.8f);}}
// 7. the hollow spire: black glass, broken like ice, with stars under it
static void spire(F x,F z,S*s){F e,e2,cx,cy;uint32_t id,i2;F w=fbm(x*3,z*3,2,seed)*.16f;vor(x*2.3f+w,z*2.3f-w,1.0f,seed+2,&e,&id,&cx,&cy);vor(x*8.5f+w*3,z*8.5f,1.0f,seed+5,&e2,&i2,0,0);F br=ss(.05f,.35f,noise(x*1.5f,z*1.5f+4,seed+7));F tiltx=(h1(id,1,1)-.5f),tilty=(h1(id,2,2)-.5f);
  s->h=(h1(id,3,3)-.5f)*.022f+tiltx*.02f*cx+tilty*.02f*cy-ss(.055f,.0f,e)*.03f-br*(ss(.10f,0,e2)*.007f+h1(i2,1,1)*.008f);s->c=vm(hex(0x120e1c),hex(0x241a38),h1(id,4,4));s->ro=.10f+.12f*grime(x,z,6);s->me=.25f;s->wet=.35f;
  F v=ss(-.25f,.25f,noise(x*1.9f+2,z*1.9f,seed+9));s->e=vs(hex(0xa04bff),(ss(.030f,.004f,e)*1.1f+ss(.10f,.0f,e)*.06f)*v);F st=h1((int)floorf(x*60),(int)floorf(z*60),seed);if(st>.985f){F fx=x*60-floorf(x*60)-.5f,fz=z*60-floorf(z*60)-.5f;s->e=vadd(s->e,vs(hex(0xd9c2ff),ss(.30f,.0f,hypotf(fx,fz))*(st-.985f)*45*(1-ss(.0f,.05f,-e+.05f))));}}
// 8. the black throne: polished stone with rings of gold laid into it
static void throne(F x,F z,S*s){F r=hypotf(x,z-.02f),a=atan2f(z-.02f,x);uint32_t id;F lx,ly;F d;int ring=(int)floorf(r/.21f);F fr=r-ring*.21f;F cells=ring<1?1:floorf(ring*5.5f+3);F an=(a+3.14159f+h1(ring,1,seed)*6)/(6.28318f)*cells;F ia=floorf(an),fa=an-ia;F arc=mn(fa,1-fa)*6.28318f/cells*r;d=ring<1?.21f-r:mn(arc,mn(fr,.21f-fr));id=hs((int)ia,ring,seed);(void)lx;(void)ly;
  F ver=ridge(x*4+fbm(x*4,z*4,3,seed+1)*1.5f,z*4,4,seed+3);s->c=vm(hex(0x0e0c12),hex(0x5a4b56),ss(.70f,.98f,ver)*.55f);s->c=vs(s->c,.8f+.5f*h1(id,1,1));s->ro=.09f+.13f*grime(x,z,5);s->me=0;s->e=v3(0,0,0);s->wet=.25f;s->h=(h1(id,2,2)-.5f)*.005f-ss(.010f,.002f,d)*.010f;
  F gi=ss(.013f,.008f,fabsf(fr-.012f))*(ring>0);if(ring%2==1&&ring>0){F seglen=6.28318f*r;F n=floorf(seglen/.115f),t=(a+3.14159f)/6.28318f*n,it=floorf(t);F gx=(t-it-.5f)*seglen/n/.10f,gy=(fr-.115f)/.10f;F g=glyph(gx,gy,hs((int)it,ring,seed+5));if(fabsf(gx)<.55f&&fabsf(gy)<.6f)gi=mx(gi,ss(.085f,.05f,g));}
  // in the middle a crown of thorns of no even count or length, seen from above: stars with five to nine points all belong to somebody
  if(ring==0){F t=(a+3.14159f)*13/6.28318f,i=floorf(t),q=fabsf(t-i-.5f),ln=.022f+.046f*h1((int)i,3,seed+4),up=mx(0,1-q/.34f),R=.104f+ln*up,sl=up>0?ln/.34f*13/6.28318f/mx(r,.05f):0;gi=mx(gi,ss(.010f,.005f,fabsf(r-R)/sqrtf(1+sl*sl)));gi=mx(gi,ss(.007f,.003f,fabsf(r-.074f)));}
  F wear=ss(-.35f,.0f,fbm(x*5,z*5,3,seed+8));gi*=ring<1?mx(wear,.75f):wear;s->c=vm(s->c,hex(0xc8902f),gi);s->me=gi;s->ro=mixf(s->ro,.24f,gi);s->h-=gi*.0025f;F bl=ss(.02f,.0f,d)*ss(.1f,.45f,noise(x*2,z*2,seed+11));s->e=vs(hex(0xff2a18),bl*.35f);}
// 9. the ash wastes: dunes, and what sticks out of them
static void wastes(F x,F z,S*s){F dn=fbm(x*1.7f,z*1.7f,3,seed)*.13f;F ri=sinf((x*8+z*46)+fbm(x*4,z*4,3,seed+2)*9)*.5f+.5f;s->h=dn+ri*.007f*ss(-.05f,.05f,dn+.03f)+fbm(x*40,z*40,2,seed+4)*.004f;s->c=vm(hex(0x55483f),hex(0x8a7461),ri*.4f+.3f+fbm(x*3,z*3,3,seed+1));s->ro=.92f;s->me=0;s->e=v3(0,0,0);s->wet=0;
  F e;uint32_t id;F cx,cy;vor(x*2.2f,z*2.2f,.9f,seed+6,&e,&id,&cx,&cy);F t=h1(id,1,1);if(t<.42f){F an=h1(id,2,2)*3.14f,u=cx*cosf(an)+cy*sinf(an),v=-cx*sinf(an)+cy*cosf(an);F lift=.05f+.10f*h1(id,3,3)-fabsf(u)*.10f;
    if(t<.20f){F sx=.30f+.10f*h1(id,4,4),sy=.17f+.1f*h1(id,5,5);F q=mn(sx-fabsf(u),sy-fabsf(v));F jag=noise(u*9,v*9,id&255)*.05f;if(q+jag>0){F hh=lift*.55f+u*.10f;if(hh>s->h){F ed=ss(.0f,.02f,q+jag);s->h=hh*ed+s->h*(1-ed);F g=grime(x*2,z*2,7);s->c=vm(hex(0x3a3638),hex(0x7a4326),ss(.35f,.75f,g));s->me=.8f;s->ro=.45f+.2f*g;F rv=hypotf(fmodf(fabsf(u)+.02f,.12f)-.06f,sy-.035f-fabsf(v));s->h+=ss(.012f,.004f,rv)*.006f;}}}
    else{for(int i=-3;i<=3;i++){F uu=u-i*.085f+v*v*.25f;F rad=.017f*(1-fabsf(v)*1.6f);if(rad<=0)continue;F y=.055f+.05f*cosf(v*5)-.02f*abs(i);F c=sqrtf(mx(0,rad*rad-uu*uu));if(c>0&&y+c>s->h+.004f){s->h=y*.6f+c;s->c=vm(hex(0xcdbb98),hex(0x7d6a4c),grime(x*3,z*3,8));s->ro=.55f;}}}}
  F em=h1((int)floorf(x*34),(int)floorf(z*34),seed+8);if(em>.988f){F fx=x*34-floorf(x*34)-.5f,fz=z*34-floorf(z*34)-.5f;s->e=vs(hex(0xff7a2a),ss(.22f,0,hypotf(fx,fz))*1.3f);}}
// 10. the dead line: concrete, cable ducts and the last of the yellow paint
static void deadline(F x,F z,S*s){uint32_t id;F lx,ly;F d=slab(x,z,.74f,.40f,seed,&id,&lx,&ly);F g=grime(x,z,3.4f),n=fbm(x*34,z*34,3,seed+2);F e;uint32_t i2;F wx=fbm(x*3.3f,z*3.3f,3,seed+7)*.5f;vor(x*3.1f+wx,z*3.1f-wx,1,seed+8,&e,&i2,0,0);F cr=ss(.022f,.004f,e)*ss(.0f,.3f,noise(x*1.8f,z*1.8f,seed+9));s->h=(h1(id,1,1)-.5f)*.016f+n*.004f-ss(.012f,.003f,d)*.022f-cr*.018f;s->c=vs(vm(hex(0x57605f),hex(0x2f3a3b),g),.75f+.4f*h1(id,2,2));s->ro=.72f;s->me=0;s->e=v3(0,0,0);s->wet=ss(.02f,.20f,fbm(x*2.1f+3,z*2.1f,3,seed+12));
  F st=fmodf(fabsf(x*5.2f+z*5.2f)+.2f,1.f);if(h1(id,5,5)<.26f&&fabsf(ly)<.34f&&fabsf(lx)<.42f){F p=ss(.48f,.5f,st)*ss(1.f,.98f,st)*ss(-.30f,.12f,fbm(x*9,z*9,4,seed+13)+.10f);s->c=vm(s->c,hex(0xc99a16),p*.85f);}
  if(h1(id,6,6)>.84f&&fabsf(ly)<.38f&&fabsf(lx)<.36f){F u=fmodf(fabsf(lx*.74f)+1,.036f)/.036f;F b=ss(.32f,.40f,fabsf(u-.5f));s->h=mixf(-.05f,s->h,b);s->me=.8f*b;s->ro=.4f;s->c=vm(hex(0x050606),hex(0x5a6164),b);s->e=vs(hex(0x24e6b8),(1-b)*.16f);}}
// 11. the bone market: cobbles worn round, some of them were heads
static void market(F x,F z,S*s){F e;uint32_t id;F cx,cy;F d=vor(x*8.4f+fbm(x*4,z*4,2,seed)*.25f,z*8.4f,.62f,seed+1,&e,&id,&cx,&cy);F r=h1(id,1,1);F dome=sqrtf(mx(0,1-d*d*1.9f));s->h=dome*.034f+(r-.5f)*.012f-ss(.09f,.0f,e)*.03f+fbm(x*30,z*30,3,seed+3)*.004f;s->c=vs(vm(hex(0x4b3f4d),hex(0x7d5f58),h1(id,2,2)),.6f+.6f*grime(x,z,5));s->ro=.44f;s->me=0;s->e=v3(0,0,0);s->wet=ss(.05f,.3f,fbm(x*2,z*2,3,seed+5))*.8f*ss(.14f,.02f,e);
  if(r<.17f){s->c=vm(hex(0xcbb68e),hex(0x7d6844),grime(x*3,z*3,9));F a=h1(id,3,3)*6.28f,u=(cx*cosf(a)+cy*sinf(a)),v=(-cx*sinf(a)+cy*cosf(a));F ey=mn(hypotf(fabsf(u)-.16f,v+.02f)-.10f,hypotf(u*1.4f,v-.17f)-.055f);F k=ss(.02f,-.03f,ey);s->h-=k*.026f;s->c=vm(s->c,hex(0x0a0606),k);s->ro=.5f;}
  F st=h1((int)floorf(x*3.1f),(int)floorf(z*3.1f),seed+7);if(st>.80f){F fx=(x*3.1f-floorf(x*3.1f)-.5f)/3.1f,fz=(z*3.1f-floorf(z*3.1f)-.5f)/3.1f;F q=hypotf(fx,fz);s->e=vs(st>.9f?hex(0xff8a2a):hex(0xff3d8a),ss(.13f,.0f,q)*.075f);}}
// 12. the white works: tiles without a speck, and thin blue light
static void works(F x,F z,S*s){F k=4.4f;F u=x*k,v=z*k;F iu=floorf(u),iv=floorf(v),fu=u-iu-.5f,fv=v-iv-.5f;uint32_t id=hs((int)iu,(int)iv,seed);F d=.5f-mx(fabsf(fu),fabsf(fv));F cc=.5f-mx(mx(fabsf(fu),fabsf(fv)),(fabsf(fu)+fabsf(fv))*.72f);d=cc;s->c=vs(hex(0xdfe6ee),.86f+.14f*h1(id,1,1));s->c=vs(s->c,.80f+.20f*grime(x,z,2));s->ro=.13f+.05f*grime(x,z,7);s->me=0;s->wet=.0f;s->h=(h1(id,2,2)-.5f)*.002f-ss(.035f,.008f,d)*.012f;F jl=ss(.022f,.008f,fabsf(d-.0f)+0);int t=(int)(h1(id,3,3)*9);s->e=vs(hex(0x2f86ff),jl*.55f*ss(-.2f,.25f,noise(x*1.5f,z*1.5f,seed+3)));F q=hypotf(fu,fv);
  if(t==0){F a=fabsf(q-.29f);s->h-=ss(.030f,.018f,a)*.006f;s->e=vadd(s->e,vs(hex(0x3f95ff),ss(.020f,.008f,a)*1.0f));F g=glyph(fu/.30f,fv/.30f,id);s->c=vm(s->c,hex(0x26334a),ss(.10f,.06f,g));}
  else if(t==1){for(int i=-3;i<=3;i++){F a=fabsf(fu-i*.095f);F h=ss(.026f,.016f,a)*ss(.36f,.33f,fabsf(fv));s->h-=h*.02f;s->c=vm(s->c,hex(0x1a2230),h*.9f);}}}

// rain: how much water stands about. damp: how much darker and smoother everything is
typedef struct{const char*n;Fn f;uint32_t sun,sky,l,r,fog;F sunk,skyk,sidek,fogk,relief,floorh;F rain,damp,refl;}A;
static const A L_[]={
 {"sill",rotwood,0xe6ff9a,0x31553a,0x2fd0a0,0xc8d43a,0x4f7a24,3.0f,.50f,.95f,.55f,1.f,0, .42f,.50f,1.1f},
 {"sink",nave,0xbdf4ff,0x1c4d66,0x2fb8ff,0x6fe8d0,0x1b7190,2.9f,.50f,.85f,.55f,1.f,0, .92f,.60f,1.15f},
 {"pantry",pits,0xffb09a,0x4a1622,0xff2f5a,0xb03cff,0x7a1626,2.8f,.50f,1.0f,.55f,1.f,0, .36f,.60f,.95f},
 {"kiln",foundry,0xffc27a,0x3a1a16,0xff6a22,0x5a78ff,0x8a3010,2.8f,.45f,1.1f,.52f,1.f,0, .40f,.50f,1.0f},
 {"fuse",array_,0xfff0b0,0x2a3a5c,0x4aa2ff,0xffc62a,0x6a6a44,3.0f,.55f,1.0f,.46f,1.f,0, .62f,.60f,1.05f},
 {"cellar",vault,0xe2f0ff,0x33404f,0x7fb8ff,0xffb070,0x5a6c80,2.6f,.50f,1.1f,.46f,1.f,0, .46f,.50f,1.05f},
 {"attic",spire,0xe0c2ff,0x2c1c58,0xb04cff,0x3f7dff,0x4a2a90,3.0f,.60f,1.0f,.52f,1.f,0, .34f,.40f,1.1f},
 {"wheel",throne,0xffc08a,0x35161c,0xff3a22,0xffb23a,0x7a1c14,3.2f,.50f,.95f,.52f,1.f,0, .38f,.45f,1.0f},
 {"yard",wastes,0xffd9a0,0x4a4450,0xff9a4a,0x5f8fd0,0x9a7350,3.4f,.62f,.95f,.66f,1.f,0, .0f,.0f,.8f},
 {"tram",deadline,0xd8fff0,0x1c4048,0x18e0b0,0xff4a6a,0x2f7a74,2.9f,.58f,1.0f,.50f,1.f,0, .70f,.65f,1.15f},
 {"market",market,0xffd0b0,0x3a1f4c,0xff8a2a,0xd03cff,0x7a3560,2.9f,.55f,1.15f,.50f,1.f,0, .48f,.65f,1.15f},
 {"works",works,0xffffff,0xaec6e8,0xcfe4ff,0x9fc4ff,0xc4d8f0,1.7f,1.0f,.45f,.62f,1.f,0, .40f,.25f,1.0f}};
static const A*ar;static int W,H;static F zoom;static F*out;static V sun,sky,sl,sr,fog;
static F*TH;static uint8_t*TC;static uint16_t*TE;static int TW,TT;static F TX0,TZ0,TK;static F hlo=9,hhi=-9;
// the sky as it is painted (linear, far brighter than white where the sun is), for everything that mirrors it, and how much light comes past the towers in each direction
static F*SK;static int SW,SH;static F SVX,SVY,SST;static F*GAP;
static F hat(F x,F z){F u=cl((x-TX0)*TK,0,TW-1.01f),v=cl((z-TZ0)*TK,0,TT-1.01f);int i=(int)u,j=(int)v;u-=i;v-=j;const F*p=TH+(size_t)j*TW+i;F a=p[0]+(p[1]-p[0])*u,b=p[TW]+(p[TW+1]-p[TW])*u;return a+(b-a)*v;}
static void fetch(F x,F z,S*s){F u=cl((x-TX0)*TK,0,TW-1.01f),v=cl((z-TZ0)*TK,0,TT-1.01f);int i=(int)u,j=(int)v;u-=i;v-=j;F w[4]={(1-u)*(1-v),u*(1-v),(1-u)*v,u*v};F q[9]={0};s->h=0;for(int k=0;k<4;k++){size_t o=(size_t)(j+(k>>1))*TW+i+(k&1);s->h+=TH[o]*w[k];for(int c=0;c<6;c++)q[c]+=TC[o*6+c]*w[k];for(int c=0;c<3;c++)q[6+c]+=TE[o*3+c]*w[k];}
  s->c=v3(q[0]*q[0],q[1]*q[1],q[2]*q[2]);s->c=vs(s->c,1/65025.f);s->ro=q[3]/255;s->me=q[4]/255;s->wet=q[5]/255;s->e=vs(v3(q[6],q[7],q[8]),1/4096.f);}
static pthread_mutex_t mu=PTHREAD_MUTEX_INITIALIZER;
// water runs to where the floor is low; what isn't under water is damp round it
static void drench(F x,F z,S*s){if(ar->rain<=0&&ar->damp<=0)return;F n=fbm(x*1.35f+20,z*1.35f+4,4,seed+60),m=fbm(x*5.5f,z*5.5f,3,seed+61);F lev=(ar->rain-.5f)*.75f+n*1.15f+m*.16f-s->h*5.5f;F pool=ss(.02f,.16f,lev),near_=ss(-.42f,.10f,lev);
  F d=ar->damp*(.35f+.65f*near_);s->c=vs(s->c,1-.42f*d);s->ro=mixf(s->ro,s->ro*.40f+.05f,d);if(pool>s->wet)s->wet=pool;}
static void*bake(void*a){F lo=9,hi=-9;for(int j=(int)(intptr_t)a;j<TT;j+=2)for(int i=0;i<TW;i++){S s;F X=TX0+(i+.5f)/TK,Z=TZ0+(j+.5f)/TK;ar->f(X,Z,&s);drench(X,Z,&s);size_t o=(size_t)j*TW+i;TH[o]=s.h;lo=mn(lo,s.h);hi=mx(hi,s.h);F*c=&s.c.x,*e=&s.e.x;for(int k=0;k<3;k++){TC[o*6+k]=(uint8_t)(sqrtf(cl(c[k],0,1))*255+.5f);TE[o*3+k]=(uint16_t)(cl(e[k],0,15.9f)*4096);}TC[o*6+3]=(uint8_t)(cl(s.ro,0,1)*255);TC[o*6+4]=(uint8_t)(cl(s.me,0,1)*255);TC[o*6+5]=(uint8_t)(cl(s.wet,0,1)*255);}pthread_mutex_lock(&mu);hlo=mn(hlo,lo);hhi=mx(hhi,hi);pthread_mutex_unlock(&mu);return 0;}
static F ggx(V n,V v,V l,F ro,F f0,F*fr){V h=vn(vadd(l,v));F nl=mx(vd(n,l),0),nv=mx(vd(n,v),.04f),nh=mx(vd(n,h),0),vh=mx(vd(v,h),0),a=ro*ro,a2=a*a+1e-4f,D=nh*nh*(a2-1)+1;D=a2/(3.14159f*D*D);F k=(ro+1)*(ro+1)*.125f,g=1/((nl*(1-k)+k)*(nv*(1-k)+k)*4),q=1-vh;*fr=f0+(1-f0)*q*q*q*q*q;return mn(D*g*nl,14);}
#define T0 (21*.0174533f)
#define T1 (57*.0174533f)
static __thread uint32_t rs=1;static inline F rnd(void){rs^=rs<<13;rs^=rs>>17;rs^=rs<<5;return (rs&0xffffff)/16777216.f;}
static F CP,SP,KK; // the camera's tilt, and a pixel's size
// what somebody sees who looks along r after it bounced: the painted sky, upside down below the edge of the floor
static F*SB;static V mirror(V r,int rough){if(r.y<.004f)r.y=.004f;F w=SP*r.y-CP*r.z;if(w<.05f)w=.05f;F u=r.x/w/KK+W*.5f,v=(CP*r.y+SP*r.z)/w/KK+H*.5f;F x=cl((u/W-.5f)*(.96f)+.5f,0,1)*(SW-1.01f),y=SH-1-v*SVY;F top=0;if(y<0){top=cl(-y/(SH*.8f),0,1);y=0;}y=cl(y,0,SH-1.01f);int i=(int)x,j=(int)y;x-=i;y-=j;const F*p=(rough?SB:SK)+(j*SW+i)*3,*q=p+SW*3;F o[3];for(int k=0;k<3;k++){F a=p[k]+(p[k+3]-p[k])*x,b=q[k]+(q[k+3]-q[k])*x;o[k]=mn(a+(b-a)*y,16.f)*(1-top*.75f);}return v3(o[0],o[1],o[2]);}
static void pixel(F px,F py,F*o){ // px,py in pixels
  const F p=(T0+T1)*.5f;F k=KK;F u=(px-W*.5f)*k,v=(py-H*.5f)*k;
  // the eye looks along -z and down
  V d=vn(v3(u,-SP-v*CP,-CP+v*SP));F t=1/-d.y,X0=d.x*t/zoom,Z0=(d.z*t+1/tanf(p))/zoom,dx=d.x/-d.y,dz=d.z/-d.y;F foot=t*k/zoom,e=mx(foot*.75f,.8f/TK);
  // down the ray until it meets the relief
  F y=hhi,st=(hhi-hlo)/30,ph=hhi-hat(X0-dx*y,Z0-dz*y);for(int i=0;i<31;i++){F ny=y-st,g=ny-hat(X0-dx*ny,Z0-dz*ny);if(g<=0){F a=ny,b=y,ga=g,gb=ph;for(int q=0;q<4;q++){F m=a+(b-a)*cl(-ga/(gb-ga+1e-9f),.1f,.9f),gm=m-hat(X0-dx*m,Z0-dz*m);if(gm<=0){a=m;ga=gm;}else{b=m;gb=gm;}}y=a+(b-a)*cl(-ga/(gb-ga+1e-9f),0,1);break;}y=ny;ph=g;}
  F X=X0-dx*y,Z=Z0-dz*y;S s;fetch(X,Z,&s);F w0=s.wet;V n=vn(v3((hat(X-e,Z)-hat(X+e,Z))/(2*e),1,(hat(X,Z-e)-hat(X,Z+e))/(2*e)));
  // the finest relief: finer than the map, fading out where it would only flicker
  {F f=ss(.0105f,.0022f,foot);if(f>0){F q=.0016f,s1=70,s2=150,a=noise(X*s1,Z*s1,seed+71)+.6f*noise(X*s2,Z*s2,seed+72),b=noise((X+q)*s1,Z*s1,seed+71)+.6f*noise((X+q)*s2,Z*s2,seed+72),c=noise(X*s1,(Z+q)*s1,seed+71)+.6f*noise(X*s2,(Z+q)*s2,seed+72);F m=f*.0011f*s.ro*s.ro*(1-.6f*s.me)/q;n=vn(vadd(n,v3((a-b)*m,0,(a-c)*m)));s.ro=cl(s.ro+a*.07f*f,.05f,1);}}
  V nw=vn(v3(noise(X*9,Z*9,5)*.0036f+noise(X*41,Z*41,6)*.0011f,1,noise(X*9+7,Z*9,7)*.0050f+noise(X*41,Z*41+3,8)*.0016f));
  // hollows are dark: how much of the sky can be seen from here
  F ao=0;{F r0=rnd()*6.2832f;for(int i=0;i<10;i++){F an=r0+i*.62832f,cx=cosf(an),cz=sinf(an),hz=0,q=.0035f*(.7f+.6f*rnd());for(int j=0;j<6;j++){hz=mx(hz,(hat(X+cx*q,Z+cz*q)-s.h-.0006f)/q);q*=1.75f;}ao+=1/(1+hz*hz*1.0f+hz*.75f);}ao/=10;}
  // the sun is a ring, not a point: its shadows have soft edges
  V vv=vs(d,-1);V L1=vn(v3(-1.f,.34f,-.45f)),L2=vn(v3(1.f,.34f,-.40f));V Ld=vn(v3(0-X*.22f,.40f,-1.05f));F sh=0;for(int r=0;r<4;r++){F sx=(rnd()-.5f)*.34f,sy=(r+rnd())*.25f*.30f-.13f;V l=v3(Ld.x+sx,mx(Ld.y+sy,.12f),Ld.z);F q=.0035f,lh=hypotf(l.x,l.z),b=1;for(int i=0;i<15;i++){F m=hat(X+l.x/lh*q,Z+l.z/lh*q)-(s.h+.0008f+q*l.y/lh);if(m>0){b=0;break;}q*=1.34f;}sh+=b*.25f;}
  // long lanes of light between the shadows of whatever stands on the horizon
  F yy=py/H,gap=1;{F q=cl(((px/W-SVX)*(1/(1+yy*SST))+SVX)*SW,0,SW-1);F bl=cl(yy*7,0,6.99f);int b0=(int)bl;const F*g=GAP+b0*SW;gap=mixf(g[(int)q],g[(int)q+SW],bl-b0);}
  V col=s.c;F f0=.04f;F cav=ao;V res=v3(0,0,0);V lights[3]={sun,sl,sr},dirs[3]={Ld,L1,L2};F ks[3]={ar->sunk*gap,ar->sidek,ar->sidek};V spc=vm(v3(f0,f0,f0),vs(col,1.6f),s.me);
  for(int pass=0;pass<2;pass++){F w=pass?w0:1-w0;if(w<=.003f)continue;V nn=pass?nw:n;F ro=pass?.035f:mx(s.ro,.10f);V r=v3(0,0,0);
    for(int i=0;i<3;i++){F f,g=ggx(nn,vv,dirs[i],mx(ro,i?.30f:pass?.20f:.24f),1,&f);F nl=mx(vd(nn,dirs[i]),0),sv=i?1:sh;V h=vn(vadd(dirs[i],vv));F fz=1-mx(vd(h,vv),0);fz=fz*fz*fz*fz*fz;V sp=pass?v3(.05f+.95f*fz,.05f+.95f*fz,.05f+.95f*fz):vadd(spc,vs(v3(1,1,1),fz*(1-ro)*.8f));V dif=vs(col,(1-s.me)*(pass?.30f:1)*.9f);r=vadd(r,vs(vmul(lights[i],vadd(vs(dif,nl),vs(sp,g*(i?1:pass?.42f:.66f)))),ks[i]*sv*(i?.25f+.75f*cav:1)));}
    // the sky in the floor: every sample is one tiny facet of a surface that rough
    {F a=ro*ro;a*=a;F nv=mx(vd(nn,vv),.05f);V tx=vn(v3(nn.y,-nn.x,0)),tz=v3(nn.y*tx.z-nn.z*tx.y,nn.z*tx.x-nn.x*tx.z,nn.x*tx.y-nn.y*tx.x);V sum=v3(0,0,0);int N=pass?8:10;for(int i=0;i<N;i++){F u1=(i+rnd())/N,u2=rnd()*6.2832f;u1*=.97f;F ct=sqrtf((1-u1)/(1+(a-1)*u1)),sn=sqrtf(1-ct*ct);V h=vadd(vs(nn,ct),vadd(vs(tx,sn*cosf(u2)),vs(tz,sn*sinf(u2))));F vh=vd(vv,h);if(vh<=.01f)continue;V rr=vadd(d,vs(h,2*vh));F nl=vd(nn,rr);if(nl<=.01f)continue;
        F vis=1;{F lh=hypotf(rr.x,rr.z)+1e-5f,q=.008f;for(int j=0;j<4;j++){F m=hat(X+rr.x/lh*q,Z+rr.z/lh*q)-(s.h+.001f+q*rr.y/lh);if(m>0){vis=.12f;break;}q*=2.1f;}}
        F kk=ro*ro*.5f,G=1/((nl*(1-kk)+kk)*(nv*(1-kk)+kk))*nl*nv,fz=1-vh;fz=fz*fz*fz*fz*fz;V F_=pass?v3(.10f+.90f*fz,.10f+.90f*fz,.10f+.90f*fz):vadd(spc,vs(v3(1,1,1),fz*(1-ro)*.9f));sum=vadd(sum,vs(vmul(mirror(rr,!pass),F_),mn(G*vh/(nv*ct),3)*vis));}
      r=vadd(r,vs(sum,ar->refl*(pass?2.6f:1.35f)/N));}
    r=vadd(r,vs(vmul(col,sky),ar->skyk*(1-s.me*.7f)*cav*(pass?.4f:1)));res=vadd(res,vs(r,w));}
  // what glows lights what lies beside it
  {V g=v3(0,0,0);for(int i=0;i<6;i++){F an=i*1.0472f+rnd(),q=.012f+.030f*rnd();F gu=cl((X+cosf(an)*q-TX0)*TK,0,TW-1),gv=cl((Z+sinf(an)*q-TZ0)*TK,0,TT-1);const uint16_t*w=TE+((size_t)((int)gv)*TW+(int)gu)*3;g=vadd(g,v3(w[0],w[1],w[2]));}res=vadd(res,vs(vmul(g,vadd(col,v3(.03f,.03f,.03f))),1.5f/(6*4096.f)));}
  // the light falls off towards the player, and fog lies at the far edge, brightest before the sun
  F fall=mixf(1.f,.34f,ss(.12f,.98f,yy));F side=(px/W-.5f)*2;fall*=1-.30f*side*side;res=vs(res,fall);F fg=ar->fogk*expf(-yy*yy*30)*(.70f+.45f*fbm(px/W*5,py/W*9,4,33))*(.65f+.35f*gap);res=vm(res,vadd(vs(fog,.50f),vs(sun,.16f*expf(-side*side*5)*gap)),cl(fg,0,.92f));
  V em=vs(s.e,(1-fg*.6f)*mixf(1.f,.62f,yy));o[0]=res.x;o[1]=res.y;o[2]=res.z;o[3]=em.x;o[4]=em.y;o[5]=em.z;
  // for the game: which way the surface looks, and how well it mirrors
  V m=vn(vm(n,nw,w0));o[6]=m.x;o[7]=m.z;o[8]=cl(w0*.95f+(1-w0)*ss(.62f,.10f,s.ro)*(.45f+.35f*s.me),0,1)*(.4f+.6f*ao);}
#define CH 9
static void*work(void*a){int me=(int)(intptr_t)a;static const F O[4][2]={{-.125f,-.375f},{.375f,-.125f},{.125f,.375f},{-.375f,.125f}};for(int y=me;y<H;y+=2)for(int x=0;x<W;x++){rs=(uint32_t)(y*7919+x*104729+12345)|1;rnd();rnd();F s[CH]={0},c[CH];for(int k=0;k<4;k++){pixel(x+.5f+O[k][0],y+.5f+O[k][1],c);for(int j=0;j<CH;j++)s[j]+=mn(c[j],12)*.25f;}memcpy(out+(size_t)(y*W+x)*CH,s,CH*4);}return 0;}
static void both(void*(*f)(void*)){pthread_t t[2];for(int i=0;i<2;i++)pthread_create(t+i,0,f,(void*)(intptr_t)i);for(int i=0;i<2;i++)pthread_join(t[i],0);}
// arena <name> <w> <h> <zoom> <seed> <out> <sky> <sky w> <sky h> <sun x 0..1> <stretch of the mirror> <how much of each column of the sky is open>
int main(int c,char**v){if(c<13)return 1;for(unsigned i=0;i<sizeof L_/sizeof*L_;i++)if(!strcmp(L_[i].n,v[1]))ar=L_+i;if(!ar)return 2;W=atoi(v[2]);H=atoi(v[3]);zoom=atof(v[4]);seed=atoi(v[5]);sun=hex(ar->sun);sky=hex(ar->sky);sl=hex(ar->l);sr=hex(ar->r);fog=hex(ar->fog);out=malloc((size_t)W*H*CH*4);
  SW=atoi(v[8]);SH=atoi(v[9]);SK=malloc((size_t)SW*SH*24);SB=SK+(size_t)SW*SH*3;{FILE*f=fopen(v[7],"rb");if(!f||fread(SK,24,(size_t)SW*SH,f)!=(size_t)SW*SH)return 3;fclose(f);}SVX=atof(v[10]);SVY=1/atof(v[11]);
  F p=(T0+T1)*.5f,asp=tanf((T1-T0)*.5f)*W/H,xf=asp*1.02f*cosf(p-T0)/sinf(T0)/zoom+.25f,zf=(1/tanf(p)-1/tanf(T0))/zoom-.5f,zn=(1/tanf(p)-1/tanf(T1))/zoom+.3f;CP=cosf(p);SP=sinf(p);KK=2*tanf((T1-T0)*.5f)/H;F near_=2*asp*cosf(T1-p)/sinf(T1)/zoom;TK=W/near_*1.05f;F full=2*xf*TK*(zn-zf)*TK;if(full>44e6f)TK*=sqrtf(44e6f/full);TX0=-xf;TZ0=zf;TW=(int)(2*xf*TK);TT=(int)((zn-zf)*TK);
  // light past the towers: the brightness of the lower sky, column by column, ever softer towards the player
  SST=2.6f;GAP=malloc(SW*4*9);{F*g=malloc(SW*4),av=0;FILE*f=fopen(v[12],"rb");if(!f||fread(g,4,SW,f)!=(size_t)SW)return 4;fclose(f);for(int x=0;x<SW;x++)av+=g[x];av/=SW;for(int x=0;x<SW;x++)g[x]=cl(g[x]/(av+1e-3f),0,2.0f);for(int b=0;b<8;b++){int r=(int)(SW*(.004f+.0075f*b*b*.35f+.006f*b));for(int x=0;x<SW;x++){F s=0,w=0;for(int i=-r;i<=r;i++){int q=x+i;if(q<0||q>=SW)continue;F k=1-fabsf(i)/(F)(r+1);s+=g[q]*k;w+=k;}GAP[b*SW+x]=mixf(1,s/w,.80f-.05f*b);}}memcpy(GAP+8*SW,GAP+7*SW,SW*4);free(g);}
  TH=malloc((size_t)TW*TT*4);TC=malloc((size_t)TW*TT*6);TE=malloc((size_t)TW*TT*6);both(bake);both(work);fprintf(stderr,"%s map %dx%d relief %.3f..%.3f\n",v[1],TW,TT,hlo,hhi);FILE*f=fopen(v[6],"wb");fwrite(out,CH*4,(size_t)W*H,f);fclose(f);return 0;}
