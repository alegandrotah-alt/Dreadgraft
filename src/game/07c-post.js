// ---------- a duel by post: two players, two phones, no server ----------
// Every message holds the whole duel so far: both decks and what each side laid, round by round. The phone that gets it plays everything again from the start, so nothing can go missing on the way.
// Whoever opens a round lays blind. The other one sees the cloths, answers, slams, and opens the next round: so every message is an answer and an opening.
// Raise POST_V when the rules of a duel change: two different sets of rules can't play each other. A duel only asks for what is in it, so a phone with an older build can still answer an ordinary one:
// 2 are the apexes and the white light of build 10. 3 is the limit on Swap that came after it. A letter goes on to its end by the rules it began with: below 3, Swap still trades everything (D.rv).
// 4 are the chains of the apexes: below it an apex keeps the skill it has, and nothing breaks.
// 5 are skills taught in the long night and the hearts of the bloodlines (t: those that beat in this deck).
// nv in a message says by which version this duel runs: a new phone starts it that way and a new phone goes on with it; an old one drops it or answers with its own, and then both fall back (takePost)
const POST_V=5,hasInk=q=>{const r=q&&readCode('CM1-'+q.d+'-x');return!!r&&r.c.some(c=>c.x&&c.x.length)},hasSwap=q=>{const r=q&&readCode('CM1-'+q.d+'-x');return!!r&&r.c.some(c=>(c.m||[c.c]).some(p=>CR[p]&&CR[p].t==='swap'))};
const bearsApex=q=>!!q&&(q.d.match(/!./g)||[]).some(t=>CA.includes(CX[ALPH.indexOf(t[1])]));
const postV=P=>P.v>=5&&[P.a,P.b].some(q=>q&&(q.t&&q.t.length||hasInk(q)))?5:P.v>=4&&[P.a,P.b].some(bearsApex)?4:P.v>=3&&[P.a,P.b].some(hasSwap)?3:[P.a,P.b].some(q=>q&&(q.l==='me:bone'||bearsApex(q)))?2:1;
const POST_POT=10000,POST_MAX=12;
// what a player did in a round, two or three signs each: p (card, lane) or s (card swapped)
const opOf=(k,i,l)=>k+i.toString(36)+(l==null?'':l);
function doOps(D,s,t){for(let i=0;i<t.length;){const c=parseInt(t[i+1],36);if(t[i]==='s'){if(!swapCard(D,s,c))return false;i+=2}else if(t[i]==='p'){if(!play(D,s,c,+t[i+2]))return false;i+=3}else return false}return true}
const postSide=q=>{const r=readCode('CM1-'+q.d+'-x');return r?{deck:r.c,pot:POST_POT,w:r.w,ht:q.t}:null};
// the table: one special plate somewhere, out of the duel's own number
function postTiles(P){const R=rng32(P.s+5),t=[null,null,null];t[Math.floor(R()*3)]=pick(Object.keys(TILES),R);return t}
function postDuel(P){const a=postSide(P.a),b=postSide(P.b);if(!a||!b)return null;const D=newDuel({seed:P.s,a,b,tiles:postTiles(P)});D.post=P.s>>>0||1;D.rv=Math.max(2,Math.min(P.v,POST_V));D.side.forEach((S,i)=>{S.ix=i;if(D.rv<4)S.ap=null;/* a letter that began by older rules knows no hearts */if(D.rv<5)for(const f in S.bo)S.bo[f]=Math.min(2,S.bo[f])});return D}
const opener=r=>r%2?0:1,fullRounds=P=>P.m.filter(q=>q[0]!=null&&q[1]!=null).length;
// one round of the duel, laid by both
function postRound(D,q,ev){if(!doOps(D,0,q[0])||!doOps(D,1,q[1]))return false;slam(D,ev);return true}
// the duel after n rounds, ready for the next one
function replayPost(P,n){const D=postDuel(P);if(!D)return null;for(let r=0;r<n;r++){if(!postRound(D,P.m[r],null))return null;if(D.over==null)startRound(D);else return r===n-1?D:null}return D}
// the same events, seen from the other side of the table
const flipEv=e=>{const q={...e};if(e.s!=null)q.s=1-e.s;if(e.from&&e.from.s!=null)q.from={...e.from,s:1-e.from.s};if(e.win===0||e.win===1)q.win=1-e.win;if(e.rows)q.rows=[e.rows[1],e.rows[0]];if('a'in e||'b'in e){q.a=e.b;q.b=e.a}return q};
// ---------- as text ----------
async function postText(P){const t=await pack(JSON.stringify({i:P.i,v:postV(P),nv:P.v>=3?P.v:undefined,s:P.s,a:P.a,b:P.b||0,m:P.m}));return`CMP1.${t}.${hash(t).toString(36)}`}
const okPlayer=q=>!!q&&typeof q.d==='string'&&!!postSide(q),cleanP=q=>({n:String(q.n||'A friend').slice(0,14),d:q.d,l:String(q.l||'me').replace(/[^a-z:]/g,'').slice(0,12),p:String(q.p||'me').replace(/[^a-z]/g,'').slice(0,12),...(Array.isArray(q.t)&&q.t.some(f=>FK.includes(f))?{t:q.t.filter(f=>FK.includes(f)).slice(0,7)}:{}),h:(Array.isArray(q.h)?q.h:[]).filter(w=>typeof w==='string'&&/^[a-z]+$/.test(w)).slice(0,3)});
async function readPost(t){const q=String(t||'').replace(/\s+/g,'').match(/CMP1\.([zj][\w-]+)(?:\.([0-9a-z]+))?/);if(!q)return{bad:'There’s no Dreadgraft message in that.'};if(!q[2]||hash(q[1]).toString(36)!==q[2])return{bad:'That message isn’t complete. A piece of it is missing.'};
  let P;try{P=JSON.parse(await unpack(q[1]))}catch(e){return{bad:'That message can’t be read.'}}if(!(P.v>=1&&P.v<=POST_V))return{bad:P.v>POST_V?'Your friend has a newer Dreadgraft. Update yours, then open it again.':'Your friend has an older Dreadgraft. Ask them to update, then start a new duel.'};
  P.v=P.nv>=3?Math.min(P.nv,POST_V):Math.min(P.v,2);delete P.nv;
  if(typeof P.i!=='string'||!/^[a-z0-9]{4,12}$/.test(P.i)||!Array.isArray(P.m)||!okPlayer(P.a)||P.b&&!okPlayer(P.b))return{bad:'That message can’t be read.'};
  P.a=cleanP(P.a);P.b=P.b?cleanP(P.b):null;P.s=P.s>>>0;P.m=P.m.slice(0,40).map(r=>[0,1].map(i=>typeof r[i]==='string'&&/^(p[0-9a-z][0-2]|s[0-9a-z])*$/.test(r[i])?r[i]:null));return{P}}
// does what has come in go on from what is here? 'new' (it does), 'same', 'old' or 'other'
function postFits(mine,its){let more=0,less=0;for(let r=0;r<Math.max(mine.m.length,its.m.length);r++)for(let s=0;s<2;s++){const a=mine.m[r]?mine.m[r][s]:null,b=its.m[r]?its.m[r][s]:null;if(a!=null&&b!=null&&a!==b)return'other';if(a==null&&b!=null)more++;if(a!=null&&b==null)less++}if(mine.b&&its.b&&mine.b.d!==its.b.d||mine.a.d!==its.a.d||mine.s!==its.s)return'other';if(!mine.b&&its.b)more++;return more&&!less?'new':more?'other':less?'old':'same'}
// what a player has to do now: 'answer', 'open', 'wait' or 'over'
function postTurn(P){const n=fullRounds(P);if(P.done)return'over';const r=n+1,o=opener(r),q=P.m[n];if(!P.b)return P.me===0&&(!q||q[0]==null)?'open':'wait';const laid=q&&q[o]!=null;return o===P.me?laid?'wait':'open':laid?'answer':'wait'}
