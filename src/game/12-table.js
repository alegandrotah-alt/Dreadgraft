// ---------- the table: layout and drawing ----------
// Two materials: anything you read is paper, anything you touch is clay.
let W=390,H=844,DPR=1,cv=null,cx=null,SAFE={t:0,b:0,l:0,r:0},NOW=0,DT=0;
const INK='#241b33',PAPER='#fbf7ff',DISP='Bagel,"Arial Rounded MT Bold",sans-serif',TXT='Rubik,system-ui,sans-serif';
const RM=()=>DOM&&(SET.calm||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches));
const LOOK={
 sill:{wall:['#1d2f63','#3f6db0'],table:['#bcabf0','#7561c2'],pat:'felt',edge:'#d9a868',props:['fernpot','cactus','shrooms','can']},
 sink:{wall:['#0b5670','#2aa3b6'],table:['#a6e3e8','#54b3c6'],pat:'tile',edge:'#e8f6f8',props:['tap','ducky','soap','plug']},
 pantry:{wall:['#9c2f6c','#ea6fa6'],table:['#e4f6e6','#93d4b8'],pat:'check',edge:'#fff1f6',props:['sweets','cupcake','lolly','donuts']},
 kiln:{wall:['#43131f','#a1382c'],table:['#f5e0c2','#c4946f'],pat:'brick',edge:'#5e2430',props:['oven','candles','bricks','match']},
 fuse:{wall:['#16204a','#3a4f9c'],table:['#8fd3c4','#35808a'],pat:'plate',edge:'#2b3a67',props:['bulb','switchbox','battery','spool']},
 cellar:{wall:['#232a3c','#515d7c'],table:['#c794a2','#70405a'],pat:'slab',edge:'#454f69',props:['barrel','lantern','geode','rocks']},
 attic:{wall:['#1f1342','#553a9a'],table:['#d8b08e','#86596a'],pat:'plank',edge:'#5b3a55',props:['moonlamp','books','clock','chest']},
 wheel:{wall:['#3d0f29','#93264a'],table:['#efbb55','#b2702a'],pat:'wheel',edge:'#6b1f3c',props:['wheel','pots','candles','bag']},
 // into town. out: under the open sky
 yard:{wall:['#141c49','#3f5a9c'],table:['#b7c5da','#66758f'],pat:'cobble',edge:'#8b98b4',out:1,props:['dustbin','sunflower','laundry','brolly']},
 tram:{wall:['#1a1d49','#51579f'],table:['#9ed3ae','#4b8563'],pat:'slab',edge:'#2f6a50',out:1,props:['bench','lamppost','brolly','dustbin']},
 market:{wall:['#2b1148','#8a3a86'],table:['#ffc0ad','#cf5d63'],pat:'stripe',edge:'#fff1dc',out:1,props:['popcorn','lampions','fishbowl','stall']},
 works:{wall:['#7f9fe0','#cfe0ff'],table:['#f2f5ff','#b4c2e8'],pat:'china',edge:'#2f57c4',props:['delft','plates','teapot','crate']}};
const TILECOL={puddle:'#3aa7ee',patch:'#58c043',hot:'#ff6a2a',ice:'#c9f1ff',sugar:'#ff8cc6',dark:'#2a1c4f',upside:'#ffc51c',echo:'#36d6c3'};
const V={fig:new Map(),hand:[],parts:[],fly:[],tags:[],pots:[{},{}],tw:[],shake:0,phase:'off',look:'sill',speed:1};
// where everything goes
let Q={};
function layout(){const p=H>=W*1.02;const st=SAFE.t,sb=SAFE.b;let q;
  if(p){const h=H-st-sb,cw=Math.min(W*.325,h*.21,190),S=Math.min(cw/2.32,h*.0665),edge=st+h*.148;
    q={port:1,S,cw,edge,row:[st+h*.545,st+h*.318],cxs:[-1,0,1].map(i=>W/2+i*cw),mid:st+h*.372,rival:{x:W/2,y:edge-h*.004,S:Math.min(h*.062,W*.148)},
      pot:[{x:Math.max(W*.14,W/2-cw*1.28,46),y:st+h*.972,h:h*.098},{x:Math.min(W/2+cw*1.24,W-Math.max(46,h*.058)),y:edge+h*.030,h:h*.100}],
      hand:{x:W/2,y:st+h*.712,w:Math.min(W*.292,h*.146,168),gap:Math.min(W*.018,10)},slam:{x:W/2,y:st+h*.908,w:Math.min(W*.40,h*.195,230)},deck:{x:Math.min(W*.86,W/2+cw*1.28),y:st+h*.914,w:Math.min(W*.15,h*.075,84)},
      undo:{x:Math.min(W*.86,W/2+cw*1.28),y:st+h*.914-Math.min(W*.15,h*.075,84)*.68-25},lean:h*.075,name:{x:W/2-cw*1.44,y:st+h*.028},menu:{x:0,y:0},strip:{x:W/2,y:st+h*.905,w:Math.min(W-20,460),h:h*.165}}}
  else{const h=H-st-sb,l=SAFE.l,r=SAFE.r,w=W-l-r,right=Math.min(w*.34,h*.86,430),left=Math.min(w*.155,h*.36,190),mid=w-right-left,cw=Math.min(mid/3.05,h*.46,250),S=Math.min(cw/2.32,h*.150),mx=l+left+mid/2,rx=W-r-right/2;
    q={port:0,S,cw,edge:st+h*.12,row:[st+h*.905,st+h*.435],cxs:[-1,0,1].map(i=>mx+i*cw),mid:st+h*.50,rival:{x:l+left*.5,y:st+h*.388,S:Math.min(h*.112,left*.34)},
      pot:[{x:l+left*.52,y:st+h*.935,h:h*.185},{x:l+left*.52,y:st+h*.602,h:h*.155}],
      hand:{x:rx,y:st+h*.375,w:Math.min(right*.31,h*.27),gap:right*.014,max:right-12},slam:{x:rx-right*.10,y:st+h*.80,w:Math.min(right*.52,h*.44)},deck:{x:rx+right*.34,y:st+h*.84,w:Math.min(right*.17,h*.16)},
      undo:{x:rx+right*.34,y:st+h*.655},lean:0,name:{x:l+10,y:st+h*.03},menu:{x:0,y:0},strip:{x:rx,y:st+h*.80,w:right*.97,h:h*.32}}}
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
// a cut piece of paper: straight cuts that are never quite straight
function paper(c,x,y,w,h,col,o={}){const s=(o.seed||Math.round(w*7+h*3))%97,j=i=>((Math.sin((s+i)*12.9898)*43758.5453)%1)*(o.j??2.2);c.save();if(o.rot){c.translate(x+w/2,y+h/2);c.rotate(o.rot);c.translate(-x-w/2,-y-h/2)}
  const path=(dx,dy)=>{c.beginPath();c.moveTo(x+4+dx,y+j(1)+dy);c.lineTo(x+w*.55+dx,y+j(2)*.6+dy);c.lineTo(x+w-3+dx,y+j(3)+dy);c.lineTo(x+w+j(4)*.6+dx,y+4+dy);c.lineTo(x+w+j(5)*.6+dx,y+h-4+dy);c.lineTo(x+w-4+dx,y+h+j(6)+dy);c.lineTo(x+w*.42+dx,y+h+j(7)*.6+dy);c.lineTo(x+3+dx,y+h+j(8)+dy);c.lineTo(x+j(9)*.6+dx,y+h-3+dy);c.lineTo(x+j(10)*.6+dx,y+3+dy);c.closePath()};
  if(o.sh!==0){path(1.5,o.sh||3);c.fillStyle='rgba(20,10,40,.28)';c.fill()}path(0,0);c.fillStyle=col;c.fill();c.restore()}
const font=(px,w,f)=>`${w||600} ${Math.round(px*10)/10}px ${f||TXT}`;
function say(c,t,x,y,px,col,o={}){c.font=font(px,o.w||600,o.f);c.textAlign=o.al||'center';c.textBaseline=o.bl||'middle';if(o.st){c.lineWidth=o.lw||px*.22;c.lineJoin='round';c.strokeStyle=o.st;c.strokeText(t,x,y)}c.fillStyle=col;c.fillText(t,x,y)}
function wrap(c,t,w){const out=[];let l='';for(const q of t.split(' ')){const n=l?l+' '+q:q;if(c.measureText(n).width>w&&l){out.push(l);l=q}else l=n}if(l)out.push(l);return out}
const fit=(c,t,w,px,wt,f)=>{c.font=font(px,wt,f);const m=c.measureText(t).width;return m>w?px*w/m:px};

// ---------- the room ----------
const BGM=8;
function buildBG(){const L=LOOK[V.look]||LOOK.sill,b=mkCanvas(W*DPR,H*DPR),c=b.getContext('2d');c.scale(DPR,DPR);const e=Q.edge;V.bgKey=W+'x'+H+V.look;
  let g=c.createLinearGradient(0,0,0,Q.port?e*1.15:H*.6);g.addColorStop(0,L.wall[0]);g.addColorStop(1,L.wall[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
  // paper cut-outs on the wall: hills of the same colour, one behind the other
  const R=rng32(hash(V.look));const hill=(y,a,col,f)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+20;x+=20)c.lineTo(x,y+Math.sin(x/W*6.28*f+a)*e*.10+Math.sin(x/W*6.28*f*2.3+a*2)*e*.04);c.lineTo(W,H);c.fill()};
  if(V.look==='sill'||V.look==='attic'){c.fillStyle='#fff3c4';c.beginPath();c.arc(W*.17,e*.44,Math.min(e*.20,40),0,7);c.fill();c.fillStyle='rgba(255,243,196,.14)';c.beginPath();c.arc(W*.17,e*.44,Math.min(e*.42,84),0,7);c.fill();c.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<22;i++){c.beginPath();c.arc(R()*W,R()*e*.8,.7+R()*1.1,0,7);c.fill()}}
  if(L.out){const mx=W*(Q.port?.70:.30),mr=Math.min(e*.16,26);c.fillStyle='rgba(255,243,196,.16)';c.beginPath();c.arc(mx,e*.30,mr*2,0,7);c.fill();c.fillStyle='#fff3c4';c.beginPath();c.arc(mx,e*.30,mr,0,7);c.fill();c.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<26;i++){c.beginPath();c.arc(R()*W,R()*e*.6,.7+R(),0,7);c.fill()}
    // the houses across the street
    for(const[k,col]of[[.62,blend(L.wall[1],L.wall[0],.35)],[.46,blend(L.wall[0],'#0a0820',.30)]]){let x=-12;while(x<W+12){const w=(Q.port?30:46)+R()*34,h=e*k*(.70+R()*.55),y=e-h;c.fillStyle=col;c.fillRect(x,y,w+1,h);if(R()<.6){c.beginPath();c.moveTo(x-3,y+1);c.lineTo(x+w/2,y-w*.36);c.lineTo(x+w+3,y+1);c.fill()}else c.fillRect(x+w*.62,y-7,6,9);if(k<.5)for(let j=0;j<4;j++)for(let i=0;i<2;i++){const wy=y+8+j*14,wx=x+w*(.20+i*.38);if(wy>e-12)continue;c.fillStyle=R()<.42?'#ffd98a':'rgba(255,255,255,.08)';c.fillRect(wx,wy,w*.20,8)}x+=w+R()*5}}}
  else{hill(e*.60,1+R()*4,blend(L.wall[0],L.wall[1],.62),1.1);hill(e*.78,R()*6,blend(L.wall[1],'#ffffff',.10),1.7)}
  // the table
  const T=c.createRadialGradient(W*(Q.port?.5:.48),H*.42,W*.1,W*(Q.port?.5:.48),H*.5,Math.max(W,H)*.78);T.addColorStop(0,blend(L.table[0],'#ffffff',.10));T.addColorStop(.45,L.table[0]);T.addColorStop(1,L.table[1]);
  c.fillStyle=L.edge;c.fillRect(0,e-7,W,20);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(0,e-7,W,2.5);c.fillStyle='rgba(20,8,40,.22)';c.fillRect(0,e+3,W,3);
  c.save();c.beginPath();c.rect(0,e+5,W,H);c.clip();c.fillStyle=T;c.fillRect(0,e+5,W,H);
  const vx=W/2,persp=(u,v)=>{const t=Math.pow(v,1.35);return[vx+(u)*(.62+t*.9)*W,e+5+t*(H-e)]};c.lineWidth=1.6;const dk=blend(L.table[1],INK,.25),line=(a,b)=>{c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()};
  if(L.pat==='tile'||L.pat==='slab'||L.pat==='plate'){c.strokeStyle=L.pat==='tile'?'rgba(255,255,255,.55)':dk+'55';c.lineWidth=L.pat==='tile'?2.4:2;for(let i=-9;i<=9;i++)line(persp(i/9,0),persp(i/9,1));for(let j=0;j<11;j++)line(persp(-1.4,j/11),persp(1.4,j/11));if(L.pat==='plate'){c.fillStyle='rgba(0,50,60,.16)';for(let j=0;j<11;j++)for(let i=-9;i<9;i++){const p=persp((i+.5)/9,(j+.5)/11);c.beginPath();c.ellipse(p[0],p[1],2.6+j*.5,1.6+j*.3,.6,0,7);c.fill()}}}
  if(L.pat==='cobble'){c.fillStyle=blend(L.table[1],'#222b46',.35);c.globalAlpha=.75;c.fillRect(0,e+5,W,H);c.globalAlpha=1;for(let j=0;j<17;j++)for(let i=-9;i<=9;i++){const u=(i+(j&1)*.5)/8,y0=persp(u,j/17)[1],y1=persp(u,(j+1)/17)[1],a=persp(u-.056,(j+.5)/17)[0]+R()*2,b=persp(u+.056,(j+.5)/17)[0]-R()*2,hh=y1-y0-2;if(b<0||a>W||hh<2)continue;const k=blend(blend(L.table[0],L.table[1],j/17*.7+R()*.22),R()<.5?'#ffffff':'#4b5a80',.05+R()*.09);c.fillStyle=k;rr(c,a,y0+1,b-a,hh,Math.min(10,hh*.45));c.fill();c.fillStyle='rgba(255,255,255,.16)';rr(c,a+2,y0+2,(b-a)*.72,Math.max(1.5,hh*.24),2);c.fill()}}
  if(L.pat==='stripe'){for(let i=-13;i<13;i++){if(i&1)continue;const a=persp(i/11,0),b=persp((i+1)/11,0),d=persp((i+1)/11,1),f=persp(i/11,1);c.fillStyle='rgba(255,248,236,.62)';c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.lineTo(...f);c.fill()}}
  if(L.pat==='china'){c.strokeStyle='#aebde6';c.lineWidth=2.2;for(let i=-9;i<=9;i++)line(persp(i/8,0),persp(i/8,1));for(let j=0;j<12;j++)line(persp(-1.4,j/12),persp(1.4,j/12));for(let j=0;j<12;j++)for(let i=-9;i<9;i++){if((i+j)&1)continue;const p=persp((i+.5)/8,(j+.5)/12),z=(Q.port?W:H)*.0105*(.62+j*.10);c.fillStyle='rgba(60,102,208,.50)';for(let q=0;q<5;q++){c.beginPath();c.ellipse(p[0]+Math.cos(q*1.257-1.57)*z,p[1]+Math.sin(q*1.257-1.57)*z*.6,z*.62,z*.40,0,0,7);c.fill()}c.fillStyle='rgba(255,201,60,.9)';c.beginPath();c.arc(p[0],p[1],z*.38,0,7);c.fill()}}
  if(L.pat==='check'){for(let j=0;j<14;j++)for(let i=-12;i<12;i++){const a=persp(i/11,j/14),b=persp((i+1)/11,j/14),d=persp((i+1)/11,(j+1)/14),f=persp(i/11,(j+1)/14),k=(i&1)+(j&1);if(!k)continue;c.fillStyle=k===2?'rgba(28,150,112,.30)':'rgba(28,150,112,.13)';c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.lineTo(...f);c.fill()}}
  if(L.pat==='brick'){c.strokeStyle='rgba(150,78,48,.34)';c.lineWidth=2.2;for(let j=0;j<16;j++){line(persp(-1.4,j/16),persp(1.4,j/16));for(let i=-10;i<=10;i++)line(persp((i+(j&1)*.5)/8,j/16),persp((i+(j&1)*.5)/8,(j+1)/16))}}
  if(L.pat==='plank'){c.strokeStyle='rgba(70,24,50,.30)';for(let i=-7;i<=7;i++)line(persp(i/6,0),persp(i/6,1));for(let i=0;i<26;i++){const u=(Math.floor(R()*13)-6.5)/6,v=R(),a=persp(u-.07,v),b=persp(u+.09,v);c.globalAlpha=.6;line(a,b);c.globalAlpha=1}}
  if(L.pat==='wheel'){c.strokeStyle='rgba(120,50,10,.20)';c.lineWidth=2.4;for(let i=1;i<16;i++){c.beginPath();c.ellipse(W*(Q.port?.5:.47),(Q.row[0]+Q.row[1])/2,i*W*.075,i*W*.052,0,0,7);c.stroke()}}
  if(L.pat==='felt'){for(let i=0;i<900;i++){const x=R()*W,y=e+R()*(H-e),d=(y-e)/(H-e);c.strokeStyle=R()<.5?'rgba(255,255,255,.16)':'rgba(50,20,110,.13)';c.lineWidth=1+d;c.beginPath();c.moveTo(x,y);c.lineTo(x+(R()-.5)*5,y-3-d*4);c.stroke()}}
  // lamp light and a darker rim
  let v=c.createRadialGradient(W*.5,H*.40,Math.min(W,H)*.3,W*.5,H*.46,Math.max(W,H)*.72);v.addColorStop(0,'rgba(30,8,60,0)');v.addColorStop(1,'rgba(30,8,60,.42)');c.fillStyle=v;c.fillRect(0,0,W,H);c.restore();
  c.fillStyle='rgba(20,8,40,.16)';c.fillRect(0,e+5,W,7);
  // things that live here, along the back edge
  const P=L.props,ph=Q.port?Math.min(e*.74,W*.21):H*.20,spots=Q.port?L.out||V.look==='works'?[[.09,.66],[.255,.58],[.915,.62]]:[[.085,1.0],[.245,.80],[.915,.62]]:[[.235,.95],[.36,.8],[.50,.9],[.635,.95]];
  spots.forEach(([u,k],i)=>{const n=P[i%P.length],a=img('x_'+n),g=GFX.x&&GFX.x[n];if(!a.ok||!g){if(!a.bad){(a.wait=a.wait||[]).push(()=>{V.bg=null})}return}const h=ph*k,y=e+(Q.port?h*.05:3);c.fillStyle='rgba(20,8,40,.25)';c.beginPath();c.ellipse(u*W,y,h*.36,h*.075,0,0,7);c.fill();c.drawImage(a.im,u*W-g.gx*h,y-g.gy*h,h,h)});
  const big=V.bg=mkCanvas((W+BGM*2)*DPR,(H+BGM*2)*DPR);big.getContext('2d').drawImage(b,0,0,big.width,big.height);
}
// copies a piece of the background to the same place on the screen
const copyBG=(c,x,y,w,h,ox,oy)=>{const X=Math.round((x+BGM)*DPR),Y=Math.round((y+BGM)*DPR);c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(V.bgNow||V.bg,X,Y,Math.round(w*DPR),Math.round(h*DPR),X-Math.round((BGM-ox)*DPR),Y-Math.round((BGM-oy)*DPR),Math.round(w*DPR),Math.round(h*DPR));c.restore()};
// a plate in five pieces that don't quite fit any more
const CRACK=[.15,1.35,2.75,3.9,5.1];
function brokenPlate(c,s,p,r){CRACK.forEach((a,i)=>{const b=i===4?CRACK[0]+6.283:CRACK[i+1],m=(a+b)/2,d=r*(.16+.07*(i%2)),dx=Math.cos(m)*d,dy=Math.sin(m)*d*.5,q=r*2.4;c.save();c.translate(dx,dy);c.fillStyle='rgba(20,8,40,.22)';c.beginPath();c.moveTo(p.x,p.y+r*.12);c.ellipse(p.x,p.y+r*.14,r*1.02,r*.48,0,a,b);c.fill();
    c.beginPath();c.moveTo(p.x+Math.cos(m)*r*.10,p.y+Math.sin(m)*r*.05);c.lineTo(p.x+Math.cos(a)*r*.45,p.y+Math.sin(a+.16)*r*.23);c.lineTo(p.x+Math.cos(a)*q,p.y+Math.sin(a)*q*.5);c.lineTo(p.x+Math.cos(m)*q*1.3,p.y+Math.sin(m)*q*.65);c.lineTo(p.x+Math.cos(b)*q,p.y+Math.sin(b)*q*.5);c.lineTo(p.x+Math.cos(b)*r*.45,p.y+Math.sin(b+.16)*r*.23);c.closePath();c.clip();c.translate(p.x,p.y);c.rotate((i%2?-.05:.06)*(1+i*.2));c.translate(-p.x,-p.y);drawThing(c,s?'plateB':'plateA',p.x,p.y,Q.S*.95);c.restore()})}
function drawPlate(c,s,l){const p=plateAt(s,l),r=Q.S*.98,t=V.tiles&&V.tiles[l],hot=V.over&&V.over.s===s&&V.over.l===l;
  if(l===1&&G&&G.D.rules.includes('gap')){brokenPlate(c,s,p,r);return}
  c.fillStyle='rgba(20,8,40,.26)';c.beginPath();c.ellipse(p.x,p.y+r*.14,r*1.10,r*.52,0,0,7);c.fill();
  drawThing(c,s?'plateB':'plateA',p.x,p.y,Q.S*.95);
  if(t){const k=TILECOL[t],y=p.y-r*.02;c.save();c.globalAlpha=t==='dark'?.72:.62;c.fillStyle=k;c.beginPath();c.ellipse(p.x,y,r*.80,r*.40,0,0,7);c.fill();c.globalAlpha=.9;c.lineWidth=2;
    const T=NOW/1000;if(t==='puddle'){c.strokeStyle='rgba(255,255,255,.55)';for(let i=0;i<2;i++){const q=((T*.3+i*.5)%1);c.globalAlpha=(1-q)*.8;c.beginPath();c.ellipse(p.x,y,r*.7*q,r*.35*q,0,0,7);c.stroke()}}
    else if(t==='hot'){c.strokeStyle='#ffd27a';c.globalAlpha=.55+.3*Math.sin(T*3+l);for(let i=1;i<4;i++){c.beginPath();c.ellipse(p.x,y,r*.22*i,r*.11*i,0,0,7);c.stroke()}}
    else if(t==='echo'){c.strokeStyle='#ffffff';for(let i=0;i<3;i++){const q=((T*.4+i/3)%1);c.globalAlpha=1-q;c.beginPath();c.ellipse(p.x,y,r*.78*q,r*.39*q,0,0,7);c.stroke()}}
    else if(t==='upside'){c.fillStyle=INK;c.globalAlpha=.8;for(const d of[-1,1]){c.beginPath();c.moveTo(p.x+d*r*.42,y+d*r*.17);c.lineTo(p.x+d*r*.42-r*.12,y-d*r*.07);c.lineTo(p.x+d*r*.42+r*.12,y-d*r*.07);c.fill()}}
    else if(t==='patch'||t==='sugar'){const R=rng32(l*7+3);for(let i=0;i<16;i++){const a=R()*6.28,q=Math.sqrt(R());c.fillStyle=t==='patch'?(i%2?'#8fe06a':'#2f8a34'):['#fff','#ffc51c','#5ea8ff','#54b13d'][i%4];c.beginPath();c.ellipse(p.x+Math.cos(a)*q*r*.72,y+Math.sin(a)*q*r*.36,t==='patch'?r*.07:r*.05,t==='patch'?r*.045:r*.022,R()*3,0,7);c.fill()}}
    else if(t==='ice'){c.strokeStyle='#fff';for(let i=0;i<4;i++){c.beginPath();c.moveTo(p.x-r*.5+i*r*.3,y-r*.16+i%2*r*.1);c.lineTo(p.x-r*.34+i*r*.3,y+r*.08);c.stroke()}}c.restore()}
  if(hot){c.save();c.lineWidth=4;c.strokeStyle='#ffffff';c.globalAlpha=.65+.3*Math.sin(NOW/90);c.beginPath();c.ellipse(p.x,p.y-r*.02,r*1.02,r*.52,0,0,7);c.stroke();c.restore()}
  else if(V.drag&&s===0&&V.phase==='plan'){c.save();c.lineWidth=2.5;c.setLineDash([7,7]);c.lineDashOffset=-NOW/60;c.strokeStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(p.x,p.y-r*.02,r*1.0,r*.50,0,0,7);c.stroke();c.restore()}}
// how big a creature stands, by its power: you can see what is strong
const sizeFor=p=>clamp(.60+.42*Math.pow(Math.max(0,p)/900,.62),.58,Q.port?1.30:1.36);
function pill(c,x,y,h,n,cols,o={}){const t=String(n),w=Math.max(h*1.75,numWidth(t,h*.60)+h*.86);c.save();c.translate(x,y);if(o.k)c.scale(o.k,o.k);c.fillStyle='rgba(20,8,40,.35)';rr(c,-w/2,-h/2+2.5,w,h,h/2);c.fill();rr(c,-w/2,-h/2,w,h,h/2);c.save();c.clip();const m=cols.length;cols.forEach((k,i)=>{c.fillStyle=k;c.fillRect(-w/2+w*i/m-.5,-h/2,w/m+1,h)});c.fillStyle='rgba(255,255,255,.18)';c.fillRect(-w/2,-h/2,w,h*.34);c.restore();c.lineWidth=2;c.strokeStyle='rgba(255,255,255,.85)';rr(c,-w/2,-h/2,w,h,h/2);c.stroke();drawNum(c,t,0,h*.01,h*.60,o.col||'#ffffff');c.restore();return w}
// ---------- one creature on the table ----------
function drawFigure(c,f){const S=Q.S*f.k*sizeFor(f.sp),bob=RM()?0:Math.sin(NOW/520+f.id*1.7)*.018,y=f.y-f.hop;
  if(f.shadow!==0){c.fillStyle='rgba(20,8,40,'+(.30*clamp(1-f.hop/(Q.S*2.4),.25,1)*f.a)+')';c.beginPath();c.ellipse(f.x,f.y+Q.S*.04,S*.72*(1-f.hop/(Q.S*7)),S*.27*(1-f.hop/(Q.S*7)),0,0,7);c.fill()}
  if(f.mat&&!f.cloth)drawThing(c,'mat',f.x,f.y+1,Q.S*.80,{col:f.mat,a:.95*f.a});
  if(f.cloth){const z=f.cloth.z,cl=f.cloth;c.save();const wob=RM()?0:Math.sin(NOW/300+f.id)*.012;drawThing(c,'cloth'+z,f.x,f.y-cl.y,Q.S*.98,{col:cl.col,a:cl.a,sx:1+wob+cl.y/(Q.S*9),sy:1-wob,rot:cl.r||0});c.restore();if(cl.y<Q.S*.4&&!f.under)return}
  let fr=f.fr;if(!fr){const t=(NOW/165+f.id*3)|0,m=t%24;fr=m===17?'shut':RM()?'i0':['i0','i0','i1','i1','i0','i0','i3','i3'][t%8]}
  drawFig(c,f.sprite,fr,f.x+f.ox,y,S,{flip:f.s===1,sx:f.sx*(1-bob*.7),sy:f.sy*(1+bob),rot:f.rot,a:f.a,flash:f.flash});
  if(f.pin){c.save();c.globalAlpha=f.a;for(let i=0;i<3;i++){const g=NOW/500+i*2.09;say(c,'✕',f.x+Math.cos(g)*S*.6,y-S*1.9+Math.sin(g)*S*.16,S*.3,'#fff',{w:900,st:INK})}c.restore()}}
function figPill(c,f){if(f.a<.5||(f.cloth&&!f.under)||f.nopill)return;const h=Q.pill,n=Math.round(f.sp);(V.notes=V.notes||[]).push({x:f.x,y:f.y+Q.S*.36,w:h*2.5,h});pill(c,f.x+f.ox*.6,f.y+Q.S*.36,h,Math.max(0,n),f.cols,{k:f.pk||1,col:f.numCol})}
// ---------- cards ----------
const CARDC=new Map();
const TSHORT={thumb:'+300',pin:'All to 300',wire:'Half gone',sponge:'−450',pick:'−150, no tricks',cutter:'Half-size copy',dryer:'+150, safe',table:'All move right',magnet:'Two trade places',glove:'Blocks all hits',match:'Pot −300',can:'All +100, twice',mirror:'+150, copies tricks',bag:'+2 cards next',glue:'Pot +600',timer:'Lane fights twice',box:'One comes back',cracker:'Both splatted'};
const trickText=(k,n)=>{const t=TRICKS[k];return t.nn||!n?t.n:t.n+' '+n};
// the same trick more than once is said once, with how often: [[trick, number, times]]
const trickSum=tr=>{const o=[];for(const[k,n]of tr){const q=o.find(q=>q[0]===k&&q[1]===n);if(q)q[2]++;else o.push([k,n,1])}return o},trickShort=tr=>trickSum(tr).map(([k,n,c])=>trickText(k,n)+(c>1?' ×'+c:''));
// a card is a piece of coloured card with the creature standing out of the top
function cardArt(cd,w,lite){if(lite&&cd.c&&!isTool(cd))cd={...cd,lite:1};const k=(cd.m?'m'+cd.m.join('+')+cd.p+(cd.name||'')+(cd.wear||''):cd.c)+'|'+Math.round(w*DPR);const k2=k+(cd.lite?'L':'');let q=CARDC.get(k2);const tool=isTool(cd),f=!tool&&!cd.lite&&fig(cd.m||[cd.c],{wear:cd.wear}),ok=!!(tool?img('tools').ok:cd.lite?img('thumbs').ok:figReady(f)&&(f.strip||f.any||FUSE.ok===false));if(q&&q.ok===ok&&(q.any===(f&&!!f.any)))return q.c;
  const h=w*1.36,pad=w*.16,cc=mkCanvas((w+pad*2)*DPR,(h+pad*2)*DPR),c=cc.getContext('2d');c.scale(DPR,DPR);c.translate(pad,pad);
  const fams=tool?[]:[...new Set((cd.m||[cd.c]).map(p=>CR[p].f))],col=tool?'#ffffff':FAMS[fams[0]].col,base=tool?'#efe9fb':col,dk=tool?'#cfc3ea':blend(col,INK,.30);
  c.fillStyle='rgba(20,8,40,.30)';rr(c,2,5,w,h,w*.12);c.fill();c.fillStyle=blend(base,'#ffffff',tool?0:.86);rr(c,0,0,w,h,w*.12);c.fill();c.save();rr(c,w*.045,w*.045,w*.91,h-w*.09,w*.085);c.clip();c.fillStyle=base;c.fillRect(0,0,w,h);
  if(fams.length>1){c.fillStyle=FAMS[fams[1]].col;c.beginPath();c.moveTo(w,0);c.lineTo(w,h);c.lineTo(0,h);c.fill()}
  let g=c.createRadialGradient(w*.5,h*.40,w*.05,w*.5,h*.42,w*.62);g.addColorStop(0,tool?'#ffffff':'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
  const tiny=w<80,by=tiny?h*.93:h*.715;c.fillStyle='#ffffff';c.fillRect(0,by,w,h);c.restore();
  if(tiny){if(tool)drawTool(c,cd.c,w*.5,h*.50,w*.94);else if(cd.lite)drawThumb(c,cd.c,w*.5,h*.52,w*1.06);else{const g3=f.strip||f.any?f:GFX.c[f.base];drawFig(c,f,'i0',w*.5,h*.86,w*1.0*g3.u)}}else if(tool)drawTool(c,cd.c,w*.5,h*.385,w*.80);else if(cd.lite){c.fillStyle='rgba(20,8,40,.24)';c.beginPath();c.ellipse(w*.5,h*.665,w*.29,w*.085,0,0,7);c.fill();drawThumb(c,cd.c,w*.5,h*.36,h*.68)}else{c.fillStyle='rgba(20,8,40,.24)';c.beginPath();c.ellipse(w*.5,h*.665,w*.29,w*.085,0,0,7);c.fill();const g2=f.strip||f.any?f:GFX.c[f.base]||{u:.4,gy:.9};const fitS=Math.min(w*.98*(g2.u||.4),(h*.70)/((g2.gy||.9))*(g2.u||.4));drawFig(c,f,'i0',w*.5+(.5-(g2.gx||.5))*-0,h*.665,fitS)}
  if(!tiny){const name=cardName(cd),t=tool?TSHORT[cd.c]:cd.m?trickShort(tricksOf(cd)).slice(0,2).join(' · ')||'No trick':trickText(CR[cd.c].t,CR[cd.c].n);
  say(c,name,w*.5,by+h*.078,fit(c,name,w*.86,w*.135,600),INK,{w:600});say(c,t,w*.5,by+h*.190,fit(c,t,w*.88,w*.128,500),tool?'#5a4590':blend(col,INK,.42),{w:500})}
  if(!tool){const p=cd.m?cd.p:CR[cd.c].p,ph=tiny?w*.30:w*.215;const tw=Math.max(ph*1.75,numWidth(p,ph*.60)+ph*.86);pill(c,tw/2-w*.06,ph*.36,ph,p,fams.map(f=>FAMS[f].col))}
  if(cd.m&&cd.c==null){c.save();c.translate(w*.885,tiny?h*.86:h*.655);say(c,'',0,0,1,'#fff');c.fillStyle='#ffc021';c.beginPath();for(let i=0;i<10;i++){const a=i*.628-1.571,r=i%2?w*.045:w*.10;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke();c.restore()}
  q={c:cc,ok,any:f&&!!f.any,pad};CARDC.set(k2,q);if(CARDC.size>90)CARDC.delete(CARDC.keys().next().value);return cc}
function drawCard(c,cd,x,y,w,o={}){const a=cardArt(cd,Q.hand.w),pad=w*.16,h=w*1.36;c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);if(o.k)c.scale(o.k*(o.sx||1),o.k);if(o.a!=null)c.globalAlpha=o.a;c.drawImage(a,-w/2-pad,-h/2-pad,w+pad*2,h+pad*2);c.restore()}
function drawBack(c,x,y,w,n){for(let i=Math.min(3,n);i>0;i--){const o=(i-1)*2.4;c.save();c.translate(x-o*.4,y-o);c.rotate(.02*i);c.fillStyle='rgba(20,8,40,.22)';rr(c,-w/2+1,-w*.66+3,w,w*1.32,w*.13);c.fill();c.fillStyle='#fff';rr(c,-w/2,-w*.66,w,w*1.32,w*.13);c.fill();c.fillStyle='#f0492e';rr(c,-w/2+3,-w*.66+3,w-6,w*1.32-6,w*.10);c.fill();if(i===1)drawThing(c,'lump',0,w*.28,w*.36);c.restore()}}
// ---------- pots ----------
function crackLines(seed,lv){const R=rng32(seed),L=[];const n=[0,3,7][lv]||0;for(let i=0;i<n;i++){let x=.28+R()*.44,y=.30+R()*.2,a=1.2+R()*.8*(R()<.5?-1:1);const p=[[x,y]];for(let j=0;j<5;j++){a+=(R()-.5)*1.5;x+=Math.cos(a)*.075;y+=Math.abs(Math.sin(a))*.075+.015;p.push([x,y])}L.push(p)}return L}
function drawPot(c,s,o={}){const P=V.pots[s],q=Q.pot[s];if(!P.img)return;const a=img(P.img),g=GFX.p&&GFX.p[P.id];if(!a.ok||!g)return;const h=q.h*(o.k||1),x=q.x+(P.dx||0),y=q.y;
  c.fillStyle='rgba(20,8,40,.28)';c.beginPath();c.ellipse(x,y,h*.44,h*.12,0,0,7);c.fill();if(P.gone)return;
  const k=`${P.id}|${P.cr||0}|${Math.round(h*DPR)}`;if(P.ck!==k){const N=Math.round(h*1.16*DPR),t=mkCanvas(N,N),d=t.getContext('2d');d.drawImage(a.im,0,0,N,N);const L=crackLines(hash(P.id),P.cr||0);if(L.length){const m=mkCanvas(N,N),e=m.getContext('2d');e.lineCap='round';e.lineJoin='round';for(const[w,col,off]of[[N*.020,'rgba(255,255,255,.55)',N*.006],[N*.017,'#2a1420',0]]){e.lineWidth=w;e.strokeStyle=col;for(const l of L){e.beginPath();l.forEach((p,i)=>i?e.lineTo(p[0]*N+off,p[1]*N+off):e.moveTo(p[0]*N+off,p[1]*N+off));e.stroke()}}e.globalCompositeOperation='destination-in';e.drawImage(a.im,0,0,N,N);d.drawImage(m,0,0)}P.cv=t;P.ck=k}
  const Z=h*1.16;c.save();c.translate(x,y);c.rotate(P.rot||0);c.scale(1+(P.sq||0),1-(P.sq||0));c.drawImage(P.cv,-g.gx*Z,-g.gy*Z,Z,Z);if(P.flash>0){c.globalCompositeOperation='lighter';c.globalAlpha=P.flash;c.drawImage(P.cv,-g.gx*Z,-g.gy*Z,Z,Z)}c.restore();}
// its number goes on last, so nobody's head is in the way
function potPill(c,s){const P=V.pots[s],q=Q.pot[s];if(!P.img||P.gone||!(GFX.p&&GFX.p[P.id]))return;const h=q.h,n=Math.max(0,Math.round(P.sv)),low=P.sv/P.max,nh=clamp(h*.30,20,38);(V.notes=V.notes||[]).push({x:q.x,y:q.y+h*.02,w:nh*3,h:nh});pill(c,q.x+(P.dx||0),q.y+h*.02,nh,n,[low<.34?'#d3222f':low<.67?'#e58a14':INK],{k:P.pk||1})}
// ---------- little balls of clay, letters that pop, things that fly ----------
function burst(x,y,cols,n,o={}){if(RM())n=Math.ceil(n*.4);for(let i=0;i<n&&V.parts.length<260;i++){const a=(o.a??-1.571)+(Math.random()-.5)*(o.sp??6.28),v=(o.v||230)*(.35+Math.random()*.9);V.parts.push({x:x+(Math.random()-.5)*(o.r||10),y:y+(Math.random()-.5)*(o.r||10),vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:o.g??900,s:(o.s||5)*(.5+Math.random()),c:cols[i%cols.length],t:0,l:(o.l||.7)*(.6+Math.random()*.7),fl:o.floor?y+o.floor*(.6+Math.random()*.8):1e9})}}
function drawParts(c){for(let i=V.parts.length-1;i>=0;i--){const p=V.parts[i];p.t+=DT;if(p.t>p.l){V.parts.splice(i,1);continue}p.vy+=p.g*DT;p.x+=p.vx*DT;p.y+=p.vy*DT;if(p.y>p.fl){p.y=p.fl;p.vy*=-.25;p.vx*=.5}const k=p.t/p.l,s=p.s*(k>.7?(1-k)/.3:1);c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,s,0,7);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(p.x-s*.3,p.y-s*.35,s*.34,0,7);c.fill()}}
// a number with a dark rim, made once
const NUMS=new Map();function numPic(t,h,col){const k=t+'|'+Math.round(h*DPR)+col;let q=NUMS.get(k);if(q)return q;if(!img('num').ok)return null;const e=h*.10,w=numWidth(t,h)+e*4,H1=h*1.5,cc=mkCanvas(w*DPR,H1*DPR),c=cc.getContext('2d');c.scale(DPR,DPR);c.translate(w/2,H1/2);for(const[a,b]of[[-e,0],[e,0],[0,-e],[0,e*1.5],[-e*.7,-e*.7],[e*.7,-e*.7],[-e*.7,e],[e*.7,e]])drawNum(c,t,a,b,h,INK);drawNum(c,t,0,0,h,col);q={c:cc,w,h:H1};NUMS.set(k,q);if(NUMS.size>70)NUMS.delete(NUMS.keys().next().value);return q}
// every note looks for a free place when it appears: up first, then aside
function tagSize(g){const o=g.o;if(!cx)return[60,24];if(o.num!=null){const h=o.h||24;return[numWidth((o.num>0?'+':'-')+Math.abs(o.num),h)+8,h*1.15]}const px=o.px||(o.big?30:13);cx.font=o.big?font(px,400,DISP):font(px,600);const w=cx.measureText(g.t).width;return o.big?[w+px*.5,px*1.25]:[w+20+(o.f?16:0),px*1.9]}
const tagY=g=>g.y-g.b/g.l*(g.o.up??22);
function tag(t,x,y,o={}){const g={t,x,y,o,b:0,l:o.l||.95};const[w,h]=tagSize(g);g.w=w;g.h=h;const lo=SAFE.t+h*.5+4,X=v=>clamp(v,w/2+5+SAFE.l,W-w/2-5-SAFE.r);g.x=X(x);const live=V.tags.filter(q=>q.b/q.l<.86),hit=(a,b)=>(V.notes||[]).some(q=>Math.abs(q.x-a)<(q.w+w)*.5&&Math.abs(q.y-b)<(q.h+h)*.5)||live.some(q=>Math.abs(q.x-a)<(q.w+w)*.5-2&&Math.abs(tagY(q)-b)<(q.h+h)*.5-1);
  if(hit(g.x,y)){let best=null;for(const[dx,dy]of[[0,-1],[0,-2],[1,0],[-1,0],[0,1],[1,-1],[-1,-1],[0,-3],[1,1],[-1,1],[0,2],[0,-4]]){const a=X(x+dx*(w*.55+34)),b=y+dy*(h*.62+9);if(b<lo||b>H-20||hit(a,b))continue;best=[a,b];break}if(best){g.x=best[0];g.y=best[1]}}
  if(g.y<lo)g.y=lo;V.tags.push(g);if(V.tags.length>12)V.tags.shift()}
function drawTags(c){for(let i=V.tags.length-1;i>=0;i--){const g=V.tags[i];g.b+=DT*Math.max(1,V.speed*.8);if(g.b>g.l){V.tags.splice(i,1);continue}const u=g.b/g.l,k=u<.16?1.25*Math.sin(u/.16*1.571)*(1-.2*u/.16):1,a=u>.78?(1-u)/.22:1;c.save();c.globalAlpha=a;c.translate(g.x,tagY(g));c.scale(k,k);
    if(g.o.num!=null){const q=numPic((g.o.num>0?'+':'-')+Math.abs(g.o.num),g.o.h||24,g.o.col);if(q)c.drawImage(q.c,-q.w/2,-q.h/2,q.w,q.h)}
    else if(g.o.big){const px=g.o.px||30;c.rotate(-.05);say(c,g.t,0,0,px,g.o.col||'#fff',{f:DISP,w:400,st:INK,lw:px*.30})}
    else{const px=g.o.px||13,w=g.w-2,h=px*1.75;paper(c,-w/2,-h/2,w,h,g.o.bg||PAPER,{seed:g.t.length*5});if(g.o.f)drawBadge(c,g.o.f,-w/2+13,0,17);say(c,g.t,g.o.f?8:0,1,px,g.o.col||INK,{w:600})}c.restore()}}
// balls that fly from a to b, then call back
function throwAt(x0,y0,x1,y1,cols,n,ms,then){const N=RM()?1:n;for(let i=0;i<N;i++)V.fly.push({x0:x0+(Math.random()-.5)*18,y0:y0+(Math.random()-.5)*18,x1:x1+(Math.random()-.5)*14,y1:y1+(Math.random()-.5)*14,h:40+Math.random()*50,c:cols[i%cols.length],s:4+Math.random()*4.5,t:-i*.018,d:ms/1000,cb:i===N-1?then:null})}
function drawFly(c){for(let i=V.fly.length-1;i>=0;i--){const f=V.fly[i];f.t+=DT*V.speed;if(f.t<0)continue;const u=Math.min(1,f.t/f.d),x=mix(f.x0,f.x1,u),y=mix(f.y0,f.y1,u)-Math.sin(u*3.1416)*f.h;c.fillStyle=f.c;c.beginPath();c.arc(x,y,f.s,0,7);c.fill();c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.arc(x-f.s*.3,y-f.s*.35,f.s*.34,0,7);c.fill();if(u>=1){V.fly.splice(i,1);if(f.cb)f.cb()}}}
