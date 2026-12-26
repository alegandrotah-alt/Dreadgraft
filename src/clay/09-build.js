// Families of clay: a main, b light, c dark, d accent; x y z are for the element's own pieces
const FAM={
 moss:{a:'#54b13d',b:'#cfe7a0',c:'#2c6b35',d:'#8fd14b'},
 ember:{a:'#ee5a2a',b:'#ffcf8a',c:'#8e2430',d:'#ffb02e'},
 tide:{a:'#2d8fe0',b:'#c9efff',c:'#1d4fa0',d:'#5fd6e0'},
 volt:{a:'#ffc51c',b:'#fff1b8',c:'#d9731a',d:'#36d6c3'},
 gloom:{a:'#7b52cf',b:'#cdb4f2',c:'#3a2277',d:'#b7ec3f'},
 sugar:{a:'#ff7fb4',b:'#ffe3ea',c:'#d13c7f',d:'#7fe0c8'},
 stone:{a:'#93a0b2',b:'#dfe4ea',c:'#566076',d:'#e7b45a'},
 gold:{a:'#ffc425',b:'#fff2b8',c:'#c9861c',d:'#ff74b0'},
 clay:{a:'#e8935a',b:'#ffd9b8',c:'#b9603a',d:'#ffc51c'}};
KIT.plain={eye:'big'};
const KITC={ // colours of the element's own pieces, and changes to the family's colours that go with it
 fern:{},thorn:{x:'#6b4a33',y:'#d8d06a',A:'#2f9e6b',C:'#4c3a30'},bark:{x:'#6d4a2c',A:'#8b9a3c',B:'#e3cf94',C:'#59422a',D:'#5fb03c'},bloom:{x:'#ff8fc0',y:'#ffb8d8',z:'#ffd23c',A:'#a3d154',B:'#fff0c2',C:'#3f7d3a',D:'#ff8fc0'},sprout:{x:'#5dc043',y:'#86d84f',z:'#2c6b35',A:'#8a6a4a',B:'#f3b9a2',C:'#5e4632'},moss:{x:'#6cc24a',y:'#e2483a',z:'#f4e6c8',A:'#4f8f5b',B:'#dbe6b4',C:'#345a3c'},
 soot:{x:'#3b3140',gl:'#ffb52e'},kiln:{x:'#a8452f',y:'#6b2b2b',A:'#d8452c',B:'#ffc58a',C:'#7a2030'},flare:{gl:'#ffd23c',A:'#ff7f2a',B:'#ffe3a1',C:'#b8371f'},cinder:{x:'#3d3238',A:'#b9322f',B:'#f0a070',C:'#5a1c26'},candle:{x:'#fff0cf',A:'#ff9a3c',B:'#ffe2b0',C:'#b9441f'},blaze:{y:'#d3222f',A:'#ffb02e',B:'#fff0c2',C:'#e2482a',D:'#ff7a1c'},
 drip:{A:'#2db2d6',B:'#d8f7f2',C:'#1f6fa8'},bubble:{A:'#3b78de',B:'#cfe6ff',C:'#24489c'},kelp:{x:'#2f7a4a',y:'#58b05c',gl:'#ffe14a',A:'#17a08f',B:'#c4f0dc',C:'#0f5f66'},frost:{y:'#ff9a2e',A:'#33609e',B:'#f4fbff',C:'#20406f'},pearl:{A:'#5fb4ee',B:'#ffd6dc',C:'#2f74c4',D:'#ffc2cf'},glass:{gl:'#bff6ff',A:'#5a7ff0',B:'#dfe6ff',C:'#3348b0'},
 zap:{x:'#26304f'},coil:{x:'#e07a3a',A:'#ffb422',B:'#fff0bd',C:'#c0541c',D:'#36d6c3'},storm:{x:'#7f8bb0',A:'#8a94bf',B:'#fff2cf',C:'#4b4f7c',D:'#ffc51c'},bolt:{x:'#ff8a1f',A:'#ffd83c',B:'#fffbe0',C:'#f08a2a'},lamp:{x:'#54442e',y:'#8d97a8',A:'#f0a31e',B:'#ffe6a6',C:'#8a4a1a',D:'#ffd257'},fuse:{x:'#d8493a',y:'#e8d9b8',A:'#2f4c8f',B:'#ffc51c',C:'#ffc51c',D:'#36d6c3'},
 dusk:{x:'#ffe48a',y:'#f2b33c',gl:'#ffe14a',A:'#4d3aa0',C:'#2c1f66'},grave:{x:'#8f8aa8',gl:'#b7ec3f'},bone:{gl:'#ff6b9a',A:'#9a63c9',B:'#e2c8f2',C:'#5a2f86'},mask:{x:'#d9a066',y:'#e2483a',gl:'#b7ec3f',A:'#3c2f73',B:'#8d79c8',C:'#241a4a',D:'#b7ec3f'},veil:{x:'#e9e2ff',y:'#ff9ad0',z:'#ffd23c',A:'#a489ee',B:'#e4d9ff',C:'#7a5fd0'},murk:{x:'#2e2450',gl:'#c8f53c',A:'#6c4bbd',C:'#3a2277'},
 fudge:{x:'#6b3a22',y:'#e2314a',z:'#3f7a35'},gum:{x:'#ff5fae',A:'#ff8cc6',B:'#ffd9ec',C:'#e0428f'},jam:{x:'#c8203f',y:'#e8304a',z:'#4fae3f',A:'#f7a3c4',B:'#fff0f5',C:'#b2467c'},waffle:{x:'#b9702c',y:'#8a4215',z:'#ffe27a',A:'#f59ab8',B:'#ffe6d2',C:'#eab05e',D:'#ffcf7a'},toffee:{x:'#d98a3a',y:'#fff0dc',A:'#c9743f',B:'#ffd9b8',C:'#8f3f4e',D:'#ff7fb4'},sprinkle:{x:'#e7b070',y:'#ff6fae',z:'#5ea8ff',A:'#ffe6f1',B:'#ffc6dd',C:'#f06aa6',D:'#7fd8f0'},
 brick:{x:'#b9533d',y:'#8f3b30',z:'#e4d6c8',A:'#a5938c',B:'#cfc4ba',C:'#6e5f60'},slate:{x:'#4f5d78',y:'#6d7d9a',A:'#8795ab',C:'#4b566c'},flint:{x:'#3c4252',y:'#59617a',gl:'#ffb84a',A:'#8c7466',B:'#e2cdb8',C:'#4a3b38'},chalk:{x:'#ff8fb0',y:'#6fc3f2',z:'#ffd65a',A:'#f4f1e6',B:'#ffffff',C:'#b9c2d0',Y:'#ff9a3c'},marble:{x:'#e9b93c',y:'#ffd873',z:'#8d93a3',A:'#d5d9e0',B:'#ffffff',C:'#8c95ab',D:'#e7b45a'},quartz:{x:'#ff9fd6',y:'#c9a6ff',A:'#9fabc2',B:'#f3c9dc',C:'#6a7490'},
 shroom:{x:'#b25bd6',y:'#fff3da',z:'#f1e2c4',A:'#7f9c45',B:'#e9e6b4',C:'#4f6430',D:'#a8c45c'},stove:{x:'#352c38',y:'#d9b06a',z:'#d8cfd8',gl:'#ffb52e',A:'#cf3f30',B:'#ffb98a',C:'#40303a',D:'#ff8a3a'},anchor:{x:'#36425e',y:'#e8c27a',z:'#e6dcc8',A:'#5f97b8',B:'#e6f1f2',C:'#2f5b7c'},bulb:{x:'#5a5f72',y:'#b9c0cc',A:'#f7c52b',B:'#fff6d2',C:'#b0621c',D:'#f3dc8c'},
 shade:{y:'#ffcf4a',z:'#fff1b0',A:'#5d3f97',B:'#ecdfff',C:'#2a1a4c'},mallow:{x:'#ffb3d1',y:'#fffaf4',z:'#8fdcea',A:'#ffe9f1',B:'#ffd0e1',C:'#ff9ec2'},dolmen:{x:'#929bab',y:'#c5ccd6',A:'#a08a72',B:'#e0d4c2',C:'#5b4f45',D:'#7fa05a'},
 leaf:{x:'#5fb83a',A:'#9bd845',B:'#f6f9c4',C:'#3a8433',D:'#c9ea62'},lichen:{x:'#a9cf94',y:'#ee9a3a',z:'#dcebc2',A:'#a87848',B:'#f0dfbd',C:'#5d3e28',D:'#8fc46a'},coal:{x:'#2c2430',gl:'#ffb52e',A:'#5b3f49',B:'#ff9d52',C:'#33262f',D:'#ff6a22'},pepper:{x:'#3f9a38',y:'#ffd23c',A:'#dd2631',B:'#ffb785',C:'#7d1622',D:'#ffd23c'},
 foam:{x:'#f6fdff',A:'#4f86bd',B:'#eaf7ff',C:'#294d78',D:'#9fe6ee'},salt:{x:'#ffffff',y:'#dfeff7',A:'#82b0cd',B:'#ffffff',C:'#4a7898',D:'#cfeaf5'},cable:{x:'#2b3350',y:'#d3dcea',gl:'#36d6c3',A:'#ffcf1f',B:'#fff4c0',C:'#e07f1c',D:'#ff8a2a'},switch:{x:'#f6f3e8',y:'#cfd6e2',z:'#e2342f',A:'#c3d62c',B:'#fbffd2',C:'#70801a',D:'#eef9ac'},
 latch:{x:'#f0bd3e',y:'#cfd4e2',gl:'#b7ec3f',A:'#8a55c0',B:'#c79af0',C:'#3d3858',D:'#f0bd3e'},moon:{x:'#ffe48a',y:'#fff4c8',gl:'#ffe14a',A:'#727ab2',B:'#e6e9ff',C:'#2c2b58',D:'#ffe48a'},cotton:{x:'#bfe8ff',y:'#fff8ea',A:'#ffa3cf',B:'#ffdcec',C:'#87406c',D:'#bfe8ff'},cocoa:{x:'#75402c',y:'#fffaf4',z:'#ff7fb4',A:'#ffcfa8',B:'#fff1e0',C:'#6a3728',D:'#ff7fb4'},
 fossil:{x:'#fbf2dd',A:'#c79f72',B:'#f1e2c6',C:'#7b5c40',D:'#9a7a55'},gravel:{x:'#a8b2c4',y:'#667089',A:'#808ca3',B:'#c0c9d6',C:'#474f63',D:'#a9b4c6'},
 china:{g:.85,x:'#2f57c4',y:'#ffc93c',A:'#f3f6ff',B:'#ffffff',C:'#3c66d0',D:'#a9c0f5'}};
// ov: colours to knead in from another family
function clays(S,fam,kit,ov={}){const K=KITC[kit]||{},F={...FAM[fam]};for(const k of'abcd')if(K[k.toUpperCase()])F[k]=K[k.toUpperCase()];
  const E=k=>K[k]||F[k],m=ov.mb,mb=m?{mb:m,c2:ov.mixA,seed:ov.seed||0,f:1.35}:{},mb2=m?{mb:m*.8,c2:ov.mixB,seed:(ov.seed||0)+2,f:1.35}:{},gz=K.g?{g:K.g}:{};if(K.g){Object.assign(mb,gz);Object.assign(mb2,gz)}
  return{F,a:S.mat(F.a,mb),b:S.mat(F.b,mb2),c:S.mat(F.c,gz),d:S.mat(F.d,gz),x:S.mat(E('x')||F.c,gz),y:S.mat(K.y||K.Y||F.d),z:S.mat(E('z')||F.b),
   w:S.mat('#fbfaf4',{g:.55,clean:1,soft:.35}),k:S.mat('#17121d',{g:.95,clean:1}),wg:S.mat('#ffffff',{g:.6,e:.35,clean:1}),gl:S.mat(K.gl||'#ffd23c',{e:.75,g:.5,clean:1}),
   t:S.mat('#fff4d8',{g:.4}),r:S.mat('#6a1330',{g:.3}),g:S.mat('#f2607a',{g:.4}),n:S.mat(mixHex(F.c,'#1b1220',.55),{g:.7}),n2:S.mat('#6e4b3a'),o:S.mat('#ff9a2e',{g:.3}),k2:S.mat('#2b2a44',{g:.3}),w2:S.mat('#eaf6ff',{g:.6,e:.08,clean:1}),
   f1:S.mat('#ff7a1c',{e:.55,g:.2,clean:1}),f2:S.mat('#ffdf4a',{e:.85,g:.2,clean:1}),fg:S.mat('#ff8a2a',{e:1,g:.2,clean:1}),fy:S.mat('#ffe04a',{e:.55,g:.3,clean:1}),lt:S.mat('#fff0a8',{e:.8,g:.6,clean:1}),
   wa:S.mat('#8fe0f7',{g:.95,e:.10,clean:1,soft:.7}),ic:S.mat('#d8f4ff',{g:.9,e:.10,clean:1,soft:.6}),gs:S.mat('#9fc4ff',{g:1,e:.08,clean:1,soft:.5}),pe:S.mat('#fff3ee',{g:.9,e:.06,clean:1,soft:.6}),eye:(KIT[kit]||{}).eye||'round'}}
const SLOTS=['skin','back','tail','top','neck','mouth'];
// parts: [{an, kit, fam}], the first is the one that was on the table
function figure(parts,poseName,opt={}){
  const S=new Clay(),o=pose(poseName),p0=parts[0],A=ANIMAL[p0.an],last=parts[parts.length-1];
  const famOf=p=>{const K=KITC[p.kit]||{};return{a:K.A||FAM[p.fam].a,b:K.B||FAM[p.fam].b}};
  const mix=parts.length>1?{mb:Math.min(.52,.26+.13*parts.length),mixA:famOf(last).a,mixB:famOf(last).b,seed:(hash(parts.map(p=>p.an+p.kit).join())%97)/9}:{};
  const M0=clays(S,p0.fam,p0.kit,mix);M0.eye=(KIT[last.kit]||{}).eye||M0.eye;
  if(parts.length>1&&KITC[last.kit]&&KITC[last.kit].gl)M0.gl=S.mat(KITC[last.kit].gl,{e:.75,g:.5,clean:1});
  const a=A.build(S,o,M0);a.yaw=A.view.yaw||VIEW.yaw;const Ms=parts.map((p,i)=>i?clays(S,p.fam,p.kit):clays(S,p0.fam,p0.kit));
  const HATS=['tophat','crown','chef','party','beret','flower'],hat=(opt.wear||[]).some(w=>HATS.includes(w));
  for(const s of SLOTS){let w=-1;if(s==='top'&&hat&&!['fudge','veil','murk','jam','kelp','moss'].includes(last.kit))continue;parts.forEach((p,i)=>{if(KIT[p.kit]&&KIT[p.kit][s])w=i});if(w<0)continue;KIT[parts[w].kit][s](S,a,Ms[w],o)}
  parts.forEach((p,i)=>{if(i&&ANIMAL[p.an].token&&p.an!==p0.an)ANIMAL[p.an].token(S,a,o,Ms[i])});
  (opt.tokens||[]).forEach(p=>ANIMAL[p.an].token&&ANIMAL[p.an].token(S,a,o,clays(S,p.fam,p.kit)));
  (opt.wear||[]).forEach(w=>WEAR[w]&&WEAR[w](S,a,(h,p)=>S.mat(h,p)));
  return{S,view:A.view,a}}
if(typeof module!=='undefined')module.exports={thing,THING,POTS,WEAR,Clay,Studio,figure,FAM,KIT,ANIMAL,VIEW,pose,clays,hash,rng32,mixHex,rgb,scatter};
