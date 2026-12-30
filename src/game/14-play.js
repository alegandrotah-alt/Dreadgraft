// ---------- playing a duel ----------
// G: the duel on the table. {D, mode, rival, lv, onEnd, undo:[], hot (two players on one phone), sees}
let G=null;
const DROP_MS=260;
function resetView(){V.fig.clear();V.parts.length=V.fly.length=V.tags.length=0;V.tw.length=0;V.decals=[];V.shards=null;V.cardFx=[];V.toolFx=null;V.ptool=[null,null,null];V.rtool=[0,0,0];V.focus=null;V.actor=null;V.dim=0;V.shake=0;V.white=0;V.slow=0;V.drag=null;V.sel=null;V.over=null;V.hand=[];V.riv={fr:null,until:0,hop:0};V.speed=1;V.info=null;V.hint=null;V.lean=null;V.boss=null;V.hurry=1;V.fast=0;V.ball=null;V.balls=[];V.won=null;V.wcut=null;V.acut=null;V.fcut=null;V.guard=null;V.ap=null;V.early=null;V.town=null;V.hunt=null;V.tramFx=V.waveFx=V.boltFx=V.findFx=V.fistFx=null;V.lum=null;V.flares=[];V.smoke=[]}
function setPot(s,id,D){V.pots[s]={id,img:'p_'+id,sv:D.side[s].pot,max:D.side[s].max,cr:D.side[s].cr||0,dx:0,rot:0,sq:0,flash:0,pk:1,gone:0}}
// o: {rival (id or null), a:{deck,pot,md}, b:{deck,pot,md}, tiles, rules, lv, mode, look, onEnd(win), name, seed, resume}
// your own deck brings the hearts that beat in it
const OWNDECK=/^(story|hunt|lair|gate|visit|giant|night|ghost)$/;
async function startDuel(o){if(DOM&&$('talk'))$('talk').hidden=true;if(o.a&&!o.a.ht&&!o.a.bonus&&OWNDECK.test(o.mode||'story'))o={...o,a:{...o.a,ht:hearts()}};const seed=o.seed||(Math.random()*4e9>>>0);const D=o.resume?o.resume.D:newDuel({seed,a:o.a,b:o.b,tiles:o.tiles,rules:o.rules,blind:o.blind,tb:o.tb});
  V.tale=null;G={D,o,mode:o.mode||'story',rival:o.rival,lv:o.lv??2,undo:[],best:[],round:0,hot:!!o.hot,turn:0,busy:true,id:uid(),k:o.resume&&o.resume.k||Math.random().toString(36).slice(2,10)};resetView();layout();setWon(D);V.look=o.look||'sill';V.tiles=D.tiles;V.bg=null;V.scene='duel';setPot(0,o.myPot||META.pot||'me',D);setPot(1,o.potOf||o.rival||'me',D);V.phase='intro';screen('duel');hud();music(D.tb&&D.tb.h?o.mode==='lair'?'lair':'hunt':o.boss?'boss':ROOMS.findIndex(r=>r.k===V.look)>=TOWN0?'town':'duel'+(ROOMS.findIndex(r=>r.k===V.look)%2));
  const g=G;whenImg(['tools','things','num','badges',...(V.won.some(Boolean)||o.rules&&o.rules.some(k=>k==='finds'||k==='colossus')?['wonders']:[]),...(o.rules&&o.rules.some(k=>k==='tram'||k==='line9')?['r_line9','x_tramsign']:[]),...(o.rival||o.face?['r_'+(o.rival||o.face)]:[]),...(o.rival&&o.intro!==false&&!RM()&&GFX.r&&GFX.r[o.rival]&&GFX.r[o.rival].bl?['big_'+o.rival]:[]),...(D.tb&&D.tb.h?['x_maw','c_egg','thumbs']:[]),...(o.vk?['x_vault']:[]),'p_'+V.pots[0].id,'p_'+V.pots[1].id,...(LQ()>2?['g_things','g_p_'+V.pots[0].id,'g_p_'+V.pots[1].id,...(GFX.r&&GFX.r[o.rival||o.face]?['g_r_'+(o.rival||o.face)]:[])]:[])]);
  const pre=new Set();for(const S of D.side)for(const c of S.deck.concat(S.hand))for(const k of c.m||[c.c])if(CR[k])pre.add(k);trimArt(new Set([...pre].map(k=>'c_'+k).concat('r_'+(o.rival||o.face),'c_me')));[...pre].slice(0,16).forEach(k=>img('c_'+k));
  V.riv={fr:null,until:0,hop:0,y:1};if(o.boss&&!o.resume&&!o.again&&!RM()){await bossArrives(o.rival,o);if(G!==g)return;V.riv.y=0}else{tw(V.riv,{y:0},520,'back',120);sfx('cloth',{r:.7})}
  if(!o.resume&&!o.again&&o.intro!==false)await intro(o);if(G!==g)return;
  if(o.resume&&o.resume.over!=null){return}
  await nextRound(!!o.resume&&!o.resume.lay)}
const isFresh=c=>c&&c.fresh;
async function nextRound(resumed){const g=G,D=g.D;V.phase='deal';V.speed=1;g.undo=[];syncTown(resumed);hud();if(g.o.post){await postView(g);return}if(g.hot){await hotRound(g);return}
  if(!resumed){ // the rival lays its cards first, under cloths
    if(g.mode!=='puz'&&!g.o.peek&&!(D.tb&&D.tb.h))aiTurn(D,1,{lv:g.lv,max:g.lv<1?80:140,tame:g.o.tame})}
  syncFigs(1);lumps();await wait(resumed?60:420);if(G!==g)return;
  const H=D.side[0].hand;V.hand=H.map((c,i)=>({c,x:Q.deck.x,y:Q.deck.y,w:Q.deck.w,r:.4,k:1,d:i}));H.forEach((c,i)=>setTimeout(()=>sfx('card'),i*70));syncFigs(0);
  V.phase='plan';hud();if(g.mode!=='hot')stash();coach('plan');early()}
// make the figures on the table match the rules
function syncFigs(s){const D=G.D,seen=new Set();for(let l=0;l<3;l++){const c=D.side[s].row[l];if(!c)continue;seen.add(c.id);let f=V.fig.get(c.id);const isNew=!f;if(!f){f=mkFig(c,s,l)}const p=plateAt(s,l);f.l=l;if(Math.abs(f.x-p.x)>1&&!isNew)tw(f,{x:p.x},200);f.y=p.y;if(f.parts.join()!==looks(c).join())look(f,c);f.cr=c;f.pow=c.pow;if(s===0){if(!isNew)tw(f,{sp:c.pow},220);else f.sp=c.pow;f.mat=c.fresh?FAMS[c.fam].col:null}}
  for(const f of[...V.fig.values()])if(f.s===s&&!seen.has(f.id)&&!f.dead)V.fig.delete(f.id)}
// the rival's fresh creatures: only their size and their clay show
function lumps(){const D=G.D;let n=0;for(let l=0;l<3;l++){const c=D.side[1].row[l];if(c&&c.fresh&&!openNow()){const f=V.fig.get(c.id);if(!f)continue;const z=sizeOf(c.pow);f.cloth={z:G.o.blind===2?1:z,col:G.o.blind?'#cfc6e6':FAMS[c.fam].col,y:Q.S*5,a:1};tw(f.cloth,{y:0},DROP_MS,'in',n*90).then(()=>{sfx('drop',{r:1-z*.12});shake(.05+z*.05)});n++}V.rtool[l]=D.side[1].tool[l]?(openNow()?2:1):0}}
// ---------- the hand and the drag ----------
function handSpots(){const n=V.hand.length,s=Q.cards(Math.max(1,n));return s}
// cards you kept lie on the pile while the slam goes on: your side needs their place
const handAway=()=>V.phase==='slam'||V.phase==='over';
function moveHand(){const s=handSpots(),aw=handAway()&&Q.deck,k=1-Math.pow(.0001,DT);V.hand.forEach((h,i)=>{if(V.drag&&V.drag.h===h)return;const p=aw?{x:Q.deck.x,y:Q.deck.y,w:Q.deck.w*.9,h:Q.deck.w,r:.10+.07*i}:s[i];if(!p)return;const up=V.sel===h?p.h*.10:0;h.x+=(p.x-h.x)*k;h.y+=(p.y-up-h.y)*k;h.w+=(p.w-h.w)*k;h.r+=((V.sel===h?0:p.r)-h.r)*k})}
const cardAt=(x,y)=>{for(let i=V.hand.length-1;i>=0;i--){const h=V.hand[i],w=h.w*.56,q=h.w*.76;if(Math.abs(x-h.x)<w&&Math.abs(y-h.y)<q)return h}
  // still on its way: the place where it will lie counts as well
  const s=V.phase==='plan'?handSpots():[];for(let i=s.length-1;i>=0;i--){const h=V.hand[i],p=s[i];if(h&&V.sel!==h&&Math.hypot(h.x-p.x,h.y-p.y)>6&&Math.abs(x-p.x)<p.w*.56&&Math.abs(y-p.y)<p.w*.76)return h}return null};
// A finger that comes a moment too early is not forgotten: what it touched while the cards were being dealt counts as soon as they are there
function early(){const e=V.early;V.early=null;if(!e||V.phase!=='plan'||!cardAt(e.x0,e.y0))return;if(!e.up){down(e.x0,e.y0,e.id);if(V.drag&&(e.x!==e.x0||e.y!==e.y0))moveTo(e.x,e.y)}else if(NOW-e.up<450){down(e.x0,e.y0,e.id);up(e.x0,e.y0)}}
const inBox=(x,y,b,w,h)=>Math.abs(x-b.x)<w/2&&Math.abs(y-b.y)<h/2;
function laneUnder(x,y){const top=Q.port?Q.edge-10:0,bot=Q.port?Q.hand.y-Q.hand.w*.52:H;if(y<top||y>bot)return-1;if(!Q.port&&(x<Q.cxs[0]-Q.cw*.6||x>Q.cxs[2]+Q.cw*.6))return-1;let b=0;for(let l=1;l<3;l++)if(Math.abs(x-Q.cxs[l])<Math.abs(x-Q.cxs[b]))b=l;return b}
function preview(c,l){const S=G.D.side[0],no=barred(G.D,0,c,l);if(no)return{no,l};if(isTool(c))return{tool:c,ok:true,l};const b=G.D.rules.includes('apart')?null:S.row[l],n=born(c);if(S.md.small&&n.pow<=400)n.pow+=S.md.small;return b?{cr:mashed(G.D,S,l,b,n),mix:mixKey(b.fam,n.fam),base:b,l}:{cr:n,l}}
function down(x,y,id){if(V.phase!=='plan'){if(V.phase==='slam'||V.boss)V.fast=1;else if(V.phase==='deal')V.early={x0:x,y0:y,x,y,id,up:0};return}V.early=null;if(V.drag)return;hideCoach(1);
  const h=cardAt(x,y);if(h){V.drag={h,x,y,x0:x,y0:y,id,t:NOW,moved:false,dx:h.x-x,dy:h.y-y};V.drag.c=h.c;sfx('pick');buzz(8);strip(h.c);return}
  if(inBox(x,y,Q.slam,Q.slam.w*.92,Q.slam.w*.80)){V.press=1;sfx('press');return}
  V.tap={x,y}}
function moveTo(x,y){const d=V.drag;if(!d)return;if(!d.moved&&Math.hypot(x-d.x0,y-d.y0)>9){d.moved=true;V.sel=null}if(!d.moved)return;d.x=x;d.y=y;const l=laneUnder(x,y-Q.S*.4),k=l>=0?{s:0,l}:null;if((V.over&&V.over.l)!==(k&&k.l)){V.over=k;if(k){const p=preview(d.c,l);d.pv=p;strip(d.c,p);if(p.cr&&p.base)fig(looks(p.cr),{now:1});sfx('tick',{v:.3})}else{d.pv=null;strip(d.c)}}
  const deck=Q.port?y>Q.deck.y-Q.deck.w*1.1&&x>Q.deck.x-Q.deck.w*1.2:inBox(x,y,Q.deck,Q.deck.w*1.9,Q.deck.w*2);if(deck!==!!V.overDeck){V.overDeck=deck;if(deck)strip(null);else strip(d.c)}}
function up(x,y){V.fast=0;if(V.early&&!V.early.up){V.early.up=NOW;return}if(V.press){V.press=0;if(inBox(x,y,Q.slam,Q.slam.w,Q.slam.w))pressSlam();return}
  const d=V.drag;if(d){V.drag=null;const l=V.over?V.over.l:-1,deck=V.overDeck;V.over=null;V.overDeck=false;
    if(!d.moved){if(V.sel===d.h){V.sel=null;strip(null)}else{V.sel=d.h;strip(d.c);sfx('press',{v:.5})}return}
    if(deck){doSwap(d.h);strip(null);return}if(l>=0)putCard(d.h,l);else sfx('back');strip(null);return}
  const t=V.tap;V.tap=null;if(!t||Math.hypot(x-t.x,y-t.y)>16)return;
  if(V.phase!=='plan')return;
  if(V.sel){const l=laneUnder(x,y);if(l>=0){const h=V.sel;V.sel=null;putCard(h,l);strip(null);return}if(inBox(x,y,Q.deck,Q.deck.w*1.6,Q.deck.w*1.9)){const h=V.sel;V.sel=null;strip(null);doSwap(h);return}V.sel=null;strip(null);return}
  tapInfo(x,y)}
function tapInfo(x,y){for(let s=0;s<2;s++){const q=Q.won&&Q.won[s];if(q&&V.won&&V.won[s]&&Math.abs(x-q.x)<Math.max(22,q.h*.56)&&y<q.y+14&&y>q.y-q.h*1.1){wonInfo(s);return}}
  for(const q of V.laneAt||[])if(Math.abs(x-q.x)<Math.max(20,q.w/2+4)&&Math.abs(y-q.y)<q.h/2+5){noteInfo(q);return}
  if(V.town&&(V.town.find||(V.town.rails||[]).length||(V.town.vane||[]).length))for(const l of V.town.find?[V.town.find.l]:(V.town.rails||[]).concat(V.town.vane||[])){const p=sideAt(l);if(Math.hypot(x-p.x,y-p.y)<Q.S*.55){sfx('press',{v:.4});signTap();return}}
  for(let s=0;s<2;s++)for(let l=0;l<3;l++){const p=plateAt(s,l);if(Math.abs(x-p.x)<Q.cw*.5&&y<p.y+Q.S*.7&&y>p.y-Q.S*2){const c=G.D.side[s].row[l],t=G.D.side[s].tool[l],hid=s===1&&!openNow()&&c&&c.fresh;info({s,l,c,t,hid});return}}
  for(let s=0;s<2;s++)if(inBox(x,y-0,{x:Q.pot[s].x,y:Q.pot[s].y-Q.pot[s].h*.5},Q.pot[s].h,Q.pot[s].h*1.2)){potInfo(s);return}
  if(inBox(x,y,Q.deck,Q.deck.w*1.6,Q.deck.w*1.9)){pileInfo();return}if(inBox(x,y,{x:Q.rival.x,y:Q.rival.y-Q.rival.S},Q.rival.S*2,Q.rival.S*2.2)){potInfo(1);return}strip(null);infoClose()}
const snapSide=S=>({scrap:S.scrap.slice(),hand:S.hand.slice(),row:S.row.map(cloneCr),tool:S.tool.slice(),extra:S.extra,mashed:S.mashed,played:S.played});
function putCard(h,l){const g=G,S=g.D.side[0],i=S.hand.indexOf(h.c);if(i<0||V.phase!=='plan')return;const no=barred(g.D,0,h.c,l);if(no){toast(no);sfx('back');return}
  const u=snapSide(S),base=S.row[l]?S.row[l].id:0,was=h.x;const r=play(g.D,0,i,l);if(!r){sfx('back');return}g.undo.push(u);if(g.ops){g.ops.push(opOf('p',i,l));keepPart(g)}V.hand.splice(V.hand.indexOf(h),1);hideCoach();
  const p=plateAt(0,l);
  if(r==='tool'){V.ptool[l]={k:h.c.c,x:h.x,y:h.y,h:h.w,rot:0};tw(V.ptool[l],{...toolAt(l),h:Q.S*.92,rot:.12},230,'back');sfx('tool');buzz(12);hud();stash();coach('tool');return}
  const c=S.row[l];
  if(r==='place'){syncFigs(0);const f=V.fig.get(c.id);if(f){f.x=h.x;f.y=h.y+h.w*.3;tw(f,{x:p.x,y:p.y},150,'in').then(()=>{sfx('drop');buzz(14);shake(.06);smoke(f.x,f.y+Q.S*.1,6,{ring:1,r:Q.S*.62,v:Q.S*1.3,s:Q.S*.32,a:.42,l:.75});flare(f.x,f.y,Q.S*2.6,f.cols[0],.7,.4);burst(f.x,f.y,f.cols,6,{v:150,a:-1.57,sp:2.6,s:Q.S*.07});f.sx=1.28;f.sy=.72;tw(f,{sx:1,sy:1},420,'el')})}coach('placed')}
  else mashShow(c,h,l);
  hud();stash()}
// V.balls: the balls of clay being kneaded right now, V.ball the newest. While there is one, neither SLAM nor undo works.
// two lumps become one: they are drawn together, kneaded into a ball, and something new stands up
async function mashShow(c,h,l){META.stats.mashes++;const g=G,f=V.fig.get(c.id),p=plateAt(0,l),old=f?f.cols.slice():[],card=h.c,cols=(card.m||[card.c]).map(partCol),all=old.concat(cols),b={x:p.x,y:p.y-Q.S*.85,r:0,cols:all,rot:0,a:1,sq:0,l},end=()=>{const i=V.balls.indexOf(b);if(i>=0)V.balls.splice(i,1);V.ball=last(V.balls)||null};V.balls.push(V.ball=b);G.best.push({m:c.parts.slice(),pow:c.pow,t:NOW});sfx('mash');buzz(30);
  const nf=fig(looks(c),{now:1});if(f){f.x=p.x;tw(f,{sx:.62,sy:.62,hop:Q.S*.55},190,'in');const o={c:card,x:h.x,y:h.y,w:h.w,rot:0,a:1};V.cardFx.push(o);tw(o,{x:p.x,y:p.y-Q.S*.9,w:Q.S*.5,rot:1.4,a:.2},190,'in').then(()=>V.cardFx.splice(V.cardFx.indexOf(o),1))}
  await wait(180);if(G!==g){end();return}b.r=Q.S*.30;if(f)f.a=0;tw(b,{r:Q.S*.74},160,'back');tw(b,{rot:9},640,'io');const t0=NOW;for(let i=0;i<4;i++){burst(b.x,b.y,all,4,{v:210,s:Q.S*.07});await wait(95)}
  // wait for the sculptor, but not for ever
  while(!figReady(nf)&&NOW-t0<2600){b.sq=.10*Math.sin(NOW/60);await wait(60)}
  end();if(G!==g)return;if(G.D.side[0].row[l]!==c){if(g.want)pressSlam();return} // a third one went on top meanwhile: that mash shows the result
  syncFigs(0);burst(b.x,b.y,all,16,{v:300,s:Q.S*.11});sfx('pick',{r:.8});shake(.12);const q=V.fig.get(c.id);if(q){q.a=1;q.hop=0;q.sx=.7;q.sy=1.35;q.flash=.8;tw(q,{flash:0},300);tw(q,{sx:1,sy:1},460,'el');q.pk=1.4;tw(q,{pk:1},300)}
  tag(mashName(c.parts),p.x,p.y-Q.S*2.2,{l:1.5,px:clamp(Q.S*.29,13,19)});if(g.want){await wait(260);if(G===g)pressSlam();return}coach('mashed')}
function undo(){const g=G;if(!g||V.phase!=='plan'||!g.undo.length||V.ball)return;const S=g.D.side[0],u=g.undo.pop();Object.assign(S,u);if(g.ops){g.ops.pop();keepPart(g)}V.hand=S.hand.map(c=>V.hand.find(h=>h.c===c)||{c,x:Q.hand.x,y:Q.hand.y-Q.hand.w,w:Q.hand.w,r:0,k:1});V.ptool=S.tool.map((t,l)=>t?(V.ptool[l]||{k:t.c,...toolAt(l),h:Q.S*.92,rot:.12}):null);syncFigs(0);for(const f of V.fig.values())if(f.s===0){f.sx=f.sy=1;f.a=1;f.hop=0}sfx('back');hud();stash()}
function doSwap(h){const g=G,S=g.D.side[0],i=S.hand.indexOf(h.c);if(i<0)return;if(S.swap<1){toast('You can swap one card a round.');sfx('back');return}if(!swapCard(g.D,0,i)){toast('Nothing left to draw.');return}g.undo=[];if(g.ops){g.ops.push(opOf('s',i));keepPart(g)}h.c=S.hand[i];h.x=Q.deck.x;h.y=Q.deck.y;h.w=Q.deck.w;V.sel=null;sfx('card');setTimeout(()=>sfx('card',{r:1.2}),90);hud();stash();coach('swapped')}
// while the cards are away your side moves down, so the clash has room
function lean(on){if(!Q.lean||!!Q.leaned===!!on)return;Q.leaned=on?1:0;const d=on?Q.lean:-Q.lean,to=Q.row[0]+d,q={v:Q.row[0]};const Q0=Q,step=()=>{if(Q!==Q0)return;const y=q.v,k=y-Q.row[0];Q.row[0]=y;Q.mid+=k*.5;for(const f of V.fig.values())if(f.s===0)f.y+=k;for(const t of V.ptool)if(t)t.y+=k;if(!LQ())for(const e of V.decals||[])if(e.y>Q.mid)e.y+=k};
  if(RM()){q.v=to;step();return}q.step=step;V.lean=q;tw(q,{v:to},on?260:200,'io').then(()=>{step();if(V.lean===q)V.lean=null})}
// with nothing laid it asks first, and the second half of a double tap is no answer to that. g.sure: when it asked (1: don't ask)
const unlaid=(g,S,t)=>{if(g.sure===1||S.played||!S.hand.length||!S.row.some(c=>!c))return false;const n=performance.now();if(g.sure&&n-g.sure>450)return false;if(!g.sure){g.sure=n;toast(t)}return true};
async function pressSlam(){const g=G;if(!g||V.phase!=='plan')return;if(V.ball){g.want=1;return}g.want=0;if(g.hot||g.o.post){const S=g.D.side[0];if(g.o.post&&unlaid(g,S,'Nothing on your altars. Press again if you mean it.'))return;g.sure=0;hideCoach();V.sel=null;strip(null);infoClose();g.turnDone&&g.turnDone();return}const S=g.D.side[0];if(unlaid(g,S,'Nothing on your altars. Press again to slam.'))return;g.sure=0;hideCoach();V.sel=null;strip(null);infoClose();V.phase='slam';V.hit=1;META.stats.slams++;sfx('slam');shake(.8);buzz(60);tw(V,{hit:0},420,'el');for(const f of V.fig.values()){tw(f,{hop:Q.S*.25},90).then(()=>tw(f,{hop:0},130,'in'))}
  if(g.o.peek){hud();aiTurn(g.D,1,{lv:g.lv,max:140,sees:2});rivalDo('i3',900);await wait(380);if(G!==g)return;syncFigs(1);lumps();await wait(820);if(G!==g)return}
  lean(1);hud();const ev=[];slam(g.D,ev);g.log=ev;tellTale(g,ev);tally(g.D,ev);noteRound(g);if(g.mode!=='hot')stash();await wait(270);if(G!==g)return;await show(ev);if(G!==g)return;await afterSlam(g)}
async function afterSlam(g){const D=g.D;V.hand=[];if(g.mode==='puz'&&D.over==null){V.phase='over';hud();await wait(300);if(G===g)g.o.onEnd(false,g);return}if(D.over!=null){V.phase='over';hud();await wait(200); /* whoever gives what it brings also clears META.duel: another one may be waiting there */ if(G===g)g.o.onEnd(D.over===0,g);return}
  // whatever the rules say is what stands on the table
  syncFigs(0);syncFigs(1);for(const f of V.fig.values()){f.sx=f.sy=1;f.hop=0;f.a=1;f.fr=null;f.pin=0;f.sp=f.cr.pow;const p=plateAt(f.s,f.l);f.x=p.x;f.y=p.y}for(let s=0;s<2;s++)V.pots[s].sv=D.side[s].pot;setAp(D);raceSay(g);
  const ev=[];g.kept=D.side[0].hand.length;g.fill=drawsNext(D.side[0]);startRound(D,ev);g.round=D.round;if(ev.length)await show(ev);if(G!==g)return;lean(0);await nextRound()}
// what the slam did, kept for whoever wants to read it: during the duel, and once it is over
function tellTale(g,ev,round){try{const o=g.o,r=RIVALS[g.rival];g.tale=V.tale=tale(ev,round||g.D.round);g.tale.foe=o.gk?'The gate':g.D.tb&&g.D.tb.h?'Its core':o.name?'Their core':r?r.n:'Their core';/* two players on one phone: each reads it from their own side */if(g.hot){g.taleB=tale(ev.map(flipEv),g.D.round);g.taleB.foe='Their core'}}catch(e){oops(e)}}
function quitDuel(){G=null;resetView();V.phase='off';hud();hideCoach()}
// another duel takes the place of the one that was kept
function setAside(g){const d=META.duel;if(!d||d.k===g.k)return;if(d.o.mode==='night'&&g.mode!=='night'&&META.run&&META.run.step==='duel')META.run.duel=d;else if(d.o.mode==='giant'&&typeof giantKeep==='function')giantKeep(d)}
// keep an unfinished duel, so closing the app loses nothing
// a round of a duel by post that isn't sealed yet
const keepPart=g=>{g.o.post.part=g.ops.join('');if(META.post.includes(g.o.post))save()};
function stash(){const g=G;if(!g||!META||g.mode==='post'||g.mode==='hot'||g.mode==='puz'||g.mode==='demo'||g.mode==='lesson')return;const o=g.o;setAside(g);META.duel={k:g.k,D:cloneDuel(g.D),o:{rival:o.rival,mode:g.mode,look:V.look,lv:g.lv,boss:o.boss,potOf:o.potOf,name:o.name,key:o.key,rules:o.rules,blind:o.blind,tame:o.tame,fl:o.fl,dare:o.dare,peek:o.peek,who:o.who,vis:o.vis,last:o.last,big:o.big,gcol:o.gcol,gwk:o.gwk,glv:o.glv,h0:o.h0,open:o.open,wid:o.wid,wa:o.wa,unit:o.unit,face:o.face,gk:o.gk,plate:o.plate},plan:V.phase==='plan',best:g.best.slice(-6)};save()}
// ---------- drawing the whole table ----------
// under the veil of a bursting chain the table stands still: one picture of it is enough
function whiteOut(c){if(V.white>0){V.white=Math.max(0,V.white-DT*1.6);c.fillStyle=`rgba(255,255,255,${V.white})`;c.fillRect(0,0,W,H)}}
// c: what the lens may bend and light, h: what you read. The same canvas when there is no lens
function drawDuel(c,h=c){const cut=V.fcut,ln=c!==h;if(!ln&&cut&&cut.d>=1&&cut.snap&&cut.snap.width===cv.width&&cut.snap.height===cv.height){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='copy';c.drawImage(cut.snap,0,0);c.restore();V.shake=Math.max(0,V.shake-DT*2.6);drawFcut(c);drawTags(c);whiteOut(c);return}if(cut)cut.snap=null;if(!V.bg)buildBG();if(V.lean)V.lean.step();const sh=V.shake;let ox=0,oy=0;if(sh>0){V.shake=Math.max(0,sh-DT*2.6);if(!RM()){const m=sh*sh*13;ox=Math.sin(NOW*.071)*m;oy=Math.cos(NOW*.093)*m}}
  ox=clamp(ox,-7,7);oy=clamp(oy,-7,7);const lb=lightBG();V.bgNow=lb.b;dress();c.save();if(ln){h.save();h.translate(ox,oy);LENS.sh=[ox,oy];stepFlares()}else copyBG(c,-BGM,-BGM,W+BGM*2,H+BGM*2,ox,oy);c.translate(ox,oy);if(!ln){if(lb.L)layPools(c,lb.L.map(m=>[m,m.v]));airBack(c);drawFlares(c)}
  // the rival, on the far edge of the arena, against the light
  const r=V.riv||{},R=Q.rival;if(r.until<NOW)r.fr=null;const ra=r.a??1,id=ra>.01?farOne():null;if(id&&LQ()&&!inStill('far')){/* the last bit of their way up, the first of their way down */const F=farFloor(1),a=clamp(1-Math.abs(r.y||0)*6,0,1)*ra;if(F&&a>.02){c.save();c.globalAlpha*=a;F.go(c);c.restore()}}if(id){/* a gate stands still: what lives in it is its light, and a blow makes it shiver */const gt=!!G.o.gk&&!id.parts,fr=r.fr||(RM()?'i0':((NOW/(gt?610:420)|0)%4===1?'i1':'i0'));const ry=R.y+(r.y||0)*R.S*1.7-(gt?0:(r.hop||0)*R.S*.18),rq={sy:1+(RM()||gt?0:Math.sin(NOW/600)*.012)},lit={...rq,side:0,far:1},rx=R.x+(gt&&r.hop&&!RM()?Math.sin(NOW/17)*r.hop*R.S*.022:0);
    if(id.parts){const f=fig(id.parts,{wear:id.wear,now:1}),S=farS(id,f),q=LQ()&&f.u?figSrc(f,fr):null;if(q)drawLit(c,q,R.x,ry-R.S*.12,S,{...lit,mb:R.y-R.S*.13,mh:3});else drawFig(c,f,fr,R.x,ry-R.S*.12,S,rq)}else{const S=rivS(id)*(.86+.14*ra),q=LQ()?rivSrc(id,fr):null;c.save();c.globalAlpha*=ra;if(q)drawLit(c,q,rx,ry,S,{...lit,mb:R.y-S/(q.g.u||.4)*.155,mh:3});else drawRival(c,id,fr,rx,ry,S,rq);c.restore()}}
  if(G.o.vk){const a=img('x_vault'),g=GFX.x&&GFX.x.vault,h=Math.min(R.S*2.35,(R.y-SAFE.t-2)/.90);if(a.ok&&g){glow(c,R.x,R.y-h*.45,h*.62,'#ffb43a',.22+(RM()?0:.06*Math.sin(NOW/700)));c.drawImage(a.im,R.x-g.gx*h,R.y-g.gy*h+R.S*.04,h,h)}}
  townLight(c);townUnder(c);tilted(c,Q.pot[1].y,()=>{drawPot(c,1);drawStand(c,1)});
  for(let l=0;l<3;l++){if(V.focus===l){const r=Q.cw*1.25;putKept(c,atSize('focus',r*2,r*2,k=>{const g=k.createRadialGradient(r,r,10,r,r,r);g.addColorStop(0,'rgba(255,236,214,.24)');g.addColorStop(1,'rgba(255,236,214,0)');k.fillStyle=g;k.fillRect(0,0,r*2,r*2)}),Q.cxs[l]-r,Q.mid-r)}}
  for(let l=0;l<3;l++)drawPlate(c,1,l);if(!ln)airMid(c);for(let l=0;l<3;l++)drawPlate(c,0,l);if(ln)altarCaps();
  if(!LQ())for(let i=(V.decals||[]).length-1;i>=0;i--){const d=V.decals[i];if(V.phase!=='slam'){d.a-=DT*1.4;if(d.a<=0){V.decals.splice(i,1);continue}}drawThing(c,'splat'+d.n,d.x,d.y+2,Q.S*.95*d.k,{col:d.c,a:d.a*.95,sx:d.r%2<1?1:-1});if(d.c2)drawThing(c,'splat'+((d.n+1)%3),d.x+Q.S*.1,d.y+3,Q.S*.6*d.k,{col:d.c2,a:d.a*.95})}
  townOver(c);huntOver(c);
  // relics waiting: the rival's lie in a small shell
  const F=[...V.fig.values()].sort((a,b)=>a.y-b.y||a.x-b.x);for(const f of F)tilted(c,f.y,()=>drawFigure(c,f));
  for(const b of V.balls||[]){c.save();c.translate(b.x,b.y);c.scale(1+b.sq,1-b.sq);clayBall(c,0,0,b.r,b.cols,b.rot);c.restore()}
  for(let l=0;l<3;l++){if(V.rtool[l]===2){const p=plateAt(1,l);drawTool(c,G.D.side[1].tool[l].c,toolX(l),p.y+Q.S*.02,Q.S*.8,{rot:.12})}else if(V.rtool[l]){const p=plateAt(1,l),x=toolX(l),w=RM()?0:Math.sin(NOW/260+l)*.03;drawThing(c,'cloth0',x,p.y+Q.S*.30,Q.S*.50,{col:RELC,rot:w});say(c,'?',x,p.y+Q.S*.06,Q.S*.42,'#ffffff',{f:TXT,w:700,st:INK,lw:4})}const t=V.ptool[l];if(t)drawTool(c,t.k,t.x,t.y,t.h,{rot:t.rot})}
  // weather and smoke never lie on a number
  drawSmoke(c);if(!ln)airFront(c);if(V.tramFx||V.waveFx||V.boltFx||V.fistFx)townFx(c);laneNotes(h);for(const f of F)tilted(h,f.y,()=>figPill(h,f));huntPills(h);if(V.findFx)drawFind(c,V.findFx.k,V.findFx.x,V.findFx.y,V.findFx.h,V.findFx);
  if(V.toolFx)drawTool(c,V.toolFx.k,V.toolFx.x,V.toolFx.y,V.toolFx.h,V.toolFx);
  tilted(c,Q.pot[0].y,()=>{drawStand(c,0);drawPot(c,0)});for(const s of[1,0])tilted(h,Q.pot[s].y,()=>{potPill(h,s);standPill(h,s)});drawFx(c);drawParts(c);drawFly(c);drawShards(c);
  if(V.dim>0&&ln){h.save();h.globalCompositeOperation='source-atop';h.fillStyle='#030206';h.globalAlpha=Math.min(1,V.dim*1.15)*.7;h.fillRect(-10,-10,W+20,H+20);h.restore()}else if(V.dim>0){const my=Q.mid;c.globalAlpha=Math.min(1,V.dim*1.15);putKept(c,atSize('dim'+Math.round(my/8),W+20,H+20,k=>{const g=k.createRadialGradient(W/2+10,my+10,Q.cw*.5,W/2+10,my+10,Math.max(W,H)*.62);g.addColorStop(0,'rgba(3,2,6,.30)');g.addColorStop(1,'rgba(3,2,6,1)');k.fillStyle=g;k.fillRect(0,0,W+20,H+20)}),-10,-10);c.globalAlpha=1}
  c.restore();if(ln)h.restore();
  if(V.phase!=='intro')drawControls(h);
  for(const k of V.cardFx||[])drawCard(h,nowCard(k.c,k.s||0),k.x,k.y,k.w,{rot:k.rot,a:k.a});
  // a big moment has the stage to itself: through the lens the table sinks away and what you read there with it
  if(ln){const k=Math.max(V.boss?V.boss.n:0,...[V.wcut,V.acut,V.fcut].map(q=>q?q.d:0));if(k>.01){h.save();h.globalCompositeOperation='destination-out';h.globalAlpha=Math.min(1,k);h.fillStyle='#000';h.fillRect(-20,-20,W+40,H+40);h.restore()}}
  if(V.boss)drawBoss(c,h);if(V.wcut)drawWcut(c,h);if(V.acut)drawAcut(c,h);if(V.guard)drawGuard(h);if(V.fcut)drawFcut(c,h);
  drawTags(h);
  whiteOut(h);if(ln)lensDuel(lb)}
// a frame of a duel: through the lens when the phone has one, otherwise straight onto the page
function paintDuel(){if(!lensIn(1)){drawDuel(cx);return}drawDuel(LENS.wx,cx)}
// the start screen stands in an arena too; every other screen only has it shine through, and needs no lens
function paintMenu(){if(!lensIn(SCR==='home')){drawMenu(cx);return}drawMenu(LENS.wx,cx)}
// clears both sheets when the lens is wanted and ready; false when the page has to do it alone
function lensIn(want){lensStep();const on=want&&LQ()>2&&lensReady()?SET.ln===2?2:1:0,was=LENS.on;LENS.on=on;if(!on!==!was){dropLight();if(!on)lensOff();else LENS.bgk=null}if(!on)return false;LENS.res=on>1?.72:1;LENS.sc=DPR*LENS.res;
  const w=Math.round(cv.width*LENS.res),h=Math.round(cv.height*LENS.res);if(!LENS.wv||LENS.wv.width!==w||LENS.wv.height!==h){LENS.wv=mkCanvas(w,h);LENS.wx=LENS.wv.getContext('2d');LENS.wx.imageSmoothingQuality='medium'/* figures are baked larger than they stand here: without this their outlines have steps */}const x=LENS.wx;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.setTransform(LENS.sc,0,0,LENS.sc,0,0);cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);cx.setTransform(DPR,0,0,DPR,0,0);return true}
// The small plate between two altars: one arrow is what somebody is ahead by, two arrows go straight through to a core. The rule book draws the same ones
const NCOL={'?':'#c9c0de',x:'#ff6a52',pot:'#6ff08a',up:'#6ff08a',dn:'#ff6a52',eq:'#ffcf5a',egg:'#ffcf5a',crk:'#6ff08a'};
const noteLab=(k,n)=>k==='?'?'?':k==='eq'?'=':k==='egg'?n+' left':k==='crk'?'Breaks':k?String(n):null;
const noteW=(c,k,lab,px)=>{const h=px*1.9;c.font=font(px,700);return!lab?0:k==='?'||k==='eq'?h*1.05:c.measureText(lab).width+h*(k==='egg'||k==='crk'?.8:1.2)};
function noteBox(c,x,y,k,lab,px,w){const h=px*1.9,col=NCOL[k];c.save();c.fillStyle='#0d0b13';cutR(c,x-w/2,y-h/2,w,h,h*.30);c.fill();c.lineWidth=1.4;c.strokeStyle=col;c.stroke();
  if(k==='pot'||k==='x'){const ax=x-w/2+h*.52,d=k==='pot'?-1:1;c.lineWidth=h*.12;for(const o of[-.13,.15]){const z=y+o*h;c.beginPath();c.moveTo(ax-h*.21,z-d*h*.10);c.lineTo(ax,z+d*h*.11);c.lineTo(ax+h*.21,z-d*h*.10);c.stroke()}say(c,lab,x+h*.28,y+.5,px,col,{w:700})}
  else if(k==='up'||k==='dn'){const ax=x-w/2+h*.52,d=k==='up'?-1:1;c.fillStyle=col;c.beginPath();c.moveTo(ax,y+d*h*.24);c.lineTo(ax-h*.22,y-d*h*.10);c.lineTo(ax-h*.08,y-d*h*.10);c.lineTo(ax-h*.08,y-d*h*.26);c.lineTo(ax+h*.08,y-d*h*.26);c.lineTo(ax+h*.08,y-d*h*.10);c.lineTo(ax+h*.22,y-d*h*.10);c.fill();say(c,lab,x+h*.28,y+.5,px,col,{w:700})}
  else say(c,lab,x,y+.5,px*1.1,col,{w:700});c.restore()}
// between the rows: who is ahead, as far as you can see. The lane's special plate has its name under your plate, or beside the note when the phone lies on its side
function laneNotes(c){V.notes=(V.fixed||[]).slice();V.laneAt=[];if(V.phase!=='plan'&&V.phase!=='slam')return;const D=G.D,px=clamp(Q.S*.235,10.5,15),h=px*1.9,y=Q.row[1]+Q.S*.36+Q.pill*.5+h*.5+3;
  for(let l=0;l<3;l++){const t=V.tiles[l],x0=Q.cxs[l];let lab=null,k=null,n=0,w2=0;
    if(V.phase==='plan'){const a=D.side[0].row[l],b=D.side[1].row[l];if(a||b||D.tb.h){const hid=b&&b.fresh&&!openNow();if(D.tb.h){const q=huntNote(D,l,a,b);if(q){k=q[0];n=q[1]}}else if(!a){k=hid?'?':'x';n=b.pow}else if(!b){if(D.tb.gate)continue;/* no hit reaches a gate */k=G.o.peek?'?':'pot';n=a.pow}else if(hid)k='?';else{n=a.pow-b.pow;if(t==='upside')n=-n;k=n>0?'up':n<0?'dn':'eq';n=Math.abs(n)}
      lab=noteLab(k,n);w2=noteW(c,k,lab,px)}}
    let x=x0;if(t){const tn=TILES[t].n;c.font=font(px,600);const w=c.measureText(tn).width+14;let tx=x0,ty=Q.row[0]+Q.S*.36+Q.pill*.5+px+4;if(!Q.port){ty=y;if(w+w2+4<=Q.cw*.98){const all=w+(w2?w2+4:0);tx=x0-all/2+w/2;x=x0+all/2-w2/2}else tx=null}if(tx!=null){V.notes.push({x:tx,y:ty,w,h:px*1.8,k:1});paper(c,tx-w/2,ty-px*.9,w,px*1.8,PAPER,{sh:2,edge:TILECOL[t]});say(c,tn,tx,ty+.5,px,blend(TILECOL[t],'#ffffff',.45),{w:600})}}
    if(!lab)continue;V.notes.push({x,y,w:w2,h,k:1});V.laneAt.push({l,x,y,w:w2,h,k,n});noteBox(c,x,y,k,lab,px,w2)}}
// what such a plate means, for whoever taps it
const NSAY={'?':()=>['Still hidden','A shell shows how big the creature in it is and which blood burns there. The rest you find out at the slam.'],
 x:n=>['Your core is open here',`Nothing of yours stands in this lane, so all ${n} go straight for your core.`],pot:n=>['Straight at the core',`Nobody stands in the way as far as you can see: all ${n} go through to the core.`],
 up:n=>[`${n} ahead`,`Yours would crush the one opposite, and ${n} would go on to the core. Skills and relics can still change that.`],dn:n=>[`${n} behind`,`Yours would be crushed, and ${n} would go on to your core. Graft something onto it, or lay a relic.`],
 eq:()=>['Just as strong','They would crush each other, and no core would be hit.'],egg:n=>['An egg',`After this slam it still holds out ${n}. Break it before it hatches.`],crk:()=>['An egg','Yours is strong enough to break it at this slam.']};
const noteInfo=q=>{const[h,t]=NSAY[q.k](q.n);sfx('press',{v:.4});showStrip(`<div class="hd"><b>${h}</b></div><div class="tr">${t}</div>`,1)};
// what the next round brings: the hand is filled up to three (more after a crack or some skills), so a card that is kept takes the place of a new one
const drawsNext=S=>Math.max(0,Math.max(1,HAND+S.extra+(S.md.hand||0))-S.hand.length);
const slamShade=c=>{const b=Q.slam,w=b.w,h=w*430/460;contact(c,b.x,b.y+h*.24,w*.69,h*.36,.80)};
function drawControls(c){const plan=V.phase==='plan',D=G.D;
  // the big button
  const b=Q.slam,on=plan,p=V.press||V.hit>.3||G.want,sd=G.opening,n=p?sd?'send1':'slam1':on?sd?'send0':'slam0':'slam2',a=img(n);const k=1-(V.hit||0)*.06;const strip0=stripOn();if(a.ok&&!(strip0&&stripCovers)){const w=b.w*k,h=w*430/460;if(!inStill('b'))slamShade(c);if(on)glow(c,b.x,b.y,w*.80,sd?'#3aa0ff':'#ff3a1c',.32+(RM()?0:.10*Math.sin(NOW/330)));if(k===1)putKept(c,atSize(n,w,h,q=>q.drawImage(a.im,0,0,w,h)),b.x-w/2,b.y-h/2);else c.drawImage(a.im,b.x-w/2,b.y-h/2,w,h)}
  // the pile
  const d=Q.deck,left=D.side[0].deck.length;if(!(strip0&&stripCovers&&!V.overDeck&&!(V.drag&&V.drag.moved&&Q.port&&0))){c.save();if(V.overDeck){c.translate(d.x,d.y);c.scale(1.14,1.14);c.translate(-d.x,-d.y)}drawBack(c,d.x,d.y,d.w,Math.max(1,left));if(V.overDeck){c.lineWidth=3;c.strokeStyle='#fff';cutR(c,d.x-d.w*.58,d.y-d.w*.74,d.w*1.16,d.w*1.48,d.w*.12);c.stroke()}c.restore();const h=clamp(d.w*.34,15,24);c.fillStyle='#0d0b13';cutR(c,d.x+d.w*.12,d.y+d.w*.40,d.w*.56,h,h*.28);c.fill();c.lineWidth=1.2;c.strokeStyle='#8a80a6';c.stroke();say(c,String(left),d.x+d.w*.40,d.y+d.w*.40+h*.54,h*.72,'#fff',{w:700});
    const dn=plan&&!V.overDeck&&G.mode!=='puz'?drawsNext(D.side[0]):null;if(dn!=null){const px=clamp(d.w*.30,12,19);say(c,'+'+dn,d.x,d.y-d.w*.43,px,dn?'#7fe89a':'#8d86a0',{w:700,st:'#0a080f',lw:3})}
    if(V.ap&&V.ap[0]&&!V.overDeck)drawAway(c);
    if(V.drag&&V.drag.moved&&D.side[0].swap>0&&!V.over){const px=clamp(d.w*.24,11,15);c.font=font(px,600);const w=c.measureText('Swap here').width+14;paper(c,Math.min(d.x-w/2,W-w-6),d.y-d.w*1.06,w,px*1.7,'#ffc04a',{sh:2});say(c,'Swap here',Math.min(d.x,W-w/2-6),d.y-d.w*1.06+px*.88,px,INK,{w:600})}}
  // cards
  moveHand();const dim=!plan;for(const h of V.hand){if(V.drag&&V.drag.h===h&&V.drag.moved)continue;const aw=handAway()?clamp((Math.abs(h.x-Q.deck.x)+Math.abs(h.y-Q.deck.y)-6)/(Q.hand.w*.9),0,1):1;if(aw>.02)drawCard(c,nowCard(h.c),h.x,h.y,h.w,{rot:h.r,a:(dim?.6:1)*aw,k:1+(V.sel===h?.05:0)});if(V.sel===h){c.save();c.lineWidth=3;c.strokeStyle='#fff';c.translate(h.x,h.y);c.scale(1.05,1.05);cutR(c,-h.w/2-3,-h.w*.68-3,h.w+6,h.w*1.36+6,h.w*.10);c.stroke();c.restore()}}
  drawHint(c);const g=V.drag;if(g&&g.moved){const kx=1-Math.pow(.00001,DT),h=g.h,tx=g.x+g.dx*.35,ty=g.y+g.dy*.35-h.w*.42;h.r+=(clamp((tx-h.x)*.012,-.28,.28)-h.r)*.3;h.x+=(tx-h.x)*kx;h.y+=(ty-h.y)*kx;drawCard(c,nowCard(g.c),h.x,h.y,h.w,{rot:h.r,k:V.over?.86:1.06,a:V.over?.94:1})}}
