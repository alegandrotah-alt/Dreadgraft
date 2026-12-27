// The app icon and the start picture: node tools/icon.js  ->  art/icon.png, icon_foreground.png, splash.png, www/icons/*
// A horned skull (THING.emblem) in front of the dead sun.
const K=require('./forge.js'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),root=path.join(__dirname,'..');
const N=1000,st=K.studio(N*N+64),f=K.thing('emblem'),v=st.fit([f.S],f.view,{pad:.04}),sh=K.sheet(N,N);sh.put(st.shoot(f.S,v,N,N,0,1),N,N,0,0);sh.save('/tmp/icon_fig.png');
for(const d of['www/icons','art'])fs.mkdirSync(path.join(root,d),{recursive:true});
execFileSync('python3',['-c',`
import numpy as np,cv2,os
from PIL import Image
R=${JSON.stringify(root)};F=Image.open('/tmp/icon_fig.png').convert('RGBA');F=F.crop(F.getbbox())
def noise(w,h,f,seed):
    r=np.random.default_rng(seed);a=np.zeros((h,w),np.float32);k=1.;t=0
    for i in range(5):
        g=r.random((max(2,int(f*h/w*2**i))+3,max(2,int(f*2**i))+3),np.float32);a+=k*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC);t+=k;k*=.55
    return a/t
def sky(w,h,cx,cy,r): # the dead sun: a black disc, a burning rim, smoke
    y,x=np.mgrid[0:h,0:w].astype(np.float32);X=(x-w*cx);Y=(y-h*cy);d=np.hypot(X,Y)/r;a=np.arctan2(Y,X);n=noise(w,h,5,3);ray=.72+.28*np.sin(a*9+1.3)+.22*np.sin(a*23+.4)
    c=np.exp(-np.maximum(d-1,0)*2.3)*ray*.95+np.exp(-np.maximum(d-1,0)*13)*1.5;c=np.where(d<1,0,c);rim=np.exp(-((d-1.0)/.018)**2)*2.2
    base=np.stack([np.full_like(d,.020),np.full_like(d,.010),np.full_like(d,.022)],-1)+np.stack([.13*n,.018*n,.022*n],-1)*(np.exp(-d*.7)[...,None]*1.6)
    im=base+c[...,None]*np.array([1.0,.17,.030],np.float32)*(.45+.95*n)[...,None]+rim[...,None]*np.array([1.0,.55,.22],np.float32);im=np.where((d<1)[...,None],np.array([.006,.003,.007],np.float32),im)
    im=im*(2.51*im+.03)/(im*(2.43*im+.59)+.14);im=np.clip(im,0,1)**(1/2.2);return Image.fromarray((im*255+.5).astype(np.uint8))
def put(im,cx,by,width):
    k=width/F.width;g=F.resize((int(width),int(F.height*k)),Image.LANCZOS);p=(int(cx-g.width/2),int(by-g.height))
    if im.mode=='RGB':im.paste(g,p,g)
    else:im.alpha_composite(g,p)
S=1024;b=sky(S,S,.5,.46,330);i=b.copy();put(i,512,960,940);i.save(R+'/art/icon.png')
m=sky(S,S,.5,.47,250);put(m,512,800,690);m.resize((512,512),Image.LANCZOS).save(R+'/www/icons/maskable-512.png')
mask=np.zeros((S,S),np.uint8);cv2.rectangle(mask,(220,0),(S-221,S-1),255,-1);cv2.rectangle(mask,(0,220),(S-1,S-221),255,-1)
for q in((220,220),(S-221,220),(220,S-221),(S-221,S-221)):cv2.circle(mask,q,220,255,-1,cv2.LINE_AA)
r=i.convert('RGBA');r.putalpha(Image.fromarray(mask))
for n in(192,512):r.resize((n,n),Image.LANCZOS).save(R+f'/www/icons/icon-{n}.png')
fg=sky(S,S,.5,.485,205);put(fg,512,762,560);fg.save(R+'/art/icon_foreground.png')  # Android's adaptive icon: the whole picture, everything that counts inside the inner circle
s=sky(1600,1600,.5,.56,300);put(s,800,1250,820);l=Image.open(R+'/www/gfx/logo.webp').convert('RGBA');k=980/l.width;l=l.resize((980,int(l.height*k)),Image.LANCZOS);s.paste(l,(310,190),l);s.save(R+'/art/splash.png')
`]);console.log('icons done');
