// The part that only runs inside the page's worker: forges creatures that don't exist yet.
if(typeof WorkerGlobalScope!=='undefined'&&typeof self!=='undefined'&&typeof module==='undefined'){
  let st=null,queue=[],busy=false;const LITE={aa:.42,shade:10};
  const run=()=>{if(busy||!queue.length)return;busy=true;const j=queue.shift(),op={wear:j.wear,tokens:j.tokens};
    try{if(!j.view){const a=figure(j.parts,'i0',op),h=figure(j.parts,'hit',op);j.view=st.fit(j.frames.length>1?[a.S,h.S]:[a.S],a.view,{pad:.09})}
      const v=j.view;postMessage({id:j.id,view:{gx:v.gx,gy:v.gy,u:v.u},N:j.N});
      let i=0;const next=()=>{if(i>=j.frames.length){busy=false;setTimeout(run,0);return}const px=st.shoot(figure(j.parts,j.frames[i],op).S,{...v,...LITE},j.N,j.N);postMessage({id:j.id,i:j.at[i],px:px.buffer,last:i===j.frames.length-1},[px.buffer]);i++;
        // a figure someone is waiting for goes first
        if(queue.length&&i<j.frames.length&&queue.some(q=>q.now&&!j.now)){queue.push({...j,view:v,frames:j.frames.slice(i),at:j.at.slice(i)});busy=false;setTimeout(run,0);return}
        setTimeout(next,0)};next()}
    catch(e){postMessage({id:j.id,err:String(e&&e.message||e)});busy=false;setTimeout(run,0)}};
  self.onmessage=e=>{const m=e.data;if(m.wasm){WebAssembly.instantiate(m.wasm,{}).then(r=>{st=new Studio(r.instance.exports,640*640);postMessage({ready:1});run()}).catch(e=>postMessage({fail:String(e&&e.message||e)}));return}
    if(m.drop){queue=queue.filter(q=>q.id!==m.drop);return}if(m.now)queue.unshift(m);else queue.push(m);if(st)run()};
}
