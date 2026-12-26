// The part that only runs inside the page's worker: sculpts creatures that don't exist yet.
if(typeof WorkerGlobalScope!=='undefined'&&typeof self!=='undefined'&&typeof module==='undefined'){
  let st=null,queue=[],busy=false;
  const run=()=>{if(busy||!queue.length)return;busy=true;const j=queue.shift();
    try{const figs=j.frames.map(f=>figure(j.parts,f,{wear:j.wear,tokens:j.tokens}));if(!j.view){const h=figure(j.parts,'hit',{wear:j.wear,tokens:j.tokens});j.view=st.fit([figs[0].S,h.S],figs[0].view)}
      const v=j.view;postMessage({id:j.id,view:{gx:v.gx,gy:v.gy,u:v.u},N:j.N});
      let i=0;const next=()=>{if(i>=figs.length){busy=false;setTimeout(run,0);return}const px=st.shoot(figs[i].S,v,j.N,j.N,i,0);postMessage({id:j.id,i:j.at[i],px:px.buffer,last:i===figs.length-1},[px.buffer]);i++;
        // a figure someone is waiting for goes first
        if(queue.length&&i<figs.length&&queue.some(q=>q.now&&!j.now)){queue.push({...j,view:v,frames:j.frames.slice(i),at:j.at.slice(i)});busy=false;setTimeout(run,0);return}
        setTimeout(next,0)};next()}
    catch(e){postMessage({id:j.id,err:String(e&&e.message||e)});busy=false;setTimeout(run,0)}};
  self.onmessage=e=>{const m=e.data;if(m.wasm){WebAssembly.instantiate(m.wasm,{}).then(r=>{st=new Studio(r.instance.exports,640*640);postMessage({ready:1});run()}).catch(e=>postMessage({fail:String(e&&e.message||e)}));return}
    if(m.drop){queue=queue.filter(q=>q.id!==m.drop);return}if(m.now)queue.unshift(m);else queue.push(m);if(st)run()};
}
