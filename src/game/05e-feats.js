// ---------- feats: things worth doing once ----------
// tally() reads the events of a slam and remembers in D.ta what the player (side 0) has done in this duel. A feat looks at that, or at everything remembered in META.
const newTally=()=>({hit:0,slam:0,burn:0,big:0,lost:0,mash:0,mash1:0,tools:0,mix:0,hurt:0,low:1e9,back:0,rev:0,three:0,four:0,tr:{},won:0,fin:0,tram:0,down:0});
function tally(D,ev){const t=D.ta=D.ta||newTally(),pow={},lanes=new Set();let all=0,burn=0,mix=0,after=0,tram=0;const mx=(k,v)=>{if(v>t[k])t[k]=v};
  for(const e of ev)switch(e.t){
    case'up':if(e.rows)e.rows.forEach((R,s)=>R.forEach(c=>{if(!c)return;pow[c.id]=c.pow;if(!s){mx('big',c.pow);if(c.tr.length>3)t.four=1}}));break;
    case'pow':pow[e.id]=e.v;if(e.s===0){mx('big',e.v);if(e.why==='swap'||e.why==='reflect')mx('rev',e.d)}break;
    case'pot':if(e.s===1&&e.d<0){all-=e.d;if(e.why==='hit')mx('hit',-e.d);if(e.why==='burn')burn-=e.d}else if(e.s===0){if(e.d<0)t.hurt-=e.d;t.low=Math.min(t.low,e.v)}break;
    case'splat':if(e.s===0)t.lost++;else if(tram&&pow[e.id]>=1500)t.tram=1;break;
    case'clash':if(e.win===0)lanes.add(e.l);break;case'hit':if(e.s===0&&!e.ghost)lanes.add(e.l);break;
    case'tram':tram=1;break;case'leave':if(e.s===1&&!e.q)t.back++;break;case'trick':if(e.s===0)t.tr[e.k]=(t.tr[e.k]||0)+1;break;
    case'mix':if(e.s===0)mix++;break;case'tool':if(e.s===0)t.tools++;break;case'wonder':if(e.s===0){t.won=1;t.wk=e.k;after=1}break;case'over':if(e.win===0&&after)t.fin=1;break}
  mx('slam',all);mx('burn',burn);mx('mix',mix);if(lanes.size>2)t.three=1;const m=D.side[0].mashed||0;t.mash+=m;mx('mash1',m);if(D.side[0].pot>0&&D.side[0].pot<1500&&D.side[1].pot>5000)t.down=1;return t}
const ownAll=L=>L.every(k=>META.own[k]);
// n name, d what to do, r shards, c({win,t,D,mode}) whether it's done. t is there only after a duel
const FEATS={
 clean:{n:'Not a scratch',d:'Win without your pot losing anything.',r:40,c:q=>q.win&&!q.t.hurt},
 thread:{n:'By a thread',d:'Win with less than 500 left in your pot.',r:40,c:q=>q.win&&q.D.side[0].pot<500},
 three:{n:'Nothing left standing',d:'Win all three lanes in one slam.',r:30,c:q=>q.t&&q.t.three},
 quick:{n:'Over before it began',d:'Break a pot of 8,000 or more within three rounds.',r:40,c:q=>q.win&&q.D.round<=3&&q.D.side[1].max>=8000},
 blink:{n:'Blink',d:'Break a pot of 8,000 or more within two rounds.',r:90,c:q=>q.win&&q.D.round<=2&&q.D.side[1].max>=8000},
 owl:{n:'Night owl',d:'Win after the lamp has gone out.',r:40,c:q=>q.win&&q.D.round>=LATE_ROUND},
 down:{n:'Down, not out',d:'Win although your pot was under 1,500 while theirs still held 5,000.',r:60,c:q=>q.win&&q.t.down},
 hit3:{n:'That one hurt',d:'Hit the pot for 3,000 at once.',r:30,c:q=>q.t&&q.t.hit>=3000},
 hit5:{n:'Heard down the street',d:'Hit the pot for 5,000 at once.',r:80,c:q=>q.t&&q.t.hit>=5000},
 slam:{n:'Everything at once',d:'Take 6,000 off the pot in one slam.',r:60,c:q=>q.t&&q.t.slam>=6000},
 burn:{n:'Somebody call the fire brigade',d:'Burn 2,000 off the pot in one slam.',r:40,c:q=>q.t&&q.t.burn>=2000},
 big3:{n:'Big',d:'Have a creature of 3,000.',r:30,c:q=>q.t&&q.t.big>=3000},
 big6:{n:'Too big for the plate',d:'Have a creature of 6,000.',r:80,c:q=>q.t&&q.t.big>=6000},
 four:{n:'Full of tricks',d:'Put a creature with four tricks on the table.',r:30,c:q=>q.t&&q.t.four},
 hands:{n:'Busy hands',d:'Mash three times in one round.',r:30,c:q=>q.t&&q.t.mash1>=3},
 plain:{n:'As they come',d:'Win without mashing.',r:40,c:q=>q.win&&!q.t.mash},
 bare:{n:'Look, no tools',d:'Win without using a tool.',r:30,c:q=>q.win&&!q.t.tools},
 home:{n:'Everybody home',d:'Win without losing a creature.',r:60,c:q=>q.win&&!q.t.lost},
 mix3:{n:'Mixed feelings',d:'Set off three mixes in one slam.',r:40,c:q=>q.t&&q.t.mix>=3},
 coat:{n:'Thanks for the coat',d:'Gain 1,000 or more by swapping or reflecting.',r:40,c:q=>q.t&&q.t.rev>=1000},
 post2:{n:'Return to sender',d:'Send two creatures back to the rival’s hand in one duel.',r:40,c:q=>q.t&&q.t.back>=2},
 egg:{n:'Worth the wait',d:'Let a grub hatch.',r:30,c:q=>q.t&&q.t.tr.hatch},
 slip:{n:'Slippery customer',d:'Have an otter slip back into your hand three times in one duel.',r:40,c:q=>q.t&&q.t.tr.slip>=3},
 tram:{n:'Mind the gap',d:'Let the tram take a rival creature of 1,500 or more.',r:50,c:q=>q.t&&q.t.tram},
 magpie:{n:'Magpie',d:'Win ten things that lie on a lane.',r:40,c:()=>(META.stats.finds||0)>=10},
 won1:{n:'Finished!',d:'Finish a wonder.',r:30,c:q=>q.t&&q.t.won},
 wonfin:{n:'Perfect timing',d:'Break the pot with a wonder.',r:60,c:q=>q.win&&q.t.fin},
 won7:{n:'Master builder',d:'Finish seven different wonders.',r:90,c:()=>Object.keys(META.wons||{}).length>=7},
 won14:{n:'All the wonders of the world',d:'Finish all fourteen wonders.',r:200,c:()=>Object.keys(META.wons||{}).length>=14},
 mixes:{n:'Every flavour',d:'Find all 28 mixes.',r:120,c:()=>Object.keys(META.mixes).length>=28},
 ownB:{n:'One of each',d:'Own every creature of the studio.',r:120,c:()=>ownAll(CB)},
 ownV:{n:'Guest list',d:'Own every creature that visitors bring.',r:100,c:()=>ownAll(CV)},
 ownT:{n:'Local knowledge',d:'Own every creature that lives in town.',r:120,c:()=>ownAll(CT)},
 kiln:{n:'Hot stuff',d:'Fire ten creatures.',r:50,c:()=>META.kid>10},
 vis3:{n:'Open house',d:'Beat three visitors in one night.',r:40,c:()=>META.vis&&META.vis.w===7},
 puz:{n:'Table manners',d:'Solve ten one-slam tables.',r:40,c:()=>Object.keys(META.puz).length>=10},
 puzA:{n:'No table left',d:'Solve every one-slam table.',r:200,c:()=>typeof PUZZ!=='undefined'&&PUZZ.length>0&&PUZZ.every((_,i)=>META.puz[i])},
 night5:{n:'Past midnight',d:'Win five duels in one long night.',r:40,c:()=>META.best>=5},
 night:{n:'Morning!',d:'Make it through the long night.',r:120,c:()=>META.best>=NIGHT},
 fl20:{n:'Warm hands',d:'Have 20 flames.',r:60,c:()=>flames()>=20},
 fl60:{n:'Playing with fire',d:'Have 60 flames.',r:150,c:()=>flames()>=60},
 giant:{n:'Timber!',d:'Break the pot of a giant.',r:80,c:()=>(META.stats.giants||0)>=1},
 mail:{n:'Yours faithfully',d:'Finish a duel by post.',r:40,c:()=>(META.stats.post||0)>=1},
 letgo:{n:'They let go',d:'Beat the Hands.',r:60,c:()=>!!META.beat.hands},
 mould:{n:'One of a kind',d:'Break the Mould.',r:120,c:()=>!!META.beat.mould},
};
const FTK=Object.keys(FEATS);
// they wake up after the third rival: the first duels are lessons, and four feats at once under the very first one said nothing to anybody
const featsOn=()=>!!(META.beat.twig||META.feats&&Object.keys(META.feats).length);
// what has just been done for the first time: pays, and gives back the list
function newFeats(q={}){META.feats=META.feats||{};if(q.t){if(q.t.wk){META.wons=META.wons||{};META.wons[q.t.wk]=1}}if(!featsOn())return[];const L=FTK.filter(k=>{if(META.feats[k])return false;try{return!!FEATS[k].c({...q,win:q.win&&!!q.t})}catch(e){return false}});for(const k of L){META.feats[k]=1;META.shards+=FEATS[k].r}return L}
