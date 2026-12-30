// ---------- the cards ----------
// Seven bloodlines. Each plays its own way: the line under it says what a deck of it is trying to do.
const FAMS={
 moss:{n:'Blight',col:'#86e01e',goal:'Keeps growing. Keep it standing.'},
 ember:{n:'Inferno',col:'#ff5a1f',goal:'Goes straight for the core.'},
 tide:{n:'Abyss',col:'#1fb6ff',goal:'Withers whatever stands opposite.'},
 volt:{n:'Storm',col:'#ffc61a',goal:'Sends power along the lanes, left to right.'},
 gloom:{n:'Void',col:'#a04bff',goal:'Steals, swaps and comes back from the dead.'},
 sugar:{n:'Flesh',col:'#ff2e63',goal:'Wants to be grafted into one huge thing.'},
 stone:{n:'Iron',col:'#a9c4e6',goal:'Guards your core and takes no wounds.'}};
const FK=Object.keys(FAMS);
// Blood bonuses: a deck with 5 cards of a bloodline gets the first, with 9 the second. A forged creature counts for every bloodline in it.
const BONUS={at:[5,9],
 moss:{n:'Overgrowth',v:[75,150],d:n=>`Your creatures gain ${n} at every slam.`},
 ember:{n:'Hellfire',v:[100,200],d:n=>`Whatever burns the rival’s core burns ${n} more.`},
 tide:{n:'Deep cold',v:[75,150],d:n=>`Rival creatures lose ${n} when they wake.`},
 volt:{n:'Current',v:[100,200],d:n=>`When it wakes, a creature gains ${n} for each of yours to its left.`},
 gloom:{n:'Grudge',v:[200,400],d:n=>`Each time a creature of yours is slain, the rival’s core loses ${n}.`},
 sugar:{n:'Bloodlust',v:[75,150],d:n=>`Every graft you make gains ${n} more.`},
 stone:{n:'Plating',v:[150,300],d:n=>`Your core loses ${n} less from every hit.`}};
function clayCount(deck){const o={};FK.forEach(f=>o[f]=0);for(const c of deck)if(!isTool(c))new Set((c.m||[c.c]).map(p=>CR[p].f)).forEach(f=>o[f]++);return o}
// The heart of a bloodline is its third bonus: with 12 cards of it the heart beats, and that isn't a bigger number but a rule of its own. Hearts lie behind the old gates (04h-gates.js); ht are the ones somebody owns
const HEART_AT=12,HEARTS={
 moss:{n:'Living wood',d:'Whatever of yours still stands when a slam is over grows by a quarter.'},
 ember:{n:'Afterglow',d:'What you burn off the rival’s core burns again at the next slam, a quarter as much.'},
 tide:{n:'Rising water',d:'Deep cold takes 50 more with every round.'},
 volt:{n:'Closed circuit',d:'Current runs in a ring: it counts your creatures on both sides.'},
 gloom:{n:'Inheritance',d:'Whatever of yours is slain leaves half its power to your next creature.'},
 sugar:{n:'Scar tissue',d:'Winning doesn’t wound your grafts.'},
 stone:{n:'Heavy armour',d:'Your creatures wear Plating too: every wound and every loss is 150 smaller.'}};
function bonusOf(deck,ht){const n=clayCount(deck),o={};FK.forEach(f=>{const l=ht&&ht.includes(f)&&n[f]>=HEART_AT?3:n[f]>=BONUS.at[1]?2:n[f]>=BONUS.at[0]?1:0;if(l)o[f]=l});return o}
// Skills. at: up = when it wakes, splat = when it is slain, win = when it wins its lane, end = end of the round, on = always, mash = when it is grafted
const TRICKS={
 none:{at:'',n:'No skill',d:()=>'Just huge.'},
 grow:{at:'slam',n:'Fester',d:n=>`Gains ${n} at every slam.`},
 thorns:{at:'splat',n:'Thorns',d:n=>`Whoever slays it loses ${n}.`},
 mend:{at:'slam',n:'Mend',d:n=>`Your core gets ${n} back at every slam.`},
 seed:{at:'splat',n:'Regrow',d:n=>`When it’s slain, a husk of ${n} rises in its place.`},
 tend:{at:'slam',n:'Nurture',d:n=>`Your other creatures gain ${n} at every slam.`},
 burn:{at:'up',n:'Burn',d:n=>`The rival’s core loses ${n}.`},
 rush:{at:'up',n:'Rush',d:n=>`Gains ${n} if nobody stands opposite.`},
 blast:{at:'on',n:'Breach',nn:1,d:()=>'What’s left over hits the core twice as hard.'},
 burnout:{at:'end',n:'Burnout',d:n=>`Loses ${n} at the end of every round.`},
 backfire:{at:'splat',n:'Vengeance',d:n=>`When it’s slain, the rival’s core loses ${n}.`},
 kindle:{at:'up',n:'Zeal',d:n=>`Gains ${n} for each of your other creatures.`},
 soak:{at:'up',n:'Pressure',d:n=>`The creature opposite loses ${n}.`},
 flood:{at:'up',n:'Flood',d:n=>`Every rival creature loses ${n}.`},
 drown:{at:'up',n:'Drown',d:n=>`Slays the creature opposite if it has ${n} or less.`},
 hush:{at:'on',n:'Silence',nn:1,d:()=>'Skills of the creature opposite don’t work.'},
 wash:{at:'up',n:'Undertow',d:n=>`The creature opposite goes back to the rival’s hand if it has ${n} or less.`},
 reflect:{at:'up',n:'Mirror',nn:1,d:()=>'Becomes as big as the creature opposite, if that is bigger.'},
 spark:{at:'up',n:'Spark',d:n=>`Your creature in the next lane gains ${n}.`},
 relay:{at:'win',n:'Relay',nn:1,d:()=>'When it wins, your next lane gains what was left over.'},
 zap:{at:'up',n:'Smite',d:n=>`The smallest rival creature loses ${n}.`},
 charge:{at:'up',n:'Charge',d:n=>`Gains ${n} for each card you played this round.`},
 lead:{at:'up',n:'Vanguard',d:n=>`Gains ${n} in the left lane.`},
 fuse:{at:'end',n:'Doom',d:n=>`At the end of its second round it goes off: the rival’s core loses ${n}.`},
 steal:{at:'up',n:'Siphon',d:n=>`Takes ${n} from the creature opposite.`},
 back:{at:'splat',n:'Undying',nn:1,d:()=>'When it’s slain, it comes back to your hand.'},
 feast:{at:'up',n:'Feast',d:n=>`Gains ${n} for every creature slain so far.`},
 swap:{at:'up',n:'Swap',d:n=>`Trades power with the creature opposite, up to ${n>1?n.toLocaleString('en-US'):'all'} of it.`},
 ghost:{at:'on',n:'Ghost',nn:1,d:()=>'Nobody can block it, and it blocks nobody.'},
 wail:{at:'on',n:'Wail',d:n=>`Gains ${n} whenever another creature of yours is slain.`},
 swirl:{at:'mash',n:'Mutate',d:n=>`Gains ${n} more every time it’s grafted.`},
 stretch:{at:'up',n:'Spread',d:n=>`Gains ${n} for every empty altar on your side.`},
 treat:{at:'mash',n:'Spawn',nn:1,d:()=>'When you graft it, you draw one more card next round.'},
 share:{at:'up',n:'Pulse',d:n=>`Your creatures beside it gain ${n}.`},
 layers:{at:'up',n:'Patchwork',d:n=>`Gains ${n} for every creature grafted into it.`},
 surprise:{at:'up',n:'Fever',d:n=>`Gains anything from 0 to ${n}.`},
 wall:{at:'on',n:'Bulwark',nn:1,d:()=>'Nothing gets past it to your core.'},
 hard:{at:'on',n:'Armoured',nn:1,d:()=>'Takes no wound when it wins.'},
 stubborn:{at:'on',n:'Null',nn:1,d:()=>'The rival’s skills and relics can’t touch it.'},
 guard:{at:'on',n:'Ward',d:n=>`Your core loses ${n} less from every hit.`},
 proud:{at:'up',n:'Pride',d:n=>`Gains ${n} if you grafted nothing this round.`},
 late:{at:'on',n:'Slow',nn:1,d:()=>'Sits out its first slam.'},
 // what the hunters bring: skills with a price, or that answer to something
 compost:{at:'up',n:'Decay',d:n=>`Gains ${n} for every card you’ve used up.`},
 spite:{at:'on',n:'Spite',d:n=>`Each time your core is hit, the rival’s core loses ${n}.`},
 anchor:{at:'on',n:'Shackle',nn:1,d:()=>'The creature opposite can’t gain power.'},
 overload:{at:'on',n:'Overload',d:n=>`Whenever it gains power, the rival’s core loses ${n}.`},
 bargain:{at:'up',n:'Blood price',d:n=>`Your core loses ${n}. That’s the price of its size.`},
 double:{at:'mash',n:'Twofold',nn:1,d:()=>'When you graft it, the other one’s skills count twice.'},
 monument:{at:'end',n:'Monolith',d:n=>`Gains ${n} if your core wasn’t hit this round.`},
 // what lives in the last city: each plays a game of its own
 hatch:{at:'end',n:'Hatch',d:n=>`At the end of its second round it hatches and gains ${n}.`},
 spores:{at:'splat',n:'Spores',d:n=>`When it’s slain, your next creature on this altar gains ${n}.`},
 fury:{at:'up',n:'Fury',d:n=>`Gains ${n} for every 1,000 your core has lost.`},
 leap:{at:'up',n:'Leap',nn:1,d:()=>'If somebody stands opposite, it jumps to a free altar of yours where nobody does.'},
 slip:{at:'end',n:'Vanish',nn:1,d:()=>'At the end of the round it slips back into your hand.'},
 bite:{at:'on',n:'Frenzy',nn:1,d:()=>'Whatever the creature opposite loses, this one gains.'},
 sweep:{at:'win',n:'Rampage',nn:1,d:()=>'When it wins, it moves on to your next altar, if that’s empty, and fights there too.'},
 conduct:{at:'on',n:'Conduct',nn:1,d:()=>'In your next lane, skills that go off on waking do so twice.'},
 swallow:{at:'win',n:'Swallow',nn:1,d:()=>'When it wins, it takes no wound: it gains half the power of what it crushed.'},
 rummage:{at:'up',n:'Plunder',nn:1,d:()=>'The last card out of the rival’s grave goes to your hand.'},
 lamb:{at:'mash',n:'Thrall',d:n=>`When you graft it, a thrall of ${n} rises on an empty altar of yours.`},
 snack:{at:'up',n:'Devour',nn:1,d:()=>'Eats the top card of your pile and gains its power.'},
 stomp:{at:'up',n:'Quake',d:n=>`Every other creature in the arena loses ${n}, yours too.`},
 crumble:{at:'splat',n:'Endure',d:n=>`The first time it would be slain, it stays, with ${n} left.`},
 // what the lairs hold: one of these is a plan for a whole deck
 symb:{at:'on',n:'Heartwood',nn:1,d:()=>'Whenever another creature of yours gains power, it gains half of that.'},
 toll:{at:'end',n:'Toll',nn:1,d:()=>'At the end of its second round it tolls, once: every rival creature goes back to the hand.'},
 heads:{at:'splat',n:'Many heads',d:n=>`When it’s slain, two heads of ${n} rise on free altars of yours.`},
 melt:{at:'end',n:'Meltdown',nn:1,d:()=>'At the end of every round, the rival’s core burns for a quarter of its power.'},
 surge:{at:'up',n:'Thunderclap',d:n=>`For each card you played this round, the biggest rival creature loses ${n}.`},
 cleave:{at:'win',n:'Cleave',nn:1,d:()=>'When it wins, all of its power hits the core, whoever stood in the way.'},
 nil:{at:'on',n:'Stillness',nn:1,d:()=>'While it stands, no creature’s skills work in the arena. Yours neither.'},
 tyranny:{at:'slam',n:'Tyranny',d:n=>`At every slam your other creatures lose ${n} each, and it gains that.`},
 stride:{at:'on',n:'Stride',nn:1,d:()=>'At every slam it steps to a free altar of yours where nobody stands opposite.'},
 glass:{at:'slam',n:'Last light',d:n=>`While it stands, you see what’s under the rival’s shells. Whatever wakes opposite loses ${n}.`},
 trophy:{at:'win',n:'Trophies',nn:1,d:()=>'When it slays the creature opposite, it takes over its skills, up to four.'},
 clone:{at:'end',n:'Assembly',nn:1,d:()=>'At the end of every round, a copy of it, half as big and without skills, rises on a free altar of yours.'},
 // and what the same twelve do once they have broken their chains (01c-chains.js)
 symb2:{at:'slam',n:'World heart',d:n=>`At every slam your other creatures gain ${n}. Whatever they gain, it gains as well, all of it.`},
 toll2:{at:'end',n:'Drowned bell',d:n=>`At the end of every second round it tolls: every rival creature goes back to the hand, and the rival’s core loses ${n} for each.`},
 heads2:{at:'splat',n:'Undying',d:n=>`When it’s slain, heads of ${n} rise on all your free altars, and it comes back to your hand.`},
 melt2:{at:'end',n:'Core breach',nn:1,d:()=>'At the end of every round, the rival’s core burns for half of its power.'},
 surge2:{at:'slam',n:'Open storm',d:n=>`At every slam, for each card you played this round, the biggest rival creature loses ${n}. If there is none, the rival’s core does.`},
 cleave2:{at:'win',n:'Beheading',nn:1,d:()=>'When it wins, all of its power hits the core, and it takes no wound.'},
 nil2:{at:'on',n:'Verdict',nn:1,d:()=>'While it stands, the skills of rival creatures don’t work. Yours do.'},
 tyranny2:{at:'slam',n:'Dominion',d:n=>`At every slam every other creature in the arena loses ${n}, on both sides, and it gains all of that.`},
 stride2:{at:'on',n:'Full sail',nn:1,d:()=>'At every slam it steps to a free altar of yours where nobody stands opposite, and it hits the core twice as hard.'},
 glass2:{at:'slam',n:'Great lamp',d:n=>`While it stands, you see what’s under the rival’s shells. Every rival creature that wakes loses ${n}.`},
 trophy2:{at:'win',n:'Debt paid',nn:1,d:()=>'When it slays the creature opposite, it takes over its skills, up to four, and half of its power.'},
 clone2:{at:'end',n:'Mass production',nn:1,d:()=>'At the end of every round, a copy of it, just as big but without skills, rises on a free altar of yours.'},
};
const ATN={up:'When it wakes',slam:'At every slam',splat:'When it’s slain',win:'When it wins',end:'End of the round',on:'Always',mash:'When it’s grafted','':''};
// The key never changes (saves, friend codes and letters hold it). a: first half of the name, b: second half, f bloodline, p power, t skill, n its number
const CR={};
const CR_=(v,L)=>L.trim().split('\n').forEach(l=>{const[k,a,b,f,p,t,n]=l.trim().split(/\s+/);CR[k]={k,a,b,f,p:+p,t,n:+n};if(v)CR[k].v=v});
CR_(0,`snail Rot crawler moss 450 grow 200
hog Thorn beast moss 700 thorns 300
bear Bog hulk moss 850 none 0
moth Death moth moss 500 mend 300
mole Seed husk moss 500 seed 400
sloth Root warden moss 550 tend 150
bat Ash wing ember 500 burn 250
hound Hell hound ember 600 rush 300
newt Pyre drake ember 450 blast 1
crab Magma claw ember 1050 burnout 250
imp Cinder imp ember 400 backfire 500
rooster Flame priest ember 450 kindle 150
frog Brine lurker tide 500 soak 200
whale Flood maw tide 550 flood 100
snake Drown serpent tide 550 drown 350
penguin Frost reaver tide 550 hush 1
clam Abyss jaw tide 250 wash 600
ray Glass manta tide 300 reflect 1
bee Volt hornet volt 500 spark 300
gecko Coil raptor volt 600 relay 1
goat Storm ram volt 550 zap 200
hare Bolt blade volt 450 charge 100
fish Beacon angler volt 450 lead 400
beetle Doom scarab volt 450 fuse 500
crow Dusk raven gloom 500 steal 250
cat Grave panther gloom 400 back 1
worm Bone worm gloom 450 feast 100
spider Mask weaver gloom 250 swap 1000
wisp Veil wraith gloom 650 ghost 1
squid Murk kraken gloom 600 wail 250
pig Gore butcher sugar 450 swirl 150
blob Flesh horror sugar 400 stretch 200
koala Spawn mother sugar 350 treat 1
turtle Vein shell sugar 400 share 150
ape Stitch brute sugar 450 layers 200
pony Fever mare sugar 400 surprise 600
golem Iron colossus stone 550 wall 1
rhino Siege horn stone 750 hard 1
boar Null knight stone 600 stubborn 1
chick Ward sentinel stone 450 guard 150
lion Pride lion stone 600 proud 300
elephant War mammoth stone 1250 late 1`);
// Seven more that only hunters bring
CR_(1,`toad Plague toad moss 450 compost 50
dillo Scorch back ember 500 spite 300
walrus Chain tusk tide 650 anchor 1
owl Surge seer volt 450 overload 100
fox Pact demon gloom 1250 bargain 500
duck Twin vulture sugar 350 double 1
ox Rune bull stone 500 monument 250`);
// Fourteen that live in the last city (v:2): from its rivals, and in chests once you've been there
CR_(2,`grub Brood spawn moss 350 hatch 900
stag Mire stag moss 700 spores 350
dragon Wrath wyrm ember 550 fury 100
ant Sear locust ember 450 leap 1
otter Mist stalker tide 250 slip 1
shark Razor fin tide 550 bite 1
eel Arc lash volt 450 sweep 1
mantis Shock mantis volt 400 conduct 1
mimic Coffin mimic gloom 600 swallow 1
raccoon Tomb thief gloom 400 rummage 1
sheep Skin shepherd sugar 400 lamb 300
panda Famine ghoul sugar 250 snack 1
dino Fossil rex stone 900 stomp 150
gargoyle Grim gargoyle stone 450 crumble 150`);
// Twelve more, one in every lair (v:3). There is one of each, and a deck bears only one of them
CR_(3,`elder Elder root moss 800 symb 1
bell Knell diver tide 750 toll 1
hydra Sinew hydra sugar 700 heads 350
slag Slag furnace ember 800 melt 1
orb Thunder heart volt 700 surge 200
axe Dread headsman stone 800 cleave 1
mono Hollow obelisk gloom 850 nil 1
tyrant Crown tyrant ember 900 tyranny 150
strider Dune strider stone 700 stride 1
lamp Signal watchman volt 650 glass 150
pede Spine centipede gloom 650 trophy 1
proto Blank prototype tide 550 clone 1`);
// CK: all creatures. CB: the ones you find on the way, in chests and at night. CV: the hunters'. CT: the ones of the last city. CA: the apexes out of the lairs
const CK=Object.keys(CR),CB=CK.filter(k=>!CR[k].v),CV=CK.filter(k=>CR[k].v===1),CT=CK.filter(k=>CR[k].v===2),CA=CK.filter(k=>CR[k].v===3);
const join2=(a,b)=>last(a).toLowerCase()===b[0].toLowerCase()?a+b.slice(1):a+b; // Murk + kraken = Murkraken
CK.forEach(k=>CR[k].n1=join2(CR[k].a,CR[k].b));
const ADJ={Rot:'Rotting',Thorn:'Thorned',Bog:'Festering',Death:'Dead',Seed:'Seeded',Root:'Rooted',Ash:'Ashen',Hell:'Infernal',Pyre:'Burning',Magma:'Molten',Cinder:'Smouldering',Flame:'Flaming',Brine:'Briny',Flood:'Flooded',Drown:'Drowned',Frost:'Frozen',Abyss:'Abyssal',Glass:'Shattered',Volt:'Charged',Coil:'Coiled',Storm:'Stormborn',Bolt:'Swift',Beacon:'Blinding',Doom:'Doomed',Dusk:'Moonless',Grave:'Buried',Bone:'Skeletal',Mask:'Masked',Veil:'Veiled',Murk:'Murky',Gore:'Gory',Flesh:'Flayed',Spawn:'Spawning',Vein:'Pulsing',Stitch:'Stitched',Fever:'Feverish',Iron:'Ironclad',Siege:'Armoured',Null:'Silent',Ward:'Warded',Pride:'Proud',War:'Warbound',Plague:'Plagued',Scorch:'Scorched',Chain:'Chained',Surge:'Surging',Pact:'Cursed',Twin:'Twofold',Rune:'Runic',Brood:'Swollen',Mire:'Sunken',Wrath:'Wrathful',Sear:'Searing',Mist:'Mistborn',Razor:'Razored',Arc:'Arcing',Shock:'Crackling',Coffin:'Entombed',Tomb:'Plundered',Skin:'Hollow',Famine:'Starving',Fossil:'Ancient',Grim:'Grim',Elder:'Elder',Knell:'Tolling',Sinew:'Sinewed',Slag:'Slagborn',Thunder:'Thundering',Dread:'Dreadful',Hollow:'Hollowed',Crown:'Crowned',Dune:'Striding',Signal:'Lit',Spine:'Spined',Blank:'Faceless'};
// the name of a graft: the last one that went on gives the first half, the one on the altar the second
function mashName(parts){const u=[];for(const p of parts)if(!u.includes(p))u.push(p);if(u.length===1)return parts.length>1?'Titan '+CR[u[0]].n1:CR[u[0]].n1;
  const base=CR[u[0]],top=CR[last(u)],mid=u.slice(1,-1).map(p=>ADJ[CR[p].a]);return[...mid,join2(top.a,base.b)].join(' ')}
// Relics: used once, on a lane, when the shells break (before the creatures' skills). tgt: me = needs your creature, op = aims opposite, any
const TOOLS={
 thumb:{n:'Titan’s fist',d:'Your creature here gains 300.',tgt:'me'},
 pin:{n:'Levelling maul',d:'Every creature in this lane is beaten down to 300.',tgt:'any'},
 wire:{n:'Guillotine',d:'The creature opposite loses half its power.',tgt:'op'},
 sponge:{n:'Acid flask',d:'The creature opposite loses 450.',tgt:'op'},
 pick:{n:'Null spikes',d:'The creature opposite loses 150 and its skills don’t work this round.',tgt:'op'},
 cutter:{n:'Clone vial',d:'A copy of your creature here, half as big and without skills, rises on an empty altar.',tgt:'me'},
 dryer:{n:'Aegis field',d:'Your creature here gains 150. This round it takes no wounds and rival skills can’t touch it.',tgt:'me'},
 table:{n:'War drum',d:'Your creatures all move one lane to the right.',tgt:'any'},
 magnet:{n:'Hooked chain',d:'The rival’s creature here trades places with the one in the next lane.',tgt:'any'},
 glove:{n:'Tower shield',d:'Nothing gets past this lane to your core this round.',tgt:'any'},
 match:{n:'Firebomb',d:'The rival’s core loses 300.',tgt:'any'},
 can:{n:'Blood chalice',d:'All your creatures gain 100, now and at the end of the round.',tgt:'any'},
 mirror:{n:'Obsidian mirror',d:'Your creature here gains 150 and copies the skills of the creature opposite.',tgt:'me'},
 bag:{n:'Bag of bones',d:'Next round you draw two more cards.',tgt:'any'},
 glue:{n:'Welding torch',d:'Your core gets 600 back.',tgt:'any'},
 timer:{n:'Cursed hourglass',d:'This lane fights twice this round.',tgt:'any'},
 box:{n:'Open coffin',d:'The biggest creature you’ve lost climbs back onto an empty altar, half as big and without skills.',tgt:'any'},
 cracker:{n:'Blast charge',d:'If your creature here is the smaller one, both are slain.',tgt:'me'},
};
const TK=Object.keys(TOOLS);
const isTool=c=>!c.m&&!!TOOLS[c.c],card=k=>({c:k});
// Two bloodlines in one body set something off, once, in the round you graft them. Key: the two families in FK order.
const MIXES={
 'moss moss':{n:'Thicket',d:'It gains 350.'},'ember ember':{n:'Firestorm',d:'The rival’s core loses 500.'},'tide tide':{n:'Tidal wave',d:'Every rival creature loses 200.'},'volt volt':{n:'Chain lightning',d:'Your other creatures gain 300.'},'gloom gloom':{n:'Séance',d:'The last creature you lost comes back to your hand, and this one gains 150.'},'sugar sugar':{n:'Swelling',d:'It gains 300.'},'stone stone':{n:'Bedrock',d:'It gains 250 and takes no wounds this round.'},
 'moss ember':{n:'Wildfire',d:'The rival’s core loses 100 for every creature on your side.'},'moss tide':{n:'Quagmire',d:'The creature opposite loses 150 and this one gains 100.'},'moss volt':{n:'Spore storm',d:'Your creature in the next lane gains 300.'},'moss gloom':{n:'Rot',d:'The creature opposite loses a quarter of its power.'},'moss sugar':{n:'Parasite',d:'Your core gets 300 back.'},'moss stone':{n:'Petrify',d:'It gains 150 at the end of this round and the next two.'},
 'ember tide':{n:'Steam',d:'It gains 150, and no skills work in this lane this round, yours neither.'},'ember volt':{n:'Air strike',d:'A random rival creature loses 250.'},'ember gloom':{n:'Smoke',d:'Half of what gets past this lane to your core is lost in the smoke.'},'ember sugar':{n:'Burning blood',d:'The creature opposite loses 200, now and at the end of the round.'},'ember stone':{n:'Lava',d:'The rival’s core loses 150 and this one gains 100.'},
 'tide volt':{n:'Electrocution',d:'The biggest rival creature loses 250.'},'tide gloom':{n:'Black ink',d:'The creature opposite loses 100 for every creature slain so far, 400 at most.'},'tide sugar':{n:'Spawning pool',d:'Next round you draw one more card.'},'tide stone':{n:'Permafrost',d:'Every rival creature that’s bigger than this one loses 150.'},
 'volt gloom':{n:'Eclipse',d:'If the creature opposite is bigger, it loses 300.'},'volt sugar':{n:'Galvanism',d:'It gains anything from 0 to 400.'},'volt stone':{n:'Lodestone',d:'It pulls 75 out of every rival creature.'},
 'gloom sugar':{n:'Vampirism',d:'It steals 150 from the creature opposite.'},'gloom stone':{n:'Crypt',d:'If it’s slain this round, it comes back to your hand in pieces.'},'sugar stone':{n:'Flesh armour',d:'Your core loses 200 less from every hit this round.'}};
const mixKey=(a,b)=>FK.indexOf(a)<=FK.indexOf(b)?a+' '+b:b+' '+a;
// Special altars a lane can have; they count for both sides
const TILES={
 puddle:{n:'Acid pool',d:'At the end of the round, creatures here lose 100.'},
 patch:{n:'Feeding ground',d:'At the end of the round, creatures here gain 100.'},
 hot:{n:'Rift',d:'Hits on the core from this lane do 200 more.'},
 ice:{n:'Sanctum',d:'Winners take no wounds here.'},
 sugar:{n:'Grafting slab',d:'Every graft made here gains 200 more.'},
 dark:{n:'Null field',d:'Creatures’ skills don’t work here.'},
 upside:{n:'Inverted altar',d:'The smaller creature wins here.'},
 echo:{n:'Echo altar',d:'Skills that go off on waking do so twice here.'},
};
const cardName=c=>c.m?(c.name||mashName(c.m)):TOOLS[c.c]?TOOLS[c.c].n:CR[c.c].n1;
const famOf=c=>c.m?CR[c.m[0]].f:CR[c.c]?CR[c.c].f:null;
const KILN=.7,fired=(parts,pow)=>({m:parts.slice(0,4),p:Math.max(200,Math.round(pow*KILN/50)*50)});
const partsPow=parts=>sum(parts.map(p=>CR[p].p));
const famsOf=p=>[...new Set(p.filter(k=>CR[k]).map(k=>CR[k].f))];
