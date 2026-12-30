// ---------- sound ----------
// Every effect is worked out here once, as a short sample: iron, stone, crystal, throats, horns, lightning. Music comes from www/music.
const AU={ctx:null,buf:{},raw:{},on:false,playing:0};
const SR=32000;
function smp(sec,fn){const n=Math.floor(sec*SR),a=new Float32Array(n);fn(a,n);let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(a[i]));const k=m?.9/m:1,e=Math.min(200,n>>3);for(let i=0;i<n;i++)a[i]*=k*(i>n-e?(n-i)/e:1);return a}
let nzs=9;const nz=()=>{nzs=nzs*16807%2147483647;return nzs/1073741824-1};
// building blocks: add a gliding tone, filtered noise, a struck bar
const tone=(a,t0,d,f0,f1,v,o={})=>{let p=0;const s=Math.floor(t0*SR),n=Math.floor(d*SR);for(let i=0;i<n&&s+i<a.length;i++){const u=i/n,f=o.exp?f0*Math.pow(f1/f0,u):mix(f0,f1,u);p+=f/SR*6.2832;const e=Math.min(1,i/(o.at||60))*Math.pow(1-u,o.dec||2);a[s+i]+=Math.sin(p+(o.fm?Math.sin(p*o.fmr)*o.fm*e:0))*v*e}};
const hiss=(a,t0,d,f0,f1,q,v,o={})=>{let l=0,b=0;const s=Math.floor(t0*SR),n=Math.floor(d*SR);for(let i=0;i<n&&s+i<a.length;i++){const u=i/n,f=mix(f0,f1,u),g=2*Math.sin(3.1416*Math.min(.24,f/SR));l+=g*b;const h=nz()-l-q*b;b+=g*h;const e=Math.min(1,i/(o.at||40))*Math.pow(1-u,o.dec||2);a[s+i]+=(o.lp?l:b)*v*e}};
// struck iron, a bell, a throat, horns from far off, rubble
const bar=(a,t0,f,d,v)=>{tone(a,t0,d,f,f,v,{dec:3});tone(a,t0,d*.5,f*2.76,f*2.75,v*.40,{dec:4});tone(a,t0,d*.2,f*5.40,f*5.38,v*.20,{dec:4})};
const iron=(a,t0,f,d,v)=>{for(const[r,g,k]of[[1,1,1],[1.71,.8,.8],[2.43,.7,.62],[3.19,.55,.5],[4.52,.4,.36],[6.1,.3,.24]])tone(a,t0,d*k,f*r,f*r*.996,v*g*.5,{at:4,dec:3.2});hiss(a,t0,.02,5200,2400,.6,v*.6,{at:2})};
const bell=(a,t0,f,d,v)=>{for(const[r,g,k]of[[.5,.6,1],[1,1,.8],[1.183,.55,.6],[1.506,.35,.45],[2,.45,.4],[2.66,.22,.25],[3.01,.15,.2]])tone(a,t0,d*k,f*r,f*r,v*g*.6,{at:10,dec:2.6})};
const growl=(a,t0,d,f0,f1,v,o={})=>{let p=0,l=0,b=0,l2=0,b2=0;const s=Math.floor(t0*SR),n=Math.floor(d*SR),am=o.am||31,F=o.f||620,Q=o.q||.35;for(let i=0;i<n&&s+i<a.length;i++){const u=i/n,f=f0*Math.pow(f1/f0,u)*(1+.05*Math.sin(i/SR*2*Math.PI*7.3));p+=f/SR;const x=(2*(p%1)-1)+(2*((p*1.013)%1)-1)*.7+nz()*(o.n??.5),m=.55+.45*Math.sin(i/SR*2*Math.PI*(am+9*u)),g=2*Math.sin(Math.PI*F*(1+.5*Math.sin(u*3.1))/SR);l+=g*b;b+=g*(x-l-Q*b);const g2=2*Math.sin(Math.PI*F*2.7/SR);l2+=g2*b2;b2+=g2*(x-l2-.5*b2);const e=Math.min(1,i/(o.at||900))*Math.min(1,(1-u)*(o.r||3));a[s+i]+=Math.tanh((b*1.3+b2*.5+l*.35)*1.6)*m*v*e}};
let HORN=null;const hornTable=()=>[.85,2.0].map(c=>{const N=2048,t=new Float32Array(N+1);for(let k=1;k<15;k++)for(let i=0;i<=N;i++)t[i]+=Math.sin(6.2832*k*i/N+k)/Math.pow(k,1.9-c*.55);return t}); // one turn of a dull horn and of a bright one
const horn_=(a,t0,f,d,v)=>{const s=Math.floor(t0*SR),n=Math.floor(d*SR),[A,B]=HORN=HORN||hornTable();let p=0,q=.3;for(let i=0;i<n&&s+i<a.length;i++){const u=i/n,t=i/SR,e=Math.min(1,t/.09)*Math.min(1,(1-u)*2.6),w=f*(1-.012*Math.exp(-t/.05))/SR;p=(p+w*1.002)%1;q=(q+w*.997)%1;const x=p*2048|0,z=q*2048|0,b=e*e;a[s+i]+=Math.tanh(((A[x]+A[z])*(1-b)+(B[x]+B[z])*b)*.55)*e*v}};
const boom=(a,t0,d,f0,f1,v)=>{const s=Math.floor(t0*SR),n=Math.floor(d*SR);let p=0,l=0;for(let i=0;i<n&&s+i<a.length;i++){const t=i/SR,f=f1+(f0-f1)*Math.exp(-t/.045);p+=f/SR*6.2832;l+=.09*(nz()-l);const e=Math.min(1,i/14)*Math.pow(1-i/n,2.2);a[s+i]+=Math.tanh((Math.sin(p)*1.7+.5*Math.sin(p*2)+l*2.2*Math.exp(-t/.06)))*v*e}};
const rubble=(a,t0,d,n,v)=>{for(let i=0;i<n;i++){const t=t0+d*Math.pow(Math.abs(nz()),1.5),f=300+Math.abs(nz())*1500;hiss(a,t,.018+.03*Math.abs(nz()),f*1.6,f*.6,.45,v*(.3+.7*Math.abs(nz())),{at:3});tone(a,t,.03,f*.5,f*.3,v*.5,{at:4,dec:3})}};
const glass=(a,t0,d,n,v)=>{for(let i=0;i<n;i++){const t=t0+d*Math.pow(Math.abs(nz()),1.7),f=1700+Math.abs(nz())*4800;tone(a,t,.05+.15*Math.abs(nz()),f,f*.985,v*(1-(t-t0)/(d*1.3)),{at:4,dec:4})}};
const zap=(a,t0,d,v)=>{for(let t=0;t<d;t+=.017+.02*Math.abs(nz()))hiss(a,t0+t,.012+.014*Math.abs(nz()),5600-3000*t/d,1800,.32,v,{at:2});tone(a,t0,d,2100,170,v*.45,{exp:1,fm:3,fmr:1.41})};
const SND={
 press:()=>smp(.11,a=>{tone(a,0,.05,1650,1500,.35,{at:3,dec:5});tone(a,0,.10,190,90,1,{exp:1,at:8,dec:3});hiss(a,0,.018,4200,1800,.6,.5,{at:2})}),
 pick:()=>smp(.20,a=>{hiss(a,0,.17,1800,5200,.7,.45,{at:900,dec:1.6});tone(a,.01,.16,2790,2770,.16,{at:60,dec:4});tone(a,0,.09,240,330,.35,{exp:1})}),
 drop:()=>smp(.42,a=>{boom(a,0,.34,150,52,1);rubble(a,.01,.22,9,.34);iron(a,0,310,.16,.16)}),
 back:()=>smp(.16,a=>{tone(a,0,.14,330,120,.8,{exp:1,dec:3});hiss(a,0,.08,2200,700,.6,.35)}),
 cloth:()=>smp(.50,a=>{hiss(a,0,.44,900,4200,.45,.55,{at:4200,dec:1.4});glass(a,.05,.36,12,.22);growl(a,0,.40,58,72,.35,{f:300})}),
 card:()=>smp(.18,a=>{hiss(a,0,.15,3200,7000,.6,.8,{at:500,dec:2});tone(a,.01,.14,3620,3600,.12,{at:60,dec:4})}),
 mash:()=>smp(.95,a=>{growl(a,0,.80,64,120,1,{f:520,at:3000,r:2.2});for(let i=0;i<14;i++)hiss(a,.06+Math.abs(nz())*.55,.05,900+600*Math.abs(nz()),240,.35,.5,{lp:1,at:60});zap(a,.42,.30,.28);boom(a,.62,.32,170,46,.9)}),
 slam:()=>smp(1.10,a=>{boom(a,0,1.0,190,34,1.25);iron(a,0,146,.7,.42);iron(a,.006,233,.4,.22);hiss(a,0,.10,2600,400,.4,.9,{at:4});rubble(a,.05,.55,18,.30)}),
 hit:()=>smp(.44,a=>{hiss(a,0,.07,5600,2200,.45,.8,{at:200,dec:1.4});boom(a,.03,.36,220,50,1.05);iron(a,.03,392,.20,.30);rubble(a,.05,.20,7,.35)}),
 splat:()=>smp(.80,a=>{boom(a,0,.42,170,40,1);growl(a,0,.46,130,44,.75,{f:700,at:200,r:1.6});glass(a,.03,.55,16,.20);hiss(a,.10,.60,1400,260,.5,.55,{at:1600,dec:1.6,lp:1})}),
 up:()=>smp(.34,a=>{for(const[t,f]of[[0,294],[.07,440]]){tone(a,t,.24,f,f*1.01,.7,{at:120,dec:2.4,fm:1.2,fmr:2});tone(a,t,.20,f*2,f*2.02,.25,{at:120,dec:3})}}),
 down:()=>smp(.36,a=>{for(const[t,f]of[[0,277],[.08,185]])tone(a,t,.26,f,f*.94,.75,{at:80,dec:2.4,fm:1.6,fmr:1.5})}),
 tick:()=>smp(.05,a=>{tone(a,0,.045,1900,1700,.6,{at:3,dec:5});hiss(a,0,.012,5200,3000,.6,.5,{at:2})}),
 crack:()=>smp(.60,a=>{for(const[t,f]of[[0,2350],[.012,3410],[.05,1920],[.07,4480],[.13,2870]]){tone(a,t,.16,f,f*.98,.42,{at:4,dec:4});hiss(a,t,.022,5200,2200,.6,.7,{at:2})}boom(a,0,.40,240,60,.8);zap(a,.04,.22,.20)}),
 pot:()=>smp(.44,a=>{boom(a,0,.30,180,58,.9);tone(a,0,.40,466,460,.5,{at:6,dec:3,fm:1.8,fmr:1.006});tone(a,0,.24,1244,1230,.28,{at:4,dec:4});hiss(a,0,.03,3400,1200,.5,.5,{at:2})}),
 shatter:()=>smp(2.0,a=>{boom(a,0,1.5,240,30,1.2);hiss(a,0,.7,5200,900,.5,.7,{at:6});glass(a,.0,1.4,60,.40);zap(a,.02,.40,.35);iron(a,0,110,1.0,.35);rubble(a,.1,.9,22,.25)}),
 mend:()=>smp(.85,a=>{for(const[t,f]of[[0,220],[.06,330],[.12,440],[.18,523]])tone(a,t,.62,f,f,.45,{at:2600,dec:1.6,fm:.7,fmr:1.003});hiss(a,.05,.6,1800,3600,.8,.12,{at:5000})}),
 moss:()=>smp(.55,a=>{growl(a,0,.42,86,58,.7,{f:420,n:1});for(let i=0;i<9;i++)tone(a,.04+Math.abs(nz())*.36,.07,170+240*Math.abs(nz()),420+300*Math.abs(nz()),.45,{exp:1,at:60,dec:2});hiss(a,.05,.45,2400,900,.6,.30,{at:2400})}),
 ember:()=>smp(.70,a=>{hiss(a,0,.62,420,2200,.42,.95,{at:1500,dec:1.5});boom(a,0,.34,150,60,.6);for(let i=0;i<20;i++)hiss(a,Math.abs(nz())*.58,.012,4200,2600,.6,.7,{at:2})}),
 tide:()=>smp(.70,a=>{hiss(a,0,.66,300,1500,.40,1,{at:5200,dec:1.4,lp:1});tone(a,0,.5,90,58,.6,{exp:1,at:1200});for(let i=0;i<9;i++)tone(a,.12+Math.abs(nz())*.45,.06,240+500*Math.abs(nz()),700+700*Math.abs(nz()),.20,{exp:1,at:30})}),
 volt:()=>smp(.46,a=>{zap(a,0,.40,.9);boom(a,0,.24,260,70,.6);tone(a,0,.42,100,98,.4,{at:60,dec:1.4,fm:4,fmr:2.01})}),
 gloom:()=>smp(.80,a=>{tone(a,0,.74,156,104,.7,{exp:1,fm:2.2,fmr:1.02,at:7000,dec:1.2});tone(a,0,.70,220,147,.35,{exp:1,fm:1.4,fmr:.51,at:9000,dec:1.2});hiss(a,0,.74,700,3000,.7,.30,{at:12000,dec:1})}),
 sugar:()=>smp(.62,a=>{for(const t of[0,.17])boom(a,t,.20,120,48,t?.75:1);growl(a,.02,.46,92,70,.45,{f:480});for(let i=0;i<8;i++)hiss(a,.03+Math.abs(nz())*.36,.05,1200,300,.35,.45,{lp:1,at:80})}),
 stone:()=>smp(.62,a=>{iron(a,0,262,.56,.9);iron(a,.004,349,.34,.4);boom(a,0,.24,170,70,.8)}),
 tool:()=>smp(.38,a=>{iron(a,0,523,.26,.7);iron(a,.07,392,.28,.7);hiss(a,.03,.06,3200,1500,.5,.4)}),
 mixs:()=>smp(1.10,a=>{tone(a,0,.42,82,330,.6,{exp:1,at:5000,dec:.8,fm:2,fmr:1.5});hiss(a,0,.40,700,5200,.5,.5,{at:9000,dec:.8});boom(a,.36,.62,210,42,1.1);for(const f of[293,440,587])bell(a,.36,f,.7,.24);zap(a,.36,.22,.25)}),
 rule:()=>smp(1.7,a=>{bell(a,0,147,1.6,1);boom(a,0,.7,120,44,.8);tone(a,0,1.3,73,72,.5,{at:900,dec:1.6,fm:1,fmr:2})}),
 win:()=>smp(2.4,a=>{boom(a,0,.9,170,40,.9);for(const[t,f,d]of[[0,147,.55],[0,220,.55],[.42,175,.5],[.42,262,.5],[.84,196,1.4],[.84,294,1.4],[.84,370,1.4],[.84,147,1.4]])horn_(a,t,f,d,.32);boom(a,.84,1.2,170,36,1);iron(a,.84,220,.8,.25)}),
 lose:()=>smp(2.3,a=>{for(const[t,f,d]of[[0,220,.7],[0,262,.7],[.5,208,.7],[.5,247,.7],[1.0,110,1.2],[1.0,165,1.2],[1.0,131,1.2]])horn_(a,t,f,d,.30);boom(a,1.0,1.2,130,30,1.1);bell(a,1.0,110,1.2,.45)}),
 coin:()=>smp(.40,a=>{for(const[t,f]of[[0,2093],[.05,2637],[.10,3136]]){tone(a,t,.22,f,f*.995,.45,{at:5,dec:4});tone(a,t,.12,f*2.4,f*2.39,.16,{at:4,dec:4})}hiss(a,0,.03,6000,3000,.6,.25,{at:2})}),
 knock:()=>smp(.90,a=>{for(const t of[0,.30]){boom(a,t,.30,180,52,1);iron(a,t,175,.30,.40);rubble(a,t+.02,.12,4,.25)}}),
 wonder:()=>smp(2.5,a=>{for(let i=0;i<7;i++)iron(a,.10+i*.115-i*i*.004,196+i*12,.14,.26);tone(a,0,.95,55,220,.5,{exp:1,at:9000,dec:.7,fm:3,fmr:1.01});hiss(a,.1,.85,400,4800,.45,.35,{at:18000,dec:.6});boom(a,.92,1.4,220,34,1.2);for(const[f,d]of[[147,1.4],[220,1.4],[294,1.4],[349,1.4]])horn_(a,.92,f,d,.24);bell(a,.92,294,1.3,.4)}),
 // two beats, and phones have no bass: what you hear of it is wood and skin
 heart:()=>smp(1.0,a=>{for(const[t,f,v]of[[0,176,1],[.235,142,.8]]){boom(a,t,.26,f,78,v);tone(a,t,.10,f*2.1,f*1.3,.55*v,{exp:1,at:30,dec:3});hiss(a,t,.05,900,300,.5,.45*v,{lp:1,at:20})}tone(a,.02,.8,294,293,.10,{at:5000,dec:1.4,fm:.8,fmr:.5})}),
 bell:()=>smp(1.6,a=>{bell(a,0,392,1.0,.8);bell(a,.28,392,1.3,.8)}),
 tram:()=>smp(2.0,a=>{horn_(a,0,233,.75,.34);horn_(a,0,277,.75,.34);horn_(a,.0,175,.75,.28);hiss(a,.05,1.85,130,460,.5,1,{at:14000,dec:1,lp:1});tone(a,.05,1.8,52,44,.8,{at:9000,dec:1});for(let i=0;i<12;i++){iron(a,.30+i*.13,300,.07,.30);boom(a,.30+i*.13,.10,140,70,.5)}}),
 lamp:()=>smp(.9,a=>{hiss(a,0,.5,500,2600,.45,.8,{at:1500,dec:1.6});boom(a,0,.3,120,60,.5);bell(a,.12,440,.7,.35)}),
 spin:()=>smp(1.1,a=>{let t=0;for(let i=0;i<13;i++){iron(a,t,620-i*12,.05,.55);t+=.028+i*.0068}bell(a,.86,294,.24,.6)}),
 fire:()=>smp(1.7,a=>{hiss(a,0,1.6,260,1900,.42,1,{at:9000,dec:1});growl(a,0,1.4,46,64,.6,{f:240,at:9000});for(let i=0;i<34;i++)hiss(a,.2+Math.abs(nz())*1.3,.012,4200,2400,.6,.65,{at:2});boom(a,0,.5,130,44,.7)}),
 chain:()=>smp(.60,a=>{for(let i=0;i<12;i++)iron(a,.010+i*.036+.014*Math.abs(nz()),500+420*Math.abs(nz()),.07,.30+.34*Math.abs(nz()));hiss(a,0,.36,2600,4400,.7,.15,{at:900})}),
 snap:()=>smp(.55,a=>{iron(a,0,880,.17,.7);iron(a,.005,1318,.12,.5);hiss(a,0,.03,6000,2400,.5,.9,{at:2});boom(a,0,.22,270,92,.55);for(let i=0;i<5;i++)iron(a,.11+i*.055+.02*Math.abs(nz()),700+520*Math.abs(nz()),.05,.20)}),
 unbind:()=>smp(2.2,a=>{boom(a,0,1.5,230,33,1.3);iron(a,0,196,.9,.5);iron(a,.004,277,.6,.35);hiss(a,0,.30,6000,900,.45,.9,{at:4});for(let i=0;i<26;i++){const t=.05+1.1*Math.pow(Math.abs(nz()),1.4);iron(a,t,480+720*Math.abs(nz()),.08,.30*(1-t/1.5))}tone(a,.04,1.7,110,109,.5,{at:3000,dec:1.2,fm:2,fmr:1.5});tone(a,.04,1.7,165,164,.28,{at:3000,dec:1.2,fm:1.2,fmr:1.5})}),
 roar:()=>smp(1.6,a=>{growl(a,0,1.45,150,62,1.1,{f:760,am:26,at:2600,r:1.8,n:.9});growl(a,.04,1.35,75,40,.8,{f:300,am:19,at:4000,r:1.8});boom(a,0,.8,110,34,.6)}),
};
// They are worked out in a worker of their own right after the start, so nothing stutters (some take a tenth of a second on a phone).
// Its program is the functions above, written out. Without a worker the page does it itself, one sound at a time.
const soundSrc=()=>`const SR=${SR};let nzs=9,HORN=null;`+Object.entries({mix,smp,nz,tone,hiss,bar,iron,bell,growl,hornTable,horn_,boom,rubble,glass,zap}).map(([k,f])=>`const ${k}=${f};`).join('\n')+`const SND={${Object.entries(SND).map(([k,f])=>k+':'+f).join(',')}};for(const k in SND){const a=SND[k]();postMessage({k,a},[a.buffer])}postMessage({end:1})`;
const toBuf=k=>{const a=AU.raw[k],b=AU.ctx.createBuffer(1,a.length,SR);b.copyToChannel(a,0);AU.buf[k]=b;delete AU.raw[k]},gotSound=(k,a)=>{if(AU.buf[k])return;AU.raw[k]=a;if(AU.ctx)toBuf(k)};
function brew(){if(AU.brewing||!DOM)return;AU.brewing=1;const slow=()=>{const ks=Object.keys(SND).filter(k=>!AU.buf[k]&&!AU.raw[k]),step=()=>{const k=ks.shift();if(!k)return;gotSound(k,SND[k]());setTimeout(step,30)};step()};
  try{const u=URL.createObjectURL(new Blob([soundSrc()],{type:'text/javascript'})),w=new Worker(u);w.onmessage=e=>{const m=e.data;if(m.end){w.terminate();URL.revokeObjectURL(u);return}gotSound(m.k,m.a)};w.onerror=()=>{w.terminate();slow()}}catch(e){slow()}}
function audioOn(){if(!DOM)return;if(!AU.ctx){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=AU.ctx=new C();AU.master=c.createGain();AU.comp=c.createDynamicsCompressor();AU.comp.threshold.value=-12;AU.comp.ratio.value=5;AU.master.connect(AU.comp);AU.comp.connect(c.destination);AU.sfx=c.createGain();AU.sfx.connect(AU.master);AU.mus=c.createGain();AU.mus.connect(AU.master);if(c.createAnalyser){/* the light listens to the music (hear() in 12d-lens.js) */const a=AU.ear=c.createAnalyser();a.fftSize=512;a.smoothingTimeConstant=.35;AU.mus.connect(a)}volumes();
      Object.keys(AU.raw).forEach(toBuf);brew()}catch(e){AU.ctx=null;return}}
  if(AU.ctx.state==='suspended')AU.ctx.resume().catch(()=>{});AU.on=true;if(AU.want)music(AU.want)}
function volumes(){if(!AU.ctx)return;AU.sfx.gain.value=(SET.sfx??.8)*.8;AU.mus.gain.value=(SET.mus??.6)*.95}
const LASTS={};
function sfx(n,o={}){if(!AU.ctx||!AU.on||AU.ctx.state!=='running'||!AU.buf[n]||(SET.sfx??.8)<=0)return;const t=AU.ctx.currentTime;if(LASTS[n]&&t-LASTS[n]<(o.gap??.03))return;LASTS[n]=t;if(AU.playing>14)return;const s=AU.ctx.createBufferSource(),g=AU.ctx.createGain();s.buffer=AU.buf[n];s.playbackRate.value=(o.r||1)*(o.fix?1:.95+Math.random()*.1);g.gain.value=(o.v??1)*.7;s.connect(g);g.connect(AU.sfx);AU.playing++;s.onended=()=>AU.playing--;s.start(t+(o.at||0))}
// music: one loop at a time, crossfaded
function music(name){AU.want=name;if(!DOM||!AU.ctx||!AU.on||!name||!GFX.music)return;if(AU.cur&&AU.cur.name===name)return;const c=AU.ctx,old=AU.cur;const fade=(g,v,t)=>{g.gain.cancelScheduledValues(c.currentTime);g.gain.setValueAtTime(g.gain.value,c.currentTime);g.gain.linearRampToValueAtTime(v,c.currentTime+t)};
  const start=b=>{if(AU.want!==name)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;const m=GFX.music[name];if(m&&m.a!=null){s.loopStart=m.a;s.loopEnd=m.b}g.gain.value=0;s.connect(g);g.connect(AU.mus);s.start();fade(g,1,1.2);if(AU.cur){const o=AU.cur;fade(o.g,0,1);setTimeout(()=>{try{o.s.stop()}catch(e){}},1200)}AU.cur={name,s,g}};
  AU.mb=AU.mb||{};if(AU.mb[name]){start(AU.mb[name]);return}const url=(GFX.src&&GFX.src['m_'+name])||'music/'+name+'.mp3';fetch(url).then(r=>r.arrayBuffer()).then(b=>new Promise((y,n)=>c.decodeAudioData(b,y,n))).then(b=>{AU.mb[name]=b;const k=Object.keys(AU.mb);if(k.length>3)delete AU.mb[k.find(x=>x!==name&&(!AU.cur||x!==AU.cur.name))];start(b)}).catch(()=>{})}
function audioSleep(z){if(!AU.ctx)return;if(z)AU.ctx.suspend().catch(()=>{});else if(AU.on)AU.ctx.resume().catch(()=>{})}
const buzz=ms=>{if(SET.hap!==0&&DOM&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};
