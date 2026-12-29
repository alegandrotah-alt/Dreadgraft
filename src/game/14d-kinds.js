// ---------- what kind of card it is, and how many of them fit ----------
// Four kinds: a creature, a relic, a forged creature, an apex. Each has its own metal, its own sign and its own room in a deck (KROOM in 05-save.js).
// One drawing serves the page (ICO) and the canvas (drawSign), so the sign on a card is the sign on its counter.
const SIGN={
 relic:'M2.600 1.200c.7 5.900 4.700 9.300 9.400 9.300s8.700-3.400 9.400-9.300h-3c-.7 3.900-3.200 6.300-6.400 6.300S6.300 5.100 5.600 1.200zM12 9.800l7 6.500-7 7.200-7-7.200zm0 3.500-3.300 3 3.300 3.500 3.300-3.500z',
 forged:'M3 21V11a9 9 0 0 1 18 0v10zM12 19.500c3 0 4.600-1.900 4.600-4.300 0-2.500-2-3.600-2.700-5.900-2.700 1.500-2.300 3.400-2.300 3.400s-1-.5-1-1.700c-2 1-3.200 2.600-3.200 4.300 0 2.400 1.700 4.200 4.600 4.200z',
 apex:'M4.300 21.500h15.400L22.600 5.200c-1.300 3.700-3.100 5.600-5.600 6.300C14.700 9.300 13 6 12 1.500 11 6 9.300 9.300 7 11.500 4.500 10.800 2.700 8.900 1.400 5.200zM7.400 17c1.300-1.700 2.800-2.500 4.600-2.500s3.300.8 4.600 2.500c-1.300 1.700-2.800 2.500-4.600 2.500S8.700 18.700 7.400 17z',
 beast:'M3.200 2.500c.3 4.200 1.800 6.700 4.600 7.700C6.700 11.500 6.200 13 6.200 14.700c0 4.200 2.500 7.300 5.800 7.300s5.800-3.100 5.800-7.300c0-1.700-.5-3.200-1.600-4.500 2.800-1 4.300-3.500 4.600-7.700-2.300 3-5.200 4.500-8.800 4.500S5.500 5.500 3.200 2.500zM8.300 13l3 1.700-2.500 1.300zm7.400 0-3 1.700 2.500 1.300z'};
for(const k in SIGN)ICO[k]=`<path fill="currentColor" fill-rule="evenodd" d="${SIGN[k]}"/>`;
ICO.look='<path fill="currentColor" fill-rule="evenodd" d="M12 5c4.600 0 8.300 2.500 10.800 7-2.500 4.500-6.200 7-10.800 7S3.700 16.500 1.200 12C3.700 7.500 7.400 5 12 5zm0 2.800a4.200 4.200 0 1 0 0 8.400 4.200 4.200 0 0 0 0-8.400zm0 2.300a1.900 1.900 0 1 1 0 3.800 1.900 1.900 0 0 1 0-3.800z"/>';
ICO.book='<path fill="currentColor" fill-rule="evenodd" d="M2 4.500C5.600 3.300 9 3.700 12 5.800c3-2.100 6.400-2.500 10-1.300v15c-3.600-1.100-7-.7-10 1.500-3-2.200-6.400-2.600-10-1.500zm9 3.200C9 6.500 6.700 6.100 4.200 6.500v10.700c2.500-.3 4.800.1 6.800 1.200zm2 10.700c2-1.100 4.300-1.500 6.800-1.200V6.500c-2.500-.4-4.800 0-6.800 1.200z"/>';
const SPATH={};const signPath=k=>SPATH[k]||(SPATH[k]=new Path2D(SIGN[k]));
function drawSign(c,k,x,y,s,col){c.save();c.translate(x-s/2,y-s/2);c.scale(s/24,s/24);c.fillStyle=col;c.fill(signPath(k),'evenodd');c.restore()}
// n: name, many: plural, col: its colour, m: the four tones of its frame, dark to light and back
const KINDS={
 beast:{n:'Creature',many:'Creatures',col:'#c9d2e2',m:['#626877','#2a2d36','#17181e','#4a4f5c']},
 relic:{n:'Relic',many:'Relics',col:'#e6d8b0',m:['#efe2bd','#8d7f5c','#40382a','#c2b38a']},
 forged:{n:'Forged',many:'Forged',col:'#ffb43a',m:['#c79a4a','#6b4a1c','#3a260e','#a87c34']},
 apex:{n:'Apex',many:'Apexes',col:'#ff4d43',m:['#ff6a58','#8a1119','#2f0509','#d0252c']}};
// an eight-sided coin with the sign of a kind on it
function seal(c,k,x,y,r,col){const K=col?{col}:KINDS[k];c.save();c.translate(x,y);const oct=q=>{c.beginPath();for(let i=0;i<8;i++){const a=i*.7854+.3927;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath()};c.fillStyle='rgba(0,0,0,.6)';c.translate(0,r*.14);oct(r*1.10);c.fill();c.translate(0,-r*.14);
 const g=c.createLinearGradient(-r*.6,-r,r*.6,r);g.addColorStop(0,blend(K.col,'#ffffff',.55));g.addColorStop(.5,K.col);g.addColorStop(1,blend(K.col,'#000000',.42));c.fillStyle=g;oct(r);c.fill();c.lineWidth=Math.max(.8,r*.10);c.strokeStyle='rgba(8,6,12,.75)';oct(r*.98);c.stroke();drawSign(c,k,0,-r*.02,r*1.34,'#140a08');c.restore()}
// the horns of an apex: they grow out of the upper corners of its card
function horns(c,w,m){for(const s of[1,-1]){c.save();if(s<0){c.translate(w,0);c.scale(-1,1)}c.fillStyle='rgba(0,0,0,.5)';const p=d=>{c.beginPath();c.moveTo(-w*.012,w*.20+d);c.bezierCurveTo(-w*.075,w*.10+d,-w*.085,-w*.03+d,-w*.045,-w*.145+d);c.bezierCurveTo(w*.005,-w*.055+d,w*.10,-w*.012+d,w*.235,w*.012+d);c.lineTo(w*.12,w*.12+d);c.closePath()};p(w*.03);c.fill();const g=c.createLinearGradient(0,-w*.145,w*.10,w*.16);g.addColorStop(0,'#ffe9dc');g.addColorStop(.30,m[0]);g.addColorStop(.72,m[1]);g.addColorStop(1,m[2]);c.fillStyle=g;p(0);c.fill();c.lineWidth=Math.max(.7,w*.008);c.strokeStyle='rgba(255,220,205,.55)';c.stroke();c.restore()}}
