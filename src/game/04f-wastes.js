// ---------- the way: a landscape for every region, and what lies beside the road ----------
// Places in shares of the picture's width: x from the left, y from the bottom (0 to 2). The same numbers paint the landscape (tools/wastes.py)
// and put the stops on it, so change them together with the picture. r: the rivals in order, h: three hunts, v: the vault, l: the lair.
// g: an old gate, off every road, and the stop you leave the road at (04h-gates.js).
// e: the roads, "from to bend"; a road made of right angles (sq) goes up first, or sideways first when its number is negative.
const WAY_H=2,WAY={
 sill:{r:[[.40,.30],[.66,.72],[.33,1.12],[.57,1.62]],h:[[.83,.36],[.15,.70],[.85,1.32]],v:[.13,1.07],l:[.17,1.56],g:[.87,1.71,'h2',-.04],e:'s r0 .05|r0 r1 -.05|r1 r2 .05|r2 r3 -.06|r3 x .02|r0 h0 -.04|r1 h1 .05|h1 v .03|r2 h2 .06|r3 l -.05'},
 sink:{r:[[.66,.30],[.32,.68],[.68,1.08],[.40,1.62]],h:[[.18,.30],[.86,.70],[.14,1.16]],v:[.88,1.42],l:[.80,1.78],g:[.13,1.49,'h2',.03],e:'s r0 -.04|r0 r1 .03|r1 r2 -.03|r2 r3 .04|r3 x .03|r0 h0 .05|r0 h1 .04|r1 h2 -.04|r2 v .03|r3 l .06'},
 pantry:{r:[[.30,.34],[.70,.62],[.36,1.02],[.52,1.60]],h:[[.80,.24],[.13,.72],[.84,1.14]],v:[.86,1.60],l:[.16,1.50],g:[.575,1.285,'r2',.04],e:'s r0 .06|r0 r1 .06|r1 r2 -.07|r2 r3 .06|r3 x -.02|r0 h0 -.07|r0 h1 .05|r1 h2 -.05|h2 v .04|r2 l .05'},
 kiln:{r:[[.62,.28],[.34,.62],[.66,1.00],[.42,1.52]],h:[[.18,.26],[.86,.64],[.13,.98]],v:[.88,1.36],l:[.80,1.76],g:[.14,1.36,'h2',-.03],e:'s r0 -.03|r0 r1 -.02|r1 r2 .02|r2 r3 -.03|r3 x .05|r0 h0 -.05|r0 h1 .05|r1 h2 -.04|r2 v .05|r3 l -.04'},
 fuse:{r:[[.34,.30],[.68,.66],[.34,1.04],[.62,1.56]],h:[[.82,.26],[.14,.66],[.84,1.10]],v:[.12,1.38],l:[.22,1.76],g:[.87,1.42,'h2',.03],e:'s r0 .03|r0 r1 -.02|r1 r2 .02|r2 r3 -.03|r3 x -.05|r0 h0 -.05|r0 h1 -.05|r1 h2 .04|r2 v .04|r3 l -.05'},
 cellar:{r:[[.62,.32],[.38,.74],[.64,1.14],[.50,1.62]],h:[[.18,.34],[.86,.72],[.14,1.12]],v:[.86,1.50],l:[.16,1.62],g:[.35,1.335,'h2',.02],e:'s r0 1|r0 r1 1|r1 r2 1|r2 r3 1|r3 x 1|r0 h0 -1|r0 h1 -1|r1 h2 -1|r2 v -1|r3 l -1',sq:1},
 attic:{r:[[.36,.32],[.64,.72],[.34,1.14],[.58,1.64]],h:[[.82,.34],[.13,.76],[.86,1.12]],v:[.13,1.50],l:[.86,1.60],g:[.594,1.08,'r1',.04],e:'s r0 .08|r0 r1 -.08|r1 r2 .08|r2 r3 -.08|r3 x .03|r0 h0 -.07|r0 h1 .06|r1 h2 -.06|r2 v .06|r3 l -.06'},
 wheel:{r:[[.26,.52],[.74,.92],[.50,1.52]],h:[[.80,.36],[.15,1.02],[.87,1.36]],v:[.13,1.44],l:[.17,1.82],e:'s r0 .10|r0 r1 -.10|r1 r2 .12|r2 x 0|r0 h0 -.10|r0 h1 .05|r1 h2 .04|h1 v .03|r2 l -.06'},
 yard:{r:[[.58,.30],[.28,.64],[.64,1.04],[.44,1.58]],h:[[.16,.24],[.86,.60],[.14,1.08]],v:[.88,1.34],l:[.84,1.76],e:'s r0 -.05|r0 r1 .06|r1 r2 -.06|r2 r3 .06|r3 x -.04|r0 h0 .05|r0 h1 -.05|r1 h2 -.05|r2 v -.05|r3 l .06'},
 tram:{r:[[.40,.34],[.56,.80],[.42,1.24],[.52,1.68]],h:[[.80,.38],[.15,.74],[.85,1.10]],v:[.13,1.16],l:[.18,1.62],e:'s r0 .02|r0 r1 -.02|r1 r2 .02|r2 r3 -.02|r3 x 0|r0 h0 .02|r1 h1 -.02|r1 h2 .02|r2 v .02|r3 l -.02'},
 market:{r:[[.64,.30],[.34,.62],[.66,.98],[.40,1.54]],h:[[.20,.28],[.88,.64],[.14,1.00]],v:[.88,1.34],l:[.80,1.76],e:'s r0 -.06|r0 r1 .05|r1 r2 -.05|r2 r3 .07|r3 x .05|r0 h0 .05|r0 h1 .04|r1 h2 -.04|r2 v -.04|r3 l .05'},
 works:{r:[[.34,.34],[.66,.76],[.36,1.18],[.50,1.62]],h:[[.82,.34],[.14,.76],[.86,1.18]],v:[.13,1.44],l:[.84,1.62],e:'s r0 1|r0 r1 1|r1 r2 1|r2 r3 1|r3 x 1|r0 h0 -1|r0 h1 1|r1 h2 1|r2 v -1|r3 l -1',sq:1}};
// the stops of a region by name: s and x are where the road comes in and goes out
function wayAt(k,id){const w=WAY[k],n=+id.slice(1);return id==='s'?[.5,0]:id==='x'?[.5,WAY_H]:id==='v'?w.v:id==='l'?w.l:id==='g'?w.g:id[0]==='h'?w.h[n]:w.r[n]}
const wayRoads=k=>WAY[k].e.split('|').map(t=>{const[a,b,q]=t.split(' ');return{a,b,q:+q}});
// the roads and the way through the wild to the old gate
const wayTrails=k=>{const g=WAY[k].g;return g?wayRoads(k).concat({a:g[2],b:'g',q:g[3],wild:1}):wayRoads(k)};
// a stretch of road as a row of points
function wayCurve(k,e){const A=wayAt(k,e.a),B=wayAt(k,e.b),P=[];if(WAY[k].sq&&!e.wild){const m=(A[1]+B[1])/2,c=e.q<0?(Math.abs(A[1]-B[1])<.03?[A,B]:[A,[B[0],A[1]],B]):[A,[A[0],m],[B[0],m],B];for(let i=0;i<c.length-1;i++)for(let j=0;j<8;j++)P.push([mix(c[i][0],c[i+1][0],j/8),mix(c[i][1],c[i+1][1],j/8)]);P.push(B);return P}
  const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;for(let i=0;i<=24;i++){const t=i/24,w=Math.sin(t*Math.PI)*e.q+Math.sin(t*Math.PI*2)*.018*Math.min(1,l/.3);P.push([A[0]+dx*t+nx*w,A[1]+dy*t+ny*w])}return P}
