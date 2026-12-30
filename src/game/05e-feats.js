// ---------- feats: things worth doing once ----------
// tally() reads the events of a slam and remembers in D.ta what the player (side 0) has done in this duel. A feat looks at that, or at everything remembered in META.
const newTally=()=>({hit:0,slam:0,burn:0,big:0,lost:0,mash:0,mash1:0,tools:0,mix:0,hurt:0,low:1e9,back:0,rev:0,three:0,four:0,tr:{},won:0,fin:0,tram:0,down:0,fed:0,eggs:0});
function tally(D,ev){const t=D.ta=D.ta||newTally(),pow={},lanes=new Set();const egg=new Set();let all=0,burn=0,mix=0,after=0,tram=0,eggs=0;const mx=(k,v)=>{if(v>t[k])t[k]=v};
  for(const e of ev)switch(e.t){
    case'up':if(e.rows)e.rows.forEach((R,s)=>R.forEach(c=>{if(!c)return;if(c.egg)egg.add(c.id);pow[c.id]=c.pow;if(!s){mx('big',c.pow);if(c.tr.length>3)t.four=1}}));break;
    case'pow':pow[e.id]=e.v;if(e.s===0){mx('big',e.v);if(e.why==='swap'||e.why==='reflect')mx('rev',e.d)}break;
    case'pot':if(e.s===1&&e.d<0){if(e.why==='count')break;all-=e.d;if(e.why==='hit')mx('hit',-e.d);if(e.why==='burn')burn-=e.d}else if(e.s===0){if(e.d<0)t.hurt-=e.d;t.low=Math.min(t.low,e.v)}break;
    case'gulp':mx('fed',e.n);break;case'splat':if(e.s===0)t.lost++;else if(egg.has(e.id))mx('eggs',++eggs);else if(tram&&pow[e.id]>=1500)t.tram=1;break;
    case'clash':if(e.win===0)lanes.add(e.l);break;case'hit':if(e.s===0&&!e.ghost)lanes.add(e.l);break;
    case'tram':tram=1;break;case'leave':if(e.s===1&&!e.q)t.back++;break;case'trick':if(e.s===0)t.tr[e.k]=(t.tr[e.k]||0)+1;break;
    case'mix':if(e.s===0)mix++;break;case'tool':if(e.s===0)t.tools++;break;case'wonder':if(e.s===0){t.won=1;t.wk=e.k;after=1}break;case'over':if(e.win===0&&after)t.fin=1;break}
  mx('slam',all);mx('burn',burn);mx('mix',mix);if(lanes.size>2)t.three=1;const m=D.side[0].mashed||0;t.mash+=m;mx('mash1',m);if(D.side[0].pot>0&&D.side[0].pot<1500&&D.side[1].pot>5000)t.down=1;return t}
const ownAll=L=>L.every(k=>META.own[k]);
// n name, d what to do, r shards, c({win,t,D,mode}) whether it's done. t is there only after a duel
const FEATS={
 clean:{n:'Untouched',d:'Win without your core losing anything.',r:40,c:q=>q.win&&!q.t.hurt},
 thread:{n:'By a thread',d:'Win with less than 500 left in your core.',r:40,c:q=>q.win&&q.D.side[0].pot<500},
 three:{n:'Nothing left standing',d:'Win all three lanes in one slam.',r:30,c:q=>q.t&&q.t.three},
 quick:{n:'Over before it began',d:'Break a core of 8,000 or more within three rounds.',r:40,c:q=>q.win&&q.D.round<=3&&q.D.side[1].max>=8000&&!q.D.side[1].md.none},
 blink:{n:'Blink',d:'Break a core of 8,000 or more within two rounds.',r:90,c:q=>q.win&&q.D.round<=2&&q.D.side[1].max>=8000&&!q.D.side[1].md.none},
 owl:{n:'Creature of the dark',d:'Win after the light has gone out.',r:40,c:q=>q.win&&q.D.round>=LATE_ROUND},
 down:{n:'Back from the dead',d:'Win although your core was under 1,500 while theirs still held 5,000.',r:60,c:q=>q.win&&q.t.down},
 hit3:{n:'That one hurt',d:'Hit the core for 3,000 at once.',r:30,c:q=>q.t&&q.t.hit>=3000},
 hit5:{n:'Heard across the wastes',d:'Hit the core for 5,000 at once.',r:80,c:q=>q.t&&q.t.hit>=5000},
 slam:{n:'Overkill',d:'Take 6,000 off the core in one slam.',r:60,c:q=>q.t&&q.t.slam>=6000},
 burn:{n:'Scorched earth',d:'Burn 2,000 off the core in one slam.',r:40,c:q=>q.t&&q.t.burn>=2000},
 big3:{n:'Monster',d:'Have a creature of 3,000.',r:30,c:q=>q.t&&q.t.big>=3000},
 big6:{n:'Too big for the altar',d:'Have a creature of 6,000.',r:80,c:q=>q.t&&q.t.big>=6000},
 four:{n:'Abomination',d:'Bring out a creature with four skills.',r:30,c:q=>q.t&&q.t.four},
 hands:{n:'Surgeon',d:'Graft three times in one round.',r:30,c:q=>q.t&&q.t.mash1>=3},
 plain:{n:'Pure blood',d:'Win without grafting.',r:40,c:q=>q.win&&!q.t.mash},
 bare:{n:'Bare hands',d:'Win without using a relic.',r:30,c:q=>q.win&&!q.t.tools},
 home:{n:'No one left behind',d:'Win without losing a creature.',r:60,c:q=>q.win&&!q.t.lost},
 mix3:{n:'Chain reaction',d:'Set off three reactions in one slam.',r:40,c:q=>q.t&&q.t.mix>=3},
 coat:{n:'Skin thief',d:'Gain 1,000 or more by swapping or reflecting.',r:40,c:q=>q.t&&q.t.rev>=1000},
 post2:{n:'Return to sender',d:'Send two creatures back to the rival’s hand in one duel.',r:40,c:q=>q.t&&q.t.back>=2},
 egg:{n:'It’s alive',d:'Let a Broodspawn hatch.',r:30,c:q=>q.t&&q.t.tr.hatch},
 slip:{n:'Now you see it',d:'Have a Miststalker slip back into your hand three times in one duel.',r:40,c:q=>q.t&&q.t.tr.slip>=3},
 tram:{n:'Off the rails',d:'Let the war train take a rival creature of 1,500 or more.',r:50,c:q=>q.t&&q.t.tram},
 magpie:{n:'Scavenger',d:'Win ten things that lie in a lane.',r:40,c:()=>(META.stats.finds||0)>=10},
 won1:{n:'Awakened',d:'Finish an engine.',r:30,c:q=>q.t&&q.t.won},
 wonfin:{n:'Perfect timing',d:'Break the core with an engine.',r:60,c:q=>q.win&&q.t.fin},
 won7:{n:'Architect',d:'Finish seven different engines.',r:90,c:()=>Object.keys(META.wons||{}).length>=7},
 won14:{n:'The old empire',d:'Finish all fourteen engines.',r:200,c:()=>Object.keys(META.wons||{}).length>=14},
 mixes:{n:'Alchemist',d:'Find all 28 reactions.',r:120,c:()=>Object.keys(META.mixes).length>=28},
 ownB:{n:'Menagerie',d:'Own every creature of the first seven bloodline halls.',r:120,c:()=>ownAll(CB)},
 ownV:{n:'Hunter of hunters',d:'Own every creature that hunters bring.',r:100,c:()=>ownAll(CV)},
 ownT:{n:'City of monsters',d:'Own every creature of the last city.',r:120,c:()=>ownAll(CT)},
 kiln:{n:'Blacksmith',d:'Forge ten creatures.',r:50,c:()=>META.kid>10},
 vis3:{n:'Headhunter',d:'Beat three hunters in one night.',r:40,c:()=>META.vis&&META.vis.w===7},
 puz:{n:'Executioner',d:'Solve ten executions.',r:40,c:()=>Object.keys(META.puz).length>=10},
 puzA:{n:'No one left',d:'Solve every execution.',r:200,c:()=>typeof PUZZ!=='undefined'&&PUZZ.length>0&&PUZZ.every((_,i)=>META.puz[i])},
 night5:{n:'Past midnight',d:'Win five duels in one long night.',r:40,c:()=>META.best>=5},
 night:{n:'Dawn',d:'Make it through the long night.',r:120,c:()=>META.best>=NIGHT},
 freed:{n:'Let go',d:'Break the chains of an apex.',r:40,c:()=>CA.some(k=>META.freed&&META.freed[k])},
 freed12:{n:'No master',d:'Break the chains of all twelve apexes.',r:200,c:()=>CA.every(k=>META.freed&&META.freed[k])},
 scar3:{n:'Three scars',d:'Lead an apex through the nights until it has its third scar.',r:150,c:()=>CA.some(k=>scarsOf(k)>2)},
 lead:{n:'It knows the way',d:'See the dawn with an apex leading.',r:100,c:()=>CA.some(k=>leadOf(k).d>0)},
 black:{n:'The black hour',d:'See the dawn of the darkest night there is.',r:300,c:()=>CA.some(k=>leadOf(k).d>=DARK.length-1)},
 fl20:{n:'Oathkeeper',d:'Have 20 flames.',r:60,c:()=>flames()>=20},
 fl60:{n:'Playing with fire',d:'Have 60 flames.',r:150,c:()=>flames()>=60},
 giant:{n:'Titan slayer',d:'Break the core of a titan.',r:80,c:()=>(META.stats.giants||0)>=1},
 hunt1:{n:'First blood',d:'Win a hunt.',r:30,c:()=>clawsAll()>=1},
 hunt9:{n:'Know your prey',d:'Win every kind of hunt there is.',r:80,c:()=>new Set(WK_.flatMap(k=>WILD[k].h.filter((h,i)=>wayDid(k+'.h'+i)).map(h=>h[0]))).size>=Object.keys(HK).length},
 fed:{n:'It asked for seconds',d:'Feed a maw 3,000 at once.',r:40,c:q=>q.t&&q.t.fed>=3000},
 eggs:{n:'Omelette',d:'Break three eggs in one slam.',r:40,c:q=>q.t&&q.t.eggs>=3},
 claw24:{n:'A trail of claws',d:'Have 24 claws.',r:60,c:()=>clawsAll()>=24},
 claw72:{n:'Nothing left to hunt',d:'Have all 72 claws.',r:200,c:()=>clawsAll()>=CLAWS},
 lair1:{n:'Into the dark',d:'Empty a lair.',r:50,c:()=>WK_.some(k=>wayDid(k+'.l'))},
 lair12:{n:'Top of the food chain',d:'Empty all twelve lairs.',r:250,c:()=>WK_.every(k=>wayDid(k+'.l'))},
 vault3:{n:'Locksmith',d:'Open three vaults.',r:50,c:()=>WK_.filter(k=>wayDid(k+'.v')).length>=3},
 vault12:{n:'Nine hundred years of dust',d:'Open every vault.',r:160,c:()=>WK_.every(k=>wayDid(k+'.v'))},
 mail:{n:'Signed in blood',d:'Finish a duel by letter.',r:40,c:()=>(META.stats.post||0)>=1},
 letgo:{n:'They let go',d:'Beat the Hands.',r:60,c:()=>!!META.beat.hands},
 mould:{n:'One of a kind',d:'Break the Template.',r:120,c:()=>!!META.beat.mould},
 nhome:{n:'Enough for tonight',d:'Walk home from the long night with 200 shards or more.',r:40,c:()=>!!META.run&&!!META.run.home&&META.run.got>=200},
 gate1:{n:'A second pulse',d:'Open one of the seven old gates.',r:60,c:()=>hearts().length>0},
 gate7:{n:'The ground breathes',d:'Open all seven old gates.',r:400,c:()=>hearts().length===FK.length},
 beat:{n:'It beats',d:'Win a duel with a heart beating in your deck.',r:80,c:q=>!!(q&&q.win&&q.D&&Object.values(q.D.side[0].bo||{}).includes(3))},
 nborn:{n:'Nobody will believe it',d:'Bring a creature home that you made in the long night.',r:60,c:()=>(META.vborn||0)>0},
};
const FTK=Object.keys(FEATS);
// they wake up after the third rival: the first duels are lessons, and four feats at once under the very first one said nothing to anybody
const featsOn=()=>!!(META.beat.twig||META.feats&&Object.keys(META.feats).length);
// what has just been done for the first time: pays, and gives back the list
function newFeats(q={}){META.feats=META.feats||{};if(q.t){if(q.t.wk){META.wons=META.wons||{};META.wons[q.t.wk]=1}}if(!featsOn())return[];const L=FTK.filter(k=>{if(META.feats[k])return false;try{return!!FEATS[k].c({...q,win:q.win&&!!q.t})}catch(e){return false}});for(const k of L){META.feats[k]=1;META.shards+=FEATS[k].r}return L}
