// The app icon and the start picture: node tools/icon.js  ->  art/icon.png, art/icon_foreground.png, art/splash.png, www/icons/*
const K=require('./clay.js'),st=K.studio(1024*1024),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),root=path.join(__dirname,'..');
const sp=(an,kit,fam)=>({an,kit,fam});const f=K.figure([sp('blob','plain','clay'),sp('bat','soot','ember'),sp('frog','drip','tide')],'i0'),N=1000,v=st.fit([f.S],K.ANIMAL.blob.view),px=st.shoot(f.S,{...v,shade:22},N,N,0,1);const sh=K.sheet(N,N);sh.put(px,N,N,0,0);sh.save('/tmp/icon_fig.png');
fs.mkdirSync(path.join(root,'www/icons'),{recursive:true});fs.mkdirSync(path.join(root,'art'),{recursive:true});
execFileSync('python3',['-c',`
from PIL import Image,ImageDraw,ImageFilter
import math
R=${JSON.stringify(root)};F=Image.open('/tmp/icon_fig.png').convert('RGBA');F=F.crop(F.getbbox())
def bg(w,h,cx,cy):
    im=Image.new('RGB',(w,h));p=im.load();a=(150,96,232);b=(58,32,128)
    s=Image.new('L',(256,256));q=s.load()
    for y in range(256):
        for x in range(256):q[x,y]=int(min(1,math.hypot(x/256-cx,y/256-cy)*1.25)*255)
    s=s.resize((w,h),Image.BICUBIC);im=Image.composite(Image.new('RGB',(w,h),b),Image.new('RGB',(w,h),a),s)
    r=Image.new('L',(w,h),0);d=ImageDraw.Draw(r);X,Y=w*cx,h*cy;L=max(w,h)*1.6
    for i in range(14):
        t=i/14*math.tau+.1;u=math.tau/28*.92;d.polygon([(X,Y),(X+math.cos(t)*L,Y+math.sin(t)*L),(X+math.cos(t+u)*L,Y+math.sin(t+u)*L)],fill=34)
    return Image.composite(Image.new('RGB',(w,h),(255,255,255)),im,r)
def put(im,fig,cx,by,width):
    k=width/fig.width;g=fig.resize((int(width),int(fig.height*k)),Image.LANCZOS);x=int(cx-g.width/2);y=int(by-g.height)
    if im.mode=='RGB':
        s=Image.new('L',im.size,0);ImageDraw.Draw(s).ellipse([cx-width*.40,by-width*.13,cx+width*.42,by+width*.05],fill=120);s=s.filter(ImageFilter.GaussianBlur(width*.03));im.paste((30,8,60),(0,0),s)
    im.paste(g,(x,y),g) if im.mode=='RGB' else im.alpha_composite(g,(x,y))
S=1024;i=bg(S,S,.5,.52);put(i,F,512,905,930);i.save(R+'/art/icon.png')
m=bg(S,S,.5,.52);put(m,F,512,800,700);m.resize((512,512),Image.LANCZOS).save(R+'/www/icons/maskable-512.png')
# rounded for browsers
mask=Image.new('L',(S,S),0);ImageDraw.Draw(mask).rounded_rectangle([0,0,S-1,S-1],220,fill=255);r=i.convert('RGBA');r.putalpha(mask)
for n in(192,512):r.resize((n,n),Image.LANCZOS).save(R+f'/www/icons/icon-{n}.png')
fg=Image.new('RGBA',(S,S),(0,0,0,0));put(fg,F,512,770,640);fg.save(R+'/art/icon_foreground.png');bg(S,S,.5,.52).save(R+'/art/icon_background.png')
s=bg(1600,1600,.5,.55);put(s,F,800,1230,760);l=Image.open(R+'/www/gfx/logo.webp').convert('RGBA');k=900/l.width;l=l.resize((900,int(l.height*k)),Image.LANCZOS);s.paste(l,(350,250),l);s.save(R+'/art/splash.png')
`]);console.log('icons done');
