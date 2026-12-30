// ---------- a card you can turn in the light ----------
// The big card on a card's page is no picture but a small window: the creature stands before its frame and breathes, the wall lies behind it, a lamp follows your finger (or the way you hold the phone),
// metal and foil answer it. Three layers from cardArt(), the creature's frames and its second picture (g_*.webp), put together by a program of its own on a small canvas over the plain card.
// Without WebGL 2, or when the light is turned down, the plain card stays and only leans after your finger.
const LC={gl:null,cv:null,z:null,k:'',want:null,t:[0,0],a:[0,0],p:null,poke:0,ok:0};
const LCF=`#version 300 es
precision highp float;precision mediump sampler2D;uniform sampler2D tB,tT,tF,tG;uniform vec4 Q,C;uniform vec3 R;uniform vec2 px,S,t;uniform float T,foil,cut,by;uniform vec3 L,col,kc;out vec4 o;
// how far inside a plate with cut corners
float box(vec2 p,vec2 a,vec2 b,float c){vec2 q=min(p-a,b-p),m=abs(p-(a+b)*.5),s=(b-a)*.5;return min(min(q.x,q.y),(s.x+s.y-c-m.x-m.y)*.7071);}
vec4 rel(vec2 u){u=clamp(u,.004,.996);vec2 c=C.xy+u*C.zw,h=C.xy+vec2(0,C.w*2.)+u*C.zw*.5;return vec4(texture(tG,c).r*2.-1.,1.-texture(tG,c+vec2(0,C.w)).r*2.,texture(tG,h).r,texture(tG,h+vec2(C.z*.5,0)).r);}
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){vec2 p=vec2(gl_FragCoord.x,S.y/px.y-gl_FragCoord.y)*px,a=vec2(Q.z),b=a+Q.xy;float d=box(p,a,b,cut),ins=smoothstep(-.4,.4,d),above=smoothstep(by+.5,by-.5,p.y),win=smoothstep(Q.w-.5,Q.w+.5,d)*above;float w=Q.x;vec3 c2=col*col,k2=kc*kc;
 // the wall lies behind: it slides the other way
 vec2 wc=vec2(a.x+w*.5,(a.y+by)*.5),wp=wc+(p-wc)*.90+t*w*.044;vec4 B=mix(texture(tB,p/S),texture(tB,wp/S),win);vec3 c=B.rgb/max(B.a,.004);c*=c;float A=B.a;
 // the creature stands before it, and what is nearer on it slides further
 vec2 sh=t*w*.030,u=(p-sh-R.xy)/R.z;vec4 F=vec4(0),g=vec4(0);float gw=0.;
 vec3 lp=vec3(L.xy,L.z);vec2 out_=(p-lp.xy)/max(length(p-lp.xy),1.);
 if(u.x>-.1&&u.x<1.1&&u.y>-.1&&u.y<1.1){float d0=rel(u).w;vec2 e=t*w*.085/R.z;vec2 v=u-e*((d0>.04?d0:.5)-.5);float d1=rel(v).w;v=u-e*(mix(d0,d1,.6)-.5);if(v.x>0.&&v.x<1.&&v.y>0.&&v.y<1.){F=texture(tF,v);g=rel(v);vec2 gu=C.xy+vec2(0,C.w*2.5)+clamp(v,.004,.996)*C.zw*.5;gw=texture(tG,gu).r;}}
 F*=above;
 float pool=exp(-dot(p-lp.xy,p-lp.xy)/(w*w*.22));
 // its shadow on the wall, thrown by the lamp, and its glow on it
 vec2 su=(p-out_*w*.055-sh-R.xy)/R.z;float sa=textureLod(tF,clamp(su,0.,1.),4.2).a*step(0.,su.x)*step(su.x,1.)*step(0.,su.y)*step(su.y,1.);vec3 halo=textureLod(tF,clamp(u,0.,1.),5.5).rgb;
 vec3 wall=c*(.72+1.25*pool)*(1.-.66*sa)+halo*halo*c2*.55+c2*pool*.035;
 // the frame: a raised edge of metal, brushed, with foil on whatever is rare
 vec2 h=vec2(.7,0);vec2 gd=vec2(box(p+h.xy,a,b,cut)-box(p-h.xy,a,b,cut),box(p+h.yx,a,b,cut)-box(p-h.yx,a,b,cut))/1.4;float r=d/Q.w,sl=1.-smoothstep(.20,.42,r)-smoothstep(.62,.86,r);vec3 N=normalize(vec3(-gd*sl*.95+vec2(0.,(h1(floor(p.x*2.7)*.13+floor(d*3.))-.5)*.10),1.)),l=normalize(lp-vec3(p,0.)),H=normalize(l+vec3(0,0,1));
 float nh=max(dot(N,H),0.),sp=pow(nh,34.)*1.15+pow(nh,7.)*.16;vec3 ir=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+dot(p/w,vec2(1.35,.85))+dot(t,vec2(.85,.60))+.06*sin(p.y/w*19.)));
 vec3 fr=c*(.62+.75*max(dot(N,l),0.)+.9*pool)+(k2*.75+.25)*sp*(.35+pool)+ir*foil*(.05+.34*pool*pow(nh,5.));wall+=ir*foil*pool*.045;c=mix(fr,wall,win);
 // embers in the window
 for(int i=0;i<9;i++){float f=float(i),q=fract(T*(.05+.05*h1(f+.3))+h1(f*1.7));vec2 m=vec2(a.x+w*(.08+.84*h1(f*3.1))+sin(T*(.5+h1(f))+f)*w*.035+t.x*w*.10*(h1(f*5.)-.3),mix(by,a.y,q));float e=length(p-m)/(w*(.006+.009*h1(f*2.3)));c+=(c2*.7+.3)*exp(-e*e)*sin(q*3.1416)*1.1*win;}
 if(F.a>.004){vec3 f=F.rgb/F.a;f*=f;vec3 n=vec3(g.xy,0.);n.z=sqrt(max(.03,1.-dot(n.xy,n.xy)));vec3 P=vec3(p,(g.w-.5)*w*.45),q=normalize(lp-P),J=normalize(q+vec3(0,0,1));float ro=max(1.-g.z*.94,.10),al=ro*ro;al*=al;float z=max(dot(n,J),0.),D=z*z*(al-1.)+1.,s=min(al/(3.1416*D*D),14.)*(.035+.34*g.z*g.z);
  float df=max((dot(n,q)+.18)/1.18,0.);f=f*(.58+1.15*df)*(1.+gw*gw*(.95+.22*sin(T*2.7)))+s*max(dot(n,q),0.)*vec3(1.,.96,.90)*.62;f+=c2*pow(1.-n.z,2.7)*max(dot(n.xy,out_),0.)*1.35;f+=ir*foil*s*.05;c=mix(c,f,F.a);A=max(A,F.a);}
 // glass over all of it: two bands of light that run across when you turn it
 float gq=dot(p-(a+b)*.5,vec2(.86,-.51))+t.x*w*1.15-t.y*w*.35;float gl=(exp(-pow(gq/(w*.12),2.))*.045+exp(-pow((gq-w*.21)/(w*.030),2.))*.035)*ins;
 vec4 W=texture(tT,p/S);vec3 k=sqrt(max(c,0.))*A;k=W.rgb+k*(1.-W.a);A=W.a+A*(1.-W.a);k+=gl*(1.-.4*W.a);o=vec4(min(k,vec3(A)),A);}`;
function liveCard(c,w){c=typeof c==='string'?cardFrom(c)||card(c):c;LC.want={c,w,k:JSON.stringify([c,w])};return`<live-card data-a="lcpoke" style="width:${w}px;height:${w*1.36}px">${cd(c,w,{full:1})}</live-card>`}
function cardPoke(){if(NOW-LC.poke<500)return;LC.poke=NOW;sfx(LC.fam?CR[LC.fam].f:'drop');buzz(14)}
// the machine is made once and goes from card to card
function cardGL(){if(LC.gl||LC.no)return LC.gl;try{const e=document.createElement('canvas');e.className='cdl';const gl=e.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:!window.__lens});if(!gl){LC.no=1;return null}
  const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,FULL],[gl.FRAGMENT_SHADER,LCF]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h)}gl.linkProgram(p);LC.par=gl.getExtension('KHR_parallel_shader_compile');LC.P=p;LC.U={};LC.ok=0;gl.bindVertexArray(gl.createVertexArray());e.addEventListener('webglcontextlost',q=>{q.preventDefault();LC.gl=null;LC.no=1;cardOff()});LC.cv=e;return LC.gl=gl}catch(e){LC.no=1;return null}}
function cardTex(i,src,o={}){const gl=LC.gl,t=LC.T[i]||(LC.T[i]=gl.createTexture());gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!o.one);const[a,b]=o.one?[gl.R8,gl.RED]:[gl.RGBA,gl.RGBA];gl.texImage2D(gl.TEXTURE_2D,0,a,b,gl.UNSIGNED_BYTE,src);for(const[p,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,o.mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,v);if(o.mip)gl.generateMipmap(gl.TEXTURE_2D)}
const gotOf=f=>f&&f.any?JSON.stringify(f.got):'';
function cardOff(){if(LC.cv&&LC.cv.parentNode)LC.cv.remove();if(LC.z)LC.z.classList.remove('on');LC.on=0;LC.has=null}
// everything this card needs on the chip; false while something is still on its way
function cardLoad(){const{c,w}=LC.want,r=Math.min(3,RAT()),old=DPR;DPR=r;const a=cardArt(c,w,0,'back'),b=cardArt(c,w,0,'top');DPR=old;if(!a.ok||!a.at)return false;const tool=isTool(c),f=a.f,F=[],put=(q,i)=>{const n=q.N,k=mkCanvas(512,512),x=k.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(q.im,q.sx,q.sy,n,n,0,0,512,512);cardTex(4+i,k,{mip:1});F.push(q)};
  let g;if(tool){const i=TK.indexOf(c.c),t=img('tools'),s=img('g_tools');if(!t.ok||!s.ok)return false;put({im:t.im,sx:(i%6)*240,sy:Math.floor(i/6)*240,N:240},0);g={im:s.im,w:s.w,h:s.h,cols:6,i:[i]}}
  else{const q=figSrc(f,'i0');if(!q)return false;if(q.gs){const s=img(q.gs);if(!s.ok)return false;g={im:s.im,w:s.w,h:s.h,cols:q.gn}}else if(q.gc)g={im:q.gc,w:q.gc.width,h:q.gc.height,cols:q.gn};else return false;const L=RM()?['i0']:['i0','i1','i3','hit'];L.forEach((n,i)=>put(figSrc(f,n)||q,i));g.i=F.map(q=>q.i)}
  cardTex(0,a.c);cardTex(1,b.c);cardTex(2,g.im,{one:1});const e=LC.cv;e.width=a.c.width;e.height=a.c.height;e.style.cssText=`width:${w*1.32}px;height:${w*1.68}px;margin:${-w*.16}px`;LC.has={a,g,w,n:F.length,got:gotOf(f)};LC.fam=tool?null:(c.m||[c.c])[0];return true}
function cardStep(){const S=$('sheet');let z=LC.want&&!S.hidden?LC.z&&LC.z.isConnected?LC.z:S.querySelector('live-card'):null;if(!z){if(LC.z){cardOff();LC.z=null;LC.k=''}return}
  if(z!==LC.z||LC.k!==LC.want.k){if(z===LC.z){z.innerHTML=cd(LC.want.c,LC.want.w,{full:1});paintOne(z.firstChild)}cardOff();LC.z=z;LC.k=LC.want.k;LC.t0=NOW;LC.t=[0,0];LC.p=null;
    if(!z.lc){z.lc=1;const m=e=>{const b=z.getBoundingClientRect();LC.p=[clamp((e.clientX-b.left)/b.width*2-1,-1.3,1.3),clamp((e.clientY-b.top)/b.height*2-1,-1.3,1.3)];LC.pt=NOW};z.addEventListener('pointerdown',m);z.addEventListener('pointermove',m);for(const n of['pointerup','pointercancel','pointerleave'])z.addEventListener(n,()=>{LC.p=null})}}
  if(!LQ())return;
  // where it leans: after your finger, after the way the phone is held, and a little by itself
  const T=NOW/1000,A=LC.a,g=LENS.gy;let x=RM()?0:Math.sin(T*.62)*.42,y=RM()?0:Math.sin(T*.47+1)*.30;if(g&&!RM()){x+=g[0]*1.1;y+=g[1]*.8}if(LC.p){x=LC.p[0];y=LC.p[1]}A[0]=clamp(x,-1,1);A[1]=clamp(y,-1,1);const k=1-Math.pow(.004,DT);for(let i=0;i<2;i++)LC.t[i]+=(A[i]-LC.t[i])*k;const[tx,ty]=LC.t,pk=clamp((NOW-LC.poke)/420,0,1);
  z.style.transform=`perspective(${Math.round(LC.want.w*4.5)}px) rotateY(${(tx*13).toFixed(2)}deg) rotateX(${(-ty*10).toFixed(2)}deg)${pk<1?` scale(${(1+.06*Math.sin(pk*3.1416)).toFixed(3)})`:''}`;
  if(LQ()<3||!cardGL())return;const gl=LC.gl,P=LC.P;if(!LC.ok){if(LC.par&&!gl.getProgramParameter(P,LC.par.COMPLETION_STATUS_KHR))return;if(!gl.getProgramParameter(P,gl.LINK_STATUS)){LC.why=gl.getProgramInfoLog(P)||gl.getAttachedShaders(P).map(s=>gl.getShaderInfoLog(s)).join();LC.no=1;LC.gl=null;return}LC.ok=1;LC.T=[]}
  if(!LC.has){if(NOW-(LC.lt||0)<90)return;LC.lt=NOW;if(!cardLoad())return}const h=LC.has,a=h.a,w=h.w,U=(n)=>LC.U[n]===undefined?LC.U[n]=gl.getUniformLocation(P,n):LC.U[n];
  const n=(T*5.3|0)%8,fr=pk<1&&h.n>3?3:h.n>2?[0,0,1,1,0,0,2,2][n]:0,i=h.g.i[fr],cw=1/h.g.cols,cellH=(h.g.w/h.g.cols)/h.g.h;gl.viewport(0,0,LC.cv.width,LC.cv.height);gl.useProgram(P);for(const[q,j]of[['tB',0],['tT',1],['tG',2],['tF',4+fr]]){const m=['tB','tT','tG','tF'].indexOf(q);gl.activeTexture(gl.TEXTURE0+m);gl.bindTexture(gl.TEXTURE_2D,LC.T[j]);gl.uniform1i(U(q),m)}
  const sw=w*1.32,sh=w*1.68;gl.uniform2f(U('S'),sw,sh);gl.uniform2f(U('px'),sw/LC.cv.width,sh/LC.cv.height);gl.uniform4f(U('Q'),w,w*1.36,a.pad,a.m);gl.uniform3f(U('R'),a.at[0]+a.pad,a.at[1]+a.pad,a.at[2]);gl.uniform4f(U('C'),(i%h.g.cols)*cw,Math.floor(i/h.g.cols)*cellH*3,cw,cellH);gl.uniform2f(U('t'),tx,ty);gl.uniform1f(U('T'),T%900);gl.uniform1f(U('foil'),a.kd.includes('apex')?1:a.kd.includes('forged')?.75:a.kd.includes('relic')?.45:.10);gl.uniform1f(U('cut'),a.cut);gl.uniform1f(U('by'),a.by+a.pad);
  gl.uniform3f(U('L'),a.pad+w*(.5+tx*.55),a.pad+w*(.52+ty*.62),w*.52);gl.uniform3f(U('col'),...hexRGB(a.col).map(v=>v/255));gl.uniform3f(U('kc'),...hexRGB(a.M[1].slice(0,7)).map(v=>v/255));gl.drawArrays(gl.TRIANGLES,0,3);
  if(!LC.on){LC.on=1;z.appendChild(LC.cv);z.classList.add('on')}
  // a forged one may still be getting its other frames
  if(h.n>1&&gotOf(a.f)!==h.got)LC.has=null}
