// node side of the sculptor: joins src/clay/*.js, loads the wasm and helps write pictures
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const dir=path.join(__dirname,'../src/clay');
const code=fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort().map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n');
const mod={exports:{}};new Function('module',code)(mod);
const K=mod.exports;
K.studio=(px=1024*1024)=>new K.Studio(new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(path.join(dir,'clay.wasm'))),{}).exports,px);
K.sheet=(w,h,bg)=>{const b=Buffer.alloc(w*h*4);if(bg)for(let i=0;i<w*h;i++){b[i*4]=bg[0];b[i*4+1]=bg[1];b[i*4+2]=bg[2];b[i*4+3]=bg[3]??255}
  return{w,h,b,put(px,pw,ph,x0,y0){for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){const X=x0+x,Y=y0+y;if(X<0||Y<0||X>=w||Y>=h)continue;const s=(y*pw+x)*4,d=(Y*w+X)*4,a=px[s+3]/255;if(a<=0)continue;const da=b[d+3]/255,oa=a+da*(1-a);for(let i=0;i<3;i++)b[d+i]=Math.round((px[s+i]*a+b[d+i]*da*(1-a))/oa);b[d+3]=Math.round(oa*255)}},
  save(file,q){const r=file+'.rgba';fs.writeFileSync(r,b);execFileSync('python3',['-c',`from PIL import Image;im=Image.frombytes('RGBA',(${w},${h}),open(${JSON.stringify(r)},'rb').read());im.save(${JSON.stringify(file)}${q?`,quality=${q},method=6`:''})`]);fs.unlinkSync(r)}}};
module.exports=K;
// letters: K.word(studio, text, {c colour, ...}) -> a figure; the distance picture is made with tools/glyphs.py
K.glyphs=(st,text,font='/tmp/bagel.ttf')=>{const f='/tmp/gl_'+Buffer.from(text).toString('hex')+'.bin';if(!fs.existsSync(f))execFileSync('python3',[path.join(__dirname,'glyphs.py'),font,f,text]);const a=new Float32Array(fs.readFileSync(f).buffer.slice(0));const w=a[0],h=a[1];const p=st.x.glyph(w,h);new Float32Array(st.x.memory.buffer,p,w*h).set(a.subarray(2));return{w,h}};
