// node side of the forge: joins src/forge/*.js, loads the wasm, helps write pictures and letters
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const dir=path.join(__dirname,'../src/forge');
const code=fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&!f.startsWith('20')).sort().map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n');
const mod={exports:{}};new Function('module',code+'\nmodule.exports={Forge,Studio,FAM,hides,pose,VIEW,rng32,hash,mixHex,eul,along,mm,horn,spike,both,round,skull_,MON,THING,thing,figure};')(mod);
const K=mod.exports;
K.studio=(px=1024*1024)=>new K.Studio(new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(path.join(dir,'forge.wasm'))),{}).exports,px);
K.sheet=(w,h)=>{const b=Buffer.alloc(w*h*4);return{w,h,b,put(px,pw,ph,x0,y0){for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){const X=x0+x,Y=y0+y;if(X<0||Y<0||X>=w||Y>=h)continue;const s=(y*pw+x)*4,d=(Y*w+X)*4,a=px[s+3]/255;if(a<=0)continue;const da=b[d+3]/255,oa=a+da*(1-a);for(let i=0;i<3;i++)b[d+i]=Math.round((px[s+i]*a+b[d+i]*da*(1-a))/oa);b[d+3]=Math.round(oa*255)}},
  save(file,q){const r=file+'.rgba';fs.writeFileSync(r,b);execFileSync('python3',['-c',`from PIL import Image;im=Image.frombytes('RGBA',(${w},${h}),open(${JSON.stringify(r)},'rb').read());im.save(${JSON.stringify(file)}${q?`,quality=${q},method=6`:''})`]);fs.unlinkSync(r)}}};
// letters out of a font file, as a distance picture (tools/glyphs.py). FONT names a file in art/type
K.glyphs=(st,text,font='gothic')=>{const f='/tmp/gl_'+font+Buffer.from(text).toString('hex')+'.bin';if(!fs.existsSync(f))execFileSync('python3',[path.join(__dirname,'glyphs.py'),path.join(__dirname,'../art/type/'+font+'.ttf'),f,text]);const a=new Float32Array(fs.readFileSync(f).buffer.slice(0)),w=a[0],h=a[1],p=st.x.glyph(w,h);new Float32Array(st.x.memory.buffer,p,w*h).set(a.subarray(2));return{w,h}};
// the slow part of baking, done by the same code built for this machine (tools/forge_native.c); without a compiler everything goes through the browser's version
K.native=st=>{const cp=require('child_process'),execSync=cp.execSync,bin='/tmp/forge_native',src=path.join(__dirname,'forge_native.c'),c=path.join(dir,'forge.c');try{const t=f=>fs.existsSync(f)?fs.statSync(f).mtimeMs:0;if(t(bin)<Math.max(t(src),t(c)))execSync(`gcc -O3 -march=native -ffast-math -o ${bin}.${process.pid} ${src} -lm -lpthread && mv ${bin}.${process.pid} ${bin}`)}catch(e){return st}
  const slow=st.fine.bind(st),gl=K.glyphs;let G=null;K.glyphs=(...a)=>{const r=gl(...a);const f='/tmp/gl_'+(a[2]||'gothic')+Buffer.from(a[1]).toString('hex')+'.bin';const q=new Float32Array(fs.readFileSync(f).buffer.slice(0));G={w:q[0],h:q[1],a:q.subarray(2)};return r};
  st.fine=(S,v,w,h,sharp=45)=>{const x=st.x,keep=st.x.prep;x.prep===keep;const parts=[],F=(p,n)=>Buffer.from(x.memory.buffer.slice(p,p+n*4)),n=S.q.length,m=S.m.length,o=Math.min(24,S.pr.length),l=Math.min(12,S.l.length),word=S.q.some(q=>q[0]===11)&&G;st.only=1;st.load(S,{...v,aa:v.aa??9},w*2,h*2);st.only=0;
    const hd=Buffer.from(new Int32Array([n,m,o,l,w*2,h*2,sharp,word?G.w:0,word?G.h:0]).buffer);parts.push(hd,F(x.prims(),n*28),F(x.mats(),m*24),F(x.prof(),o*34),F(x.lamps(),l*8),F(x.cam(),80));if(word)parts.push(Buffer.from(G.a.buffer,G.a.byteOffset,G.w*G.h*4));
    const r=cp.spawnSync(bin,[String(w*h*4+4096)],{input:Buffer.concat(parts),maxBuffer:1<<28});if(r.status!==0||r.stdout.length!==w*h*4)return slow(S,v,w,h,sharp);return new Uint8ClampedArray(r.stdout)};return st};
module.exports=K;
