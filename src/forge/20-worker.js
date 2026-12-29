// The part that only runs inside the page's workers: forges creatures that don't exist yet, one picture at a time. The page says which.
if(typeof WorkerGlobalScope!=='undefined'&&typeof self!=='undefined'&&typeof module==='undefined'){
  let mod=null,st=null,cap=0;const LITE={aa:.30,lite:1,shade:10};
  const studio=N=>{if(!st||N*N>cap){cap=Math.max(N*N,256*256);st=new Studio(new WebAssembly.Instance(mod,{}).exports,cap)}return st};
  const draw=j=>{try{const op={wear:j.wear,tokens:j.tokens},s=studio(j.N);let v=j.view,f=null;
      if(!v){f=figure(j.parts,'i0',op);v=s.fit(j.one?[f.S]:[f.S,figure(j.parts,'hit',op).S],f.view,{pad:.09})}
      const px=s.shoot((j.fr==='i0'&&f||figure(j.parts,j.fr,op)).S,{...v,...LITE},j.N,j.N),g=s.relief(j.N/2);postMessage({id:j.id,px:px.buffer,g:g.buffer,view:v},[px.buffer,g.buffer])}
    catch(e){postMessage({id:j.id,err:String(e&&e.message||e)})}};
  self.onmessage=e=>{const m=e.data;if(m.wasm)WebAssembly.compile(m.wasm).then(x=>{mod=x;studio(256);postMessage({ready:1})}).catch(e=>postMessage({fail:String(e&&e.message||e)}));else draw(m)};
}
