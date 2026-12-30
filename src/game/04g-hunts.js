// ---------- hunts: a beast instead of a binder ----------
// Nobody sits opposite, so nothing is hidden: what the beast does follows from one rule and from what you lay.
// D.tb.h says which hunt it is: k the kind, m the creature, and the numbers that kind needs (H_ makes them). In a lair it holds three kinds (ph), one for each third of the core.
// Kinds that count (cnt) have a core nothing can hurt (md.none): only what the hunt is about takes anything off it, u at a time.
const hq=D=>{const h=D.tb.h;return h.ph?h.ph[D.tb.face||0]:h},powAt=(D,l)=>{const c=D.side[0].row[l];return c&&!c.st.wait?c.pow:0};
// something of the beast's steps onto one of its altars
function hput(D,say,l,parts,pow,o={}){const n={id:uid(),parts:parts.slice(),cards:[],pow:o.raw?pow:Math.max(50,Math.round(pow/50)*50),tr:o.tr||[],fam:CR[parts[0]]?CR[parts[0]].f:hq(D)&&CR[hq(D).m]?CR[hq(D).m].f:'gloom',age:0,fresh:1,mix:[],amber:0,st:{},sprout:1,beast:1};if(o.x)Object.assign(n,o.x);D.side[1].row[l]=n;if(say)say('spawn',{s:1,l,cr:snap(n)});return n}
const evSay=ev=>ev?(t,o)=>ev.push({t,...o}):null,gone=(D,say,l)=>{const c=D.side[1].row[l];if(!c)return;D.side[1].row[l]=null;if(say)say('leave',{s:1,l,id:c.id,q:1})};
// where it will strike, worked out from what lies on your altars now: the smallest, or the biggest. Of two the same it takes the left one
const huntLane=(D,k)=>{const L=[0,1,2];if(k==='stalk')return L.reduce((a,l)=>powAt(D,l)<powAt(D,a)?l:a,0);const b=L.reduce((a,l)=>powAt(D,l)>powAt(D,a)?l:a,0);return powAt(D,b)||k==='skin'?b:1};
const brutePow=(D,h)=>Math.max(300,down50(D.side[1].pot*h.q));
const otherLane=(D,not)=>pick([0,1,2].filter(l=>!not.includes(l)),()=>rnd(D)),th0=n=>String(n).replace(/\B(?=(\d{3})+$)/g,',');
// n: its name, g: what you have to do, d: how it behaves, tip after a loss, f: what it does in a lair
const HK={
 swarm:{n:'The pack',cnt:1,g:h=>`Slay ${h.n}.`,d:h=>`Every empty altar of theirs fills up again before each slam. Nothing hurts their core: only the dead count.`,f:'calls its pack',tip:'Three small ones count for more than one big one. Whatever hits every lane at once is worth twice as much here.',
  start(D,say,h){for(let l=0;l<3;l++)if(!D.side[1].row[l])hput(D,say,l,[h.m],h.p+(h.g||0)*(D.round-1),{tr:h.t?tricksOf(card(h.m)):[]})},
  slain(X,l,c,h){if(h.u)X.count(h.u)}},
 nest:{n:'The clutch',cnt:1,g:h=>`Break ${h.n} eggs.`,d:h=>`Eggs don’t fight: each loses the power of what stands before it. After two rounds it hatches into something far bigger. After every slam the mother claws one of your lanes: what stands there takes the blow, the rest goes to your core.`,f:'lays its eggs',tip:'An egg is easy to break and a hatchling isn’t. Hit all three from the first round on, and lay something you can spare where the claw comes down.',
  start(D,say,h){const T=D.tb;for(let l=0;l<3;l++)if(!D.side[1].row[l]&&(T.laid||0)<h.n){T.laid=(T.laid||0)+1;hput(D,say,l,['egg'],h.p+(h.g||0)*(D.round-1),{x:{egg:2,hm:h.m,fam:CR[h.m].f}})}T.fist=[otherLane(D,T.fist||[])];T.fn=h.c},
  up(X){for(let l=0;l<3;l++){const c=X.A[1].row[l];if(c&&c.egg)c.st.wait=1}},
  end(X,h){for(const l of X.T.fist||[]){const n=X.T.fn,c=X.A[0].row[l];X.say('fist',{l,n});if(!c){X.pot(0,n,'hit',{s:1,l});continue}const p=c.pow,d=X.lose(0,l,n,1,'fist');if(d&&n>p)X.pot(0,n-p,'hit',{s:1,l})}X.T.fist=[...(X.T.fist||[])];if(X.D.over==null)hatchAll(X)},
  slain(X,l,c,h){if(h.u)X.count(h.u)}},
 stalk:{n:'The stalker',g:()=>'Break its core.',d:h=>`It strikes in the lane where you’re weakest, with ${th0(h.p)}. Hits only count there. Each time you slay it, it comes back ${h.g} stronger.`,f:'hunts your weakest lane',tip:'It’s your weakest lane that counts. Three middling creatures beat one giant and two small ones.',
  up(X,h){const D=X.D,l=huntLane(D,'stalk');if(X.A[1].row[l])X.splat(1,l,1,'rule');if(D.over!=null)return;X.T.only=[l];hput(D,X.say,l,h.b||[h.m],h.p+(h.g||0)*(X.T.beat||0),{tr:h.t?tricksOf(card(h.m)):[],x:{body:1}})},
  slain(X,l,c){if(c.body)X.T.beat=(X.T.beat||0)+1},end(X){back(X)}},
 brute:{n:'The brute',g:()=>'Break its core.',d:h=>`It charges the lane where you’re strongest. Its power is ${Math.round(h.q*100)}% of what’s left of its core, so every hit makes it weaker. Half of what it slays mends it again.`,f:'charges your strongest lane',tip:'It always runs at your biggest. Give it something you can spare, and hit it from the two other lanes.',
  up(X,h){const D=X.D,l=huntLane(D,'brute');if(X.A[1].row[l])X.splat(1,l,1,'rule');if(D.over!=null)return;hput(D,X.say,l,h.b||[h.m],brutePow(D,h),{tr:h.t?tricksOf(card(h.m)):[],x:{body:1}})},
  ate(X,l,c){const b=X.A[1].row[l];if(b&&b.body)X.heal(1,down50(c.pow/2))},end(X){back(X)}},
 prey:{n:'The quarry',g:h=>`Break its core within ${h.r} rounds.`,d:h=>`It’s in one lane and you see where it runs next. Hits only count where it is, and there they count double. Something guards the lane it runs to.`,f:'runs from lane to lane',tip:'Look where it runs next and clear that lane now. A creature that waits there already hits it twice as hard.',
  start(D,say,h){const T=D.tb;T.at=T.nx!=null?T.nx:otherLane(D,[]);T.nx=otherLane(D,[T.at]);T.only=[T.at];T.weak=T.at;if(!D.side[1].row[T.nx])hput(D,say,T.nx,[h.m],h.p+(h.g||0)*(D.round-1))},
  end(X,h){if(h.r&&X.D.over==null&&X.D.round>=h.r){X.D.over=2;X.say('over',{win:2,fled:1})}}},
 stand:{n:'The siege',cnt:1,g:h=>`Hold out for ${h.n} slams.`,d:h=>`Nothing hurts their core. Every empty altar of theirs fills up again before each slam, and what comes is ${h.g} stronger every time.`,f:'sends wave after wave',tip:'You don’t have to win a lane, only to hold it. Walls, wards and anything that mends count double here.',
  start(D,say,h){for(let l=0;l<3;l++)if(!D.side[1].row[l])hput(D,say,l,[h.m],h.p+h.g*(D.round-1),{tr:h.t?tricksOf(card(h.m)):[]})},
  end(X,h){if(h.u)X.count(h.u)}},
 mirror:{n:'The echo',g:()=>'Break its core.',d:h=>`Whatever stood on your altars in the last slam, it sends against you in this one: same lanes, same skills${h.z?`, ${Math.round(h.z*100)}% stronger`:', same power'}.`,f:'shows you yourself',tip:'You meet your own last round. After a big one, lay something that beats it, not something bigger than it.',
  start(D,say,h){const T=D.tb,I=T.img;for(let l=0;l<3;l++)gone(D,say,l);if(I)for(let l=0;l<3;l++)if(I[l])hput(D,say,l,I[l].parts,h.z?down50(I[l].pow*(1+h.z)):I[l].pow,{raw:1,tr:I[l].tr.slice(),x:{fam:I[l].fam,echo:1}})},
  up(X){X.T.img=X.A[0].row.map(c=>c&&{parts:c.parts.slice(),pow:c.pow,tr:c.tr.slice(),fam:c.fam})}},
 maw:{n:'The maw',cnt:1,g:h=>`Feed it ${th0(h.n)} power.`,d:h=>`Its mouth lies in one lane. At the end of the round it swallows what you’ve laid there, and only that counts. Finds it nothing, it bites your core for ${th0(h.b)}. Its young strike in the two other lanes.`,f:'opens its mouth',tip:'Lay your biggest before the mouth, and somebody small before its young. What hurts others when it dies is worth feeding.',
  start(D,say,h){const T=D.tb;T.mouth=otherLane(D,T.mouth!=null?[T.mouth]:[]);gone(D,say,T.mouth);for(let l=0;l<3;l++)if(l!==T.mouth&&!D.side[1].row[l])hput(D,say,l,[h.m],h.p+(h.g||0)*(D.round-1))},
  end(X,h){const l=X.T.mouth,c=X.A[0].row[l];if(l==null)return;if(!c||c.st.wait){X.say('gulp',{l,n:0});X.pot(0,h.b,'hit',{s:1,l});return}const n=c.pow;X.say('gulp',{l,n,id:c.id});X.splat(0,l,1,'rule');if(X.D.over!=null)return;if(X.A[1].md.none)X.count(n);else X.count(down50(n/2))}},
 skin:{n:'The changeling',g:()=>'Break its core.',d:h=>`At the end of every round your biggest creature goes over to its side${h.z?` and gains ${h.z} there`:''}.`,f:'takes your biggest',tip:'It takes whatever is biggest. Three of the same size cost you less than one giant, and something that burns out is a fine present.',
  start(D,say,h){if(!D.side[1].row.some(Boolean)&&D.round===1)hput(D,say,1,[h.m],h.p)},
  end(X,h){const l=X.most(0);if(l<0)return;const c=X.A[0].row[l];if(X.A[1].row[l])X.splat(1,l,1,'rule');if(X.D.over!=null||X.A[0].row[l]!==c)return;X.A[0].row[l]=null;X.A[1].row[l]=c;X.say('trade',{l,a:null,b:c.id,skin:1});if(h.z)X.gain(1,l,h.z,'rule')}},
};
// eggs that have lain there long enough
function hatchAll(X){for(let l=0;l<3;l++){const c=X.A[1].row[l];if(!c||!c.egg||--c.egg)continue;c.parts=[c.hm];c.pow=down50(c.pow*2)+300;c.fresh=0;c.st={};c.tr=tricksOf(card(c.hm)).filter(t=>!['late','slip','burnout','hatch'].includes(t[0]));X.say('hatch',{l,cr:snap(c)})}}
// its body steps back into the dark when the slam is over
function back(X){for(let l=0;l<3;l++){const c=X.A[1].row[l];if(c&&c.body){X.A[1].row[l]=null;X.say('leave',{s:1,l,id:c.id,q:1})}}X.T.only=null}
for(const k in HK){const B=HK[k];RULES['h_'+k]={n:B.n,town:1,hunt:k,d:'',start:(D,ev)=>B.start&&B.start(D,evSay(ev),D.tb.h),up:X=>B.up&&B.up(X,X.T.h),end:X=>B.end&&B.end(X,X.T.h),slain:(X,s,l,c)=>{const f=s===1?B.slain:B.ate;if(f)f(X,l,c,X.T.h)}}}
// what lives in a lair has three ways to fight, one for each third of its core
RULES.lair={n:'Three faces',town:1,hunt:'lair',d:'',start:(D,ev)=>{const T=D.tb,f=Math.min(T.h.ph.length-1,D.side[1].cr||0),say=evSay(ev);if(T.face!==f){const was=T.face;T.face=f;for(const k of['only','weak','at','nx','mouth','laid','fist','img'])T[k]=null;if(was!=null&&say)say('face',{n:f,k:T.h.ph[f].k})}const h=hq(D);if(HK[h.k].start)HK[h.k].start(D,say,h)},
 up:X=>{const h=hq(X.D),B=HK[h.k];if(B.up)B.up(X,h);if(h.k!=='nest')HK.nest.up(X)},end:X=>{const h=hq(X.D),B=HK[h.k];if(B.end)B.end(X,h);if(h.k!=='nest'&&X.D.over==null)hatchAll(X)},slain:(X,s,l,c)=>{const h=hq(X.D),f=s===1?HK[h.k].slain:HK[h.k].ate;if(f)f(X,l,c,h)}};
// the words of a rule: a hunt's own depend on its numbers
const huntGoal=h=>h.ph?'Break its core.':HK[h.k].g(h),ruleN=(k,T)=>RULES[k].hunt&&T&&T.h?huntGoal(T.h):RULES[k].g||RULES[k].n,ruleD=(k,T)=>RULES[k].hunt&&T&&T.h?huntText(T.h):RULES[k].d;
const huntText=h=>h.ph?`At first it ${HK[h.ph[0].k].f}. When its core cracks it ${HK[h.ph[1].k].f}. At the end it ${HK[h.ph[2].k].f}.`:HK[h.k].d(h);

// ---------- what lives where ----------
// kind, creature, name, what's said before, after a loss, after a win; then the numbers that differ from the kind's own (see HNUM)
const WILD={
 sill:{h:[['swarm','mole','The Buried Rows','They were planted here, in rows. They’re coming up.','The soil closes again.','Nothing moves in the rows now.'],
  ['nest','snail','The Soft Clutch','Something turns over inside them.','They found their way out.','Wet shells. Nothing else.'],
  ['stalk','moth','The Pale Visitor','It only lands where nobody’s looking.','You didn’t hear the wings.','Dust, and a wing as long as your arm.']],
  v:['The Gravekeeper',['sloth','mole'],'He dug every grave in the wood. The last one was too small for him.'],l:['elder',['swarm','nest','brute'],'The Root of It All','The whole wood is one tree. You’ve been walking on it.','Roots close over the place where you stood.','For the first time in nine hundred years, the wood is quiet.']},
 sink:{h:[['prey','ray','The Glass Below','There, a shadow under the marble. Now it’s somewhere else.','The water is still again.','It breaks like a window.'],
  ['swarm','frog','The Choir Stalls','Every seat in the choir is taken. They open their mouths.','They sing you under.','The last note takes a while to die.'],
  ['maw','whale','The Cistern','The floor of the cistern has teeth.','It closes over you.','It ate more than it could hold.']],
  v:['The Ferryman',['frog','penguin'],'He took the coins. Nobody ever came back to complain.'],l:['bell',['maw','stalk','swarm'],'The Last Diver','He went down to ring the bell. He’s still ringing it.','You hear it now too. You always will.','The bell falls silent. Something in the deep turns over and goes back to sleep.']},
 pantry:{h:[['skin','blob','The Borrower','It has no shape of its own. It likes yours.','It wears you well.','It has forgotten what it was.'],
  ['nest','koala','The Cradle Ward','Shh. They’re nearly ready.','They call it mother. It wasn’t.','The ward is quiet. Good.'],
  ['brute','ape','Old Seamstress','Every arm belonged to somebody.','It takes two of yours.','It comes apart at the seams.']],
  v:['Nine Stitches',['pig','ape'],'The tenth would have closed it. Somebody stopped at nine.'],l:['hydra',['maw','swarm','skin'],'Every Mouth','Cut off a head. Go on.','They argue over who gets what.','The last head looks at the others, and closes its eyes.']},
 kiln:{h:[['stand','imp','The Shift Bell','The bell rings. They pour out of the ducts.','Nobody clocks out.','The bell rings again. They’re gone.'],
  ['brute','newt','Number Four Boiler','Somebody chained it to the boiler. A long time ago.','The chain is loose now.','The pressure drops.'],
  ['prey','hound','The Runaway','It slipped its chain and took the key along.','A spark in the dark, and then none.','It still smells of smoke.']],
  v:['The Arsonist',['bat','imp'],'He burned the plans, the workshop and the town. In that order.'],l:['slag',['swarm','maw','brute'],'The Furnace Walks','They stopped feeding it. So it got up.','It throws your core on the pile.','It cools for eleven days. People come to warm their hands.']},
 fuse:{h:[['mirror','fish','The Afterimage','It shows you what you did a moment ago.','You lost to somebody very like you.','The screen goes black.'],
  ['swarm','bee','The Live Swarm','The wires hum. No, that isn’t the wires.','Every one of them stung.','Now it’s only the wires.'],
  ['stalk','gecko','The Arc Walker','It runs down whichever line is weakest.','You were the way to the ground.','The line holds.']],
  v:['The Short Circuit',['bee','hare'],'It was built to work once. It has worked four hundred times.'],l:['orb',['swarm','mirror','stalk'],'The Thunderhead','They built it to catch a storm. It caught one.','The light reaches you before the sound does.','It goes out from the inside. The air smells of rain.']},
 cellar:{h:[['stand','chick','The Night Watch','They were told to hold this door. Hold it yourself.','Relieved of duty.','Morning. They lower their shields and don’t move again.'],
  ['brute','rhino','The Ram','They built the wall after it got in.','It leaves by another wall.','The wall can stay now.'],
  ['maw','golem','The Crusher','Scrap goes in. Nothing has ever come out.','You go in.','Its teeth stop turning.']],
  v:['The Closed Door',['golem','chick'],'It was a door once. It took its work too seriously.'],l:['axe',['stalk','brute','skin'],'The Headsman','He has never needed a second swing.','He wipes the blade and waits for the next.','He lays the axe down. Nobody has ever heard that sound before.']},
 attic:{h:[['skin','spider','The Collector of Faces','It hangs them up by the window.','There’s a hook left. There was.','You take down the ones you know.'],
  ['mirror','wisp','The Other You','It’s one step behind you. It always was.','It walks on. You don’t.','One of you is left. You’re almost sure which.'],
  ['stalk','cat','Nobody’s Cat','You only see it when you aren’t looking.','You looked away.','It lets you go. You’ll never know why.']],
  v:['The Patient Guest',['cat','crow'],'He has died here nine times and still won’t leave.'],l:['mono',['stalk','mirror','skin'],'The Hollow Thing','Stand close to it and you can’t hear your own core.','The quiet spreads to you.','A crack, and behind it all the sound it ever swallowed.']},
 wheel:{h:[['maw','squid','The Oubliette','Kings threw their questions in here.','Yours too.','It gives something back: a crown, chewed.'],
  ['stand','crab','The Last Guard','The king is gone. Nobody told them.','They close ranks over you.','You told them. They wouldn’t believe it.'],
  ['skin','pony','The Usurper','It wants what you have. It always has.','It sits down in your place.','It never learned what to do with it.']],
  v:['The Buried King',['lion','worm'],'They buried him three times. He took it as a compliment.'],l:['tyrant',['swarm','skin','brute'],'The Crown Itself','Kings were only ever what it wore.','It fits you. That’s the worst of it.','It rolls across the floor and nobody bends down for it.']},
 yard:{h:[['prey','raccoon','Light Fingers','It has your purse. And somebody’s hand.','Gone, over the ridge.','You get your purse back. You leave the hand.'],
  ['nest','grub','The Warm Wreck','The hull is warm. Hulls aren’t warm.','They hatch, and they’re hungry.','The hull is cold.'],
  ['brute','stag','The Walking Hill','That isn’t a hill.','It lies down on you to sleep.','Now it’s a hill.']],
  v:['The Rust Choir',['raccoon','dino'],'Everything that was ever thrown away here, singing.'],l:['strider',['prey','stalk','brute'],'The Tall One','What you took for a ruin lifts its foot.','It doesn’t even look down.','It folds up slowly, joint by joint, until it’s a ruin again.']},
 tram:{h:[['swarm','ant','Rush Hour','They all want the same train.','You’re in the way.','The platform is empty. It’s nicer like that.'],
  ['stand','eel','Track Nine','It’s due. It’s always due.','It was on time.','Cancelled.'],
  ['mirror','gargoyle','The Stone Passenger','It sits exactly the way you sat.','It gets off at your stop.','It has missed its stop.']],
  v:['The Late Train',['elephant','eel'],'It has been late for so long that it’s early.'],l:['lamp',['stalk','mirror','maw'],'The Signalman','His is the only light on the line. Don’t follow it.','You followed it.','The light goes out. Far off, for the first time, the train slows down.']},
 market:{h:[['skin','sheep','The Fitting Room','It takes your measure with its eyes.','A perfect fit.','It hands you your coat back.'],
  ['maw','panda','The Free Meal','Everything’s free for whoever feeds it.','You were the main course.','It asks for the bill.'],
  ['stalk','mimic','Stall Forty-One','There are only forty stalls.','It has one more thing to sell now.','Forty again.']],
  v:['The Open Purse',['mimic','sheep'],'Put your hand in. Everybody does.'],l:['pede',['nest','swarm','maw'],'The Longest Debt','Everybody who couldn’t pay is in here somewhere.','It gets one link longer.','It comes apart. Every piece of it walks home.']},
 works:{h:[['nest','mantis','The Incubators','The labels all say the same thing.','Batch complete.','Batch rejected.'],
  ['prey','shark','The Leak','Something got into the coolant. It’s still in there.','It found another pipe.','They’ll have to change the water.'],
  ['mirror','dragon','Quality Control','It compares you with the one before.','You didn’t meet the standard.','There’s no standard for this.']],
  v:['The Rejected One',['mantis','grub'],'Reason for rejection: it asked for one.'],l:['proto',['nest','mirror','skin'],'Number One','It’s the original. They’re all copies of it.','It takes notes.','It looks at its hands. “I thought there’d be more,” it says.']}};
// The numbers of a hunt follow from how far up the road it lies (t: 0 the Rotwood, 11 the White Works); a: 1 for its alpha. Fitted with tools/hunts.js so that thinking counts:
// somebody who puts one card on every altar without looking (--lv 0) wins two of three, a careless bot that looks (--lv 1) nineteen of twenty, with a third of its core left.
// The Rotwood is gentler: everybody meets their first hunts there with a beginner's deck
const HNUM={
 swarm:(t,a)=>({n:8+Math.floor(t/3)+3*a,p:(t?1600+40*t:1100)*(a?t?1.15:1.4:1),g:50}),
 nest:(t,a)=>({n:6+Math.floor(t/4)+2*a,p:(t?1500:900)*(a?t?1.1:1.6:1),g:50,c:(t?3100+70*t:1700)*(a?t?1.1:1.6:1)}),
 stalk:(t,a)=>({hp:(5000+250*t)*(1+.2*a),p:(t?1550+10*t:1150)*(1+.4*a),g:100}),
 brute:(t,a)=>({hp:(8000+500*t)*(1+.2*a),q:.455-.0135*t+.03*a}),
 prey:(t,a)=>({hp:(21000+500*t)*(1+.25*a),r:6,p:(1150+110*t)*(1+.05*a),g:50}),
 stand:(t,a)=>({n:6+a,p:(1450+30*t)*(1+.08*a),g:150}),
 mirror:(t,a)=>({hp:(8000+350*t)*(1+.2*a),z:.58-.018*t+.03*a}),
 maw:(t,a)=>({n:(5500+250*t)*(1+.2*a),p:(1080+25*t)*(1+.2*a),g:50,b:2000*(1+.2*a)}),
 skin:(t,a)=>({hp:(9000+700*t)*(1+.2*a),p:(1200-20*t)*(a&&t<4?1.5:1),z:0})};
const r50=n=>Math.round(n/50)*50,HME=6000,LME=8000,WK_=Object.keys(WAY);
function H_(k,m,t,a=0,o={}){const q=HNUM[k](t,a),h={k,m};for(const i in q)h[i]=q[i]<1?Math.round(q[i]*100)/100:q[i]<40?q[i]:r50(q[i]);return Object.assign(h,o)}
// everything about one place: hunt(place,index) with alpha 0 or 1
const wayT=k=>WK_.indexOf(k);
function huntOf(k,i,a){const w=WILD[k].h[i];return{id:k+'.h'+i,k,i,kind:w[0],m:w[1],n:w[2],hi:w[3],win:w[4],lose:w[5],h:H_(w[0],w[1],wayT(k),a?1:0,w[6]),a:a?1:0}}
const HU={swarm:600,nest:700,stand:1000,maw:1};
// the options of the duel. o: deck, w and how thick your core is
function huntDuel(q,o){const h={...q.h},B=HK[q.kind],u=HU[q.kind],hp=u?h.n*u:h.hp;if(u&&u>1)h.u=u;return{rival:null,who:{parts:[q.m]},potOf:'w_'+CR[q.m].f,name:q.n,mode:'hunt',open:1,wid:q.id,wa:q.a,unit:u||0,last:h.r||0,a:{deck:o.deck,pot:o.me||HME,md:{},w:o.w},b:{deck:[],pot:hp,md:{hand:-9,none:u?1:0}},tiles:[null,null,null],rules:['h_'+q.kind],tb:{h},lv:0,look:q.k,hi:q.hi,big:q.kind==='brute'||q.kind==='maw'?1:0,gcol:FAMS[CR[q.m].f].col}}
// a lair: the apex itself and, at first, whatever it can call. LHARD: how much stronger than that each one is. Three kinds in a row are worth more or less than the three alone, so every lair was measured by itself (tools/hunts.js --lairs)
const LAIR=(t,k,i)=>({swarm:{p:1000+80*t,g:50},nest:{n:4,p:700+60*t,g:50,c:1600+140*t},stalk:{p:1200+120*t,g:100},brute:{q:.30+.03*i},prey:{p:1000+120*t,g:50},mirror:{z:.3},maw:{p:800+60*t,g:50,b:1400},skin:{p:1300+100*t,z:250}})[k];
const LHARD=[1.6,1.4,1.62,1.67,1.47,1.28,1.2,1.22,1.17,1.05,1.3,1.3];
function lairOf(k){const w=WILD[k].l,t=wayT(k),hard=LHARD[t],kids=WILD[k].h.map(q=>q[1]);return{id:k+'.l',k,m:w[0],n:w[2],hi:w[3],win:w[4],lose:w[5],hp:r50((14000+1000*t)*(1+(hard-1)*.5)),h:{ph:w[1].map((f,i)=>{const h={k:f,m:['swarm','nest','maw','prey','skin'].includes(f)?(WILD[k].h.find(q=>q[0]===f)||[0,kids[i%3]])[1]:w[0],...LAIR(t,f,i)};for(const q of['p','c'])if(h[q])h[q]=r50(h[q]*hard);if(h.q)h.q=Math.round(h.q*hard*100)/100;if(f==='stalk'||f==='brute')h.b=[w[0]];return h})}}}
function lairDuel(q,o){return{rival:null,who:{parts:[q.m]},potOf:'w_'+CR[q.m].f,name:q.n,mode:'lair',open:1,wid:q.id,big:1,boss:1,a:{deck:o.deck,pot:o.me||LME,md:{},w:o.w},b:{deck:[],pot:q.hp,md:{hand:-9}},tiles:[null,null,null],rules:['lair'],tb:{h:q.h},lv:0,look:q.k,hi:q.hi,gcol:FAMS[CR[q.m].f].col}}
// a horror somebody forged long ago, better than you could: it lies in the vault, and you see it through the bars
const vaultOf=k=>{const w=WILD[k].v,m=w[1];return{id:k+'.v',k,n:w[0],line:w[2],c:{m:m.slice(),p:Math.round(partsPow(m)*.85/50)*50,name:w[0]}}};
// ---------- how far you are beside the road ----------
// META.way[place] : bit 1 once it's done, bit 2 when its alpha is down as well
const wayBits=id=>(META.way&&META.way[id])||0,wayDid=id=>!!(wayBits(id)&1),claws=k=>[0,1,2].reduce((n,i)=>{const b=wayBits(k+'.h'+i);return n+(b&1)+(b>>1&1)},0),clawsAll=()=>WK_.reduce((n,k)=>n+claws(k),0),CLAWS=WK_.length*6;
const huntsOn=()=>!!META.beat.mossbeard,LAIRCLAWS=3,wayFrom=(k,id)=>wayRoads(k).find(e=>e.b===id).a;
const roomI=k=>ROOMS.findIndex(R=>R.k===k);
// what stands in the way of a place, or '' when you can go there
function wayShut(k,id){const R=ROOMS[roomI(k)],f=wayFrom(k,id);if(!huntsOn())return'Beat '+RIVALS.mossbeard.n+' first.';if(!roomOpen(roomI(k)))return'The gate to '+R.n.replace(/^The /,'the ')+' is shut.';if(f[0]==='r'&&!META.beat[R.r[+f[1]]])return'Beat '+RIVALS[R.r[+f[1]]].n.replace(/^The /,'the ')+' first.';if(f[0]==='h'&&!wayDid(k+'.'+f))return'Finish '+WILD[k].h[+f[1]][2].replace(/^The /,'the ')+' first.';if(id==='l'&&claws(k)<LAIRCLAWS)return`It takes ${LAIRCLAWS} claws from ${R.n.replace(/^The /,'the ')}. You have ${claws(k)}.`;return''}
// what claws open, one after the other
const CMILES=[[12,'six relics fit into a deck','relic'],[30,'a deck bears two apexes','apex'],[50,'forging costs half as much'],[72,'your binder can burn white']];
const wayLeft=k=>5-[0,1,2].filter(i=>wayDid(k+'.h'+i)).length-(wayDid(k+'.v')?1:0)-(wayDid(k+'.l')?1:0);
