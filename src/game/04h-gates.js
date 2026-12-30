// ---------- seven old gates, and the hearts behind them ----------
// In every region of a bloodline stands a gate from before the empire. No road leads there. Behind it beats the heart of that bloodline (HEARTS): its third bonus.
// Each gate opens to one bloodline alone, played the way that bloodline is meant to be played, and the first three you see belong to blood you only find much later: the way leads back past them.
// The gate is a core nothing hurts, except what it says. Its guards are the creatures of the region and play like anybody else, so the rest is an ordinary duel.
// by: the bloodline that opens it. hp: how much it takes. c: guards. hi, win (it holds), lose (it's open)
const GATE_NEED=5,GATES={
 sill:{f:'moss',by:'ember',n:'The gate under the roots',hp:2000,see:'Roots as thick as towers hold it shut. Blades only make them grow.',g:'Burn 2,000 off the roots.',d:'Hits don’t hurt the roots. Whatever burns their core does.',hi:'Nine hundred years of roots. They’ve never been warm.',win:'The burnt ones fall off. New ones grow.',lose:'Ash, and behind it a slow green beat.'},
 sink:{f:'tide',by:'stone',n:'The gate below the choir',hp:6000,u:1000,see:'It lies at the bottom, under all that black water. Whoever goes down has to be heavy, and hold their breath.',g:'Hold out for six slams.',d:'After every slam the water presses on your core three times, 450 each. Nothing hurts the gate.',hi:'Down here even the light has weight.',win:'You come up again. Barely.',lose:'The water parts. Something cold beats down there.'},
 pantry:{f:'sugar',by:'gloom',n:'The gate that grew shut',hp:2000,u:500,see:'Skin has closed over it. It wants something to die at its feet, and to come back, and to die again.',g:'Feed it four creatures with Void blood.',d:'Each time a creature of yours with Void blood is slain, a piece of the skin comes off. Nothing else hurts it.',hi:'It’s warm to the touch. It’s hungry.',win:'It licks its lips.',lose:'It opens like an eye. A red beat behind it.'},
 kiln:{f:'ember',by:'tide',n:'The white gate',hp:3800,see:'It has glowed white since the first sun. Nobody can come near while it’s hot.',g:'Take 3,800 power from its guards.',d:'All power that your side takes from its guards cools the gate. Hits and fire don’t.',hi:'The air in front of it is already burning.',win:'It glows brighter than before.',lose:'It cracks as it cools. Inside something keeps burning.'},
 fuse:{f:'volt',by:'moss',n:'The gate in the sky',hp:3000,see:'Its lock hangs high above, where the lightning lives. Something would have to grow up to it.',g:'Grow 3,000 towards the lock.',d:'All power that your creatures with Blight blood gain during a slam climbs towards the lock. Nothing else reaches it.',hi:'Look up. Further.',win:'Lightning cuts it down again. It starts from the ground.',lose:'A root reaches the lock and turns it. The sky holds its breath.'},
 cellar:{f:'stone',by:'volt',n:'The dead machine',hp:3500,u:500,see:'A motor as big as a church. Three contacts, and no power for nine hundred years.',g:'Close seven contacts.',d:'A creature of yours with Storm blood and at least 1,000 power closes the contact it stands on, each time the lanes clash. Nothing else moves the gate.',hi:'Three contacts. No spark for nine hundred years.',win:'A spark. Then nothing.',lose:'It turns. After nine hundred years, it turns.'},
 attic:{f:'gloom',by:'sugar',n:'The gate that isn’t there',hp:8000,see:'Only the hole is left. To fill it, something has to be made that was never meant to be.',g:'Fill the hole with 8,000.',d:'Every graft with Flesh blood in it that you make fills the hole by 400 for each creature it’s made of. Nothing else does.',hi:'You look into it. It looks for something to be.',win:'It’s still empty. It’s a little bigger.',lose:'It’s whole. It was always a door.'}};
const GTK=Object.keys(GATES),gateOf=f=>GTK.find(k=>GATES[k].f===f),hearts=()=>FK.filter(f=>META.hearts&&META.hearts[f]);
const CONTACT=1000;
// what happens at a gate. ev: shrink (a guard lost d because of you), grew (c of yours gained d), clash (right before the lanes clash)
const gateMine=(D,c)=>famsOf(c.parts).includes(D.tb.gate);
function gateSay(X,ev,d,c){const g=X.D.tb.gate,mine=c=>gateMine(X.D,c);if(ev==='shrink'){if(g==='tide')X.count(d,'gate')}else if(ev==='grew'){if(g==='moss'&&mine(c))X.count(d,'gate')}
  else if(g==='volt')for(let l=0;l<3;l++){const c=X.A[0].row[l];if(c&&c.pow>=CONTACT&&mine(c)&&X.D.over==null){X.say('spark',{l,id:c.id});X.count(500,'gate')}}}
for(const k of GTK){const G=GATES[k],by=G.by,mine=c=>famsOf(c.parts).includes(by);RULES['gate_'+by]={n:G.n,g:G.g,d:G.d,gate:1,town:1,start:D=>{D.tb.gate=by},
  ...(by==='sugar'?{up:X=>{for(const c of X.A[0].row)if(c&&c.mix.length&&mine(c))X.count(400*c.parts.length,'gate')}}:{}),
  ...(by==='gloom'?{slain:(X,s,l,c)=>{if(s===0&&!c.sprout&&mine(c))X.count(500,'gate')}}:{}),
  ...(by==='stone'?{end:X=>{X.say('rule',{k:'gate_stone'});for(let i=0;i<3;i++)X.pot(0,450,'hit');X.count(1000,'gate')}}:{}),
  }}
// does this creature of yours count here, as it stands? (what the table puts a ring around)
const gateCounts=(D,c)=>{const g=D.tb.gate;return g==='sugar'?c.parts.length>1&&gateMine(D,c):g==='volt'?c.pow>=CONTACT&&gateMine(D,c):g==='moss'||g==='gloom'?!c.sprout&&gateMine(D,c):false};
// what is left to do, in a few words: the lit note on the table
function gateSign(D){const g=D.tb.gate,n=Math.max(0,D.side[1].pot),i=['clay',g];
  return{ember:{i,b:`${th_(n)} to burn`,t:'Hits don’t hurt it'},tide:{i,b:`${th_(n)} power to take`,t:'from its guards'},moss:{i,b:`${th_(n)} to grow`,t:'with Blight blood'},gloom:{i,b:`${NWORD[Math.ceil(n/500)]} to feed it`,t:'yours, with Void blood'},volt:{i,b:`${NWORD[Math.ceil(n/500)]} ${n>500?'contacts':'contact'} open`,t:'Storm blood, 1,000 or more'},stone:{i,b:n>1000?`Hold out: ${Math.ceil(n/1000)} slams`:'Hold out once more',t:'Three times 450 on your core',hot:1},sugar:{i,b:`${th_(n)} to fill`,t:'Grafts with Flesh blood'}}[g]}
// the guards: what lives in the region, with its first bonus
const GATE_LV=1,gateDeck=k=>{const f=GATES[k].f,L=CB.filter(q=>CR[q].f===f).sort((a,b)=>CR[a].p-CR[b].p);return L.concat(L).slice(0,14).map(card)};
function gateDuel(k,o){const G=GATES[k];return{rival:null,face:'gt_'+k,mode:'gate',wid:k+'.g',gk:k,name:G.n,plate:'Old gate',potOf:'lock',unit:G.u||0,a:{deck:o.deck,pot:o.me||10000,md:{},w:o.w},b:{deck:gateDeck(k),pot:G.hp,md:G.by==='ember'?{nohit:1}:{none:1},bonus:{[G.f]:1}},tiles:[null,null,null],rules:['gate_'+G.by],lv:GATE_LV,look:k,hi:G.hi,gcol:FAMS[G.f].col}}
// can this deck go in? blood: how many of the right one it holds
const gateBlood=(k,cards)=>clayCount(cards)[GATES[k].by];
