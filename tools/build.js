// Puts the game together: node tools/build.js  ->  www/index.html (pictures and music stay beside it in www/gfx and www/music)
const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(root,f)),txt=f=>rd(f).toString('utf8');
const ls=(d,re)=>fs.existsSync(path.join(root,d))?fs.readdirSync(path.join(root,d)).filter(f=>re.test(f)).sort():[];
// frame data of the baked pictures
const meta={c:{},r:{},p:{},x:{},t:{}};for(const f of ls('art/meta',/\.json$/)){const o=JSON.parse(txt('art/meta/'+f));if(f.startsWith('creatures'))Object.assign(meta.c,o);else if(f.startsWith('rivals'))Object.assign(meta.r,o);else if(f.startsWith('pots'))Object.assign(meta.p,o);else if(f.startsWith('props'))Object.assign(meta.x,o);else if(f==='tools.json')meta.t=o;else if(f==='things.json')meta.th=o;else if(f==='letters.json')meta.letters=o;else if(f==='thumbs.json')meta.thumbs=o;else if(f==='wonders.json')meta.w=o}
if(fs.existsSync(path.join(root,'www/music/loops.json')))meta.music=JSON.parse(txt('www/music/loops.json'));
// the worker only sculpts figures: scenery and bosses (05*) are baked beforehand
const clay=ls('src/clay',/\.js$/).filter(f=>!f.startsWith('05')).map(f=>txt('src/clay/'+f)).join('\n');
let js=ls('src/game',/\.js$/).map(f=>txt('src/game/'+f)).join('\n');
js=js.replace('/*@@GFX@@*/',()=>JSON.stringify(meta).slice(1,-1)).replace('/*@@WORKER@@*/',()=>`CLAY_SRC=${JSON.stringify(clay).replace(/<\//g,'<\\/')};CLAY_WASM='${rd('src/clay/clay.wasm').toString('base64')}';`);
const no=process.env.BUILD_NUMBER||process.env.GITHUB_RUN_NUMBER||process.env.BUILD_NO||'';js=js.replace("const BUILD_NO='';/*@@BUILD@@*/",`const BUILD_NO='${no}';`);
let css=ls('src/styles',/\.css$/).map(f=>txt('src/styles/'+f)).join('\n');const b64=(f,t)=>`data:${t};base64,${rd(f).toString('base64')}`;
css=css.replace('@@BAGEL@@',b64('src/assets/fonts/bagel.woff2','font/woff2')).replace('@@RUBIK@@',b64('src/assets/fonts/rubik.woff2','font/woff2'));
const vars=ls('www/gfx',/^(u|o)_.*\.webp$/).map(f=>`--${f[0]}-${f.slice(2,-5)}:url(gfx/${f})`).concat('--badges:url(gfx/badges.webp)').join(';');css=`:root{${vars}}\n`+css;
let html=txt('src/app-head.html').replace('/*@@STYLE@@*/',()=>css).replace('/*@@SCRIPT@@*/',()=>js.replace(/<\/script/g,'<\\/script'));
if(!process.argv.includes('--page'))html=html.replace('<!--@@LINKS@@-->','<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icons/icon-192.png">\n<link rel="apple-touch-icon" href="icons/icon-192.png">');else html=html.replace('<!--@@LINKS@@-->\n','');
const out=process.argv.includes('--page')?'dist/index.html':'www/index.html';fs.mkdirSync(path.join(root,path.dirname(out)),{recursive:true});fs.writeFileSync(path.join(root,out),html);
new Function(js.replace(/^/,'return;'));console.log(out,(html.length/1024).toFixed(0)+' KB');
