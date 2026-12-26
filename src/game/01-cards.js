// ---------- the cards ----------
// Seven kinds of clay. Each plays its own way: the line under it says what a deck of it is trying to do.
const FAMS={
 moss:{n:'Moss',col:'#54b13d',goal:'Keeps growing. Keep it standing.'},
 ember:{n:'Ember',col:'#f0562a',goal:'Goes straight for the pot.'},
 tide:{n:'Tide',col:'#2d8fe0',goal:'Shrinks whatever stands opposite.'},
 volt:{n:'Volt',col:'#f5b50f',goal:'Sends power along the lanes, left to right.'},
 gloom:{n:'Gloom',col:'#8a5be0',goal:'Steals, swaps and comes back.'},
 sugar:{n:'Sugar',col:'#ff74b0',goal:'Loves being mashed into one big creature.'},
 stone:{n:'Stone',col:'#8d9ab0',goal:'Guards your pot and won’t dent.'}};
const FK=Object.keys(FAMS);
// Clay bonuses: a deck with 5 cards of a clay gets the first, with 9 the second. A fired creature counts for every clay in it.
const BONUS={at:[5,9],
 moss:{n:'Roots',v:[75,150],d:n=>`Your creatures gain ${n} at every slam.`},
 ember:{n:'Embers',v:[100,200],d:n=>`Whatever burns the rival’s pot burns ${n} more.`},
 tide:{n:'Damp',v:[75,150],d:n=>`Rival creatures lose ${n} when their cloth comes off.`},
 volt:{n:'Current',v:[100,200],d:n=>`When its cloth comes off, a creature gains ${n} for each of yours to its left.`},
 gloom:{n:'Grudge',v:[200,400],d:n=>`Each time a creature of yours is splatted, the rival’s pot loses ${n}.`},
 sugar:{n:'Sweet tooth',v:[75,150],d:n=>`Every mash you make gains ${n} more.`},
 stone:{n:'Thick pot',v:[150,300],d:n=>`Your pot loses ${n} less from every hit.`}};
function clayCount(deck){const o={};FK.forEach(f=>o[f]=0);for(const c of deck)if(!isTool(c))new Set((c.m||[c.c]).map(p=>CR[p].f)).forEach(f=>o[f]++);return o}
function bonusOf(deck){const n=clayCount(deck),o={};FK.forEach(f=>{const l=n[f]>=BONUS.at[1]?2:n[f]>=BONUS.at[0]?1:0;if(l)o[f]=l});return o}
// Tricks. at: up = when the cloth comes off, splat = when it is splatted, win = when it wins its lane, end = end of the round, on = always, mash = when it is mashed
const TRICKS={
 none:{at:'',n:'No trick',d:()=>'Just big.'},
 grow:{at:'slam',n:'Grow',d:n=>`Gains ${n} at every slam.`},
 thorns:{at:'splat',n:'Thorns',d:n=>`Whoever splats it loses ${n}.`},
 mend:{at:'slam',n:'Mend',d:n=>`Your pot gets ${n} back at every slam.`},
 seed:{at:'splat',n:'Seed',d:n=>`When it’s splatted, a sprout of ${n} takes its place.`},
 tend:{at:'slam',n:'Tend',d:n=>`Your other creatures gain ${n} at every slam.`},
 burn:{at:'up',n:'Burn',d:n=>`The rival’s pot loses ${n}.`},
 rush:{at:'up',n:'Rush',d:n=>`Gains ${n} if nobody stands opposite.`},
 blast:{at:'on',n:'Blast',nn:1,d:()=>'What’s left over hits the pot twice as hard.'},
 burnout:{at:'end',n:'Burnout',d:n=>`Loses ${n} at the end of every round.`},
 backfire:{at:'splat',n:'Backfire',d:n=>`When it’s splatted, the rival’s pot loses ${n}.`},
 kindle:{at:'up',n:'Kindle',d:n=>`Gains ${n} for each of your other creatures.`},
 soak:{at:'up',n:'Soak',d:n=>`The creature opposite loses ${n}.`},
 flood:{at:'up',n:'Flood',d:n=>`Every rival creature loses ${n}.`},
 drown:{at:'up',n:'Drown',d:n=>`Splats the creature opposite if it has ${n} or less.`},
 hush:{at:'on',n:'Hush',nn:1,d:()=>'Tricks of the creature opposite don’t work.'},
 wash:{at:'up',n:'Wash',d:n=>`The creature opposite goes back to the rival’s hand if it has ${n} or less.`},
 reflect:{at:'up',n:'Reflect',nn:1,d:()=>'Becomes as big as the creature opposite, if that is bigger.'},
 spark:{at:'up',n:'Spark',d:n=>`Your creature in the next lane gains ${n}.`},
 relay:{at:'win',n:'Relay',nn:1,d:()=>'When it wins, your next lane gains what was left over.'},
 zap:{at:'up',n:'Zap',d:n=>`The smallest rival creature loses ${n}.`},
 charge:{at:'up',n:'Charge',d:n=>`Gains ${n} for each card you played this round.`},
 lead:{at:'up',n:'Lead',d:n=>`Gains ${n} in the left lane.`},
 fuse:{at:'end',n:'Fuse',d:n=>`At the end of its second round it goes off: the rival’s pot loses ${n}.`},
 steal:{at:'up',n:'Steal',d:n=>`Takes ${n} from the creature opposite.`},
 back:{at:'splat',n:'Nine lives',nn:1,d:()=>'When it’s splatted, it comes back to your hand.'},
 feast:{at:'up',n:'Feast',d:n=>`Gains ${n} for every creature splatted so far.`},
 swap:{at:'up',n:'Swap',nn:1,d:()=>'Trades power with the creature opposite.'},
 ghost:{at:'on',n:'Ghost',nn:1,d:()=>'Nobody can block it, and it blocks nobody.'},
 wail:{at:'on',n:'Wail',d:n=>`Gains ${n} whenever another creature of yours is splatted.`},
 swirl:{at:'mash',n:'Swirl',d:n=>`Gains ${n} more every time it’s mashed.`},
 stretch:{at:'up',n:'Stretch',d:n=>`Gains ${n} for every empty plate on your side.`},
 treat:{at:'mash',n:'Treat',nn:1,d:()=>'When you mash it, you draw one more card next round.'},
 share:{at:'up',n:'Share',d:n=>`Your creatures beside it gain ${n}.`},
 layers:{at:'up',n:'Layers',d:n=>`Gains ${n} for every creature mashed into it.`},
 surprise:{at:'up',n:'Surprise',d:n=>`Gains anything from 0 to ${n}.`},
 wall:{at:'on',n:'Wall',nn:1,d:()=>'Nothing gets past it to your pot.'},
 hard:{at:'on',n:'Hard',nn:1,d:()=>'Doesn’t get dented when it wins.'},
 stubborn:{at:'on',n:'Stubborn',nn:1,d:()=>'The rival’s tricks and tools can’t touch it.'},
 guard:{at:'on',n:'Guard',d:n=>`Your pot loses ${n} less from every hit.`},
 proud:{at:'up',n:'Proud',d:n=>`Gains ${n} if you mashed nothing this round.`},
 late:{at:'on',n:'Late',nn:1,d:()=>'Sits out its first slam.'},
 // what the visitors bring: tricks with a price, or that answer to something
 compost:{at:'up',n:'Compost',d:n=>`Gains ${n} for every card you’ve used up.`},
 spite:{at:'on',n:'Spite',d:n=>`Each time your pot is hit, the rival’s pot loses ${n}.`},
 anchor:{at:'on',n:'Anchor',nn:1,d:()=>'The creature opposite can’t gain power.'},
 overload:{at:'on',n:'Overload',d:n=>`Whenever it gains power, the rival’s pot loses ${n}.`},
 bargain:{at:'up',n:'Bargain',d:n=>`Your pot loses ${n}. That’s the price of its size.`},
 double:{at:'mash',n:'Double',nn:1,d:()=>'When you mash it, the other one’s tricks count twice.'},
 monument:{at:'end',n:'Monument',d:n=>`Gains ${n} if your pot wasn’t hit this round.`},
 // what lives in town: each plays a game of its own
 hatch:{at:'end',n:'Hatch',d:n=>`At the end of its second round it hatches and gains ${n}.`},
 spores:{at:'splat',n:'Spores',d:n=>`When it’s splatted, your next creature on this plate gains ${n}.`},
 fury:{at:'up',n:'Fury',d:n=>`Gains ${n} for every 1,000 your pot has lost.`},
 leap:{at:'up',n:'Leap',nn:1,d:()=>'If somebody stands opposite, it jumps to a free plate of yours where nobody does.'},
 slip:{at:'end',n:'Slip',nn:1,d:()=>'At the end of the round it slips back into your hand.'},
 bite:{at:'on',n:'Bite',nn:1,d:()=>'Whatever the creature opposite loses, this one gains.'},
 sweep:{at:'win',n:'Sweep',nn:1,d:()=>'When it wins, it moves on to your next plate, if that’s empty, and fights there too.'},
 conduct:{at:'on',n:'Conduct',nn:1,d:()=>'In your next lane, tricks that go off when the cloth comes off do so twice.'},
 swallow:{at:'win',n:'Swallow',nn:1,d:()=>'When it wins, it isn’t dented: it gains half the power of what it squashed.'},
 rummage:{at:'up',n:'Rummage',nn:1,d:()=>'The last card out of the rival’s scraps goes to your hand.'},
 lamb:{at:'mash',n:'Lamb',d:n=>`When you mash it, a lamb of ${n} hops onto an empty plate of yours.`},
 snack:{at:'up',n:'Snack',nn:1,d:()=>'Eats the top card of your pile and gains its power.'},
 stomp:{at:'up',n:'Stomp',d:n=>`Every other creature on the table loses ${n}, yours too.`},
 crumble:{at:'splat',n:'Crumble',d:n=>`The first time it would be splatted, it stays, with ${n} left.`},
};
const ATN={up:'When the cloth comes off',slam:'At every slam',splat:'When it’s splatted',win:'When it wins',end:'End of the round',on:'Always',mash:'When it’s mashed','':''};
// key = the animal. a: first half of the name, b: second half, f family, p power, t trick, n its number
const CR={};
`snail Fern snail moss fern 450 grow 200
hog Thorn hog moss thorn 700 thorns 300
bear Bark bear moss bark 850 none 0
moth Bloom moth moss bloom 500 mend 300
mole Sprout mole moss sprout 500 seed 400
sloth Moss sloth moss moss 550 tend 150
bat Soot bat ember soot 500 burn 250
hound Kiln hound ember kiln 600 rush 300
newt Flare newt ember flare 450 blast 1
crab Cinder crab ember cinder 1050 burnout 250
imp Candle imp ember candle 400 backfire 500
rooster Blaze rooster ember blaze 450 kindle 150
frog Drip frog tide drip 500 soak 200
whale Bubble whale tide bubble 550 flood 100
snake Kelp snake tide kelp 550 drown 350
penguin Frost penguin tide frost 550 hush 1
clam Pearl clam tide pearl 250 wash 600
ray Glass ray tide glass 300 reflect 1
bee Zap bee volt zap 500 spark 300
gecko Coil gecko volt coil 600 relay 1
goat Storm goat volt storm 550 zap 200
hare Bolt hare volt bolt 450 charge 100
fish Lamp fish volt lamp 450 lead 400
beetle Fuse beetle volt fuse 450 fuse 500
crow Dusk crow gloom dusk 500 steal 250
cat Grave cat gloom grave 400 back 1
worm Bone worm gloom bone 450 feast 100
spider Mask spider gloom mask 250 swap 1
wisp Veil wisp gloom veil 650 ghost 1
squid Murk squid gloom murk 600 wail 250
pig Fudge pig sugar fudge 450 swirl 150
blob Gum blob sugar gum 400 stretch 200
koala Jam koala sugar jam 350 treat 1
turtle Waffle turtle sugar waffle 400 share 150
ape Toffee ape sugar toffee 450 layers 200
pony Sprinkle pony sugar sprinkle 400 surprise 600
golem Brick golem stone brick 550 wall 1
rhino Slate rhino stone slate 750 hard 1
boar Flint boar stone flint 600 stubborn 1
chick Chalk chick stone chalk 450 guard 150
lion Marble lion stone marble 600 proud 300
elephant Quartz elephant stone quartz 1250 late 1`.split('\n').forEach(l=>{const[k,a,b,f,kit,p,t,n]=l.trim().split(/\s+/);CR[k]={k,a,b,f,kit,p:+p,t,n:+n}});
// Seven more that only visitors bring
`toad Shroom toad moss shroom 450 compost 50
dillo Stove dillo ember stove 500 spite 300
walrus Anchor walrus tide anchor 650 anchor 1
owl Bulb owl volt bulb 450 overload 100
fox Shade fox gloom shade 1250 bargain 500
duck Mallow duck sugar mallow 350 double 1
ox Dolmen ox stone dolmen 500 monument 250`.split('\n').forEach(l=>{const[k,a,b,f,kit,p,t,n]=l.trim().split(/\s+/);CR[k]={k,a,b,f,kit,p:+p,t,n:+n,v:1}});
// Fourteen that live in town (v:2): from its rivals, and in bags once you've been there
`grub Leaf grub moss leaf 350 hatch 900
stag Lichen stag moss lichen 700 spores 350
dragon Coal dragon ember coal 550 fury 100
ant Pepper ant ember pepper 450 leap 1
otter Foam otter tide foam 250 slip 1
shark Salt shark tide salt 550 bite 1
eel Cable eel volt cable 450 sweep 1
mantis Switch mantis volt switch 400 conduct 1
mimic Latch mimic gloom latch 600 swallow 1
raccoon Moon raccoon gloom moon 400 rummage 1
sheep Cotton sheep sugar cotton 400 lamb 300
panda Cocoa panda sugar cocoa 250 snack 1
dino Fossil dino stone fossil 900 stomp 150
gargoyle Gravel gargoyle stone gravel 450 crumble 150`.split('\n').forEach(l=>{const[k,a,b,f,kit,p,t,n]=l.trim().split(/\s+/);CR[k]={k,a,b,f,kit,p:+p,t,n:+n,v:2}});
// CK: all creatures. CB: the ones you find in the studio, in bags and at night. CV: the ones that visit. CT: the ones that live in town
const CK=Object.keys(CR),CB=CK.filter(k=>!CR[k].v),CV=CK.filter(k=>CR[k].v===1),CT=CK.filter(k=>CR[k].v===2);
const join2=(a,b)=>last(a).toLowerCase()===b[0].toLowerCase()?a+b.slice(1):a+b; // Moss + sloth = Mossloth
CK.forEach(k=>CR[k].n1=join2(CR[k].a,CR[k].b));
const ADJ={Fern:'Ferny',Thorn:'Thorny',Bark:'Barky',Bloom:'Blooming',Sprout:'Sprouting',Moss:'Mossy',Soot:'Sooty',Kiln:'Baked',Flare:'Flaring',Cinder:'Glowing',Candle:'Waxy',Blaze:'Blazing',Drip:'Dripping',Bubble:'Bubbly',Kelp:'Tangled',Frost:'Frosty',Pearl:'Pearly',Glass:'Glassy',Zap:'Zappy',Coil:'Springy',Storm:'Stormy',Bolt:'Speedy',Lamp:'Bright',Fuse:'Ticking',Dusk:'Moonlit',Grave:'Spooky',Bone:'Bony',Mask:'Masked',Veil:'Misty',Murk:'Murky',Fudge:'Fudgy',Gum:'Chewy',Jam:'Jammy',Waffle:'Crispy',Toffee:'Sticky',Sprinkle:'Sprinkled',Brick:'Blocky',Slate:'Slaty',Flint:'Sharp',Chalk:'Dusty',Marble:'Marbled',Quartz:'Sparkling',Shroom:'Spotted',Stove:'Toasty',Anchor:'Salty',Bulb:'Blinking',Shade:'Shady',Mallow:'Fluffy',Dolmen:'Ancient',Leaf:'Leafy',Lichen:'Shaggy',Coal:'Smouldering',Pepper:'Peppery',Foam:'Foamy',Salt:'Salted',Cable:'Wired',Switch:'Clicking',Latch:'Snappy',Moon:'Starry',Cotton:'Woolly',Cocoa:'Velvety',Fossil:'Old',Gravel:'Crumbly'};
// the name of a mash: the last clay that went on gives the first half, the one on the table the second
function mashName(parts){const u=[];for(const p of parts)if(!u.includes(p))u.push(p);if(u.length===1)return parts.length>1?'Giant '+CR[u[0]].n1:CR[u[0]].n1;
  const base=CR[u[0]],top=CR[last(u)],mid=u.slice(1,-1).map(p=>ADJ[CR[p].a]);return[...mid,join2(top.a,base.b)].join(' ')}
// Tools: used once, on a lane, when the cloths come off (before the creatures' tricks). tgt: me = needs your creature, op = aims opposite, any
const TOOLS={
 thumb:{n:'Big thumb',d:'Your creature here gains 300.',tgt:'me'},
 pin:{n:'Rolling pin',d:'Every creature in this lane is flattened to 300.',tgt:'any'},
 wire:{n:'Cutting wire',d:'The creature opposite loses half its power.',tgt:'op'},
 sponge:{n:'Wet sponge',d:'The creature opposite loses 450.',tgt:'op'},
 pick:{n:'Toothpicks',d:'The creature opposite loses 150 and its tricks don’t work this round.',tgt:'op'},
 cutter:{n:'Cookie cutter',d:'A copy of your creature here, half as big and without tricks, lands on an empty plate.',tgt:'me'},
 dryer:{n:'Hair dryer',d:'Your creature here gains 150. This round it can’t be dented and rival tricks can’t touch it.',tgt:'me'},
 table:{n:'Turntable',d:'Your creatures all move one lane to the right.',tgt:'any'},
 magnet:{n:'Magnet',d:'The rival’s creature here trades places with the one in the next lane.',tgt:'any'},
 glove:{n:'Oven glove',d:'Nothing gets past this lane to your pot this round.',tgt:'any'},
 match:{n:'Match',d:'The rival’s pot loses 300.',tgt:'any'},
 can:{n:'Watering can',d:'All your creatures gain 100, now and at the end of the round.',tgt:'any'},
 mirror:{n:'Hand mirror',d:'Your creature here gains 150 and copies the tricks of the creature opposite.',tgt:'me'},
 bag:{n:'Bag of clay',d:'Next round you draw two more cards.',tgt:'any'},
 glue:{n:'Gold glue',d:'Your pot gets 600 back.',tgt:'any'},
 timer:{n:'Egg timer',d:'This lane fights twice this round.',tgt:'any'},
 box:{n:'Scrap box',d:'The biggest creature you’ve lost climbs back onto an empty plate, half as big and without tricks.',tgt:'any'},
 cracker:{n:'Firecracker',d:'If your creature here is the smaller one, both are splatted.',tgt:'me'},
};
const TK=Object.keys(TOOLS);
const isTool=c=>!c.m&&!!TOOLS[c.c],card=k=>({c:k});
// Mixing two kinds of clay sets something off, once, in the round you do it. Key: the two families in FK order.
const MIXES={
 'moss moss':{n:'Thicket',d:'It gains 350.'},'ember ember':{n:'Bonfire',d:'The rival’s pot loses 500.'},'tide tide':{n:'Wave',d:'Every rival creature loses 200.'},'volt volt':{n:'Arc',d:'Your other creatures gain 300.'},'gloom gloom':{n:'Séance',d:'The last creature you lost comes back to your hand, and this one gains 150.'},'sugar sugar':{n:'Frosting',d:'It gains 300.'},'stone stone':{n:'Bedrock',d:'It gains 250 and can’t be dented this round.'},
 'moss ember':{n:'Wildfire',d:'The rival’s pot loses 100 for every creature on your side.'},'moss tide':{n:'Bog',d:'The creature opposite loses 150 and this one gains 100.'},'moss volt':{n:'Pollen',d:'Your creature in the next lane gains 300.'},'moss gloom':{n:'Rot',d:'The creature opposite loses a quarter of its power.'},'moss sugar':{n:'Honey',d:'Your pot gets 300 back.'},'moss stone':{n:'Amber',d:'It gains 150 at the end of this round and the next two.'},
 'ember tide':{n:'Steam',d:'It gains 150, and no tricks work in this lane this round, yours neither.'},'ember volt':{n:'Fireworks',d:'A random rival creature loses 250.'},'ember gloom':{n:'Smoke',d:'Half of what gets past this lane to your pot is lost in the smoke.'},'ember sugar':{n:'Caramel',d:'The creature opposite loses 200, now and at the end of the round.'},'ember stone':{n:'Lava',d:'The rival’s pot loses 150 and this one gains 100.'},
 'tide volt':{n:'Storm',d:'The biggest rival creature loses 250.'},'tide gloom':{n:'Ink',d:'The creature opposite loses 100 for every creature splatted so far, 400 at most.'},'tide sugar':{n:'Fizz',d:'Next round you draw one more card.'},'tide stone':{n:'Ice',d:'Every rival creature that’s bigger than this one loses 150.'},
 'volt gloom':{n:'Eclipse',d:'If the creature opposite is bigger, it loses 300.'},'volt sugar':{n:'Popping candy',d:'It gains anything from 0 to 400.'},'volt stone':{n:'Lodestone',d:'It pulls 75 out of every rival creature.'},
 'gloom sugar':{n:'Liquorice',d:'It steals 150 from the creature opposite.'},'gloom stone':{n:'Crypt',d:'If it’s splatted this round, it comes back to your hand in pieces.'},'sugar stone':{n:'Nougat',d:'Your pot loses 200 less from every hit this round.'}};
const mixKey=(a,b)=>FK.indexOf(a)<=FK.indexOf(b)?a+' '+b:b+' '+a;
// Special plates a lane can have; they count for both sides
const TILES={
 puddle:{n:'Puddle',d:'At the end of the round, creatures here lose 100.'},
 patch:{n:'Moss patch',d:'At the end of the round, creatures here gain 100.'},
 hot:{n:'Hot plate',d:'Hits on the pot from this lane do 200 more.'},
 ice:{n:'Ice',d:'Winners don’t get dented here.'},
 sugar:{n:'Sugar tray',d:'Every mash made here gains 200 more.'},
 dark:{n:'Dark corner',d:'Creatures’ tricks don’t work here.'},
 upside:{n:'Topsy-turvy',d:'The smaller creature wins here.'},
 echo:{n:'Echo plate',d:'Tricks that go off when the cloth comes off do so twice here.'},
};
const cardName=c=>c.m?(c.name||mashName(c.m)):TOOLS[c.c]?TOOLS[c.c].n:CR[c.c].n1;
const famOf=c=>c.m?CR[c.m[0]].f:CR[c.c]?CR[c.c].f:null;
const KILN=.7,fired=(parts,pow)=>({m:parts.slice(0,4),p:Math.max(200,Math.round(pow*KILN/50)*50)});
const partsPow=parts=>sum(parts.map(p=>CR[p].p));
const famsOf=p=>[...new Set(p.filter(k=>CR[k]).map(k=>CR[k].f))];
