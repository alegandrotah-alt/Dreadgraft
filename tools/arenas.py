# The twelve arenas: a floor (arena.c), and the dead sun over whatever stands behind it.
#   python3 tools/arenas.py [name ...] [--only p,l,v] [--to folder] [--q 82] [--k .5 (smaller, to have a look)]
# The sky is painted first, far brighter than a screen can show; the floor then mirrors that very picture, as sharply as its wetness and polish allow.
# n_<name>_<p|l|v>.webp goes with each floor: red and green say which way it slopes, blue how well it mirrors. The game lights the floor with it.
# p: upright duel (edge of the floor at .148), l: phone held sideways (.12), v: wide picture for menus and the story (.56), and with v a small strip s for the road
import sys,os,math,subprocess,numpy as np,cv2
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');BIN='/tmp/arena'
SIZES={'p':(1080,2338,.148,.46),'l':(1800,832,.12,.62),'v':(1500,1000,.56,.62)};MIRROR={'p':2.0,'l':2.6,'v':1.05};SUN={'p':(.5,.56,.42),'l':(.5,.60,.52),'v':(.5,.44,.25)}  # where the sun stands in the sky and how big it is (12c-light.js, SKYP, knows it too)
# two skies without a floor, sharper than the ones above theirs: u is v's for the start screen upright, h is l's for a duel with the phone on its side. (composition, height, how much of its width stays)
SKIES={'u':('v',1045,1200),'h':('l',224,2420)}
def lin(h):
    c=np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255;return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4).astype(np.float32)
def noise(w,h,fx,fy,oct,seed):
    r=np.random.default_rng(seed);a=np.zeros((h,w),np.float32);k=1.;t=0
    for i in range(oct):
        gx,gy=max(2,int(fx*2**i)+3),max(2,int(fy*2**i)+3);g=r.random((gy,gx),np.float32);a+=k*cv2.resize(g,(int(w*gx/(gx-2))+1,int(h*gy/(gy-2))+1),interpolation=cv2.INTER_CUBIC)[:h,:w];t+=k;k*=.52
    a/=t;return np.clip((a-.5)*2.1+.5,0,1)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
PROP={}
def unfilm(y):  # what film() made of the light, turned back into light (without its .95)
    y=np.clip(y,0,.985)**2.2;a=2.51-2.43*y;b=.03-.59*y;return (-b+np.sqrt(np.maximum(b*b+.56*y*a,0)))/(2*a)
def prop(n):  # a building out of tools/horizon.js, or =name: a creature turned to stone. Light, cover, which way it faces, what burns
    if n in PROP:return PROP[n]
    if n[0]=='=':
        k=n[1:];a=cv2.imread(f'{ROOT}/www/gfx/c_{k}.webp',cv2.IMREAD_UNCHANGED);N=a.shape[0];a=a[:,:N].astype(np.float32)/255;g=cv2.imread(f'{ROOT}/www/gfx/g_c_{k}.webp',0);m=g.shape[0]//3;h=m//2;z=lambda q:cv2.resize(q,(N,N),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
        c=unfilm(a[...,2::-1]);l=(c@np.float32([.3,.59,.11]))[...,None];c=np.minimum(l*.8+c*.2,.5)*np.float32([.82,.90,1.]);nx,ny,b=z(g[:m,:m]),z(g[m:2*m,:m]),z(g[2*m+h:,:h])*0;al=ss(.40,.92,a[...,3])  # its glow stays behind: stone doesn't shine
    else:
        a=cv2.imread(f'/tmp/horizon/{n}.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/255;N=a.shape[0];g=cv2.resize(cv2.imread(f'/tmp/horizon/{n}_g.png')[...,::-1],(N,N),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255;c=unfilm(a[...,2::-1]);nx,ny,b=g[...,0],g[...,1],g[...,2];al=a[...,3]
    ys,xs=np.where(al>.3);q=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1));al=al[q];PROP[n]=np.dstack([c[q]*al[...,None],al,(nx[q]*2-1)*al,(ny[q]*2-1)*al,np.clip(b[q]*1.25-.12,0,1)*al]).astype(np.float32);return PROP[n]
class Ink:  # black shapes, drawn at double size, and buildings that were forged
    def __init__(s,w,h):s.w,s.h=w,h;s.a=np.zeros((h*2,w*2),np.uint8);s.l=np.zeros((h*2,w*2,3),np.uint8);s.b=None
    def B(s,n,x,y,h,flip=0,lit=None,f=1.,d=1.):  # n stands with its foot on (x,y) and is h points high. lit: the colour of its windows, f: how much of them burns, d: how light its stone is
        m=prop(n);k=h/m.shape[0];ww,hh=max(2,int(round(m.shape[1]*k))),max(2,int(round(h)));
        if s.b is None:s.b=np.zeros((s.h,s.w,7),np.float32);s.e=np.zeros((s.h,s.w,3),np.float32)
        z=lambda q:cv2.resize(q,(ww,hh),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC);m=np.dstack([z(m[...,:4].copy()),z(m[...,4:].copy())])
        if flip:m=m[:,::-1].copy();m[...,4]*=-1
        X=int(round(x-ww/2));Y=int(round(y-hh));x0,y0,x1,y1=max(0,X),max(0,Y),min(s.w,X+ww),min(s.h,Y+hh)
        if x1<=x0 or y1<=y0:return
        m=m[y0-Y:y1-Y,x0-X:x1-X];q=(slice(y0,y1),slice(x0,x1));a=np.clip(m[...,3:4],0,1);own=m[...,:3]/np.maximum(m[...,3:4],.05);col=lin(lit)*(.25+.75*np.clip(own@np.float32([.3,.59,.11])*1.4,0,1))[...,None] if lit else np.minimum(own,1.2);s.e[q]=s.e[q]*(1-a)+m[...,6:7]*f*col;m[...,:3]*=d;s.b[q]=s.b[q]*(1-a)+m
    def P(s,p):return np.round(np.array(p,np.float32)*2*16).astype(np.int32)
    def poly(s,p,v=255):cv2.fillPoly(s.a,[s.P(p)],v,cv2.LINE_AA,4)
    def circ(s,x,y,r,v=255):cv2.circle(s.a,tuple(int(q) for q in s.P((x,y))),int(max(1,r*32)),v,-1,cv2.LINE_AA,4)
    def line(s,p,q,a,b=None,v=255):
        b=a if b is None else b;p=np.array(p,float);q=np.array(q,float);d=q-p;n=np.array([-d[1],d[0]])/(np.hypot(*d)+1e-6);s.poly([p+n*a/2,q+n*b/2,q-n*b/2,p-n*a/2],v)
    def path(s,pts,a,b,v=255):
        n=len(pts)
        for i in range(n-1):
            u,w=i/(n-1),(i+1)/(n-1);A,B=a+(b-a)*u,a+(b-a)*w;s.line(pts[i],pts[i+1],A,B,v);s.circ(*pts[i+1],B/2,v)
    def lamp(s,x,y,w,h,c):cv2.rectangle(s.l,tuple(int(q) for q in s.P((x-w/2,y-h/2))),tuple(int(q) for q in s.P((x+w/2,y+h/2))),c,-1,cv2.LINE_AA,4)
    def glow(s,x,y,r,c):cv2.circle(s.l,tuple(int(q) for q in s.P((x,y))),int(max(8,r*32)),c,-1,cv2.LINE_AA,4)
    def strip(s,p,a,b,c):
        p0=s.a;s.a=np.zeros_like(p0);s.path(p,a,b);m=s.a[...,None].astype(np.float32)/255;s.l=(s.l*(1-m)+np.array(c,np.float32)*m).astype(np.uint8);s.a=p0
def curve(pts,n=24):
    P=np.array(pts,float);out=[]
    for i in range(n+1):
        t=i/n*(len(P)-1);j=min(int(t),len(P)-2);f=t-j;a,b,c,d=P[max(0,j-1)],P[j],P[j+1],P[min(len(P)-1,j+2)];out.append(.5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f**3))
    return out
# ---- what can stand on the horizon. x, y: the foot; everything in shares of the height of the sky (H)
def ridge(I,y,amp,seed,f=5,jag=0):
    n=noise(I.w,4,f,1,5,seed)[1];x=np.arange(0,I.w+4,4);h=y-amp*n[np.minimum(x,I.w-1)]
    if jag:h=h-jag*np.abs(np.random.default_rng(seed).random(len(x))-.5)
    I.poly([(0,I.h+5)]+list(zip(x,h))+[(I.w+5,I.h+5)])
def tree(I,x,y,h,R,a=-1.571,w=None,d=0):
    w=w or h*.10;q=(x+math.cos(a)*h*.36,y+math.sin(a)*h*.36);m=((x+q[0])/2+R.uniform(-1,1)*h*.03,(y+q[1])/2);I.path(curve([(x,y),m,q],5),w,w*.66)
    if d<6 and h>5:
        for i in range(2+(R.random()<.45)):tree(I,*q,h*R.uniform(.60,.80),R,a+R.uniform(-.75,.75)+(.12 if a>-1.57 else -.12)*(d<2),w*.62,d+1)
def spike(I,x,y,w,h):I.poly([(x-w/2,y),(x,y-h),(x+w/2,y)])
def gothic(I,x,y,w,h,R,lit=None):
    I.poly([(x-w/2,y),(x-w/2,y-h*.62),(x+w/2,y-h*.62),(x+w/2,y)]);spike(I,x,y-h*.61,w*1.08,h*.40)
    for s in(-1,1):I.poly([(x+s*w*.5,y),(x+s*w*.80,y),(x+s*w*.66,y-h*.30),(x+s*w*.5,y-h*.46)]);I.line((x+s*w*.5,y-h*.55),(x+s*w*.5,y-h*.62),w*.16);spike(I,x+s*w*.5,y-h*.62,w*.17,h*.20);spike(I,x+s*w*.73,y-h*.28,w*.12,h*.15)
    I.line((x,y-h*.98),(x,y-h*1.10),w*.05,w*.02) # a plain needle: with a bar across it, it was a church's cross
    if lit:
        for i in range(2):
            for j in range(3):
                if R.random()<.7:I.lamp(x+(i-.5)*w*.36,y-h*(.16+j*.15),w*.07,h*.07,lit)
def hive(I,x,y,w,h,R,lit=None):
    I.path(curve([(x,y),(x+w*R.uniform(-.3,.3),y-h*.45),(x+w*R.uniform(-.2,.2),y-h)],14),w,w*.08)
    for i in range(6):
        u=R.uniform(.1,.8);s=R.choice([-1,1]);yy=y-h*u;xx=x+s*w*.34*(1-u);I.path(curve([(xx,yy),(xx+s*w*.42,yy-h*.03),(xx+s*w*.62,yy-h*R.uniform(.14,.26))],8),w*.17*(1.1-u),1)
        if lit and R.random()<.8:I.glow(x+R.uniform(-.2,.2)*w*(1-u),yy,w*.045,lit)
def ribs(I,x,y,w,h,n=5,t=None):
    for i in range(n):
        u=(i-(n-1)/2)/max(1,(n-1)/2);hh=h*(1-.35*u*u);xx=x+u*w*.8
        for s in(-1,1):I.path(curve([(xx+s*w*.34,y),(xx+s*w*.42,y-hh*.55),(xx+s*w*.10,y-hh*.96),(xx-s*w*.02,y-hh*1.0)],14),(t or w*.055),2)
def stack(I,x,y,w,h,R,lit=None):
    I.poly([(x-w*.5,y),(x-w*.32,y-h),(x+w*.32,y-h),(x+w*.5,y)]);I.poly([(x-w*.42,y-h),(x-w*.42,y-h*1.05),(x+w*.42,y-h*1.05),(x+w*.42,y-h)])
    for j in range(3):I.line((x-w*(.5-.05*j),y-h*(.25+.22*j)),(x+w*(.5-.05*j),y-h*(.25+.22*j)),h*.018)
    if lit:I.lamp(x,y-h*1.055,w*.55,h*.02,lit)
def block(I,x,y,w,h,R,lit=None,dens=.35,top=1):
    I.poly([(x-w/2,y),(x-w/2,y-h),(x+w/2,y-h),(x+w/2,y)])
    if top:
        k=R.integers(0,4)
        if k==0:I.line((x+w*.2,y-h),(x+w*.2,y-h*1.25),w*.05,1)
        elif k==1:I.poly([(x-w*.5,y-h+1),(x-w*.2,y-h*1.10),(x+w*.5,y-h+1)])
        elif k==2:I.poly([(x-w*.28,y-h+1),(x-w*.28,y-h*1.08),(x+w*.28,y-h*1.08),(x+w*.28,y-h+1)]);I.line((x,y-h*1.08),(x,y-h*1.3),w*.04,1)
        else:
            for s in(-1,1):I.line((x+s*w*.42,y-h),(x+s*w*.42,y-h*1.08),w*.09)
    if lit is not None:
        m=max(2,int(w/7));n=max(2,int(h/9))
        for i in range(m):
            for j in range(n):
                if R.random()<dens:I.lamp(x-w/2+w*(i+.5)/m,y-h+h*(j+.6)/n,w/m*.42,h/n*.36,lit if R.random()<.85 else(90,110,255))
def pylon(I,x,y,w,h,t):
    for s in(-1,1):I.line((x+s*w*.5,y),(x+s*w*.07,y-h),t,t*.6)
    for i in range(7):
        a,b=i/7,(i+1)/7;wa,wb=w*(.5-.43*a),w*(.5-.43*b);I.line((x-wa,y-h*a),(x+wb,y-h*b),t*.45);I.line((x+wa,y-h*a),(x-wb,y-h*b),t*.45);I.line((x-wb,y-h*b),(x+wb,y-h*b),t*.45)
    for q in(.74,.88):I.line((x-w*.52,y-h*q),(x+w*.52,y-h*q),t*.8);[I.line((x+s*w*.5,y-h*q),(x+s*w*.5,y-h*(q-.05)),t*.6) for s in(-1,1)]
def cables(I,a,b,sag,t):
    for k in range(2):I.path(curve([(a[0],a[1]+k*sag*.3),((a[0]+b[0])/2,(a[1]+b[1])/2+sag*(1+k*.2)),(b[0],b[1]+k*sag*.3)],20),t,t)
def rock(I,x,y,w,h,R):
    n=11;top=[(x-w/2+w*i/n,y-h*.10*R.random()) for i in range(n+1)];bot=[(x+w/2-w*i/n,y+h*(.15+.85*(1-abs(2*i/n-1))**1.4)*R.uniform(.75,1.1)) for i in range(n+1)];I.poly(top+bot)
def arch(I,x,y,w,h,t):
    for s in(-1,1):I.poly([(x+s*w*.5,y),(x+s*(w*.5-t),y),(x+s*(w*.5-t),y-h*.5),(x+s*w*.5,y-h*.5)])
    p=[];q=[]
    for i in range(21):
        u=i/20*2-1;yy=1-abs(u)**1.8;p.append((x+u*w*.5,y-h*.5-h*.5*yy));q.append((x+u*(w*.5-t),y-h*.5-(h*.5-t)*yy))
    I.poly(p+q[::-1])
def ladle(I,x,y,w,h,lit):  # slag pouring out of a crucible on chains
    I.poly([(x-w*.5,y-h*.62),(x+w*.5,y-h*.62),(x+w*.36,y-h*.30),(x+w*.16,y-h*.22),(x-w*.16,y-h*.22),(x-w*.36,y-h*.30)]);I.poly([(x-w*.58,y-h*.67),(x+w*.58,y-h*.67),(x+w*.58,y-h*.60),(x-w*.58,y-h*.60)])
    for s in(-1,1):I.line((x+s*w*.5,y-h*.66),(x+s*w*.30,-5),w*.05);I.circ(x+s*w*.5,y-h*.64,w*.08)
    I.lamp(x,y-h*.675,w*.98,h*.022,lit);I.strip(curve([(x,y-h*.24),(x+w*.02,y-h*.10),(x,y+h*.1)],8),w*.075,w*.12,lit)
def furnace(I,x,y,w,h,lit):
    I.poly([(x-w*.5,y),(x-w*.5,y-h*.7),(x-w*.30,y-h),(x+w*.30,y-h),(x+w*.5,y-h*.7),(x+w*.5,y)])
    for i in range(-3,4):I.lamp(x+i*w*.095,y-h*.22*(1+.25*(1-abs(i)/3)),w*.055,h*.40*(1+.25*(1-abs(i)/3)),lit)
    for s in(-1,1):I.line((x+s*w*.38,y-h*.8),(x+s*w*.38,y-h*1.35),w*.10)
MON={}
def figure(I,key,x,y,h,flip=0):  # a monster as big as a hill
    f=f'/tmp/sil_{key}.png'
    if key not in MON:
        if not os.path.exists(f):return
        a=cv2.imread(f,cv2.IMREAD_UNCHANGED)[...,3];ys,xs=np.where(a>120);MON[key]=a[ys.min():ys.max()+1,xs.min():xs.max()+1]
    m=MON[key];hh=int(h*2);ww=max(1,int(m.shape[1]*hh/m.shape[0]));m=cv2.resize(m,(ww,hh),interpolation=cv2.INTER_AREA);m=m[:,::-1] if flip else m;m=np.where(m>200,255,m//3).astype(np.uint8)
    X=int(x*2-ww/2);Y=int(y*2-hh);x0,y0=max(0,X),max(0,Y);x1,y1=min(I.a.shape[1],X+ww),min(I.a.shape[0],Y+hh)
    if x1>x0 and y1>y0:I.a[y0:y1,x0:x1]=np.maximum(I.a[y0:y1,x0:x1],m[y0-Y:y1-Y,x0-X:x1-X])
# ---- the arenas: three layers, far to near
def T(I,n,x,y,h,**k):I.B(n,x*I.w,y*I.h,h*I.h,**k)
def low(x,w,H):return .50+.50*min(1,(abs(x-.5)*w/H/.55)**2)  # in the middle a city stays low: that is where the sun stands
def S_sill(L,w,H,R):
    f,m,n=L;ridge(f,H*.86,H*.22,3,7);[tree(f,R.uniform(0,w),H*.9,H*R.uniform(.5,.85),R) for _ in range(int(w/H*2))];T(f,'=elder',.21,.98,.80);T(f,'=golem',.80,.99,.62,flip=1)
    [T(m,('tree','tree2')[i%2],x,1.03,h,flip=i>1) for i,(x,h) in enumerate(((.06,1.02),(.285,.72),(.725,.78),(.94,1.08)))];[T(n,k,x,1.10,1.55,flip=q) for k,x,q in(('tree2',-.02,0),('tree',1.02,1))];ridge(n,H*1.03,H*.12,8,11,6)
def S_sink(L,w,H,R):
    f,m,n=L;[T(f,('spire','spire2')[i%2],x,1.02,h,flip=i%3==0,lit='#ffcf70') for i,(x,h) in enumerate(((.05,.78),(.165,.60),(.335,.52),(.665,.56),(.83,.66),(.95,.84)))];[T(m,'arch',x,1.03,h,flip=q) for x,h,q in((.115,.78,0),(.275,.66,1),(.725,.70,0),(.885,.82,1))];T(m,'=wisp',.365,1.02,.50);T(m,'=wisp',.635,1.02,.50,flip=1);[T(n,'spire2',x,1.06,1.32,flip=q,lit='#ffcf70') for x,q in((-.005,0),(1.005,1))]
def S_pantry(L,w,H,R):
    f,m,n=L;[T(f,('hive','hive2')[i%2],x+R.uniform(-.02,.02),1.02,R.uniform(.45,.88)*(.62+.38*min(1,abs(x-.5)*4)),flip=i%3==1,lit='#ff4038') for i,x in enumerate(np.linspace(.02,.98,int(w/H*3.2)))];T(m,'ribs',.20,1.06,.88,d=.35);T(m,'ribs',.80,1.06,.88,flip=1,d=.35);[T(m,k,x,1.02,h,flip=q,lit='#ff4a3c') for k,x,h,q in(('hive2',.035,.92,0),('hive',.365,.60,0),('hive2',.635,.62,1),('hive',.965,.96,1))];[T(n,'hive',x,1.10,1.45,flip=q,lit='#ff4a3c') for x,q in((-.01,0),(1.01,1))];ridge(n,H*1.05,H*.13,12,9)
def S_kiln(L,w,H,R):
    f,m,n=L;[T(f,'stack',x+R.uniform(-.015,.015),1.02,R.uniform(.50,.92)*(.70+.30*min(1,abs(x-.5)*4)),flip=i%2,lit='#ff8a30',f=.6) for i,x in enumerate(np.linspace(.03,.97,int(w/H*3.2)))];[T(m,'stack',x,1.03,h,flip=q,lit='#ff8a30',f=.6) for x,h,q in((.055,1.02,0),(.30,.86,1),(.70,.90,0),(.945,1.05,1))];[T(m,'ladle',x,1.02,.98,flip=q,lit='#ff9a3a',f=.55) for x,q in((.185,0),(.815,1))];[T(m,'furnace',x,1.04,.62,flip=q,lit='#ff7a22',f=.34) for x,q in((.375,0),(.625,1))]
    for x in np.linspace(.03,.97,9):
        y=H*R.uniform(.25,.5);n.line((x*w,-5),(x*w+R.uniform(-4,4),y),2.4);n.circ(x*w,y,3.2)
def S_fuse(L,w,H,R):
    f,m,n=L;[T(f,('house','house2','house3')[i%3],x+R.uniform(-.01,.01),1.02,R.uniform(.34,.66)*low(x,w,H)*(1.25 if i%3==2 else 1),flip=i%2,lit='#ffd060') for i,x in enumerate(np.linspace(.0,1.0,int(w/H*5.5)))];xs=[-.05,.13,.335,.665,.87,1.05];[T(m,'pylon',x,1.03,h,flip=i%2,lit='#dff0ff',f=.10) for i,(x,h) in enumerate(zip(xs,(.95,.98,.86,.88,1.0,.94)))];[cables(m,(xs[i]*w+H*.10,H*.30),(xs[i+1]*w-H*.10,H*.30),H*.15,1.5) for i in range(5)];[m.strip(z,2.6,1.2,(190,235,255)) for z in bolts(w,H,R)];ridge(n,H*1.03,H*.07,6,14,5)
def bolts(w,H,R):
    o=[]
    for x in(.13,.87):
        p=[(x*w,H*.06)];
        for i in range(9):p.append((p[-1][0]+R.uniform(-1,1)*H*.07+(.5-x)*H*.05,p[-1][1]+H*.055))
        o.append(p)
    return o
def S_cellar(L,w,H,R):
    f,m,n=L;[T(f,'pillar',x,1.02,1.12,flip=i%2) for i,x in enumerate((.0,.115,.225,.775,.885,1.0))];[T(m,'gear',x,1.05,1.02,flip=q,lit='#cfe6ff') for x,q in((.165,0),(.835,1))];T(m,'=golem',.345,1.04,.70);T(m,'=golem',.655,1.04,.70,flip=1);[T(n,'pillar',x,1.10,1.75,flip=q) for x,q in((.0,0),(1.0,1))]
def S_attic(L,w,H,R):
    f,m,n=L;[T(f,('crag','crag2')[i%2],x,y,h,flip=i%3==0) for i,(x,y,h) in enumerate(((.02,.30,.17),(.155,.24,.11),(.31,.30,.13),(.415,.86,.15),(.565,.80,.11),(.605,.24,.10),(.70,.26,.15),(.84,.22,.12),(.985,.34,.19)))];[T(f,'isle',x,y,h,flip=q,lit='#ffa0e6') for x,y,h,q in((.045,.62,.44,1),(.245,.40,.34,0),(.775,.44,.36,1),(.965,.60,.42,0))];[T(m,'isle',x,y,h,flip=q,lit='#ffa0e6') for x,y,h,q in((.135,1.02,.86,0),(.340,.66,.46,1),(.685,.72,.52,0),(.875,1.04,.90,1))];ridge(n,H*1.03,H*.10,5,16,14)
def S_wheel(L,w,H,R):
    f,m,n=L;[T(f,('spire','spire2')[i%2],x,1.02,1.02-.50*abs(x-.5),flip=i%2,lit='#ff8a40') for i,x in enumerate(np.linspace(.02,.98,9))];[T(m,'banner',x,1.06,h,flip=q,lit='#ff7a2a',f=.5) for x,h,q in((.10,1.16,0),(.255,1.04,1),(.745,1.04,0),(.90,1.16,1))];T(m,'=fox',.35,1.04,.82);T(m,'=fox',.65,1.04,.82,flip=1);[T(n,'banner',x,1.10,1.7,flip=q,lit='#ff7a2a',f=.5) for x,q in((-.01,0),(1.01,1))]
def S_yard(L,w,H,R):
    f,m,n=L;[T(f,('house2','wreck','house','house3')[i%4],x,1.02,R.uniform(.28,.70)*(1-.45*abs(x-.62)),flip=i%2,lit='#ffbf80',f=.45) for i,x in enumerate(np.linspace(.27,.97,int(w/H*5.5)))];ridge(f,H*.96,H*.20,9,4);T(m,'=golem',.125,1.16,1.02);T(m,'wreck',.335,1.06,.62,flip=1);T(m,'ribs',.80,1.05,.78,d=.22);ridge(m,H*1.02,H*.16,2,5);[n.line((x*w,H*1.05),(x*w+R.uniform(-.2,.2)*H,H*R.uniform(.35,.65)),H*.030,2) for x in(.02,.05,.93,.965)];ridge(n,H*1.04,H*.10,14,8,5)
def S_tram(L,w,H,R):
    f,m,n=L;[T(f,('house','house3','house2')[i%3],x,1.02,R.uniform(.42,.98)*low(x,w,H),flip=i%2,lit=('#aaffd8','#aaffd8','#ff5a78')[i%3]) for i,x in enumerate(np.linspace(.0,1.0,int(w/H*6)))];[T(m,'viaduct',x,1.03,.60,flip=q) for x,q in((.19,0),(.81,1))];[T(m,'gantry',x,1.05,.90,flip=q,lit='#8affd4',f=.8) for x,q in((.235,0),(.765,1))];[cables(m,(x*w,H*.20),((x+.27)*w,H*.20),H*.10,1.5) for x in(.10,.37,.63)]
def S_market(L,w,H,R):
    f,m,n=L;[T(f,('house2','house','house3')[i%3],x,1.02,R.uniform(.38,.86)*low(x,w,H),flip=i%2,lit=('#ffb05a','#ff8ab8','#ffb05a')[i%3]) for i,x in enumerate(np.linspace(.0,1.0,int(w/H*5)))];T(m,'ribs2',.5,1.10,1.20,d=.16)
    for i in range(10):
        x=(i+.5)/10*w;y=H*(.30+.16*math.sin(i*2.3));m.line((x,H*.12),(x,y),1.4);[m.circ(x,y+H*.045,H*.034),m.glow(x,y+H*.047,H*.024,[(40,150,255),(190,60,255),(60,90,255),(50,200,255)][i%4])]
    m.path(curve([(0,H*.05),(w*.25,H*.17),(w*.5,H*.07),(w*.75,H*.18),(w,H*.05)],30),1.8,1.8);[T(n,'stall',x,1.07,h,flip=q,lit='#ff9a4a',f=.45) for x,h,q in((.05,.86,0),(.225,.68,1),(.775,.68,0),(.95,.86,1))]
def S_works(L,w,H,R):
    f,m,n=L;[T(f,'fin',x,1.02,h,flip=i%2,lit='#8cc4ff',f=.9,d=.10) for i,(x,h) in enumerate(((.05,.86),(.13,1.0),(.27,.68),(.385,.84),(.615,.86),(.72,.72),(.86,1.0),(.95,.84)))];[T(m,'dome',x,1.04,.74,flip=q,lit='#a8d4ff',f=.9,d=.12) for x,q in((.185,0),(.815,1))];T(m,'=mantis',.36,1.04,.60,d=.5);T(m,'=mantis',.64,1.04,.60,flip=1,d=.5);[T(n,'fin',x,1.10,1.7,flip=q,lit='#8cc4ff',f=.9,d=.07) for x,q in((-.01,0),(1.01,1))]
def shafts(src,X,Y,reach=.86,n=7,fade=.965):  # light that streams past whatever stands before it: the picture drawn out away from the sun, in 2^n steps
    h,w=src.shape[:2];N=2**n;q=(1-reach)**(1/N);o=src
    for k in range(n):
        c=q**(2**k);o=(o+cv2.warpAffine(o,np.float32([[c,0,X*(1-c)],[0,c,Y*(1-c)]]),(w,h),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)*fade**(2**k))*.5
    return o
# the grade: contrast, colour, what the shadows and the lights lean to
GRADE={'sill':(1.10,1.08,'#06141a','#fff6c0'),'sink':(1.10,1.10,'#0a0c26','#e8fbff'),'pantry':(1.10,1.06,'#12061c','#ffe0c0'),'kiln':(1.10,1.06,'#080a1c','#ffe6b8'),'fuse':(1.10,1.12,'#060c20','#fff2c8'),'cellar':(1.08,1.12,'#0a0c1c','#fff4e4'),
 'attic':(1.10,1.08,'#04081e','#ffe8ff'),'wheel':(1.12,1.05,'#0a0616','#ffe8c0'),'yard':(1.10,1.08,'#08101e','#fff0cc'),'tram':(1.10,1.10,'#080a1e','#fff6dc'),'market':(1.10,1.10,'#0a0820','#ffe6c8'),'works':(1.06,1.10,'#10203c','#fff8ec')}
def grade(y,name):  # y: what film() gives, 0..1
    c,sat,sh,hi=GRADE[name];S=np.array([int(sh[i:i+2],16) for i in(1,3,5)],np.float32)/255;T=np.array([int(hi[i:i+2],16) for i in(1,3,5)],np.float32)/255
    l=(y@np.float32([.3,.59,.11]))[...,None];y=l+(y-l)*sat;y=np.clip(y,0,1);y=y+(y*y*(3-2*y)-y)*(c-1)*3.0;return y+S*((1-l)**3)*.55*(1-y)+(T-1)*(l**2.5)*.45*y
SKY={ # top, horizon, corona, silhouettes near, haze, strength of the corona
 'sill':('#0a120a','#4d7a1c','#e8ff8a','#050805','#5c8a24',1.0),'sink':('#06121c','#15708f','#c4f6ff','#03090e','#1f86a8',1.0),'pantry':('#16040a','#8a1428','#ffb49a','#0a0205','#a01c34',1.0),'kiln':('#140808','#b8400e','#ffc070','#0a0403','#c04c14',1.1),
 'fuse':('#0a0e1a','#7a6a30','#fff2b8','#05060b','#8a7a40',1.0),'cellar':('#0b0e13','#5b7088','#eaf4ff','#06080b','#6a8098',.9),'attic':('#0a0618','#5a2ea8','#ecd4ff','#05030d','#6a3cc0',1.1),'wheel':('#120406','#a8200e','#ffb878','#080203','#b83018',1.3),
 'yard':('#17131a','#b07844','#ffdca4','#0c0908','#b88858',1.0),'tram':('#061214','#1f7a70','#d6fff2','#030a0a','#2f8a80',.9),'market':('#12081c','#8a3470','#ffc8a8','#080410','#a04884',.9),'works':('#6a86a8','#d4e4f6','#ffffff','#5a6c86','#dceaf8',1.0)}
AIR={'v':.30}
def sky(name,w,H,cx=.5,cy=.50,rr=.30,seed=5,air=1.):  # air: how much of the light hangs before the towers. In a duel they are far away, on the start screen you stand among them
    top,hor,cor,near,haze,pw=SKY[name];T,O,K,N,Z=map(lin,(top,hor,cor,near,haze));y,x=np.mgrid[0:H,0:w].astype(np.float32);v=y/H;bright=name=='works'
    X,Y,r=cx*w,cy*H,rr*H;d=np.hypot(x-X,y-Y)/r;ang=np.arctan2(y-Y,x-X)
    im=T*.7+(O-T*.7)*(ss(-.05,1.05,v)**2.1)[...,None]*(.62 if not bright else .85)
    c=noise(w,H,w/H*2.0,4.5,6,seed);c2=noise(w,H,w/H*4.2,11,5,seed+7);cl=ss(.42,.80,c*.7+c2*.36);near_=np.exp(-np.maximum(d-1,0)*.62)
    im=im*(1-cl[...,None]*.45)+(K*(.05+.75*near_[...,None])*pw+O*.35)*(cl*(.35+.65*ss(.25,.85,c2)))[...,None]*.62
    # the edges of the clouds that look at the sun burn
    ux,uy=X-x,Y-y;ul=np.hypot(ux,uy)+1e-3;cb=cv2.GaussianBlur(c*.7+c2*.36,(0,0),max(1,H*.006));gx=cv2.Sobel(cb,cv2.CV_32F,1,0);gy=cv2.Sobel(cb,cv2.CV_32F,0,1);lin_=np.clip(-(gx*ux+gy*uy)/ul*H*.030,0,1);im+=K*(lin_*ss(.36,.62,c)*(.10+.95*near_)*pw)[...,None]
    # the corona: a hard ring, long thin rays, a wide glow
    ra=np.interp(ang,np.linspace(-math.pi,math.pi,721),noise(721,4,34,1,4,seed+3)[1]).astype(np.float32);rb=np.interp(ang,np.linspace(-math.pi,math.pi,721),noise(721,4,90,1,3,seed+4)[1]).astype(np.float32)
    g=np.exp(-np.maximum(d-1,0)*(2.2-1.3*ra))*(.45+.9*ra*ra+.35*rb)*.95+np.exp(-np.maximum(d-1,0)*17)*2.6+.10/(np.maximum(d,1)**1.5);im+=K*(g*pw*(d>.98))[...,None]
    disc=ss(1.012,.985,d);im=im*(1-disc[...,None])+(lin('#040306') if not bright else lin('#10141c'))*disc[...,None]
    fl=np.exp(-((np.hypot(x-(X+r*.72),y-(Y-r*.70)))/(r*.10))**2)*2.6+np.exp(-((np.hypot(x-(X+r*.72),y-(Y-r*.70)))/(r*.42))**2)*.5;im+=K*(fl*pw*(1-disc*.93))[...,None]
    R=np.random.default_rng(seed+1);L=[Ink(w,H) for _ in range(3)];globals()['S_'+name](L,w,H,R);em=np.zeros((H,w,3),np.float32);cov=np.zeros((H,w),np.float32);dep=np.zeros((H,w),np.float32);T_=T
    for k,I in enumerate(L):
        a=cv2.resize(I.a,(w,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255;q=(.30,.68,1.)[k];aS=np.clip(I.b[...,3],0,1) if I.b is not None else None;a=np.maximum(a,aS) if aS is not None else a;cov=np.maximum(cov,a*(.6,1,1)[k]);dep=np.where(a>.5,(.30,.60,.92)[k],dep).astype(np.float32);hz=((ss(.15,1.0,v)*(1-q)*.95+.55*(1-q))*(.30+.70*air))[...,None]
        # round where the light comes from: a thin edge and a soft one behind it
        dx,dy=X-x,Y-y;l=np.hypot(dx,dy)+1e-3;rim=0
        for sg,am in((max(.7,H*.0016),1.5),(H*.009,.46*(.55+.45*air)),(H*.030,.20*(.25+.75*air))):
            m=cv2.GaussianBlur(a,(0,0),sg);gx=cv2.Sobel(m,cv2.CV_32F,1,0);gy=cv2.Sobel(m,cv2.CV_32F,0,1);rim=rim+np.clip(-(gx*dx+gy*dy)/l*sg*.62,0,1)*am
        tx=.35+1.1*noise(w,H,w/H*9,14,5,seed+40+k)**1.5;rim=rim*tx*a*np.exp(-np.maximum(d-1,0)*.42)*(.55,.75,.8)[k];lm=cv2.resize(I.l,(w,H),interpolation=cv2.INTER_AREA).astype(np.float32)[...,::-1]/255;lm=(lm**2.2)*(1.1+.8*k)*(.45+.55*q)
        if aS is not None:lm=lm*(1-aS[...,None])+I.e*(1.35+.8*k)*(.45+.55*q)
        col=N*(1-hz)*(.6+.9*tx[...,None])
        if aS is not None:
            s_=np.maximum(aS,1e-3);C=I.b[...,:3]/s_[...,None];nx,ny=I.b[...,4]/s_,I.b[...,5]/s_;nz=np.sqrt(np.clip(1-nx*nx-ny*ny,0,1));sx,sy=dx/l,-dy/l;t=nx*sx+ny*sy;E=1-nz;fall=np.exp(-np.maximum(d-1,0)*.40)
            r1=(E**2.6)*np.clip(t*1.1+.05,0,1)*4.6+(E**1.2)*np.clip(t,0,1)**2*.75;r1=r1*(.45+1.1*tx)*fall*(.62,.85,.85)[k]*(.55+.45*air);up_=np.clip(ny*.6+.4,0,1)[...,None];AM=(O*.85+Z*.35)*(1-up_*.45)+(T_+O*.25)*up_*1.1+.010
            gl=cv2.GaussianBlur(lm,(0,0),max(1,H*.012))*1.4+cv2.GaussianBlur(lm,(0,0),H*.05)*2.2;cS=C*(AM*(2.6 if not bright else 2.2)+gl*2.4)+K*((r1*pw)[...,None])*(.12+np.minimum(C*3,.9));w_=(aS/np.maximum(a,1e-3))[...,None];col=col*(1-w_)+cS*(1-hz)*w_;rim=rim*(1-.72*w_[...,0])
        col=col+(O*.42+Z*.16)*hz*(.62 if not bright else .66)*(.75+.35*tx[...,None]);im=im*(1-a[...,None])+(col+K*(rim*pw)[...,None])*a[...,None]
        if k>=1:  # shafts of light in front of what is further off
            b=np.minimum(np.maximum(im-(.55 if not bright else 1.3),0),5);z=shafts(cv2.resize(b,(w//2,H//2),interpolation=cv2.INTER_AREA),X/2,Y/2);z=cv2.resize(z,(w,H));dst=np.exp(-np.maximum(d-1,0)*.30);im+=z*((.95*(.15+.85*air),.42*air*air)[k-1]*(.55+.9*noise(w,H,w/H*1.1,2.2,4,seed+60+k))*dst)[...,None]
        em=em*(1-a[...,None])+lm
        f=noise(w,H,w/H*1.6,3,5,seed+20+k);mist=ss(.30+.18*(1-air),1.02,v)*(.30+.62*f)*(.62,.52*(.5+.5*air),.42*(.45+.55*air))[k];im=im*(1-mist[...,None])+(Z*.26+O*.14+K*(.22*np.exp(-np.abs(x-X)/(r*2.4)))[...,None])*(1 if not bright else 1.25)*mist[...,None]
    globals()['MAP']=np.dstack([dep,np.clip(em.max(2)*1.2,0,1),np.clip(cl*(1-disc),0,1)*(dep<.1)]).astype(np.float32);return im,em,1-cov[int(H*.42):int(H*.94)].mean(0)
def film(x):x=x*.95;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return np.clip(x,0,1)**(1/2.2)
def bloom(e,w):
    s=cv2.resize(np.minimum(e,4),(max(2,e.shape[1]//2),max(2,e.shape[0]//2)),interpolation=cv2.INTER_AREA);g=cv2.GaussianBlur(s,(0,0),w*.0045)*.55+cv2.GaussianBlur(s,(0,0),w*.020)*.8;return cv2.resize(g,(e.shape[1],e.shape[0]))
DIM={'cellar':.62,'fuse':.78,'works':.60,'yard':.72,'market':.66,'sink':.80,'pantry':.80,'tram':.80,'kiln':.86}
def arena(name,kind,k=1.):
    w,h,edge,zoom=SIZES[kind];w,h=int(w*k),int(h*k);H=int(round(h*edge));fh=h-H;cx,cy,rr=SUN[kind];s,se,gap=sky(name,w,H,cx,cy,rr,air=AIR.get(kind,1.));gap.astype(np.float32).tofile(f'/tmp/gap_{os.getpid()}.raw')
    # what the floor mirrors: the same sky, with its lamps, and a dark lid over it
    b_=s+np.maximum(s-.75,0)*2.2;raw=np.minimum(b_+cv2.GaussianBlur(se,(0,0),sigmaX=w*.0009,sigmaY=w*.0045)*7.0,18).astype(np.float32);soft=np.minimum(cv2.GaussianBlur(b_,(0,0),sigmaX=w*.006,sigmaY=w*.010)+cv2.GaussianBlur(se,(0,0),sigmaX=w*.007,sigmaY=w*.030)*3.0,14).astype(np.float32);np.concatenate([raw.ravel(),soft.ravel()]).tofile(f'/tmp/sky_{os.getpid()}.raw')  # sharp for water, soft for anything rough
    f=f'/tmp/floor_{os.getpid()}.raw'
    subprocess.run([BIN,name,str(w),str(fh),str(zoom),'11',f,f'/tmp/sky_{os.getpid()}.raw',str(w),str(H),str(cx),str(MIRROR[kind]),f'/tmp/gap_{os.getpid()}.raw'],check=True,stderr=subprocess.DEVNULL)
    a=np.fromfile(f,np.float32).reshape(fh,w,9);os.remove(f);os.remove(f'/tmp/sky_{os.getpid()}.raw');y=np.linspace(0,1,fh,dtype=np.float32)[:,None,None];D=DIM.get(name,.9);c=a[...,:3]*D;e=a[...,3:6]*(.8 if kind!='v' else 1)
    if kind=='p':q=1-.45*ss(.52,.80,y);c=c*q;e=e*q
    elif kind=='l':
        x=np.linspace(0,1,w,dtype=np.float32)[None,:,None];q=(1-.45*ss(.62,.78,x))*(1-.30*ss(.20,.04,x));c=c*q;e=e*q
    im=np.vstack([s,c]);em=np.vstack([se,e])
    # haze where the floor ends
    yy=np.arange(h,dtype=np.float32)[:,None];b=np.exp(-((yy-H)/(h*(.020 if kind!='v' else .035)))**2)*(.55+.4*noise(w,h,9,20,4,77));Z=lin(SKY[name][4])*.28+lin(SKY[name][1])*.14;im=im*(1-b[...,None]*.8)+Z*(b*.8)[...,None]
    x=grade(film(im+em*1.5+bloom(em+np.maximum(im-1.6,0)*.35,w)),name);x+=(np.random.default_rng(1).random((h,w,1),np.float32)-.5)/255*1.5
    m=a[...,6:9];m=np.dstack([m[...,0]*1.4*.5+.5,m[...,1]*1.4*.5+.5,m[...,2]]);m=cv2.resize(np.clip(m,0,1).astype(np.float32),(w//2,fh//2),interpolation=cv2.INTER_AREA)
    return (np.clip(x,0,1)[...,::-1]*255+.5).astype(np.uint8),(m[...,::-1]*255+.5).astype(np.uint8)
def skyMap(f,q=slice(None)):  # what the sky is made of, for the chip (12d-lens.js): how near, what burns, where clouds are. A small picture: 0 far to 255 near, lamps, clouds
    m=globals()['MAP'][:,q];h,w=m.shape[:2];k=min(1,440/w);cv2.imwrite(f,(np.clip(cv2.resize(m,(int(w*k),int(h*k)),interpolation=cv2.INTER_AREA),0,1)[...,::-1]*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,70])
def skyOnly(name,kind,k=1.):
    src,H,cut=SKIES[kind];w0,h0,edge,_=SIZES[src];H,cut=int(H*k),int(cut*k);hh=int(round(H/edge));w=int(round(w0/(h0*edge)*H));s,se,_=sky(name,w,H,*SUN[src],air=AIR.get(src,1.));x0=(w-cut)//2;q=slice(x0,x0+cut);yy=np.arange(H,dtype=np.float32)[:,None]
    b=np.exp(-((yy-H)/(hh*(.020 if src!='v' else .035)))**2)*(.55+.4*noise(w,hh,9,20,4,77)[:H]);Z=lin(SKY[name][4])*.28+lin(SKY[name][1])*.14;im=s*(1-b[...,None]*.8)+Z*(b*.8)[...,None]
    x=grade(film((im+se*1.5+bloom(se+np.maximum(im-1.6,0)*.35,w))[:,q]),name);x+=(np.random.default_rng(1).random(x.shape[:2]+(1,),np.float32)-.5)/255*1.5;return(np.clip(x,0,1)[...,::-1]*255+.5).astype(np.uint8)
if __name__=='__main__':
    A=sys.argv[1:];opt=lambda k,d:A[A.index(k)+1] if k in A else d;kinds=opt('--only','p,l,v,u,h').split(',');to=opt('--to',os.path.join(ROOT,'www/gfx'));q=int(opt('--q','80'));K_=float(opt('--k','1'));names=[a for a in A if a in SKY] or list(SKY)
    subprocess.run(f'gcc -O3 -march=native -ffast-math -o {BIN} {os.path.join(ROOT,"tools/arena.c")} -lm -lpthread',shell=True,check=True);os.makedirs(to,exist_ok=True)
    if not all(os.path.exists(f'/tmp/sil_{k}.png') for k in('golem','wisp','fox','mantis')):subprocess.run(['node',os.path.join(ROOT,'tools/silhouettes.js')],check=True)
    for n in names:
        for k in kinds:
            if k in SKIES:f=os.path.join(to,f'b_{n}_{k}.webp');cv2.imwrite(f,skyOnly(n,k,K_),[cv2.IMWRITE_WEBP_QUALITY,q]);skyMap(os.path.join(to,f's_{n}_{k}.webp'),slice((MAP.shape[1]-int(SKIES[k][2]*K_))//2,(MAP.shape[1]+int(SKIES[k][2]*K_))//2));print(n,k,os.path.getsize(f)//1024,'KB',flush=True);continue
            im,mp=arena(n,k,K_);k!='l' and skyMap(os.path.join(to,f's_{n}_{k}.webp'));f=os.path.join(to,f'b_{n}_{k}.webp');cv2.imwrite(f,im,[cv2.IMWRITE_WEBP_QUALITY,q]);g=os.path.join(to,f'n_{n}_{k}.webp');print(n,k,os.path.getsize(f)//1024,'KB',flush=True)
            if k!='v':cv2.imwrite(g,mp,[cv2.IMWRITE_WEBP_QUALITY,72])  # which way the floor slopes and how well it mirrors, for the light on the table; menus stand on the floors of p and l
            if k=='v':cv2.imwrite(os.path.join(to,f'b_{n}_s.webp'),cv2.resize(im[int(im.shape[0]*.1125):int(im.shape[0]*.7125)],(720,288),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,q])  # the strip above a room on the road
