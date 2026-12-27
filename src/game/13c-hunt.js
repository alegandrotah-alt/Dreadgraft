// ---------- hunts on the table: shadows that show where it will strike, eggs, a mouth in the floor ----------
const huntH=()=>G&&G.D&&G.D.tb&&G.D.tb.h?hq(G.D):null;
// does everything lie open? In a hunt always, and while a Signalwatchman of yours stands the rival's shells are glass
const openNow=()=>!!(G&&(G.o.open||G.D.side[0].row.some(c=>c&&!c.fresh&&c.tr.some(t=>t[0]==='glass'))));
// what will stand opposite in lane l although nobody does yet: {pow}. And whether a hit there counts at all
function huntFoe(D,l){const h=D.tb&&D.tb.h?hq(D):null;if(!h||h.k!=='stalk'&&h.k!=='brute'||huntLane(D,h.k)!==l)return null;return{pow:h.k==='stalk'?h.p+(h.g||0)*(D.tb.beat||0):brutePow(D,h),body:1}}
const huntDeaf=(D,l)=>{const T=D.tb,h=T&&T.h?hq(D):null;return!!h&&(!!D.side[1].md.none||h.k==='stalk'&&huntLane(D,'stalk')!==l||h.k==='prey'&&T.at!==l)};
// a figure that isn't there yet: it glides to the lane it has its eye on
function ghostOf(key,parts,pow,l,a){const v=V.hunt=V.hunt||{},p=plateAt(1,l);let g=v[key];if(!g||g.parts.join()!==parts.join())g=v[key]={id:991,s:1,l,x:p.x,y:p.y,ox:0,hop:0,sx:1,sy:1,rot:0,a:0,k:1,sp:pow,pow,parts,cols:colsOf({parts}),sprite:fig(parts,{now:1}),mat:null,cloth:null,flash:0,fr:null,cr:{parts},shadow:0};
  const k=RM()?1:1-Math.pow(.0012,DT),far=Math.abs(p.x-g.x);g.l=l;g.x+=(p.x-g.x)*k;g.y=p.y;g.hop=Math.min(Q.S*.3,far*.12);g.sp+=(pow-g.sp)*k;g.a+=(a-g.a)*k;return g}
const chev=(c,x,y,r,d,col,a)=>{c.save();c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=Math.max(2,r*.34);c.lineJoin='miter';c.beginPath();c.moveTo(x-d*r*.5,y-r*.8);c.lineTo(x+d*r*.5,y);c.lineTo(x-d*r*.5,y+r*.8);c.stroke();c.restore()};
function redRing(c,x,y,col='#ff3a2a'){const u=RM()?.5:.5+.5*Math.sin(NOW/240);c.save();c.globalCompositeOperation='lighter';for(const[w,a]of[[9,.20+.14*u],[2.6,.7+.3*u]]){c.globalAlpha=a;c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.ellipse(x,y-Q.S*.02,Q.S*(1.02+.05*u),Q.S*(.52+.025*u),0,0,7);c.stroke()}c.restore()}
// the mouth: a picture out of the forge, and the light in its throat
function drawMaw(c,l,k=1){const a=img('x_maw'),g=GFX.x&&GFX.x.maw,p=plateAt(1,l),h=Q.S*2.7*k;if(!a.ok||!g)return;const u=RM()?.5:.5+.5*Math.sin(NOW/520);glow(c,p.x,p.y,Q.S*1.3,'#ff3a50',.30+.18*u);c.drawImage(a.im,p.x-g.gx*h,p.y+Q.S*.52-g.gy*h,h,h)}
function huntOver(c){const h=huntH();if(!h)return;const D=G.D,T=D.tb,k=h.k,v=V.hunt=V.hunt||{},plan=V.phase==='plan'||V.phase==='deal';
  if(k==='maw'&&T.mouth!=null&&!v.shutMaw)drawMaw(c,T.mouth,v.mk||1);if(!plan){for(const q of['g','m'])if(v[q])v[q].a*=Math.pow(.001,DT);return}
  if(k==='stalk'||k==='brute'){const l=huntLane(D,k),f=huntFoe(D,l),g=ghostOf('g',h.b||[h.m],f.pow,l,.62);redRing(c,g.x,g.y);if(figReady(g.sprite)){drawFigure(c,g)}v.pill=[g.x,g.y,f.pow,g.cols]}
  else if(k==='prey'&&T.at!=null){const g=ghostOf('g',[h.m],650,T.at,D.side[1].row[T.at]?.0:.88);if(figReady(g.sprite)&&g.a>.03)drawFigure(c,g);const a=plateAt(1,T.at),b=plateAt(1,T.nx),d=Math.sign(b.x-a.x),n=Math.abs(T.nx-T.at)>1?7:3,y=a.y+Q.S*.62;for(let i=0;i<n;i++){const u=(i+1)/(n+1),t=RM()?.7:.35+.65*Math.max(0,Math.sin(NOW/220-i*.9));chev(c,mix(a.x,b.x,u),y,Q.S*.15,d,'#ffd98a',t)}}
  else if(k==='skin'){const l=huntLane(D,'skin'),me=D.side[0].row[l];if(me){const p=plateAt(0,l);redRing(c,p.x,p.y);const q=Q.S*.16;for(let i=0;i<3;i++)chev2(c,p.x,p.y-Q.S*2.0-i*Q.S*.26,q,'#ff6a5a',RM()?.6:.25+.75*Math.max(0,Math.sin(NOW/240-i*.8)))}}}
const chev2=(c,x,y,r,col,a)=>{c.save();c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=Math.max(2,r*.4);c.beginPath();c.moveTo(x-r,y+r*.5);c.lineTo(x,y-r*.4);c.lineTo(x+r,y+r*.5);c.stroke();c.restore()};
// numbers that belong to shadows and eggs go on last, like all numbers
function huntPills(c){const h=huntH();if(!h||V.phase!=='plan')return;const v=V.hunt||{};if((h.k==='stalk'||h.k==='brute')&&v.pill){const[x,y,n,cols]=v.pill;c.save();c.globalAlpha=.86;pill(c,x,y+Q.S*.36,Q.pill,n,['#ff5a4a']);c.restore();(V.notes=V.notes||[]).push({x,y:y+Q.S*.36,w:Q.pill*2.5,h:Q.pill});v.pill=null;(void cols)}
  for(const f of V.fig.values()){const q=f.s===1&&!f.dead&&f.cr&&f.cr.egg;if(!q)continue;const px=clamp(Q.S*.24,11,15),t=q>1?'Hatches in 2':'Hatches now',y=f.y-Q.S*1.95;c.font=font(px,600);const w=c.measureText(t).width+12;paper(c,f.x-w/2,y-px*.85,w,px*1.7,q>1?PAPER:'#4a1408',{sh:2,edge:q>1?'#ffc04a':'#ff5a3a'});say(c,t,f.x,y+.5,px,q>1?'#ffe0a8':'#ffc0a8',{w:600})}}
// ---------- the lit note: what it's about to do, in a few words ----------
function huntSign(D){const T=D.tb,h=hq(D),B=HK[h.k],S=D.side[1],left=G&&G.o.unit>1?Math.ceil(S.pot/G.o.unit-1e-6):0,lair=!!T.h.ph,d=B.d(h),L=l=>lw_(l).toLowerCase();
  if(h.k==='swarm')return{b:lair?'It calls its pack':`${left} left to slay`,t:lair?`${th_(h.p+(h.g||0)*(D.round-1))} each`:'an empty altar fills again',d};
  if(h.k==='nest')return{b:lair?'It lays eggs':`${left} left to break`,t:T.fist&&T.fist.length?`Claw: ${L(T.fist[0])} lane, ${th_(T.fn)}`:'',d,hot:0};
  if(h.k==='stalk')return{b:'It strikes where you’re weakest',t:`${lw_(huntLane(D,'stalk'))} lane, as things stand`,d,hot:1};
  if(h.k==='brute')return{b:'It charges your strongest',t:`${lw_(huntLane(D,'brute'))} lane, as things stand`,d,hot:1};
  if(h.k==='prey')return{b:`It hides: ${L(T.at)} lane`,t:`then ${L(T.nx)}${h.r?`. ${h.r-D.round+1} ${h.r-D.round?'rounds':'round'} left`:''}`,d};
  if(h.k==='stand')return{b:`Hold out: ${left} more`,t:'what comes gets stronger',d};
  if(h.k==='mirror')return{b:T.img?'It wears your last round':'It’s watching you',t:T.img?(h.z?`${Math.round(h.z*100)}% stronger`:''):'nobody stands there yet',d};
  if(h.k==='maw')return{b:`The mouth: ${L(T.mouth)} lane`,t:lair?'it swallows what lies there':`${th_(S.pot)} more to swallow`,d,hot:1};
  return{b:'It takes your biggest',t:'at the end of the round',d}}
// ---------- the scenes ----------
Object.assign(SHOW,{
 // at an egg there's nothing to clash with: you just hit it
 async smash(e){const f=V.fig.get(e.id),t=V.fig.get(e.to);V.focus=e.l;V.actor=null;if(!f||!t)return;const home=plateAt(f.s,f.l);f.fr='hit';await tw(f,{y:home.y+Q.S*.22,sy:.84,sx:1.12},100);f.sx=.88;f.sy=1.16;await tw(f,{y:t.y+Q.S*.75,hop:Q.S*.4},140,'in');sfx('hit',{v:.7,r:1.1});sfx('stone',{r:1.4,v:.5});shake(.22);fx('slash',{x:t.x,y:t.y-Q.S*.8,r:Q.S*1.5,a:-.6,col:f.cols[0],l:.26});burst(t.x,t.y-Q.S*.8,['#c9b48a','#ff8a3a',f.cols[0]],12,{v:260,s:Q.S*.10});tw(t,{ox:Q.S*.12},50).then(()=>tw(t,{ox:-Q.S*.10},70)).then(()=>tw(t,{ox:0},80));V.actor={x:t.x,y:t.y-Q.S,col:'#ff8a3a',s:0,l:e.l,fig:t};tw(f,{y:home.y,hop:0,sx:1,sy:1},280,'back',90).then(()=>{f.fr=null});await wait(60)},
 async hatch(e){const f=V.fig.get(e.cr.id);if(!f)return;V.focus=null;V.actor=null;for(let i=0;i<3;i++){await tw(f,{rot:.10},60);await tw(f,{rot:-.10},70)}f.rot=0;sfx('crack');sfx('roar',{r:1.3,v:.7});shake(.45);buzz(50);look(f,e.cr);f.pow=e.cr.pow;burst(f.x,f.y-Q.S*.8,['#c9b48a','#8a6a4a','#ff8a3a','#ffffff'],24,{v:380,s:Q.S*.13,floor:Q.S*.8});fx('ring',{x:f.x,y:f.y-Q.S*.6,r:Q.S*2.1,col:'#ff8a3a',w:12,sq:1});f.k=.55;tag('It hatches',f.x,f.y-Q.S*2.1,{big:1,px:clamp(Q.S*.42,18,30),col:'#ffb08a',l:1.1});tw(f,{sp:e.cr.pow},260);await tw(f,{k:1},300,'back');await wait(180)},
 // the mouth closes: over something, or over nothing, and then it's your turn
 async gulp(e){const v=V.hunt=V.hunt||{},p=plateAt(1,e.l),f=e.n&&V.fig.get(e.id);v.mk=1;V.focus=null;if(f){f.fr='ow';f.nopill=1;sfx('cloth',{r:.6});tw(f,{hop:Q.S*.8},150);await tw(f,{x:p.x,y:p.y+Q.S*.1,k:.62},260,'io');await tw(f,{hop:-Q.S*.2,k:.12,a:0},170,'in');V.fig.delete(f.id);tw(v,{mk:1.28},90).then(()=>tw(v,{mk:1},260,'el'));sfx('mash',{r:.6});sfx('splat',{r:.7});shake(.55);buzz(60);burst(p.x,p.y-Q.S*.2,f.cols.concat('#ff3a50'),22,{v:330,s:Q.S*.11,a:-1.57,sp:2.4});tag('Swallowed',p.x,p.y-Q.S*1.3,{big:1,px:clamp(Q.S*.46,18,32),col:'#ffb0a0',l:1.1});V.actor={x:p.x,y:p.y,col:'#ff3a50',s:0};await wait(230);return}
  tw(v,{mk:1.3},120).then(()=>tw(v,{mk:1},260,'el'));sfx('roar',{r:.9,v:.8});shake(.4);tag('It bites',p.x,p.y-Q.S*1.2,{px:clamp(Q.S*.34,15,22),bg:'#4a1408',l:1.1});V.actor={x:p.x,y:p.y,col:'#ff3a50',s:1};await wait(260)},
 // a lair: it shows another of its faces
 async face(e){const col=G.o.gcol||'#ff5a3a',o=G.o;rivalDo('hit',1400);sfx('roar');sfx('rule',{r:.7});shake(.8);buzz(90);fx('ring',{x:Q.rival.x,y:Q.rival.y-Q.rival.S*.6,r:Math.max(W,H)*.6,col,w:16,l:.8,sq:1});burst(Q.rival.x,Q.rival.y-Q.rival.S,[col,'#ffffff'],26,{v:420,s:6});tag(o.name,Q.cxs[1],Q.mid-Q.S*.55,{big:1,px:clamp(Q.S*.62,24,44),col:'#ffd0b8',l:1.9});tag('Now it '+HK[e.k].f,Q.cxs[1],Q.mid+Q.S*.35,{px:clamp(Q.S*.32,14,20),l:1.9});await wait(1250)},
});
