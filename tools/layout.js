// The stops and roads of a region as the landscape painter wants them: node tools/layout.js <region>   (y from the top, in widths of the picture)
const g=require('./engine.js')('04g'),k=process.argv[2];
console.log(g(`JSON.stringify((()=>{const k=${JSON.stringify(k)},w=WAY[k],f=v=>+v.toFixed(4),st=[...w.r.map((p,i)=>['r'+i,p,.050]),...w.h.map((p,i)=>['h'+i,p,.042]),['v',w.v,.040],['l',w.l,.050],['s',[.5,0],.001],['x',[.5,WAY_H],.001]];return{h:WAY_H,stops:st.map(([id,p,r])=>({id,x:f(p[0]),y:f(WAY_H-p[1]),r})),roads:wayRoads(k).map(e=>wayCurve(k,e).map(p=>[f(p[0]),f(WAY_H-p[1])]))}})())`));
