// ---------- the long night: one long run with a deck you build on the way ----------
const NIGHT=10,NIGHT_POT=10000,NIGHT_MEND=2000,NIGHT_REST=4000; // duels until morning; what the pot gets back after a duel, and on the warm shelf
// glazes: rules that bend in your favour. md is read by the duel
const GLAZES={
 left:{n:'Left-hand brand',d:'Creatures in your left lane gain 200 when they wake.',md:{left:200}},
 all:{n:'Ember brand',d:'Your creatures gain 75 when they wake.',md:{all:75}},
 mash:{n:'Fused brand',d:'Every graft gains 150 more.',md:{mash:150}},
 draw:{n:'Spawn brand',d:'Your first graft each round draws you one more card next round.',md:{mashDraw:1}},
 mix:{n:'Echo brand',d:'What a reaction sets off, it sets off twice.',md:{mix:1}},
 tools:{n:'Relic brand',d:'Your relics work twice.',md:{tools:1}},
 hand:{n:'Greed brand',d:'You draw up to four cards.',md:{hand:1}},
 burn:{n:'Ash brand',d:'Whatever burns the rival’s core burns 150 more.',md:{burn:150}},
 guard:{n:'Plate brand',d:'Your core loses 125 less from every hit.',md:{guard:125}},
 once:{n:'Ward brand',d:'The first hit of every duel doesn’t touch your core.',md:{once:1}},
 mend:{n:'Solder brand',d:'Your core gets 200 back at the end of every round.',md:{mend:200}},
 grow:{n:'Rot brand',d:'Your creatures gain 75 at the end of every round.',md:{grow:75}},
 tough:{n:'Iron brand',d:'Winning wounds your creatures only half as much.',md:{tough:1}},
 leech:{n:'Vampire brand',d:'Each time you hit the rival’s core, yours gets up to 150 back.',md:{leech:150}},
 hit:{n:'Hammer brand',d:'Your hits on the core do 150 more.',md:{hit:150}},
 echo:{n:'Bell brand',d:'Skills that go off on waking do so twice in your right lane.',md:{echo:1}},
 small:{n:'Runt brand',d:'Creatures of 400 or less arrive with 200 more.',md:{small:200}},
 swap:{n:'Exile brand',d:'You can swap three cards a round.',md:{swap:2}},
};
const GLK=Object.keys(GLAZES);
const nightPay=R=>Math.round((R.won*12+(R.won>=NIGHT?100:0))*(1+.25*(darkOf(R)-1)));
// What you carry comes on top of that pay, which is always safe: yours if you walk home at a door or see the dawn, out there for good if your core goes dark. And with it one creature you made tonight.
// 600 nights of the bot (tools/night.js): with a full core it wins the next duel in 89%, under a third in 49%. So going on is right with a sound core, going home with a wounded one, and leaving at the first door never
const CARRY=[0,12,30,60,100,160,200,245,295,350,420],carryAt=(R,n)=>Math.round(CARRY[Math.min(n,NIGHT)]*(1+.25*(darkOf(R)-1))),carryOf=R=>carryAt(R,R.won);
const nightMend=R=>darkOf(R)>3?NIGHT_MEND/2:NIGHT_MEND;
// a leader is there once: it can't be cloned, and nobody burns it
const isLead=(R,k)=>!!R.ap&&(typeof k==='string'?k===R.ap:k.m.includes(R.ap));
const nightMd=R=>{const m=leadMd(R);R.glaze.forEach(k=>{const G=brandOf(k);for(const q in G.md)m[q]=(m[q]||0)+G.md[q]});if(m.apPow)m.apPow*=R.won;return m};
// three ways to begin: two kinds of clay and a tool or two
function nightStarts(r){const F=shuffle(FK.slice(),r),out=[];for(let i=0;i<3;i++){const a=F[i*2],b=F[i*2+1],ca=shuffle(CB.filter(k=>CR[k].f===a),r),cb=shuffle(CB.filter(k=>CR[k].f===b),r),t=shuffle(TK.slice(),r);out.push({f:[a,b],c:[ca[0],ca[0],ca[1],ca[2],ca[3],cb[0],cb[0],cb[1],cb[2],cb[3],t[0],t[1]]})}return out}
function nightRival(R,r,hard){const n=R.won,pool=Object.values(RIVALS).filter(q=>!q.final&&!(q.room>=8)&&(n===4||n===9?q.boss:!q.boss)&&!R.met.includes(q.id)),want=n===9?6:n===4?3:n*.62+(hard?1.2:0);pool.sort((a,b)=>Math.abs(a.room-want)-Math.abs(b.room-want));const q=pick(pool.slice(0,4),r);const hp=[3500,4500,5500,6000,7500,7500,8500,9500,10500,12000][n]*(hard?1.15:1)*(darkOf(R)>1?1.15:1),dk=darkOf(R)>2;
  const tiles=[null,null,null];if(n>1&&n!==4&&n!==9){const k=Object.keys(TILES);tiles[Math.floor(r()*3)]=pick(k,r);if(n>5&&r()<.6)tiles[Math.floor(r()*3)]=pick(k,r)}
  // the first rivals are half asleep: two cards a round, and no second bonus before the halfway point
  const b=bonusOf(deckOf(q.deck));if(n<4&&!dk)for(const f in b)b[f]=1;return{id:q.id,hp:Math.round(hp/100)*100,tiles,hard:hard?1:0,lv:Math.min(3,Math.floor(n/3)+(hard?1:0)+(dk?1:0)),bonus:b,md:n<2&&!hard&&!dk?{hand:-1}:{},ap:darkOf(R)>4&&n>=4?foeApex(R,q.id):undefined}}
// what stands behind the doors
// after every second duel comes a quiet place, and the door already says which
const nightDoors=(R,r)=>{const L=nightDoors0(R,r);if(R.won%2===1&&R.won<NIGHT-1)for(const d of L)d.rm=shuffle(Object.keys(ROOMSN),r).slice(0,2);if(R.won===2||R.won===6)L.push(beastDoor(R,r));return L};
function nightDoors0(R,r){if(R.won===4||R.won===9)return[{k:'duel',r:nightRival(R,r,0)}];const a={k:'duel',r:nightRival(R,r,0)};let b={k:'duel',r:nightRival(R,r,1)};for(let i=0;i<8&&b.r.id===a.r.id;i++)b.r=nightRival(R,r,1);return[a,b]}
const ROOMSN={rest:{n:'A quiet altar',d:'Your core gets 4,000 back.'},kiln:{n:'The night crucible',d:'Fuse two creatures from your deck into one card.'},twin:{n:'Clone vat',d:'Make a copy of a card in your deck.'},sieve:{n:'The pyre',d:'Burn up to two cards out of your deck.'},ink:{n:'The needle',d:'Teach one of your creatures another skill, for tonight.'}};
// what the needle can teach: skills that do no harm to whoever has them, as strong as the creatures they come from
const NEEDLE=['grow','thorns','mend','tend','burn','rush','blast','backfire','kindle','soak','flood','drown','wash','zap','charge','lead','steal','feast','wail','wall','hard','stubborn','guard','relay'],inkOf=t=>{const k=CB.find(k=>CR[k].t===t);return[t,CR[k].n]};
const nightInk=R=>shuffle(NEEDLE.slice(),nrnd(R)).slice(0,3);
// a card of the night with one more skill
const taught=(k,t)=>typeof k==='string'?{m:[k],p:CR[k].p,x:[inkOf(t)]}:{...k,x:(k.x||[]).concat([inkOf(t)])};
// Behind a third door, twice a night, something breathes: a hunt with this night's core and deck. Two of its kind join you, of a blood you already have
const BEASTS=['swarm','nest','stalk','brute','mirror','maw','skin'];
function beastDoor(R,r){const kind=pick(BEASTS,r),n=clayCount(nightCards(R)),top=FK.slice().sort((a,b)=>n[b]-n[a]).slice(0,2),m=pick(CB.filter(k=>top.includes(CR[k].f)&&CR[k].p>=500),r);return{k:'beast',r:{beast:1,kind,m,h:H_(kind,m,Math.min(11,(R.won<5?3:8)+(darkOf(R)>1?3:0)),['nest','swarm','stalk'].includes(kind)?0:1)}}}
function newNight(seed){return{seed,rs:seed,won:0,pot:NIGHT_POT,max:NIGHT_POT,deck:[],glaze:[],met:[],step:'start',t:Date.now()}}
const nrnd=R=>()=>{const D={rs:R.rs};const v=rnd(D);R.rs=D.rs;return v};
// three cards to choose from: two that suit the deck, one from anywhere
function nightOffer(R){const r=nrnd(R),n=clayCount(R.deck.map(k=>typeof k==='string'?card(k):k)),top=FK.slice().sort((a,b)=>n[b]-n[a]).slice(0,2),have={};R.deck.forEach(k=>{if(typeof k==='string')have[k]=(have[k]||0)+1});const ok=k=>(have[k]||0)<3,out=[];const add=L=>{const q=L.filter(k=>ok(k)&&!out.includes(k));if(q.length)out.push(pick(q,r))};add(CB.filter(k=>top.includes(CR[k].f)));add(r()<.7?CB.filter(k=>top.includes(CR[k].f)):CB);add(r()<.42?TK:CB);while(out.length<3)add(CB.concat(TK));return out}
const nightGlazes=R=>{const r=nrnd(R),own=R.ap&&(R.sc||0)>1?leadBrand(R.ap):'',L=shuffle(GLK.filter(k=>!R.glaze.includes(k)&&k!==own),r),a=R.ap?leadGlaze(R,r):null;return a?[a].concat(L.slice(0,2)):L.slice(0,3)};
// the deck of whoever stands behind a door
const nightFoe=d=>{const L=deckOf(RIVALS[d.id].deck);if(d.ap){const i=L.findIndex(c=>!isTool(c));L[i]=card(d.ap)}return L};
// something to work on all night: two that suit the deck, one from anywhere. Its own luck, so a shared night stays the same for everybody
function nightWonders(R){const r=rng32(hash('won'+R.seed)),n=clayCount(nightCards(R)),top=FK.slice().sort((a,b)=>n[b]-n[a]).slice(0,2),out=top.map(f=>WK.find(k=>WONDERS[k].f===f));out.push(pick(WK.filter(k=>!out.includes(k)&&k!=='crown'),r));return out}
const nightWon=R=>wonOn()||!!R.day;
// from the halfway point on the others work on one as well
const nightFoeW=(R,id)=>nightWon(R)&&R.won>=4?WK.find(k=>WONDERS[k].f&&WONDERS[k].f===(ROOMS[RIVALS[id].room].f||CR[RIVALS[id].look[0]].f)):undefined;
// creatures made tonight, in the night crucible or under the needle: one of them can come home
const nightBorn=R=>R.deck.map((k,i)=>({k,i})).filter(q=>typeof q.k!=='string'&&!isLead(R,q.k)&&(q.k.m.length>1||(q.k.x||[]).length)).sort((a,b)=>b.k.p-a.k.p);
// your best night, door by door: what your core held after each duel
const nightMark=R=>{R.h=R.h||[];R.h[R.won]=R.pot},nightBest=R=>{if(R.day)return;const b=META.nbest;if(!b||R.won>b.won||R.won===b.won&&(R.pot||0)>(b.h[b.won]||0))META.nbest={won:R.won,h:(R.h||[]).map(v=>v|0)}};
const nightCards=R=>R.deck.map(k=>typeof k==='string'?card(k):k);
