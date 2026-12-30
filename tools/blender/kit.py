# what more than one figure needs: a scene, stuffs, small parts, garments that fall, and four ways to stand
# python <figure>.py [res=576 spp=12 out=name pose=i0|i1|hit|ow|all dress fast]   -> $OUT/<figure>_<pose>.exr with all its layers, and a .png to look at
import sys,os;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);OUTD=os.environ.get('OUT','/tmp/blender');os.makedirs(OUTD,exist_ok=True)
import body as mh,stage,parts as K,bpy,numpy as np,time,math
from numpy import sin,cos,pi
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from scipy.ndimage import gaussian_filter1d as g1,map_coordinates
ss=K.ss;T0=time.time();A=np.array;join,tube,ring,cone,ball,spline=K.join,K.tube,K.ring,K.cone,K.ball,K.spline
def say(*a):print(f'{time.time()-T0:6.1f}',*a,flush=True)
arg=lambda n,d:next((type(d)(a.split('=',1)[1]) for a in sys.argv[1:] if a.startswith(n+'=')),d)
NAME=os.path.basename(sys.argv[0])[:-3];FAST='fast' in sys.argv;RN=np.random.RandomState(arg('seed',7));S=stage.fresh();GRP={};GW={};ALT={};FIRE=[];LAMPS=[]
def unit(v):v=A(v,float);return v/(np.linalg.norm(v)+1e-12)
rot=mh.rot
def turn(vf,R=None,c=(0,0,0),k=1.):v=A(vf[0],float)*k;return (v if R is None else v@A(R).T)+A(c,float),vf[1]
def frame(d,up=(0,0,1)): # a turn that brings z onto d
    z=unit(d);x=np.cross(up,z);x=unit(x) if np.linalg.norm(x)>1e-3 else A([1.,0,0]);return np.stack([x,np.cross(z,x),z],1)
def put(name,vf,mat,g='body',sub=0,thick=0,off=-1,bevel=0,smooth=True,shadow=True,mo=0,ang=.6):
    # g: what it moves with: body, head, R/L an arm, Rh/Lh the hand and what it holds, still
    o=stage.mesh(S,name,vf[0],vf[1],None,smooth);GRP[o.name]=g
    for q in(mat if isinstance(mat,(list,tuple)) else [mat]):o.data.materials.append(q)
    if bevel:q=o.modifiers.new('bv','BEVEL');q.width=bevel;q.segments=2;q.limit_method='ANGLE';q.angle_limit=ang;q.harden_normals=bool(smooth)
    if sub:q=o.modifiers.new('sub','SUBSURF');q.levels=q.render_levels=sub
    if thick:q=o.modifiers.new('thick','SOLIDIFY');q.thickness=thick;q.offset=off;q.material_offset=mo;q.material_offset_rim=mo;q.use_even_offset=False
    o.visible_shadow=shadow;return o
def fatt(o,name,a):q=o.data.attributes.new(name,'FLOAT','POINT');q.data.foreach_set('value',np.broadcast_to(np.asarray(a,np.float32),(len(o.data.vertices),) if np.ndim(a)==0 else np.shape(a)).astype(np.float32).ravel())
def grid(n,m,c=False,flip=False):f=[(i*m+j,((i+1)%n)*m+j,((i+1)%n)*m+j+1,i*m+j+1) for i in range(n if c else n-1) for j in range(m-1)];return [q[::-1] for q in f] if flip else f
def surf(name):
    e=bpy.data.objects[name].evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();a=np.empty(len(e.vertices)*3);e.vertices.foreach_get('co',a);q=np.empty(len(e.vertices)*3);e.vertices.foreach_get('normal',q);return a.reshape(-1,3),q.reshape(-1,3)
class Tree:
    def __init__(s,v,f):s.t=BVHTree.FromPolygons([tuple(q) for q in v],[tuple(q) for q in f])
    def ray(s,p,d,far=9.):h,n,_,_=s.t.ray_cast(Vector(p),Vector(unit(d)),far);return (None,None) if h is None else (A(h),A(n))
    def near(s,p):h,n,_,_=s.t.find_nearest(Vector(p));return A(h),A(n)
    def loop(s,z,n=96,c=(0,0),tilt=lambda a:0,out=.006,far=.6): # what a belt at this height would run along
        P=[]
        for i in range(n):
            a=2*pi*i/n;d=A([cos(a),sin(a),0]);h,_=s.ray(A([c[0],c[1],z+tilt(a)])+d*far,-d);P.append(h+d*out if h is not None else (P[-1] if P else A([c[0],c[1],z])+d*.1))
        P=A(P);return np.stack([g1(P[:,k],1.5,mode='wrap') for k in range(3)],1)
def strap(P,w,t,closed=True,up=(0,0,1)): # a flat band along a line
    P=A(P);n=len(P);T=np.roll(P,-1,0)-np.roll(P,1,0) if closed else np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9;U=np.broadcast_to(A(up,float),P.shape);N_=np.cross(T,U);N_/=np.linalg.norm(N_,axis=1)[:,None]+1e-9;U=np.cross(N_,T);V=[]
    for a,b in((-1,-1),(1,-1),(1,1),(-1,1)):V.append(P+U*a*w/2+N_*b*t/2)
    V=np.stack(V,1).reshape(-1,3);F=[(i*4+j,i*4+(j+1)%4,((i+1)%n)*4+(j+1)%4,((i+1)%n)*4+j) for i in range(n if closed else n-1) for j in range(4)];return V,F+([] if closed else [(3,2,1,0),tuple((n-1)*4+j for j in range(4))])
def block(c,h,R=None): # a box: half sizes. its edges are broken by put(...,bevel=)
    h=A(h,float);V=A([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)])*h;return turn((V,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]),R,c)
def slab(P,t,o=(0,0,0),x=(1,0,0),y=(0,0,1)): # an outline with a thickness. P: points in the plane of x and y
    P=A(P,float);x,y=unit(x),unit(y);n=np.cross(x,y);n/=np.linalg.norm(n);k=len(P);B=A(o,float)+P[:,:1]*x+P[:,1:2]*y;V=np.concatenate([B+n*t/2,B-n*t/2]);return V,[tuple(range(k)),tuple(range(2*k-1,k-1,-1))]+[(i,k+i,k+(i+1)%k,(i+1)%k) for i in range(k)]
def lathe(P,n=48,c=(0,0,0),R=None,wob=None): # (radius, height) pairs, turned round z
    P=A(P,float);m=len(P);V=A([[r*cos(2*pi*i/n)*(1+(wob(2*pi*i/n,z) if wob else 0)),r*sin(2*pi*i/n)*(1+(wob(2*pi*i/n,z) if wob else 0)),z] for i in range(n) for r,z in P]);F=grid(n,m,True)
    if P[0][0]>1e-4:F.append(tuple(i*m for i in range(n))[::-1])
    if P[-1][0]>1e-4:F.append(tuple(i*m+m-1 for i in range(n)))
    return turn((V,F),R,c)
def rivets(L,r=.006,n=10,m=4,flat=.6):
    o=[]
    for p,d in L:
        a=np.linspace(0,pi/2,m+1);v,f=lathe([(r*cos(q),r*sin(q)*flat) for q in a[:-1]]+[(0.,r*flat)],n);o.append(turn((v,f),frame(d),p))
    return join(o)
def chain(P,r=.011,w=.0032,step=1.5,flat=1.35): # links along a line
    P=A(P,float);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];n=max(2,int(s[-1]/(r*step)));t=np.linspace(0,s[-1],n);Q=np.stack([np.interp(t,s,P[:,k]) for k in range(3)],1);o=[]
    for i in range(n-1):
        d=unit(Q[i+1]-Q[i]);u=unit(np.cross(d,[.13,.9,.31]));v=np.cross(d,u);x=u if i%2 else v;a=np.linspace(0,2*pi,18,endpoint=False);o.append(tube(A([(Q[i]+Q[i+1])/2+d*cos(q)*r*flat+x*sin(q)*r*.72 for q in a]),w,6,closed=True))
    return join(o)
def coil(a,b,r,w,turns,n=14,k=8):a,b=A(a,float),A(b,float);R=frame(b-a);t=np.linspace(0,1,int(turns*n));L=np.linalg.norm(b-a);return tube(A([a+R@A([cos(2*pi*turns*q)*r,sin(2*pi*turns*q)*r,L*q]) for q in t]),w,k)
def bolt(a,b,w=.008,jag=.10,seg=9,forks=3,seed=3): # lightning: one crooked line with small branches, never two side by side
    q=np.random.RandomState(seed);a,b=A(a,float),A(b,float);L=np.linalg.norm(b-a);X=frame(b-a);o=[]
    def line(a,b,w,seg,jag):
        L=np.linalg.norm(b-a);X=frame(b-a);t=np.linspace(0,1,seg+1);t[1:-1]+=q.uniform(-.35,.35,seg-1)/seg;P=A([a+(b-a)*k+(X[:,0]*q.uniform(-1,1)+X[:,1]*q.uniform(-.6,.6))*jag*L*(0<i<seg) for i,k in enumerate(t)]);W=w*(1-.55*t);V=[]
        o.append(tube(np.repeat(P,1,0),W,6));return P
    P=line(a,b,w,seg,jag)
    for i in range(forks):j=q.randint(1,seg-1);d=unit(P[j+1]-P[j]+X[:,0]*q.choice([-1,1])*q.uniform(.5,1.1)*np.linalg.norm(P[j+1]-P[j]));line(P[j],P[j]+d*L*q.uniform(.14,.30),w*.55,4,.12)
    return join(o)
def strands(roots,dirs,length,w=.0022,n=14,k=5,curl=.0,grav=(0,0,-1.),pull=1.,seed=5):
    q=np.random.RandomState(seed);o=[];t=np.linspace(0,1,n)
    for p,d in zip(roots,dirs):
        l=length*q.uniform(.7,1.15) if np.isscalar(length) else q.uniform(*length);d=unit(d);g=A(grav,float);x=unit(np.cross(d,[.2,.9,.1]));y=np.cross(d,x);ph=q.uniform(0,6);P=A([p+d*l*u*(1-.35*u*pull)+g*l*.55*pull*u*u+(x*sin(u*5+ph)+y*cos(u*4+ph))*curl*l*u for u in t]);o.append(tube(P,w*q.uniform(.7,1.2)*(1-.85*t**2),k,caps=False))
    return join(o)
# ---- shapes from a formula, as the forge makes them, turned into a skin
_LAT={}
def noise3(P,scale,seed=0,octaves=4,gain=.5):
    o=0;a=1.;s=0
    for i in range(octaves):
        k=(seed,i)
        if k not in _LAT:_LAT[k]=np.random.RandomState(seed*31+i).rand(24,24,24).astype(np.float32)*2-1
        c=(P*scale*2**i+seed*3.7+i*5.1).reshape(-1,3).T;o=o+a*map_coordinates(_LAT[k],c,order=1,mode='grid-wrap').reshape(P.shape[:-1]);s+=a;a*=gain
    return o/s*1.6
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def ell(p,c,r,R=None):q=p-A(c,np.float32);q=q if R is None else q@A(R,np.float32);r=A(r,np.float32);a=np.linalg.norm(q/r,axis=-1);b=np.linalg.norm(q/(r*r),axis=-1);return a*(a-1)/np.maximum(b,1e-6)
def cap(p,a,b,r0,r1=None):a,b=A(a,np.float32),A(b,np.float32);r1=r0 if r1 is None else r1;h=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);return np.linalg.norm(p-a-h[...,None]*(b-a),axis=-1)-(r0+(r1-r0)*h)
def rbox(p,c,h,r=.01,R=None):q=p-A(c,np.float32);q=q if R is None else q@A(R,np.float32);d=np.abs(q)-(A(h,np.float32)-r);return np.linalg.norm(np.maximum(d,0),axis=-1)+np.minimum(d.max(-1),0)-r
def sculpt(f,lo,hi,h=.006):
    from skimage.measure import marching_cubes as mc
    lo,hi=A(lo,float),A(hi,float);n=np.ceil((hi-lo)/h).astype(int)+1;X=np.stack(np.meshgrid(*[np.linspace(lo[i],lo[i]+h*(n[i]-1),n[i],dtype=np.float32) for i in range(3)],indexing='ij'),-1);D=np.concatenate([f(X[i:i+24]) for i in range(0,n[0],24)],0);V,F,_,_=mc(D,0.,spacing=(h,h,h));return V+lo,[tuple(int(j) for j in q[::-1]) for q in F]
# ---- stuffs. each writes how smooth it is and what light comes through, for the game's second picture
def co(M,scale=(1,1,1)):return M.n('ShaderNodeMapping',i_0=M.n('ShaderNodeTexCoord',out='Object'),i_Scale=scale)
def zed(M):return M.n('ShaderNodeSeparateXYZ',out=2,i_0=M.n('ShaderNodeTexCoord',out='Object'))
def edge(M,d=.008,lo=.95,hi=.62):return M.step(M.n('ShaderNodeAmbientOcclusion',out='AO',i_Distance=d,samples=4,inside=True,only_local=True),lo,hi)
def heat_(M,k):h=M.attr('heat');return M.mix(M.step(h,.35,1.),(1.,.045,.004),(1.,.42,.07)),M.math('MULTIPLY',M.math('POWER',h,2.2),k)
def metal(name,c=(.070,.073,.082),rust=(.12,.040,.016),ro=(.30,.72),amt=.4,wear=.7,hi=(.50,.51,.54),d=.008,bump=.0025,dirt=(.010,.008,.008),scale=1.,grime=.75,heat=0.,brush=None,coat=0.,me=1.):
    M=K.Mat(name);a=M.noise(6*scale,8,.62);b=M.noise(40*scale,6,.62,vec=None if brush is None else co(M,brush));cr=M.step(M.ao(.04),.30,.92);f=M.step(M.math('ADD',a,M.math('MULTIPLY',M.math('SUBTRACT',1.,cr),.22)),.72-.34*amt,.80-.34*amt)
    c=A(c);col=M.mix(b,tuple(c*.72),tuple(c*1.3));col=M.mix(f,col,M.mix(b,tuple(A(rust)*.45),rust));e=M.math('MULTIPLY',edge(M,d),M.math('MULTIPLY',M.step(b,.30,.55),wear)) if wear else 0.
    if wear:col=M.mix(e,col,hi)
    col=M.mix(M.math('MULTIPLY',M.math('SUBTRACT',1.,cr),grime),col,dirt);r=M.lerp(f,M.lerp(b,ro[0]-.07,ro[0]+.12),ro[1]);r=M.lerp(e,r,ro[0]*.75) if wear else r;k={}
    if heat:k['emit'],k['es']=heat_(M,heat)
    return M.end(col,r,M.math('MULTIPLY',M.math('SUBTRACT',1.,M.math('MULTIPLY',f,.85)),me),M.bump(M.math('ADD',M.math('MULTIPLY',a,1.3),M.math('ADD',M.math('MULTIPLY',b,.5),M.math('MULTIPLY',f,.35))),bump,.8),coat=coat,**k)
def gilt(name='gilt',c=(.60,.35,.10),pat=(.030,.085,.075),amt=.35,ro=.27,**k):return metal(name,c=c,rust=pat,ro=(ro,.72),amt=amt,wear=k.pop('wear',.45),hi=(.92,.66,.30),dirt=(.020,.010,.006),bump=k.pop('bump',.0022),**k)
def cloth(name,c=(.02,.02,.03),c2=None,ro=.78,sheen=.4,sheenc=(.6,.6,.8),weave=420,fold=.004,dust=None,dz=(.30,-.05),fray=0.,trim=None,trimc=None,thru=.05,stretch=(1.5,1.5,.35),spots=None,wet=None):
    # trim=(attribute, width, attribute along it, picture): a worked border
    M=K.Mat(name);c=A(c);c2=tuple(c*1.8+.006) if c2 is None else c2;a=M.noise(5,6,.6);w=M.n('ShaderNodeTexNoise',i_Scale=weave,i_Detail=2);cr=M.step(M.ao(.05),.25,.95);col=M.mix(M.step(a,.30,.72),tuple(c),c2);H=M.math('ADD',M.math('MULTIPLY',M.noise(17,5,vec=co(M,stretch)),1.),M.math('MULTIPLY',w,.12));r=ro
    if spots:col=M.mix(M.math('MULTIPLY',M.step(M.noise(9,8,.7),.55,.70),.6),col,spots)
    if dust:z=M.step(M.math('ADD',zed(M),M.math('MULTIPLY',a,.35)),dz[0],dz[1]);col=M.mix(M.math('MULTIPLY',z,.8),col,dust)
    col=M.mix(cr,tuple(c*.35),col);me=0.
    if trim:
        B=M.attr(trim[0]);on=M.step(B,trim[1]+.0015,trim[1]);bm,bh,_=M.image(trim[3],M.math('DIVIDE',B,trim[1]),M.math('DIVIDE',M.attr(trim[2]),trim[1]*2));t=trimc or((.62,.37,.11),(.030,.012,.016));f=M.step(M.noise(22,6),.52,.74);gc=M.mix(f,t[0],tuple(A(t[0])*.25+A([.004,.012,.012])));col=M.mix(on,col,M.mix(bm,t[1],gc));r=M.lerp(on,r,M.lerp(bm,.8,M.lerp(f,.32,.7)));me=M.math('MULTIPLY',M.math('MULTIPLY',on,bm),M.lerp(f,1.,.2));H=M.lerp(on,H,M.math('MULTIPLY',bh,1.4))
    k={}
    if wet:q=M.step(M.math('ADD',zed(M),M.math('MULTIPLY',a,.35)),wet[0],wet[1]);col=M.mix(M.math('MULTIPLY',q,.7),col,tuple(c*.2));r=M.lerp(M.math('MULTIPLY',q,.8),r,.2);k=dict(coat=M.math('MULTIPLY',q,.5),cr=.15)
    return M.end(col,r,me,M.bump(H,fold,.85),sheen=sheen,sheenc=sheenc,thru=thru,**k)
def leather(name,c=(.050,.018,.014),c2=(.12,.050,.032),ro=(.34,.62),cells=95,bump=.0022,wear=.35,coat=.25,sss=0.,spots=None):
    M=K.Mat(name);a=M.noise(6,6,.6);b=M.noise(30,6,.6);v=M.n('ShaderNodeTexVoronoi',out='Distance',feature='DISTANCE_TO_EDGE',i_Scale=cells);cr=M.step(M.ao(.04),.25,.95);col=M.mix(M.step(a,.32,.70),c,c2)
    if spots:col=M.mix(M.math('MULTIPLY',M.step(M.noise(13,7,.7),.54,.68),.7),col,spots)
    if wear:col=M.mix(M.math('MULTIPLY',edge(M,.006),M.math('MULTIPLY',M.step(b,.35,.6),wear)),col,tuple(A(c2)*2.4+.03))
    col=M.mix(cr,tuple(A(c)*.3),col);return M.end(col,M.lerp(b,*ro),0,M.bump(M.math('ADD',M.math('MULTIPLY',M.step(v,0,.10),.5),M.math('ADD',M.math('MULTIPLY',M.noise(20,5,vec=co(M,(1.4,1.4,.6))),1.5),M.math('MULTIPLY',b,.5))),bump,.8),coat=coat,cr=.25,sss=sss,scale=.01)
def skin(name='skin',c1=(.30,.24,.21),c2=(.13,.085,.080),deep=(.030,.014,.016),spot=(.10,.035,.035),sp=.4,vein=None,gloss=(.34,.55),coat=.35,sss=.35,sssr=(.55,.25,.15),bump=.0026,thru=.22,glow=None,crack=None,paint=()):
    M=K.Mat(name);a,b,c=M.noise(11,6,.6),M.noise(48,7,.65),M.noise(4,3);o=M.step(M.ao(.05),.30,.95);col=M.mix(M.step(a,.36,.68),c1,c2);col=M.mix(M.math('MULTIPLY',M.step(b,.56,.72),sp),col,spot);col=M.mix(M.math('MULTIPLY',M.step(c,.55,.75),.3),col,tuple(A(c1)*1.35))
    if vein:v=M.n('ShaderNodeTexVoronoi',out='Distance',feature='DISTANCE_TO_EDGE',i_Scale=17,i_Vector=M.n('ShaderNodeVectorMath',operation='ADD',i_0=co(M),i_1=M.n('ShaderNodeVectorMath',operation='SCALE',i_0=M.n('ShaderNodeTexNoise',out='Color',i_Scale=9),i_Scale=.10)));col=M.mix(M.math('MULTIPLY',M.step(v,.035,.005),.55),col,vein)
    for q,z in paint:col=M.mix(M.attr(q),col,z)
    col=M.mix(o,deep,col);p=M.n('ShaderNodeTexVoronoi',out='Distance',i_Scale=210);H=M.math('ADD',b,M.math('MULTIPLY',p,-.35));k={}
    if crack:q=M.n('ShaderNodeTexVoronoi',out='Distance',feature='DISTANCE_TO_EDGE',i_Scale=crack);z=M.math('MULTIPLY',M.step(q,.05,.006),M.step(M.noise(5,3),.42,.58));col=M.mix(z,col,deep);H=M.math('SUBTRACT',H,M.math('MULTIPLY',z,1.4))
    if glow:q=M.n('ShaderNodeTexVoronoi',out='Distance',feature='DISTANCE_TO_EDGE',i_Scale=glow[2]);k=dict(emit=glow[0],es=M.math('MULTIPLY',M.math('MULTIPLY',M.step(q,.024,.0),M.step(M.noise(4,3),.46,.62)),glow[1]))
    return M.end(col,M.lerp(b,*gloss),0,M.bump(H,bump,.75),sss=sss,sssr=sssr,scale=.012,coat=coat,cr=.2,thru=thru,**k)
def bone(name='bone',c1=(.58,.52,.40),c2=(.15,.12,.085),bump=.0015,coat=.3,grain=30,deep=(.03,.022,.016)):M=K.Mat(name);k=M.noise(grain,7,.62);cr=M.step(M.ao(.03),.30,.95);return M.end(M.mix(cr,deep,M.mix(M.step(k,.38,.70),c1,c2)),M.lerp(k,.30,.62),0,M.bump(M.math('ADD',M.noise(70,5),k),bump),sss=.25,sssr=(.5,.4,.25),scale=.008,coat=coat,thru=.30)
def stone(name='stone',c1=(.075,.075,.085),c2=(.022,.022,.028),ro=(.45,.85),bump=.006,wear=.6,hi=(.26,.26,.29),scale=1.,moss=None):
    M=K.Mat(name);a=M.noise(7*scale,9,.65);b=M.noise(36*scale,7,.65);cr=M.step(M.ao(.05),.25,.95);q=M.n('ShaderNodeTexVoronoi',out='Distance',feature='DISTANCE_TO_EDGE',i_Scale=7*scale);z=M.math('MULTIPLY',M.step(q,.03,.0),M.step(a,.45,.6));col=M.mix(M.step(a,.33,.68),c2,c1);col=M.mix(M.math('MULTIPLY',edge(M,.010),M.math('MULTIPLY',M.step(b,.35,.6),wear)),col,hi);col=M.mix(z,col,tuple(A(c2)*.3))
    if moss:col=M.mix(M.math('MULTIPLY',M.step(M.math('ADD',a,M.math('MULTIPLY',M.math('SUBTRACT',1.,cr),.2)),.55,.68),.8),col,moss)
    return M.end(M.mix(cr,tuple(A(c2)*.4),col),M.lerp(b,*ro),0,M.bump(M.math('SUBTRACT',M.math('ADD',M.math('MULTIPLY',a,1.4),M.math('MULTIPLY',b,.6)),M.math('MULTIPLY',z,.9)),bump,.9))
def wood(name='wood',c1=(.030,.026,.028),c2=(.10,.085,.075),ax=(1,1,.12),scale=60,bump=.004,coat=.15,thru=0.):M=K.Mat(name);k=M.noise(scale,6,.6,vec=co(M,ax));cr=M.step(M.ao(.04),.25,.95);return M.end(M.mix(cr,tuple(A(c1)*.3),M.mix(M.step(k,.35,.7),c1,c2)),M.lerp(k,.42,.75),0,M.bump(k,bump,.95),coat=coat,thru=thru)
def fire(name,c,e,eye=False): # hottest in the middle, its own colour towards the edge: one brightness all over makes a paper disc
    M=K.Mat(name);f=M.n('ShaderNodeLayerWeight',out='Facing',i_Blend=.5);v=M.n('ShaderNodeValue',out=None);v.name='heat';v.outputs[0].default_value=float(e);c=A(c,float);d=c/c.max();m=M.end((0,0,0),1.,0,emit=M.mix(M.step(f,.10,.80),tuple(d*.55+.45),tuple(d**1.5)),es=M.math('MULTIPLY',v.outputs[0],M.math('ADD',.14,M.math('MULTIPLY',.86,M.math('POWER',M.math('SUBTRACT',1.,f),2.)))));FIRE.append((m,float(e),eye));return m
def glassy(name,c,e=5.,base=(.004,.008,.016),scale=16,eye=False):M=K.Mat(name);v=M.step(M.noise(scale,5,.6,dist=1.2),.545,.60);return M.end(base,.05,0,None,coat=1.,cr=.02,emit=c,es=M.math('MULTIPLY',v,e))
def jelly(name,c,e,base=(.10,.30,.32)):M=K.Mat(name);f=M.n('ShaderNodeLayerWeight',out='Facing',i_Blend=.35);v=M.step(M.noise(26,4,.6,dist=.6),.50,.60);return M.end(base,.08,0,M.bump(M.noise(20,3),.004),sss=.6,sssr=(.4,.7,.7),scale=.03,coat=1.,emit=M.mix(v,c,tuple(A(c)*.15)),es=M.math('MULTIPLY',M.math('SUBTRACT',1.,M.math('MULTIPLY',f,.75)),e),thru=.9)
def porcelain(name,c=(.60,.62,.66),line=None,ro=.16,dirt=(.10,.10,.12),crackle=0.,grime=.6,seam=None):
    M=K.Mat(name);a=M.noise(5,5,.6);cr=M.step(M.ao(.05),.25,.95);col=M.mix(M.step(a,.35,.75),c,tuple(A(c)*.80));k={}
    if crackle:q=M.n('ShaderNodeTexVoronoi',out='Distance',feature='DISTANCE_TO_EDGE',i_Scale=crackle);col=M.mix(M.math('MULTIPLY',M.step(q,.050,.010),M.math('MULTIPLY',M.step(M.noise(3,3),.38,.60),.9)),col,line or(.05,.04,.05))
    col=M.mix(M.math('MULTIPLY',M.math('SUBTRACT',1.,cr),grime),col,dirt);return M.end(col,M.lerp(a,ro,ro+.14),0,M.bump(M.noise(9,4),.0012,.4),sss=.15,sssr=(.4,.4,.45),scale=.01,coat=.7,cr=.06,thru=.12)
def borders(kind='seams',w=192,h=384): # what is worked into a hem: two seams, and between them a sign of ours. x across, y along
    from PIL import Image,ImageDraw
    from scipy.ndimage import gaussian_filter as g
    Q=4;im=Image.new('L',(w*Q,h*Q),0);d=ImageDraw.Draw(im);W,H=w*Q,h*Q;L=lambda P,t:d.line([(x*W,y*H) for x,y in P],fill=255,width=int(t*W),joint='curve')
    for x,t in((.05,.045),(.13,.018),(.95,.045),(.87,.018)):L([(x,-.1),(x,1.1)],t)
    a=np.linspace(-.1,1.1,300)
    if kind=='thorn':
        L([(.5+.10*sin(q*2*pi*2),q) for q in a],.05)
        for i in range(-1,9):q=i/8+.02;s=1 if i%2 else -1;x=.5+.10*sin(q*2*pi*2);d.polygon([((x)*W,(q-.022)*H),((x+s*.24)*W,(q-.050)*H),((x)*W,(q+.022)*H)],fill=255)
    if kind=='arrows':
        for i in range(-1,6):
            for o in(0,.055):q=i/5+.1+o;L([(.24,q-.055),(.5,q),(.76,q-.055)],.05 if not o else .025)
    if kind=='jag':
        P=[(.5+(.20 if i%2 else -.20),i/10) for i in range(-1,12)];L(P,.05)
        for i in range(-1,12):q=i/10;x=.5+(.33 if i%2 else -.33);d.ellipse([(x-.03)*W,(q+.05-.015)*H,(x+.03)*W,(q+.05+.015)*H],fill=255)
    if kind=='eyes':
        for i in range(-1,4):
            q=i/3+.17;t=np.linspace(0,2*pi,60);L([(.5+.24*cos(k)*abs(cos(k))**.2,q+.055*sin(k)) for k in t],.030);d.ellipse([(.5-.07)*W,(q-.035)*H,(.5+.07)*W,(q+.035)*H],fill=255)
    if kind=='stitch':
        for i in range(-1,17):q=i/16;L([(.30,q-.018),(.70,q+.018)],.045)
    m=np.asarray(im.resize((w,h),Image.LANCZOS),float)/255;y,x=np.mgrid[0:h,0:w];th=.5+.5*sin(x*1.9+y*.9);return K.picture('trim_'+kind,np.stack([ss(.35,.6,m),np.clip(g(m,1.4,mode='wrap'),0,1)*(.8+.2*th),g(m,6,mode='wrap')],-1))
# ---- people: a body that nobody ever sees, what of it shows, and what they wear
HEAD=('head','neck','jaw','special','oris','orbic','levator','temporalis','oculi','risorius','eye');HAND=('wrist','finger','metacarpal','lowerarm02');REAL=np.zeros(mh.N,bool);REAL[mh.rng('body')]=True
class Person:
    def __init__(s,stand,sex='male',age=.5,muscle='average',weight='average',more={}):
        s.v=mh.human(age=age,muscle=muscle,weight=weight,more=more,sex=sex);s.b=mh.Body(s.v);stand(s.b);s.p=s.b.skin();s.hd=mh.weight(*HEAD)>.5;hw=mh.weight(*HAND)>.3;s.hR=hw&(s.v[:,0]<0);s.hL=hw&(s.v[:,0]>0);h2=mh.weight(*HAND,'lowerarm01')>.12;s.dR=h2&(s.v[:,0]<0);s.dL=h2&(s.v[:,0]>0);g=s.b.G['head'];s.toH=lambda q:np.asarray(q,float)@g[:3,:3].T+g[:3,3];s.ey=s.v[mh.rng('helper-l-eye')][:,2].mean();s.hy=s.b.h['head'][1];s.nb=s.b.at('neck01')+[0,.01,-.035]
        P,F,_=mh.part(s.p,REAL);s.tree=Tree(P,F);P,F,_=mh.part(s.p,REAL&s.hd);s.htree=Tree(P,F)
    def at(s,n,t=0):return s.b.at(n,t)
    def arm(s,q):return s.at('upperarm01.'+q),s.at('lowerarm01.'+q),s.at('wrist.'+q)
    def face(s,mat,name='face',sub=2,cut=None): # cut: what a hat or a hood hides (rest position, measured from the eyes)
        k=(mh.weight(*HEAD)>.15)&REAL;k=k if cut is None else k&~cut(s.v-A([0,s.hy,s.ey]));P,F,ids=mh.part(s.p,k);s.f0=s.v[ids]-A([0,s.hy,s.ey]);return put(name,(P,F),mat,'head',sub)
    def hands(s,mat,sub=2,which='RL'):
        for q in which:P,F,_=mh.part(s.p,(s.dR if q=='R' else s.dL)&REAL);put('hand'+q,(P,F),mat,q+'h',sub) # drawn further up the arm than sleeves reach down, or a gap shows
    def eyes(s,mat,r=.0128,k=1.,which='lr'):
        for q in which:put('eye'+q,ball(s.p[mh.rng(f'helper-{q}-eye')].mean(0),r,20,12,(k,1,1)),mat,'head')
    def shell(s,keep,off,mat,name,g='body',thick=.005,sub=1,lift=None,smooth=0): # a garment that fits: the faces it covers, pushed outwards. off: a number, or one for each point (rest position)
        P,F,ids=mh.part(s.p,keep&REAL);me=bpy.data.meshes.new('t');me.from_pydata([tuple(q) for q in P],[],F);me.update();N_=A([q.normal for q in me.vertices]);k=off(s.v[ids],P) if callable(off) else np.full(len(P),off);P=P+N_*np.asarray(k)[:,None]
        if lift is not None:P=lift(P,s.v[ids],N_)
        if smooth:
            nb=[set() for _ in P]
            for f in F:
                for i in range(len(f)):nb[f[i]].update((f[i-1],f[(i+1)%len(f)]))
            for _ in range(smooth):P=A([.5*P[i]+.5*P[list(nb[i])].mean(0) if nb[i] else P[i] for i in range(len(P))])
        return put(name,(P,F),mat,g,sub,thick,mo=1 if isinstance(mat,(list,tuple)) and len(mat)>1 else 0)
    def look(s,x,z,o=.0,far=.5):h,n=s.htree.ray(s.toH([x,s.hy-far,s.ey+z]),s.toH([0,1.,0])-s.toH([0,0,0]));return None if h is None else h+n*o # a point on the face: metres from the middle, and above the eyes
# ---- garments that fall: each stage falls onto what has fallen before. kept in $OUT/<figure>.npz
class Fall:
    def __init__(s,p=None,solid=()):
        s.O=[]
        if p is not None:P,F,_=mh.part(p,REAL);s.solid((P,F),.010,12)
        for vf in solid:s.solid(vf)
    def solid(s,vf,thick=.010,fr=12):o=stage.mesh(S,'solid',vf[0],vf[1]);o.hide_render=True;o.modifiers.new('c','COLLISION');o.collision.thickness_outer=thick;o.collision.cloth_friction=fr;s.O.append(o)
    def drape(s,name,V,closed,pin,mass=.35,bend=1.2,shrink=0,self_=False,damp=2.5):
        n,m=V.shape[:2];o=stage.mesh(S,'~'+name,V.reshape(-1,3),grid(n,m,closed));g=o.vertex_groups.new(name='pin');k=np.asarray(pin,float).ravel()
        for i in np.nonzero(k>0)[0]:g.add([int(i)],float(k[i]),'REPLACE')
        c=o.modifiers.new('cloth','CLOTH');t=c.settings;t.quality=7 if not FAST else 5;t.mass=mass;t.tension_stiffness=t.compression_stiffness=18;t.shear_stiffness=6;t.bending_stiffness=bend;t.air_damping=damp;t.tension_damping=t.compression_damping=8;t.vertex_group_mass='pin';t.pin_stiffness=1;t.shrink_min=shrink;q=c.collision_settings;q.collision_quality=3;q.distance_min=.006;q.use_self_collision=self_;q.self_distance_min=.006;c.point_cache.frame_start=1;c.point_cache.frame_end=200;o['nm']=[n,m];s.O.append(o)
    def settle(s,frames,wind=None):
        if FAST:frames=int(frames*.72)
        if wind is not None:
            bpy.ops.object.effector_add(type='WIND',location=(0,0,.6));w=bpy.context.object;w.field.strength=np.linalg.norm(wind);w.field.noise=1.5;w.matrix_world=stage.matrix(*[frame(wind)[:,i] for i in range(3)],A([0,0,.6])-unit(wind)*2);s.O.append(w)
        S.frame_start=1;S.frame_end=frames+1
        for f in range(1,frames+2):S.frame_set(f)
        dg=bpy.context.evaluated_depsgraph_get();R={}
        for o in s.O:
            if o.type=='MESH' and 'cloth' in o.modifiers:e=o.evaluated_get(dg);me=e.to_mesh();a=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',a);R[o.name]=a.reshape(-1,3);e.to_mesh_clear()
        for n,a in R.items():o=bpy.data.objects[n];o.modifiers.remove(o.modifiers['cloth']);o.data.vertices.foreach_set('co',a.ravel());o.data.update();o.modifiers.new('c','COLLISION');o.collision.thickness_outer=.012;o.collision.thickness_inner=.03;o.collision.cloth_friction=8
        S.frame_set(1);say('fallen:',*[n[1:] for n in R])
    def done(s):
        D={}
        for o in s.O:
            if o.name[0]=='~':n,m=o['nm'];D[o.name[1:]]=A([q.co for q in o.data.vertices]).reshape(n,m,3)
        for o in s.O:bpy.data.objects.remove(o,do_unlink=True)
        return D
def fallen(fn,key=None): # does fn(Fall) once and keeps the result
    f=f'{OUTD}/{key or NAME}.npz'
    g_=os.path.join(os.path.dirname(os.path.abspath(__file__)),'cloth',(key or NAME.removeprefix('F_'))+'.npz') # cloth that was looked at and found good. final renders (F_*) use exactly that: it falls differently every time a number changes
    if os.path.exists(g_) and (NAME.startswith('F_') or 'dress' not in sys.argv and not os.path.exists(f)):return {k:v.astype(float) for k,v in np.load(g_).items()}
    if os.path.exists(f) and 'dress' not in sys.argv:return dict(np.load(f))
    D=fn();np.savez(f,**D);return D
def robe(F,nb,name='robe',n=110,m=54,r0=(.10,.088),r1=(.215,.150),flare=(.05,.07),length=.95,folds=.012,mass=.35,bend=1.4,top=.02,y=-.02):
    if FAST:n,m=80,38
    a=np.linspace(0,2*pi,n,endpoint=False);t=np.linspace(0,1,m);Q,T=np.meshgrid(a,t,indexing='ij');w=folds*sin(Q*11)*ss(.1,.5,T)+folds*.65*sin(Q*23+2)*ss(.1,.5,T);V=np.stack([nb[0]+(r0[0]+(r1[0]-r0[0])*ss(0,.13,T)+flare[0]*T+w)*cos(Q),nb[1]+y-.01*T+(r0[1]+(r1[1]-r0[1])*ss(0,.20,T)+flare[1]*T+w)*sin(Q),nb[2]-top-T*length],-1);pin=np.zeros((n,m));pin[:,:3]=1;F.drape(name,V,True,pin,mass,bend)
def sleeve(F,P,side,w0=.088,w1=.15,name=None,n=56,m=60,reach=.94,hang=.75,frm=0.,mass=.35,bend=1.0,pin=2):
    if FAST:n,m=40,44
    a,e,w=P.arm(side);L1,L2=np.linalg.norm(e-a),np.linalg.norm(w-e);V=np.zeros((n,m,3));u0=(e-a)/L1;u1=(w-e)/L2;ref=A([0,0,1.])
    for j in range(m):
        k=frm+j/(m-1)*(L1+L2*reach-frm);c=a+u0*k if k<L1 else e+u1*(k-L1);q=ss(L1-.07,L1+.07,k);d=unit(u0*(1-q)+u1*q);x=np.cross(d,ref);x=unit(x) if np.linalg.norm(x)>.05 else A([1.,0,0]);y=np.cross(x,d);y=-y if y[2]>0 else y;r=w0+(w1-w0)*ss(L1*.7,L1+L2,k)
        for i in range(n):h=2*pi*i/n;r2=r*(1+.05*sin(h*7+j*.25)*ss(.1,.5,j/m));V[i,j]=c+x*cos(h)*r2+y*sin(h)*r2+y*(r-w0)*hang
    pn=np.zeros((n,m));pn[:,:pin]=1;F.drape(name or 'sleeve'+side,V,True,pn,mass,bend)
def mantle(F,nb,name='cope',n=128,m=54,open_=.20,r0=.088,length=1.02,clasp=(0,-.150,-.085),up=.085,mass=.45,bend=2.2,wide=1.05,front=.13):
    # a wide cape: a flat brim above the shoulders that falls. closed on the chest at clasp (from the neck), or open when clasp is None
    if FAST:n,m=96,42
    a=np.linspace(open_,2*pi-open_,n)-pi/2;t=np.linspace(0,1,m);Q,T=np.meshgrid(a,t,indexing='ij');wave=1+.05*T*sin(Q*17+.6)+.03*T*sin(Q*29);r=(r0+T*length)*wave;V=np.stack([nb[0]+r*cos(Q)*wide,nb[1]+r*sin(Q)*.95+.01,nb[2]+up-.10*np.minimum(r,.34)-.28*np.clip(r-.34,0,.30)-.75*np.clip(r-.64,0,9)+.035*T*sin(Q*13+1)],-1);pin=np.zeros((n,m));pin[:,0]=1;pin[:,1]=.6;fr=np.minimum(np.arange(n),np.arange(n)[::-1])
    if clasp is not None:
        c=nb+A(clasp)
        for i in range(n):
            if fr[i]<2:pin[i,:int(m*front)]=1
            e=np.exp(-(fr[i]/5.)**2);q=(np.exp(-((t-.10)/.06)**2)*e)[:,None];V[i]=V[i]*(1-q)+(c+[(-.022 if i>=n/2 else .022),0,0])*q
    F.drape(name,V,False,pin,mass,bend)
def hems(o,n,m,length,closed=False,r0=.088,open_=.20,all_=True): # how far every point of a mantle is from its edges, for a worked border
    a=np.linspace(open_,2*pi-open_,n);t=np.linspace(0,1,m);Q,T=np.meshgrid(a,t,indexing='ij');r=r0+T*length;i=np.arange(n)[:,None];ed=np.minimum(i,n-1-i)*(a[1]-a[0])*r if not closed else np.full((n,m),9.);hm=(1-T)*length*1.12;near=ed<=hm;fatt(o,'bd',np.where(near,ed,hm).ravel());fatt(o,'bl',np.where(near,T*length*1.12,Q*r).ravel())
# ---- light, four ways to stand, and the picture
def lamp(c,e,col,g='body',r=.05):l=bpy.data.lights.new('l','POINT');l.energy=e;l.color=col;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);o.location=c;S.collection.objects.link(o);LAMPS.append((o,A(c,float),float(e),g))
POSES={'i0':{},'i1':dict(up=.008,puff=.014,nod=1.2,lift=1.5,liftL=1.5),'hit':dict(lean=8,twist=-5,nod=7,lift=38,liftL=5,glow=1.3),'ow':dict(lean=-9,twist=6,nod=-11,roll=8,lift=-6,liftL=-9,glow=.35,eyes=.03)}
def seg(P,a,b):h=np.clip(((P-a)@(b-a))/((b-a)@(b-a)),0,1);return np.linalg.norm(P-a-h[:,None]*(b-a),axis=1),h
def bend(P,g,q,J,limb=0): # limb: a hand with some of its forearm, which stays in the sleeve. J: hip height z0..z1, neck, R/L: shoulder, elbow, wrist, and how much the hand turns back
    P=P.copy()
    for s,k in(('R',q.get('lift',0)),('L',q.get('liftL',0))):
        if s not in J or not k or not(g[0]==s or g=='body'):continue
        a,e,w=J[s][:3];back=J[s][3] if len(J[s])>3 else .6;d=unit(w-a);ax=unit(np.cross(d,[0,0,1.]));l=np.linalg.norm(e-a)
        if g==s+'h':R=rot(ax,k);W=a+R@(w-a);P=(P-a)@R.T+a;wt=ss(-.065,.010,(P-W)@unit(R@(w-e))) if limb else np.ones(len(P));c,n_=np.cos(np.radians(-k*back)*wt)[:,None],np.sin(np.radians(-k*back)*wt)[:,None];v=P-W;P=W+v*c+np.cross(ax,v)*n_+ax*(v@ax)[:,None]*(1-c);continue
        d1,h1=seg(P,a,e);d2,h2=seg(P,e,w);al=np.where(d1<d2,h1*l,l+h2*np.linalg.norm(w-e));wt=ss(.0,.13,al)*(1. if g==s else ss(.17,.05,np.minimum(d1,d2)))
        c,n_=np.cos(np.radians(k)*wt)[:,None],np.sin(np.radians(k)*wt)[:,None];v=P-a;P=a+v*c+np.cross(ax,v)*n_+ax*(v@ax)[:,None]*(1-c)
    if g=='head' and 'neck' in J:
        n=A(J['neck']);w=ss(n[2]-.05,n[2]+.05,P[:,2]);R=rot([1,0,0],q.get('nod',0))@rot([0,1,0],q.get('roll',0));P=P*(1-w)[:,None]+((P-n)@R.T+n)*w[:,None]
    z0,z1=J.get('hip',(0.,.32));w=ss(z0,z1,P[:,2])
    if q.get('puff'):k=1+q['puff']*np.exp(-((P[:,2]-.42)/.16)**2);P[:,:2]*=k[:,None];P[:,2]+=q.get('up',0)*w
    a=np.radians(q.get('lean',0))*w;y,z=P[:,1].copy(),P[:,2]-z0;P[:,1]=y*cos(a)-z*sin(a);P[:,2]=y*sin(a)+z*cos(a)+z0;a=np.radians(q.get('twist',0))*w;x,y=P[:,0].copy(),P[:,1].copy();P[:,0]=x*cos(a)-y*sin(a);P[:,1]=x*sin(a)+y*cos(a);return P
def show(J={},at=(0,-.05,.70),half=.62,k=1.,poses={},yaw=stage.YAW,pitch=stage.PITCH,world=1.):
    O=[o for o in S.collection.objects if o.type=='MESH' and not o.hide_render]
    say(NAME,'built',sum(len(o.data.vertices) for o in O),'points');stage.camera(S,at,half,yaw,pitch);stage.lights(S,[at[0]*0,-.05,at[2]-.08],k=k)
    for o in O:
        if any(m and any(m==f[0] for f in FIRE) for m in o.data.materials):o.visible_shadow=False
    dim=[]
    for m in {m for o in O for m in o.data.materials if m}: # whatever glows by a pattern goes dark with him too
        if any(m==f_[0] for f_ in FIRE):continue
        for n in list(m.node_tree.nodes):
            if n.type=='BSDF_PRINCIPLED' and n.inputs['Emission Strength'].is_linked:i=n.inputs['Emission Strength'];k_=m.node_tree.nodes.new('ShaderNodeMath');k_.operation='MULTIPLY';m.node_tree.links.new(i.links[0].from_socket,k_.inputs[0]);k_.inputs[1].default_value=1;m.node_tree.links.new(k_.outputs[0],i);dim.append(k_)
    base={}
    for o in O:a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',a);base[o.name]=a.reshape(-1,3)
    want=arg('pose','i0');want=list(POSES) if want=='all' else want.split(',');out=arg('out',NAME)
    for w in want:
        q={**POSES[w],**poses.get(w,{})}
        for o in O:
            g=GRP.get(o.name,'body');B_=ALT.get((o.name,w),base[o.name]) # ALT: a shape of its own for this pose
            if g=='still' and (o.name,w) not in ALT and w==want[0]:continue
            if g[0]=='>':a,b=g[1:].split('>');w_=GW[o.name][:,None];Z=bend(B_,a,q,J)*(1-w_)+bend(B_,b,q,J)*w_ # held at one end by a, at the other by b
            else:Z=bend(B_,g,q,J,o.name.startswith('hand')) if g!='still' else B_
            o.data.vertices.foreach_set('co',Z.ravel());o.data.update()
        for k_,v_ in ONLY.items():bpy.data.objects[k_].hide_render=w not in v_
        for o,c,e,g in LAMPS:o.location=bend(c[None],g,q,J)[0] if g!='still' else c;o.data.energy=e*q.get('glow',1)
        for m,e,eye in FIRE:
            for n in m.node_tree.nodes:
                if n.name=='heat':n.outputs[0].default_value=e*(q.get('eyes',q.get('glow',1)) if eye else q.get('glow',1)**(.7 if q.get('glow',1)>1 else 1.6))
        for n in dim:n.inputs[1].default_value=q.get('glow',1)**(.7 if q.get('glow',1)>1 else 2.)
        f=stage.shoot(S,f'{OUTD}/{out}_{w}',arg('res',576),min(arg('spp',12),32 if arg('res',576)>=1152 else 64),passes=True);stage.look(f,f'{OUTD}/{out}_{w}.png');say('seen',w)
# ---- more tailoring
def lay(tree,X,Z,n,m,o=.006,y=-1.2,back=0,sm=2): # cloth laid on what is there, from the front (back=1: from behind). X, Z: functions of u, v in 0..1
    TT=tree if isinstance(tree,(list,tuple)) else [tree];U,W=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,m),indexing='ij');x,z=X(U,W),Z(U,W);Y=np.zeros((n,m));sg=-1 if back else 1;last=None
    for i in range(n):
        for j in range(m):
            h=[h_ for h_,_ in(t.ray([x[i,j],sg*y,z[i,j]],[0,sg,0]) for t in TT) if h_ is not None];h=min(h,key=lambda q:sg*q[1]) if h else None;last=h[1] if h is not None else last;Y[i,j]=last if last is not None else 0
    if sm:Y=g1(g1(Y,sm,axis=0,mode='nearest'),sm,axis=1,mode='nearest')
    return np.stack([x,Y-sg*o,z],-1).reshape(-1,3),grid(n,m,flip=not back)
def collar(nb,h0=.05,h1=.14,r=(.094,.040),open_=.62,n=70,m=14,y=.012,lean=1.4,wide=1.05): # stands up round the neck, higher behind
    a=np.linspace(-pi/2+open_,1.5*pi-open_,n);w=np.linspace(0,1,m);Q,W=np.meshgrid(a,w,indexing='ij');bk=.5+.5*sin(Q);R=r[0]+r[1]*W**lean;return np.stack([nb[0]+R*cos(Q)*wide,nb[1]+y+R*sin(Q),nb[2]+.025+W*(h0+(h1-h0)*bk)],-1)
def refined(name): # a part with its smoothing worked in: points, faces, which way each looks. the part itself goes. for folds finer than the body's own net
    o=bpy.data.objects[name];e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());m=e.to_mesh();n=len(m.vertices);a=np.empty(n*3);m.vertices.foreach_get('co',a);q=np.empty(n*3);m.vertices.foreach_get('normal',q);F=[tuple(p.vertices) for p in m.polygons];V=a.reshape(-1,3).copy();N_=q.reshape(-1,3).copy();e.to_mesh_clear();GRP.pop(name,None);bpy.data.objects.remove(o);return V,F,N_
def _tips(s,q,ln=0):
    o=[]
    for i in range(1,6):a,b=s.at(f'finger{i}-3.{q}'),s.at(f'finger{i}-3.{q}',1);o.append((b+(b-a)*ln,unit(b-a)))
    return o
Person.tips=_tips
def _trace(s,XZ,n=40,o=.001,sm=1.): # a line on the face: points and which way the skin looks there
    Q=spline(XZ,n) if len(XZ)>2 else A([A(XZ[0])*(1-t)+A(XZ[1])*t for t in np.linspace(0,1,n)]);P=[];N_=[]
    for x,z in Q:
        h,k=s.htree.ray(s.toH([x,s.hy-.5,s.ey+z]),s.toH([0,1.,0])-s.toH([0,0,0]))
        if h is not None:P.append(h);N_.append(k)
    N_=g1(A(N_),2,axis=0,mode='nearest');return g1(A(P),sm,axis=0,mode='nearest')+N_*o,N_
Person.trace=_trace
def sew(P,N_,cnt,l=.012,w=.0011,lean=.35,seed=1): # stitches across a line
    q=np.random.RandomState(seed);P=A(P);o=[];T=np.gradient(P,axis=0)
    for k in np.linspace(.03,.97,cnt)*(len(P)-1):
        i=int(k);n=unit(N_[i]);t=unit(T[i]);x=unit(np.cross(n,t))*l*q.uniform(.75,1.2)+t*l*lean*q.uniform(-1,1);c=P[i];u=np.linspace(-1,1,9);o.append(tube(A([c+x*a*.5+n*(.0030*(1-a**4)-.0012) for a in u]),w,6))
    return join(o)
def warp(M,k=.05,s=8):return M.n('ShaderNodeVectorMath',operation='ADD',i_0=co(M),i_1=M.n('ShaderNodeVectorMath',operation='SCALE',i_0=M.n('ShaderNodeTexNoise',out='Color',i_Scale=s),i_Scale=k))
def patchwork(name,cols,scale=9,ro=(.36,.62),bump=.0035,thread=(.25,.03,.03),coat=.3,sheen=0.,dust=None):
    M=K.Mat(name);P=warp(M,.07,5);idc=M.n('ShaderNodeSeparateColor',out=0,i_0=M.n('ShaderNodeTexVoronoi',out='Color',i_Scale=scale,i_Vector=P));e=M.n('ShaderNodeTexVoronoi',out='Distance',feature='DISTANCE_TO_EDGE',i_Scale=scale,i_Vector=P);col=cols[0]
    for i,c in enumerate(cols[1:]):t=(i+1)/len(cols);col=M.mix(M.step(idc,t-.01,t+.01),col,c)
    a,b=M.noise(8,6,.6),M.noise(34,6,.6);cr=M.step(M.ao(.04),.25,.95);col=M.mix(M.math('MULTIPLY',M.step(a,.3,.75),.5),col,(.012,.006,.006));seam=M.step(e,.030,.008);w=M.math('SINE',M.math('MULTIPLY',zed(M),420.));st=M.math('MULTIPLY',M.step(w,.25,.55),M.math('MULTIPLY',M.step(e,.085,.070),M.step(e,.012,.020)))
    v=M.n('ShaderNodeTexVoronoi',out='Distance',feature='DISTANCE_TO_EDGE',i_Scale=110);col=M.mix(seam,col,(.010,.004,.004));col=M.mix(st,col,thread);col=M.mix(M.math('MULTIPLY',edge(M,.006),M.math('MULTIPLY',M.step(b,.35,.6),.35)),col,tuple(A(cols[0])*2.2+.03));col=M.mix(cr,(.006,.003,.003),col)
    H=M.math('ADD',M.math('SUBTRACT',M.math('ADD',M.math('MULTIPLY',M.step(e,0.,.07),1.),M.math('MULTIPLY',st,.6)),M.math('MULTIPLY',seam,.4)),M.math('ADD',M.math('MULTIPLY',M.step(v,0,.10),.12),M.math('MULTIPLY',M.noise(22,5,vec=co(M,(1.4,1.4,.6))),.7)));return M.end(col,M.lerp(b,*ro),0,M.bump(H,bump,.85),coat=coat,cr=.25,sheen=sheen)
def onto(T,x,z,o=0.,up=0): # the foremost point of several garments at this place
    H=[h for h in(t.ray([x,-1.2,z],[0,1,0]) for t in(T if isinstance(T,(list,tuple)) else [T])) if h[0] is not None]
    if not H:return None,None
    h,n=min(H,key=lambda q:q[0][1]);return h+A([0,-o,0])+n*up,n
def along(T,XZ,n=60,o=.006,sm=2.,closed=False): # a line laid over them
    Q=spline(XZ,n) if len(XZ)>2 else A([A(XZ[0],float)*(1-t)+A(XZ[1],float)*t for t in np.linspace(0,1,n)]);P=[onto(T,x,z,o) for x,z in Q];ok=[i for i,q in enumerate(P) if q[0] is not None];V=np.stack([np.interp(range(n),ok,[P[i][0][k] for i in ok]) for k in range(3)],1);N_=np.stack([np.interp(range(n),ok,[P[i][1][k] for i in ok]) for k in range(3)],1);V[:,0]=Q[:,0];V[:,2]=Q[:,1];return g1(V,sm,axis=0,mode='nearest'),N_
def tree_of(*names):
    o=[]
    for k in names:e=bpy.data.objects[k].evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();a=np.empty(len(e.vertices)*3);e.vertices.foreach_get('co',a);o.append(Tree(a.reshape(-1,3),[tuple(q.vertices) for q in e.polygons]))
    return o if len(o)>1 else o[0]
def cord(name,P,r,mat,a,b,at=.5,w=.5,n=8): # a line between two things that move apart: a holds its start, b its end
    P=A(P);V,F=tube(P,r,n);o=put(name,(V,F),mat,'>'+a+'>'+b);GW[o.name]=np.clip(np.repeat(ss(at-w,at+w,np.linspace(0,1,len(P))),n),0,1);return o
def dome(c,R,r,t0,t1,span=(-1.75,1.75),n=40,m=8,flare=0.): # a strip of an egg: r its half sizes, t0..t1 from its pole down, span round it
    a=np.linspace(*span,n);t=np.linspace(t0,t1,m);Q,T=np.meshgrid(a,t,indexing='ij');k=1+flare*((T-t0)/(t1-t0))**2;V=np.stack([sin(T)*sin(Q)*r[0]*k,-sin(T)*cos(Q)*r[1]*k,cos(T)*r[2]],-1);return (V.reshape(-1,3)@A(R).T+A(c),grid(n,m)),(V[:,-1]@A(R).T+A(c))
def lames(name,c,R,r,mat,rim,ts=(.05,.62,1.05,1.45),grow=.055,span=(-1.75,1.75),g='body',thick=.007,rr=.0036,flare=.05,sub=1): # a shoulder of plates, each over the next
    L=[]
    for i in range(len(ts)-1):
        vf,e=dome(c,R,A(r)*(1+grow*(len(ts)-2-i)),ts[i],ts[i+1]+.10,span,flare=flare);put(f'{name}{i}',vf,mat,g,sub=sub,thick=thick,off=1);L.append(tube(e,rr,8))
    return put(name+'rim',join(L),rim,g)
def scalp(P,cnt,keep,seed=3): # where hair grows: points on the head and which way the skin looks. keep(q): q from the eyes, rest position
    V,F,ids=mh.part(P.p,P.hd&REAL);q0=P.v[ids]-A([0,P.hy,P.ey]);R=np.random.RandomState(seed);T=[(f[0],f[i],f[i+1]) for f in F for i in range(1,len(f)-1)];T=A([t for t in T if keep(q0[list(t)].mean(0))]);a,b,c=V[T[:,0]],V[T[:,1]],V[T[:,2]];n=np.cross(b-a,c-a);ar=np.linalg.norm(n,axis=1);i=R.choice(len(T),cnt,p=ar/ar.sum());u,w=R.rand(2,cnt);f=u+w>1;u[f],w[f]=1-u[f],1-w[f];return a[i]+(b[i]-a[i])*u[:,None]+(c[i]-a[i])*w[:,None],n[i]/ar[i][:,None]
def tasset(name,T,x0,x1,z0,z1,mat,rim,o=.010,point=.25,n=13,m=18,g='body',thick=.006,rr=.0034): # a plate that hangs from a belt, with a point below
    vf=lay(T,lambda u,w:x0+(x1-x0)*(u*(1-.10*w)+.05*w),lambda u,w:z0+(z1-z0)*w*(1-point*np.abs(2*u-1)**1.6),n,m,o);put(name,vf,mat,g,sub=1,thick=thick,off=1);V=vf[0].reshape(n,m,3);L=np.concatenate([V[0],V[1:,-1],V[-1][::-1][1:]]);return tube(L,rr,8)
def _bones(s,q,r=.0062,arm=True): # a hand of nothing but bones, and the forearm that holds it
    L=[];W=s.at('wrist.'+q)
    def ph(a,b,r0,k=.72,big=1.35):
        t=np.linspace(0,1,11);L.append(tube(A([a+(b-a)*u for u in t]),r0*(k+(big-k)*np.maximum(np.exp(-(t/.14)**2),.86*np.exp(-((1-t)/.13)**2))),9))
    for i in range(1,6):
        k=[1.15,1.,1.05,1.,.86][i-1];b=s.at(f'finger{i}-1.{q}');w=W+(b-W)*.16
        if i>1:ph(w,b-(b-W)*.04,r*k*.95,.62,1.2)
        for j in range(1,4):ph(s.at(f'finger{i}-{j}.{q}'),s.at(f'finger{i}-{j}.{q}',1),r*k*(1.05-.14*j),.66,1.35)
    R=np.random.RandomState(3)
    for i in range(8):L.append(ball(W+(s.at(f'finger{2+i%4}-1.{q}')-W)*(.05+.10*(i//4))+R.normal(0,.0012,3),.0078,10,7,(1.1,1.1,.85)))
    if arm:
        e=s.at('lowerarm01.'+q);d=unit(W-e);x=unit(np.cross(d,s.b.G['wrist.'+q][:3,:3]@s.b.palm(q)[1]))
        for sg in(1,-1):t=np.linspace(0,1,16);L.append(tube(A([e+(W-e)*u*.985+x*sg*.011*(.5+1.1*sin(pi*u)) for u in t]),r*1.35*(.80+.55*np.maximum(np.exp(-(t/.10)**2),np.exp(-((1-t)/.08)**2))),10))
    return join(L)
Person.bones=_bones
# ---- what grows
def branch(p,d,l,r,dep,q,up=.18,kink=.34,n=11,fork=(2,3),shrink=.72,o=None,tips=None,k=9): # wood that divides
    o=[] if o is None else o;tips=[] if tips is None else tips;p=A(p,float);d=unit(d);P=[p]
    for i in range(n-1):d=unit(d+q.normal(0,kink/ n**.5,3)+A([0,0,up/n*2]));P.append(P[-1]+d*l/(n-1))
    P=A(P);t=np.linspace(0,1,n);o.append(tube(P,r*(1-.42*t)*(1+.10*sin(t*17+q.uniform(0,6))),max(5,k)))
    if dep<=0:o.append(cone(P[-1],d,r*.60,l*.35,n=max(5,k)));tips.append((P[-1],d));return o,tips
    for i in range(q.randint(*fork)+0 if fork[1]>fork[0] else fork[0]):
        x=unit(np.cross(d,q.normal(0,1,3)));branch(P[-1] if i<2 else P[int(n*.55)],unit(d+x*q.uniform(.45,.85)),l*shrink*q.uniform(.8,1.15),r*.60*q.uniform(.85,1.1),dep-1,q,up,kink,n,fork,shrink,o,tips,k-1)
    return o,tips
def thorns(P,r,cnt,l,q,back=.35,n=6): # along a line: P points, r their radius
    P=A(P,float);r=np.broadcast_to(np.asarray(r,float),(len(P),));T=np.gradient(P,axis=0);o=[]
    for i in np.linspace(1,len(P)-2,cnt).astype(int):
        t=unit(T[i]);x=unit(np.cross(t,q.normal(0,1,3)));o.append(cone(P[i]+x*r[i]*.6,x+t*back,min(r[i]*.75,l*.26),l*q.uniform(.7,1.25),bend=-t*l*.25,n=n,m=6))
    return join(o)
def foliage(Pn,D_,N_,l,w=.30,curl=.35,fold=.25,m=6,seed=4): # many leaves at once. each gets a number of its own (attribute id)
    q=np.random.RandomState(seed);k=len(Pn);Pn,D_,N_=A(Pn),A(D_),A(N_);D_=D_/np.linalg.norm(D_,axis=1)[:,None];X=np.cross(D_,N_);X/=np.linalg.norm(X,axis=1)[:,None]+1e-9;N2=np.cross(X,D_);l=np.broadcast_to(np.asarray(l,float),(k,))*q.uniform(.7,1.3,k);cu=curl*q.uniform(-.2,1.4,k);t=np.linspace(0,1,m);pr=np.sin(pi*t**.75)**.9;pr[0]=.10;pr[-1]=.0
    V=Pn[:,None,None]+D_[:,None,None]*(l[:,None]*t)[:,:,None,None]+N2[:,None,None]*((cu*l)[:,None]*t**2)[:,:,None,None]+X[:,None,None]*((w*l)[:,None]*pr)[:,:,None,None]*A([-1,0,1.])[None,None,:,None]+N2[:,None,None]*((fold*w*l)[:,None]*pr)[:,:,None,None]*A([1,0,1.])[None,None,:,None]
    F=[];b=[(i*3+j,i*3+j+1,(i+1)*3+j+1,(i+1)*3+j) for i in range(m-1) for j in range(2)];F=(A(b)[None]+np.arange(k)[:,None,None]*m*3).reshape(-1,4);return (V.reshape(-1,3),[tuple(int(x) for x in f) for f in F]),np.repeat(q.rand(k),m*3)
def scatter(name,cnt,keep,seed=3): # points on something, evenly by area, and which way it looks there
    e=bpy.data.objects[name].evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();V=np.empty(len(e.vertices)*3);e.vertices.foreach_get('co',V);V=V.reshape(-1,3);T=A([(p.vertices[0],p.vertices[i],p.vertices[i+1]) for p in e.polygons for i in range(1,len(p.vertices)-1)]);T=T[keep(V[T].mean(1))];q=np.random.RandomState(seed);a,b,c=V[T[:,0]],V[T[:,1]],V[T[:,2]];n=np.cross(b-a,c-a);ar=np.linalg.norm(n,axis=1)+1e-12;i=q.choice(len(T),cnt,p=ar/ar.sum());u,w=q.rand(2,cnt);f=u+w>1;u[f],w[f]=1-u[f],1-w[f];return a[i]+(b[i]-a[i])*u[:,None]+(c[i]-a[i])*w[:,None],n[i]/ar[i][:,None]
def leafy(name,cols,ro=(.40,.70),thru=.45,coat=.2):
    M=K.Mat(name);i=M.attr('id');col=cols[0]
    for j,c in enumerate(cols[1:]):t=(j+1)/len(cols);col=M.mix(M.step(i,t-.06,t+.06),col,c)
    b=M.noise(60,5,.6);cr=M.step(M.ao(.03),.2,.95);col=M.mix(M.math('MULTIPLY',M.step(M.noise(26,6,.7),.52,.66),.6),col,tuple(A(cols[-1])*.4));return M.end(M.mix(cr,tuple(A(cols[0])*.2),col),M.lerp(b,*ro),0,M.bump(b,.0014),coat=coat,thru=thru,sss=.1,sssr=(.3,.5,.1),scale=.006)
def loft(S_,n=48,c=(0,0,0),R=None,caps=True): # rings of any roundness on top of each other: (height, half width, half depth, squareness 2=round, forward)
    V=[]
    for q in S_:
        z,rx,ry,p=q[:4];fy=q[4] if len(q)>4 else 0;a=np.linspace(0,2*pi,n,endpoint=False);C_,S1=cos(a),sin(a);V.append(np.stack([rx*np.sign(C_)*np.abs(C_)**(2/p),fy+ry*np.sign(S1)*np.abs(S1)**(2/p),np.full(n,z)],1))
    V=A(V).transpose(1,0,2).reshape(-1,3);m=len(S_);F=grid(n,m,True)+([tuple(i*m for i in range(n))[::-1],tuple(i*m+m-1 for i in range(n))] if caps else []);return turn((V,F),R,c)
def plume(P_,r,seed=3,h=.0085,amp=.45,puffs=26,lump=1.,jit=.35,melt=.35): # smoke as a body: balls along a line, stirred
    q=np.random.RandomState(seed);P_=A(P_,float);r=np.broadcast_to(np.asarray(r,float),(len(P_),));t=np.linspace(0,len(P_)-1.001,puffs);i=t.astype(int);u=(t-i)[:,None];C=P_[i]*(1-u)+P_[np.minimum(i+1,len(P_)-1)]*u;rr=(r[i]*(1-u[:,0])+r[np.minimum(i+1,len(P_)-1)]*u[:,0])*q.uniform(.75,1.2,puffs);C=C+q.normal(0,jit,(puffs,3))*rr[:,None];lo,hi=(C-rr[:,None]*2.6-.012).min(0),(C+rr[:,None]*2.6+.012).max(0)
    def f(p):
        d=None
        for c,k in zip(C.astype(np.float32),rr):e=np.linalg.norm(p-c,axis=-1)-k;d=e if d is None else smin(d,e,melt*rr.mean())
        w=noise3(p,2.2*lump/ max(rr.mean()*10,.2),seed,4);return d+np.abs(w)*rr.mean()*amp-.12*rr.mean()
    return sculpt(f,lo,hi,h)
def smoky(name,c1=(.035,.030,.034),c2=(.11,.095,.10),glow=None,e=1.,ro=.95):
    M=K.Mat(name);a=M.noise(9,7,.62);cr=M.step(M.ao(.09),.15,.95);f=M.n('ShaderNodeLayerWeight',out='Facing',i_Blend=.4);col=M.mix(M.math('MULTIPLY',cr,M.step(a,.25,.7)),c1,c2);k={}
    if glow:h=M.attr('heat');k=dict(emit=M.mix(cr,glow,tuple(A(glow)*[.9,.45,.35])),es=M.math('MULTIPLY',M.math('MULTIPLY',M.math('POWER',h,1.6),M.math('ADD',M.math('SUBTRACT',1.05,cr),.06)),e))
    return M.end(col,ro,0,M.bump(a,.010,.7),sss=.25,sssr=(.4,.35,.35),scale=.03,thru=.75,alpha=M.math('MULTIPLY',M.attr('fade'),M.math('SUBTRACT',1.,M.math('MULTIPLY',M.math('POWER',f,3.),.75))),**k)
def moved(name,c=(0,0,0),k=1.,by=(0,0,0)): # makes something larger round a point, or puts it elsewhere
    o=bpy.data.objects[name];a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',a);a=(a.reshape(-1,3)-A(c))*k+A(c)+A(by);o.data.vertices.foreach_set('co',a.ravel());o.data.update();return o
def blaze(name,z0,z1,e=5.,cols=((1.,.05,.004),(1.,.26,.02),(1.,.72,.24)),scale=11): # fire seen through a hole: tongues that rise and cool
    M=K.Mat(name);n=M.noise(scale,6,.6,vec=co(M,(1,1,.42)),dist=1.4);h=M.n('ShaderNodeMapRange',i_Value=zed(M),i_From_Min=z0,i_From_Max=z1);t=M.math('SUBTRACT',M.math('ADD',M.math('MULTIPLY',n,1.7),.10),M.math('MULTIPLY',h,.62));col=M.mix(M.step(t,.45,.72),cols[0],cols[1]);col=M.mix(M.step(t,.68,.95),col,cols[2]);m=M.end((.01,.004,.002),1.,0,emit=col,es=M.math('MULTIPLY',M.math('POWER',M.step(t,.18,.95),1.5),e));return m
def coals(c,r,cnt,size,seed=3,flat=.35): # a bed of them: points, and how hot each is
    q=np.random.RandomState(seed);L=[];H=[]
    for i in range(cnt):
        a=q.uniform(0,2*pi);d=np.sqrt(q.rand())*r;p=A(c)+[d*cos(a),d*sin(a)*.6,q.uniform(0,flat*r)*(1-d/r*.6)];v,f=ball((0,0,0),1.,7,5);v=v*(1+.28*q.normal(0,1,(len(v),1)).clip(-1,1))*size*q.uniform(.6,1.25);L.append(turn((v,f),rot(q.normal(0,1,3),q.uniform(0,180)),p));H+=[np.clip(q.normal(.70,.22),.1,1)]*len(v)
    return join(L),A(H)
def coal(name='coal',e=7.):M=K.Mat(name);n=M.noise(70,5,.65);h=M.math('MULTIPLY',M.attr('heat'),M.step(n,.62,.36));return M.end((.016,.013,.013),.85,0,M.bump(n,.004),emit=M.mix(M.step(h,.3,1.),(1.,.045,.004),(1.,.40,.06)),es=M.math('MULTIPLY',M.math('POWER',h,1.8),e))
def faded(o,z0,z1,x0=.47,x1=.585):a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',a);a=a.reshape(-1,3);fatt(o,'fade',(1-ss(z0,z1,a[:,2]))*(1-ss(x0,x1,np.abs((a-A([0,-.05,0]))@stage.axes()[0])))) # smoke thins out before the picture ends
def gauge(c,d,r,face,rim,hand): # a dial: returns what to put
    R=frame(d,(0,0,1));return [(lathe([(r*1.02,-.010),(r*1.16,-.008),(r*1.16,.010),(r*1.0,.014),(r*.96,.006)],36,c,R),rim),(lathe([(0,.004),(r*.98,.004)][::-1],36,c,R),face),(tube(A([c+R@A([0,0,.0075]),c+R@A([r*.70*cos(2.4),r*.70*sin(2.4),.0075])]),r*.045,6),hand)]
ONLY={} # what's there only in some poses: name -> poses
def hood(P,h=.30,w=.128,d=.140,open0=.95,mat=None,rim=None,back=.10,droop=.10,n=64,m=30,g='head',name='hood',dz=-.115,thick=.008): # a deep hood round the head: from the neck up to a tip that falls back. returns its front edge
    a0=np.linspace(0,1,n);t=np.linspace(0,1,m);V=np.zeros((n,m,3))
    for j,q in enumerate(t):
        r=np.sqrt(max(0,1-(max(0,q-.42)/.58)**2.3));op=open0*(1-.96*ss(.55,.99,q)) if q>.55 else open0*(.62+.38*ss(0,.45,q));a=np.linspace(-pi/2+op,1.5*pi-op,n);cy=P.hy+.030+back*q**2.2;wv=1+.055*sin(a*7+q*3)*(1-q)**.7+.035*sin(a*13+1)*(1-q);V[:,j]=np.stack([(w*r+.004)*cos(a)*wv*(1+.10*(1-q)),cy+(d*r+.004)*sin(a)*wv,np.full(n,P.ey+dz+h*q)+.030*ss(.5,1,q)*0-droop*np.clip(sin(a),0,1)*q**3*.6+.020*np.clip(-sin(a),0,1)*q],-1)
    V=P.toH(V.reshape(-1,3)).reshape(n,m,3);o=put(name,(V.reshape(-1,3),grid(n,m)),mat,g,sub=1,thick=thick,mo=1 if isinstance(mat,(list,tuple)) and len(mat)>1 else 0,off=1);E=np.concatenate([V[0],V[-1][::-1][1:]]);E=np.stack([g1(E[:,k],1.2,mode='nearest') for k in range(3)],1)
    if rim:put(name+'rim',tube(E,.0066,9),rim,g)
    return o,V,E
def drawn(name,w,h,fn): # a picture made with numbers: fn(x,y) for x,y in -1..1, back come up to three layers
    x,y=np.meshgrid(np.linspace(-1,1,w),np.linspace(1,-1,h));L=fn(x,y);L=list(L) if isinstance(L,(tuple,list)) else [L];L+= [np.zeros_like(x)]*(3-len(L));return K.picture(name,np.stack(L,-1).astype(np.float32))
def uvs(o,u,v):fatt(o,'pu',u);fatt(o,'pv',v)
def what(sx,sz,at,half,r=.02): # which things lie at this place of the picture (0..1 from the left, 0..1 from the top)
    R_,U_,F_=stage.axes();X=(sx-.5)*2*half;Y=(.5-sz)*2*half
    for o in S.collection.objects:
        if o.type!='MESH':continue
        a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',a);p=a.reshape(-1,3)-A(at);d=np.hypot(p@R_-X,p@U_-Y);i=np.nonzero(d<r)[0]
        if len(i):print(o.name,len(i),'nearest',round(float((p[i]@F_).min()),3),A(p[i[np.argmin(p[i]@F_)]]+A(at)).round(3))
def _on(s,tree,XZ,n=40,o=.001,sm=1.): # a line on something that lies over the face: x from the middle, z from the eyes
    Q=spline(XZ,n);d=s.toH([0,1.,0])-s.toH([0,0,0]);P=[];N_=[]
    for x,z in Q:
        h,k=tree.ray(s.toH([x,s.hy-.5,s.ey+z]),d)
        if h is not None:P.append(h);N_.append(k if k@d<0 else -k)
    return g1(A(P),sm,axis=0,mode='nearest')+A(N_)*o,A(N_)
Person.on=_on
