// ---------- the long night: one long run with a deck you build on the way ----------
const NIGHT=10,NIGHT_POT=10000,NIGHT_MEND=2000,NIGHT_REST=4000; // duels until morning; what the pot gets back after a duel, and on the warm shelf
// glazes: rules that bend in your favour. md is read by the duel
const GLAZES={
 left:{n:'Left-hand glaze',d:'Creatures in your left lane gain 200 when their cloth comes off.',md:{left:200}},
 all:{n:'Warm glaze',d:'Your creatures gain 75 when their cloth comes off.',md:{all:75}},
 mash:{n:'Marbled glaze',d:'Every mash gains 150 more.',md:{mash:150}},
 draw:{n:'Honey glaze',d:'Your first mash each round draws you one more card next round.',md:{mashDraw:1}},
 mix:{n:'Swirl glaze',d:'What a mix sets off, it sets off twice.',md:{mix:1}},
 tools:{n:'Double glaze',d:'Your tools work twice.',md:{tools:1}},
 hand:{n:'Wide glaze',d:'You draw up to four cards.',md:{hand:1}},
 burn:{n:'Ash glaze',d:'Whatever burns the rival’s pot burns 150 more.',md:{burn:150}},
 guard:{n:'Crackle glaze',d:'Your pot loses 125 less from every hit.',md:{guard:125}},
 once:{n:'Eggshell glaze',d:'The first hit of every duel doesn’t touch your pot.',md:{once:1}},
 mend:{n:'Gold seams',d:'Your pot gets 200 back at the end of every round.',md:{mend:200}},
 grow:{n:'Moss glaze',d:'Your creatures gain 75 at the end of every round.',md:{grow:75}},
 tough:{n:'Hard glaze',d:'Winning dents your creatures only half as much.',md:{tough:1}},
 leech:{n:'Thirsty glaze',d:'Each time you hit the rival’s pot, yours gets up to 150 back.',md:{leech:150}},
 hit:{n:'Heavy glaze',d:'Your hits on the pot do 150 more.',md:{hit:150}},
 echo:{n:'Bell glaze',d:'Tricks in your right lane go off twice when the cloth comes off.',md:{echo:1}},
 small:{n:'Thimble glaze',d:'Creatures of 400 or less arrive with 200 more.',md:{small:200}},
 swap:{n:'Slip glaze',d:'You can swap three cards a round.',md:{swap:2}},
};
const GLK=Object.keys(GLAZES);
const nightMd=R=>{const m={};R.glaze.forEach(k=>{for(const q in GLAZES[k].md)m[q]=(m[q]||0)+GLAZES[k].md[q]});return m};
// three ways to begin: two kinds of clay and a tool or two
function nightStarts(r){const F=shuffle(FK.slice(),r),out=[];for(let i=0;i<3;i++){const a=F[i*2],b=F[i*2+1],ca=shuffle(CB.filter(k=>CR[k].f===a),r),cb=shuffle(CB.filter(k=>CR[k].f===b),r),t=shuffle(TK.slice(),r);out.push({f:[a,b],c:[ca[0],ca[0],ca[1],ca[2],ca[3],cb[0],cb[0],cb[1],cb[2],cb[3],t[0],t[1]]})}return out}
function nightRival(R,r,hard){const n=R.won,pool=Object.values(RIVALS).filter(q=>!q.final&&!(q.room>=8)&&(n===4||n===9?q.boss:!q.boss)&&!R.met.includes(q.id)),want=n===9?6:n===4?3:n*.62+(hard?1.2:0);pool.sort((a,b)=>Math.abs(a.room-want)-Math.abs(b.room-want));const q=pick(pool.slice(0,4),r);const hp=[3500,4500,5500,6000,7500,7500,8500,9500,10500,12000][n]*(hard?1.15:1);
  const tiles=[null,null,null];if(n>1&&n!==4&&n!==9){const k=Object.keys(TILES);tiles[Math.floor(r()*3)]=pick(k,r);if(n>5&&r()<.6)tiles[Math.floor(r()*3)]=pick(k,r)}
  // the first rivals are half asleep: two cards a round, and no second bonus before the halfway point
  const b=bonusOf(deckOf(q.deck));if(n<4)for(const f in b)b[f]=1;return{id:q.id,hp:Math.round(hp/100)*100,tiles,hard:hard?1:0,lv:Math.min(3,Math.floor(n/3)+(hard?1:0)),bonus:b,md:n<2&&!hard?{hand:-1}:{}}}
// what stands behind the doors
function nightDoors(R,r){if(R.won===4||R.won===9)return[{k:'duel',r:nightRival(R,r,0)}];const a={k:'duel',r:nightRival(R,r,0)};let b={k:'duel',r:nightRival(R,r,1)};for(let i=0;i<8&&b.r.id===a.r.id;i++)b.r=nightRival(R,r,1);return[a,b]}
const ROOMSN={rest:{n:'A warm shelf',d:'Your pot gets 4,000 back.'},kiln:{n:'The night kiln',d:'Fuse two creatures from your deck into one card.'},twin:{n:'Two of a kind',d:'Make a copy of a card in your deck.'},sieve:{n:'The sieve',d:'Take up to two cards out of your deck.'}};
function newNight(seed){return{seed,rs:seed,won:0,pot:NIGHT_POT,max:NIGHT_POT,deck:[],glaze:[],met:[],step:'start',t:Date.now()}}
const nrnd=R=>()=>{const D={rs:R.rs};const v=rnd(D);R.rs=D.rs;return v};
// three cards to choose from: two that suit the deck, one from anywhere
function nightOffer(R){const r=nrnd(R),n=clayCount(R.deck.map(k=>typeof k==='string'?card(k):k)),top=FK.slice().sort((a,b)=>n[b]-n[a]).slice(0,2),have={};R.deck.forEach(k=>{if(typeof k==='string')have[k]=(have[k]||0)+1});const ok=k=>(have[k]||0)<3,out=[];const add=L=>{const q=L.filter(k=>ok(k)&&!out.includes(k));if(q.length)out.push(pick(q,r))};add(CB.filter(k=>top.includes(CR[k].f)));add(r()<.7?CB.filter(k=>top.includes(CR[k].f)):CB);add(r()<.42?TK:CB);while(out.length<3)add(CB.concat(TK));return out}
const nightGlazes=R=>shuffle(GLK.filter(k=>!R.glaze.includes(k)),nrnd(R)).slice(0,3);
// something to work on all night: two that suit the deck, one from anywhere. Its own luck, so a shared night stays the same for everybody
function nightWonders(R){const r=rng32(hash('won'+R.seed)),n=clayCount(nightCards(R)),top=FK.slice().sort((a,b)=>n[b]-n[a]).slice(0,2),out=top.map(f=>WK.find(k=>WONDERS[k].f===f));out.push(pick(WK.filter(k=>!out.includes(k)&&k!=='crown'),r));return out}
const nightWon=R=>wonOn()||!!R.day;
// from the halfway point on the others work on one as well
const nightFoeW=(R,id)=>nightWon(R)&&R.won>=4?WK.find(k=>WONDERS[k].f&&WONDERS[k].f===(ROOMS[RIVALS[id].room].f||CR[RIVALS[id].look[0]].f)):undefined;
const nightCards=R=>R.deck.map(k=>typeof k==='string'?card(k):k);
