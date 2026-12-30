// ---------- what is remembered ----------
const SAVE_V=1,NEWS_V=6;let META=null;
const SET={sfx:.8,mus:.6,hap:1,speed:1,calm:0,low:0,fps:0};
const store={get(k){try{return DOM?localStorage.getItem(k):null}catch(e){return null}},set(k,v){try{if(DOM)localStorage.setItem(k,v)}catch(e){}},del(k){try{if(DOM)localStorage.removeItem(k)}catch(e){}}};
function freshMeta(){const own={};many(START).forEach(k=>own[k]=(own[k]||0)+1);return{v:SAVE_V,own,kiln:[],lead:{},freed:{},decks:[{n:'First horrors',c:many(START)}],cur:0,beat:{},shards:0,mixes:{},pot:'me',wear:[],me:{wear:[]},dr:{},kid:1,run:null,duel:null,stats:{duels:0,wins:0,mashes:0,slams:0,best:0},runs:[],best:0,puz:{},tips:{},seenNew:[],born:Date.now(),ghosts:[],vis:null,vn:0,won:0,feats:{},post:[],giant:null,way:{},at:null,res:null,near:{},nbest:null,hearts:{},gates:{},news:NEWS_V}}
// the result that was on the screen when the app went away: only when everything in it still exists
const resOk=q=>{const L=(a,f)=>!a||Array.isArray(a)&&a.every(f),c=k=>!!(CR[k]||TOOLS[k]);return!!q&&typeof q==='object'&&!!q.mode&&(!q.id||!!RIVALS[q.id])&&L(q.pick3,c)&&(!q.gift||c(q.gift))&&(!q.mash||!!q.mash.m&&L(q.mash.m,k=>!!CR[k]))&&L(q.wg,k=>!!WONDERS[k])&&L(q.fts,k=>!!FEATS[k])&&(!q.who||!!q.who.parts&&L(q.who.parts,k=>/^me(:|$)/.test(k)||!!CR[k]))};
// a save made whole: what it lacks is filled in, cards the game doesn't know are dropped
function cleanMeta(m){const M=Object.assign(freshMeta(),m||{});if(m&&m.own&&m.news==null)M.news=0;for(const k of Object.keys(M.own))if(!CR[k]&&!TOOLS[k])delete M.own[k];M.kiln=M.kiln.filter(k=>k.m&&k.m.every(p=>CR[p]));if(M.fl){for(const id in M.fl)if(RIVALS[id]&&!M.dr[id])M.dr[id]=[0,1,3,7][Math.min(3,M.fl[id]|0)];delete M.fl}M.decks.forEach(d=>d.c=d.c.filter(k=>k[0]==='#'?M.kiln.some(q=>'#'+q.id===k):CR[k]||TOOLS[k]));M.decks.forEach(d=>{if(d.w&&!WONDERS[d.w])delete d.w});if(!M.way||typeof M.way!=='object')M.way={};for(const k of CA)if(M.own[k]>1)M.own[k]=1;if(!resOk(M.res))M.res=null;for(const[q,L]of[['hearts',FK],['gates',GTK]]){if(!M[q]||typeof M[q]!=='object'||Array.isArray(M[q]))M[q]={};for(const k in M[q])if(!L.includes(k))delete M[q][k]}cleanNear(M,dayNo());if(M.nbest&&!(M.nbest.won>=0&&Array.isArray(M.nbest.h)))M.nbest=null;return M}
function loadMeta(){let m=null;for(const k of['claymash','claymash-b']){try{const s=store.get(k);if(s){m=JSON.parse(s);if(m&&m.v&&m.own&&m.decks)break;m=null}}catch(e){m=null}}META=cleanMeta(m);
  try{Object.assign(SET,JSON.parse(store.get('claymash-set')||'{}'))}catch(e){}
  // what an older version found out about this phone's speed may no longer hold; what you chose yourself does
  if(SET.lbn!==BUILD_NO){for(const k of['lb','ln','q'])delete SET[k];if(!SET.lqm)delete SET.lq;SET.lbn=BUILD_NO}takeSet(META)}
let saveT=0,saveN=0;function save(now){if(!META||!DOM)return;const go=()=>{saveT=0;META.t=Date.now();META.res=RES&&(SCR==='result'||RES.pick3)?RES:null;const s=JSON.stringify(META);if(typeof CLOUD!=='undefined')CLOUD.dirty=1;store.set(saveN++%2?'claymash-b':'claymash',s);store.set('claymash',s);toVault(s,now)};if(now){clearTimeout(saveT);go()}else if(!saveT)saveT=setTimeout(go,300)}
const saveSet=()=>{store.set('claymash-set',JSON.stringify(SET));if(META){META.set={};for(const k of['sfx','mus','hap','speed','calm','low','fps'])META.set[k]=SET[k];save()}};
// the ones that came with a game count only where nothing has been set yet
function takeSet(m){if(store.get('claymash-set')||!m||!m.set)return;for(const k of['sfx','mus','hap','speed','calm','low','fps'])if(typeof m.set[k]==='number')SET[k]=m.set[k];if(typeof volumes==='function')volumes();if(DOM&&cv){calmly();$('fpsT').hidden=!SET.fps;measure()}}
// cards in a deck are written as names; a fired creature as # and its number
const cardFrom=k=>{if(k[0]==='#'){const q=META.kiln.find(q=>'#'+q.id===k);return q?{m:q.m.slice(),p:q.p,name:q.name,wear:q.wear,kid:q.id,...(q.x&&q.x.length?{x:q.x.map(t=>t.slice())}:{})}:null}return card(k)};
const deckCards=d=>d.c.map(cardFrom).filter(Boolean);
const curDeck=()=>META.decks[META.cur]||META.decks[0];
// the hearts that beat in these cards: found, and twelve cards of their blood
const beating=cards=>{const h=hearts();if(!h.length)return h;const n=clayCount(cards);return h.filter(f=>n[f]>=HEART_AT)};
// claws make room: a sixth relic, then a second apex (CMILES). An apex counts wherever it hides, in a forged creature too
const DECK=15,COPIES=2,toolMax=()=>5+(clawsAll()>=CMILES[0][0]?1:0),mostOf=k=>CA.includes(k)?1:COPIES,apexMax=()=>1+(clawsAll()>=CMILES[1][0]?1:0),isApex=k=>{const c=k[0]==='#'?META.kiln.find(q=>'#'+q.id===k):null;return c?c.m.some(p=>CA.includes(p)):CA.includes(k)},apexIn=L=>L.filter(isApex).length,kilnMax=()=>Math.min(6,1+Object.keys(META.beat).filter(id=>RIVALS[id]&&RIVALS[id].boss).length)+(flames()>=MILES[0][0]?1:0);
// Three kinds of cards have room of their own in a deck: relics, forged creatures and apexes. A forged creature with an apex in it needs both kinds of room
const cardKinds=c=>c.m?c.m.some(p=>CA.includes(p))?['forged','apex']:c.x&&c.m.length<2&&c.kid==null?[]:['forged']:TOOLS[c.c]?['relic']:CA.includes(c.c)?['apex']:[],kindsOf=k=>{const c=cardFrom(k);return c?cardKinds(c):[]};
const KROOM={relic:()=>toolMax(),forged:()=>kilnMax(),apex:()=>apexMax()},ofKind=(L,q)=>L.filter(k=>kindsOf(k).includes(q)).length;
// why a card doesn't fit into a list of cards: '' when it does, else 'copies' (all you have are in), the kind that has no room left, or 'full'
const noRoom=(L,k)=>{if(L.filter(x=>x===k).length>=owned(k))return'copies';for(const q of kindsOf(k))if(ofKind(L,q)>=KROOM[q]())return q;return L.length>=DECK?'full':''};
// the cards that could make room for it: taking one of them out is enough
const makeRoom=(L,k)=>[...new Set(L)].filter(x=>{const M=L.slice();M.splice(M.indexOf(x),1);return !noRoom(M,k)});
function deckOk(d){const c=d.c,n={};let t=0,k=0;for(const x of c){n[x]=(n[x]||0)+1;if(x[0]==='#')k++;else if(TOOLS[x])t++}if(c.length!==DECK)return`${c.length} of ${DECK} cards`;if(t>toolMax())return`${t} relics, ${toolMax()} at most`;const a=apexIn(c);if(a>apexMax())return`${a} apexes, ${apexMax()} at most`;if(k>kilnMax())return`${k} forged, ${kilnMax()} at most`;return''}
// how a deck has done with exactly these cards. Change one and it starts anew; tw and tl go on counting
const deckKey=D=>hash(D.c.slice().sort().join()+'|'+(D.w||'')),deckTally=win=>{const D=curDeck();if(!D)return;const k=deckKey(D),o=D.r||{},r=o.k===k?o:D.r={k,w:0,l:0,tw:o.tw||0,tl:o.tl||0};if(win){r.w++;r.tw++}else{r.l++;r.tl++}},deckRec=D=>D.r&&D.r.k===deckKey(D)&&D.r.w+D.r.l?`${D.r.w} won, ${D.r.l} lost`:'';
const owned=k=>k[0]==='#'?(META.kiln.some(q=>'#'+q.id===k)?1:0):META.own[k]||0;
function gainCard(k){if((META.own[k]||0)>=mostOf(k)){META.shards+=20;return false}if(!META.own[k])META.seenNew.push(k);META.own[k]=(META.own[k]||0)+1;return true}
const roomOpen=i=>i===0||!!META.beat[last(ROOMS[i-1].r)];
const rivalOpen=id=>{const r=RIVALS[id];return roomOpen(r.room)&&(r.no===0||!!META.beat[ROOMS[r.room].r[r.no-1]])};
const nextRival=()=>{for(const R of ROOMS)for(const id of R.r)if(!META.beat[id])return id;return null};
// ---------- wonders you own: each belongs to a rival you've beaten ----------
const holderOf=k=>Object.values(RIVALS).find(r=>r.gw===k),ownW=k=>{if(!wonOn())return false;const r=holderOf(k);return !!(r&&META.beat[r.id])};
const deckW=d=>d&&d.w&&ownW(d.w)?d.w:undefined;
// the one that suits a deck best
function bestW(d,L=WK.filter(ownW)){if(!L.length)return undefined;const C=deckCards(d),n=clayCount(C),t=C.filter(isTool).length,ft=C.filter(c=>c.m).length,tr=k=>C.filter(c=>!isTool(c)&&tricksOf(c).some(q=>q[0]===k)).length,v=k=>{const f=WONDERS[k].f;return f?n[f]+(n[f]>=8?2:0):{chest:t*2.1,paints:FK.filter(f=>n[f]).length*1.5,book:FK.filter(f=>n[f]>1).length*1.7,statue:4+ft*1.2+tr('swirl')+tr('layers'),arch:5.5+tr('flood')+tr('lamb'),candle:4+tr('fury')*1.5+tr('spite'),crown:5}[k]||4};return L.slice().sort((a,b)=>v(b)-v(a))[0]}
