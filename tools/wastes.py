# The landscapes of the road: wastes.c draws them, this mixes them: fog in the hollows, haze up the hill, light that blooms.
#   python3 tools/wastes.py [region ...] [--w 1000] [--n 4] [--to folder] [--q 74]
import sys,os,json,math,subprocess,numpy as np,cv2
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');BIN='/tmp/wastes'
def lin(h):
    c=np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255;return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4).astype(np.float32)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def noise(w,h,fx,fy,oct,seed):
    r=np.random.default_rng(seed);a=np.zeros((h,w),np.float32);k=1.;t=0
    for i in range(oct):
        gx,gy=max(2,int(fx*2**i)+3),max(2,int(fy*2**i)+3);g=r.random((gy,gx),np.float32);a+=k*cv2.resize(g,(int(w*gx/(gx-2))+1,int(h*gy/(gy-2))+1),interpolation=cv2.INTER_CUBIC)[:h,:w];t+=k;k*=.52
    a/=t;return np.clip((a-.5)*2.1+.5,0,1)
# fog colour, haze from the top, how much fog, how high it lies, darkness at the sides, exposure
LOOK={'sill':('#4f8a7a','#c4e070',.26,.020,.66,1.0),'sink':('#3a7088','#a8e8ff',.20,.012,.62,.86),'pantry':('#8a4058','#ff8a7a',.22,.018,.62,.74),'kiln':('#7a4a34','#ff9a50',.20,.016,.60,.84),
 'fuse':('#4a5a88','#ffe090',.20,.014,.60,.86),'cellar':('#5a6c84','#cfe4ff',.24,.012,.60,1.0),'attic':('#5a3aa0','#c8a0ff',.10,.010,.45,1.0),'wheel':('#6a2c28','#ffa060',.22,.012,.58,1.0),
 'yard':('#8a7468','#ffc890',.30,.024,.52,1.0),'tram':('#3f7a78','#a8ffe6',.30,.014,.60,1.0),'market':('#6a4068','#ffb890',.24,.014,.60,1.0),'works':('#8aa8cc','#ffffff',.16,.010,.30,.62)}
def curve(a,b,q,wob=.018,n=24):
    dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1;nx,ny=-dy/l,dx/l;P=[]
    for i in range(n+1):
        t=i/n;w=math.sin(t*math.pi)*q+math.sin(t*math.pi*2)*wob*min(1,l/.3);P.append((a[0]+dx*t+nx*w,a[1]+dy*t+ny*w))
    return P
def layout(name):  # out of the game's own data, so that a stop lies where the picture has its place
    o=json.loads(subprocess.run(['node',os.path.join(ROOT,'tools/layout.js'),name],capture_output=True,text=True,check=True).stdout);L=[f"N {s['id']} {s['x']:.4f} {s['y']:.4f} {s['r']:.4f}" for s in o['stops']]
    for p in o['roads']:L.append('E '+' '.join(f'{v:.4f}' for q in p for v in q))
    f=f'/tmp/wastes_{name}.txt';open(f,'w').write('\n'.join(L)+'\n');return f,o['h']
def film(x):x=x*.95;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return np.clip(x,0,1)**(1/2.2)
def paint(name,w,n,lay=None,vh=2.0):
    if lay is None:lay,vh=layout(name)
    h=int(round(w*vh));raw=f'/tmp/wastes_{name}.raw';subprocess.run([BIN,name,str(w),str(h),str(n),lay,raw],check=True);a=np.fromfile(raw,np.float32).reshape(h,w,11);os.remove(raw)
    fc,hc,fk,fh,side,ex=LOOK[name];F,Z=lin(fc),lin(hc);c=a[...,:3]*ex;e=a[...,3:6];y=a[...,9];v=np.linspace(0,1,h,dtype=np.float32)[:,None];x=np.linspace(-1,1,w,dtype=np.float32)[None,:]
    # light that comes through between things from the dead sun above
    f1=noise(w,h,3.2,8,5,3);f2=noise(w,h,9,20,4,8);fog=np.clip(ss(fh*2.2,-fh*.6,y)*(.35+1.1*f1*f2*2),0,1)*fk*(1-.72*np.clip(a[...,10],0,1))
    c=c*(1-fog[...,None]*.62)+(F*.10)[None,None]*fog[...,None]
    hz=(np.exp(-v*5.2)*.10+.018)*(.55+.9*f1);c=c+Z[None,None]*hz[...,None]*.42
    dark=1-side*ss(.55,1.05,np.abs(x)+.12*(f1-.5));c=c*dark[...,None];e=e*(.35+.65*dark)[...,None]
    s=cv2.resize(np.minimum(e,4),(w//2,h//2),interpolation=cv2.INTER_AREA);g=cv2.GaussianBlur(s,(0,0),w*.0035)*.50+cv2.GaussianBlur(s,(0,0),w*.016)*.62;g=cv2.resize(g,(w,h))
    im=film(c+e*1.25+g);im+=(np.random.default_rng(1).random((h,w,1),np.float32)-.5)/255*1.5;return (np.clip(im,0,1)[...,::-1]*255+.5).astype(np.uint8)
def build():subprocess.run(f'gcc -O3 -march=native -ffast-math -o {BIN} {os.path.join(ROOT,"tools/wastes.c")} -lm -lpthread',shell=True,check=True)
if __name__=='__main__':
    A=sys.argv[1:];opt=lambda k,d:A[A.index(k)+1] if k in A else d;w=int(opt('--w','1000'));n=int(opt('--n','4'));to=opt('--to',os.path.join(ROOT,'www/gfx'));q=int(opt('--q','74'));lay=opt('--layout',None);build();os.makedirs(to,exist_ok=True)
    for name in [a for a in A if a in LOOK] or list(LOOK):
        im=paint(name,w,n,lay);f=os.path.join(to,f'w_{name}.webp');cv2.imwrite(f,im,[cv2.IMWRITE_WEBP_QUALITY,q]);print(name,im.shape[1],im.shape[0],os.path.getsize(f)//1024,'KB',flush=True)
