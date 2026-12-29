// ---------- the long night led by an apex ----------
// An apex you own can lead the night. It is in your deck from the first door, the packs suit it, some brands are for it alone, and what it goes through leaves scars.
// Scars stay for ever, but they only count at night: the road stays what it is. META.lead[k] = {w: duels won with it leading, b: its longest night, d: the darkest night it saw the dawn of (1 is the ordinary one)}
const SCARS=[6,18,40],LEAD_SAVE=3000;
const leadOf=k=>META.lead&&META.lead[k]||{w:0,b:0,d:0},scarsOf=k=>SCARS.filter(n=>leadOf(k).w>=n).length;
// the second scar is a brand it brings along: one that goes with how it wants to be played
const LEADB={elder:'grow',bell:'once',hydra:'mash',slag:'burn',orb:'tools',axe:'tough',mono:'guard',tyrant:'all',strider:'hit',lamp:'swap',pede:'leech',proto:'mashDraw'};
const leadBrand=k=>GLK.find(g=>GLAZES[g].md[LEADB[k]]!=null);
// brands only a leader can bear. ok: whom it makes sense for
const LEADG={
 loose:{n:'Worn links',d:'Its chains ask for a third less.',md:{apNeed:1},ok:k=>needOf(k,{apNeed:1})<BIND[k].need},
 heavy:{n:'Heavy blood',d:'When its chains break, it gains 300 more.',md:{apFree:300}},
 price:{n:'Blood price',d:'When its chains break, the rival’s core loses 1,500.',md:{apBurn:1500}},
 twin:{n:'Second shadow',d:'When its chains break, a copy of it without skills rises on a free altar.',md:{apCopy:1}},
 arm:{n:'Raised arm',d:'While it stands, your core loses 250 less from every hit.',md:{apGuard:250}},
 past:{n:'Long memory',d:'It has 50 more power for every duel you’ve won tonight.',md:{apPow:50}},
 rest:{n:'No rest',d:'When it’s slain, it comes back to your hand.',md:{apBack:1},ok:k=>k!=='hydra'},
 court:{n:'Its court',d:'Creatures of its bloodline gain 100 when they wake.',md:{apCourt:100}},
};
const LGK=Object.keys(LEADG),brandOf=k=>GLAZES[k]||LEADG[k];
// how dark a night can be. Each step also has everything of the ones before it. A leader that sees the dawn of one can enter the next
const DARK=[null,
 {n:'An ordinary night',d:'The way you know it.'},
 {n:'Darker',d:'Their cores hold 15% more.'},
 {n:'Moonless',d:'And the first rivals are wide awake.'},
 {n:'Starless',d:'And your core only gets 1,000 back after a duel.'},
 {n:'The black hour',d:'And from halfway on, everyone who waits behind a door has an apex of their own.'}];
const darkOf=R=>R.dk||1,darkMax=k=>Math.min(DARK.length-1,leadOf(k).d+1);
// what the leader brings into every duel of this night
function leadMd(R){const k=R.ap,m={};if(!k)return m;const n=R.sc||0;m.apFam=CR[k].f;if(n>0)m.apFirst=1;if(n>1)m[LEADB[k]]=GLAZES[leadBrand(k)].md[LEADB[k]];if(n>2&&!R.saved)m.save=LEAD_SAVE;return m}
// three ways to begin with it: its own blood, and another one beside it. The first partner is the one that carries it best
function leadStarts(k,r){const own=CR[k].f,best=(APLAN[k]?APLAN[k].f:[]).find(f=>f!==own)||'moss',rest=shuffle(FK.filter(f=>f!==own&&f!==best),r);return[best,rest[0],rest[1]].map(f=>{const a=shuffle(CB.filter(q=>CR[q].f===own),r),b=shuffle(CB.filter(q=>CR[q].f===f),r),t=shuffle(TK.slice(),r);return{f:[own,f],c:[k,a[0],a[0],a[1],a[2],b[0],b[0],b[1],b[2],b[3],t[0],t[1]]}})}
// one of the three brands is for the leader alone, as long as there is one it hasn't got
const leadGlaze=(R,r)=>{const L=LGK.filter(k=>!R.glaze.includes(k)&&(!LEADG[k].ok||LEADG[k].ok(R.ap)));return L.length?pick(L,r):null};
// the shared night has a leader too: the same one for everybody, without scars, whether it's yours or not
const dayLead=d=>CA[hash('lead'+d)%CA.length];
// whoever waits behind a door in the black hour: an apex of their blood, or any
const foeApex=(R,id)=>{const f=ROOMS[RIVALS[id].room].f||CR[RIVALS[id].look[0]].f,L=CA.filter(k=>CR[k].f===f),q=L.length?L:CA;return q[hash(id+R.seed)%q.length]};
// a duel is won or the night is over: what stays with the leader. Returns the scar it just got, if any
function leadWon(R,dawn){const k=R.ap;if(!k||R.day)return 0;META.lead=META.lead||{};const q=META.lead[k]=META.lead[k]||{w:0,b:0,d:0},n=scarsOf(k);q.w++;q.b=Math.max(q.b,R.won);if(dawn)q.d=Math.max(q.d,darkOf(R));const m=scarsOf(k);return m>n?m:0}
const nextScar=k=>{const w=leadOf(k).w,n=SCARS.find(n=>w<n);return n?n-w:0};
