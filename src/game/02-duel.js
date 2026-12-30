// ---------- the rules of a duel ----------
// Everything here runs without a screen. slam(D,ev) plays one round out and, when ev is a list, writes down what happened for the screen to show.
const HAND=3,POT=10000,LATE_ROUND=9,down50=v=>Math.floor(v/50)*50;
function rnd(D){D.rs=D.rs+0x6D2B79F5|0;let t=Math.imul(D.rs^D.rs>>>15,1|D.rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function newSide(o){return{name:o.name||'',pot:o.pot||POT,max:o.max||o.pot||POT,cr:o.max?(o.pot<=o.max/3?2:o.pot<=o.max*2/3?1:0):0,deck:o.deck.slice(),hand:[],row:[null,null,null],tool:[null,null,null],scrap:[],lost:[],swap:1,extra:0,mashed:0,played:0,md:{...(o.md||{})},f:{},bo:o.bonus||bonusOf(o.deck,o.ht),wn:o.w&&WONDERS[o.w]?{k:o.w,n:0,on:0}:null,ap:chainsOf(o.deck,o.md),save:o.md&&o.md.save||0,plate:[0,0,0]}}
const ARMOUR=150,bo=(S,f)=>S.bo[f]?BONUS[f].v[Math.min(S.bo[f],2)-1]:0,heart=(S,f)=>S.bo[f]===3;
// a and b: {name, deck:[cards], pot, md}. tiles: up to three plate names. rules: boss rules, for side 1
function newDuel(o){const D={rs:o.seed>>>0||1,round:0,side:[newSide(o.a),newSide(o.b)],tiles:(o.tiles||[null,null,null]).slice(),rules:(o.rules||[]).slice(),blind:o.blind||0,splats:0,over:null,tb:{...(o.tb||{})}};
  for(const S of D.side){for(let i=S.deck.length-1;i>0;i--){const j=Math.floor(rnd(D)*(i+1));[S.deck[i],S.deck[j]]=[S.deck[j],S.deck[i]]}
    // whoever leads the night steps forward first
    if(S.md.apFirst){const i=S.deck.findIndex(c=>(c.m||[c.c]).some(p=>BIND[p]));if(i>=0)S.deck.push(S.deck.splice(i,1)[0])}
    if(S.md.start)S.md.start.forEach((c,i)=>{S.row[i]=c?Object.assign(born(c),{fresh:0}):null})}
  startRound(D);return D}
function draw(D,S,n,ev,s){while(S.hand.length<n&&(S.deck.length||S.scrap.length)){if(!S.deck.length){S.deck=S.scrap;S.scrap=[];for(let i=S.deck.length-1;i>0;i--){const j=Math.floor(rnd(D)*(i+1));[S.deck[i],S.deck[j]]=[S.deck[j],S.deck[i]]}if(ev)ev.push({t:'reshuffle',s})}S.hand.push(S.deck.pop())}}
function startRound(D,ev){D.round++;D.tb=D.tb||{};D.side.forEach((S,s)=>{draw(D,S,Math.max(1,HAND+S.extra+(S.md.hand||0)),ev,s);S.extra=0;S.swap=1+(S.md.swap||0);S.mashed=0;S.played=0;S.f=S.next||{};S.next=S.f.dbl2?{dbl:1}:null});for(const k of D.rules)if(RULES[k]&&RULES[k].start)RULES[k].start(D,ev)}
// two lists of tricks kneaded into one, four at most. Double makes the other one's tricks count twice, and is used up by it
const isDbl=t=>t[0]==='double';
function knead(a,b){const x=a.filter(t=>!isDbl(t)),y=b.filter(t=>!isDbl(t)),p=a.length>x.length,q=b.length>y.length;let r=x.concat(y);if(p&&!q&&y.length)r=r.concat(y);else if(q&&!p&&x.length)r=x.concat(x,y);else if(p||q)r=r.slice(0,3).concat([['double',1]]);return r.slice(0,4)}
// x: skills somebody was taught during a night
const tricksOf=c=>{const r=(c.m||[c.c]).map(p=>CR[p].t==='none'?[]:[[CR[p].t,CR[p].n]]).reduce((r,t)=>r?knead(r,t):t,null)||[];return c.x?knead(r,c.x):r};
const born=c=>({id:uid(),parts:c.m?c.m.slice():[c.c],cards:[c],pow:c.m?c.p:CR[c.c].p,tr:tricksOf(c),fam:famOf(c),age:0,fresh:1,mix:[],amber:0,st:{},wear:c.wear,name:c.name});
// what comes out when top goes onto base, on side S in lane l
function mashed(D,S,l,base,top){let add=0;for(const c of[base,top])for(const t of c.tr)if(t[0]==='swirl')add+=t[1];
  if(D.tiles[l]==='sugar')add+=200;add+=(S.md.mash||0)+bo(S,'sugar');
  return{id:base.id,parts:base.parts.concat(top.parts).slice(0,4),cards:base.cards.concat(top.cards),pow:base.pow+top.pow+add,tr:knead(base.tr,top.tr),fam:base.fam,age:base.age,fresh:1,mix:base.mix.concat(mixKey(base.fam,top.fam)),amber:base.amber,big:base.big,st:base.st,wear:base.wear||top.wear,made:1,free:base.free||top.free?(base.free||[]).concat(top.free||[]):undefined}}
// why a card can't go there ('' when it can)
const barred=(D,s,c,l)=>{const R=D.rules;if(R.length){if(l===1&&R.includes('gap'))return'That altar is broken.';if(isTool(c)&&s===0&&R.includes('bare'))return'No relics this time.'}
  return isTool(c)&&D.side[s].tool[l]?'A relic already waits in this lane.':''};
const canPlay=(D,s,c,l)=>!barred(D,s,c,l);
function play(D,s,i,l){const S=D.side[s],c=S.hand[i];if(!c||!canPlay(D,s,c,l))return false;S.hand.splice(i,1);S.played++;
  if(isTool(c)){S.tool[l]=c;return'tool'}
  let n=freeIn(S,born(c));if(S.md.apPow&&bears(n))n.pow+=S.md.apPow;if(S.md.small&&n.pow<=400)n.pow+=S.md.small;const b=S.row[l];if(!b){S.row[l]=n;return'place'}
  if(D.rules.includes('apart')){S.scrap.push(...b.cards);S.row[l]=n;return'place'}
  let lamb=0;for(const q of[b,n])for(const t of q.tr){if(t[0]==='treat')S.extra++;else if(t[0]==='lamb')lamb=Math.max(lamb,t[1])}
  S.row[l]=mashed(D,S,l,b,n);S.mashed++;if(lamb){const j=[0,1,2].find(j=>!S.row[j]&&!(j===1&&D.rules.includes('gap')));if(j!=null)S.row[j]={id:uid(),parts:['sheep'],cards:[],pow:lamb,tr:[],fam:'sugar',age:0,fresh:1,mix:[],amber:0,st:{},sprout:1,lamb:1}}if(S.md.mashDraw&&S.mashed===1)S.extra++;return'mash'}
function swapCard(D,s,i){const S=D.side[s],r=D.post?rng32(D.post+D.round*977+S.ix*31+1):()=>rnd(D);if(S.swap<1||!S.deck.length&&!S.scrap.length)return false;const c=S.hand[i];if(!c)return false;S.swap--;S.hand.splice(i,1);
  if(!S.deck.length){S.deck=S.scrap;S.scrap=[];for(let k=S.deck.length-1;k>0;k--){const j=Math.floor(r()*(k+1));[S.deck[k],S.deck[j]]=[S.deck[j],S.deck[k]]}}
  S.hand.splice(i,0,S.deck.pop());S.deck.unshift(c);return true}

function slam(D,ev){
  const gap=D.rules.includes('gap'),LN=gap?[0,2]:[0,1,2],turn=R=>{if(gap)[R[0],R[2]]=[R[2],R[0]];else R.unshift(R.pop())};
  const say=ev?(t,o)=>ev.push({t,...o}):()=>{},A=D.side,T=D.tiles;
  const raw=(c,k)=>{if(c.big&&(k==='hard'||k==='blast'))return true;for(const t of c.tr)if(t[0]===k)return true;return false};
  // what a wonder counts
  const wk=(s,by,n=1)=>{const w=A[s].wn;if(w&&!w.on&&n>0&&WONDERS[w.k].by===by)w.n=Math.min(WONDERS[w.k].need,w.n+n)},wset=(s,by,n)=>{const w=A[s].wn;if(w&&!w.on&&WONDERS[w.k].by===by)w.n=Math.max(w.n,Math.min(WONDERS[w.k].need,n))},wn0=A.map(S=>S.wn?S.wn.n:0),took=[null,null,null];
  // what the chains of an apex count. c: the creature that did it, for those that only count what it does itself
  const ap0=A.map(S=>S.ap?Object.fromEntries(Object.keys(S.ap).map(k=>[k,S.ap[k].n])):null),bk=(s,by,n=1,c,max)=>{const P=A[s].ap;if(!P||!(n>0))return;for(const k in P){const q=P[k],K=BIND[k];if(q.on||K.by!==by||K.it&&!(c&&!c.sprout&&c.parts.includes(k)))continue;q.n=Math.min(needs(k,q),max?Math.max(q.n,n):q.n+n)}};
  // a Hollowobelisk anywhere, and nobody's skills work
  const still=()=>{for(let s=0;s<2;s++)for(let l=0;l<3;l++){const c=A[s].row[l];if(c&&!c.st.pin&&T[l]!=='dark'&&raw(c,'nil'))return true}return false};
  // a free one only silences the other side
  const mute=s=>{for(let l=0;l<3;l++){const c=A[1-s].row[l];if(c&&!c.st.pin&&T[l]!=='dark'&&raw(c,'nil2'))return true}return false};
  const quiet=(s,l)=>{const c=A[s].row[l];if(!c||still()||mute(s))return true;if(c.st.pin||T[l]==='dark'||(D.fog&&D.fog[l]))return true;const o=A[1-s].row[l];return !!o&&raw(o,'hush')&&!o.st.pin&&!raw(c,'stubborn')};
  const has=(s,l,k)=>{const c=A[s].row[l];return !!c&&raw(c,k)&&!quiet(s,l)};
  const safe=(s,l)=>{const c=A[s].row[l];return !!c&&(!!c.st.dry||has(s,l,'stubborn'))};
  const over=()=>{if(D.over!=null)return true;const a=A[0].pot<=0,b=A[1].pot<=0;if(a||b){D.over=a&&b?(A[0].pot>=A[1].pot?0:1):b?0:1;say('over',{win:D.over})}return D.over!=null};
  const gain=(s,l,n,why)=>{const c=A[s].row[l];if(!c||n<=0||D.over!=null)return;if(has(1-s,l,'anchor')&&!safe(s,l)){if(!c.st.held){c.st.held=1;say('held',{s,l,id:c.id})}return}
    c.pow+=n;say('pow',{s,l,id:c.id,d:n,v:c.pow,why});wk(s,'gain',n);bk(s,'gain',n);if(s===0&&D.tb.gate)gateSay(X,'grew',n,c);if(has(s,l,'overload'))for(const t of c.tr)if(t[0]==='overload')pot(1-s,t[1],'burn',{s,l,q:1});
    if(why!=='symb')for(let j=0;j<3;j++)if(j!==l&&(has(s,j,'symb')||has(s,j,'symb2'))){const all=has(s,j,'symb2'),h=all?n:Math.round(n/50)*25;if(h>0){say('trick',{s,l:j,k:all?'symb2':'symb',id:A[s].row[j].id});gain(s,j,h,'symb')}}};
  const lose=(s,l,n,from,why)=>{const c=A[s].row[l];if(!c||n<=0||D.over!=null)return 0;if(from!==s&&safe(s,l)){say('safe',{s,l,id:c.id});return 0}
    if(from!==s&&heart(A[s],'stone')){n-=ARMOUR;if(n<=0){say('armour',{s,l,id:c.id});return 0}}
    const d=Math.min(n,c.pow);c.pow-=d;say('pow',{s,l,id:c.id,d:-d,v:c.pow,why});if(from!==s){wk(from,'shrink',d);bk(from,'shrink',d)}if(c.pow<=0)splat(s,l,from,why);if(from===0&&s===1&&D.tb.gate)gateSay(X,'shrink',d);if(has(1-s,l,'bite')&&D.over==null){const b=A[1-s].row[l];say('trick',{s:1-s,l,k:'bite',id:b.id});gain(1-s,l,d,'bite')}return d};
  const pot=(s,n,why,from)=>{ // the pot of side s loses n; hits can be softened, tricks not
    if(D.over!=null)return;const S=A[s];
    // a beast's core: in some hunts nothing hurts it, in others only what hits the right lane
    if(s===1&&(why==='hit'||why==='burn'||why==='glow')&&(S.md.none||why==='hit'&&(S.md.nohit||from&&D.tb.only&&!D.tb.only.includes(from.l)))){if(n>0&&why==='hit')say('crust',{s,d:n,miss:S.md.none||S.md.nohit?1:2});return}
    if(S.f.safe&&why!=='price'){if(n>0)say('crust',{s,d:n});return}if((why==='hit'||why==='burn')&&A[1-s].f.dbl)n*=2;if(why==='hit'){let g=(S.f.nougat||0)+(S.md.guard||0)+(S.md.apGuard&&S.row.some(bears)?S.md.apGuard:0)+bo(S,'stone');for(let l=0;l<3;l++)if(has(s,l,'guard'))for(const t of S.row[l].tr)if(t[0]==='guard')g+=t[1];
      if(g>0){const m=Math.max(0,n-g);if(m<n)say('guard',{s,d:n-m});n=m}if(S.md.crust&&n<S.md.crust){if(n>0)say('crust',{s,d:n});return}if(S.md.once&&!S.f0){S.f0=1;say('crust',{s,d:n});return}}
    else if(why==='burn'){n+=(A[1-s].md.burn||0)+bo(A[1-s],'ember');if(heart(A[1-s],'ember')&&n>0)A[1-s].ash=(A[1-s].ash||0)+n}
    if(n<=0)return;if(why==='glow')why='burn';if(why==='burn'){wk(1-s,'burn',n);bk(1-s,'burn',n)}else if(why==='hit'&&from){S.f['br'+from.l]=1;bk(1-s,'hits',1,A[1-s].row[from.l])}S.pot-=n;say('pot',{s,d:-n,v:Math.max(0,S.pot),why,from});keep(s);crack(s);if(why==='hit'&&A[1-s].md.leech)heal(1-s,Math.min(A[1-s].md.leech,n));if(over())return;
    if(why==='hit'){S.f.hit=1;for(let l=0;l<3;l++)if(has(s,l,'spite'))for(const t of S.row[l].tr)if(t[0]==='spite'&&D.over==null){say('trick',{s,l,k:'spite',n:t[1],id:S.row[l].id});pot(1-s,t[1],'burn',{s,l})}}};
  // a pot cracks at two thirds and at one third: some clay falls out, so its owner draws one more card
  const crack=s=>{const S=A[s];while(S.pot>0&&(S.cr||0)<2&&S.pot<=S.max*(2-(S.cr||0))/3){S.cr=(S.cr||0)+1;S.extra++;say('crack',{s,n:S.cr})}};
  // once a night the apex that leads throws itself before the core
  const keep=s=>{const S=A[s];if(S.pot>0||!S.save)return;const d=S.save-S.pot;S.pot=S.save;S.save=0;say('save',{s,d,v:S.pot})};
  const heal=(s,n)=>{const S=A[s],d=Math.min(n,S.max-S.pot);if(d<=0||D.over!=null)return;S.pot+=d;say('pot',{s,d,v:S.pot,why:'mend'})};
  const splat=(s,l,by,why)=>{const S=A[s],c=S.row[l];if(!c)return;const q=quiet(s,l);if(!q&&why!=='rule'){const i=c.tr.findIndex(t=>t[0]==='crumble');if(i>=0){const n=c.tr[i][1];say('trick',{s,l,k:'crumble',n,id:c.id});c.tr=c.tr.filter((_,j)=>j!==i);const d=n-c.pow;c.pow=n;say('pow',{s,l,id:c.id,d,v:n,why:'flat'});return}}S.row[l]=null;D.splats++;wk(0,'splat');wk(1,'splat');bk(0,'splat');bk(1,'splat');bk(1-s,'felled');bk(s,'slain',1,c);say('splat',{s,l,id:c.id,why});
    const cards=c.cards.slice();S.lost.push(c);const tohand=k=>{const j=cards.indexOf(k);if(j>=0)cards.splice(j,1);S.hand.push(k);S.extra++;say('tohand',{s,l,c:k})};
    if(c.st.crypt)cards.slice().forEach(tohand);else if(S.md.apBack&&bears(c)&&!c.tr.some(t=>t[0]==='heads2')){const k=cards.find(k=>(k.m||[k.c]).some(p=>BIND[p]));if(k)tohand(k)}
    if(!q)for(const t of c.tr){if(t[0]==='thorns'){if(A[1-s].row[l])say('trick',{s,l,k:'thorns',n:t[1],id:c.id}),lose(1-s,l,t[1],s,'thorns')}
      else if(t[0]==='backfire'){say('trick',{s,l,k:'backfire',n:t[1],id:c.id});pot(1-s,t[1],'burn',{s,l})}
      else if(t[0]==='back'&&!c.st.crypt){const k=cards.find(k=>(k.m||[k.c]).includes('cat'));if(k){say('trick',{s,l,k:'back',id:c.id});tohand(k)}}
      else if(t[0]==='spores'){say('trick',{s,l,k:'spores',n:t[1],id:c.id});(S.plate=S.plate||[0,0,0])[l]+=t[1];say('plate',{s,l,n:S.plate[l]})}
      else if(t[0]==='heads'){say('trick',{s,l,k:'heads',n:t[1],id:c.id});let m=2;for(const j of[l,...LN])if(m&&!S.row[j]){m--;const n={id:uid(),parts:c.parts.slice(),cards:[],pow:t[1],tr:[],fam:c.fam,age:0,fresh:0,mix:[],amber:0,st:{wait:1},sprout:1,copy:1,head:1};S.row[j]=n;say('spawn',{s,l:j,cr:snap(n)})}}
      else if(t[0]==='heads2'){say('trick',{s,l,k:'heads2',n:t[1],id:c.id});for(const j of[l,...LN])if(!S.row[j]){const n={id:uid(),parts:c.parts.slice(),cards:[],pow:t[1],tr:[],fam:c.fam,age:0,fresh:0,mix:[],amber:0,st:{wait:1},sprout:1,copy:1,head:1};S.row[j]=n;say('spawn',{s,l:j,cr:snap(n)})}const k=!c.st.crypt&&cards.find(k=>(k.m||[k.c]).includes('hydra'));if(k)tohand(k)}
      else if(t[0]==='seed'&&!S.row[l]){say('trick',{s,l,k:'seed',n:t[1],id:c.id});const n={id:uid(),parts:['mole'],cards:[],pow:t[1],tr:[],fam:'moss',age:0,fresh:0,mix:[],amber:0,st:{wait:1},sprout:1};S.row[l]=n;say('spawn',{s,l,cr:snap(n)})}}
    S.scrap.push(...cards);if(bo(S,'gloom')&&!c.sprout){say('bonus',{s,k:'gloom'});pot(1-s,bo(S,'gloom'),'burn',{s,l})}if(heart(S,'gloom')&&!c.sprout)S.heir=(S.heir||0)+Math.max(100,down50(c.pow/2));
    for(let j=0;j<3;j++)if(j!==l&&has(s,j,'wail'))for(const t of S.row[j].tr)if(t[0]==='wail'){say('trick',{s,l:j,k:'wail',n:t[1],id:S.row[j].id});gain(s,j,t[1],'wail')}
    if(s===0&&D.rules.includes('moth')){const j=[l,...LN].find(j=>!A[1].row[j]);if(j!=null){const n={id:uid(),parts:['wisp'],cards:[],pow:250,tr:[],fam:'gloom',age:0,fresh:0,mix:[],amber:0,st:{wait:1},sprout:1};A[1].row[j]=n;say('rule',{k:'moth'});say('spawn',{s:1,l:j,cr:snap(n)})}}
    for(const k of D.rules)if(D.over==null&&RULES[k]&&RULES[k].slain)RULES[k].slain(X,s,l,c,why)};
  const bounce=(s,l,from)=>{const S=A[s],c=S.row[l];if(!c)return;if(from!==s&&safe(s,l)){say('safe',{s,l,id:c.id});return}S.row[l]=null;say('leave',{s,l,id:c.id});c.cards.forEach(k=>{S.hand.push(k);say('tohand',{s,l,c:k})})};
  const least=s=>{let b=-1;for(let l=0;l<3;l++)if(A[s].row[l]&&(b<0||A[s].row[l].pow<A[s].row[b].pow))b=l;return b},most=s=>{let b=-1;for(let l=0;l<3;l++)if(A[s].row[l]&&(b<0||A[s].row[l].pow>A[s].row[b].pow))b=l;return b};
  const fetch=(s,i)=>{const S=A[s],c=S.lost[i];if(!c)return;S.lost.splice(i,1);for(const k of c.cards){let j=S.scrap.indexOf(k);if(j>=0)S.scrap.splice(j,1);else{j=S.deck.indexOf(k);if(j<0)continue;S.deck.splice(j,1)}S.hand.push(k);S.extra++;say('tohand',{s,l:-1,c:k});break}};

  const spawn=(s,l,parts,pow,fam,o={})=>{const n={id:uid(),parts:parts.slice(),cards:[],pow,tr:[],fam,age:0,fresh:0,mix:[],amber:0,st:{},sprout:1,copy:1,...o};A[s].row[l]=n;say('spawn',{s,l,cr:snap(n)});return n};
  // a hunt that counts: so many slain, so many slams survived, so much eaten. The core shows how much is left
  const count=(n,why='count')=>{if(D.over!=null)return;const S=A[1],d=Math.min(S.pot,n);if(d<=0)return;S.pot-=d;say('pot',{s:1,d:-d,v:S.pot,why});crack(1);over()};
  const X={D,A,T:D.tb,count,say,gain,lose,splat,pot,heal,bounce,least,most,LN,turn,took,spawn,md:(s,k,n)=>{A[s].md[k]=(A[s].md[k]||0)+n},next:(s,k)=>{(A[s].next=A[s].next||{})[k]=1}};
  // 1. cloths off. Creatures that sit out their first slam
  say('up',{rows:ev?[A[0].row.map(snap),A[1].row.map(snap)]:0});
  for(let s=0;s<2;s++)for(let l=0;l<3;l++){const c=A[s].row[l];if(!c)continue;if(!c.age&&raw(c,'late')){c.st.sit=1}if(c.fresh&&A[s].md.left&&l===0)gain(s,l,A[s].md.left,'glaze');if(c.fresh&&A[s].md.all)gain(s,l,A[s].md.all,'glaze');if(c.fresh&&A[s].md.apCourt&&!c.sprout&&c.parts.some(p=>CR[p]&&CR[p].f===A[s].md.apFam))gain(s,l,A[s].md.apCourt,'glaze');
    if(c.fresh&&!c.sprout&&A[s].wn&&!A[s].wn.on&&WONDERS[A[s].wn.k].by==='clays'){const w=A[s].wn;w.seen=w.seen||[];for(const f of famsOf(c.parts))if(!w.seen.includes(f))w.seen.push(f);w.n=Math.min(6,w.seen.length)}}
  for(let s=0;s<2;s++){wk(s,'mash',A[s].mashed);bk(s,'laid',A[s].played)}
  if(D.rules.length){const need=D.rules.find(k=>k.startsWith('need_')),f=need&&need.slice(5),small=D.rules.includes('small');let told=0;const tell=k=>{if(!told++)say('rule',{k})};
    for(let s=0;s<2;s++)for(let l=0;l<3;l++){const c=A[s].row[l];if(!c||!c.fresh||c.sprout)continue;
      if(need&&s===0&&!famsOf(c.parts).includes(f)){tell(need);splat(0,l,0,'rule')}
      else if(small&&c.pow>SMALL){tell('small');const d=SMALL-c.pow;c.pow=SMALL;say('pow',{s,l,id:c.id,d,v:SMALL,why:'flat'})}}
    if(D.over!=null)return finish()}
  for(let s=0;s<2;s++)if(A[s].plate)for(let l=0;l<3;l++){const c=A[s].row[l],n=A[s].plate[l];if(c&&c.fresh&&n){A[s].plate[l]=0;say('plate',{s,l,n:0});gain(s,l,n,'spores')}}
  for(const k of D.rules)if(RULES[k]&&RULES[k].up)RULES[k].up(X);
  for(let s=0;s<2;s++)if(A[s].md.oak)for(let l=0;l<3;l++)gain(s,l,A[s].md.oak,'wonder');
  if(D.over!=null)return finish();
  // the hearts that work before anything else: what still glows, and what the dead left
  for(let s=0;s<2;s++){const S=A[s];if(S.ash){const n=down50(S.ash/4);S.ash=0;if(n>0){say('bonus',{s,k:'ember',h:1});pot(1-s,n,'glow')}}if(D.over!=null)return finish();if(S.heir){const l=LN.find(l=>S.row[l]&&S.row[l].fresh&&!S.row[l].sprout);if(l!=null){const n=S.heir;S.heir=0;say('bonus',{s,k:'gloom',h:1});gain(s,l,n,'heir')}}}
  for(let s=0;s<2;s++)if(bo(A[s],'moss'))for(let l=0;l<3;l++)gain(s,l,bo(A[s],'moss'),'moss');
  for(let s=0;s<2;s++)if(bo(A[s],'volt'))for(let l=0,H=heart(A[s],'volt');l<3;l++){const c=A[s].row[l];if(c&&c.fresh){const n=(H?A[s].row.filter((q,j)=>j!==l):A[s].row.slice(0,l)).filter(Boolean).length;if(n)gain(s,l,n*bo(A[s],'volt'),'volt')}}
  for(let s=0;s<2;s++)if(bo(A[s],'tide')){const n=bo(A[s],'tide')+(heart(A[s],'tide')?50*(D.round-1):0);for(let l=0;l<3;l++){const c=A[1-s].row[l];if(c&&c.fresh)lose(1-s,l,n,s,'tide')}}
  // 2. tools that move creatures, on every lane, before anything else
  for(let l=0;l<3;l++)for(let s=0;s<2;s++){const t=A[s].tool[l];if(!t)continue;if(t.c==='table'){say('tool',{s,l,k:'table'});wk(s,'tools');turn(A[s].row);say('move',{s,row:A[s].row.map(c=>c&&c.id)})}
    if(t.c==='magnet'){say('tool',{s,l,k:'magnet'});wk(s,'tools');const R=A[1-s].row,m=gap?2-l:(l+1)%3;if((R[l]&&safe(1-s,l))||(R[m]&&safe(1-s,m)))say('safe',{s:1-s,l:R[l]&&safe(1-s,l)?l:m});else{[R[l],R[m]]=[R[m],R[l]];say('move',{s:1-s,row:R.map(c=>c&&c.id)})}}}
  for(let l=0;l<3;l++)for(let s=0;s<2;s++){const c=A[s].row[l];if(!c||!c.fresh||!A[1-s].row[l]||!has(s,l,'leap'))continue;const j=LN.find(j=>!A[s].row[j]&&!A[1-s].row[j]);if(j==null)continue;say('trick',{s,l,k:'leap',id:c.id});A[s].row[l]=null;A[s].row[j]=c;say('shift',{s,l,j,id:c.id})}
  for(let s=0;s<2;s++){const l=LN.find(l=>(has(s,l,'stride')||has(s,l,'stride2'))&&!A[s].row[l].st.wait&&A[1-s].row[l]);if(l==null)continue;const c=A[s].row[l],j=LN.find(j=>!A[s].row[j]&&!A[1-s].row[j]);if(j==null)continue;say('trick',{s,l,k:raw(c,'stride2')?'stride2':'stride',id:c.id});A[s].row[l]=null;A[s].row[j]=c;say('shift',{s,l,j,id:c.id})}
  // 3. lane by lane: tools, then mixes, then tricks
  const ORDER=['dryer','glove','timer','mirror','pick','pin','thumb','can','cutter','sponge','wire','cracker','match','glue','bag','box'];
  for(let l=0;l<3&&D.over==null;l++){
    say('lane',{l});
    const tl=[];for(let s=0;s<2;s++){const t=A[s].tool[l];if(t&&ORDER.includes(t.c))tl.push([ORDER.indexOf(t.c),s,t.c])}tl.sort((a,b)=>a[0]-b[0]);
    for(const[,s,k]of tl){const o=1-s;say('tool',{s,l,k});wk(s,'tools');for(let r=0;r<(A[s].md.tools?2:1);r++){const me=A[s].row[l],op=A[o].row[l];switch(k){
      case'dryer':if(me){me.st.dry=1;gain(s,l,150,'tool')}break;case'glove':A[s].f['wall'+l]=1;break;case'timer':D.twice=D.twice||[];D.twice[l]=1;break;
      case'mirror':if(me){gain(s,l,150,'tool');if(op&&op.tr.length&&me.tr.length<4){const add=op.tr.slice(0,4-me.tr.length);me.tr=me.tr.concat(add);say('copy',{s,l,tr:add,id:me.id})}}break;
      case'pick':if(op){if(safe(o,l))say('safe',{s:o,l,id:op.id});else{op.st.pin=1;say('pin',{s:o,l,id:op.id})}lose(o,l,150,s,'tool')}break;
      case'pin':for(const x of[s,o]){const c=A[x].row[l];if(c&&c.pow!==300&&!(x!==s&&safe(x,l))){const d=300-c.pow;c.pow=300;say('pow',{s:x,l,id:c.id,d,v:300,why:'flat'})}}break;
      case'thumb':gain(s,l,300,'tool');break;case'can':for(let j=0;j<3;j++)gain(s,j,100,'tool');A[s].f.can=(A[s].f.can||0)+1;break;
      case'cutter':if(me){const j=LN.find(j=>!A[s].row[j]);if(j!=null){const n={id:uid(),parts:me.parts.slice(),cards:[],pow:Math.max(50,down50(me.pow/2)),free:me.free,tr:[],fam:me.fam,age:0,fresh:0,mix:[],amber:0,st:{},sprout:1,copy:1};A[s].row[j]=n;say('spawn',{s,l:j,cr:snap(n)})}}break;
      case'sponge':if(op)lose(o,l,450,s,'tool');break;case'wire':if(op)lose(o,l,Math.ceil(op.pow/100)*50,s,'tool');break;case'cracker':A[s].f['bang'+l]=1;break;
      case'match':pot(o,300,'burn',{s,l});break;case'glue':heal(s,600);break;case'bag':A[s].extra+=2;break;case'box':{const L=A[s].lost,j=LN.find(j=>!A[s].row[j]);let i=-1;L.forEach((c,q)=>{if(!c.sprout&&(i<0||partsPow(c.parts)>partsPow(L[i].parts)))i=q});if(i>=0&&j!=null){const c=L.splice(i,1)[0],n={id:uid(),parts:c.parts.slice(),cards:[],pow:Math.max(50,down50(partsPow(c.parts)/2)),tr:[],fam:c.fam,age:0,fresh:0,mix:[],amber:0,st:{},sprout:1,copy:1};A[s].row[j]=n;say('spawn',{s,l:j,cr:snap(n)})}break}}}
      if(D.over!=null)return finish()}
    // mixes set off by this round's mashes
    const mx=[];for(let s=0;s<2;s++){const c=A[s].row[l];if(c)for(const k of c.mix)for(let r=0;r<(A[s].md.mix?2:1);r++)mx.push([s,k,c.id])}
    for(const[s,k,id]of mx){const o=1-s,c=A[s].row[l],op=A[o].row[l];if(!c||c.id!==id)continue;say('mix',{s,l,k});{const w=A[s].wn;if(w&&!w.on&&WONDERS[w.k].by==='mixes'){w.seen=w.seen||[];if(!w.seen.includes(k))w.seen.push(k);w.n=Math.min(WONDERS[w.k].need,w.seen.length)}}switch(k){
      case'moss moss':gain(s,l,350,'mix');break;case'ember ember':pot(o,500,'burn',{s,l});break;case'tide tide':for(let j=0;j<3;j++)lose(o,j,200,s,'mix');break;case'volt volt':for(let j=0;j<3;j++)if(j!==l)gain(s,j,300,'mix');break;
      case'gloom gloom':fetch(s,A[s].lost.length-1);gain(s,l,150,'mix');break;case'sugar sugar':gain(s,l,300,'mix');break;case'stone stone':c.st.nodent=1;gain(s,l,250,'mix');break;
      case'moss ember':pot(o,100*A[s].row.filter(Boolean).length,'burn',{s,l});break;case'moss tide':lose(o,l,150,s,'mix');gain(s,l,100,'mix');break;case'moss volt':if(l<2)gain(s,l+1,300,'mix');else gain(s,l,150,'mix');break;
      case'moss gloom':if(op)lose(o,l,down50(op.pow/4),s,'mix');break;case'moss sugar':heal(s,300);break;case'moss stone':c.amber=3;break;
      case'ember tide':gain(s,l,150,'mix');D.fog=D.fog||[];D.fog[l]=1;say('fog',{l});break;case'ember volt':{const j=[0,1,2].filter(j=>A[o].row[j]);if(j.length)lose(o,j[Math.floor(rnd(D)*j.length)],250,s,'mix');break}
      case'ember gloom':A[s].f['smoke'+l]=1;break;case'ember sugar':if(op){if(!safe(o,l))op.st.caramel=1;lose(o,l,200,s,'mix')}break;case'ember stone':pot(o,150,'burn',{s,l});gain(s,l,100,'mix');break;
      case'tide volt':{const j=most(o);if(j>=0)lose(o,j,250,s,'mix');break}case'tide gloom':lose(o,l,Math.min(400,100*D.splats),s,'mix');break;case'tide sugar':A[s].extra++;break;case'tide stone':for(let j=0;j<3;j++){const q=A[o].row[j];if(q&&q.pow>c.pow)lose(o,j,150,s,'mix')}break;
      case'volt gloom':if(op&&op.pow>c.pow)lose(o,l,300,s,'mix');break;case'volt sugar':gain(s,l,50*Math.floor(rnd(D)*9),'mix');break;
      case'volt stone':{let g=0;for(let j=0;j<3;j++)g+=lose(o,j,75,s,'mix');gain(s,l,g,'mix');break}case'gloom sugar':gain(s,l,lose(o,l,150,s,'mix'),'mix');break;case'gloom stone':c.st.crypt=1;break;case'sugar stone':A[s].f.nougat=(A[s].f.nougat||0)+200;break}
      if(D.over!=null)return finish()}
    // tricks: both creatures' first, then both second ones, and so on. Each pair happens at the same moment
    const times=T[l]==='echo'?2:1;
    for(let r=0;r<times;r++)for(let i=0;i<4;i++){const go=[];
      for(let s=0;s<2;s++){const c=A[s].row[l],at=c&&c.tr[i]&&TRICKS[c.tr[i][0]].at;if(!(at==='slam'&&!c.st.wait||at==='up'&&c.fresh))continue;if(quiet(s,l)){if(!r)say('hushed',{s,l,k:c.tr[i][0],id:c.id});continue}const cd=at==='up'&&(gap?l===2&&has(s,0,'conduct'):l>0&&has(s,l-1,'conduct'));if(cd&&!i)say('trick',{s,l:gap?0:l-1,k:'conduct',id:A[s].row[gap?0:l-1].id});for(let e=0;e<(A[s].md.echo&&l===2?2:1)*(cd?2:1);e++)go.push([s,c.tr[i][0],c.tr[i][1],c,A[1-s].row[l],c.pow,A[1-s].row[l]?A[1-s].row[l].pow:0])}
      for(const[s,k,n,c,op,mine,his]of go){const o=1-s;if(D.over!=null)return finish();const here=A[s].row[l]===c;say('trick',{s,l,k,n,id:c.id});switch(k){
        case'burn':pot(o,n,'burn',{s,l});break;case'rush':if(!op)gain(s,l,n,k);break;case'kindle':if(here)gain(s,l,n*(A[s].row.filter(Boolean).length-1),k);break;
        case'soak':if(op&&A[o].row[l]===op)lose(o,l,n,s,k);break;case'flood':for(let j=0;j<3;j++)lose(o,j,n,s,k);break;
        case'drown':if(op&&A[o].row[l]===op&&op.pow<=n){if(safe(o,l))say('safe',{s:o,l,id:op.id});else splat(o,l,s,'drown')}break;
        case'wash':if(op&&A[o].row[l]===op&&op.pow<=n)bounce(o,l,s);break;case'reflect':if(here&&his>c.pow)gain(s,l,his-c.pow,k);break;
        case'spark':if(l<2)gain(s,l+1,n,k);break;case'zap':{const j=least(o);if(j>=0)lose(o,j,n,s,k);break}case'charge':if(here)gain(s,l,n*A[s].played,k);break;case'lead':if(l===0&&here)gain(s,l,n,k);break;
        case'steal':if(op&&A[o].row[l]===op){const g=lose(o,l,n,s,k);if(here)gain(s,l,g,k)}break;case'feast':if(here)gain(s,l,n*D.splats,k);break;
        case'swap':if(op&&here&&A[o].row[l]===op){if(safe(o,l)){say('safe',{s:o,l,id:op.id});break}const a=c.pow,b=op.pow,d=Math.sign(b-a)*Math.min(Math.abs(b-a),n>1&&D.rv!==2?n:1e9);if(!d)break;c.pow=a+d;op.pow=b-d;say('pow',{s,l,id:c.id,d,v:c.pow,why:'swap'});say('pow',{s:o,l,id:op.id,d:-d,v:op.pow,why:'swap'})}break;
        case'stretch':if(here)gain(s,l,n*LN.filter(j=>!A[s].row[j]).length,k);break;case'share':for(const j of[l-1,l+1])if(j>=0&&j<3)gain(s,j,n,k);break;
        case'layers':if(here)gain(s,l,n*(c.parts.length-1),k);break;case'surprise':if(here)gain(s,l,50*Math.floor(rnd(D)*(n/50+1)),k);break;case'proud':if(!A[s].mashed&&here)gain(s,l,n,k);break;
        case'grow':if(here)gain(s,l,n,k);break;case'tend':for(let j=0;j<3;j++)if(j!==l)gain(s,j,n,k);break;case'mend':heal(s,n);break;
        case'compost':if(here)gain(s,l,n*A[s].scrap.length,k);break;case'bargain':pot(s,n,'price',{s,l});break;
        case'fury':if(here)gain(s,l,n*Math.floor((A[s].max-A[s].pot)/1000),k);break;
        case'rummage':{const q=A[o].scrap.pop();if(q){A[s].hand.push(q);A[s].extra++;say('tohand',{s,l,c:q})}break}
        case'snack':{const q=A[s].deck.pop();if(q){A[s].scrap.push(q);say('eat',{s,l,c:q,id:c.id});if(here)gain(s,l,q.m?q.p:isTool(q)?150:CR[q.c].p,k)}break}
        case'stomp':for(let j=0;j<3;j++){lose(o,j,n,s,k);if(A[s].row[j]&&A[s].row[j]!==c)lose(s,j,n,s,k)}break;
        case'surge':for(let i=0;i<A[s].played&&D.over==null;i++){const j=most(o);if(j>=0)lose(o,j,n,s,k)}break;case'glass':if(op&&op.fresh&&A[o].row[l]===op)lose(o,l,n,s,k);break;
        case'surge2':for(let i=0;i<A[s].played&&D.over==null;i++){const j=most(o);if(j>=0)lose(o,j,n,s,k);else pot(o,n,'burn',{s,l})}break;case'glass2':for(let j=0;j<3;j++){const q=A[o].row[j];if(q&&q.fresh)lose(o,j,n,s,k)}break;case'symb2':for(let j=0;j<3;j++)if(j!==l)gain(s,j,n,k);break;
        case'tyranny2':{let g=0;for(const x of[s,o])for(let j=0;j<3;j++)if(A[x].row[j]&&A[x].row[j]!==c)g+=lose(x,j,n,s,k);if(A[s].row[l]===c)gain(s,l,g,k);break}
        case'tyranny':{let g=0;for(let j=0;j<3;j++)if(A[s].row[j]&&A[s].row[j]!==c)g+=lose(s,j,n,s,k);if(A[s].row[l]===c)gain(s,l,g,k);break}}}}
    if(D.over!=null)return finish();
  }
  // 4. the clash, left to right
  const smoke=(s,l,n)=>{if(!A[s].f['smoke'+l])return n;say('smoke',{s,l});return down50(n/2)};
  const plain=(s,c)=>s===0&&c.parts.length<2&&D.rules.includes('lumps'); // only mashes hit the pot
  const leftover=(s,l,n)=>{let v=n*(has(s,l,'blast')?2:1)*(has(s,l,'stride2')?2:1)*(vaned(D,l,s)?2:1);if(T[l]==='hot')v+=200;v+=A[s].md.hit||0;return v};
  if(D.tb.gate)gateSay(X,'clash');
  for(let s=0;s<2;s++)for(let l=0;l<3;l++)if(A[s].row[l]){wset(s,'size',A[s].row[l].pow);bk(s,'reach',A[s].row[l].pow,A[s].row[l],1)}
  for(let l=0;l<3&&D.over==null;l++)for(let r=0;r<(D.twice&&D.twice[l]?2:1)&&D.over==null;r++){
    const f=s=>{const c=A[s].row[l];return c&&!c.st.sit&&!c.st.wait?c:null},a=f(0),b=f(1);if(!a&&!b)continue;
    // an egg doesn't fight: whoever stands before it breaks as much of it as they have power
    const eg=A[1].row[l];if(eg&&eg.egg){if(a&&!has(0,l,'ghost')){say('smash',{s:0,l,id:a.id,to:eg.id,v:a.pow});lose(1,l,a.pow,0,'egg');if(!A[1].row[l])took[l]=0}continue}
    if(!a||!b||has(0,l,'ghost')||has(1,l,'ghost')){for(const s of[0,1]){const c=s?b:a;if(!c||D.over!=null)continue;if(!a||!b)took[l]=s;const w=A[1-s].f['wall'+l]||(A[1-s].row[l]&&has(1-s,l,'wall')&&!A[1-s].row[l].st.wait);say('hit',{s,l,id:c.id,v:c.pow,ghost:!!(a&&b)});if(plain(s,c))say('crust',{s:1-s,d:c.pow});else if(w)say('wall',{s:1-s,l});else pot(1-s,smoke(1-s,l,leftover(s,l,c.pow)),'hit',{s,l})}continue}
    const flip=T[l]==='upside'?-1:1,diff=(a.pow-b.pow)*flip,gap=Math.abs(diff);
    if(diff===0||(diff<0&&A[0].f['bang'+l])||(diff>0&&A[1].f['bang'+l])){say('clash',{l,win:-1,gap,a:a.pow,b:b.pow,bang:diff!==0});const ra=A[0].row[l],rb=A[1].row[l];ra.st.wait=rb.st.wait=0;splat(0,l,1,'clash');if(A[1].row[l]===rb)splat(1,l,0,'clash');continue}
    const w=diff>0?0:1,x=1-w,W=w?b:a,X_=w?a:b;const wall=A[x].f['wall'+l]||has(x,l,'wall'),clv=has(w,l,'cleave')||has(w,l,'cleave2'),lo=leftover(w,l,clv?W.pow:gap),trp=has(w,l,'trophy2'),trs=(trp||has(w,l,'trophy'))&&X_.tr.length&&W.tr.length<4?X_.tr.filter(t=>t[0]!=='late').slice(0,4-W.tr.length):null,hard=has(w,l,'hard')||has(w,l,'cleave2')||T[l]==='ice'||W.st.nodent||W.st.dry||W.parts.length>1&&heart(A[w],'sugar'),relay=has(w,l,'relay');
    say('clash',{l,win:w,gap,a:a.pow,b:b.pow});took[l]=w;const eats=has(w,l,'swallow'),lost=X_.pow,dent=down50(Math.min(W.pow,X_.pow)/2);
    splat(x,l,w,'clash');if(A[x].row[l]!==X_)bk(w,'kills',1,W);if(clv&&D.over==null)say('trick',{s:w,l,k:raw(W,'cleave2')?'cleave2':'cleave',id:W.id});
    if(trs&&trs.length&&A[w].row[l]===W&&A[x].row[l]!==X_){W.tr=W.tr.concat(trs);say('trick',{s:w,l,k:trp?'trophy2':'trophy',id:W.id});say('copy',{s:w,l,tr:trs,id:W.id})}
    if(trp&&A[w].row[l]===W&&A[x].row[l]!==X_)gain(w,l,Math.max(50,down50(lost/2)),'trophy2');
    if(eats&&A[w].row[l]===W){say('trick',{s:w,l,k:'swallow',id:W.id});gain(w,l,Math.max(50,down50(lost/2)),'swallow')}else if(!hard&&A[w].row[l]===W&&dent>0){const d=Math.min(W.pow-50,A[w].md.tough?down50(dent/2):dent,heart(A[w],'stone')?dent-ARMOUR:1e9);if(d>0){W.pow-=d;say('pow',{s:w,l,id:W.id,d:-d,v:W.pow,why:'dent'})}else if(heart(A[w],'stone'))say('armour',{s:w,l,id:W.id})}else if(hard)say('hard',{s:w,l,id:W.id});
    if(D.over==null){if(plain(w,W))say('crust',{s:x,d:lo});else if(wall)say('wall',{s:x,l});else pot(x,smoke(x,l,lo),'hit',{s:w,l})}
    if(relay&&D.over==null&&l<2&&A[w].row[l+1]){say('trick',{s:w,l,k:'relay',id:W.id});gain(w,l+1,gap,'relay')}
    const j=LN[LN.indexOf(l)+1];if(j!=null&&D.over==null&&A[w].row[l]===W&&!A[w].row[j]&&has(w,l,'sweep')){say('trick',{s:w,l,k:'sweep',id:W.id});A[w].row[l]=null;A[w].row[j]=W;say('shift',{s:w,l,j,id:W.id});break}
  }
  if(D.over!=null)return finish();
  // 5. end of the round
  say('end',{});
  // the otter slips out of whatever it is part of, and takes its own power along
  const slipOut=(s,l)=>{const S=A[s],c=S.row[l],k=c.cards.find(k=>(k.m||[k.c]).some(p=>CR[p].t==='slip'));if(!k)return;const own=k.m||[k.c];say('trick',{s,l,k:'slip',id:c.id});c.cards.splice(c.cards.indexOf(k),1);S.hand.push(k);S.extra++;say('tohand',{s,l,c:k});
    if(!c.cards.length){S.row[l]=null;say('leave',{s,l,id:c.id,q:1});return}for(const p of own){const i=c.parts.lastIndexOf(p);if(i>=0&&c.parts.length>1)c.parts.splice(i,1);const j=c.tr.findIndex(t=>t[0]===CR[p].t);if(j>=0)c.tr.splice(j,1)}c.fam=CR[c.parts[0]]?CR[c.parts[0]].f:c.fam;const d=Math.min(c.pow-50,k.m?k.p:partsPow(own));if(d>0)c.pow-=d;say('shape',{s,l,cr:snap(c)});if(d>0)say('pow',{s,l,id:c.id,d:-d,v:c.pow,why:'flat'})};
  for(let l=0;l<3&&D.over==null;l++)for(let s=0;s<2&&D.over==null;s++){const c=A[s].row[l];if(!c||c.st.wait)continue;const q=quiet(s,l);let out=0;
    if(!q)for(const[k,n]of c.tr){if(D.over!=null)break;if(k==='burnout'){say('trick',{s,l,k,n,id:c.id});lose(s,l,n,s,k)}else if(k==='monument'&&!A[s].f.hit){say('trick',{s,l,k,n,id:c.id});gain(s,l,n,k)}else if(k==='fuse'&&c.age>=1){say('trick',{s,l,k,n,id:c.id});pot(1-s,n,'burn',{s,l});c.tr=c.tr.filter(t=>t[0]!=='fuse')}else if(k==='hatch'&&c.age>=1){say('trick',{s,l,k,n,id:c.id});c.tr=c.tr.filter(t=>t[0]!=='hatch');c.hatched=1;gain(s,l,n,k)}else if(k==='slip')out=1
      else if(k==='melt'||k==='melt2'){const d=down50(c.pow/(k==='melt2'?2:4));if(d>0){say('trick',{s,l,k,id:c.id});pot(1-s,d,'burn',{s,l})}}
      else if(k==='toll'&&c.age>=1){say('trick',{s,l,k,id:c.id});c.tr=c.tr.filter(t=>t[0]!=='toll');for(let j=0;j<3;j++)bounce(1-s,j,s);bk(s,'toll',1,c)}
      else if(k==='toll2'&&c.age%2===1){say('trick',{s,l,k,n,id:c.id});let m=0;for(let j=0;j<3;j++)if(A[1-s].row[j]){bounce(1-s,j,s);if(!A[1-s].row[j])m++}if(m)pot(1-s,n*m,'burn',{s,l})}
      else if(k==='clone'||k==='clone2'){const j=LN.find(j=>!A[s].row[j]);if(j!=null){say('trick',{s,l,k,id:c.id});bk(s,'copies',1,c);const n={id:uid(),parts:c.parts.slice(),free:c.free,cards:[],pow:k==='clone2'?c.pow:Math.max(50,down50(c.pow/2)),tr:[],fam:c.fam,age:0,fresh:0,mix:[],amber:0,st:{wait:1},sprout:1,copy:1};A[s].row[j]=n;say('spawn',{s,l:j,cr:snap(n)})}}}
    if(out&&A[s].row[l]===c&&D.over==null)slipOut(s,l);
    if(A[s].row[l]!==c)continue;if(c.amber>0){c.amber--;gain(s,l,150,'amber')}if(c.st.caramel)lose(s,l,200,1-s,'mix');if(A[s].row[l]!==c)continue;if(T[l]==='puddle')lose(s,l,100,s,'tile');else if(T[l]==='patch')gain(s,l,100,'tile')}
  for(let s=0;s<2;s++)if(heart(A[s],'moss')&&D.over==null){let k=0;for(let l=0;l<3;l++){const c=A[s].row[l],n=c&&!c.st.wait?down50(c.pow/4):0;if(n>0){if(!k++)say('bonus',{s,k:'moss',h:1});gain(s,l,n,'wood')}}}
  for(let s=0;s<2;s++){const n=A[s].f.can||0;for(let i=0;i<n;i++)for(let j=0;j<3;j++)gain(s,j,100,'tool');if(A[s].md.mend)heal(s,A[s].md.mend);if(A[s].md.grow)for(let j=0;j<3;j++)gain(s,j,A[s].md.grow,'glaze')}
  if(D.over==null)for(const k of D.rules)if(D.over==null&&RULES[k]&&RULES[k].end)RULES[k].end(X);
  // the wonders: what this round added, and whatever is finished comes to life
  if(D.over==null)for(let s=0;s<2;s++){const S=A[s];wk(s,'stand',S.row.filter(c=>c&&!c.st.wait).length);wk(s,'held',LN.filter(l=>!S.f['br'+l]).length);const won=took.filter(q=>q===s).length;wk(s,'lanes',won);if(S.wn&&!S.wn.on&&WONDERS[S.wn.k].by==='pair')S.wn.n=won>1?S.wn.n+1:0;if(S.pot<3000)wk(s,'low')}
  for(let s=0;s<2&&D.over==null;s++){const w=A[s].wn;if(!w||w.on)continue;const K=WONDERS[w.k];if(w.n!==wn0[s])say('wn',{s,k:w.k,n:w.n,d:w.n-wn0[s]});if(w.n>=K.need){w.on=1;say('wonder',{s,k:w.k});K.go(X,s)}}
  // the chains: what this round broke, and whoever is out of them
  function burst_(s,k,l){const M=A[s].md;if(M.apBurn)pot(1-s,M.apBurn,'burn',l==null?undefined:{s,l});if(M.apCopy&&D.over==null){const j=LN.find(j=>!A[s].row[j]);if(j!=null)spawn(s,j,[k],CR[k].p+freeUp(M),CR[k].f,{free:[k]})}}
  if(D.over==null)for(let s=0;s<2;s++){const S=A[s],P=S.ap;if(!P)continue;for(const c of S.row)if(c&&!c.st.wait){bk(s,'stood',1,c);bk(s,'reach',c.pow,c,1)}
    for(const k in P){const q=P[k],K=BIND[k];if(q.on)continue;if(q.n!==ap0[s][k])say('bind',{s,k,n:q.n,d:q.n-ap0[s][k],of:needs(k,q)});if(q.n<needs(k,q))continue;q.on=1;
      const l=[0,1,2].find(l=>S.row[l]&&!S.row[l].sprout&&S.row[l].parts.includes(k));if(l!=null){const c=setFree(S.row[l],k,S.md);say('free',{s,k,l,cr:snap(c)});say('pow',{s,l,id:c.id,d:freeUp(S.md),v:c.pow,why:'free'});burst_(s,k,l);continue}
      let c=null;for(const L of[S.deck,S.scrap]){const i=L.findIndex(c=>(c.m||[c.c]).includes(k));if(i>=0){c=L.splice(i,1)[0];break}}say('free',{s,k,l:-1,c:c||S.hand.find(c=>!isTool(c)&&(c.m||[c.c]).includes(k)),here:c?0:1});if(c){S.hand.push(c);S.extra++}burst_(s,k)}}
  if(D.over==null&&D.round>=LATE_ROUND){const n=300*(D.round-LATE_ROUND+1);say('dark',{n});A[0].pot-=n;say('pot',{s:0,d:-n,v:Math.max(0,A[0].pot),why:'dark'});keep(0);if(!A[1].md.none){A[1].pot-=n;say('pot',{s:1,d:-n,v:Math.max(0,A[1].pot),why:'dark'})}crack(0);crack(1);over()}
  return finish();
  function finish(){D.twice=null;D.fog=null;for(const S of A){S.tool.forEach((t,l)=>{if(t){S.scrap.push(t);S.tool[l]=null}});for(const c of S.row)if(c){c.age++;c.fresh=0;c.mix=[];c.st={}}}return D}
}
const snap=c=>c&&({id:c.id,parts:c.parts.slice(),pow:c.pow,tr:c.tr.slice(),fam:c.fam,fresh:c.fresh,age:c.age,wear:c.wear,name:c.name,sprout:c.sprout,copy:c.copy,lamb:c.lamb,big:c.big,hatched:c.hatched,egg:c.egg,beast:c.beast,body:c.body,head:c.head,free:c.free});
// Boss rules. The boss is always side 1
const SMALL=500;
const RULES={
 sprawl:{n:'Overgrown',d:'At the end of every round, the rival’s creatures gain 100.',end:X=>{X.say('rule',{k:'sprawl'});for(let l=0;l<3;l++)X.gain(1,l,100,'rule')}},
 drain:{n:'Undertow',d:'At the end of every round, the smallest creature in the arena is dragged under.',end:X=>{const a=X.least(0),b=X.least(1);if(a<0&&b<0)return;const s=a<0?1:b<0?0:X.A[0].row[a].pow<=X.A[1].row[b].pow?0:1,l=s?b:a;X.say('rule',{k:'drain'});X.splat(s,l,s,'drain')}},
 batter:{n:'Grown together',d:'The rival’s creatures come as grafts and gain 150 more when grafted again.'},
 oven:{n:'Furnace doors',d:'After every third round the furnace opens: every creature in the arena loses half its power.',end:X=>{if(X.D.round%3)return;X.say('rule',{k:'oven'});for(let l=0;l<3;l++)for(const s of[0,1]){const c=X.A[s].row[l];if(c)X.lose(s,l,down50(c.pow/2),s,'rule')}}},
 storm:{n:'Lightning rod',d:'At the end of every round, lightning takes 300 from the biggest creature in the arena.',end:X=>{const a=X.most(0),b=X.most(1);if(a<0&&b<0)return;const s=a<0?1:b<0?0:X.A[0].row[a].pow>=X.A[1].row[b].pow?0:1;X.say('rule',{k:'storm'});X.lose(s,s?b:a,300,s,'rule')}},
 keystone:{n:'Bulwark plate',d:'The rival’s core only feels hits of 400 or more.'},
 moth:{n:'Restless dead',d:'When one of your creatures is slain, a ghost of 250 rises on the rival’s side, if there’s room.'},
 wheel:{n:'The ring turns',d:'After every round, your creatures move one altar to the right.',end:X=>{X.say('rule',{k:'wheel'});X.turn(X.A[0].row);X.say('move',{s:0,row:X.A[0].row.map(c=>c&&c.id)})}},
 hands:{n:'The Hands copy',d:'At the end of every round, the rival copies your biggest creature at half its size, if there’s room.',end:X=>{const a=X.most(0);if(a<0)return;const j=X.LN.find(j=>!X.A[1].row[j]);if(j==null)return;const c=X.A[0].row[a],n={id:uid(),parts:c.parts.slice(),cards:[],pow:Math.max(50,down50(c.pow/2)),tr:[],fam:c.fam,age:0,fresh:0,mix:[],amber:0,st:{},sprout:1,copy:1};X.A[1].row[j]=n;X.say('rule',{k:'hands'});X.say('spawn',{s:1,l:j,cr:snap(n)})}},
};
const cloneCr=c=>c&&({...c,st:{...c.st}});
const cloneTb=t=>{const o={};for(const k in t)o[k]=t[k]&&typeof t[k]==='object'?Array.isArray(t[k])?t[k].slice():{...t[k]}:t[k];return o};
function cloneDuel(D){return{rs:D.rs,round:D.round,tiles:D.tiles,rules:D.rules,blind:D.blind,splats:D.splats,over:D.over,ta:D.ta,post:D.post,rv:D.rv,tb:cloneTb(D.tb),side:D.side.map(S=>({...S,deck:S.deck.slice(),hand:S.hand.slice(),row:S.row.map(cloneCr),tool:S.tool.slice(),scrap:S.scrap.slice(),lost:S.lost.slice(),f:{...S.f},next:S.next?{...S.next}:null,md:{...S.md},plate:S.plate?S.plate.slice():[0,0,0],wn:S.wn?{...S.wn,seen:S.wn.seen&&S.wn.seen.slice()}:null,ap:S.ap?Object.fromEntries(Object.entries(S.ap).map(([k,q])=>[k,{...q}])):null}))}}
