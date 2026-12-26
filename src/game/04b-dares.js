// ---------- dares: a rival you beat has three of them. Each bends the duel, so another deck is the right one ----------
// Rules of a duel (RULES) that only dares use. set(o) changes the duel before it starts, end(X) works after a round, the rest is in slam() and barred()
const many2=(a,n)=>Array.from({length:n},()=>a);
Object.assign(RULES,{
 apart:{n:'Hands off',d:'Nobody mashes, not you and not them. A new creature takes the place of the old one.',lv:1},
 lumps:{n:'Only mashes',d:'Your plain creatures can block, but only your mashes hurt the pot.'},
 small:{n:'Small fry',d:`Nothing arrives bigger than ${SMALL}, not yours and not theirs. Both pots hold 6000.`,set:o=>{o.a.pot=o.b.pot=6000}},
 bare:{n:'Bare hands',d:'You can’t use tools.',lv:1},
 swap:{n:'Swap decks',d:'You play their cards. They play yours.',lv:-1,set:o=>{[o.a.deck,o.b.deck]=[o.b.deck,o.a.deck];[o.a.bonus,o.b.bonus]=[o.b.bonus,o.a.bonus];[o.a.w,o.b.w]=[o.b.w,o.a.w]}},
 twin:{n:'Looking glass',d:'They play your deck too.',set:o=>{o.b.deck=o.a.deck.map(c=>({...c}));o.b.bonus=o.a.bonus;o.b.w=o.a.w}},
 dip:{n:'Lucky dip',get d(){return`Your deck stays home. You play 15 cards out of the scrap box${WK.some(ownW)?' and one of your wonders':''}, other ones every time.`},set:o=>{const L=WK.filter(ownW);o.a.deck=dipDeck();o.a.bonus=undefined;o.a.w=L[Math.random()*L.length|0]}},
 gap:{n:'Broken plates',d:'The plates in the middle are gone, yours and theirs.',lv:1},
 upside:{n:'Upside down',d:'On every plate the smaller creature wins.',set:o=>{o.tiles=many2('upside',3)}},
 echo:{n:'Echo',d:'All tricks go off twice, theirs too.',set:o=>{o.tiles=many2('echo',3)}},
 wipe:{n:'Clean table',d:'After every round, everything left on the table is splatted.',end:X=>{if(![0,1].some(s=>X.A[s].row.some(Boolean)))return;X.say('rule',{k:'wipe'});for(let l=0;l<3;l++)for(const s of[0,1]){const c=X.A[s].row[l];if(c&&!c.st.wait)X.splat(s,l,s,'rule')}}},
 thin:{n:'Eggshell',d:'Your pot holds only 3000.',set:o=>{o.a.pot=3000}},
 two:{n:'Small hands',d:'You draw up to two cards a round, not three.',lv:-1,set:o=>{o.a.md={...o.a.md,hand:((o.a.md||{}).hand||0)-1}}},
 extra:{n:'Full hands',d:'They draw one more card every round.',set:o=>{o.b.md={...o.b.md,hand:((o.b.md||{}).hand||0)+1}}},
 leak:{n:'A leak',d:'Your pot loses 600 at the end of every round.',end:X=>{X.say('rule',{k:'leak'});X.pot(0,600,'leak')}},
 dry:{n:'Dry clay',d:'Your creatures lose 300 at the end of every round.',end:X=>{if(!X.A[0].row.some(c=>c&&!c.st.wait))return;X.say('rule',{k:'dry'});for(let l=0;l<3;l++){const c=X.A[0].row[l];if(c&&!c.st.wait)X.lose(0,l,300,0,'rule')}}},
 yeast:{n:'Yeast',d:'At the end of every round, their creatures gain 300.',end:X=>{if(!X.A[1].row.some(Boolean))return;X.say('rule',{k:'yeast'});for(let l=0;l<3;l++)X.gain(1,l,300,'rule')}},
 kettle:{n:'Four rounds',d:'Break their pot before round four is over.',last:4,end:X=>{if(X.D.round<4||X.D.over!=null)return;X.say('rule',{k:'kettle'});X.D.over=1;X.say('over',{win:1})}},
 open:{n:'Open cards',d:'They see everything you lay down, and only then choose their own.',lv:-1,set:o=>{o.peek=1}},
 heavy:{n:'Thick cloths',d:'Their cloths don’t show size or clay.',set:o=>{o.blind=2}},
 giant:{n:'The giant',d:'A creature of 2500 stands in the middle on their side from the start.',set:(o,r)=>{const a=(r&&r.look||['golem'])[0],b=CB.find(k=>k!==a&&CR[k].f===CR[a].f);o.b.md={...o.b.md,start:[null,{m:[a,b],p:2500},null]}}},
});
FK.forEach(f=>{RULES['need_'+f]={n:`A bit of ${FAMS[f].n}`,d:`Every creature of yours needs some ${FAMS[f].n} in it. The others fall apart when the cloth comes off.`,f}});
// 15 cards out of the scrap box: twelve creatures of three clays, three tools
function dipDeck(R=Math.random){const F=shuffle(FK.slice(),R).slice(0,3),L=shuffle(CB.filter(k=>F.includes(CR[k].f)).flatMap(k=>[k,k]),R).slice(0,12);return L.concat(shuffle(TK.slice(),R).slice(0,3)).map(k=>card(k))}
// which three each rival has: over one flame, two, three
const DARES={pip:'small need_moss two',mossbeard:'dry kettle extra',twig:'upside twin giant',bramble:'heavy need_tide swap',
 plunk:'bare leak open',dribble:'drain dip two',clamille:'heavy need_moss thin',gulp:'gap yeast giant',
 crumbs:'apart need_sugar extra',nibbles:'echo dip hands',auntie:'bare lumps thin',batter:'apart twin swap',
 sparky:'small kettle thin',ash:'oven leak hands',cinders:'dry need_tide extra',stoker:'wipe kettle open',
 dot:'echo need_volt swap',coil:'wheel twin two',quick:'upside kettle two',lady:'gap lumps giant',
 pebbles:'small need_stone two',flint:'bare need_ember extra',slab:'storm yeast giant',key:'upside dip thin',
 nettie:'heavy moth two',nine:'wipe need_gloom swap',librarian:'echo twin open',dust:'drain leak hands',
 twins:'apart twin extra',wright:'bare leak two',hands:'swap gap lumps'};
for(const k in DARES)DARES[k]=DARES[k].split(' ');
const dareOf=(id,f)=>f?DARES[id][f-1]:null;
const dareWon=(id,f)=>!!((META.dr[id]||0)&1<<f-1),openDare=id=>[1,2,3].find(f=>!dareWon(id,f))||0;
// what to say after losing one
const DARETIP={apart:'Nobody mashes, so big plain creatures and tricks that go off at every slam carry this one.',lumps:'Plain creatures can hold a lane while your mashes do the hitting.',small:'Everybody starts at 500. Growing, shrinking and burning decide it.',bare:'Tools only clog your hand here. Leave them out of the deck.',
 swap:'They play whatever deck you bring. It doesn’t have to be a good one.',twin:'Whatever you’re good at, they’re good at too. Bring something you know how to stop.',dip:'You can’t choose the cards, but you can still swap one a round.',gap:'Two lanes, so every creature counts for more. Never leave one empty.',upside:'Small wins here. Leave growing at home, and don’t shrink theirs.',
 echo:'Tricks that go off when the cloth comes off count double.',wipe:'Nothing stays, so only what happens at the slam counts: burning, rushing, and leaving a surprise behind.',thin:'A pot of 3000 breaks in two hits. Guard it, or break theirs first.',two:'Two cards a round. Bigger ones do more.',extra:'They always have an answer. Make them waste it on small ones.',
 leak:'Your pot runs dry by itself. Be quick, or mend it.',dry:'Your creatures crumble while they stand. Hit hard the moment the cloth comes off.',yeast:'Theirs grow every round. Splat them early.',kettle:'Four rounds are short. Burn, and hit empty lanes.',open:'They answer what they see. Leave them two bad choices.',heavy:'You can’t see their size. Play as if it’s big.',giant:'Steal from it, trade places with it, cut it in half, or walk past it.'};
const dareTip=k=>k&&k.startsWith('need_')?`One creature with ${FAMS[k.slice(5)].n} in it is enough: mash the others onto it.`:DARETIP[k]||'';
// puts the rules of a duel to work: every way to start one goes through here
function bend(o,r){for(const k of o.rules||[])if(RULES[k]&&RULES[k].set)RULES[k].set(o,r);return o}
