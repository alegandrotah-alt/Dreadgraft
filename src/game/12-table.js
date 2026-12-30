// ---------- the table: layout and drawing ----------
// What you read stands on black glass with cut corners and a seam of light; what you press is forged metal.
let W=390,H=844,DPR=1,cv=null,cx=null,SAFE={t:0,b:0,l:0,r:0},NOW=0,DT=0;
const INK='#08060d',TX='#f0ebf8',TX2='#aaa1c0',PAPER='#15121d',DISP='Gothic,"Times New Roman",serif',TXT='Petch,system-ui,sans-serif';
const RM=()=>DOM&&(SET.calm||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches));
// mine is cold, theirs is red
const MINE='#9fd4ff',THEIRS='#ff4a36';
// the arenas are pictures (tools/arenas.py: b_<name>_p upright, _l sideways, _v wide). a: its light, dust: what flies when something hits the floor
const LOOK={
 sill:{a:'#9be23a',sky:['#0b120a','#3c5f1a'],dust:['#5b5a2c','#9be23a','#2a2a18']},
 sink:{a:'#4fd0ff',sky:['#07131c','#176f8c'],dust:['#7fb8c6','#c4f6ff','#1d4a5c']},
 pantry:{a:'#ff4a5e',sky:['#14050a','#7c1628'],dust:['#8a2a2c','#ff6a6a','#3a0c12']},
 kiln:{a:'#ff8a3a',sky:['#140808','#9c3a10'],dust:['#6b4a34','#ffb060','#2a1a14']},
 fuse:{a:'#ffd04a',sky:['#0a0d18','#6a5e30'],dust:['#6a7488','#ffe08a','#2a3040']},
 cellar:{a:'#cfe4ff',sky:['#0b0e13','#4a5c70'],dust:['#8a94a4','#e6f0ff','#30363f']},
 attic:{a:'#b070ff',sky:['#0a0618','#4c288e'],dust:['#4a3a6c','#d0a8ff','#1c1430']},
 wheel:{a:'#ff5a36',sky:['#120406','#8c1c0e'],dust:['#5a4438','#ffb060','#1c1216']},
 yard:{a:'#ffc07a',sky:['#17131a','#8c6038'],dust:['#8a7460','#ffd8a0','#40342c']},
 tram:{a:'#5affd0',sky:['#061214','#1f6e66'],dust:['#5f6a68','#a8ffe6','#26302f']},
 market:{a:'#ff9a5a',sky:['#12081c','#74305e'],dust:['#80605c','#ffb890','#3a2838']},
 works:{a:'#7fc0ff',sky:['#4a6080','#a8bcd8'],dust:['#dfe8f4','#ffffff','#8094b0']}};
const TILECOL={puddle:'#8cff3a',patch:'#ff4a6a',hot:'#ff6a1a',ice:'#bfe8ff',sugar:'#ff3a78',dark:'#7a3aff',upside:'#ffc51c',echo:'#36e6d0'};
const V={fig:new Map(),hand:[],parts:[],fly:[],tags:[],pots:[{},{}],tw:[],shake:0,phase:'off',look:'sill',speed:1,fx:[]};
// where everything goes
let Q={};
function layout(){const p=H>=W*1.02;const st=SAFE.t,sb=SAFE.b;let q;
  if(p){const h=H-st-sb,cw=Math.min(W*.325,h*.21,190),S=Math.min(cw/2.32,h*.0665),edge=st+h*.148;
    q={port:1,S,cw,edge,row:[st+h*.545,st+h*.318],cxs:[-1,0,1].map(i=>W/2+i*cw),mid:st+h*.372,rival:{x:W/2,y:edge+h*.016,S:Math.min(h*.104,W*.25),H:h*.172},
      pot:[{x:Math.max(W*.14,W/2-cw*1.28,46),y:st+h*.972,h:h*.098},{x:Math.min(W/2+cw*1.24,W-Math.max(46,h*.058)),y:edge+h*.030,h:h*.100}],
      hand:{x:W/2,y:st+h*.712,w:Math.min(W*.292,h*.146,168),gap:Math.min(W*.018,10)},slam:{x:W/2,y:st+h*.908,w:Math.min(W*.40,h*.195,230)},deck:{x:Math.min(W*.86,W/2+cw*1.28),y:st+h*.914,w:Math.min(W*.15,h*.075,84)},
      undo:{x:Math.min(W*.86,W/2+cw*1.28),y:st+h*.914-Math.min(W*.15,h*.075,84)*.68-25},lean:h*.075,name:{x:W/2-cw*1.44,y:st+h*.028},menu:{x:0,y:0},strip:{x:W/2,y:st+h*.905,w:Math.min(W-20,460),h:h*.165}}}
  else{const h=H-st-sb,l=SAFE.l,r=SAFE.r,w=W-l-r,right=Math.min(w*.34,h*.86,430),left=Math.min(w*.155,h*.36,190),mid=w-right-left,cw=Math.min(mid/3.05,h*.46,250),S=Math.min(cw/2.32,h*.150),mx=l+left+mid/2,rx=W-r-right/2;
    q={port:0,S,cw,edge:st+h*.12,row:[st+h*.905,st+h*.435],cxs:[-1,0,1].map(i=>mx+i*cw),mid:st+h*.50,rival:{x:l+left*.5,y:st+h*.440,S:Math.min(h*.20,left*.50),H:h*.40},plate:st+(h<360?42:58),
      pot:[{x:l+left*.52,y:st+h*.935,h:h*.185},{x:l+left*.52,y:st+h*.602,h:h*.155}],
      hand:{x:rx,y:st+h*.375,w:Math.min(right*.31,h*.27),gap:right*.014,max:right-12},slam:{x:rx-right*.10,y:st+h*.80,w:Math.min(right*.52,h*.44)},deck:{x:rx+right*.34,y:st+h*.84,w:Math.min(right*.17,h*.16)},
      undo:{x:rx+right*.34,y:st+h*.655},lean:0,name:{x:l+10,y:st+h*.03},menu:{x:0,y:0},strip:{x:rx,y:st+h*.80,w:right*.97,h:h*.32}}}
  // on short phones the last card's corner lay under the undo button: the pile gets smaller and goes down, the cards go up by what is left
  const over=()=>q.hand.y+q.hand.w*.68+3-(q.undo.y-22);if(p&&over()>0){const h=H-st-sb,d=q.deck,low=d.y+d.w*.66+h*.008;d.w*=.87;d.y=low-d.w*.66;q.undo.y=d.y-d.w*.68-25;q.hand.y-=Math.max(0,over())}
  // with a wonder in play the pots move over, and its stand gets a place beside them
  if(G&&G.D&&G.D.side.some(S=>S.wn)){const L=SAFE.l;if(p){const h=H-st-sb,a=q.pot[0],b=q.pot[1],z=Math.min(W*.145,h*.066),z1=Math.min(W*.112,h*.052),dl=q.deck.x-q.deck.w*.5;a.x=Math.max(W*.112,a.h*.52)+L;const wx=a.x+a.h*.47+z*.5;b.x=W-Math.max(b.h*.50,W*.09);q.won=[{x:wx,y:a.y-1,h:z},{x:b.x-b.h*.45-z1*.52,y:b.y,h:z1}];const x0=wx+z*.5+4,x1=dl-6;q.slam.x=(x0+x1)/2;q.slam.w=Math.min(q.slam.w,(x1-x0)*1.02)}
    else{const w=W-L-SAFE.r,right=Math.min(w*.34,H*.86,430),left=Math.min(w*.155,(H-st-sb)*.36,190),z=Math.min(left*.37,(H-st-sb)*.13);q.pot[0].x=q.pot[1].x=L+Math.max(left*.36,30);q.won=q.pot.map(P=>({x:P.x+P.h*.45+z*.52,y:P.y,h:Math.min(z,P.h*.8)}))}}
  q.pill=clamp(q.S*.48,19,38);
  // upright there is always room for a plate's name between your plates and your cards
  if(q.port)q.row[0]=Math.min(q.row[0],q.hand.y-q.hand.w*.68-(q.S*.36+q.pill*.5+clamp(q.S*.235,10.5,15)*1.9+8));
  Q=q;Q.cards=n=>{const g=Q.hand,mx=Q.port?W-16:g.max,W1=n>3?Math.min(g.w,Math.max(g.w*.78,(mx-g.gap*(n-1))/n)):g.w,step=n>1?Math.min(W1+g.gap,(mx-W1)/(n-1)):0;return Array.from({length:n},(_,i)=>({x:g.x+(i-(n-1)/2)*step,y:g.y+(n>3?Math.abs(i-(n-1)/2)*2:0),w:W1,h:W1*1.36,r:(i-(n-1)/2)*.022}))};V.bg=null;return q}
const plateAt=(s,l)=>({x:Q.cxs[l],y:Q.row[s]});
// a tool waits at the right of its plate, never off the screen
const toolX=l=>Math.min(Q.cxs[l]+Q.S*.90,(Q.port?W-SAFE.r:Q.hand.x-Q.strip.w*.5)-Q.S*.46),toolAt=l=>({x:toolX(l),y:Q.row[0]-Q.S*.18});
const rr=(c,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
// a plate with its corners cut off
const cutR=(c,x,y,w,h,k)=>{k=Math.min(k,w/2,h/2);c.beginPath();c.moveTo(x+k,y);c.lineTo(x+w-k,y);c.lineTo(x+w,y+k);c.lineTo(x+w,y+h-k);c.lineTo(x+w-k,y+h);c.lineTo(x+k,y+h);c.lineTo(x,y+h-k);c.lineTo(x,y+k);c.closePath()};
const lumOf=h=>{const[r,g,b]=hexRGB(h.slice(0,7));return(r*.3+g*.59+b*.11)/255},onCol=h=>lumOf(h)>.46?INK:TX;
// a panel of black glass; col other than PAPER makes a lit plate
function paper(c,x,y,w,h,col,o={}){const k=Math.min(9,h*.30),dk=lumOf(col)<.3;c.save();if(o.rot){c.translate(x+w/2,y+h/2);c.rotate(o.rot);c.translate(-x-w/2,-y-h/2)}
  if(o.sh!==0){c.fillStyle='rgba(0,0,0,.45)';cutR(c,x+1,y+(o.sh||3),w,h,k);c.fill()}const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,dk?blend(col,'#ffffff',.09):blend(col,'#ffffff',.18));g.addColorStop(1,dk?blend(col,'#000000',.25):blend(col,'#000000',.12));c.fillStyle=g;c.globalAlpha*=dk?.94:1;cutR(c,x,y,w,h,k);c.fill();c.lineWidth=1.2;c.strokeStyle=o.edge||(dk?'rgba(190,180,220,.34)':'rgba(255,255,255,.55)');c.stroke();c.restore()}
// a soft ball of light in one colour, made once
const GLOWS=new Map();function glowPic(col){let q=GLOWS.get(col);if(q)return q;q=mkCanvas(64,64);const x=q.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32),[r,gg,b]=hexRGB(col);g.addColorStop(0,`rgba(${mix(r,255,.75)|0},${mix(gg,255,.75)|0},${mix(b,255,.75)|0},1)`);g.addColorStop(.18,`rgba(${mix(r,255,.25)|0},${mix(gg,255,.25)|0},${mix(b,255,.25)|0},.85)`);g.addColorStop(.45,`rgba(${r},${gg},${b},.30)`);g.addColorStop(1,`rgba(${r},${gg},${b},0)`);x.fillStyle=g;x.fillRect(0,0,64,64);GLOWS.set(col,q);if(GLOWS.size>70)GLOWS.delete(GLOWS.keys().next().value);return q}
// big lights are kept at the size they are drawn at, and laid over instead of added: stretching and adding cost half the frame, and on a dark table nobody sees the difference
const GLOWB=new Map();let glowPx=0;
function glowBig(col,d){const k=col+d;let q=GLOWB.get(k);if(q)return q;q=mkCanvas(d,d);const x=q.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(glowPic(col),0,0,d,d);GLOWB.set(k,q);glowPx+=d*d;for(const[z,o]of GLOWB){if(glowPx<3e6||z===k)break;GLOWB.delete(z);glowPx-=o.width*o.height}return q}
const glow=(c,x,y,r,col,a=1)=>{const d=Math.max(1,Math.round(r*DPR/8))*16;c.save();c.globalAlpha=Math.min(1,c.globalAlpha*a*1.12);if(d>=64){/* a very big one is kept at half its size: it is all soft, and four of them at full size threw each other out of the cache */const h=d>800;c.imageSmoothingEnabled=h;c.drawImage(glowBig(col,h?d>>1:d),x-d/2/DPR,y-d/2/DPR,d/DPR,d/DPR)}else c.drawImage(glowPic(col),x-r,y-r,r*2,r*2);c.restore()};
// a line of light: dark groove, wide glow, thin bright core
function seam(c,path,col,w,a=1){c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha*=a;c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=w*2.6;path();c.stroke();c.globalCompositeOperation='lighter';c.strokeStyle=col;for(const[k,q]of[[5,.10],[2.8,.20],[1.3,.55]]){c.globalAlpha=a*q;c.lineWidth=w*k;path();c.stroke()}c.globalAlpha=a*.9;c.strokeStyle=blend(col,'#ffffff',.6);c.lineWidth=Math.max(.8,w*.55);path();c.stroke();c.restore()}
const font=(px,w,f)=>`${w||600} ${Math.round(px*10)/10}px ${f||TXT}`;
function say(c,t,x,y,px,col,o={}){c.font=font(px,o.w||600,o.f);c.textAlign=o.al||'center';c.textBaseline=o.bl||'middle';if(o.st){c.lineWidth=o.lw||px*.22;c.lineJoin='round';c.strokeStyle=o.st;c.strokeText(t,x,y)}c.fillStyle=col;c.fillText(t,x,y)}
function wrap(c,t,w){const out=[];let l='';for(const q of t.split(' ')){const n=l?l+' '+q:q;if(c.measureText(n).width>w&&l){out.push(l);l=q}else l=n}if(l)out.push(l);return out}
const fit=(c,t,w,px,wt,f)=>{c.font=font(px,wt,f);const m=c.measureText(t).width;return m>w?px*w/m:px};

// ---------- the arena ----------
const BGM=8,ARENA={p:.148,l:.12,v:.56,u:1,h:1}; // where the floor begins, in shares of the picture's height. u and h are skies only: v's and l's, sharper
// draws an arena so that the edge of its floor lies at e: the sky keeps to the edge from above, the floor from below
// kind: one letter for both, or one for the sky and one for the floor
function drawArena(c,name,kind,w,h,e,again){let ok=true;const[s,f=s]=kind,part=(q,go)=>{const a=img('b_'+name+'_'+q);if(a.ok)go(a.im,a.w,a.h,ARENA[q]);else{ok=false;if(!a.bad)(a.wait=a.wait||[]).push(again||(()=>{V.bg=null}))}};
  part(s,(im,iw,ih,q)=>{const ie=Math.round(ih*q),k=Math.max(w/iw,e/ie),sw=w/k,sh=e/k;c.drawImage(im,(iw-sw)/2,Math.max(0,ie-sh),sw,Math.min(sh,ie),0,0,w,e+.5)});part(f,(im,iw,ih,q)=>{const ie=Math.round(ih*q),k=Math.max(w/iw,(h-e)/(ih-ie)),sw=w/k,sh=(h-e)/k;c.drawImage(im,(iw-sw)/2,ie,sw,sh,0,e,w,h-e)});return ok}
function buildBG(){const L=LOOK[V.look]||LOOK.sill,b=mkCanvas(W*DPR,H*DPR),c=b.getContext('2d');c.scale(DPR,DPR);c.imageSmoothingQuality='high';const e=Q.edge;V.bgKey=W+'x'+H+V.look;
  let g=c.createLinearGradient(0,0,0,e*1.2);g.addColorStop(0,L.sky[0]);g.addColorStop(1,L.sky[1]);c.fillStyle=g;c.fillRect(0,0,W,H);g=c.createLinearGradient(0,e,0,H);g.addColorStop(0,blend(L.sky[1],'#000000',.35));g.addColorStop(1,'#08070b');c.fillStyle=g;c.fillRect(0,e,W,H);drawArena(c,V.look,Q.port?'p':'hl',W,H,e);
  // the arena steps back, so that whatever stands on it comes forward; a pool of light lies between the altars
  c.save();c.globalCompositeOperation='multiply';const lx=Q.cxs[1],sw=Q.cw*2.3;g=c.createLinearGradient(0,e,0,H);g.addColorStop(0,'#ffffff');g.addColorStop(.16,'#d2cdda');g.addColorStop(.5,'#aaa5b6');g.addColorStop(1,'#77728a');c.fillStyle=g;c.fillRect(0,e,W,H-e);g=c.createLinearGradient(lx-sw,0,lx+sw,0);g.addColorStop(0,'#6e6a7e');g.addColorStop(.30,'#e4e0ea');g.addColorStop(.5,'#ffffff');g.addColorStop(.70,'#e4e0ea');g.addColorStop(1,'#6e6a7e');c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();
  if(LQ())horizon(c,e);V.fm=LQ()?floorMap(Q.port?'p':'l',e,()=>{V.bg=null}):null;groundAltars(c);if(LQ())for(let i=0;i<4;i++)puffBase(i);
  // darker where cards and buttons lie
  if(Q.port){g=c.createLinearGradient(0,Q.row[0]+Q.S*.2,0,H);g.addColorStop(0,'rgba(6,4,10,0)');g.addColorStop(.35,'rgba(6,4,10,.56)');g.addColorStop(1,'rgba(6,4,10,.86)');c.fillStyle=g;c.fillRect(0,Q.row[0],W,H)}
  else{const x=Q.hand.x-Q.strip.w*.5;g=c.createLinearGradient(x-Q.cw*.35,0,x+Q.cw*.3,0);g.addColorStop(0,'rgba(6,4,10,0)');g.addColorStop(1,'rgba(6,4,10,.72)');c.fillStyle=g;c.fillRect(x-Q.cw*.35,0,W,H);g=c.createLinearGradient(0,0,Q.cxs[0]-Q.cw*.4,0);g.addColorStop(0,'rgba(6,4,10,.70)');g.addColorStop(1,'rgba(6,4,10,0)');c.fillStyle=g;c.fillRect(0,0,Q.cxs[0],H)}
  // the lanes: a groove between the two altars, red on their side and cold on yours
  const y1=Q.row[1]+Q.S*.42,y0=Q.row[0]-Q.S*.52,m=(y0+y1)/2;g=c.createLinearGradient(0,y1,0,y0);g.addColorStop(0,'rgba(0,0,0,.0)');g.addColorStop(.5,'rgba(0,0,0,.34)');g.addColorStop(1,'rgba(0,0,0,0)');
  if(y0-y1>14&&!V.lk)for(let l=0;l<3;l++){const x=Q.cxs[l],w=Q.S*.36;c.fillStyle=g;c.beginPath();c.moveTo(x-w*.86,y1);c.lineTo(x+w*.86,y1);c.lineTo(x+w*1.05,y0);c.lineTo(x-w*1.05,y0);c.fill();for(const[a,z,col]of[[y1,m-Q.S*.20,THEIRS],[m+Q.S*.20,y0,MINE]])for(const d of[-1,1])seam(c,()=>{c.beginPath();c.moveTo(x+d*w*mix(.86,1.05,(a-y1)/(y0-y1)),a);c.lineTo(x+d*w*mix(.86,1.05,(z-y1)/(y0-y1)),z)},col,1.0,.42)}
  if(V.scene==='duel'&&G)glow(c,Q.rival.x,Q.rival.y-Q.rival.S*.8,Q.rival.S*1.7,THEIRS,.20);
  const big=V.bg=mkCanvas((W+BGM*2)*DPR,(H+BGM*2)*DPR);big.getContext('2d').drawImage(b,0,0,big.width,big.height)}
// copies a piece of the background to the same place on the screen
const copyBG=(c,x,y,w,h,ox,oy)=>{const X=Math.round((x+BGM)*DPR),Y=Math.round((y+BGM)*DPR);c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(V.bgNow||V.bg,X,Y,Math.round(w*DPR),Math.round(h*DPR),X-Math.round((BGM-ox)*DPR),Y-Math.round((BGM-oy)*DPR),Math.round(w*DPR),Math.round(h*DPR));c.restore()};
// an altar in five pieces that don't quite fit any more
const CRACK=[.15,1.35,2.75,3.9,5.1];
function brokenPlate(c,s,p,r){glow(c,p.x,p.y,r*1.1,s?THEIRS:MINE,.35);CRACK.forEach((a,i)=>{const b=i===4?CRACK[0]+6.283:CRACK[i+1],m=(a+b)/2,d=r*(.16+.07*(i%2)),dx=Math.cos(m)*d,dy=Math.sin(m)*d*.5,q=r*2.4;c.save();c.translate(dx,dy);
    c.beginPath();c.moveTo(p.x+Math.cos(m)*r*.10,p.y+Math.sin(m)*r*.05);c.lineTo(p.x+Math.cos(a)*r*.45,p.y+Math.sin(a+.16)*r*.23);c.lineTo(p.x+Math.cos(a)*q,p.y+Math.sin(a)*q*.5);c.lineTo(p.x+Math.cos(m)*q*1.3,p.y+Math.sin(m)*q*.65);c.lineTo(p.x+Math.cos(b)*q,p.y+Math.sin(b)*q*.5);c.lineTo(p.x+Math.cos(b)*r*.45,p.y+Math.sin(b+.16)*r*.23);c.closePath();c.clip();c.translate(p.x,p.y);c.rotate((i%2?-.05:.06)*(1+i*.2));c.translate(-p.x,-p.y);drawThing(c,s?'plateB':'plateA',p.x,p.y+r*.10,Q.S*.98);c.restore()})}
const ring=(c,x,y,rx,ry,col,w,a)=>{c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.stroke()};
const isGap=l=>l===1&&!!G&&G.D.rules.includes('gap');
function plateBase(c,s,l){if(isGap(l))return;const p=plateAt(s,l),r=Q.S*.98,aw=r*3.1,ah=r*2.4;if(img('things').ok)putKept(c,atSize('altar'+s,aw,ah,k=>{contact(k,aw/2,ah*.6+r*.20,r*1.12*1.32,r*.52*1.38,.61);drawThing(k,s?'plateB':'plateA',aw/2,ah*.6+r*.10,Q.S*.98)}),p.x-aw/2,p.y-ah*.6)}
function drawPlate(c,s,l){const p=plateAt(s,l),r=Q.S*.98,t=V.tiles&&V.tiles[l],hot=V.over&&V.over.s===s&&V.over.l===l;if(isGap(l)){brokenPlate(c,s,p,r);return}if(!inStill('r'+s))plateBase(c,s,l);
  if(t){const k=TILECOL[t],y=p.y-r*.01,T=NOW/1000;c.save();glow(c,p.x,y,r*.95,k,t==='dark'?.55:.62);c.globalAlpha=t==='dark'?.80:.30;c.fillStyle=t==='dark'?'#06030f':k;c.beginPath();c.ellipse(p.x,y,r*.68,r*.34,0,0,7);c.fill();c.globalCompositeOperation='lighter';
    if(t==='puddle'||t==='echo'){const n=t==='echo'?3:2;for(let i=0;i<n;i++){const q=((T*(t==='echo'?.4:.3)+i/n)%1);ring(c,p.x,y,r*.72*q,r*.36*q,k,2.2,(1-q)*.9)}}
    else if(t==='hot'){for(let i=1;i<4;i++)ring(c,p.x,y,r*.21*i,r*.105*i,i===2?'#ffd27a':k,2,.5+.3*Math.sin(T*3+l+i))}
    else if(t==='upside'){c.globalCompositeOperation='source-over';c.fillStyle=k;c.globalAlpha=.95;for(const d of[-1,1]){c.beginPath();c.moveTo(p.x+d*r*.30,y+d*r*.17);c.lineTo(p.x+d*r*.30-r*.13,y-d*r*.08);c.lineTo(p.x+d*r*.30+r*.13,y-d*r*.08);c.fill()}}
    else if(t==='patch'){const R=rng32(l*7+3);for(let i=0;i<9;i++){const a=R()*6.28,q=Math.sqrt(R())*.66,h=r*(.07+.05*R())*(1+.25*Math.sin(T*2+i));c.globalAlpha=.8;c.drawImage(glowPic(k),p.x+Math.cos(a)*q*r-h,y+Math.sin(a)*q*r*.5-h*.7,h*2,h*1.4)}}
    else if(t==='sugar'){c.strokeStyle=k;c.lineWidth=2.4;c.globalAlpha=.9;c.beginPath();c.moveTo(p.x-r*.46,y);c.lineTo(p.x+r*.46,y);for(let i=-3;i<=3;i++){c.moveTo(p.x+i*r*.13-r*.03,y-r*.09);c.lineTo(p.x+i*r*.13+r*.03,y+r*.09)}c.stroke()}
    else if(t==='ice'){ring(c,p.x,y,r*.52,r*.26,'#ffffff',1.6,.8);ring(c,p.x,y,r*.40,r*.20,k,1.4,.7)}
    else if(t==='dark'){c.globalAlpha=.55;ring(c,p.x,y,r*.60,r*.30,k,2.4,.8);ring(c,p.x,y,r*(.36+.04*Math.sin(T*1.6)),r*(.18+.02*Math.sin(T*1.6)),k,1.6,.6)}c.restore()}
  if(hot){c.save();c.globalCompositeOperation='lighter';ring(c,p.x,p.y-r*.02,r*1.02,r*.52,MINE,9,.22);ring(c,p.x,p.y-r*.02,r*1.02,r*.52,'#ffffff',3,.75+.25*Math.sin(NOW/90));c.restore()}
  else if(V.drag&&s===0&&V.phase==='plan'){c.save();c.setLineDash([7,7]);c.lineDashOffset=-NOW/60;ring(c,p.x,p.y-r*.02,r*1.0,r*.50,'rgba(190,226,255,.95)',2.4,.9);c.restore()}}
// how big a creature stands, by its power: you can see what is strong
const sizeFor=p=>clamp(.60+.42*Math.pow(Math.max(0,p)/900,.62),.58,Q.port?1.30:1.36);
// a number on an iron tag, edged with the light of its bloodlines
function pill(c,x,y,h,n,cols,o={}){const t=String(n),w=Math.max(h*1.75,numWidth(t,h*.62)+h*.80),k=h*.30;c.save();c.translate(x,y);if(o.k)c.scale(o.k,o.k);c.fillStyle='rgba(0,0,0,.55)';cutR(c,-w/2,-h/2+2.5,w,h,k);c.fill();const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'#2b2836');g.addColorStop(.5,'#15121c');g.addColorStop(1,'#0a080f');c.fillStyle=g;cutR(c,-w/2,-h/2,w,h,k);c.fill();
  const m=cols.length;c.lineWidth=Math.max(1.6,h*.085);cols.forEach((q,i)=>{c.save();if(m>1){c.beginPath();c.rect(-w/2-4+(w+8)*i/m,-h/2-4,(w+8)/m,h+8);c.clip()}c.strokeStyle=q;c.globalAlpha*=.35;c.lineWidth=h*.24;cutR(c,-w/2,-h/2,w,h,k);c.stroke();c.globalAlpha/=.35;c.lineWidth=Math.max(1.6,h*.085);c.strokeStyle=blend(q,'#ffffff',.22);c.stroke();c.restore()});drawNum(c,t,0,h*.01,h*.62,o.col||'#ffffff');c.restore();return w}
// ---------- one creature on the table ----------
// what the back row's altars keep the light from (your own row moves during a slam, so it brings its shadow along)
function groundAltars(c){if(!LQ())return;const r=Q.S*.98,s=sunAt();for(let l=0;l<3;l++){const p=plateAt(1,l),k=clamp((p.x-s.x)/Math.max(40,p.y-s.y),-.9,.9),y=p.y+r*.62;c.save();c.translate(p.x+k*r*.5,y);c.scale(1,.52);const g=c.createRadialGradient(0,0,r*.5,0,0,r*1.75);g.addColorStop(0,'rgba(2,1,5,.80)');g.addColorStop(.5,'rgba(2,1,5,.42)');g.addColorStop(1,'rgba(2,1,5,0)');c.fillStyle=g;c.fillRect(-r*2,-r*2,r*4,r*4);c.restore()}
}
function drawFigure(c,f){const S=Q.S*f.k*sizeFor(f.sp),bob=RM()?0:Math.sin(NOW/520+f.id*1.7)*.016,y=f.y-f.hop;let fr=f.fr;if(!fr){const t=(NOW/190+f.id*3)|0,m=t%24;fr=m===17?'shut':RM()?'i0':['i0','i0','i1','i1','i0','i0','i3','i3'][t%8]}
  const lq=LQ(),q=lq?underSrc(f,fr):null,flip=f.s===1,v=[f.x+f.ox-(f.px??f.x+f.ox),y-(f.py??y)];f.px=f.x+f.ox;f.py=y;
  if(q){if(f.shadow!==0&&!inStill('f'+f.id))underFig(c,f,q)}
  else if(f.shadow!==0){contact(c,f.x,f.y+Q.S*.03,(S*.74*(1-f.hop/(Q.S*7)))*1.32,(S*.26*(1-f.hop/(Q.S*7)))*1.38,(.52*clamp(1-f.hop/(Q.S*2.4),.25,1)*f.a)*1.4)}
  if(!q&&!f.cloth&&f.a>.6)glow(c,f.x,f.y,Q.S*1.05,f.cols[0],.26*f.a);
  if(f.mat&&!f.cloth)drawThing(c,'mat',f.x,f.y+1,Q.S*.92,{col:f.mat,a:.95*f.a,keep:1});
  if(f.cloth){const z=f.cloth.z,cl=f.cloth;c.save();if(cl.a>.5)glow(c,f.x,f.y-Q.S*(.5+.3*z)-cl.y,Q.S*(1.2+.35*z),cl.col,(.34+(RM()?0:.10*Math.sin(NOW/420+f.id)))*cl.a);drawThing(c,'cloth'+z,f.x,f.y+Q.S*.06-cl.y,Q.S*.86,{col:cl.col,a:cl.a,rot:cl.r||0,keep:1});c.restore();if(cl.y<Q.S*.4&&!f.under)return}
  const o={flip,sx:f.sx*(1-bob*.7),sy:f.sy*(1+bob),rot:f.rot,a:f.a,flash:f.flash,side:1-f.l,far:f.s===1,v,mb:f.y+Q.S*.40+PYAT(f.y),mh:3.4},q2=lq?figSrc(f.sprite,fr):null;if(q2)drawLit(c,q2,f.x+f.ox,y,S,o);else drawFig(c,f.sprite,fr,f.x+f.ox,y,S,o);
  if(gagged(f))gagArt(c,f,S,y);
  if(f.pin){c.save();c.globalAlpha=f.a;c.lineCap='round';for(let i=0;i<3;i++){const g=NOW/500+i*2.09,px=f.x+Math.cos(g)*S*.6,py=y-S*1.9+Math.sin(g)*S*.16,q=S*.12;for(const[w,k]of[[S*.11,INK],[S*.055,'#c79bff']]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(px-q,py-q);c.lineTo(px+q,py+q);c.moveTo(px+q,py-q);c.lineTo(px-q,py+q);c.stroke()}}c.restore()}}
function figPill(c,f){if(f.a<.5||(f.cloth&&!f.under)||f.nopill)return;const h=Q.pill,n=Math.round(f.sp);(V.notes=V.notes||[]).push({x:f.x,y:f.y+Q.S*.36,w:h*2.5,h});pill(c,f.x+f.ox*.6,f.y+Q.S*.36,h,Math.max(0,n),f.cols,{k:f.pk||1,col:f.numCol});
  if(f.cr&&!f.cr.copy&&f.cr.parts.some(p=>CA.includes(p))){const r=h*.46,w=Math.max(h*1.75,numWidth(String(Math.max(0,n)),h*.62)+h*.80);const k=f.cr.parts.find(p=>CA.includes(p)&&!(f.cr.free||[]).includes(p))||f.cr.parts.find(p=>CA.includes(p));sealAt(c,f.x+f.ox*.6-w/2-r*1.75,f.y+Q.S*.36,r,k,(f.cr.free||[]).includes(k)?{n:0,on:1}:apOf(f.s,k))}}
// ---------- cards ----------
const CARDC=new Map();
const TSHORT={thumb:'+300',pin:'All to 300',wire:'Half gone',sponge:'−450',pick:'−150, no skills',cutter:'Half-size copy',dryer:'+150, untouchable',table:'All move right',magnet:'Two trade places',glove:'Blocks all hits',match:'Core −300',can:'All +100, twice',mirror:'+150, copies skills',bag:'+2 cards next',glue:'Core +600',timer:'Lane fights twice',box:'One comes back',cracker:'Both slain'};
const trickText=(k,n)=>{const t=TRICKS[k];return t.nn||!n?t.n:t.n+' '+n};
// the same trick more than once is said once, with how often: [[trick, number, times]]
const trickSum=tr=>{const o=[];for(const[k,n]of tr){const q=o.find(q=>q[0]===k&&q[1]===n);if(q)q[2]++;else o.push([k,n,1])}return o},trickShort=tr=>trickSum(tr).map(([k,n,c])=>trickText(k,n)+(c>1?' ×'+c:''));
// a card: an iron frame, a black sun in the light of its bloodline, and the creature before it
const RELC='#9fb8d6';
// part: only what lies behind the creature ('back') or before it ('top'), for a card you can turn in the light (12e-cards.js)
function cardArt(cd,w,lite,part){if(lite&&cd.c&&!isTool(cd))cd={...cd,lite:1};const B_=part!=='top',T_=part!=='back';const k=(cd.m?'m'+cd.m.join('+')+cd.p+(cd.name||'')+(cd.wear||'')+(cd.x?'x'+cd.x.map(t=>t[0]).join():''):cd.c)+(cd.u?'~'+cd.u.join('+'):'')+(cd.ch?'^'+cd.ch:'')+'|'+Math.round(w*DPR);const k2=k+(cd.lite?'L':'')+(part||'');let q=CARDC.get(k2);const tool=isTool(cd),f=!tool&&!cd.lite&&fig(looks({parts:cd.m||[cd.c],free:cd.u}),{wear:cd.wear}),ok=!!(tool?img('tools').ok:cd.lite?img('thumbs').ok:figReady(f)&&(f.strip||f.any||FUSE.ok===false))&&img('badges').ok;if(q&&q.ok===ok&&(q.any===(f&&!!f.any)))return part?q:q.c;
  const h=w*1.36,pad=w*.16,cc=mkCanvas((w+pad*2)*DPR,(h+pad*2)*DPR),c=cc.getContext('2d');c.scale(DPR,DPR);c.translate(pad,pad);c.imageSmoothingQuality='high';
  const fams=tool?[]:[...new Set((cd.m||[cd.c]).map(p=>CR[p].f))],cols=tool?[RELC]:fams.map(f=>FAMS[f].col),col=cols[0],n=cols.length,tiny=w<80,by=tiny?h:h*.705,cut=w*.085,m=w*.030,kd=cardKinds(cd),M=KINDS[kd[0]||'beast'].m;
  let g,at=null;if(B_){c.fillStyle='rgba(0,0,0,.55)';cutR(c,1.5,4,w,h,cut);c.fill();if(kd.includes('apex'))horns(c,w,KINDS.apex.m);
  g=c.createLinearGradient(0,0,w*.6,h);[0,.32,.7,1].forEach((q,i)=>g.addColorStop(q,M[i]));c.fillStyle=g;cutR(c,0,0,w,h,cut);c.fill();c.lineWidth=1;c.strokeStyle='rgba(255,255,255,.22)';c.stroke()}
  c.save();cutR(c,m,m,w-m*2,h-m*2,cut*.86);c.clip();if(B_){c.fillStyle='#07060b';c.fillRect(0,0,w,h);const sx=w*.5,sy=tiny?h*.44:h*.335,sr=w*(tiny?.33:.30);
  // the light behind it: one half for each bloodline
  c.globalCompositeOperation='lighter';cols.forEach((k,i)=>{const x=sx+(n>1?(i-(n-1)/2)*w*.34:0);g=c.createRadialGradient(x,sy,w*.04,x,sy,w*.86);g.addColorStop(0,blend(k,'#000000',tool?.66:.48));g.addColorStop(.45,blend(k,'#000000',tool?.84:.80));g.addColorStop(1,'#000000');c.fillStyle=g;c.fillRect(0,0,w,h);c.drawImage(glowPic(k),x-sr*1.9,sy-sr*1.9,sr*3.8,sr*3.8)});c.globalCompositeOperation='source-over';
  if(!tool){c.fillStyle='#040308';c.beginPath();c.arc(sx,sy,sr,0,7);c.fill();c.lineWidth=w*.012;c.strokeStyle=blend(col,'#ffffff',.62);c.stroke()}
  g=c.createLinearGradient(0,by-h*.30,0,by);g.addColorStop(0,'rgba(5,4,9,0)');g.addColorStop(1,'rgba(5,4,9,.86)');c.fillStyle=g;c.fillRect(0,by-h*.30,w,h*.31)}
  if(tiny){if(tool)drawTool(c,cd.c,w*.5,h*.50,w*.98);else if(cd.lite)drawThumb(c,cd.c,w*.5,h*.50,w*1.12);else{const g3=f.strip||f.any?f:GFX.c[f.base]||{u:.4};drawFig(c,f,'i0',w*.5,h*.88,w*1.08*g3.u)}}
  else if(tool){at=[w*.05,h*.372-w*.45,w*.90];if(!part)drawTool(c,cd.c,w*.5,h*.372,w*.90)}else if(cd.lite)drawThumb(c,cd.c,w*.5,h*.365,h*.72);
  else{const g2=f.strip||f.any?f:GFX.c[f.base]||{u:.4,gy:.9},fs=Math.min(w*1.06*(g2.u||.4),(h*.72)/(g2.gy||.9)*(g2.u||.4)),Z=fs/(g2.u||.4);at=[w*.5-(g2.gx||.5)*Z,h*.678-(g2.gy||.9)*Z,Z];if(B_)glow(c,w*.5,h*.665,w*.40,col,.5);if(!part)drawFig(c,f,'i0',w*.5,h*.678,fs)}
  if(!tiny&&T_){g=c.createLinearGradient(0,by,0,h);g.addColorStop(0,'#1a1722');g.addColorStop(1,'#0b0910');c.fillStyle=g;c.fillRect(0,by,w,h-by);cols.forEach((k,i)=>{seam(c,()=>{c.beginPath();c.moveTo(w*i/n,by);c.lineTo(w*(i+1)/n,by)},k,1.1,.95)})}
  c.restore();if(B_||!part){c.save();cols.forEach((k,i)=>{c.save();if(n>1){c.beginPath();c.rect(w*i/n,0,w/n,h);c.clip()}c.globalAlpha=.85;c.lineWidth=Math.max(1,w*.010);c.strokeStyle=blend(k,'#ffffff',.18);cutR(c,m,m,w-m*2,h-m*2,cut*.86);c.stroke();c.restore()});c.restore()}
  if(T_){if(!tiny){const name=cardName(cd),t=tool?TSHORT[cd.c]:trickShort(trNow(tricksOf(cd),cd.u)).slice(0,2).join(', ')||'No skill';
  say(c,name,w*.5,by+h*.088,fit(c,name,w*.88,w*.138,700),TX,{w:700});say(c,t,w*.5,by+h*.205,fit(c,t,w*.88,w*.112,600),blend(col,'#ffffff',.42),{w:600})}
  if(!tool){const p=(cd.m?cd.p:CR[cd.c].p)+(cd.u?cd.u.length*FREEP:0),ph=tiny?w*.30:w*.205;const tw=Math.max(ph*1.75,numWidth(p,ph*.62)+ph*.80);pill(c,tw/2-w*.045,ph*.40,ph,p,cols);if(!tiny)fams.forEach((f,i)=>drawBadge(c,f,w*.895-i*w*.17,w*.115,w*.205))}
  // the sign of its kind: an apex left, a forged one right, a relic where a creature has its power
  if(kd.includes('apex')){const r=w*(tiny?.135:.092),x=tiny?w*.125:w*.105,y=tiny?h*.90:by-w*.112;glow(c,x,y,r*2.1,KINDS.apex.col,.55);const L=(cd.m||[cd.c]).filter(p=>BIND[p]),b=L.find(p=>!(cd.u||[]).includes(p));apexSeal(c,x,y,r,b||L[0],cd.ch||0,!b)}
  if(kd[0]==='forged'){const r=w*(tiny?.135:.092),x=tiny?w*.875:w*.895,y=tiny?h*.90:by-w*.112;glow(c,x,y,r*2.1,KINDS.forged.col,.55);seal(c,'forged',x,y,r)}
  if(tool)seal(c,'relic',w*(tiny?.14:.115),w*(tiny?.14:.115),w*(tiny?.155:.115))}
  q={c:cc,ok,any:f&&!!f.any,pad};if(part)Object.assign(q,{at,by,cut,m,col,kd,M,f});CARDC.set(k2,q);if(CARDC.size>90)CARDC.delete(CARDC.keys().next().value);return part?q:cc}
function drawCard(c,cd,x,y,w,o={}){const a=cardArt(cd,Q.hand.w),pad=w*.16,h=w*1.36;c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);if(o.k)c.scale(o.k*(o.sx||1),o.k);if(o.a!=null)c.globalAlpha=o.a;c.drawImage(a,-w/2-pad,-h/2-pad,w+pad*2,h+pad*2);if(LENS.on&&w>60)sheen(c,w,h,x);c.restore()}
// two bands of light run over the glass of a card when the phone turns, and very slowly by themselves
function sheen(c,w,h,x){const s=atSize('sheen',120,12,k=>{const g=k.createLinearGradient(0,0,120,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.30,'rgba(255,255,255,.55)');g.addColorStop(.52,'rgba(255,255,255,.10)');g.addColorStop(.72,'rgba(255,255,255,.85)');g.addColorStop(.80,'rgba(255,255,255,0)');k.fillStyle=g;k.fillRect(0,0,120,12)}),u=((LENS.tilt[0]*.9+x/W*.55+NOW/16000)%1+1)%1,X=(u*2.6-1.3)*w;if(Math.abs(X)>w*1.05)return;c.save();cutR(c,-w/2+1,-h/2+1,w-2,h-2,w*.085);c.clip();c.globalCompositeOperation='lighter';c.globalAlpha*=.13;c.transform(1,0,-.55,1,X,0);c.drawImage(s,-w*.32,-h*.55,w*.64,h*1.1);c.restore()}
function drawBack(c,x,y,w,n){for(let i=Math.min(3,n);i>0;i--){const o=(i-1)*2.4,h=w*1.32;c.save();c.translate(x-o*.4,y-o);c.rotate(.02*i);c.fillStyle='rgba(0,0,0,.5)';cutR(c,-w/2+1,-h/2+3,w,h,w*.10);c.fill();const g=c.createLinearGradient(-w/2,-h/2,w/2,h/2);g.addColorStop(0,'#5a5f6c');g.addColorStop(.4,'#23252d');g.addColorStop(1,'#3e424e');c.fillStyle=g;cutR(c,-w/2,-h/2,w,h,w*.10);c.fill();c.fillStyle='#120a10';cutR(c,-w/2+w*.05,-h/2+w*.05,w*.90,h-w*.10,w*.08);c.fill();if(i===1){glow(c,0,-w*.02,w*.52,'#ff3a24',.5);drawThing(c,'lump',0,w*.40,w*.34)}c.lineWidth=1.2;c.strokeStyle='rgba(255,90,60,.7)';cutR(c,-w/2+w*.05,-h/2+w*.05,w*.90,h-w*.10,w*.08);c.stroke();c.restore()}}
// ---------- the cores ----------
function crackLines(seed,lv){const R=rng32(seed),L=[];const n=[0,3,7][lv]||0;for(let i=0;i<n;i++){let x=.28+R()*.44,y=.30+R()*.2,a=1.2+R()*.8*(R()<.5?-1:1);const p=[[x,y]];for(let j=0;j<5;j++){a+=(R()-.5)*1.5;x+=Math.cos(a)*.075;y+=Math.abs(Math.sin(a))*.075+.015;p.push([x,y])}L.push(p)}return L}
function drawPot(c,s,o={}){const P=V.pots[s],q=Q.pot[s];if(!P.img)return;const a=img(P.img),g=GFX.p&&GFX.p[P.id];if(!a.ok||!g)return;const h=q.h*(o.k||1),x=q.x+(P.dx||0),y=q.y;
  contact(c,x,y,h*.46*1.32,h*.13*1.38,.72);if(P.gone)return;const beat=RM()?.5:.5+.5*Math.sin(NOW/(260+520*clamp(P.sv/P.max,0,1))+s*2),gc=P.gc||(P.gc=coreCol(P.id));glow(c,x,y-h*.46,h*(.72+.10*beat),gc,.34+.22*beat);
  const k=`${P.id}|${P.cr||0}|${Math.round(h*DPR)}`;if(P.ck!==k){const N=Math.round(h*1.16*DPR),t=mkCanvas(N,N),d=t.getContext('2d');d.drawImage(a.im,0,0,N,N);const L=crackLines(hash(P.id),P.cr||0);if(L.length){const m=mkCanvas(N,N),e=m.getContext('2d');e.lineCap='round';e.lineJoin='round';const hot=coreCol(P.id);for(const[w,col,off]of[[N*.050,hot+'66',0],[N*.026,'#120608',0],[N*.013,blend(hot,'#ffffff',.55),0]]){e.lineWidth=w;e.strokeStyle=col;for(const l of L){e.beginPath();l.forEach((p,i)=>i?e.lineTo(p[0]*N+off,p[1]*N+off):e.moveTo(p[0]*N+off,p[1]*N+off));e.stroke()}}e.globalCompositeOperation='destination-in';e.drawImage(a.im,0,0,N,N);d.drawImage(m,0,0)}P.cv=t;P.ck=k}
  const Z=h*1.16;c.save();c.translate(x,y);c.rotate(P.rot||0);c.scale(1+(P.sq||0),1-(P.sq||0));c.drawImage(P.cv,-g.gx*Z,-g.gy*Z,Z,Z);thingCap(c,'g_'+P.img,0,1,-g.gx*Z,-g.gy*Z,Z,y,{mb:y,mh:2});if(P.flash>0){c.globalCompositeOperation='lighter';c.globalAlpha=P.flash;c.drawImage(P.cv,-g.gx*Z,-g.gy*Z,Z,Z)}c.restore();}
// the light of a core: the strongest of its colours
function coreCol(id){if(id==='lock')return'#ffb43a';if(id&&id.startsWith('w_'))return FAMS[id.slice(2)].col;const p=id==='me'?{a:'#58b4ff'}:(RIVALS[id]&&RIVALS[id].pot)||{a:'#ff5a3a'},L=[p.g,p.a,p.b,p.d].filter(Boolean).map(h=>{const[r,g,b]=hexRGB(h),M=Math.max(r,g,b),m=Math.min(r,g,b);return[(M-m)*(M/255+.4),h,M,m]});if(p.g)return p.g;L.sort((a,b)=>b[0]-a[0]);const[,h,M,m]=L[0];if(M-m<30)return'#cfe4ff';return toHex(hexRGB(h).map(v=>255*Math.min(1,.10+.90*Math.pow((v-m)/(M-m),1.2))))}
// its number goes on last, so nobody's head is in the way
function potPill(c,s){const P=V.pots[s],q=Q.pot[s];if(!P.img||P.gone||!(GFX.p&&GFX.p[P.id]))return;const h=q.h,u=s&&G&&G.o.unit>1?G.o.unit:0,n=Math.max(0,u?Math.ceil(P.sv/u-.02):Math.round(P.sv)),low=P.sv/P.max,nh=clamp(h*.30,20,38);(V.notes=V.notes||[]).push({x:q.x,y:q.y+h*.02,w:nh*3,h:nh});pill(c,q.x+(P.dx||0),q.y+h*.02,nh,n,[low<.34?'#ff2a2a':low<.67?'#ffa02a':s?THEIRS:MINE],{k:P.pk||1});if(s)raceBar(c,P,q.x+(P.dx||0),q.y+h*.02+nh*.5+3,Math.max(nh*1.75,numWidth(String(n),nh*.62)+nh*.80)-8)}
// ---------- sparks and splinters, letters that pop, things that fly ----------
// every third piece is a dark splinter, the rest is light
function burst(x,y,cols,n,o={}){if(RM())n=Math.ceil(n*.4);if(lensBurst(x,y,cols,n,o)){if(o.g<0)return;n=Math.ceil(n*.34)}for(let i=0;i<n&&V.parts.length<260;i++){const a=(o.a??-1.571)+(Math.random()-.5)*(o.sp??6.28),v=(o.v||230)*(.35+Math.random()*.9);V.parts.push({x:x+(Math.random()-.5)*(o.r||10),y:y+(Math.random()-.5)*(o.r||10),vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:o.g??900,s:(o.s||5)*(.5+Math.random()),c:cols[i%cols.length],k:o.g<0?2:i%3===2?1:0,q:Math.random()*6,t:0,l:(o.l||.7)*(.6+Math.random()*.7),fl:o.floor?y+o.floor*(.6+Math.random()*.8):1e9})}}
function drawParts(c){const L=V.parts;for(let i=L.length-1;i>=0;i--){const p=L[i];p.t+=DT;if(p.t>p.l){L.splice(i,1);continue}p.vy+=p.g*DT;p.x+=p.vx*DT;p.y+=p.vy*DT;if(p.y>p.fl){p.y=p.fl;p.vy*=-.25;p.vx*=.5}}
  for(const p of L)if(p.k===1){const k=p.t/p.l,s=p.s*1.25*(k>.7?(1-k)/.3:1),a=p.q+p.t*9;c.fillStyle='#17141f';c.beginPath();c.moveTo(p.x+Math.cos(a)*s*1.5,p.y+Math.sin(a)*s*1.5);c.lineTo(p.x+Math.cos(a+2.3)*s*.8,p.y+Math.sin(a+2.3)*s*.8);c.lineTo(p.x+Math.cos(a+4)*s,p.y+Math.sin(a+4)*s);c.closePath();c.fill();c.lineWidth=1;c.strokeStyle=p.c;c.stroke()}
  // light: all tails of one colour and thickness go in one stroke, the heads are small pictures kept at their size
  c.save();c.lineCap='round';c.imageSmoothingEnabled=false;const T=new Map(),dot=(p,r,a)=>{const d=Math.max(1,Math.round(r*DPR/4))*8,z=d/DPR;c.globalAlpha=a;c.drawImage(glowBig(p.c,d),p.x-z/2,p.y-z/2,z,z)};
  for(const p of L){if(p.k===1)continue;const k=p.t/p.l,f=k>.5?(1-k)/.5:1,s=p.s;if(p.k===2){dot(p,s*(1.6+k*2.6),.44*f);continue}const w=s>5?2:s>3.4?1:0,q=p.c+w;let t=T.get(q);if(!t)T.set(q,t=[p.c,w,[]]);t[2].push(p.x,p.y,p.x-p.vx*.036*f,p.y-p.vy*.036*f);dot(p,s*1.3*(.4+.6*f),f)}
  c.globalAlpha=.9;for(const[col,w,z]of T.values()){c.strokeStyle=col;c.lineWidth=[1.2,1.8,2.5][w];c.beginPath();for(let i=0;i<z.length;i+=4){c.moveTo(z[i],z[i+1]);c.lineTo(z[i+2],z[i+3])}c.stroke()}c.restore()}
// what flashes over the table for a moment: rings of force, slashes, beams. add(kind, options), drawn from old to young
function fx(k,o){if(RM()&&k!=='ring')return;const q={k,t:0,l:.32,col:'#ffffff',...o};V.fx.push(q);flareOf(q);if(LENS.on){if(k==='ring'&&q.r>Q.S*1.1)lensWave(q.x,q.y,q.r*1.25,Math.min(1.5,q.r/Q.S*.28),q.l*1.25,q.sq||.5);else if(k==='flash'&&q.r>Q.S*1.7)lensWave(q.x,q.y,q.r*1.1,.7,.4,.8)}if(V.fx.length>16)V.fx.shift();return q}
// a pillar of light: white hot in the middle, soft at its sides, thin at the top
const PILLARS=new Map();function pillarPic(col){let q=PILLARS.get(col);if(q)return q;const w=64,h=96;q=mkCanvas(w,h);const x=q.getContext('2d'),I=x.createImageData(w,h),o=I.data,[r,g,b]=hexRGB(col);for(let j=0;j<h;j++){const v=j/(h-1),up=v*v*(3-2*v),foot=clamp((1-v)*9,0,1);for(let i=0;i<w;i++){const d=Math.abs((i+.5)/w*2-1),wide=Math.pow(1-d,1.6),core=Math.exp(-d*d*46)*(.25+.75*v),k=clamp(core*1.1,0,1),p=(j*w+i)*4;o[p]=r+(255-r)*k;o[p+1]=g+(255-g)*k;o[p+2]=b+(255-b)*k;o[p+3]=clamp((wide*.78+core*.55)*up*foot,0,1)*255}}x.putImageData(I,0,0);PILLARS.set(col,q);return q}
function drawFx(c){for(let i=V.fx.length-1;i>=0;i--){V.fx[i].t+=DT*Math.max(1,V.speed*.8);if(V.fx[i].t>V.fx[i].l)V.fx.splice(i,1)}if(!V.fx.length)return;c.save();c.lineCap='round';for(const q of V.fx){const u=clamp(q.t/q.l,0,1),e=1-Math.pow(1-u,3),a=1-u;
    if(q.k==='ring'){for(const[w,z,col]of[[q.w||9,.35,q.col],[(q.w||9)*.3,.95,blend(q.col,'#ffffff',.6)]]){c.globalAlpha=a*z;c.strokeStyle=col;c.lineWidth=w*a+.5;c.beginPath();c.ellipse(q.x,q.y,q.r*(.25+.75*e),q.r*(.25+.75*e)*(q.sq||.5),0,0,7);c.stroke()}}
    else if(q.k==='slash'){const r=q.r,p=clamp(u*2.4,0,1),z=clamp((u-.25)*1.5,0,1);c.save();c.translate(q.x,q.y);c.rotate(q.a||0);c.globalAlpha=a;for(const[w,col]of[[r*.20,q.col],[r*.07,'#ffffff']]){c.fillStyle=col;c.beginPath();const x0=mix(-r,r,z*.8),x1=mix(-r,r,p);c.moveTo(x0,-Math.sin((x0/r+1)*1.571)*r*.16);for(let j=0;j<=10;j++){const x=mix(x0,x1,j/10),h=Math.sin((x/r+1)*1.571);c.lineTo(x,-h*r*.16-h*w)}for(let j=10;j>=0;j--){const x=mix(x0,x1,j/10),h=Math.sin((x/r+1)*1.571);c.lineTo(x,-h*r*.16+h*w*.5)}c.closePath();c.fill()}c.restore()}
    else if(q.k==='flash'){c.globalAlpha=a*(q.a||.9);const r=q.r*(.7+.5*e);c.drawImage(glowPic(q.col),q.x-r,q.y-r,r*2,r*2)}
    else if(q.k==='column'){const w=q.r*(1-.6*e),h=q.h;c.globalAlpha=a;c.drawImage(pillarPic(q.col),q.x-w/2,q.y-h,w,h)}
    else if(q.k==='fn')q.fn(c,u,a);
    else if(q.k==='bolt'){c.globalAlpha=a;c.lineJoin='round';for(const[w,col]of[[q.w||6,q.col],[(q.w||6)*.35,'#ffffff']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();q.p.forEach((z,j)=>j?c.lineTo(z[0],z[1]):c.moveTo(z[0],z[1]));c.stroke()}}}c.restore()}
const zig=(x0,y0,x1,y1,w=22,n=7)=>{const p=[[x0,y0]];for(let i=1;i<n;i++)p.push([mix(x0,x1,i/n)+(Math.random()-.5)*w*2,mix(y0,y1,i/n)+(Math.random()-.5)*w]);p.push([x1,y1]);return p};
// a number with a dark rim, made once
const NUMS=new Map();function numPic(t,h,col){const k=t+'|'+Math.round(h*DPR)+col;let q=NUMS.get(k);if(q)return q;if(!img('num').ok)return null;const e=h*.10,w=numWidth(t,h)+e*4,H1=h*1.5,cc=mkCanvas(w*DPR,H1*DPR),c=cc.getContext('2d');c.scale(DPR,DPR);c.translate(w/2,H1/2);for(const[a,b]of[[-e,0],[e,0],[0,-e],[0,e*1.5],[-e*.7,-e*.7],[e*.7,-e*.7],[-e*.7,e],[e*.7,e]])drawNum(c,t,a,b,h,INK);drawNum(c,t,0,0,h,col);q={c:cc,w,h:H1};NUMS.set(k,q);if(NUMS.size>70)NUMS.delete(NUMS.keys().next().value);return q}
// every note looks for a free place when it appears: up first, then aside
function tagSize(g){const o=g.o;if(!cx)return[60,24];if(o.num!=null){const h=o.h||24;return[numWidth((o.num>0?'+':'-')+Math.abs(o.num),h)+8,h*1.15]}const px=o.px||(o.big?30:13);cx.font=o.big?font(px,400,DISP):font(px,600);const w=cx.measureText(g.t).width;return o.big?[w+px*.5,px*1.25]:[w+20+(o.f?16:0),px*1.9]}
const tagY=g=>g.y-g.b/g.l*(g.up??g.o.up??22);
function tag(t,x,y,o={}){const g={t,x,y,o,b:0,l:o.l||.95};const[w,h]=tagSize(g);g.w=w;g.h=h;const lo=SAFE.t+h*.5+4,X=v=>clamp(v,w/2+5+SAFE.l,W-w/2-5-SAFE.r);g.x=X(x);const live=V.tags.filter(q=>q.b/q.l<.86),hit=(a,b)=>(V.notes||[]).some(q=>Math.abs(q.x-a)<(q.w+w)*.5&&Math.abs(q.y-b)<(q.h+h)*.5)||live.some(q=>Math.abs(q.x-a)<(q.w+w)*.5-2&&Math.abs(tagY(q)-b)<(q.h+h)*.5-1);
  if(hit(g.x,y)){let best=null;for(const[dx,dy]of[[0,-1],[0,-2],[1,0],[-1,0],[0,1],[1,-1],[-1,-1],[0,-3],[1,1],[-1,1],[0,2],[0,-4]]){const a=X(x+dx*(w*.55+34)),b=y+dy*(h*.62+9);if(b<lo||b>H-20||hit(a,b))continue;best=[a,b];break}if(best){g.x=best[0];g.y=best[1]}}
  if(g.y<lo)g.y=lo;g.up=Math.min(o.up??22,g.y-lo);V.tags.push(g); // it never rises out of the screen
 if(V.tags.length>12)V.tags.shift()}
function drawTags(c){for(let i=V.tags.length-1;i>=0;i--){const g=V.tags[i];g.b+=DT*Math.max(1,V.speed*.8);if(g.b>g.l){V.tags.splice(i,1);continue}const u=g.b/g.l,k=u<.16?1.25*Math.sin(u/.16*1.571)*(1-.2*u/.16):1,a=u>.78?(1-u)/.22:1;c.save();c.globalAlpha=a;c.translate(g.x,tagY(g));c.scale(k,k);
    if(g.o.num!=null){const q=numPic((g.o.num>0?'+':'-')+Math.abs(g.o.num),g.o.h||24,g.o.col);if(q)c.drawImage(q.c,-q.w/2,-q.h/2,q.w,q.h)}
    else if(g.o.big){const px=g.o.px||30;c.rotate(-.05);say(c,g.t,0,0,px,g.o.col||'#fff',{f:DISP,w:400,st:INK,lw:px*.30})}
    else{const px=g.o.px||13,w=g.w-2,h=px*1.75,bg=g.o.bg||PAPER;paper(c,-w/2,-h/2,w,h,bg,{edge:g.o.f?FAMS[g.o.f].col+'aa':0});if(g.o.f)drawBadge(c,g.o.f,-w/2+12,0,20);say(c,g.t,g.o.f?9:0,1,px,g.o.col||onCol(bg),{w:600})}c.restore()}}
// sparks that fly from a to b, then call back
function throwAt(x0,y0,x1,y1,cols,n,ms,then){const N=RM()?1:n;for(let i=0;i<N;i++)V.fly.push({x0:x0+(Math.random()-.5)*18,y0:y0+(Math.random()-.5)*18,x1:x1+(Math.random()-.5)*14,y1:y1+(Math.random()-.5)*14,h:40+Math.random()*50,c:cols[i%cols.length],s:4+Math.random()*4.5,t:-i*.018,d:ms/1000,cb:i===N-1?then:null})}
function drawFly(c){const at=(f,u)=>[mix(f.x0,f.x1,u),mix(f.y0,f.y1,u)-Math.sin(u*3.1416)*f.h];c.save();c.globalCompositeOperation='lighter';c.lineCap='round';for(let i=V.fly.length-1;i>=0;i--){const f=V.fly[i];f.t+=DT*V.speed;if(f.t<0)continue;const u=Math.min(1,f.t/f.d),[x,y]=at(f,u);for(let j=5;j>0;j--){const a=at(f,Math.max(0,u-j*.045)),b=at(f,Math.max(0,u-(j-1)*.045));c.globalAlpha=.55*(1-j/6);c.strokeStyle=f.c;c.lineWidth=f.s*(1-j/7);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}c.globalAlpha=1;const r=f.s*2.3;c.drawImage(glowPic(f.c),x-r,y-r,r*2,r*2);if(u>=1){V.fly.splice(i,1);if(f.cb)f.cb()}}c.restore()}
