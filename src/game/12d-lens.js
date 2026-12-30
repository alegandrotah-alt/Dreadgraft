// ---------- the lens ----------
// The fourth step of the light (art/LIGHT.md): what stands on the table goes through the graphics chip before you see it. What you read (numbers, cards, buttons) never does.
// Three pictures come in: the background that stands still (V.still), a clear sheet with everything that moves (wx), and which way each spot of a figure faces (g_*.webp, relief() in forge.c).
// Out of them it works out, in every frame: fires that light whoever stands near and throw their shadows, reflections, light shafts that stop at bodies, fog, heat, waves, depth when you tilt the phone, glow, film.
// Everything here may be missing: without WebGL 2, with a lost context or on a phone that can't keep up LQ() is 2 at most, and the table is drawn as it was before.
const LENS={ok:0,soft:0,on:0,gl:null,cv:null,wv:null,wx:null,P:{},B:{},tex:new Map(),caps:[],lights:[],waves:[],bursts:[],heat:[],tilt:[0,0],aim:[0,0],sh:[0,0],cam:{x:0,y:0,z:1,v:0},q:1,ex:0,t:0,fails:0,use:0,sc:1};
// a figure, an altar, a shell on the table: where its second picture is, and how it stands there. m: the matrix, r: its place before that
function lensCap(name,i,cols,m,r,base,o={}){if(!LENS.on||LENS.caps.length>46)return;LENS.caps.push({name,i,cols,m,r,base,...o})}
// the matrix a canvas has right now, without the sharpness of the screen
const matOf=c=>{const t=c.getTransform(),s=c===LENS.wx?LENS.sc:DPR;return[t.a/s,t.b/s,t.c/s,t.d/s,t.e/s,t.f/s]};
const HEAD=`#version 300 es
precision highp float;precision highp int;precision mediump sampler2D;
uniform vec2 S;uniform float T;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
`;
const FULL=`#version 300 es
void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,0,1);}`;
const LSRC={
// ---- which way everything on the table faces
gbuf:[`#version 300 es
uniform vec4 M,R;uniform vec2 O,S;out vec2 u;out float up;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);u=q;vec2 l=R.xy+q*R.zw;vec2 p=vec2(M.x*l.x+M.z*l.y,M.y*l.x+M.w*l.y)+O;up=l.y;gl_Position=vec4(p/S*2.-1.,0,1);}`,
HEAD+`uniform sampler2D g,tC;uniform vec4 C,N;uniform vec3 K;uniform vec2 px;uniform float fl,pl;in vec2 u;in float up;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
void main(){vec2 q=clamp(u,K.z,1.-K.z);vec2 h=C.xy+vec2(0,C.w*2.)+q*C.zw*.5;float d=texture(g,h+vec2(C.z*.5,0)).r;if(d<.10)discard;
 // the second picture reaches a little past the outline. Where that really runs, the first one knows: a figure lies on the clear sheet, an altar has a small picture of its own
 if((fl>.8?texture(tC,gl_FragCoord.xy*px/S).a:texture(tC,vec2((u.x+pl)*.5,u.y)).a)<(fl>.8?.52:.5))discard;
 vec2 c=C.xy+q*C.zw;vec2 n=vec2(texture(g,c).r,texture(g,c+vec2(0,C.w)).r)*2.-1.;n=vec2(N.x*n.x+N.z*-n.y,N.y*n.x+N.w*-n.y);float l=length(n);if(l>.98)n*=.98/l;
 o0=vec4(n*.5+.5,texture(g,h).r,d);o1=vec4(texture(g,h+vec2(0,C.w*.5)).r*K.y,texture(g,h+C.zw*.5).r,K.x,fl);}`],
// ---- everybody upside down below the line they stand on, for the wet floor: their own outline cuts them out of the sheet
mir:[`#version 300 es
uniform vec4 M,R;uniform vec2 O,S;uniform vec3 B;out vec2 u,v;out float dn;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);u=q;vec2 l=R.xy+q*R.zw;vec2 p=vec2(M.x*l.x+M.z*l.y,M.y*l.x+M.w*l.y)+O;v=p/S;p.y=B.x+(B.x-p.y)*B.y;dn=(p.y-B.x)/B.z;gl_Position=vec4(p/S*2.-1.,0,1);}`,
HEAD+`uniform sampler2D g,tC;uniform vec4 C;uniform float K,pl;in vec2 u,v;in float dn;out vec4 o;
void main(){if(dn<0.||dn>1.)discard;vec2 q=clamp(u,K,1.-K);float d=texture(g,C.xy+vec2(0,C.w*2.)+q*C.zw*.5+vec2(C.z*.5,0)).r;if(pl<0.&&d<.10)discard;vec4 c=pl<0.?texture(tC,v):texture(tC,vec2((u.x+pl)*.5,u.y));if(pl>=0.)c.rgb*=c.a*.6;float k=1.-dn;o=c*k*sqrt(k)*smoothstep(0.,.02,dn);}`],
// ---- what bends the picture: heat, waves of force, the drops on wet floors. Two numbers a direction, so it can be added up without minus
bend:[`#version 300 es
uniform vec4 R;uniform vec2 S;out vec2 u;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);u=q*2.-1.;gl_Position=vec4((R.xy+u*R.zw)/S*2.-1.,0,1);}`,
HEAD+`uniform sampler2D tR;uniform vec4 K;uniform vec2 W;in vec2 u;out vec4 o;
void main(){vec2 d;float r=length(u);if(r>1.)discard;
 if(K.x<.5){float w=1.-r;w=w*w*(3.-2.*w);vec2 q=u*W*.011;d=(texture(tR,q+vec2(K.z*.37,T*.55)).rg+texture(tR,q*2.1+vec2(.3-K.z,T*.93)).gr-1.)*vec2(3.4,2.4)*K.y*w;}      // hot air
 else{float b=(r-K.z)/K.w,e=exp(-b*b*4.);d=u/max(r,.05)*e*K.y*(1.-r)*sign(-b+.35);}                                                                                      // a ring of force
 d/=16.;o=vec4(max(d,0.),max(-d,0.));}`],
// ---- the light: every fire that burns or flashes, with the shadows it throws, the glint on wet stone and iron, and the sun behind them all
light:[FULL,HEAD+`uniform sampler2D tG0,tG1,tN,tB,tD,tF,tR,tV;uniform vec2 px;uniform vec4 lp[14];uniform vec3 lc[14];uniform vec4 oc[9];uniform int nL,nO,nS;
uniform float E,U,wet,rain;uniform vec4 sun;uniform vec3 sunC,amb;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
// drops that fall into water: a ring here, a ring there
vec2 drops(vec2 p,float s,float k){vec2 c=floor(p/s),f=p/s-c-.5;float a=h1(c.x*7.+c.y*131.+k*17.),t=fract(T*(.55+.4*a)+a*7.);vec2 q=f-(vec2(h1(a*91.),h1(a*57.))-.5)*.5;float r=length(q),b=(r-t*.42)*26.;return q/max(r,.01)*sin(b*2.)*exp(-b*b*.35)*(1.-t);}
void main(){vec2 p=gl_FragCoord.xy*px,uv=p/S;vec4 g1=texture(tG1,uv),g0=texture(tG0,uv);bool fig=g1.a>.4,flat_=!fig&&texture(tF,uv).a>.5;vec3 N,P,V;float gl,thr=0.,mir=0.;
 if(fig){float base=g1.b*S.y;N=vec3(g0.x*2.-1.,1.-g0.y*2.,0.);N.z=sqrt(max(.03,1.-dot(N.xy,N.xy)));P=vec3(p.x,base-p.y,base/.56+(g0.a-.5)*U*1.7);V=vec3(0.,.12,.993);gl=g0.b;thr=g1.g;
  // in the rain water runs down everybody
  if(rain>0.){float w=texture(tR,vec2(p.x*.023+g1.b*3.,p.y*.0052-T*.085)).r*.6+texture(tR,vec2(p.x*.061,p.y*.013-T*.19)).g*.4;w=smoothstep(.46,.66,w)*rain;gl=mix(gl,.94,w*.75);N.xy*=1.-w*.35;N=normalize(N);}}
 else if(flat_){/* something that has no second picture: a relic, a ball of light. It gets light, but no reflection lies on it */N=vec3(0.,.1,.995);P=vec3(p.x,U,p.y/.56+U);V=vec3(0.,.12,.993);gl=.2;}
 else{if(p.y<E){o0=vec4(vec3(.44721),1);o1=vec4(0);return;}vec3 m=texture(tN,vec2(uv.x,(p.y-E)/(S.y-E))).rgb;vec4 D=texture(tD,uv);vec2 w=(D.xy-D.zw)*1.6;gl=m.b;mir=smoothstep(.20,.75,gl);
  if(rain>0.)w+=(drops(p*vec2(1.,1.79),34.,1.)+drops(p*vec2(1.,1.79)+13.,21.,2.)*.6)*.16*rain*mir;
  vec2 rp=texture(tR,p*vec2(.006,.011)+vec2(T*.013,-T*.021)).rg-texture(tR,p*vec2(.013,.024)-vec2(T*.017,T*.011)).gr;w+=rp*.085*mir*wet;
  N=normalize(vec3((m.r-.5)*1.43+w.x,1.,(m.g-.5)*1.43+w.y));P=vec3(p.x,0.,p.y/.56);V=vec3(0.,.56,.8285);}
 float ro=max(1.-gl,.07),al=ro*ro,a2=al*al+2e-4,nv=max(dot(N,V),.03);vec3 L0=vec3(0),L1=vec3(0);
 for(int i=0;i<nL;i++){vec3 D=lp[i].xyz-P;float r2=lp[i].w*lp[i].w,d2=dot(D,D);if(d2>=r2)continue;float d=sqrt(d2)+.01;vec3 l=D/d;float a=1.-d2/r2;a*=a;a/=1.+7.*d2/r2;float nl=dot(N,l),sh=1.;
  if(i<nS)for(int k=0;k<nO;k++){vec4 c=oc[k];vec2 A=P.xz,B=lp[i].xz-A,Q=c.xy-A;if(fig&&dot(Q,Q)<c.z*c.z*3.2)continue;float t=clamp(dot(Q,B)/(dot(B,B)+.01),0.,1.);float e=length(Q-B*t);float y=mix(P.y,lp[i].y,t),z=smoothstep(c.z*(.95+.8*t),c.z*(.62-.45*t),e)*smoothstep(c.w*1.05,c.w*.72,y)*smoothstep(.0,.08,t)*smoothstep(1.,.90,t);sh*=1.-.88*z;}
  float df=fig?max((nl+.22)/1.22,0.)+max(-nl,0.)*thr*1.5:max(nl,0.);vec3 h=normalize(l+V);float nh=max(dot(N,h),0.),dn=nh*nh*(a2-1.)+1.,vh=max(dot(V,h),0.);float sp=min(a2/(3.14159*dn*dn),24.)*max(nl,0.)*(.05+.50*pow(1.-vh,5.)+.16*gl*gl)*.55;
  L0+=lc[i]*a*df*sh;L1+=lc[i]*a*sp*sh;}
 // haze lies over the far edge of the floor: light on it fades in there instead of beginning at a line
 if(!fig&&!flat_){float z=smoothstep(-2.,U*.26,p.y-E);L0*=z;L1*=z;}
 if(fig){ // the sun stands behind them: it burns along every edge that turns away from you and towards it, and shines through whatever is thin
  vec2 sd=vec2(sun.x-p.x,p.y-sun.y);sd/=length(sd)+1.;float e=1.-N.z,q=max(dot(N.xy,sd)*.75+.38,0.);float far=clamp((g1.b*S.y-E)/(S.y*.45),0.,1.);L1+=sunC*(pow(e,3.2)*q*1.25+pow(e,1.5)*q*q*.16)*sun.w*(1.-.35*far);L0+=sunC*thr*(.20+.55*max(sd.y,0.))*sun.w;L0+=amb;
  // the arena itself in whatever is polished: upwards the sky, sideways its walls, never what is behind your own back
  vec3 R=2.*dot(N,V)*N-V;float w=smoothstep(.85,-.35,R.z)*smoothstep(-.45,.15,R.y);if(w>.01&&gl>.15){vec2 q2=vec2(.5+R.x*.46,clamp(E/S.y*(1.02-R.y*.9),.004,1.));vec3 b=textureLod(tB,q2,2.2+ro*6.).rgb;b*=b;L1+=b*w*(gl*gl*.42+.75*pow(1.-nv,4.)*gl)*(g1.a<.8?.32:1.);}}
 else if(!flat_&&mir>.02){ // and in the wet floor whoever stands there, upside down: where a body is, no sky lies in the water
  vec2 z=(p+vec2(N.x,-N.z)*vec2(.62,.40)*U)/S,e=vec2(0.,U*.055)/S;vec4 m=texture(tV,z)*.4+texture(tV,z+e)*.3+texture(tV,z-e)*.3;L0-=vec3(m.a*mir*.46);L1+=m.rgb*m.rgb*mir*1.15;}
 o0=vec4(sqrt(clamp((L0+1.)*.2,0.,1.)),1);o1=vec4(sqrt(clamp(L1*.25,0.,1.)),1);}`],
// ---- light that hangs in the air. a: only what is brighter than its surroundings and has nobody before it; b: drawn out away from the sun
sky:[FULL,HEAD+`uniform sampler2D tB,tF;uniform vec2 px;uniform vec4 Z;uniform float E;out vec4 o;void main(){vec2 p=gl_FragCoord.xy*px;vec3 c=textureLod(tB,(p+Z.xy)/Z.zw,2.).rgb;c*=c;float f=texture(tF,p/S).a;float l=max(c.r,max(c.g,c.b));c*=smoothstep(.30,.95,l)*smoothstep(E*1.10,E*.92,p.y)*(1.-f);o=vec4(sqrt(c),1);}`],
rays:[FULL,HEAD+`uniform sampler2D t;uniform vec2 px,C;uniform float k;out vec4 o;void main(){vec2 p=gl_FragCoord.xy*px,d=(C-p)*k;vec3 c=vec3(0);float w=0.;for(int i=0;i<8;i++){float a=1.-float(i)*.075;vec3 q=texture(t,(p+d*float(i))/S).rgb;c+=q*q*a;w+=a;}o=vec4(sqrt(c/w),1);}`],
// what hangs before the towers and rolls over the floor: it takes the light of whatever burns in it, and the shafts run through it
mist:[FULL,HEAD+`uniform sampler2D tA,tR,tL0;uniform vec2 px;uniform vec4 K;uniform vec3 fc;uniform float E;out vec4 o;void main(){vec2 p=gl_FragCoord.xy*px,uv=p/S;vec3 a=texture(tA,uv).rgb;a*=a;
 float n=texture(tR,p*vec2(.0017,.0041)+vec2(T*.0085,-T*.0030)).r,m=texture(tR,p*vec2(.0043,.0079)+vec2(-T*.0135,T*.0025)).g,q=n*.62+m*.38;float y=(p.y-E)/(S.y-E);
 float f=exp(-y*y*130.)*.85+exp(-pow((y-.20)*8.5,2.))*.55+exp(-pow((y-.50)*8.,2.))*.30;f*=smoothstep(-.035,.015,y);float d=smoothstep(.36,.80,q)*f*K.x;vec3 l=texture(tL0,uv).rgb;l=max(l*l*5.-1.,0.);
 o=vec4(sqrt(clamp(a*K.y*(.45+1.1*q)+fc*d*(.30+l*1.5),0.,1.)),1);}`],
// ---- the picture put together. H: at half its size, only what is bright, for the glow
pic:[FULL,0],
half:[FULL,0],
down:[FULL,HEAD+`uniform sampler2D t;uniform vec2 px;out vec4 o;void main(){vec2 p=gl_FragCoord.xy*px;vec2 e=px*.5;vec3 a=texture(t,p).rgb,b=texture(t,p+e).rgb,c=texture(t,p-e).rgb,d=texture(t,p+vec2(e.x,-e.y)).rgb,f=texture(t,p+vec2(-e.x,e.y)).rgb;o=vec4(sqrt((a*a*4.+b*b+c*c+d*d+f*f)*.125),1);}`],
up:[FULL,HEAD+`uniform sampler2D t,s;uniform vec2 px,e;uniform float k;out vec4 o;vec3 g(vec2 p){vec3 c=texture(t,p).rgb;return c*c;}void main(){vec2 p=gl_FragCoord.xy*px;vec3 c=(g(p+vec2(-e.x*2.,0.))+g(p+vec2(0.,e.y*2.))+g(p+vec2(e.x*2.,0.))+g(p+vec2(0.,-e.y*2.))+2.*(g(p+vec2(-e.x,e.y))+g(p+e)+g(p+vec2(e.x,-e.y))+g(p-e)))/12.;vec3 b=texture(s,p).rgb;o=vec4(sqrt(min(b*b+c*k,1.)),1);}`],
// ---- what drifts and what flies: worked out from the clock and a number alone, thousands of them if need be
air:[HEAD+`uniform vec4 A,B,C;uniform vec4 lim;uniform float E,DP,sizeK;out vec2 u;out vec4 col;flat out float zz;uniform vec3 c0,c1;
void main(){float id=float(gl_VertexID/6);int v=gl_VertexID%6;vec2 q=v==0?vec2(-1,-1):v==1||v==3?vec2(1,-1):v==2||v==5?vec2(-1,1):vec2(1,1);u=q;
 float a=h1(id+1.7),b=h1(id*1.31+9.1),c=h1(id*2.17+3.3),e=h1(id*.77+5.9);
 // A: how fast it sinks (below 0: rises), how far it sways, its size, how long it is drawn out. B: twinkle, how much of it glows, wind, how near the near ones come
 float z=.35+.65*c*c;z*=1.+B.w*step(.93,e)*2.2;float hh=lim.w-lim.y+60.,sp=A.x*(.6+.8*b)*z,life=hh/max(abs(sp),6.),t=T/life+a*7.3,n=floor(t),f=fract(t);
 float x=h1(id*3.1+n*1.7),y=sp<0.?1.-f:f;vec2 p=vec2(lim.x-30.+x*(lim.z-lim.x+60.),lim.y-30.+y*hh);
 vec2 sw=vec2(sin(T*(.6+b)+id)+.6*sin(T*(1.7+c)*1.3+id*2.),cos(T*(.5+c)+id*1.7)*.5)*A.y*z;p+=sw+vec2(B.z*(f-.5)*life*z,0.);
 vec2 vel=vec2(B.z+cos(T*(.6+b)+id)*A.y*(.6+b),sp);vec2 d=normalize(vel+vec2(0.,1e-3));float tw=B.x>0.?.55+.45*sin(T*(B.x*(.6+a))+id*5.):1.;float s=A.z*z*(.55+.7*e)*sizeK;
 vec2 r=vec2(-d.y,d.x);p+=(A.w>0.?r*q.x*s*.32+d*q.y*(s*.5+A.w*z):q*s);zz=lim.y+(lim.w-lim.y)*(.25+.75*c)*step(z,1.05)+9999.*step(1.05,z);
 float fade=sin(3.1416*f);col=vec4(mix(c0,c1,b),fade*tw*(.35+.65*z)*C.x*(z>1.05?.42:1.));gl_Position=vec4(p/S*2.-1.,0,1);if(DP<0.)gl_Position.y*=-1.;}`,
HEAD+`uniform sampler2D tG1;uniform vec2 px;uniform float DP,round_;in vec2 u;in vec4 col;flat in float zz;out vec4 o;void main(){vec2 g=gl_FragCoord.xy*px/S;if(DP<0.)g.y=1.-g.y;vec4 m=texture(tG1,g);if(m.a>.8&&zz<m.b*S.y-6.)discard;float r=dot(u,u);float k=round_>.5?exp(-r*5.)*1.15-.01:max(1.-abs(u.x),0.)*max(1.-u.y*u.y,0.);k=max(k,0.)*col.a;o=vec4(col.rgb*k,0.);}`],
burst:[HEAD+`uniform vec4 A,B,C;uniform float seed,DP,sizeK;uniform vec3 c0,c1;out vec2 u;out vec4 col;
// one spark: thrown, pulled down, and it bounces twice where the floor is
void main(){float id=float(gl_VertexID/6)+seed;int v=gl_VertexID%6;vec2 q=v==0?vec2(-1,-1):v==1||v==3?vec2(1,-1):v==2||v==5?vec2(-1,1):vec2(1,1);u=q;
 float a=h1(id+.3),b=h1(id*1.7+2.),c=h1(id*2.9+5.),d=h1(id*.61+8.);float an=B.x+(a-.5)*B.y,sp=B.z*(.25+1.05*b*b+.2*c),lf=C.y*(.45+.8*c),t=A.z;if(t>lf){gl_Position=vec4(9,9,9,1);col=vec4(0);return;}
 vec2 w=vec2(cos(an),sin(an))*sp;float g=B.w,k=1.1;float s0=(1.-exp(-k*t))/k;vec2 p=vec2(w.x*s0,w.y*t+.5*g*t*t),vel=vec2(w.x*exp(-k*t),w.y+g*t);
 float fl=C.x*(.35+.9*d);if(C.x>0.&&g>0.&&p.y>fl){float h=t-(-w.y+sqrt(max(w.y*w.y+2.*g*fl,0.)))/g,vi=sqrt(max(w.y*w.y+2.*g*fl,0.))*.42;float t2=2.*vi/g;if(h<t2){p.y=fl-vi*h+.5*g*h*h;vel=vec2(w.x*.5,-vi+g*h);}else{float h2=h-t2,v2=vi*.4;if(h2<2.*v2/g){p.y=fl-v2*h2+.5*g*h2*h2;vel=vec2(w.x*.3,-v2+g*h2);}else{p.y=fl;vel=vec2(w.x*.12,0.);}}}
 p+=A.xy+(vec2(h1(id*4.),h1(id*6.))-.5)*C.z;float L=length(vel);vec2 dir=L>1.?vel/L:vec2(1,0),r=vec2(-dir.y,dir.x);float s=C.w*(.35+.9*d)*sizeK,k2=1.-t/lf;
 p+=r*q.x*s*.62*(.35+.65*k2)+dir*q.y*(s*.7+min(L*.024,26.))-dir*min(L*.012,14.);col=vec4(mix(c0,c1,d)*(1.+1.4*k2),k2*(.7+.3*sin(t*40.+id)));gl_Position=vec4(p/S*2.-1.,0,1);if(DP<0.)gl_Position.y*=-1.;}`,
HEAD+`in vec2 u;in vec4 col;out vec4 o;void main(){float k=max(1.-abs(u.x),0.);k*=k;k*=max(1.-u.y*u.y,0.);o=vec4(col.rgb*k*col.a+vec3(k*k*k*k)*col.a*.7,0.);}`]};
// the picture itself: background, what stands on it, their light, the air, and the film it is caught on
const PICB=`uniform sampler2D tB,tF,tG0,tG1,tL0,tL1,tD,tA,tM,tR,tK;uniform vec2 px,sk;uniform vec4 Z;uniform float E,U,DP,ex,dof,cine,flash,skyOn,skK,bolt,dk,sg,beat;uniform vec4 dm,bd;uniform vec2 shk;uniform vec4 tl,sun,cam;uniform vec3 sunC,fogC,sh,hi;uniform vec4 gr,fog;out vec4 o;
// where the background has no margin it may not slide past the edge of the screen
float side(vec2 p){return Z.x>4.?1.:smoothstep(0.,60.,p.x)*smoothstep(0.,60.,S.x-p.x);}
vec2 bgAt(vec2 p){float y=(p.y-tl.z)/S.y;float k=p.y>E?y:mix((E-tl.z)/S.y,(E-tl.z)/S.y-.10,clamp((E-p.y)/E,0.,1.));return vec2(tl.x*k*side(p),tl.y*(p.y>E?(p.y-E)/S.y*.35:-.04)*smoothstep(0.,50.,p.y));}
#if HALF<1
vec3 bg(vec2 b,float l){vec3 c=textureLod(tB,(b+Z.xy)/Z.zw,l).rgb;return c;}
// the sky lives: three rows of buildings slide past each other when you tilt the phone, clouds drift, windows go out and on, and the ring of the black sun burns
vec3 sky(vec2 p){vec2 s=vec2(S.x,E),d=vec2(tl.x*side(p),tl.y*.45*smoothstep(0.,60.,p.y));
 // the sky itself
 vec2 q=p+d*.33;vec3 K=textureLod(tK,q/s,0.).rgb;K.b*=1.-smoothstep(.02,.14,K.r);vec3 c=bg(q,0.);float r=length(q-sun.xy)/sun.z;
 if(K.b>.02){float f0=fract(T*.04),f1=fract(T*.04+.5);vec2 w=vec2(17.,-2.4)+(textureLod(tR,q*.0016+T*.002,0.).rg-.5)*16.;vec3 a=bg(q-w*(f0-.5),0.),e=bg(q-w*(f1-.5),0.);c=mix(c,mix(a,e,abs(f0*2.-1.)),K.b);c*=1.+K.b*(textureLod(tR,q*.0021+vec2(-T*.0035,T*.002),0.).r-.5)*.55;}
 if(r>.985){float an=atan(q.y-sun.y,q.x-sun.x)*.15915;float n=textureLod(tR,vec2(an*3.+T*.0021,.31-T*.0044),0.).r*.6+textureLod(tR,vec2(an*8.-T*.0035,.71+T*.0061),0.).g*.4;c*=1.+(n-.5)*1.15*exp(-(r-1.)*.55);
  float h=textureLod(tR,vec2(an*15.,r*.40-T*.017),0.).r*.55+textureLod(tR,vec2(an*38.+.4,r*.95-T*.041),0.).g*.45;c+=sunC*(smoothstep(.47-.05*beat,.74,h)*exp(-(r-1.)*(15.-5.*beat))*(.75+.5*beat)+exp(-(r-1.)*46.)*.28);}
 c*=1.+bolt*(.22+K.b*1.1);c+=sunC*bolt*K.b*.16;
 // three rows of buildings before it, from the far one to the near one
 for(int i=2;i>=0;i--){float k=i==0?.12:i==1?-.07:-.20,t=i==0?.76:i==1?.45:.17;vec2 z=p-d*k;vec3 m=textureLod(tK,z/s,0.).rgb;float w=smoothstep(t-.09,t+.05,m.r);if(w<.01)continue;vec3 a=bg(z,0.);
  if(m.g>.05){float n=textureLod(tR,z*vec2(.0061,.0047)+vec2(T*.0011,-T*.0007),0.).r,o=smoothstep(.455,.462,n)*smoothstep(.505,.498,n);a*=1.-o*.72*smoothstep(.1,.5,m.g);a*=1.+m.g*(.10*sin(T*2.1+z.x*.05+z.y*.09)+.05*sin(T*13.+z.y*.21));}
  c=mix(c,a*(1.+bolt*.10),w);}
 return c;}
#endif
void main(){vec2 f=gl_FragCoord.xy;vec2 p=f*px;if(DP<0.)p.y=S.y-p.y;p=(p-cam.xy)*cam.z+cam.xy;vec2 uv=p/S;vec4 D=texture(tD,uv);vec2 bend=(D.xy-D.zw)*16.;
 vec4 g0=texture(tG0,uv),g1=texture(tG1,uv);float bod=step(.8,g1.a);
 // a body turns a little when you do: what is nearer moves more
 vec2 rel=vec2(0);if(bod>.5){float ph=g1.b*97.+floor(p.x/U*.42)*2.3;vec2 tw=vec2(tl.x+4.6*sin(T*.83+ph),tl.y*.5+1.5*sin(T*1.07+ph*1.7))*.0042*U;rel=tw*(g0.a-.52);float d2=texture(tG0,uv-rel/S).a;rel=tw*(mix(g0.a,d2>.05?d2:g0.a,.7)-.52);}vec2 q=p+bend;vec4 F=texture(tF,q/S);if(bod>.5){vec4 f2=texture(tF,(q-rel)/S);F=mix(F,f2,smoothstep(.94,.995,min(f2.a,F.a)));}  // its outline stays where it is
 vec2 b=q-bgAt(q)-shk;vec3 B;float up=smoothstep(E+2.,E-2.,p.y);
 float blur=dof*mix(smoothstep(E+S.y*.10,E*.85,p.y)*1.35,2.6,cine)+cine*1.2;
#if HALF<1
 if(skK>.5&&p.y<E-1.&&cine<.05)B=sky(b);else
#endif
 if(blur>.15&&HALF<.5){vec2 r=vec2(blur*1.15);vec2 z=(b+Z.xy);B=(textureLod(tB,z/Z.zw,blur).rgb*2.+textureLod(tB,(z+vec2(r.x,r.y*.4))/Z.zw,blur).rgb+textureLod(tB,(z+vec2(-r.x*.4,r.y))/Z.zw,blur).rgb+textureLod(tB,(z-vec2(r.x,r.y*.4))/Z.zw,blur).rgb+textureLod(tB,(z+vec2(r.x*.4,-r.y))/Z.zw,blur).rgb)/6.;}
 else B=texture(tB,(b+Z.xy)/Z.zw).rgb;
 // the slanted band a boss rises from
 float bk=0.;if(bd.w>.001){float y=p.y-bd.x+(p.x-S.x*.5)*bd.z;bk=bd.w*smoothstep(bd.y+1.,bd.y-1.,abs(y))*mix(.2,.92,smoothstep(0.,.3,uv.x)*smoothstep(1.,.7,uv.x));B*=1.-bk;}
 // light is worked out at half the size. Along an outline the body gets the light of the body and what lies behind it the light of that, or both get steps like stairs
 vec3 l0=texture(tL0,uv).rgb,l1=texture(tL1,uv).rgb;l0*=l0;l1*=l1;float fg=F.a;vec3 b0=l0,b1=l1;
 if(EDGE&&g1.a>.02&&g1.a<.995&&abs(g1.a-.6)>.015){float a=.01,e=.01,mx=0.;vec3 s0=l0*a,s1=l1*a,t0=s0,t1=s1;vec2 h=1.2/vec2(textureSize(tG1,0));for(int i=0;i<8;i++){vec2 z=uv+h*(i<4?vec2(i<2?-1.:1.,(i&1)==0?-1.:1.):vec2(i==4?1.5:i==5?-1.5:0.,i==6?1.5:i==7?-1.5:0.));float m=texture(tG1,z).a,k=m*m;k*=k;mx=max(mx,m);float n=1.-m;n*=n;n*=n;vec3 q0=texture(tL0,z).rgb,q1=texture(tL1,z).rgb;q0*=q0;q1*=q1;s0+=q0*k;s1+=q1*k;a+=k;t0+=q0*n;t1+=q1*n;e+=n;}l0=s0/a;l1=s1/a;b0=t0/e;b1=t1/e;/* an altar lies in the background, and only its outline here is known */if(mx<.7){float w=smoothstep(.08,.52,g1.a);b0=mix(b0,l0,w);b1=mix(b1,l1,w);}}
 l0=l0*5.-1.;b0=b0*5.-1.;l1=mix(b1,l1,clamp(fg,0.,1.))*4.;
 // light falls on what is there: on dark stone too, a little
 vec3 c=F.rgb*sqrt(max(1.+l0*1.9,0.))+B*(1.-fg)*(1.-dk)*sqrt(max(1.+b0*1.9,0.));c*=c;float lum=dot(c,vec3(.3,.59,.11));
 /* smoke is half there: it steps out of the dark as far as it is */float who=bod*sg*smoothstep(.5,.97,fg),lit=mix((1.-dk)*(1.-bk),1.,who);c+=max(b0,0.)*.020*(1.-up)*lit+l1*mix(1.-min(fg,1.)*.85,smoothstep(.1,.7,fg),bod)*lit;
 // whatever burns is brighter than a screen can be
 c*=1.+bod*g1.r*g1.r*fg*(1.25-.85*sg);c+=c*up*(1.-fg)*(pow(lum,2.2)*(skyOn+.9*flash)-.16*step(skyOn,.4));
 // the light dies: from the sides inwards, and never on whoever has the stage
 if(dm.w>.001){float k=1.-dm.w*mix(.30,1.,clamp((length(p-dm.xy)-dm.z*.2)/(dm.z*.8),0.,1.))*(1.-who);c*=k*k;}
 vec4 A=texture(tA,uv);c+=A.rgb*A.rgb*(1.-.55*fg*bod)*(1.-dk)*(1.-bk*.8);
#if HALF
 c*=ex;float m=max(c.r,max(c.g,c.b));float k=max(m-.62,0.);k=k*k/(k+.35);o=vec4(sqrt(clamp(c/max(m,.001)*k*.25,0.,1.)),1);}
#else
 vec3 M=texture(tM,uv).rgb;c=c*ex+M*M*4.*gr.w;
 // the film: shadows lean to one colour, lights to another, and very bright light burns out softly
 float v=dot(uv-vec2(.5,.42),uv-vec2(.5,.42));c*=1.-v*fog.w;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,gr.x);c=c*(1.+(hi-1.)*smoothstep(.1,.9,l))+sh*(1.-smoothstep(0.,.35,l))*.05;
 vec3 x=max(c-.62,0.);c=min(c,.62)+.38*(1.-exp(-x/.38));c=sqrt(max(c,0.));c+=(c*c*(3.-2.*c)-c)*gr.y;
 float n=texture(tR,f/256.+fract(T*vec2(7.13,3.71))).b-.5;c+=n*(gr.z*(1.1-l)+.006);o=vec4(c,1);}
#endif
`;
LSRC.pic[1]=HEAD+'#define HALF 0\n'+PICB.replace(/HALF<\.5|EDGE/g,'true');LSRC.half[1]=HEAD+'#define HALF 1\n'+PICB.replace(/HALF<\.5|EDGE/g,'false');
// ---- the machine
// is there a graphics chip that can do it? Asked once, when the game starts
function lensUp(){if(!DOM||LENS.gl||LENS.ok<0)return;const cv=document.createElement('canvas'),A={alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'};let gl=null;
  try{gl=cv.getContext('webgl2',{...A,failIfMajorPerformanceCaveat:true});if(!gl){LENS.soft=1;const c2=document.createElement('canvas');gl=SET.lqm&&SET.lq>2||window.__lens?c2.getContext('webgl2',A):null;if(gl)LENS.cv=c2}}catch(e){gl=null}
  if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096||gl.getParameter(gl.MAX_DRAW_BUFFERS)<2){LENS.ok=-1;return}const d=gl.getExtension('WEBGL_debug_renderer_info');LENS.name=d?String(gl.getParameter(d.UNMASKED_RENDERER_WEBGL)):'';if(/swiftshader|llvmpipe|software|basic render/i.test(LENS.name))LENS.soft=1;
  const c=LENS.cv=LENS.cv||cv;c.id='gv';c.setAttribute('aria-hidden','true');$('cv').before(c);LENS.gl=gl;c.addEventListener('webglcontextlost',e=>{e.preventDefault();LENS.lost=1;lensOff();dropLight()});c.addEventListener('webglcontextrestored',()=>{LENS.lost=0;LENS.P={};LENS.B={};LENS.tex.clear();LENS.nz=LENS.pm=LENS.bt=LENS.ft=LENS.nt=null;LENS.bgk=LENS.flk=LENS.skk=LENS.skt=null;lensMake()});lensMake()}
// the programs are built by the chip beside the game; the first frame that finds them ready uses them
function lensMake(){const gl=LENS.gl;if(!gl)return;try{for(const k in LSRC){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,LSRC[k][0]],[gl.FRAGMENT_SHADER,LSRC[k][1]]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h)}gl.linkProgram(p);LENS.P[k]={p,u:new Map(),k}}LENS.par=gl.getExtension('KHR_parallel_shader_compile');LENS.ok=1;LENS.ready=0;gl.bindVertexArray(gl.createVertexArray())}catch(e){LENS.ok=-1;LENS.why=String(e)}}
function lensReady(){if(LENS.ready)return true;const gl=LENS.gl,L=Object.values(LENS.P);if(LENS.par&&!L.every(q=>gl.getProgramParameter(q.p,LENS.par.COMPLETION_STATUS_KHR)))return false;for(const q of L)if(!gl.getProgramParameter(q.p,gl.LINK_STATUS)&&!gl.isContextLost()){LENS.why=q.k+': '+(gl.getProgramInfoLog(q.p)||'')+gl.getAttachedShaders(q.p).map(s=>gl.getShaderInfoLog(s)||'').join(' ');LENS.ok=-1;return false}return LENS.ready=1}
const U=(q,n)=>{let u=q.u.get(n);if(u===undefined)q.u.set(n,u=LENS.gl.getUniformLocation(q.p,n));return u};
function lensUse(k){const gl=LENS.gl,q=LENS.P[k];gl.useProgram(q.p);LENS.now=q;LENS.unit=0;gl.uniform2f(U(q,'S'),W,H);gl.uniform1f(U(q,'T'),LENS.t);return q}
const u1=(n,a)=>LENS.gl.uniform1f(U(LENS.now,n),a),u2=(n,a,b)=>LENS.gl.uniform2f(U(LENS.now,n),a,b),u3=(n,a)=>LENS.gl.uniform3f(U(LENS.now,n),a[0],a[1],a[2]),u4=(n,a,b,c,d)=>LENS.gl.uniform4f(U(LENS.now,n),a,b,c,d),ui=(n,a)=>LENS.gl.uniform1i(U(LENS.now,n),a),
  ut=(n,t)=>{const gl=LENS.gl,i=LENS.unit++;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(U(LENS.now,n),i)};
const lin3=h=>hexRGB(h.slice(0,7)).map(v=>(v/255)**2);
// a sheet to draw on: n pictures of w by h, each point 32 bits
function lensBuf(k,w,h,fmt,n=1){const gl=LENS.gl,F=gl[fmt];w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));let b=LENS.B[k];if(b&&b.w===w&&b.h===h)return b;if(b){b.t.forEach(t=>gl.deleteTexture(t));gl.deleteFramebuffer(b.f)}b=LENS.B[k]={w,h,t:[],f:gl.createFramebuffer()};gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);const A=[];for(let i=0;i<n;i++){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,F,w,h);for(const[p,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0);A.push(gl.COLOR_ATTACHMENT0+i);b.t.push(t)}gl.drawBuffers(A);return b}
const lensInto=b=>{const gl=LENS.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,b?b.f:null);gl.viewport(0,0,b?b.w:LENS.cv.width,b?b.h:LENS.cv.height)};
const lensDraw3=()=>LENS.gl.drawArrays(LENS.gl.TRIANGLES,0,3);
function lensTex(src,o={}){const gl=LENS.gl,t=o.t||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!o.pre);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);const[a,b]=o.one?[gl.R8,gl.RED]:[gl.RGBA,gl.RGBA];if(o.w)gl.texImage2D(gl.TEXTURE_2D,0,a,o.w,o.h,0,b,gl.UNSIGNED_BYTE,src);else gl.texImage2D(gl.TEXTURE_2D,0,a,b,gl.UNSIGNED_BYTE,src);
  if(!o.t||o.mip!=null){const r=o.rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,r);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,r);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)}if(o.mip)gl.generateMipmap(gl.TEXTURE_2D);return t}
// noise that goes on at its sides: soft, soft again, fine as film grain
function lensNoise(){if(LENS.nz)return LENS.nz;const n=256,o=new Uint8Array(n*n*4),R=rng32(77),lay=(ch,oct,f0)=>{const v=new Float32Array(n*n);let a=1,all=0;for(let k=0;k<oct;k++){const m=f0<<k,g=new Float32Array(m*m);for(let i=0;i<m*m;i++)g[i]=R();for(let y=0;y<n;y++){const Y=y/n*m,j=Y|0,fy=Y-j,sy=fy*fy*(3-2*fy),r0=(j%m)*m,r1=((j+1)%m)*m;for(let x=0;x<n;x++){const X=x/n*m,i=X|0,fx=X-i,sx=fx*fx*(3-2*fx),i1=(i+1)%m,p=g[r0+i]+(g[r0+i1]-g[r0+i])*sx,q=g[r1+i]+(g[r1+i1]-g[r1+i])*sx;v[y*n+x]+=a*(p+(q-p)*sy)}}all+=a;a*=.55}for(let i=0;i<n*n;i++)o[i*4+ch]=clamp((v[i]/all-.5)*1.9+.5,0,1)*255};lay(0,4,6);lay(1,4,6);for(let i=0;i<n*n;i++){o[i*4+2]=(R()+R())*127;o[i*4+3]=255}return LENS.nz=lensTex(o,{w:n,h:n,rep:1,mip:1})}
// the second picture of a sheet, on the chip; it's let go of here as soon as it is there
function lensRelief(c){let t=LENS.tex.get(c.key);if(t){t.used=LENS.use;if(t.v===c.v||LENS.fresh>1)return t}if(LENS.fresh>1)return null;let src,w,h;if(c.gc){src=c.gc;w=src.width;h=src.height}else{const a=img(c.name);if(!a.ok)return null;src=a.im;w=a.w;h=a.h}LENS.fresh++;t={t:lensTex(src,{t:t&&t.t,one:1,mip:0}),w,h,used:LENS.use,v:c.v};LENS.tex.set(c.key,t);if(!c.gc)delete ART[c.name];if(LENS.tex.size>30){let o=null;for(const[k,v]of LENS.tex)if(!o||v.used<o[1].used)o=[k,v];if(o&&o[1].used<LENS.use-60){LENS.gl.deleteTexture(o[1].t);LENS.tex.delete(o[0])}}return t}
const lensOff=()=>{LENS.on=0;if(LENS.cv)LENS.cv.style.display='none'};

// ---- a big moment: somebody steps out in front of the table and gets a stage, with lights of their own. k: how far the table has sunk into the dark
function lensStage(c,x,y,s,col,k){if(!LENS.on||c!==LENS.wx||!(k>.01))return;if(k>.4)LENS.caps.length=0;LENS.stage={x,y,s,col,k,a:LENS.sunk??.9};LENS.sunk=null}
// the table goes dark behind it. a: how dark in the end, k: how far. Through the lens it leaves the sheet, so that whoever steps out has an outline of their own
function sink(c,rgb,a,k){if(!(k>0))return;if(LENS.on&&c===LENS.wx){c.save();c.globalCompositeOperation='destination-out';c.globalAlpha=Math.min(1,k);c.fillStyle='#000';c.fillRect(-20,-20,W+40,H+40);c.restore();LENS.sunk=a}else{c.fillStyle=`rgba(${rgb},${a*k})`;c.fillRect(0,0,W,H)}}
// ---- one frame
// how far something that stands on the floor at y moves aside when you tilt the phone: what is near goes one way, what is far the other, the middle stays
const PXAT=y=>LENS.on&&LENS.piv?LENS.tilt[0]*24*(y-LENS.piv)/H:0,PYAT=y=>LENS.on&&LENS.piv?LENS.tilt[1]*8.4*Math.max(0,y-LENS.hz)/H:0;
// draws something together with the ground at y
function tilted(c,y,go){if(!LENS.on)return go();c.save();c.translate(PXAT(y),PYAT(y));go();c.restore()}
// a relic, a shell, a core: its second picture lies in a sheet of cols columns
const thingCap=(c,name,i,cols,x,y,w,base,o={})=>{if(LENS.on&&c===LENS.wx&&c.globalAlpha>.55)lensCap(name,i,cols,matOf(c),[x,y,w,w],base,{key:name,...o})};
// a phone knows how it is held; without that the picture follows your finger a little, and breathes
function lensTilt(){if(RM()){LENS.tilt[0]=LENS.tilt[1]=0;return}const a=LENS.aim,g=LENS.gy,t=NOW/1000;let x=Math.sin(t*.31)*.20,y=Math.sin(t*.23+1)*.16;if(g){x+=g[0];y+=g[1]}else if(V.drag&&V.drag.moved){x+=(V.drag.x/W-.5)*-1.1;y+=(V.drag.y/H-.5)*-.5}a[0]=clamp(x,-1,1);a[1]=clamp(y,-1,1);const k=1-Math.pow(.02,DT);for(let i=0;i<2;i++)LENS.tilt[i]+=(a[i]-LENS.tilt[i])*k}
if(DOM)addEventListener('deviceorientation',e=>{if(e.gamma==null||e.beta==null)return;const p=(screen.orientation&&screen.orientation.angle)||0,q=p===90?[e.beta,-e.gamma]:p===270||p===-90?[-e.beta,e.gamma]:p===180?[-e.gamma,-e.beta]:[e.gamma,e.beta],n=LENS.zero=LENS.zero||q.slice(),wrap=v=>((v+540)%360)-180;for(let i=0;i<2;i++)n[i]+=wrap(q[i]-n[i])*.012;LENS.gy=[clamp(wrap(q[0]-n[0])/16,-1,1),clamp(wrap(q[1]-n[1])/20,-1,1)]},{passive:true});
// what drifts in each arena. count, [sinks, sways, size, drawn out], [twinkle, -, wind, near ones], strength, second colour
const DRIFT={spore:[80,[-10,18,3.0,0],[1.4,0,3,1],.62,'#ffffff'],mist:[46,[-4,14,2.0,0],[.8,0,5,1],.40,'#ffffff'],mote:[90,[-5,13,2.0,0],[1.1,0,4,1],.52,'#ffffff'],ember:[150,[-64,22,2.7,6],[5,0,9,1],1.5,'#ffe09a'],rain:[170,[980,0,1.5,24],[0,0,-34,.5],.26,'#ffffff'],star:[90,[-15,8,2.1,0],[2.3,0,2,1],.72,'#ffffff'],ash:[130,[18,26,2.2,2],[.7,0,26,1],.50,'#ff9a4a'],snow:[130,[30,16,2.4,0],[0,0,8,1],.62,'#ffffff']};
const AWET={sill:.42,sink:.92,pantry:.36,kiln:.40,fuse:.62,cellar:.46,attic:.34,wheel:.38,yard:0,tram:.70,market:.48,works:.40};
function lensFrame(o){const gl=LENS.gl,L=LENS,n=L.on;L.t=RM()?12:(NOW/1000)%3600;/* with less movement clouds, fog and flames stand still */L.use++;L.fresh=0;const cw=L.wv.width,ch=L.wv.height,qd=n>1?.4:.5,hw=cw*qd,hh=ch*qd,qw=cw/4,qh=ch/4;if(L.cv.width!==cw||L.cv.height!==ch){L.cv.width=cw;L.cv.height=ch}
  if(L.cv.style.display!=='block')L.cv.style.display='block';const pr=lensProbe(0);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.DITHER);const nz=lensNoise();
  // the two pictures
  if(L.bgk!==o.bk||L.bgc!==o.bg){L.bt=lensTex(o.bg,{t:L.bt,mip:1});L.bgk=o.bk;L.bgc=o.bg}
  if(L.fw!==cw||L.fh!==ch||!L.ft){if(L.ft)gl.deleteTexture(L.ft);L.ft=lensTex(L.wv,{pre:1});L.fw=cw;L.fh=ch}else{gl.bindTexture(gl.TEXTURE_2D,L.ft);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,L.wv)}
  if(o.fm&&L.flk!==o.fk){L.nt=lensTex(o.fm,{t:L.nt,w:o.fm.width,h:o.fm.height});L.flk=o.fk}
  // which way everything faces
  const G=lensBuf('g',hw,hh,'RGBA8',2);lensInto(G);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);lensUse('gbuf');u2('px',W/G.w,H/G.h);const pm=lensPlates();for(const c of L.caps){const t=lensRelief(c);if(!t||c.still&&!pm)continue;L.unit=0;ut('g',t.t);ut('tC',c.still?pm:L.ft);u1('pl',c.still?c.still-1:0);const z=t.w/c.cols,m=c.m,a=Math.hypot(m[0],m[1])||1,b=Math.hypot(m[2],m[3])||1;u4('C',(c.i%c.cols)*z/t.w,Math.floor(c.i/c.cols)*z*3/t.h,z/t.w,z/t.h);u4('M',m[0],m[1],m[2],m[3]);u2('O',m[4],m[5]);u4('R',...c.r);u4('N',m[0]/a,m[1]/a,m[2]/b,m[3]/b);u3('K',[clamp(c.base/H,0,1),c.glow??1,1.1/z]);u1('fl',c.still?.6:1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  // the same upside down in the wet floor
  const V_=lensBuf('v',hw,hh,'RGBA8');lensInto(V_);gl.clear(gl.COLOR_BUFFER_BIT);if(o.wet>0){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);lensUse('mir');for(const c of[...L.caps.filter(c=>c.still),...L.caps.filter(c=>!c.still)]){const t=L.tex.get(c.key);if(!t||c.mb==null||c.still&&!pm)continue;L.unit=0;ut('g',t.t);ut('tC',c.still?pm:L.ft);u1('pl',c.still?c.still-1:-1);const z=t.w/c.cols,m=c.m;u4('C',(c.i%c.cols)*z/t.w,Math.floor(c.i/c.cols)*z*3/t.h,z/t.w,z/t.h);u4('M',m[0],m[1],m[2],m[3]);u2('O',m[4],m[5]);u4('R',...c.r);u1('K',1.1/z);u3('B',[c.mb,.92,o.u*(c.mh||3)]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}gl.disable(gl.BLEND)}
  // what bends
  const D=lensBuf('d',qw,qh,'RGBA8');lensInto(D);gl.clear(gl.COLOR_BUFFER_BIT);if(L.heat.length||L.waves.length){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);lensUse('bend');ut('tR',nz);for(const h of L.heat){u4('R',h.x,h.y,h.rx,h.ry);u2('W',h.rx,h.ry);u4('K',0,h.a,h.s||0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
    for(const w of L.waves){const u=clamp(w.t/w.l,0,1),e=1-Math.pow(1-u,2.2);u4('R',w.x,w.y,w.r,w.r*(w.sq||1));u2('W',w.r,w.r);u4('K',1,w.a*(1-u)*9,.10+.85*e,.16);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}gl.disable(gl.BLEND)}
  // light
  const LB=lensBuf('l',hw,hh,'RGB10_A2',2);lensInto(LB);lensUse('light');ut('tG0',G.t[0]);ut('tG1',G.t[1]);ut('tN',L.nt||nz);ut('tB',L.bt);ut('tD',D.t[0]);ut('tF',L.ft);ut('tR',nz);ut('tV',V_.t[0]);u2('px',W/LB.w,H/LB.h);const Li=o.lights.slice(0,n>1?8:14),lp=new Float32Array(56),lc=new Float32Array(42),oc=new Float32Array(36);Li.forEach((q,i)=>{lp.set([q.x,q.h,q.y/.56,q.r],i*4);const k=lin3(q.col),a=q.a;lc.set([k[0]*a,k[1]*a,k[2]*a],i*3)});const Oc=o.occ.slice(0,9);Oc.forEach((q,i)=>oc.set([q.x,q.y/.56,q.r,q.h],i*4));gl.uniform4fv(U(L.now,'lp[0]'),lp);gl.uniform3fv(U(L.now,'lc[0]'),lc);gl.uniform4fv(U(L.now,'oc[0]'),oc);ui('nL',Li.length);ui('nO',Oc.length);ui('nS',n>1?3:6);
  u1('E',o.e);u1('U',o.u);u1('wet',o.wet);u1('rain',o.rain?1:0);u4('sun',o.sun.x,o.sun.y,o.sun.r,o.sun.a);const sc=lin3(o.sunC);u3('sunC',sc);u3('amb',o.amb);lensDraw3();
  // light in the air
  const A0=lensBuf('a0',qw,qh,'RGB10_A2'),A1=lensBuf('a1',qw,qh,'RGB10_A2'),A2=lensBuf('a2',qw,qh,'RGB10_A2'),mg=o.mg,Z=[mg,mg,W+mg*2,H+mg*2];lensInto(A0);lensUse('sky');ut('tB',L.bt);ut('tF',L.ft);u2('px',W/A0.w,H/A0.h);u4('Z',...Z);u1('E',o.e);lensDraw3();
  for(const[a,b,k]of[[A0,A1,.112],[A1,A0,.0145]]){lensInto(b);lensUse('rays');ut('t',a.t[0]);u2('px',W/a.w,H/a.h);u2('C',o.sun.x,o.sun.y);u1('k',k);lensDraw3()}
  lensInto(A2);lensUse('mist');ut('tA',A0.t[0]);ut('tR',nz);ut('tL0',LB.t[0]);u2('px',W/A2.w,H/A2.h);u4('K',o.fog,o.ray*(1+.35*L.beat),0,0);u3('fc',o.fogC);u1('E',o.e);lensDraw3();
  // the glow of whatever is brighter than the screen
  const look=(k,b,dp)=>{lensInto(b);lensUse(k);ut('tB',L.bt);ut('tF',L.ft);ut('tG0',G.t[0]);ut('tG1',G.t[1]);ut('tL0',LB.t[0]);ut('tL1',LB.t[1]);ut('tD',D.t[0]);ut('tA',A2.t[0]);if(k==='pic'){ut('tM',L.B.v1.t[0]);ut('tR',nz);ut('tK',o.sk||nz);u1('skK',o.sk?1:0);u1('bolt',o.bolt||0);u1('beat',L.beat)}u2('px',W/(b?b.w:cw),H/(b?b.h:ch));u4('Z',...Z);u1('E',o.e);u1('U',o.u);u1('DP',dp);u1('ex',o.ex);u1('dof',o.dof||0);u1('cine',o.cine||0);u1('flash',o.flash||0);u1('skyOn',o.sky??.55);u1('dk',o.dk||0);u1('sg',o.sg||0);u4('dm',...(o.dm||[0,0,1,0]));u4('bd',...(L.band||[0,0,0,0]));u4('tl',L.tilt[0]*24,L.tilt[1]*24,o.piv,0);u4('sun',o.sun.x,o.sun.y,o.sun.r,o.sun.a);u3('sunC',sc);u3('fogC',o.fogC);u3('sh',o.sh);u3('hi',o.hi);u4('gr',o.sat,o.con,o.grain,o.bloom);u4('fog',0,0,0,o.vig);u2('shk',L.sh[0],L.sh[1]);const K=L.cam;u4('cam',K.x,K.y,1/K.z,0);lensDraw3()};
  const M=[lensBuf('m0',cw/2,ch/2,'RGB10_A2')];look('half',M[0],1);
  const motes=dp=>{gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);const sz=dp<0?1:1.5;const w=o.air&&DRIFT[o.air[0]];if(w&&!RM()&&dp<0){lensUse('air');ut('tG1',G.t[1]);u2('px',W/cw,H/ch);u1('DP',dp);u1('sizeK',1);u1('round_',w[1][3]?0:1);u1('E',o.e);u4('A',...w[1]);u4('B',...w[2]);u4('C',w[3]*(o.airK??1),0,0,0);u4('lim',...o.lim);u3('c0',lin3(o.air[1]).map(Math.sqrt));u3('c1',lin3(blend(o.air[1],w[4],.6)).map(Math.sqrt));gl.drawArrays(gl.TRIANGLES,0,6*Math.round(w[0]*(n>1?.6:1)*Math.sqrt(W*H/329000)))}
    if(L.bursts.length){lensUse('burst');u1('DP',dp);u1('sizeK',sz);for(const b of L.bursts){u4('A',b.x,b.y,b.t,0);u4('B',b.an,b.sp,b.v,b.g);u4('C',b.fl||0,b.l,b.r,b.s);u1('seed',b.seed);u3('c0',lin3(b.c[0]).map(Math.sqrt));u3('c1',lin3(b.c[1]||'#ffffff').map(Math.sqrt));gl.drawArrays(gl.TRIANGLES,0,6*b.n)}}gl.disable(gl.BLEND)};
  motes(1);for(let i=1;i<6;i++){const a=M[i-1],b=M[i]=lensBuf('m'+i,cw/2/(1<<i),ch/2/(1<<i),'RGB10_A2');lensInto(b);lensUse('down');ut('t',a.t[0]);u2('px',1/b.w,1/b.h);lensDraw3()}
  let up=M[5];for(let i=4;i>0;i--){const b=lensBuf('v'+i,M[i].w,M[i].h,'RGB10_A2');lensInto(b);lensUse('up');ut('t',up.t[0]);ut('s',M[i].t[0]);u2('px',1/b.w,1/b.h);u2('e',.5/up.w,.5/up.h);u1('k',.86);lensDraw3();up=b}
  look('pic',null,-1);motes(-1);gl.bindTexture(gl.TEXTURE_2D,null);L.caps.length=0;L.heat.length=0;L.band=null;L.piv=o.piv;L.hz=o.e;if(pr)lensProbe(1)}
// how fast is this chip? A few of the first frames are timed to the end: slow ones get the lighter lens (fewer lights, a coarser picture under sharp numbers), very slow ones the page's own light. pace() has the last word, in a duel
function lensProbe(end){const L=LENS,gl=L.gl;if(!end&&(SET.lb!=null||SET.lqm||L.soft))return 0;if(!end&&++L.pr<80)return 0;/* not while everything is still being unpacked */gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,L.px4);const t=performance.now();if(!end){L.p0=t;return 1}if(L.fresh)return 0;L.ps.push(t-L.p0);if(L.ps.length<9)return 0;const m=L.ps.sort((a,b)=>a-b)[4];SET.lb=Math.round(m*10)/10;if(m>12)SET.ln=2;if(m>34)SET.lq=2;L.ps=[];saveSet();return 0}
LENS.pr=0;LENS.ps=[];LENS.px4=new Uint8Array(4);
// what the sky is made of, laid out as it lies on this screen (s_*.webp, skyMap() in tools/arenas.py): how near, what burns, where clouds are
function lensSky(kd,e){const L=LENS,k=LK()+kd+W+'x'+H+'|'+Math.round(e);if(L.skk===k)return L.skt;const b=img('b_'+LK()+'_'+kd),a=img('s_'+LK()+'_'+kd);if(!a.ok||!b.ok)return null;const ie=Math.round(b.h*(ARENA[kd]||1)),z=Math.max(W/b.w,e/ie),sw=W/z,sh=Math.min(e/z,ie),f=a.w/b.w,g=a.h/ie,c=mkCanvas(Math.ceil(W*.8),Math.max(2,Math.ceil(e*.8))),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(a.im,(b.w-sw)/2*f,Math.max(0,ie-sh)*g,sw*f,sh*g,0,0,c.width,c.height);L.skt=lensTex(c,{t:L.skt,mip:0});L.skk=k;return L.skt}
// far lightning, where an arena has it: two soft beats now and then, never more
function farBolt(){if(RM()||LK()!=='fuse'&&LK()!=='yard')return 0;const t=NOW/1000,n=Math.floor(t/11),r=(Math.sin(n*127.1)*43758.5453%1+1)%1,u=(t/11-n)*11-2-r*6;return u<0||u>1.1?0:Math.max(Math.exp(-u*7)*.7*(u>.0),u>.32?Math.exp(-(u-.32)*5):0)}
// sparks that the chip throws: many more than the page could, they bounce, and each lot of them lights the floor for a moment. False when the page has to do it
function lensBurst(x,y,cols,n,o={}){if(!LENS.on)return false;if(LENS.bursts.length>15)LENS.bursts.shift();const up=(o.g??900)<0;LENS.bursts.push({x,y,t:0,an:o.a??-1.571,sp:Math.min(6.283,o.sp??6.283),v:(o.v||230)*1.15,g:up?-60:(o.g??900)*.85,fl:o.floor||0,l:(o.l||.7)*1.35,r:o.r||10,s:(o.s||5)*.62,n:Math.min(190,Math.round(n*(LENS.on>1?1.8:3.4))),c:cols.length>1?[cols[0],cols[1]]:[cols[0],blend(cols[0],'#ffffff',.7)],seed:(Math.random()*900|0)*7});return true}
// a ring of force runs through the picture and over the wet floor
function lensWave(x,y,r,a=1,l=.55,sq=.6){if(!LENS.on||RM())return;if(LENS.waves.length>5)LENS.waves.shift();LENS.waves.push({x,y,r,a,l,sq,t:0})}
// how hard the music beats right now, 0 to 1, against how loud it has been lately: fires and the ring of the sun go with it. Without music, or with less movement, everything burns evenly
let EARS=null;function hear(){const L=LENS,k=Math.min(1,DT*5);if(!AU.ear||!AU.on||RM()||AU.ctx.state!=='running'||(SET.mus??.6)<.03){L.beat+=(0-L.beat)*k;return}const b=EARS=EARS||new Uint8Array(AU.ear.frequencyBinCount);AU.ear.getByteFrequencyData(b);let e=0;for(let i=1;i<9;i++)e+=b[i];e/=8*255;L.loud+=(e-L.loud)*Math.min(1,DT*.9);const v=clamp((e-L.loud)*6,0,1);L.beat=v>L.beat?v:L.beat+(v-L.beat)*k}
LENS.beat=LENS.loud=0;
const lensStep=()=>{if(LENS.on)hear();const d=DT*Math.max(1,(V.speed||1)*.8)*(V.slow||1);for(const L of[LENS.waves,LENS.bursts])for(let i=L.length-1;i>=0;i--){L[i].t+=d;if(L[i].t>L[i].l*(L===LENS.bursts?1.3:1))L.splice(i,1)}LENS.ex+=(0-LENS.ex)*(1-Math.pow(.10,DT));const K=LENS.cam;K.v+=(-(K.z-1)*190-K.v*15)*Math.min(DT,.033);K.z=clamp(K.z+K.v*Math.min(DT,.033),.985,1.09);lensTilt()};
// the camera leans in where something lands, the eye closes a little after a flash
function lensPunch(x,y,n){if(!LENS.on||RM())return;const K=LENS.cam;K.x=x;K.y=y;K.v+=n*.55;LENS.ex=Math.min(1,LENS.ex+n*.7)}
// what a duel gives the lens
const fogOf=()=>{const L=LOOK[LK()]||LOOK.sill;return lin3(blend(L.sky[1],sunCol(),.45))};
const GRADES={sill:['#06141a','#fff6c0'],sink:['#0a0c26','#e8fbff'],pantry:['#12061c','#ffe0c0'],kiln:['#080a1c','#ffe6b8'],fuse:['#060c20','#fff2c8'],cellar:['#0a0c1c','#fff4e4'],attic:['#04081e','#ffe8ff'],wheel:['#0a0616','#ffe8c0'],yard:['#08101e','#fff0cc'],tram:['#080a1e','#fff6dc'],market:['#0a0820','#ffe6c8'],works:['#10203c','#fff8ec']};
function lensLook(k){const A=AIR[k]||AIR.sill,g=GRADES[k]||GRADES.sill;return{sunC:sunCol(),amb:lin3(blend((LOOK[k]||LOOK.sill).a,'#000000',.4)).map(v=>v*.10),fogC:fogOf(),fog:A[2]*1.15,ray:A[3]*1.8,wet:AWET[k]??.4,rain:A[0]==='rain',air:A,sh:hexRGB(g[0]).map(v=>v/255*1.6),hi:hexRGB(g[1]).map(v=>v/255),sat:1.06,con:.10,grain:.030,bloom:.85,vig:.42}}
const flick=(i,t)=>.26*LENS.beat+.86+.10*Math.sin(t*7.3+i*2.1)+.06*Math.sin(t*17.1+i*5.3)+.05*Math.sin(t*31.7+i);
// the altars stand in the background, but the light has to know how they are made
function altarCaps(){const g=GFX.th&&GFX.th.plateA;if(!g||!LENS.on)return;for(let s=1;s>=0;s--)for(let l=0;l<3;l++){if(isGap(l))continue;const p=plateAt(s,l),t=thingAt(s?'plateB':'plateA');if(!t)continue;const Z=Q.S*.98/t[2].u,y=p.y+Q.S*.98*.10;lensCap('g_things',t[2].i,5,[1,0,0,1,p.x+LENS.sh[0]+PXAT(p.y),y+LENS.sh[1]+PYAT(p.y)],[-t[2].gx*Z,-t[2].gy*Z,Z,Z],p.y+Q.S*.30,{key:'g_things',glow:.5,still:s?2:1,mb:p.y+Q.S*.40,mh:1})}}
// the outlines of both altars, side by side
function lensPlates(){if(LENS.pm)return LENS.pm;const a=thingAt('plateA'),b=thingAt('plateB'),im=img('things');if(!a||!b||!im.ok)return null;const c=mkCanvas(320,160),x=c.getContext('2d');x.imageSmoothingQuality='high';[a,b].forEach((t,i)=>x.drawImage(im.im,t[0],t[1],320,320,i*160,0,160,160));return LENS.pm=lensTex(c,{mip:0})}
// the floor's map for the chip: under the altars it is black glass
function lensFloor(M){if(M.im)return M.im;const d=new Uint8Array(M.d);for(let s=0;s<2;s++)for(let l=0;l<3;l++){const p=plateAt(s,l),a=Q.S*.72,b=Q.S*.36,y0=Math.max(0,Math.floor(p.y-b-M.e)),y1=Math.min(M.h-1,Math.ceil(p.y+b-M.e));for(let y=y0;y<=y1;y++){const v=(y+M.e-p.y)/b,k=1-v*v;if(k<=0)continue;const w=Math.sqrt(k)*a;for(let x=Math.max(0,Math.ceil(p.x-w));x<=Math.min(M.w-1,p.x+w);x++){const i=(y*M.w+x)*4;d[i]=d[i+1]=128;d[i+2]=205}}}d.width=M.w;d.height=M.h;return M.im=d}
function lensDuel(lb){const S=Q.S,t=NOW/1000,Li=[],still=V.still,s=sunAt(),calm=RM();
  // whatever flashes comes first: only the first six throw shadows
  for(const f of V.flares||[]){const u=f.t/f.l,a=f.a*(u<.12?u/.12:Math.pow(1-(u-.12)/.88,1.6));if(a>.02)Li.push({x:f.x,y:f.y,h:f.r*.34,r:f.r*1.9,col:f.col,a:a*5.2})}
  for(const f of V.fly.slice(0,3)){if(f.t<0)continue;const u=Math.min(1,f.t/f.d);Li.push({x:mix(f.x0,f.x1,u),y:mix(f.y0,f.y1,u)+S*.5,h:S*.7+Math.sin(u*3.14)*f.h,r:S*3.4,col:f.c,a:1.5})}
  for(const d of V.decals||[])if(d.h>.3)Li.push({x:d.x,y:d.y+4,h:S*.35,r:S*2.6*d.k,col:d.c,a:1.5*(d.h-.3)*flick(d.id,t)});
  if(V.drag&&V.drag.moved){const h=V.drag.h;Li.push({x:h.x,y:Math.min(h.y,Q.row[0]+S*.5),h:S*1.1,r:S*3.6,col:isTool(h.c)?RELC:colsOf(h.c.m?{parts:h.c.m}:{parts:[h.c.c]})[0],a:1.6})}
  tableLights().forEach((q,i)=>Li.push({x:q.x,y:q.y,h:q.z*.8,r:q.r*1.5,col:q.col,a:q.a*2.3*(calm?1:flick(i,t))}));
  const occ=[];for(const f of V.fig.values()){if(f.dead||f.a<.4||f.s==null)continue;const k=S*f.k*sizeFor(f.sp);occ.push({x:f.x,y:f.y,r:k*.52,h:k*(f.cloth?1.5:2.0)+f.hop})}for(const s of[1]){const P=V.pots[s],q=Q.pot[s];if(P.img&&!P.gone&&q.y>V.fm?.e)occ.push({x:q.x,y:q.y,r:q.h*.30,h:q.h})}
  // air shimmers over whatever burns
  if(!calm)for(const f of V.fig.values()){if(f.dead||f.a<.5||f.s==null||f.cloth)continue;const hot=f.cr&&f.cr.parts.some(p=>CR[bare(p)]&&CR[bare(p)].f==='ember');if(hot){const k=S*f.k*sizeFor(f.sp);LENS.heat.push({x:f.x,y:f.y-k*2.0-f.hop,rx:k*1.25,ry:k*1.35,a:.9,s:f.id%7*.13})}}for(const q of V.fx)if(q.k==='column')LENS.heat.push({x:q.x,y:q.y-q.h*.5,rx:q.r*.8,ry:q.h*.7,a:1.6*(1-clamp(q.t/q.l,0,1)),s:.4});
  // the stage of a big moment: a cold key from the front, its own colour from behind on both sides, fire at its feet, a sun behind its head
  const sg=LENS.stage,q=sg?clamp((sg.k-.4)/.6,0,1):0;LENS.stage=null;let O={};if(sg&&q<=0)for(const l of Li)l.a*=1-sg.k/.4;if(q>0){const s=sg.s,c=sg.col;Li.length=0;occ.length=0;Li.push({x:sg.x-s*1.5,y:sg.y+s*1.2,h:s*2.6,r:s*6.8,col:'#fff0e2',a:.85*q},{x:sg.x+s*1.8,y:sg.y-s*.5,h:s*1.8,r:s*5.6,col:c,a:1.7*q*(calm?1:flick(1,t))},{x:sg.x-s*2,y:sg.y-s*.6,h:s*.9,r:s*5.2,col:blend(c,'#6a7cff',.35),a:1.0*q},{x:sg.x,y:sg.y+s*.5,h:s*.25,r:s*3.4,col:c,a:.55*q*(calm?1:flick(2,t))});O={u:s*.9,sg:1,sun:{x:sg.x,y:sg.y-s*1.15,r:s*.7,a:.75*q+.1},sunC:blend(c,'#ffffff',.35),bloom:.62,vig:.5}}
  const L=lensLook(LK()),low=clamp(1-(V.pots[0].sv||1)/(V.pots[0].max||1),0,1),tense=clamp((low-.55)/.4,0,1);
  lensFrame({...L,sk:lensSky(Q.port?'p':'h',Q.edge),bolt:farBolt(),bg:lb.b,bk:still?V.stills:'b'+(V.bgN||0),mg:BGM,e:Q.edge,u:S,piv:Q.mid,fm:V.fm&&lensFloor(V.fm),fk:V.fm&&V.fm.k,lights:Li,occ,sun:{x:s.x,y:s.y,r:s.r,a:1},lim:[0,0,Q.port?W:Q.hand.x-Q.strip.w*.5,Q.port?Q.hand.y-Q.hand.w*.5:H],airK:V.phase==='slam'?.55:1,ex:1-LENS.ex*.32,sat:L.sat-.30*tense,vig:L.vig+.35*tense,dof:.30,cine:0,dk:sg&&!V.boss?sg.a*sg.k:0,dm:[W/2,Q.mid,Math.max(W,H)*.62,Math.min(1,(V.dim||0)*1.15)],...O})}

// and the start screen
function lensHome(b,L){const S=stageS(),t=NOW/1000,s=sunAt(),calm=RM(),Li=[],occ=[];for(const e of L){if(!e.on)continue;const col=e.w.me?meCol(e.w.parts[0]):partCol(e.w.parts[0]);Li.push({x:e.x,y:e.y+e.s*.3,h:e.s*.8+e.w.hop*e.s,r:e.s*3.4,col,a:1.35*(calm?1:flick(e.w.id,t))});occ.push({x:e.x,y:e.y,r:e.s*.50,h:e.s*2});if(!calm&&e.w.parts.some(p=>CR[bare(p)]&&CR[bare(p)].f==='ember'))LENS.heat.push({x:e.x,y:e.y-e.s*2,rx:e.s*1.2,ry:e.s*1.3,a:.8,s:e.w.id*.17})}
  const K=lensLook(V.homeK),top=V.menuTop||H*.7;LENS.sh=[0,0];lensFrame({...K,sk:lensSky(Q.port?'u':'v',V.homeE),bolt:farBolt(),bg:b.c,bk:'h'+b.n,mg:0,e:V.homeE,u:S,piv:V.stageY+S*1.6,fm:V.fmM&&(V.fmM.im||(V.fmM.im=Object.assign(new Uint8Array(V.fmM.d),{width:V.fmM.w,height:V.fmM.h}))),fk:V.fmM&&'h'+V.fmM.k,lights:Li,occ,sun:{x:s.x,y:s.y,r:s.r,a:1},lim:[0,0,Q.port?W:W*.62,Q.port?top:H],airK:1,ex:.94,sky:.10,ray:K.ray*.62,fog:K.fog*.8,bloom:.62,dof:.12,cine:0})}
