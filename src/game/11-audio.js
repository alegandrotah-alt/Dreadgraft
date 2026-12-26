// ---------- sound ----------
// Every effect is worked out here once, as a short sample: wet clay, cracking pots, wood, bells. Music comes from www/music.
const AU={ctx:null,buf:{},on:false,playing:0};
const SR=32000;
function smp(sec,fn){const n=Math.floor(sec*SR),a=new Float32Array(n);fn(a,n);let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(a[i]));const k=m?.9/m:1,e=Math.min(200,n>>3);for(let i=0;i<n;i++)a[i]*=k*(i>n-e?(n-i)/e:1);return a}
const nz=(()=>{let s=9;return()=>{s=s*16807%2147483647;return s/1073741824-1}})();
// building blocks: add a gliding tone, filtered noise, a struck bar
const tone=(a,t0,d,f0,f1,v,o={})=>{let p=0;const s=Math.floor(t0*SR),n=Math.floor(d*SR);for(let i=0;i<n&&s+i<a.length;i++){const u=i/n,f=o.exp?f0*Math.pow(f1/f0,u):mix(f0,f1,u);p+=f/SR*6.2832;const e=Math.min(1,i/(o.at||60))*Math.pow(1-u,o.dec||2);a[s+i]+=Math.sin(p+(o.fm?Math.sin(p*o.fmr)*o.fm*e:0))*v*e}};
const hiss=(a,t0,d,f0,f1,q,v,o={})=>{let l=0,b=0;const s=Math.floor(t0*SR),n=Math.floor(d*SR);for(let i=0;i<n&&s+i<a.length;i++){const u=i/n,f=mix(f0,f1,u),g=2*Math.sin(3.1416*Math.min(.24,f/SR));l+=g*b;const h=nz()-l-q*b;b+=g*h;const e=Math.min(1,i/(o.at||40))*Math.pow(1-u,o.dec||2);a[s+i]+=(o.lp?l:b)*v*e}};
const bar=(a,t0,f,d,v)=>{tone(a,t0,d,f,f,v,{dec:3});tone(a,t0,d*.4,f*3.93,f*3.93,v*.35,{dec:4});tone(a,t0,d*.16,f*9.2,f*9.2,v*.14,{dec:4})};
const drops=(a,t0,d,n,lo,hi,v)=>{for(let i=0;i<n;i++){const t=t0+d*Math.abs(nz()),f=mix(lo,hi,Math.abs(nz()));tone(a,t,.03+.05*Math.abs(nz()),f,f*(1.5+Math.abs(nz())),v*(.4+.6*Math.abs(nz())),{at:20,dec:2,exp:1})}};
const SND={
 press:()=>smp(.10,a=>{tone(a,0,.09,240,150,.8,{exp:1,dec:3});hiss(a,0,.03,1800,700,.5,.25)}),
 pick:()=>smp(.14,a=>{tone(a,0,.10,300,620,.7,{exp:1});drops(a,0,.05,3,500,900,.25)}),
 drop:()=>smp(.20,a=>{tone(a,0,.16,190,85,1,{exp:1,dec:3});hiss(a,0,.08,900,300,.6,.5);drops(a,.02,.08,4,240,520,.22)}),
 back:()=>smp(.14,a=>{tone(a,0,.12,520,260,.6,{exp:1})}),
 cloth:()=>smp(.34,a=>{hiss(a,0,.32,700,2600,.7,.9,{at:1400,dec:1.6})}),
 card:()=>smp(.14,a=>{hiss(a,0,.13,2600,1200,.8,.6,{at:300,dec:2})}),
 mash:()=>smp(.62,a=>{drops(a,0,.42,26,120,520,.5);hiss(a,0,.40,420,900,.35,.7,{at:1600,dec:1.4,lp:1});tone(a,.34,.24,140,420,.8,{exp:1})}),
 slam:()=>smp(.60,a=>{tone(a,0,.50,130,38,1.2,{exp:1,at:20,dec:2.4});hiss(a,0,.07,1600,300,.4,.9);tone(a,0,.12,320,180,.5,{exp:1,dec:3});tone(a,.01,.20,212,205,.35,{dec:4})}),
 hit:()=>smp(.34,a=>{tone(a,0,.26,210,60,1,{exp:1,at:15,dec:3});hiss(a,0,.10,1400,260,.5,.8);drops(a,.02,.12,7,200,640,.35)}),
 splat:()=>smp(.50,a=>{hiss(a,0,.22,900,180,.35,1.1,{lp:1,at:12});tone(a,0,.18,170,50,.8,{exp:1,at:12});drops(a,.04,.34,16,180,760,.42)}),
 up:()=>smp(.26,a=>{bar(a,0,523,.18,.7);bar(a,.05,784,.20,.7)}),
 down:()=>smp(.26,a=>{bar(a,0,392,.16,.7);bar(a,.05,294,.20,.7)}),
 tick:()=>smp(.05,a=>{bar(a,0,880,.05,.8)}),
 crack:()=>smp(.44,a=>{for(const[t,f]of[[0,2350],[.012,3410],[.05,1920],[.07,4480]]){tone(a,t,.16,f,f*.98,.5,{at:4,dec:4});hiss(a,t,.02,5200,3000,.8,.6,{at:2})}tone(a,0,.1,300,120,.6,{exp:1,dec:3})}),
 pot:()=>smp(.26,a=>{tone(a,0,.24,640,600,.8,{at:6,dec:4});tone(a,0,.16,1510,1480,.4,{at:4,dec:4});tone(a,0,.10,170,80,.7,{exp:1})}),
 shatter:()=>smp(1.5,a=>{tone(a,0,.3,150,45,1,{exp:1,at:10});hiss(a,0,.5,4800,1600,.6,.7,{at:6});for(let i=0;i<46;i++){const t=Math.pow(Math.abs(nz()),1.7)*1.2,f=1500+Math.abs(nz())*4600;tone(a,t,.06+.16*Math.abs(nz()),f,f*.985,.42*(1-t/1.5),{at:4,dec:4})}}),
 mend:()=>smp(.5,a=>{[659,784,988].forEach((f,i)=>bar(a,i*.07,f,.3,.6))}),
 moss:()=>smp(.36,a=>{tone(a,0,.30,150,470,.8,{exp:1,fm:.8,fmr:.5});hiss(a,0,.2,3200,4200,.9,.22,{at:900})}),
 ember:()=>smp(.46,a=>{hiss(a,0,.42,600,1500,.5,.8,{at:900,dec:1.5});for(let i=0;i<14;i++)hiss(a,Math.abs(nz())*.36,.012,3800,2600,.7,.8,{at:2})}),
 tide:()=>smp(.44,a=>{drops(a,0,.34,15,260,1100,.6);hiss(a,0,.3,500,1100,.5,.25,{at:900})}),
 volt:()=>smp(.30,a=>{for(let i=0;i<9;i++)hiss(a,i*.026,.022,5200-i*320,2400,.35,.9,{at:3});tone(a,0,.22,1900,240,.35,{exp:1,fm:2.6,fmr:1.41})}),
 gloom:()=>smp(.52,a=>{tone(a,0,.48,330,110,.7,{exp:1,fm:1.4,fmr:1.02,at:700});hiss(a,0,.4,900,260,.6,.35,{at:1600})}),
 sugar:()=>smp(.30,a=>{[0,.06,.12].forEach((t,i)=>tone(a,t,.07,520+i*190,900+i*260,.7,{exp:1}))}),
 stone:()=>smp(.26,a=>{tone(a,0,.10,310,240,1,{at:6,dec:4});tone(a,.0,.20,122,96,.9,{at:8,dec:3});hiss(a,0,.03,2400,900,.6,.5,{at:3})}),
 tool:()=>smp(.20,a=>{tone(a,0,.08,880,860,.6,{at:6,dec:4});tone(a,.05,.12,1320,1290,.6,{at:6,dec:4})}),
 mixs:()=>smp(.80,a=>{[523,659,784,1047].forEach((f,i)=>bar(a,i*.055,f,.42,.6));drops(a,0,.3,12,200,900,.25)}),
 rule:()=>smp(.9,a=>{tone(a,0,.85,196,194,.9,{at:20,dec:2});tone(a,0,.6,392*1.01,390,.4,{at:20});tone(a,0,.4,828,820,.25,{at:10})}),
 win:()=>smp(1.7,a=>{[[0,523],[.12,659],[.24,784],[.40,1047],[.40,659],[.40,784]].forEach(([t,f])=>bar(a,t,f,.9,.55));drops(a,.4,.5,10,700,1700,.12)}),
 lose:()=>smp(1.5,a=>{[[0,392],[.18,349],[.36,311],[.60,262],[.60,196]].forEach(([t,f])=>bar(a,t,f,.8,.6))}),
 coin:()=>smp(.32,a=>{tone(a,0,.10,1320,1310,.6,{at:6,dec:3});tone(a,.07,.24,1980,1970,.6,{at:6,dec:3})}),
 knock:()=>smp(.44,a=>{for(const t of[0,.18]){tone(a,t,.12,240,165,1,{exp:1,at:6,dec:4});tone(a,t,.05,1180,1110,.35,{at:3,dec:5});hiss(a,t,.012,3000,1400,.6,.4,{at:2})}}),
 wonder:()=>smp(2.1,a=>{[[0,392],[.10,523],[.20,659],[.32,784],[.46,1047],[.46,1319],[.46,784]].forEach(([t,f])=>bar(a,t,f,1.2,.5));tone(a,0,.5,110,220,.5,{exp:1,at:4000,dec:1});hiss(a,.40,.9,3200,6200,.8,.16,{at:3000,dec:1.4});for(let i=0;i<12;i++)bar(a,.55+Math.abs(nz())*.8,1568+Math.abs(nz())*1600,.18,.10)}),
 bell:()=>smp(.9,a=>{for(const t of[0,.21]){tone(a,t,.62,1318,1312,.7,{at:4,dec:4});tone(a,t,.40,2640*1.02,2670,.34,{at:3,dec:4});tone(a,t,.16,5210,5180,.18,{at:2,dec:4})}}),
 tram:()=>smp(1.5,a=>{for(const t of[0,.17]){tone(a,t,.5,1318,1312,.45,{at:4,dec:4});tone(a,t,.3,2690,2670,.22,{at:3,dec:4})}hiss(a,.05,1.35,160,520,.5,1,{at:12000,dec:1,lp:1});tone(a,.05,1.3,62,54,.7,{at:9000,dec:1});for(let i=0;i<9;i++){hiss(a,.18+i*.115,.03,1700,700,.6,.55,{at:4});tone(a,.18+i*.115,.05,210,150,.5,{exp:1,at:4})}}),
 lamp:()=>smp(.7,a=>{hiss(a,0,.25,900,2600,.7,.4,{at:1500});[784,1175].forEach((f,i)=>bar(a,.10+i*.09,f,.5,.5))}),
 spin:()=>smp(.95,a=>{let t=0;for(let i=0;i<13;i++){tone(a,t,.035,1500-i*30,1100,.7,{at:3,dec:4});hiss(a,t,.012,3600,2000,.7,.4,{at:2});t+=.028+i*.0062}bar(a,.72,1047,.22,.6)}),
 fire:()=>smp(1.3,a=>{hiss(a,0,1.25,300,1600,.5,.8,{at:9000,dec:1});tone(a,0,1.0,60,150,.5,{at:9000,dec:1});for(let i=0;i<26;i++)hiss(a,.2+Math.abs(nz())*.9,.012,3800,2400,.7,.6,{at:2})}),
};
function audioOn(){if(!DOM)return;if(!AU.ctx){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=AU.ctx=new C();AU.master=c.createGain();AU.comp=c.createDynamicsCompressor();AU.comp.threshold.value=-12;AU.comp.ratio.value=5;AU.master.connect(AU.comp);AU.comp.connect(c.destination);AU.sfx=c.createGain();AU.sfx.connect(AU.master);AU.mus=c.createGain();AU.mus.connect(AU.master);volumes();
      const ks=Object.keys(SND);let i=0;const step=()=>{const t=performance.now();while(i<ks.length&&performance.now()-t<7){const a=SND[ks[i]](),b=c.createBuffer(1,a.length,SR);b.copyToChannel(a,0);AU.buf[ks[i]]=b;i++}if(i<ks.length)setTimeout(step,12)};step()}catch(e){AU.ctx=null;return}}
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
