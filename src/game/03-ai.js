// ---------- the opponent ----------
// Tries every way to put its cards down, plays each against a handful of guesses about the other side, and takes the best.
// What standing creatures are worth at the end of a round, beyond their power
const KEEP={grow:n=>n*1.2,tend:n=>n*1.6,mend:n=>n*.9,burnout:n=>-n*.8,fuse:n=>n*.75,hard:()=>150,wall:()=>140,guard:n=>n*1.4,stubborn:()=>60,hush:()=>90,blast:()=>130,ghost:()=>160,relay:()=>90,thorns:n=>n*.35,backfire:n=>n*.7,back:()=>150,seed:n=>n*.5,wail:n=>n*.5,spite:n=>n*.6,anchor:()=>110,overload:n=>n*1.2,monument:n=>n*1.1,double:()=>60,hatch:n=>n*.55,spores:n=>n*.35,slip:()=>220,bite:()=>60,sweep:()=>90,conduct:()=>90,swallow:()=>150,lamb:()=>50,crumble:()=>140,
 symb:()=>140,toll:()=>260,heads:n=>n*.7,melt:()=>420,cleave:()=>200,nil:()=>60,tyranny:n=>n*.8,stride:()=>220,glass:()=>90,trophy:()=>130,clone:()=>300,
 symb2:n=>n*4,toll2:n=>n*2,heads2:n=>n*1.4,melt2:()=>850,surge2:n=>n*3,cleave2:()=>420,nil2:()=>320,tyranny2:n=>n*4,stride2:()=>520,glass2:n=>n*1.6,trophy2:()=>330,clone2:()=>800};
// how far the chains of an apex are, and what a free one is worth that isn't in the arena yet
const chained=S=>{let v=0;for(const k in S.ap||{}){const q=S.ap[k];v+=q.on?S.row.some(c=>c&&c.parts.includes(k))?0:350:750*Math.pow(q.n/needs(k,q),1.5)}return v};
// how far a wonder is, and what is under way for next round
const wondrous=S=>{let v=0;const w=S.wn;if(w&&!w.on){const K=WONDERS[w.k];v+=K.v*.7*Math.pow(w.n/K.need,1.5)}if(S.next)v+=(S.next.dbl?700:0)+(S.next.safe?700:0);if(S.plate)v+=sum(S.plate)*.5;if(S.ash)v+=S.ash*.22;if(S.heir)v+=S.heir*.7;return v};
function worth(D,s){const S=D.side[s],O=D.side[1-s];if(D.over!=null&&D.over<2)return D.over===s?20000:-20000;let v=(S.pot-O.pot);
  // pots matter more as they empty
  v+=(S.pot<1200?-(1200-S.pot)*.5:0)-(O.pot<1200?-(1200-O.pot)*.5:0);
  for(const x of[s,1-s]){let q=0;for(const c of D.side[x].row)if(c){q+=c.pow*.85;for(const t of c.tr){const k=KEEP[t[0]];if(k)q+=k(t[1])}}q+=Math.min(6,D.side[x].hand.length)*110+D.side[x].extra*420+wondrous(D.side[x])+chained(D.side[x]);v+=x===s?q:-q}
  return v}
const sizeOf=p=>p<450?0:p<800?1:2;
// a guess at what lies under a cloth: same clay, same size
const GUESS={};function guessLump(D,fam,size,had){const k=fam+size;if(!GUESS[k]){GUESS[k]=CK.filter(c=>CR[c].v!==3&&(!fam||CR[c].f===fam)&&sizeOf(CR[c].p)===size);if(!GUESS[k].length)GUESS[k]=CK.filter(c=>CR[c].v!==3&&(!fam||CR[c].f===fam))}
  const c=card(pick(GUESS[k],()=>rnd(D)));return born(c)}
const LUMP=[350,600,1000];
// hides what side s can't see: the other side's fresh creatures and tools become guesses, its hand becomes unknown
function imagine(D,s,sees,plan){const X=cloneDuel(D),O=X.side[1-s];
  if(sees===2)return X; // everything lies open
  if(sees){for(let l=0;l<3;l++){const c=O.row[l];if(c&&c.fresh){const z=D.blind===2?Math.floor(rnd(X)*3):sizeOf(c.pow),g=guessLump(X,D.blind?null:c.fam,z,0);if(D.blind!==2&&c.pow>1400)g.pow=Math.max(1100,LUMP[2]+300*Math.floor(rnd(X)*3));O.row[l]=g}if(O.tool[l])O.tool[l]=rnd(X)<.75?card(pick(['sponge','thumb','wire','match','pick','glove'],()=>rnd(X))):card('can')}}
  else{ // it has yet to choose: give it three cards out of its deck and put them somewhere sensible
    const pool=O.deck.concat(O.hand);for(let i=0;i<HAND+O.extra&&pool.length;i++){const c=pool.splice(Math.floor(rnd(X)*pool.length),1)[0];O.hand=[c];if(rnd(X)<.12)continue;const free=[0,1,2].filter(l=>isTool(c)?!O.tool[l]:!O.row[l]);let l;if(free.length&&rnd(X)<.8){const face=free.filter(l=>X.side[s].row[l]);l=face.length&&rnd(X)<.6?pick(face,()=>rnd(X)):pick(free,()=>rnd(X))}else l=Math.floor(rnd(X)*3);play(X,1-s,0,l)}O.hand=[]}
  return X}
// every way to lay down the hand: a list of [card index, lane] in order
function plans(D,s){const S=D.side[s],H=S.hand,out=[],n=Math.min(H.length,5);
  const rec=(i,acc,row,tool)=>{if(i===n){out.push(acc);return}const c=H[i];rec(i+1,acc,row,tool);
    if(isTool(c)){const T=TOOLS[c.c],seen=c.c==='match'||c.c==='glue'||c.c==='bag'||c.c==='box'||c.c==='can'?1:3;let k=0;for(let l=0;l<3&&k<seen;l++)if(!tool[l]){const t=tool.slice();t[l]=1;rec(i+1,acc.concat([[i,l]]),row,t);k++}}
    else for(let l=0;l<3;l++)rec(i+1,acc.concat([[i,l]]),row,tool)};
  rec(0,[],0,[S.tool[0],S.tool[1],S.tool[2]].map(Boolean));return out}
function doPlan(D,s,plan){const S=D.side[s],cards=plan.map(([i])=>S.hand[i]);
  // creatures first, so tools find something to work on
  const seq=plan.map((p,k)=>[cards[k],p[1]]).sort((a,b)=>(isTool(a[0])?1:0)-(isTool(b[0])?1:0));for(const[c,l]of seq){const i=S.hand.indexOf(c);if(i>=0)play(D,s,i,l)}}
// lv 0 (careless) to 3 (sharp). sees: the other side has already put its cards down (under cloths)
function think(D,s,o={}){const lv=o.lv??2,K=[1,3,6,14][lv],noise=[7000,3200,1000,0][lv],r=()=>rnd(D);
  let P=plans(D,s);if(P.length>o.max)P=shuffle(P,r).slice(0,o.max);
  const worlds=[];for(let i=0;i<K;i++){const X=imagine(D,s,o.sees);X.rs=D.rs+i*7919|0;worlds.push(X)}rnd(D);
  let best=null,bv=-1e9;const all=[];
  for(const p of P){let v=0;for(const w of worlds){const X=cloneDuel(w);X.side[s].hand=D.side[s].hand.slice();doPlan(X,s,p);slam(X,null);v+=worth(X,s)}v/=K;v+=(r()-.5)*2*noise;all.push([v,p]);if(v>bv){bv=v;best=p}}
  return{plan:best,v:bv,all}}
// swap a card when the hand can do little: used by the bot in the long runs and by sharp rivals
function maybeSwap(D,s,lv){const S=D.side[s];if(lv<2||S.swap<1||S.hand.length<3)return false;const tools=S.hand.filter(isTool).length;if(tools>=2){return swapCard(D,s,S.hand.findIndex(isTool))}return false}
// a rival who only fills empty plates: the very first one
function tameTurn(D,s){const S=D.side[s];for(let n=0;n<4&&S.hand.length;n++){const i=S.hand.findIndex(c=>!isTool(c)),fr=[0,1,2].filter(l=>!S.row[l]);if(i<0||!fr.length)break;play(D,s,i,fr[Math.floor(rnd(D)*fr.length)])}S.scrap.push(...S.hand.splice(0));return{plan:[]}}
function aiTurn(D,s,o={}){if(o.tame)return tameTurn(D,s);maybeSwap(D,s,o.lv??2);const t=think(D,s,o);doPlan(D,s,t.plan||[]);return t}
