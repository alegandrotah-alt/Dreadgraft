# small shapes as numbers, and materials that also write what the game's second picture needs (how smooth, how much light comes through)
import numpy as np,bpy,math
from numpy import sin,cos,pi
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def spline(P,n):
    P=np.asarray(P,float);k=len(P);t=np.linspace(0,k-1,n);o=[]
    for q in t:
        i=min(int(q),k-2);u=q-i;a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,k-1)];o.append(.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u**3))
    return np.array(o)
def tube(P,r,n=12,closed=False,flat=1.,caps=True,up=(0,0,1)):
    P=np.asarray(P,float);m=len(P);r=np.broadcast_to(np.asarray(r,float),(m,));T=np.gradient(P,axis=0) if not closed else (np.roll(P,-1,0)-np.roll(P,1,0));T/=np.linalg.norm(T,axis=1)[:,None]+1e-12;u=np.array(up,float)
    if abs(u@T[0])>.95:u=np.array([1.,0,0])
    x=np.cross(T[0],u);x/=np.linalg.norm(x);V=[]
    for i in range(m):
        x=x-T[i]*(x@T[i]);x/=np.linalg.norm(x)+1e-12;y=np.cross(T[i],x)
        for j in range(n):a=2*pi*j/n;V.append(P[i]+(x*cos(a)+y*sin(a)*flat)*r[i])
    F=[]
    for i in range(m if closed else m-1):
        for j in range(n):a=i*n+j;b=i*n+(j+1)%n;k=((i+1)%m)*n;F.append((a,b,k+(j+1)%n,k+j))
    if caps and not closed:F+= [tuple(range(n))[::-1],tuple((m-1)*n+j for j in range(n))]
    return np.array(V),F
def ring(c,R,r,normal=(0,-1,0),n=64,k=12,sx=1.,arc=(0,2*pi),wob=None):
    N=np.array(normal,float);N/=np.linalg.norm(N);u=np.array([0,0,1.]) if abs(N[2])<.9 else np.array([1.,0,0]);x=np.cross(u,N);x/=np.linalg.norm(x);y=np.cross(N,x);full=abs(arc[1]-arc[0]-2*pi)<1e-6;a=np.linspace(*arc,n,endpoint=not full);P=np.array([np.array(c)+(x*cos(t)*sx+y*sin(t))*R*(1+(wob(t) if wob else 0)) for t in a]);return tube(P,r,k,closed=full),x,y
def cone(p,d,r,l,bend=(0,0,0),n=8,m=9,tip=.03):
    d=np.array(d,float);d/=np.linalg.norm(d);t=np.linspace(0,1,m);P=np.array([np.array(p)+d*l*q+np.array(bend,float)*l*q*q for q in t]);return tube(P,r*np.maximum((1-t)**.85,tip),n)
def ball(c,r,n=24,m=14,sc=(1,1,1)):
    V=[];F=[]
    for i in range(m+1):
        for j in range(n):a,b=pi*i/m,2*pi*j/n;V.append(np.array(c)+np.array([sin(a)*cos(b)*sc[0],sin(a)*sin(b)*sc[1],cos(a)*sc[2]])*r)
    for i in range(m):
        for j in range(n):F.append((i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n))
    return np.array(V),F
def join(L):
    V=[];F=[];k=0
    for v,f in L:V.append(v);F+=[tuple(i+k for i in q) for q in f];k+=len(v)
    return np.concatenate(V),F
class Mat:
    def __init__(s,name):
        M=bpy.data.materials.new(name)
        if not M.node_tree:M.use_nodes=True
        s.m=M;s.t=M.node_tree;s.t.nodes.clear()
    def n(s,ty,out=0,**k):
        q=s.t.nodes.new(ty)
        for a,b in k.items():
            if a.startswith('i_'):s.put(q.inputs[int(a[2:]) if a[2:].isdigit() else a[2:].replace('_',' ')],b)
            else:setattr(q,a,b)
        return q if out is None else q.outputs[out]
    def put(s,i,b):
        if hasattr(b,'is_output'):s.t.links.new(b,i)
        elif isinstance(b,(tuple,list,np.ndarray)) and len(b)==3 and i.type=='RGBA':i.default_value=(*b,1)
        else:i.default_value=b
    def math(s,op,a,b=0,c=0,clamp=False):return s.n('ShaderNodeMath',operation=op,use_clamp=clamp,i_0=a,i_1=b,i_2=c)
    def step(s,x,a,b):return s.n('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP',i_Value=x,i_From_Min=a,i_From_Max=b)
    def mix(s,f,a,b):
        q=s.t.nodes.new('ShaderNodeMix');q.data_type='RGBA';s.put(q.inputs[0],f);s.put(q.inputs[6],a if hasattr(a,'is_output') else (*a,1));s.put(q.inputs[7],b if hasattr(b,'is_output') else (*b,1));return q.outputs[2]
    def lerp(s,f,a,b):return s.math('ADD',s.math('MULTIPLY',a,s.math('SUBTRACT',1.,f)),s.math('MULTIPLY',b,f))
    def noise(s,scale,detail=5,rough=.55,vec=None,dist=0.):
        k=dict(i_Scale=scale,i_Detail=detail,i_Roughness=rough,i_Distortion=dist);
        k['i_Vector']=vec if vec is not None else s.n('ShaderNodeTexCoord',out='Object');return s.n('ShaderNodeTexNoise',**k)
    def attr(s,name):return s.n('ShaderNodeAttribute',out='Fac',attribute_name=name)
    def image(s,img,u,v):
        c=s.n('ShaderNodeCombineXYZ',i_0=u,i_1=v,i_2=0.);q=s.n('ShaderNodeTexImage',out=None,image=img,interpolation='Cubic',extension='REPEAT');s.put(q.inputs[0],c);x=s.n('ShaderNodeSeparateColor',out=None,i_0=q.outputs[0]);return x.outputs[0],x.outputs[1],x.outputs[2]
    def bump(s,h,dist,strength=1.,normal=None):
        k=dict(i_Height=h,i_Distance=dist,i_Strength=strength)
        if normal is not None:k['i_Normal']=normal
        return s.n('ShaderNodeBump',**k)
    def ao(s,d=.06):return s.n('ShaderNodeAmbientOcclusion',out='AO',i_Distance=d,samples=8)
    def end(s,col,ro,me=0.,nor=None,sss=0.,sssr=(.3,.2,.12),scale=.02,coat=0.,cr=.12,sheen=0.,sheenc=(1,1,1),emit=None,es=0.,thru=0.,trans=0.,alpha=None,spec=.5):
        q=s.n('ShaderNodeBsdfPrincipled',out=None);P=lambda a,b:s.put(q.inputs[a],b);P('Base Color',col);P('Roughness',ro);P('Metallic',me);P('Specular IOR Level',spec)
        if nor is not None:P('Normal',nor)
        if sss:P('Subsurface Weight',sss);q.inputs['Subsurface Radius'].default_value=sssr;P('Subsurface Scale',scale)
        if coat:P('Coat Weight',coat);P('Coat Roughness',cr)
        if sheen:P('Sheen Weight',sheen);P('Sheen Roughness',.4);q.inputs['Sheen Tint'].default_value=(*sheenc,1)
        if emit is not None:P('Emission Color',emit);P('Emission Strength',es)
        if trans:P('Transmission Weight',trans)
        if alpha is not None:P('Alpha',alpha)
        o=s.n('ShaderNodeOutputMaterial',out=None);s.t.links.new(q.outputs[0],o.inputs[0]);
        for a,b in(('rough',s.math('SUBTRACT',1.,ro) if not coat else s.math('MAXIMUM',s.math('SUBTRACT',1.,ro),.8*coat if not hasattr(coat,'is_output') else s.math('MULTIPLY',coat,.8))),('thru',thru)):
            z=s.n('ShaderNodeOutputAOV',out=None,aov_name=a);s.put(z.inputs['Value'],b)
        return s.m
def picture(name,a):
    h,w=a.shape[:2];im=bpy.data.images.new(name,w,h,alpha=False,float_buffer=True);im.colorspace_settings.name='Non-Color';b=np.ones((h,w,4),np.float32);b[...,:3]=a[::-1];im.pixels.foreach_set(b.ravel());im.pack();return im
# scales that lie over each other, a row at a time: height, rim, and a number for each scale
def scales(n=512,k=4):
    y,x=np.mgrid[0:n,0:n]/n*k;H=np.zeros((n,n));R=np.zeros((n,n));I=np.zeros((n,n));best=np.full((n,n),-1e9)
    for r in range(-1,k*2+2):
        cy=r*.5;off=.5*(r%2);cx=np.floor(x-off+.5)+off;dx=x-cx;dy=y-cy;d=np.sqrt(dx*dx+(dy*.92)**2);inside=(d<.56)&(dy>-.56);z=r+0.;h=(.35+.65*np.clip(1-(d/.56)**2,0,1))+.25*np.clip(dy/.56,-1,1)
        m=inside&(z>best);H[m]=h[m];R[m]=ss(.42,.53,d)[m];I[m]=(sin((cx+k*0)*12.9+(r%(2*k))*78.2)*43758.5%1)[m];best[m]=z
    return np.stack([H/H.max(),R,I],-1)
# gold thread on a band: two seams, waves, and between them the fork of the Abyss. x across, y along
def band(w=192,h=384):
    from PIL import Image,ImageDraw
    S=4;im=Image.new('L',(w*S,h*S),0);d=ImageDraw.Draw(im);W,H=w*S,h*S;L=lambda P,t:d.line([(x*W,y*H) for x,y in P],fill=255,width=int(t*W),joint='curve')
    for x,t in((.05,.045),(.13,.018),(.95,.045),(.87,.018)):L([(x,-.1),(x,1.1)],t)
    a=np.linspace(-.1,1.1,300);
    for s_ in(1,-1):L([(.5+s_*(.27+.045*sin(q*2*pi*4)),q) for q in a],.016)
    for cy in(.27,.77):
        L([(.5,cy+.17),(.5,cy-.16)],.045)
        for s_ in(1,-1):t=np.linspace(0,1,40);L([(.5+s_*.17*sin(q*pi/2)**.8,cy+.045-.045*(1-cos(q*pi/2))-.17*ss(.35,1,q)) for q in t],.036)
        for s_ in(-.17,0,.17):q=cy-.17 if s_ else cy-.20;d.polygon([((.5+s_)*W,(q-.035)*H),((.5+s_-.045)*W,(q+.02)*H),((.5+s_+.045)*W,(q+.02)*H)],fill=255)
        d.ellipse([(.5-.055)*W,(cy+.17-.0275)*H,(.5+.055)*W,(cy+.17+.0275)*H],fill=0,outline=255,width=int(.03*W)) # a ring at its foot: a bar there would make a cross
    for cy in(.02,.52,1.02):d.ellipse([(.5-.06)*W,(cy-.03)*H,(.5+.06)*W,(cy+.03)*H],outline=255,width=int(.022*W))
    m=np.asarray(im.resize((w,h),Image.LANCZOS),float)/255
    from scipy.ndimage import gaussian_filter as g
    y,x=np.mgrid[0:h,0:w];th=.5+.5*sin(x*1.9+y*.9);H_=np.clip(g(m,1.4,mode='wrap')*1.0,0,1)*(.8+.2*th);return np.stack([ss(.35,.6,m),H_,g(m,6,mode='wrap')],-1)
