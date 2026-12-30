// ---------- how near it was, and your own ghost ----------
// Somebody you haven't beaten yet: your best try is kept until they fall. b how much of their core it broke (0 to 1), left and max in numbers, h what their core held after every round, n how many tries.
// Everything here is true: a near miss that is made up is noticed, and then nobody believes the bar anymore
const tryKey=o=>{const m=o.mode||'story';return m==='visit'?o.vis&&!o.vis.again?'v'+o.vis.day+'.'+o.vis.i:null:m==='hunt'||m==='lair'||m==='gate'?o.wid?o.wid+(o.wa?'a':''):null:m==='story'&&o.rival?o.rival+(o.fl?':'+o.fl:''):null};
const tryAt=k=>k&&META&&META.near&&META.near[k]||null,tryOf=g=>tryAt(tryKey({...g.o,mode:g.mode}));
// after a slam: what is left of their core (kept with the duel, so closing the app in the middle costs nothing)
function noteRound(g){const D=g.D;if(tryKey({...g.o,mode:g.mode})){D.hs=D.hs||[];D.hs[D.round-1]=Math.max(0,Math.round(D.side[1].pot))}}
// where your best try had their core after as many slams, as a share of all it holds. null when there is nothing to race
const ghostAt=(g,n)=>{const q=tryOf(g),v=q&&q.h&&n>0?q.h[n-1]:null;return v==null||!q.max?null:clamp(v/q.max,0,1)};
// what the page after a duel says about it
function nearEnd(win,g){const o={...g.o,mode:g.mode},k=tryKey(o);if(!k)return null;const P=g.D.side[1],was=tryAt(k),n=(was?was.n:0)+1,u=o.unit>1?o.unit:1,left=win?0:Math.max(0,P.pot),b=clamp(1-left/P.max,0,1);META.near=META.near||{};
  if(win){delete META.near[k];return n>1?{win:1,n}:null}
  if(!was||b>was.b)META.near[k]={b,n,h:(g.D.hs||[]).map(v=>v|0),max:P.max,left};else was.n=n;
  return{k,n,u,b,left,max:P.max,was:was?was.b:null,wl:was?was.left:null}}
// hunters are gone after their night, and nobody races somebody they have beaten
function cleanNear(M,day){const N=M.near;if(!N||typeof N!=='object'){M.near={};return}for(const k in N){const q=N[k];if(!q||!(q.max>0)||!Array.isArray(q.h)||/^v/.test(k)&&day!=null&&+k.slice(1).split('.')[0]<day-1)delete N[k]}}
