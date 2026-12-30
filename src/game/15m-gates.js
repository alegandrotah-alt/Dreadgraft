// ---------- the old gates on the road, and the hearts behind them ----------
// A gate isn't on any road: something beats there, faintly, and whoever looks closely can tap it. From then on it stands on the map. What it asks, and what lies behind it, is written on its page at once.
ICO.heart='<path fill="currentColor" d="M12.900 8.300c3.300-1.300 6.600.500 6.600 4.200 0 4.500-3.800 6.700-6.400 9.900-2.900-2.200-8-4.900-8-9.900 0-3.500 3.700-6.100 7.800-4.200z"/><path fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" d="M10.400 8.600V5.400c0-2 1.400-3.200 3.200-3.200s3 1.200 3 3M7.500 8.600 4.600 5.100M16.200 8.200l3.400-1.500"/>';
// after the sixth rival, when there are roads to go back to
const gatesOn=()=>!!META.beat.dribble,gateSeen=k=>!!(META.gates&&META.gates[k]),heartOwn=f=>!!(META.hearts&&META.hearts[f]);
const hrt=(f,s,c='')=>`<i class="hrt ${c}" style="--i:${FK.indexOf(f)};--z:${s}px"></i>`;
// how many cards of a bloodline somebody could put into one deck
const stockOf=f=>sum(CK.filter(k=>CR[k].f===f).map(owned))+META.kiln.filter(q=>famsOf(q.m).includes(f)).length,bloodHome=f=>ROOMS.find(R=>R.f===f);
const gateStop=k=>GATES[k]&&gatesOn()?{id:'g',p:WAY[k].g,t:'g',x:k,st:heartOwn(GATES[k].f)?'done':gateSeen(k)?'next':'hid',n:GATES[k].n}:null;
const gatePic=(k,open)=>`<i class="gtp" style="--i:${GTK.indexOf(k)};--o:${open?1:0}"></i>`;
const heartText=f=>`With ${HEART_AT} cards of ${FAMS[f].n} in a deck it beats. <b>${esc(HEARTS[f].d)}</b>`;
// the first tap: there really is something
ACT.gseek=k=>{if(gateSeen(k)){doorSheet(k);return}META.gates[k]=1;V.gnew=k;save();sfx('heart');buzz([30,90,45]);refresh();const t=V.sheetK;setTimeout(()=>{if(SCR==='map'&&$('sheet').hidden&&V.sheetK===t)doorSheet(k)},RM()?200:950)};
ACT.door=k=>doorSheet(k);
function doorSheet(k){const G=GATES[k],f=G.f,by=G.by,own=heartOwn(f),D=curDeck(),n=gateBlood(k,deckCards(D)),have=stockOf(by),home=bloodHome(by),far=!RIVALS[home.r[0]]||!rivalOpen(home.r[0])&&!META.beat[home.r[0]],id=k+'.g',B=FAMS[by].n;
  const pic=`<div class="cen rvh">${rv('gt_'+k,figS()+26,{f:own?'ow':'i0'})}</div>`,go=deckRow('dooropen',k,own?'Once more':'Try it');
  if(own){sheet(`<div class="rs">${pic}<div class="rt"><h2 class="cen">${esc(G.n)}</h2><p class="cen">${esc(G.lose)}</p><div class="gift hrg">${hrt(f,84,'on')}<div><b>The heart of ${FAMS[f].n}</b><p>${heartText(f)}</p></div></div>${heartRow(f)}${go}</div></div>`,{cls:'wide',again:()=>doorSheet(k)});return}
  sheet(`<div class="rs">${pic}<div class="rt"><h2 class="cen">${esc(G.n)}</h2><p class="cen">${esc(G.see)}</p>
   <div class="hgoal"><i>${ic('gate')}</i><div><b>${esc(G.g)}</b><p>${esc(G.d)}</p></div></div>
   <div class="tr2"><div class="tr">${badge(by)} <em>${B} opens it.</em> ${n>=GATE_NEED?`${n} in this deck: enough to try.`:`${n?`Only ${numw(n)}`:'None'} in this deck, and its bonus starts at ${numw(GATE_NEED)}.`}${far&&have<GATE_NEED?` It lives in ${esc(inThe(home.k))}, further up the road. The gate has waited nine hundred years. It can wait for you.`:''}</div></div>
   ${n<GATE_NEED&&have>=GATE_NEED?`<div class="drp"><button class="lnk" data-a="dgfill" data-x="${k}">Fill a deck for it</button></div>`:''}
   <div class="gift hrg">${hrt(f,72)}<div><b>Behind it: the heart of ${FAMS[f].n}</b><p>A third bonus. ${heartText(f)}</p></div></div>
   ${bestRow(id)?`<div class="tr2">${bestRow(id)}</div>`:''}${thickC(id)}${go}</div></div>`,{cls:'wide',again:()=>doorSheet(k)})}
// under a heart you own: does it beat in this deck, and if not, what is missing
function heartRow(f,l){const c=l?'':' cen',D=curDeck(),n=clayCount(deckCards(D))[f],have=stockOf(f);if(n>=HEART_AT)return`<p class="good${c}">It beats in “${esc(D.n)}”.</p>`;return`<p class="${c}">${n} of ${HEART_AT} in “${esc(D.n)}”. ${have>=HEART_AT?'You own enough for a deck of its own.':`You own ${have}. A forged creature counts for every bloodline in it.`}</p>${have>=HEART_AT?`<div class="brow${l?' l':''}">${btn(`Build a deck around it`,'hdeck','gold sm',f)}</div>`:''}`}
// a deck for the gate, set aside again afterwards like one for an oath
function bloodDeck(f,n){let i=META.decks.findIndex(d=>d.dare);if(i<0){META.decks.push({n:'For a gate',c:[],dare:1});i=META.decks.length-1}if(META.cur!==i&&META.back==null)META.back=META.cur;META.cur=i;const D=META.decks[i];D.n='For a gate';D.c=[];delete D.w;autoFill(D,null,{f:[f],fit:{},min:n});sfx('mixs');save()}
ACT.dgfill=k=>{bloodDeck(GATES[k].by,9);doorSheet(k)};
// a deck of its own for a heart: twelve cards of its blood
ACT.hdeck=f=>{let D,was=null;if(META.decks.length<6){META.decks.push({n:HEARTS[f].n,c:[]});pickDeck(META.decks.length-1);D=curDeck()}else{D=curDeck();was={D,c:D.c.slice(),w:D.w};D.c=[];delete D.w}autoFill(D,null,{f:[f],one:1,min:HEART_AT,fit:{}});if(was)V.was={...was,now:D.c.join()};RES=null;sfx('mixs');save();closeSheet();screen('cards');toast(clayCount(deckCards(D))[f]>=HEART_AT?`The heart of ${FAMS[f].n} beats in this deck.`:`${clayCount(deckCards(D))[f]} of ${HEART_AT} cards of ${FAMS[f].n}.`)};
ACT.dooropen=k=>{const again=SCR==='result';RES=null;closeSheet();const bad=deckOk(curDeck());if(bad){toast('This deck has '+bad+'.');screen('cards');return}mark(k,'g');startDuel({...gateDuel(k,{deck:deckCards(curDeck()),w:deckW(curDeck()),me:10000+(META.thick===k+'.g'?THICK:0)}),again,onEnd:doorEnd})};
const GTIP={ember:'Burning is all that counts. Hellfire adds to every single burn, so many small ones beat one big one.',stone:'Plating softens every press of the water, and so do wards. Five cards of Iron take 150 off each one, nine take 300.',gloom:'Put small creatures with Void blood in front of its biggest guards. What comes back to you can be fed to it again.',tide:'Deep cold counts for every guard that wakes. With nine cards of Abyss that’s 150 from each of them, every slam.',moss:'Everything that makes them grow counts: Overgrowth, spores, relics. The longer a creature stands, the more it brings.',volt:'Current gives most to the right lane. Fill them from left to right, and what stands closes its contact again next time.',sugar:'A graft of three counts for more than a graft of two. Put the next one onto what already stands.'};
function doorEnd(win,g){const o=g.o,k=o.gk,G=GATES[k],f=G.f,first=win&&!heartOwn(f),got=[];let sh=win?20:5;META.duel=null;META.stats.duels++;deckTally(win);if(win){META.stats.wins++;sfx('win')}else sfx('lose');META.gates[k]=1;if(first){sh=150;META.hearts[f]=1;const n=hearts().length;if(n===FK.length)got.push('Seven hearts. The ground under the wastes has a pulse again.')}
  META.lost=META.lost||{};META.lost[o.wid]=win?0:(META.lost[o.wid]||0)+1;if(win)META.thick=null;META.shards+=sh;RES={win,id:null,wid:o.wid,gk:k,sh,line:win?G.lose:G.win,title:win?'The gate is open':'It stays shut',got,heart:first?f:null,mash:win||g.best.length?topMash(g):null,tip:win?'':GTIP[G.by],mode:'gate',near:nearEnd(win,g)};endFeats(win,g);save();screen('result')}
ENDS.gate=(w,g)=>doorEnd(w,g);
// what a won gate brings, on the page after the duel
const heartGift=f=>`<div class="pap box gftb wnr hrg">${hrt(f,104,'on')}<div><b>The heart of ${FAMS[f].n}</b><p>${heartText(f)}</p>${heartRow(f,1)}</div></div>`;
