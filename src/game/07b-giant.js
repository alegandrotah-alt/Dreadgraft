// ---------- the titan of the week ----------
// Three creatures in one, as big as the room. Its pot is far too big for one duel, but whatever you break stays broken until Sunday.
// Break all of it and a bigger one wakes up. Which giants come follows from the date, so everybody meets the same ones.
const GIANT_ROUNDS=8,dayNo_=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)},weekNo=()=>Math.floor((dayNo_()+3)/7); // a week starts on Monday
const giantOn=()=>!!(META&&META.beat&&META.beat.stoker);
const giantSize=n=>({max:Math.min(150000,24000+9000*(n-1)+1000*(n-1)*(n-1)),fist:700+100*Math.min(8,n-1),lv:Math.min(3,1+Math.floor(n/2))});
const GSAY={hi:['The ground shakes. It has seen you.','It has no eyes left. It hears your core.','Cities lie between its toes.','It bends down. The sky goes dark twice.','Something is still burning in its chest.','It has been walking for nine hundred years. Towards you.'],win:['It didn’t notice.','It steps over what’s left of you.','The dust takes an hour to settle.'],lose:['It kneels. The mountains answer.','The light in its chest goes out.','It falls for a very long time.'],sleep:['It turns away into the dust. The crack stays.','The storm closes round it. You’ve left your mark.','It walks on. Slower than it came.']};
const GPAY=[25,35,50,120];
function giantOf(wk,lv){const R=rng32(hash('giant'+wk+'|'+lv)),F=shuffle(FK.slice(),R).slice(0,3),of=f=>shuffle(CB.filter(k=>CR[k].f===f&&!['wash','swap','reflect','late','burnout'].includes(CR[k].t)),R),A=of(F[0]),B=of(F[1]),C=of(F[2]),look=[A[0],B[0],C[0]],z=giantSize(lv);
  const deck=[fired([A[0],B[0]],partsPow([A[0],B[0]])),fired([B[1],C[0]],partsPow([B[1],C[0]]))].concat([A[0],A[1],A[1],A[2],A[2],B[0],B[1],B[2],C[0],C[1],C[1]].map(card),shuffle(TK.filter(k=>!['magnet','glue','box','table'].includes(k)),R).slice(0,2).map(card));
  return{wk,lv,look,name:mashName(look),deck,...z,pot:pick(Object.keys(RIVALS).filter(id=>RIVALS[id].room<8&&id!=='hands'),R),place:ROOMS.find(q=>q.f===F[0]).k,hi:pick(GSAY.hi,R),col:FAMS[F[0]].col}}
// this week's: how much of its pot is left, how often you've tried, which quarters have been paid for
function theGiant(){const wk=weekNo(),o=META.giant;if(!o||o.wk!==wk){const lv=o?Math.max(1,o.lv-1):1;META.giant={wk,lv,hp:giantSize(lv).max,tries:0,paid:0,top:0}}return META.giant}
function giantDuel(o){const s=o.s,q=giantOf(s.wk,s.lv);return{rival:null,who:{parts:q.look},big:1,potOf:q.pot,name:q.name,mode:'giant',last:GIANT_ROUNDS,gcol:q.col,a:{deck:o.deck,pot:10000,md:{},w:o.w},b:{deck:q.deck,pot:s.hp,max:q.max,md:{hand:s.lv>6?0:-1}},tiles:[null,null,null],rules:['colossus'],lv:q.lv,look:q.place,boss:1,hi:q.hi,gfist:q.fist}}
Object.assign(RULES,{colossus:{n:'Fist and crack',town:1,d:`Your hits in the cracked lane count double. After every slam its fist lands on one of your lanes: whatever stands there takes the blow, the rest goes to your core. The more is gone, the harder it hits. After round ${GIANT_ROUNDS} it walks away into the dust.`,
  start:D=>{const S=D.side[1],gone=1-S.pot/S.max,L=[0,1,2],w0=D.tb.weak,f0=D.tb.fist;D.tb.weak=pick(L.filter(l=>l!==w0),()=>rnd(D));const F=shuffle(L.filter(l=>!f0||f0.length>1||l!==f0[0]),()=>rnd(D));D.tb.fist=F.slice(0,gone>=.75?2:1);D.tb.fn=(D.tb.f0||(D.tb.f0=giantFist(S.max)))+Math.floor(gone*4)*150},
  end:X=>{const n=X.T.fn;for(const l of X.T.fist||[]){if(X.D.over!=null)return;const c=X.A[0].row[l];X.say('fist',{l,n});if(!c){X.pot(0,n,'hit',{s:1,l});continue}const p=c.pow,d=X.lose(0,l,n,1,'fist');if(d&&n>p)X.pot(0,n-p,'hit',{s:1,l})}
    if(X.D.over==null&&X.D.round>=GIANT_ROUNDS){X.D.over=2;X.say('over',{win:2})}}}});
// the size of a pot says which giant it is, so a duel needs to know nothing else
const giantFist=max=>{for(let n=1;n<30;n++)if(giantSize(n).max>=max)return giantSize(n).fist;return 1500};
