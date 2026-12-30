// ---------- pictures ----------
const GFX={/*@@GFX@@*/};
const ART={};let artBase='gfx/';
const FRI={i0:0,i1:1,i3:2,shut:3,hit:4,ow:5},RRI={i0:0,i1:1,hit:2,ow:3};
function img(name){let a=ART[name];if(!a){a=ART[name]={im:null,ok:false};if(DOM){const i=new Image();a.im=i;i.decoding='async';i.onload=()=>{const go=()=>{a.ok=true;a.w=i.naturalWidth;a.h=i.naturalHeight;(a.wait||[]).forEach(f=>f());a.wait=null};i.decode?i.decode().then(go,go):go()};i.onerror=()=>{a.bad=true;(a.wait||[]).forEach(f=>f());a.wait=null};if(GFX.pack&&GFX.pack.includes(name))smallPics().then(m=>{i.src='data:image/webp;base64,'+m[name]},()=>i.onerror());else i.src=(GFX.src&&GFX.src[name])||artBase+name+'.webp'}}return a}
// the page on claude.ai may hold 512 files, so its smallest pictures come together in one (tools/build.js --page); everywhere else there is no pack
let PACKED=null;const smallPics=()=>PACKED||(PACKED=fetch(artBase+'pack.json').then(r=>r.ok?r.json():Promise.reject(r.status)).catch(e=>{PACKED=null;throw e}));
// lets go of big pictures nobody needs right now; they come back out of the browser's own cache
function trimArt(keep){Object.keys(ART).forEach(n=>{if(n.startsWith('big_')&&n!=='big_'+(G&&G.o&&G.o.rival))delete ART[n]});const L=Object.keys(ART).filter(n=>/^(g_)?[cr]_/.test(n)&&ART[n].ok&&!keep.has(n));if(L.length>10)L.slice(0,L.length-10).forEach(n=>{delete ART[n]});
  // and of arenas nobody stands in: up to ten megabytes each once they are unpacked
  const here=[V.look,V.homeK,typeof hereNow==='function'?hereNow():''],A=Object.keys(ART).filter(n=>/^[bns]_\w+_[plvuh]$/.test(n)&&ART[n].ok&&!here.includes(n.split('_')[1]));if(A.length>4)A.slice(0,A.length-4).forEach(n=>{delete ART[n]})}
const whenImg=names=>Promise.all(names.map(n=>new Promise(r=>{const a=img(n);if(a.ok||a.bad||!DOM)r();else(a.wait=a.wait||[]).push(r)})));
const mkCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
// a picture multiplied by a colour (shells, burnt marks, digits)
const TINT=new Map();
function tinted(name,sx,sy,sw,sh,col){const k=name+'|'+sx+'|'+sy+'|'+col;let c=TINT.get(k);if(c)return c;const a=img(name);if(!a.ok)return null;c=mkCanvas(sw,sh);const x=c.getContext('2d');x.drawImage(a.im,sx,sy,sw,sh,0,0,sw,sh);x.globalCompositeOperation='multiply';x.fillStyle=col;x.fillRect(0,0,sw,sh);x.globalCompositeOperation='destination-in';x.drawImage(a.im,sx,sy,sw,sh,0,0,sw,sh);TINT.set(k,c);if(TINT.size>260)TINT.delete(TINT.keys().next().value);return c}
// digits of steel. h = height of a digit in px; returns the width
const NUMH=176,NUMC=.60; // share of the cell a digit fills
function numWidth(t,h){let w=0;const k=h/(NUMH*NUMC);for(const c of String(t)){const m=GFX.letters&&GFX.letters[c];w+=m?(m[1]-6)*k:h*.3}return w}
function drawNum(x,t,cx,cy,h,col,align){t=String(t);const k=h/(NUMH*NUMC),w=numWidth(t,h);let px=align==='l'?cx:align==='r'?cx-w:cx-w/2;const im=img('num');if(!im.ok)return w;
  const keys='0123456789+-?!';for(const c of t){const i=keys.indexOf(c),m=GFX.letters[c];if(i<0||!m){px+=h*.3;continue}const s=tinted('num',i*NUMH,0,NUMH,NUMH,col||'#ffffff');if(s)x.drawImage(s,m[0]-3,0,m[1]+6,NUMH,px-3*k,cy-NUMH*k/2,(m[1]+6)*k,NUMH*k);px+=(m[1]-6)*k}return w}
// ---------- figures: one creature with its frames ----------
// parts: the creatures in it. Ready-made strips for single creatures; everything else is forged by the worker.
// Up to three workers share the pictures that are asked for; what somebody is waiting for goes first, and standing still before moving.
const FUSE={map:new Map(),wks:[],q:[],src:null,max:1,ok:null,N:256,seq:1};
// a second pass: once all six pictures of a graft are there it is forged again as sharp as the baked ones, when nobody waits for anything, with one worker kept free for whatever is grafted next
const FINE=384;function finer(f){if(f.one||f.gone||f.hi||f.N>=FINE||!f.view||FUSE.ok!==true||(navigator.hardwareConcurrency||4)<4||LQ()<2)return;f.hi={cv:null,got:{}};for(const fr of['i0','i1','i3','shut','hit','ow'])FUSE.q.push({f,fr,hi:1});forge()}
const figBytes=()=>{let n=0;for(const f of FUSE.map.values())if(f.cv)n+=f.cv.width*f.cv.height*4;return n};
// the player's binder is 'me', or 'me:moss' when it burns in another light
const mePart=()=>META&&META.me.col?'me:'+META.me.col:'me',isMe=k=>k==='me'||k.startsWith('me:'),MECOL={gold:'#ffc23a',bone:'#f3f0ff'},meCol=k=>{const c=k.split(':')[1];return c?MECOL[c]||FAMS[c].col:'#58b4ff'};
const partSpec=k=>({k});
const figKey=(parts,wear,tokens)=>parts.join('+')+((wear&&wear.length)?'|'+wear.join():'')+((tokens&&tokens.length)?'#'+tokens.join():'');
function bootWorker(){if(!DOM||FUSE.src||FUSE.ok===false)return;try{if(!FORGE_SRC||typeof WebAssembly==='undefined'){FUSE.ok=false;return}
    const bin=atob(FORGE_WASM),b=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);FUSE.src={u:URL.createObjectURL(new Blob([FORGE_SRC],{type:'text/javascript'})),b};FUSE.max=Math.max(1,Math.min(3,(navigator.hardwareConcurrency||4)-1));hire()}catch(e){FUSE.ok=false}}
function hire(){const w={w:new Worker(FUSE.src.u),up:false,job:null},quit=()=>{w.w.terminate();FUSE.wks=FUSE.wks.filter(q=>q!==w);if(w.job)FUSE.q.push(w.job);FUSE.max=FUSE.wks.length;if(!FUSE.max)FUSE.ok=false};FUSE.wks.push(w);w.w.onerror=quit;
  w.w.onmessage=e=>{const m=e.data;if(m.fail)return quit();if(m.ready){w.up=true;FUSE.ok=true;return forge()}const t=w.job,f=t&&t.f;w.job=null;if(!t)return forge();
    if(t.hi){const h=f.hi;if(m.err||!h||f.gone){f.hi=null;FUSE.q=FUSE.q.filter(q=>q.f!==f||!q.hi)}else{const i=FRI[t.fr];if(!h.cv)h.cv=mkCanvas(FINE*6,FINE);h.cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(m.px),FINE,FINE),i*FINE,0);putRelief(h,m.g,FINE,i);h.got[i]=1;if(Object.keys(h.got).length===6){f.cv=h.cv;f.gv=h.gv;f.gn=(f.gn||0)+1;f.N=FINE;f.hi=null;keepFig(f)}}return forge()}
    if(m.err){f.bad=true;FUSE.q=FUSE.q.filter(q=>q.f!==f)}else{const i=FRI[t.fr];if(!f.cv)f.cv=mkCanvas(f.N*(f.one?1:6),f.N);f.view=m.view;f.gx=m.view.gx;f.gy=m.view.gy;f.u=m.view.u;f.cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(m.px),f.N,f.N),i*f.N,0);putRelief(f,m.g,f.N,i);f.got[i]=1;f.any=true}
    if(f.wait){f.wait.forEach(q=>q());f.wait=null}forge();if(!f.one&&Object.keys(f.got).length===6){keepFig(f);finer(f)}};
  w.w.postMessage({wasm:FUSE.src.b})}
// the second picture (which way each spot faces, for the lens): one byte a point, kept as a grey picture so it can be stored like the first
function putRelief(f,b,N,i){if(!b)return;const n=N/2,g=new Uint8Array(b),d=new ImageData(n,n*3),o=d.data;for(let j=0;j<g.length;j++){const k=j*4;o[k]=o[k+1]=o[k+2]=g[j];o[k+3]=255}if(!f.gv||f.gv.height!==n*3)f.gv=mkCanvas(n*(f.one?1:6),n*3);f.gv.getContext('2d').putImageData(d,i*n,0);f.gn=(f.gn||0)+1}
const FRANK={i0:0,hit:2,ow:3,i1:5,i3:6,shut:7};
// hands the most wanted picture to whoever has nothing to do
function forge(){while(FUSE.q.length){const w=FUSE.wks.find(w=>w.up&&!w.job);if(!w){if(FUSE.wks.length<FUSE.max&&FUSE.wks.every(w=>w.up))hire();return}
    let bi=-1,bs=99;const spare=FUSE.wks.filter(w=>w.up&&!w.job).length>1||FUSE.wks.length<FUSE.max;FUSE.q.forEach((t,i)=>{if(t.fr!=='i0'&&!t.f.view||t.hi&&!spare)return;const s=FRANK[t.fr]*2+(t.f.now?0:3)+(t.hi?40:0);if(s<=bs){bs=s;bi=i}});if(bi<0)return;
    const t=w.job=FUSE.q.splice(bi,1)[0],f=t.f;w.w.postMessage({id:f.id,parts:f.parts.map(partSpec),wear:f.wear,tokens:(f.tokens||[]).map(partSpec),N:t.hi?FINE:f.N,fr:t.fr,one:f.one,view:f.view||null})}}
let FORGE_SRC='',FORGE_WASM='';/*@@WORKER@@*/
function fig(parts,o={}){parts=parts.slice(0,4);const wear=o.wear,tok=o.tokens,key=figKey(parts,wear,tok)+(o.N?'@'+o.N:'');
  if(!o.N&&parts.length===1&&!(wear&&wear.length)&&!(tok&&tok.length)&&(!isMe(parts[0])||parts[0]==='me'&&GFX.c&&GFX.c.me)){const g=GFX.c&&GFX.c[parts[0]];return{base:parts[0],strip:stripOf(parts[0]),...g,ready:()=>img(stripOf(parts[0])).ok}}
  let f=FUSE.map.get(key);if(f){FUSE.map.delete(key);FUSE.map.set(key,f);if(o.now)f.now=1;return f}
  f={key,parts,wear,tokens:tok,got:{},any:false,base:isMe(parts[0])?'me':parts[0],second:parts[1],one:!!o.still,N:o.N||FUSE.N,now:o.now?1:0};FUSE.map.set(key,f);
  const ask=()=>{if(f.any||f.id||f.gone||!DOM||FUSE.ok===false||!FUSE.src)return;f.id=FUSE.seq++;for(const fr of o.still?['i0']:['i0','hit','ow','i1','i3','shut'])FUSE.q.push({f,fr});forge()};
  if(OVEN.has.has(key))fromOven(f).then(ok=>{if(!ok)ask()});else ask();
  while(FUSE.map.size>34||FUSE.map.size>12&&figBytes()>64e6){const k=FUSE.map.keys().next().value,q=FUSE.map.get(k);q.gone=1;FUSE.q=FUSE.q.filter(t=>t.f!==q);FUSE.map.delete(k)}
  return f}
// Finished figures are kept on the phone, so nothing is sculpted twice
const OVEN={db:null,has:new Set(),v:'d5|'};
function openOven(){if(!DOM||!window.indexedDB)return Promise.resolve();return new Promise(r=>{let done=0;const end=()=>{if(!done){done=1;r()}};setTimeout(end,900);try{const q=indexedDB.open('claymash-figures',1);q.onupgradeneeded=()=>q.result.createObjectStore('f',{keyPath:'k'}).createIndex('t','t');q.onerror=end;q.onsuccess=()=>{OVEN.db=q.result;try{const g=OVEN.db.transaction('f').objectStore('f').getAllKeys();g.onerror=end;g.onsuccess=()=>{for(const k of g.result)if(k.startsWith(OVEN.v))OVEN.has.add(k.slice(OVEN.v.length));else OVEN.db.transaction('f','readwrite').objectStore('f').delete(k);end()}}catch(e){end()}}}catch(e){end()}})}
function keepFig(f){if(!OVEN.db||!f.cv||!f.key||Object.keys(f.got).length<6)return;try{const both=(b,g)=>{if(!b)return;try{const st=OVEN.db.transaction('f','readwrite').objectStore('f');st.put({k:OVEN.v+f.key,b,g,gx:f.gx,gy:f.gy,u:f.u,N:f.N,view:f.view,t:Date.now()});OVEN.has.add(f.key);if(OVEN.has.size>120){let n=24;st.index('t').openCursor().onsuccess=e=>{const c=e.target.result;if(!c||n--<=0)return;OVEN.has.delete(c.value.k.slice(OVEN.v.length));c.delete();c.continue()}}}catch(e){}};f.cv.toBlob(b=>f.gv?f.gv.toBlob(g=>both(b,g),'image/webp',.8):both(b),'image/webp',.9)}catch(e){}}
function fromOven(f){return new Promise(r=>{try{const q=OVEN.db.transaction('f').objectStore('f').get(OVEN.v+f.key);q.onerror=()=>r(false);q.onsuccess=()=>{const v=q.result;if(!v||!v.b){r(false);return}const i=new Image(),u=URL.createObjectURL(v.b);i.onload=()=>{f.cv=mkCanvas(v.N*6,v.N);f.cv.getContext('2d').drawImage(i,0,0);URL.revokeObjectURL(u);Object.assign(f,{gx:v.gx,gy:v.gy,u:v.u,N:v.N,view:v.view,any:true});for(let j=0;j<6;j++)f.got[j]=1;if(v.view)finer(f);if(v.g){const j=new Image(),w=URL.createObjectURL(v.g);j.onload=()=>{f.gv=mkCanvas(j.naturalWidth,j.naturalHeight);f.gv.getContext('2d').drawImage(j,0,0);f.gn=(f.gn||0)+1;URL.revokeObjectURL(w)};j.src=w}(f.wait||[]).forEach(q=>q());f.wait=null;r(true)};i.onerror=()=>r(false);i.src=u}}catch(e){r(false)}})}
// two bodies on their way to becoming one: a black ball with the light of both chasing round it
function clayBall(c,x,y,r,cols,rot){c.save();c.globalCompositeOperation='lighter';cols.forEach((k,i)=>c.drawImage(glowPic(k),x-r*2.1+Math.cos(rot+i*3.14)*r*.3,y-r*2.1+Math.sin(rot+i*3.14)*r*.3,r*4.2,r*4.2));c.globalCompositeOperation='source-over';c.fillStyle='#07050c';c.beginPath();c.arc(x,y,r*.80,0,7);c.fill();c.globalCompositeOperation='lighter';c.lineCap='round';for(let i=0;i<9;i++){const a=rot*(1+i*.13)+i*.7;c.strokeStyle=cols[i%cols.length];c.globalAlpha=.75;c.lineWidth=r*.09;c.beginPath();c.ellipse(x,y,r*(.78+.10*Math.sin(i*2.1+rot)),r*(.24+.09*(i%5)),a,.3,2.6);c.stroke()}c.restore()}
const figReady=f=>f.strip?img(f.strip).ok:f.any||f.bad||FUSE.ok===false;
// draws a figure standing on (x,y). S = pixels for one unit of its size (a creature is about two units tall)
function drawFig(c,f,fr,x,y,S,o={}){let im,N=320,i=FRI[fr]||0,g=f;
  if(f.strip){const a=img(f.strip);if(!a.ok)return false;im=a.im;N=a.h}
  else if(f.any){im=f.cv;N=f.N;if(!f.got[i])i=f.got[FRI[fr==='ow'?'i0':fr]]?FRI[fr]:0;if(!f.got[i])i=0}
  else{ // not forged yet (or it can't be): show the first creature, with the second one peeking over its shoulder
    g=GFX.c&&GFX.c[f.base];const a=img(stripOf(f.base));if(!a.ok||!g)return false;if(f.second&&FUSE.ok===false){const b=GFX.c[f.second],q=img('c_'+f.second);if(q.ok){const W=S*.62/b.u;c.save();c.translate(x+(o.flip?-1:1)*S*.55,y-S*.9);c.drawImage(q.im,0,0,q.h,q.h,-b.gx*W,-b.gy*W,W,W);c.restore()}}im=a.im;N=a.h}
  const W=S/g.u;c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);c.scale((o.flip?-1:1)*(o.sx||1),o.sy||1);if(o.a!=null)c.globalAlpha*=o.a;
  c.drawImage(im,i*N,0,N,N,-g.gx*W,-g.gy*W,W,W);
  if(o.flash>0){c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,o.flash);c.drawImage(im,i*N,0,N,N,-g.gx*W,-g.gy*W,W,W)}
  c.restore();return true}
// how big a rival stands there, arms that reach far out left aside
const rivU=id=>{const g=GFX.r&&GFX.r[id];return g?g.w||g.u:.5};
// how large somebody stands behind the table: nobody's head leaves the screen, and on a phone held sideways the name lies above them, and whoever has a crown, a wheel or a funnel up there (t: how much is free above them) gets smaller rather than wear it on their head
const rivS=id=>{const R=Q.rival,g=GFX.r&&GFX.r[id]||{},S=Math.min(R.S,R.H*rivU(id),g.gt?(R.x-3)*g.u/.47:1e9);/* a gate is as wide as its picture and may not lose a pillar at the edge */return g.t==null?S:Math.min(S,(R.y-(Q.port?SAFE.t+1:Q.plate))*g.u/(1-g.t))};
function drawRival(c,id,fr,x,y,S,o={}){const g=GFX.r&&GFX.r[id],a=img('r_'+id);if(!a.ok||!g)return;const W=S/g.u,i=RRI[fr]||0;c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);c.scale((o.flip?-1:1)*(o.sx||1),o.sy||1);c.drawImage(a.im,i*a.h,0,a.h,a.h,-g.gx*W,-g.gy*W,W,W);c.restore()}
const thingAt=n=>{const g=GFX.th&&GFX.th[n];return g?[(g.i%5)*320,Math.floor(g.i/5)*320,g]:null};
// a picture at the size it is drawn at, made once: copying is much cheaper than stretching (and looks better)
const KEPT=new Map();let keptPx=0;
function atSize(key,w,h,paint){w=Math.max(1,Math.round(w*DPR));h=Math.max(1,Math.round(h*DPR));const k=key+'|'+w+'|'+h;let q=KEPT.get(k);if(q)return q;q=mkCanvas(w,h);const x=q.getContext('2d');x.imageSmoothingQuality='high';x.scale(DPR,DPR);if(paint(x)===false)return null;KEPT.set(k,q);keptPx+=w*h;for(const[z,o]of KEPT){if(keptPx<5e6||z===k)break;KEPT.delete(z);keptPx-=o.width*o.height}return q}
function putKept(c,q,x,y){if(!q)return;const s=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(q,Math.round(x*DPR)/DPR,Math.round(y*DPR)/DPR,q.width/DPR,q.height/DPR);c.imageSmoothingEnabled=s}
function drawThing(c,n,x,y,S,o={}){const t=thingAt(n);if(!t)return;const[sx,sy,g]=t,W=S/g.u;let im=img('things');if(!im.ok)return;im=im.im;let X=sx,Y=sy;if(o.col){const q=tinted('things',sx,sy,320,320,o.col);if(!q)return;im=q;X=0;Y=0}
  if(o.keep&&!o.rot){const q=atSize(n+(o.col||''),W,W,k=>k.drawImage(im,X,Y,320,320,0,0,W,W));c.save();if(o.a!=null)c.globalAlpha*=o.a;putKept(c,q,x-g.gx*W,y-g.gy*W);if(n.startsWith('cloth'))thingCap(c,'g_things',g.i,5,x-g.gx*W,y-g.gy*W,W,y,{mb:y+Q.S*.34,mh:2});c.restore();return}
  c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);c.scale(o.sx||1,o.sy||1);if(o.a!=null)c.globalAlpha*=o.a;c.drawImage(im,X,Y,320,320,-g.gx*W,-g.gy*W,W,W);if(!n.startsWith('splat'))thingCap(c,'g_things',g.i,5,-g.gx*W,-g.gy*W,W,y);c.restore()}
function drawTool(c,k,x,y,h,o={}){const i=TK.indexOf(k),im=img('tools');if(!im.ok||i<0)return;c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);c.scale(o.sx||1,o.sy||1);if(o.a!=null)c.globalAlpha*=o.a;c.drawImage(im.im,(i%6)*240,Math.floor(i/6)*240,240,240,-h/2,-h/2,h,h);thingCap(c,'g_tools',i,6,-h/2,-h/2,h,y+h*.42);c.restore()}
function drawBadge(c,f,x,y,h){const i=FK.indexOf(f),im=img('badges');if(im.ok&&i>=0)c.drawImage(im.im,i*128,0,128,128,x-h/2,y-h/2,h,h)}
function drawThumb(c,k,x,y,h){const i=(GFX.thumbs||[]).indexOf(k),im=img('thumbs');if(im.ok&&i>=0)c.drawImage(im.im,(i%10)*200,Math.floor(i/10)*200,200,200,x-h/2,y-h/2,h,h)}
// lighter and darker versions of a colour
const hexRGB=h=>h.length<6?[1,2,3].map(i=>parseInt(h[i]+h[i],16)):[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),toHex=a=>'#'+a.map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');
const blend=(a,b,t)=>{const A=hexRGB(a),B=hexRGB(b);return toHex(A.map((v,i)=>mix(v,B[i],t)))};
// name:u is an apex without its chains
const stripOf=k=>'c_'+k.replace(':','_'),partCol=k=>{if(k==='egg')return'#ff8a3a';k=bare(k);const f=CR[k]?CR[k].f:'stone';return FAMS[f].col};
