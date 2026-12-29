// ---------- chains: how far an apex is, and the moment they burst ----------
// V.ap is as far as the screen has got: the rules are a whole slam ahead of it.
const setAp=D=>{V.ap=D.side.map(S=>{if(!S.ap)return null;const o={};for(const k in S.ap)o[k]={n:S.ap[k].n,on:S.ap[k].on,need:S.ap[k].need,w:0};return o})};
const apOf=(s,k)=>V.ap&&V.ap[s]&&V.ap[s][k]||null;
// how many links have snapped. The last one waits for the moment itself
const cutOf=(k,q)=>q?q.on?BIND[k].links:Math.min(BIND[k].links-1,Math.floor(q.n/needs(k,q)*BIND[k].links+1e-6)):0;
const chainOf=L=>L.find(p=>BIND[p]);
// a card the way it is now: a free apex shows its other body, one in chains how many links are gone
const NOWC=new WeakMap();
// in a duel that began before there were chains (an old letter, a duel kept by an older build) an apex simply is what it is: ch -1
function nowCard(cd,s=0){if(cd.u||!(cd.m?cd.m.some(p=>BIND[p]):BIND[cd.c]))return cd;const A=V.ap&&V.ap[s];if(!A||!(cd.m||[cd.c]).some(p=>A[p])){let o=NOWC.get(cd);if(!o||o.k!=='-')NOWC.set(cd,o={k:'-',c:{...cd,ch:-1}});return o.c}const L=(cd.m||[cd.c]).filter(p=>A[p]),u=L.filter(p=>A[p].on),b=L.find(p=>!A[p].on),ch=b?cutOf(b,A[b]):0;if(!u.length&&!ch)return cd;const k=u.join()+ch;let o=NOWC.get(cd);if(!o||o.k!==k)NOWC.set(cd,o={k,c:{...cd,u:u.length?u:undefined,ch}});return o.c}
// ---------- the ring round its sign: steel is a link that holds, an ember one that is gone ----------
function ringArt(c,x,y,r,L,cut){const st=6.2832/L,gap=L>1?.42:1.1,R=r*1.50,w=r*.27;c.save();c.lineCap='round';for(let i=0;i<L;i++){const a0=-1.571+gap/2+i*st,a1=a0+st-gap,arc=(p,q,W_,col)=>{c.lineWidth=W_;c.strokeStyle=col;c.beginPath();c.arc(x,y,R,p,q);c.stroke()};
  if(i<cut){const d=(a1-a0)*.13;for(const[p,q]of[[a0,a0+d],[a1-d,a1]]){arc(p,q,w*1.5,'rgba(8,5,8,.8)');arc(p,q,w*.72,'#ff8a4a')}}
  else{arc(a0,a1,w*1.75,'rgba(8,6,12,.92)');arc(a0,a1,w,'#aab3c6');c.lineWidth=w*.36;c.strokeStyle='#f6f8ff';c.beginPath();c.arc(x,y-w*.16,R,a0,a1);c.stroke()}}c.restore()}
// without chains the sign itself burns
const FREEC='#ffd79a';
function freeSeal(c,x,y,r){glow(c,x,y,r*2.7,'#ff8a3a',.75);for(const[k,col]of[[1,'#ff6a1e'],[.62,'#ffc463']]){c.fillStyle=col;for(const[a,h,b]of[[-1.02,1.05,-.10],[-.52,1.55,-.16],[.02,2.05,.10],[.55,1.45,.20],[1.05,1.10,.12]]){const X=x+Math.sin(a)*r*.86,Y=y-Math.cos(a)*r*.72,w=r*.36*(k+.12),t=Y-r*(h-.55)*k-r*.10;c.beginPath();c.moveTo(X-w,Y+r*.30);c.bezierCurveTo(X-w*1.1,Y-r*.18,X-w*.1+b*r,Y-r*.10,X+b*r,t);c.bezierCurveTo(X+b*r*.6+w*.5,Y-r*.05,X+w*1.2,Y-r*.10,X+w,Y+r*.30);c.closePath();c.fill()}}seal(c,'apex',x,y,r,FREEC)}
function apexSeal(c,x,y,r,k,cut,free){if(free)return freeSeal(c,x,y,r);seal(c,'apex',x,y,r);if(cut>=0)ringArt(c,x,y,r,BIND[k].links,cut)}
// kept at the size it has: q.w is the jerk that goes through it when a link snaps
function sealAt(c,x,y,r,k,q){const cut=q?cutOf(k,q):-1,on=q&&q.on,w=q&&q.w||0,b=r*5.2,p=atSize('ap'+(on?'u':BIND[k].links+'.'+cut),b,b,z=>apexSeal(z,b/2,b/2,r,k,cut,on));if(w>.01){c.save();c.translate(x,y);c.rotate(Math.sin(NOW*.05)*.22*w);const z=1+.55*w;c.scale(z,z);glow(c,0,0,r*3.2,'#ff8a3a',w);c.drawImage(p,-b/2,-b/2,b,b);c.restore()}else putKept(c,p,x-b/2,y-b/2)}
// an apex of yours that lies in the pile or in the grave still counts, so its sign stands beside the pile
const awayAp=()=>{const A=V.ap&&V.ap[0];if(!A||!G)return[];const L=[];for(const k in A){let here=false;for(const f of V.fig.values())if(f.s===0&&!f.dead&&f.cr&&!f.cr.copy&&f.cr.parts&&f.cr.parts.includes(k))here=true;if(!here&&!handAway())here=V.hand.some(h=>(h.c.m||[h.c.c]).includes(k));if(!here)L.push(k)}return L};
const pileSeal=i=>{const d=Q.deck,r=clamp(d.w*.17,7,12);return{x:d.x-d.w*.44,y:d.y-d.w*.50+i*r*3.1,r}};
function drawAway(c){const L=awayAp();for(let i=0;i<L.length;i++){const p=pileSeal(i);sealAt(c,p.x,p.y,p.r,L[i],apOf(0,L[i]))}}
// where its sign is right now
function apexAt(s,k){for(const f of V.fig.values())if(f.s===s&&!f.dead&&f.cr&&!f.cr.copy&&f.cr.parts&&f.cr.parts.includes(k))return{x:f.x,y:f.y-Q.S*.5,px:f.x-Q.pill*2.1,py:f.y+Q.S*.36,fig:f};if(s)return{x:Q.rival.x,y:Q.rival.y-Q.rival.S*.8,away:1};const i=Math.max(0,awayAp().indexOf(k)),p=pileSeal(i);return{x:p.x,y:p.y,px:p.x,py:p.y,away:1}}
// ---------- a link, and chains out of links ----------
const linkPic=e=>atSize('link'+e,64,36,x=>{const g=x.createLinearGradient(0,3,0,33);g.addColorStop(0,'#eef2ff');g.addColorStop(.34,'#97a1b6');g.addColorStop(.72,'#434858');g.addColorStop(1,'#191a22');const rr=(w,h,r)=>{x.beginPath();x.moveTo(32-w+r,18-h);x.arcTo(32+w,18-h,32+w,18+h,r);x.arcTo(32+w,18+h,32-w,18+h,r);x.arcTo(32-w,18+h,32-w,18-h,r);x.arcTo(32-w,18-h,32+w,18-h,r);x.closePath()};
  if(e){x.fillStyle='#050408';rr(29,7.5,7.5);x.fill();x.fillStyle=g;rr(27,5.2,5.2);x.fill();x.fillStyle='rgba(255,255,255,.55)';x.fillRect(9,14.2,46,1.5)}else{x.lineWidth=13;x.strokeStyle='#050408';rr(23.5,10.5,10.5);x.stroke();x.lineWidth=8.4;x.strokeStyle=g;x.stroke();x.lineWidth=1.5;x.strokeStyle='rgba(255,255,255,.6)';rr(25,12,12);x.stroke()}});
// drawn tight from here to there; t: how hard it trembles
function drawChain(c,x0,y0,x1,y1,s,t,a0,a1){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,n=Math.max(1,Math.round(L/(s*.72))),r=Math.atan2(dy,dx),A=linkPic(0),B=linkPic(1);for(let k=0;k<2;k++)for(let i=k;i<n;i+=2){const u=(i+.5)/n,w=Math.sin(u*3.1416)*t*Math.sin(NOW*.07+i*1.9)*s*.42;c.save();c.globalAlpha=mix(a0,a1,u);c.translate(x0+dx*u-dy/L*w,y0+dy*u+dx/L*w);c.rotate(r+(t?Math.sin(NOW*.06+i*2.3)*.10*t:0));c.drawImage(k?B:A,-s/2,-s*.281,s,s*.5625);c.restore()}}
const fcutS=()=>{const p=V.fcut,q=fcutAt(),b=Math.min(W*(Q.port?.42:.30),H*(Q.port?.205:.42));return p?Math.min(b,roomS(p.A,q.x,q.y)/1.10,roomS(p.B,q.x,q.y)):b};
// how big a figure may get on this spot without losing its crown
const roomS=(f,x,y)=>{const g=f.strip||f.any?f:null;if(!g||!g.u)return 1e4;return Math.min((y-SAFE.t-2)*g.u/g.gy,W*(Q.port?.60:.36)*g.u/Math.max(g.gx,1-g.gx))};
const fcutAt=()=>Q.port?{x:W/2,y:H*.53}:{x:W*.32,y:H*.93};
// the four chains that hold it, from beyond the edge of the screen
const HOLD=[[-1,-.62],[1,.50],[1,-.74],[-1,.44]];
function holdLine(p,j){const S=fcutS()*p.z,cy=p.y-S*.95,[a,b]=HOLD[j],x0=p.x+a*S*.34,y0=cy+b*S*.42,R=Math.max(W*.62,S*2.6);return[x0,y0,x0+a*R,y0+b*R*.92]}
function flyLinks(p,j){const S=fcutS()*p.z,s=S*.21,[x0,y0,x1,y1]=holdLine(p,j),L=Math.hypot(x1-x0,y1-y0),n=Math.min(11,Math.round(L/(s*.72))),ux=(x1-x0)/L,uy=(y1-y0)/L;for(let i=0;i<n;i++){const u=(i+.5)/n*Math.min(1,W*.8/L),v=S*(3.4+Math.random()*3.2)*(1-.35*u);p.fly.push({x:mix(x0,x1,u),y:mix(y0,y1,u),vx:ux*v+(Math.random()-.5)*S*1.8,vy:uy*v-S*(1+Math.random()*1.6),r:Math.atan2(uy,ux),vr:(Math.random()-.5)*20,s,e:i%2,t:0})}burst(x0,y0,['#fff4dc','#ffb060','#ff6a2a'],RM()?4:14,{v:420,s:S*.034,l:.8})}
function drawFcut(c,T=c){const p=V.fcut,S=fcutS()*p.z,col=p.cols[0],cy=p.y-S*.95,dt=DT*(V.speed||1)*(V.slow||1);if(p.d>0&&!p.snap){sink(c,'4,2,6',.86,p.d);if(p.d>=1&&c===cx&&!LENS.on){p.snap=mkCanvas(cv.width,cv.height);p.snap.getContext('2d').drawImage(cv,0,0)}}
  lensStage(c,p.x,p.y,S,col,p.d);if(p.free){rays(c,p.x,cy,S*2.7,col,.95*p.d,13);}
  glow(c,p.x,cy,S*(1.25+.75*p.g),col,(.20+.62*p.g)*p.d);
  if(p.w>0&&p.w<1){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=1-p.w;c.lineWidth=S*.20*(1-p.w)+1;c.strokeStyle=blend(col,'#ffffff',.45);c.beginPath();c.ellipse(p.x,cy+S*.2,S*3.4*p.w,S*2.6*p.w,0,0,7);c.stroke();c.restore()}
  for(let j=0;j<4;j++)if(p.hold[j]){const[a,b,x,y]=holdLine(p,j);drawChain(c,a,b,x,y,S*.21,p.sh,p.d,p.d*.25)}
  const jx=RM()?0:Math.sin(NOW*.083)*p.sh*S*.055,jy=RM()?0:Math.cos(NOW*.107)*p.sh*S*.030,f=p.free?p.A:p.B,fr=p.fr||(RM()||(NOW/260|0)%2?'i0':'i1');if(!figLit(c,f,fr,p.x+jx,p.y+jy,S*(p.free?1.10:1),{flash:p.fl,sx:p.sx,sy:p.sy})&&p.free)figLit(c,p.B,fr,p.x+jx,p.y+jy,S,{flash:p.fl});
  for(let i=p.fly.length-1;i>=0;i--){const q=p.fly[i];q.t+=dt;if(q.t>1.5){p.fly.splice(i,1);continue}q.vy+=S*9*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=q.vr*dt;c.save();c.globalAlpha=Math.min(1,(1.5-q.t)*2.5);c.translate(q.x,q.y);c.rotate(q.r);c.drawImage(linkPic(q.e),-q.s/2,-q.s*.281,q.s,q.s*.5625);c.restore()}
  c=T;if(p.n>0){const tw0=Math.min(W*(Q.port?.88:.46),460),px=fit(c,p.name,tw0,clamp(W*(Q.port?.125:.062),28,54),700,DISP),ty=Q.port?p.y+px*1.2:H*.40;c.save();c.translate(Q.port?p.x:W*.71,ty);c.scale(p.n,p.n);freeSeal(c,0,-px*1.14,px*.34);say(c,p.name,0,0,px,'#fff0d8',{f:DISP,w:700,st:INK,lw:px*.24});say(c,p.sk,0,px*.58,clamp(px*.44,14,20),FREEC,{w:700,st:INK,lw:5});
    const q=clamp(W*.038,13,16);c.font=font(q,600);const w=Math.min(tw0,440),L=wrap(c,p.t,w-34),tw_=Math.max(...L.map(l=>c.measureText(l).width))+34,h=L.length*q*1.32+q*1.1,y=px*.92;paper(c,-tw_/2,y,tw_,h,PAPER,{seed:7});L.forEach((l,i)=>say(c,l,0,y+q*1.22+i*q*1.32,q,TX,{w:600}));c.restore()}}
// every one of them answers in a voice of its own
const VOICE={elder:['roar',.62],bell:['rule',.62],hydra:['roar',1.28],slag:['fire',.72],orb:['volt',.55],axe:['stone',.50],mono:['gloom',.50],tyrant:['roar',.86],strider:['tram',.72],lamp:['lamp',.55],pede:['roar',1.62],proto:['wonder',1.35]};
Object.assign(SHOW,{
 // what this round did to a chain. Only a link that snaps is worth stopping for
 async bind(e,nx){const q=apOf(e.s,e.k);if(!q)return;const c0=cutOf(e.k,q);q.n=e.n;const n=cutOf(e.k,q)-c0,p=apexAt(e.s,e.k);if(n<=0)return;V.actor=null;const x=p.px??p.x,y=p.py??p.y;sfx('snap',{r:.86+.10*cutOf(e.k,q)});buzz(14);burst(x,y,['#ffe2b0','#ff8a3a','#cfd6e4'],10,{v:230,s:Q.S*.06,l:.6});if(!(p.away&&e.s)){q.w=1;tw(q,{w:0},520,'out')}
  if(p.away&&e.s)tag('Something pulls at its chains',p.x,p.y,{px:12,l:1.5});else{const n1=needs(e.k,q);tag(`${numK(Math.min(e.n,n1))} of ${numK(n1)}`,x+Q.S*.5,y-Q.S*.45,{px:12,l:1.2,bg:'#2a1610',col:FREEC})}await wait(nx&&nx.t==='free'?300:nx&&nx.t==='bind'?110:260)},
 async free(e){const g=G,k=e.k,B=BIND[k],q=apOf(e.s,k),at=apexAt(e.s,k),card=e.c,parts=e.cr?e.cr.parts:card?card.m||[card.c]:[k],was=(e.cr?e.cr.free||[]:parts.filter(p=>{const z=apOf(e.s,p);return z&&z.on})).filter(p=>p!==k),wear=e.cr?e.cr.wear:card&&card.wear,A=fig(looks({parts,free:was.concat(k)}),{wear,now:1}),B_=fig(looks({parts,free:was}),{wear,now:1}),d=TRICKS[B.t].d(B.n);
   V.actor=null;V.focus=null;V.tags.length=0;await Promise.race([whenImg([A.strip,B_.strip].filter(Boolean)),new Promise(r=>setTimeout(r,1500))]);if(G!==g)return;
   const P=V.fcut={k,s:e.s,x:at.x,y:at.y+(at.away?0:Q.S*.5),z:.28,d:0,n:0,g:0,w:0,sh:0,fl:0,sx:1,sy:1,free:0,fr:null,hold:[1,1,1,1],fly:[],cols:[partCol(k)],A,B:B_,name:(e.cr&&e.cr.name)||(card&&card.name)||CR[k].a+CR[k].b,sk:trickText(B.t,B.n),t:e.s?cap(forThem(d)):d};
   META.freed=META.freed||{};if(e.s===0&&!V.demo)META.freed[k]=(META.freed[k]||0)+1;
   sfx('chain',{r:.8});tw(P,{d:1},220);await tw(P,{...fcutAt(),z:1},260,'back');if(G!==g)return;const t0=NOW;
   // three pulls, each harder than the one before. If the new body is still being forged, it goes on pulling
   for(let i=0;i<3||!figReady(A)&&NOW-t0<3000;i++){sfx('chain',{r:.86+.13*Math.min(i,3),v:.6+.15*Math.min(i,3)});buzz(16+8*i);P.fr='ow';tw(P,{g:Math.min(1,(i+1)/3),sx:1.05,sy:.95},90);await tw(P,{sh:.55+.22*Math.min(i,2)},140);if(G!==g)return;if(i<3){P.hold[i]=0;flyLinks(P,i);sfx('snap',{r:.9+.14*i});shake(.22+.12*i)}tw(P,{sh:.12,sx:1,sy:1},110);await wait(RM()?60:75);P.fr=null;if(G!==g)return}
   // and the last one
   if(q){q.n=needs(k,q);q.on=1}CARDC.clear();P.hold[3]=0;flyLinks(P,3);for(let j=0;j<4;j++)if(!RM())flyLinks(P,j);P.free=1;P.fr='hit';P.sh=0;P.g=1;P.fl=1;P.z=1.18;sfx('unbind');sfx(VOICE[k][0],{r:VOICE[k][1],fix:1});buzz([40,30,110]);shake(1);if(!RM()){V.white=.42;V.slow=.35;setTimeout(()=>{V.slow=0},240)}
   {const F=e.cr&&V.fig.get(e.cr.id);if(F)look(F,e.cr)}
   tw(P,{fl:0},420);tw(P,{w:1},820,'out');tw(P,{z:1},620,'el');tw(P,{g:.55},900);tw(P,{n:1},240,'back',150);await wait(480);if(G!==g)return;P.fr=null;/* the first few times there is something to read */const seen=V.demo?0:e.s?(META.freed['~'+k]=(META.freed['~'+k]||0)+1):META.freed[k];await wait(seen<2?2300:seen<4?1400:800);if(G!==g)return;
   const to=e.l>=0?{...plateAt(e.s,e.l)}:e.s?{x:Q.rival.x,y:Q.rival.y}:{x:Q.deck.x,y:Q.deck.y};tw(P,{n:0},120,'in');tw(P,{d:0},260);await tw(P,{x:to.x,y:to.y,z:e.l>=0?.30:.16},240,'in');if(G!==g)return;V.fcut=null;const col=partCol(k);fx('ring',{x:to.x,y:to.y,r:Q.S*2.3,col,w:10});burst(to.x,to.y-Q.S*.5,[col,'#ffffff',FREEC],16,{v:300,s:Q.S*.09});sfx('drop',{r:.8});
   if(e.l>=0){shake(.35);smoke(to.x,to.y,7,{ring:1,r:Q.S*.7,v:Q.S*1.7,s:Q.S*.36,a:.45,l:.8});const F=V.fig.get(e.cr.id);if(F){F.sx=1.3;F.sy=.72;tw(F,{sx:1,sy:1},420,'el')}}else tag(e.s?'Into their hand':'Into your hand',to.x,to.y-Q.deck.w*.9,{px:13,l:1.3,bg:'#2a1610',col:FREEC});await wait(e.l>=0?160:320)},
});
// ---------- what the twelve do once they are free ----------
const FREEK=Object.fromEntries(Object.entries(BIND).map(([k,b])=>[b.t,k]));
const others=(f,s)=>[...V.fig.values()].filter(q=>q!==f&&!q.dead&&(s==null||q.s===s)),later=(ms,fn)=>{const g=G;wait(ms).then(()=>{if(G===g)fn()})};
const APFX={
 elder(e,f,x,y,S,C){for(const q of others(f,e.s)){throwAt(x,y-S*.1,q.x,q.y-S*.2,[C,'#dcffb0'],4,280);later(230,()=>fx('column',{x:q.x,y:q.y+S*.2,r:S*1.3,h:S*2.9,col:C,l:.5}))}return 240},
 bell(e,f,x,y,S,C){sfx('rule',{r:.58,v:.9});shake(.45);for(let i=0;i<3;i++)later(i*120,()=>fx('ring',{x,y:y-S*1.2,r:W*(.62+.2*i),col:i?C:'#ffffff',w:13-i*3,l:.75,sq:.8}));return 330},
 hydra(e,f,x,y,S,C){for(let l=0;l<3;l++)if(!figAt(e.s,l)){const q=plateAt(e.s,l);fx('column',{x:q.x,y:q.y+S*.2,r:S*1.5,h:S*3.2,col:C,l:.55})}shake(.3);sfx('roar',{r:1.5,v:.6});return 200},
 slag(e,f,x,y,S,C){const T=potXY(1-e.s);sfx('fire',{r:1.25,v:.7});fx('column',{x,y:y+S*.2,r:S*2,h:S*4,col:C,l:.6});throwAt(x,y-S*1.3,T.x,T.y,['#fff0b0','#ff9a2a','#ff4a12'],11,380);smoke(x,y-S,4,{r:S*.4,v:S*.9,s:S*.4,a:.4,l:1.1});return 300},
 orb(e,f,x,y,S,C){const L=others(f,1-e.s).sort((a,b)=>b.pow-a.pow)[0],T=L?{x:L.x,y:L.y-S*.9}:potXY(1-e.s);for(let i=0;i<3;i++)later(i*85,()=>lightning(x+(Math.random()-.5)*S*.6,y-S*1.2,T.x+(Math.random()-.5)*S*.5,T.y));shake(.3);return 260},
 axe(e,f,x,y,S,C){const T=potXY(1-e.s),o=e.s?1:-1;fx('slash',{x,y:y+o*S*1.5,r:S*3.4,a:-.55*o,col:'#ff5a4a',l:.42});later(70,()=>fx('slash',{x,y:y+o*S*1.7,r:S*2.4,a:.45*o,col:'#ffffff',l:.30}));throwAt(x,y+o*S*1.4,T.x,T.y,['#ffffff','#ff8a7a',C],8,300);shake(.55);sfx('stone',{r:.62});return 240},
 tyrant(e,f,x,y,S,C){for(const q of others(f)){throwAt(q.x,q.y-S*.8,x,y-S*1.1,[q.cols[0],'#ffd27a','#ff6a2a'],6,360);fx('flash',{x:q.x,y:q.y-S*.8,r:S*1.3,col:C,l:.35})}sfx('roar',{r:.95,v:.6});shake(.35);later(300,()=>{fx('flash',{x,y:y-S,r:S*2.6,col:C,l:.5});fx('ring',{x,y,r:S*2.2,col:'#ffd27a',w:9})});return 330},
 strider(e,f,x,y,S,C){fx('flash',{x,y:y-S*1.4,r:S*2,col:'#ffffff',l:.4});smoke(x,y,6,{ring:1,r:S*.6,v:S*1.6,s:S*.36,a:.4,l:.8});sfx('tram',{r:1.5,v:.35});return 60},
 lamp(e,f,x,y,S,C){const Y=Q.row[1-e.s]-S*.7,y0=y-S*2;sfx('lamp',{r:.8});if(!RM())V.fx.push({k:'fn',t:0,l:.62,col:C,fn:(c,u)=>{const X=mix(Q.cxs[0]-S*1.6,Q.cxs[2]+S*1.6,u),a=Math.sin(u*3.1416);c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.75*a;const g=c.createLinearGradient(x,y0,X,Y);g.addColorStop(0,'rgba(255,240,200,.85)');g.addColorStop(1,'rgba(255,190,90,.10)');c.fillStyle=g;c.beginPath();c.moveTo(x-3,y0);c.lineTo(X-S*1.2,Y);c.lineTo(X+S*1.2,Y);c.lineTo(x+3,y0);c.closePath();c.fill();const r=S*1.7;c.drawImage(glowPic('#ffd98a'),X-r,Y-r*.6,r*2,r*1.2);c.restore()}});return 420},
 pede(e,f,x,y,S,C){const q=plateAt(1-e.s,e.l);throwAt(q.x,q.y-S*.5,x,y-S,['#f0e2c8',C,'#ffffff'],10,340);fx('flash',{x:q.x,y:q.y-S*.5,r:S*1.6,col:C,l:.5});sfx('gloom',{r:1.2,v:.7});return 280},
 proto(e,f,x,y,S,C){fx('column',{x,y:y+S*.2,r:S*1.3,h:S*3.4,col:C,l:.5});fx('ring',{x,y:y-S*.9,r:S*1.5,col:'#ffffff',w:4,sq:1,l:.4});sfx('spin',{r:1.7,v:.4});return 90}};
// the whole gesture once a slam; what it does again and again in the same slam only gets its bloodline's flash
async function freeFx(k,e,f,x,y){const o=f||V;if(!APFX[k]||NOW-(o.apT||-9e9)<1600)return;o.apT=NOW;await wait(APFX[k](e,f,x,y,Q.S,FAMS[CR[k].f].col))}
// ---------- the monolith passes its chains on ----------
// Bound, it silences everybody; free, only the other side. Whoever can't use its skills wears a chain
const gagged=f=>{if(f.cloth||f.dead||!f.cr||!f.cr.tr||!f.cr.tr.length)return false;for(const q of V.fig.values())if(q!==f&&!q.dead&&!q.cloth&&!q.pin&&V.tiles&&V.tiles[q.l]!=='dark'&&q.cr&&q.cr.tr&&q.cr.tr.some(t=>t[0]==='nil'||t[0]==='nil2'&&q.s!==f.s))return true;return false};
function gagArt(c,f,S,y){const x=f.x+f.ox,s=Q.S*.30,k=f.a;if(k<.3)return;drawChain(c,x-S*.62,y-S*1.18,x+S*.62,y-S*.62,s,0,.95*k,.95*k)}
