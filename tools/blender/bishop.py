# the Bishop himself: python bishop.py [res=1152 spp=56 out=bishop]   -> $OUT/<out>.exr with all its layers, and a .png to look at
import sys,os;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);OUTD=os.environ.get('OUT','/tmp/blender');os.makedirs(OUTD,exist_ok=True)
import body as mh,stage,parts as K,bpy,numpy as np,time,math
from numpy import sin,cos,pi
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from bishop_pose import *
ss=K.ss;T0=time.time();say=lambda *a:print(f'{time.time()-T0:6.1f}',*a,flush=True);arg=lambda n,d:next((type(d)(a.split('=')[1]) for a in sys.argv if a.startswith(n+'=')),d)
RES,SPP,OUT,HALF,TZ=arg('res',720),arg('spp',24),arg('out','b2'),arg('half',.62),arg('tz',.70);R=np.random.RandomState(7)
s=stage.fresh();D=np.load(OUTD+'/bishop.npz')
nb,cl=D['nb'],D['clasp'];n,m,n2,m2,ns,ms=[int(D[k]) for k in('n','m','n2','m2','ns','ms')]
def grid(n,m,c):return [(i*m+j,((i+1)%n)*m+j,((i+1)%n)*m+j+1,i*m+j+1) for i in range(n if c else n-1) for j in range(m-1)]
def fatt(o,name,a):q=o.data.attributes.new(name,'FLOAT','POINT');q.data.foreach_set('value',np.asarray(a,np.float32).ravel())
def put(name,vf,mat,sub=0,thick=0,smooth=True,off=-1,mo=0):
    o=stage.mesh(s,name,vf[0],vf[1],None,smooth);
    for q in (mat if isinstance(mat,(list,tuple)) else [mat]):o.data.materials.append(q)
    if sub:q=o.modifiers.new('sub','SUBSURF');q.levels=q.render_levels=sub
    if thick:q=o.modifiers.new('thick','SOLIDIFY');q.thickness=thick;q.offset=off;q.material_offset=mo;q.material_offset_rim=mo;q.use_even_offset=False
    return o
# ---- what things are made of
SC=K.picture('scales',K.scales());BD=K.picture('band',K.band())
NAVY,NAVY2,GOLD,PATINA=(.010,.028,.085),(.022,.075,.17),(.72,.43,.13),(.035,.13,.12)
def goldmix(M,h=0.):
    f=M.step(M.math('ADD',M.noise(22,6),M.math('MULTIPLY',M.step(M.ao(.03),.95,.35),.35)),.50,.78);return M.mix(f,GOLD,PATINA),M.lerp(f,.30,.72),M.lerp(f,1.,.15)
def cloth_mat(name,u,v,band_,ground=NAVY,rim=NAVY2,scale=1.,wetz=.10):
    M=K.Mat(name);U,V=M.attr(u),M.attr(v);h,r,i=M.image(SC,U,V);B=M.attr(band_[0]);bw=band_[1];inb=M.step(B,bw+.0015,bw);bm,bh,_=M.image(BD,M.math('DIVIDE',B,bw),M.math('DIVIDE',M.attr(band_[2]),bw*2))
    z=M.n('ShaderNodeSeparateXYZ',out=2,i_0=M.n('ShaderNodeTexCoord',out='Object'));st=M.noise(5,6,.6);wet=M.step(M.math('ADD',z,M.math('MULTIPLY',st,.35)),wetz+.32,wetz-.05);salt=M.math('MULTIPLY',M.step(M.noise(9,8,.7),.56,.74),.5)
    col=M.mix(M.math('MULTIPLY',r,.75),ground,rim);col=M.mix(M.math('MULTIPLY',i,.45),col,(.030,.050,.12));col=M.mix(salt,col,(.10,.15,.17));col=M.mix(M.math('MULTIPLY',wet,.72),col,(.004,.010,.022))
    gc,gr,gm=goldmix(M);on=M.math('MULTIPLY',inb,bm);bg=M.mix(.5,(.05,.012,.02),(.03,.02,.05));col=M.mix(inb,col,M.mix(bm,bg,gc));ro=M.lerp(inb,M.lerp(h,.66,.40),M.lerp(bm,.8,gr));ro=M.lerp(M.math('MULTIPLY',wet,.8),ro,.20)
    weave=M.n('ShaderNodeTexNoise',i_Scale=420,i_Detail=2);H=M.lerp(inb,M.math('ADD',M.math('MULTIPLY',h,1.),M.math('MULTIPLY',weave,.10)),M.math('ADD',M.math('MULTIPLY',bh,1.6),M.math('MULTIPLY',weave,.10)))
    return M.end(col,ro,M.math('MULTIPLY',on,gm),M.bump(H,.0042*scale,.85),sheen=.35,sheenc=(.35,.5,.9),coat=M.math('MULTIPLY',wet,.5),cr=.15)
def lining():M=K.Mat('lining');k=M.noise(7,5);return M.end(M.mix(k,(.20,.012,.018),(.055,.004,.010)),.72,0,M.bump(M.n('ShaderNodeTexNoise',i_Scale=300,i_Detail=2),.001),sheen=.8,sheenc=(1,.35,.3))
def linen():
    M=K.Mat('linen');z=M.n('ShaderNodeSeparateXYZ',out=2,i_0=M.n('ShaderNodeTexCoord',out='Object'));k=M.noise(6,7,.65);w=M.step(M.math('ADD',z,M.math('MULTIPLY',k,.6)),.72,.12);c=M.mix(M.step(k,.35,.75),(.070,.105,.115),(.022,.042,.052));c=M.mix(M.math('MULTIPLY',w,.85),c,(.006,.016,.022))
    return M.end(c,M.lerp(w,.85,.35),0,M.bump(M.math('ADD',M.n('ShaderNodeTexNoise',i_Scale=260,i_Detail=3),M.math('MULTIPLY',M.noise(38,6),1.2)),.0016,.8),coat=M.math('MULTIPLY',w,.35),thru=.10)
def gold():M=K.Mat('gold');c,r,me=goldmix(M);return M.end(c,r,me,M.bump(M.math('ADD',M.noise(45,6),M.math('MULTIPLY',M.noise(160,4),.4)),.0035,.7))
def skin():
    M=K.Mat('skin');a,b,c=M.noise(11,6,.6),M.noise(48,7,.65),M.noise(4,3);o=M.step(M.ao(.05),.35,.95);col=M.mix(M.step(a,.38,.68),(.085,.22,.21),(.030,.095,.115));col=M.mix(M.math('MULTIPLY',M.step(b,.56,.72),.55),col,(.012,.040,.060));col=M.mix(M.math('MULTIPLY',M.step(c,.55,.75),.35),col,(.16,.24,.20));col=M.mix(o,(.012,.022,.035),col)
    v=M.n('ShaderNodeTexVoronoi',out='Distance',i_Scale=210);return M.end(col,M.lerp(b,.30,.52),0,M.bump(M.math('ADD',M.math('MULTIPLY',b,1.),M.math('MULTIPLY',v,-.35)),.0032,.75),sss=.30,sssr=(.25,.5,.45),scale=.012,coat=.65,cr=.16,thru=.22)
def bone(c1=(.62,.58,.44),c2=(.16,.17,.12),name='bone'):M=K.Mat(name);k=M.noise(30,6);return M.end(M.mix(M.step(k,.40,.72),c1,c2),M.lerp(k,.28,.6),0,M.bump(M.noise(70,5),.0012),sss=.25,sssr=(.5,.4,.25),scale=.008,coat=.4,thru=.35)
def shell_():M=K.Mat('shell');k=M.noise(60,6);return M.end(M.mix(M.step(k,.35,.7),(.42,.44,.40),(.12,.15,.15)),.75,0,M.bump(k,.0025,.9),thru=.05)
def weed():M=K.Mat('weed');k=M.noise(18,4);return M.end(M.mix(k,(.006,.022,.018),(.030,.060,.022)),.28,0,None,coat=.8,cr=.1,thru=.45)
def wood():M=K.Mat('wood');z=M.n('ShaderNodeMapping',i_0=M.n('ShaderNodeTexCoord',out='Object'),i_Scale=(1,1,.12));k=M.noise(60,6,.6,vec=z);return M.end(M.mix(M.step(k,.35,.7),(.030,.026,.028),(.10,.085,.075)),.55,0,M.bump(k,.004,.9),coat=.25)
def fire(c,e,name='fire'):M=K.Mat(name);return M.end((0,0,0),1.,0,emit=c,es=e)
def jelly(c,e):M=K.Mat('jelly');f=M.n('ShaderNodeLayerWeight',out='Facing',i_Blend=.35);v=M.step(M.noise(26,4,.6,dist=.6),.50,.60);return M.end((.10,.30,.32),.08,0,M.bump(M.noise(20,3),.004),sss=.6,sssr=(.4,.7,.7),scale=.03,coat=1.,emit=M.mix(v,c,(.02,.10,.14)),es=M.math('MULTIPLY',M.math('SUBTRACT',1.,M.math('MULTIPLY',f,.75)),e),thru=.9)
def glass():M=K.Mat('glass');v=M.step(M.noise(16,5,.6,dist=1.2),.545,.60);return M.end((.004,.010,.020),.05,0,None,coat=1.,cr=.02,emit=(.12,.65,1.),es=M.math('MULTIPLY',v,6.))
Mg,Ml,Mli,Msk,Mb,Msh,Mw,Mwd=gold(),lining(),linen(),skin(),bone(),shell_(),weed(),wood()
# ---- the mantle: scales that grow from the neck, gold along its edges, red inside
th=np.linspace(.20,2*pi-.20,n);t=np.linspace(0,1,m);A,Tt=np.meshgrid(th,t,indexing='ij');rad=.088+Tt*1.02;i_=np.arange(n)[:,None];ed=np.minimum(i_,n-1-i_)*(th[1]-th[0])*rad;hm=(1-Tt)*1.15
near=ed<=hm;cope=put('cope',(D['cope'],[q[::-1] for q in grid(n,m,False)]),[cloth_mat('cope','su','sv',('bd',.070,'bl')),Ml],sub=1 if n<120 else 1,thick=.007,mo=1,off=1)
fatt(cope,'su',A/(2*pi)*48/4);fatt(cope,'sv',-Tt*1.15/.030/4);fatt(cope,'bd',np.where(near,ed,hm));fatt(cope,'bl',np.where(near,Tt*1.15,A*rad))
put('robe',(D['robe'],grid(n2,m2,True)),Mli,sub=1,thick=.004)
for q in 'RL':put('sleeve'+q,(D['sleeve'+q],grid(ns,ms,True)),Mli,sub=1,thick=.006)
# ---- skin that shows: face and hands. a cowl closes round the face
real=np.zeros(mh.N,bool);real[mh.rng('body')]=True;hd=mh.weight('head','neck','jaw','special','oris','orbic','levator','temporalis','oculi','risorius','eye')>.5;hn=mh.weight('wrist','finger','metacarpal','lowerarm02')>.5
P,F,_=mh.part(p,(hd|hn)&real);put('skin',(P,F),Msk,sub=2)
r0=v;g=b.G['head'];toH=lambda q:np.asarray(q,float)@g[:3,:3].T+g[:3,3]
fx,fz=r0[:,0]/.064,(r0[:,2]-(r0[mh.rng('helper-l-eye')][:,2].mean()-.012))/.088;face=(fx*fx+fz*fz<1)&(r0[:,1]<b.h['head'][1]-.045)
P,F,ids=mh.part(p,hd&real&~face);me=bpy.data.meshes.new('t');me.from_pydata([tuple(q) for q in P],[],F);me.update();N_=np.array([q.normal for q in me.vertices]);k=ss(b.h['head'][1]-.02,b.h['head'][1]-.09,r0[ids][:,1]);P=P+N_*(.011+.010*k[:,None])
Mc=K.Mat('cowl');q=Mc.noise(8,6);Mc=Mc.end(Mc.mix(q,(.006,.012,.028),(.016,.030,.055)),.5,0,Mc.bump(Mc.math('ADD',Mc.noise(16,5,vec=Mc.n('ShaderNodeMapping',i_0=Mc.n('ShaderNodeTexCoord',out='Object'),i_Scale=(1.6,1.6,.35))),Mc.math('MULTIPLY',Mc.n('ShaderNodeTexNoise',i_Scale=300,i_Detail=2),.12)),.012,.8),coat=.4,cr=.2,sheen=.3);put('cowl',(P,F),Mc,sub=2,thick=.006)
# eyes without a pupil
for q in 'lr':
    e=mh.rng(f'helper-{q}-eye');c=p[e].mean(0);put('eye'+q,K.ball(c,.0128,20,12),fire((.30,.90,1.),9,'eye'))
# a beard of needles, rooted in the jaw
head=[i for i in np.nonzero(hd&real)[0]];tree=BVHTree.FromPolygons([tuple(q) for q in p],[tuple(f) for f,g_ in zip(mh.FACES,mh.FG) if g_=='body' and all(hd[i] for i in f)])
ey=r0[mh.rng('helper-l-eye')][:,2].mean();L=[]
for row,(zz,cnt,ln,sp) in enumerate(((-.098,15,.105,74),(-.086,12,.070,62),(-.072,9,.036,46))):
    for i in range(cnt):
        a=math.radians((i/(cnt-1)*2-1)*sp+R.uniform(-3,3));q=toH([sin(a)*.12,b.h['head'][1]-.03-cos(a)*.13,ey+zz+.020*(1-cos(a))]);c=toH([0,b.h['head'][1]-.03,ey+zz]);h,nr,_,_=tree.ray_cast(Vector(q),Vector(c-q))
        if h is None:continue
        k=(1-.45*abs(sin(a))**1.5)*R.uniform(.8,1.15);d=np.array(nr)*.75+np.array([0,-.10,-.85]);L.append(K.cone(np.array(h)-np.array(nr)*.004,d,.0044-.0007*row,ln*k,bend=(sin(a)*.05,-.16,-.30),n=8,m=10))
put('needles',K.join(L),Mb)
# ---- the mitre: two leaves that lean together, a gold rim, the fork of the Abyss
bz=ey+.052;H=lambda f:.315*(.34+.66*np.abs(sin(f))**1.7)
def leaf(f,w,o=0):h=w*H(f);a=(.096+o)*(1+.20*sin(pi*np.minimum(w*.62,1)));c=(.113+o)*(1+.10*sin(pi*np.minimum(w*.7,1))-.52*w**2.4);return np.stack([a*cos(f),-.048+c*sin(f)+.03*w*w,bz+h],-1)
N1,N2=96,26;f=np.linspace(0,2*pi,N1,endpoint=False);w=np.linspace(0,1,N2);A,Wd=np.meshgrid(f,w,indexing='ij');V=toH(leaf(A,Wd).reshape(-1,3));mt=put('mitre',(V,grid(N1,N2,True)),[cloth_mat('mitre','su','sv',('bd',.040,'bl'),scale=.8,wetz=-9),Ml],sub=2,thick=.009,mo=1,off=1)
hh=Wd*H(A);up=(1-Wd)*H(A)*.8+.004;fatt(mt,'su',A/(2*pi)*18/4);fatt(mt,'sv',hh/.036/4);fatt(mt,'bd',np.where(hh<up+.022,np.maximum(hh-.002,0),up+.022));fatt(mt,'bl',A*.11)
front=lambda x,h,o=.010:(lambda f_:toH(leaf(f_,h/H(f_),o)))(-pi/2+x/.104)
L=[];rim=np.linspace(0,2*pi,220,endpoint=False);L.append(K.tube(toH(leaf(rim,np.ones(220),.003)),.0062,10,closed=True))
for hz in(.003,.046):L.append(K.tube(toH(leaf(rim,hz/H(rim),.006)),.0055,10,closed=True))
q=np.linspace(0,1,30);L.append(K.tube(np.array([front(0,.075+.155*k,.013) for k in q]),.0062*(1-.35*q),10))
for sg in(1,-1):L.append(K.tube(np.array([front(sg*.047*sin(k*pi/2)**.75,.125-.018*sin(k*pi)+.082*ss(.30,1,k),.013) for k in q]),.0056*(1-.35*q),10))
for x,h in((0,.228),(.047,.205),(-.047,.205)):
    c=front(x,h,.013);u_=front(x,h+.03,.013)-c;L.append(K.cone(c,u_,.0125,.036,n=10));
    for sg in(1,-1):L.append(K.cone(c+u_*.1,front(x+sg*.012,h-.018,.013)-c,.0050,.020,n=6))
L.append(K.ring(front(0,.075,.013),.012,.0040,normal=front(0,.075,.02)-front(0,.075,.013),n=28,k=8)[0]);put('gilt',K.join(L),Mg)
put('gem',K.ball(front(0,.024,.012),.0125,20,12),fire((.08,.60,1.),3.5,'gem'));put('gemring',K.ring(front(0,.024,.013),.0165,.0038,normal=front(0,.024,.02)-front(0,.024,.012),n=30,k=8)[0],Mg)
# ---- the lure
top=front(0,.300,.0);LB=top+np.array([-.118,-.185,-.110]);P=K.spline([top+[0,.012,-.03],top+[.002,-.02,.050],top+[-.030,-.085,.098],top+[-.092,-.155,.050],LB+[.0,.004,.036]],46);put('stalk',K.tube(P,.0105*(1-.55*np.linspace(0,1,46))*(1+.10*sin(np.arange(46)*1.9)),12),Msk)
put('lure',K.ball(LB,.036,36,22,(1,1,1.12)),jelly((.10,.80,.70),3.2));L=[]
for i in range(9):a=i*2*pi/9;L.append(K.tube(K.spline([LB+np.array([cos(a)*.018,sin(a)*.018,-.030]),LB+np.array([cos(a)*.028,sin(a)*.028,-.060]),LB+np.array([cos(a+.8)*.022,sin(a+.8)*.022,-.085-.03*R.rand()])],12),.0022*(1-.7*np.linspace(0,1,12)),6))
put('threads',K.join(L),jelly((.1,.8,.7),1.2))
# ---- the sceptre: a pierced ring, seven thorns, a bead that burns
hx=b.at('finger3-1.R')*.5+b.at('finger1-2.R')*.5;ST=np.array([STAFF[0],STAFF[1],0]);C=ST+[0,0,RING];nrm=np.array([.22,-1,0.]);z=np.linspace(-.45,.895,70);put('shaft',K.tube(np.stack([ST[0]+.004*sin(z*9),ST[1]+.004*cos(z*7),z],-1),.0125+.0018*sin(z*37)+.0012*sin(z*83),14),Mwd)
rg,rx,ry=K.ring(C,.094,.0115,nrm,72,14);L=[rg,K.ring(C,.094,.0045,nrm+[0,0,.0],72,8,sx=1.13)[0]]
for i in range(7):a=pi/2+i*2*pi/7;d=rx*cos(a)+ry*sin(a);L+= [K.cone(C+d*.100,d,.0135,.062,n=10),K.ball(C+d*.101,.0165,14,8)]
for q in(.60,.72,.86,.905):L.append(K.ring(ST+[0,0,q],.0165+.004*(q>.88),.0052,(0,0,1),28,8)[0])
for sg in(1,-1):L.append(K.tube(K.spline([ST+[0,0,.90],C-ry*.060+rx*sg*.030,C-ry*.030+rx*sg*.050,C+ry*.012+rx*sg*.041],22),.0060*(1-.6*np.linspace(0,1,22)),8))
put('ring',K.join(L),Mg);put('bead',K.ball(C,.031,30,18),fire((.06,.50,1.),4.5,'bead'))
# ---- the orb over his other hand, in two rings
O=ORB+[0,0,.035];put('orb',K.ball(O,.043,36,22),glass());put('orbs',K.join([K.ring(O,.062,.0032,(.5,-.6,.6),64,8)[0],K.ring(O,.072,.0032,(-.7,-.5,.45),64,8)[0]]),Mg)
# ---- a standing collar, the clasp, the stole
nc=nb+[0,.0,.035];a=np.linspace(-pi/2+.62,1.5*pi-.62,70);w=np.linspace(0,1,14);A,Wd=np.meshgrid(a,w,indexing='ij');bk=.5+.5*sin(A);V=np.stack([nc[0]+(.094+.040*Wd**1.4)*cos(A)*1.05,nc[1]+.012+(.094+.044*Wd**1.4)*sin(A),nc[2]-.01+Wd*(.050+.090*bk)],-1).reshape(-1,3);col=put('collar',(V,grid(70,14,False)),[cloth_mat('collar','su','sv',('bd',.03,'bl'),scale=.8,wetz=-9),Ml],sub=1,thick=.007,mo=1,off=1);hh=(1-Wd)*(.050+.090*bk);fatt(col,'su',A/(2*pi)*18/4);fatt(col,'sv',hh/.036/4);fatt(col,'bd',hh);fatt(col,'bl',A*.12);put('collarrim',K.tube(V.reshape(70,14,3)[:,-1],.0052,8),Mg)
cb=BVHTree.FromPolygons([tuple(q) for q in D['cope']],[tuple(q) for q in grid(n,m,False)]);h=cb.ray_cast(Vector((0,-1,cl[2]-.004)),Vector((0,1,0)))[0];rb=BVHTree.FromPolygons([tuple(q) for q in D['robe']],[tuple(q) for q in grid(n2,m2,True)]);zc=nb[2]-.135;c=np.array(rb.ray_cast(Vector((0,-1.2,zc)),Vector((0,1,0)))[0])+[0,-.026,0];q=np.array([0,-1,.12]);L=[K.ring(c,.044,.0085,q,48,12)[0],K.ring(c,.029,.0042,q,40,8)[0],K.ball(c+[0,.012,0],.043,28,14,(1,.30,1))]
_,x_,y_=K.ring(c,.04,.004,q)
for i in range(7):a=pi/2+i*2*pi/7;d=x_*cos(a)+y_*sin(a);L.append(K.cone(c+d*.046,d,.0085,.026,n=8))
for sg in(1,-1): # chains from the clasp up to the mantle's edges
    a_=c+[sg*.050,.004,.012];E_=D['cope'].reshape(n,m,3)[(n-1 if sg<0 else 0),int(m*.16)];mid=(a_+E_)/2+[0,-.020,-.030];Pq=K.spline([a_,mid,E_],15)
    for i in range(14):d_=Pq[i+1]-Pq[i];L.append(K.ring((Pq[i]+Pq[i+1])/2,.0080,.0024,np.cross(d_,[0,1,0]) if i%2 else [0,-1,.1],16,6,sx=1.)[0])
put('clasp',K.join(L),Mg);put('claspgem',K.ball(c+[0,-.004,.0],.021,26,14,(1,.62,1)),fire((.06,.55,1.),3,'claspgem'))
rb=BVHTree.FromPolygons([tuple(q) for q in D['robe']],[tuple(q) for q in grid(n2,m2,True)])
def drop(tr,x,z,o=.007):
    h,nr,_,_=tr.ray_cast(Vector((x,-1.2,z)),Vector((0,1,0)));return None if h is None else np.array(h)+[0,-o,0]
Ms=cloth_mat('stole','su','sv',('bd',.062,'bl'),scale=.7,wetz=.0)
for sg in(1,-1):
    Z=np.linspace(nb[2]-.05,-.30,60);U=np.linspace(-.5,.5,9);V=[];last=None
    for zz in Z:
        k=(Z[0]-zz)/(Z[0]-Z[-1]);x0=sg*(.050+.060*k)
        for u in U:
            q=drop(rb,x0+u*.062,zz)
            if q is None:q=last if last is not None else np.array([x0+u*.062,-.2,zz])
            last=q;V.append(q)
    V=np.array(V).reshape(60,9,3);from scipy.ndimage import gaussian_filter1d as g1;V[...,1]=np.minimum(g1(V[...,1],3,axis=0),V[...,1]);o=put('stole'+str(sg),(V.reshape(-1,3),grid(60,9,False)),[Ms],sub=1,thick=.004,off=0);Zz,Uu=np.meshgrid(Z,U,indexing='ij');fatt(o,'su',Uu);fatt(o,'sv',Zz);fatt(o,'bd',(Uu+.5)*.0615+.0002);fatt(o,'bl',-Zz)
# ---- what the sea left on him: barnacles in colonies, weed that hangs
def surf(name):
    dg=bpy.context.evaluated_depsgraph_get();e=bpy.data.objects[name].evaluated_get(dg).to_mesh();a=np.empty(len(e.vertices)*3);e.vertices.foreach_get('co',a);q=np.empty(len(e.vertices)*3);e.vertices.foreach_get('normal',q);return a.reshape(-1,3),q.reshape(-1,3)
def colony(name,at,r,cnt,size,ref):
    V,N_=surf(name);d=np.linalg.norm(V-at,axis=1);ok=np.nonzero((d<r)&((N_*(ref-V)).sum(1)>0))[0];o=[]
    if not len(ok):return o
    for i in R.choice(ok,min(cnt,len(ok)),replace=False):
        k=size*R.uniform(.45,1.25)*(1.15-.6*d[i]/r);q=N_[i]+R.normal(0,.22,3);q/=np.linalg.norm(q);t_=np.linspace(0,1,7);prof=np.array([1.,.93,.80,.66,.56,.42,.30]);hgt=np.array([-.15,.12,.45,.72,.86,.78,.40]);P=np.array([V[i]+q*k*z_ for z_ in hgt]);rr=k*prof*.80;x=np.cross(q,[.3,.5,.8]);x/=np.linalg.norm(x);y=np.cross(q,x);VV=[]
        for a_ in range(7):
            for j in range(10):w_=2*pi*j/10;VV.append(P[a_]+(x*cos(w_)+y*sin(w_))*rr[a_]*(1+.13*(j%2)*(a_<4)))
        FF=[(a_*10+j,a_*10+(j+1)%10,(a_+1)*10+(j+1)%10,(a_+1)*10+j) for a_ in range(6) for j in range(10)]+[tuple(60+j for j in range(10))];o.append((np.array(VV),FF))
    return o
eye=np.array([1.5,-4.,1.2]);L=[]
V,_=surf('cope');shR=V[np.argmin(np.linalg.norm(V-[-.19,-.10,.60],axis=1))];shL=V[np.argmin(np.linalg.norm(V-[.20,-.06,.60],axis=1))]
L+=colony('cope',shR,.085,46,.0125,eye)+colony('cope',shR+[-.06,-.02,-.12],.06,22,.010,eye)+colony('cope',shL+[.02,0,-.03],.07,30,.0115,eye)+colony('mitre',toH([-.085,-.09,bz+.085]),.055,26,.0085,eye)+colony('mitre',toH([.07,-.12,bz+.17]),.035,12,.0065,eye)+colony('collar',nc+[.10,.02,.08],.05,14,.0075,eye)
put('barnacles',K.join(L),Msh)
def hang(P0,cnt,l0,l1,w0=.0045):
    o=[]
    for i in range(cnt):
        q=np.array(P0[R.randint(len(P0))])+R.normal(0,.004,3);l=R.uniform(l0,l1);k=14;t_=np.linspace(0,1,k);sw=R.uniform(-.5,.5,2);P=np.stack([q[0]+l*(.10*sw[0]*t_+.06*sin(t_*7+i)*t_),q[1]-.006+l*(.08*sw[1]*t_+.05*sin(t_*6+i*2)*t_)-.01*t_,q[2]-l*t_],-1);o.append(K.tube(P,w0*R.uniform(.6,1.3)*(1-.85*t_**2)*(1+.35*sin(t_*19+i)),6,flat=.28))
    return o
brim=[toH(leaf(a,.004/H(a),.012)) for a in np.r_[np.linspace(-pi/2-1.9,-pi/2-.75,16),np.linspace(-pi/2+.75,-pi/2+1.9,16)]];L=hang(brim,40,.06,.24)
L+=hang([shR+[x,-.02,.0] for x in(-.05,-.02,0,.03)],14,.08,.24)+hang([C-ry*.098+rx*x for x in(-.05,-.02,.02,.05)],14,.05,.20)+hang([D['sleeveR'].reshape(ns,ms,3)[i,-1] for i in range(ns) if D['sleeveR'].reshape(ns,ms,3)[i,-1,2]<.40],14,.05,.18)+hang([D['sleeveL'].reshape(ns,ms,3)[i,-1] for i in range(ns) if D['sleeveL'].reshape(ns,ms,3)[i,-1,2]<.42],14,.05,.18)
put('weed',K.join(L),Mw)
say('built',sum(len(o.data.vertices) for o in s.collection.objects if o.type=='MESH'),'points')
# ---- light: the forge's lamps, and what he carries
at=[arg('tx',-.03),-.05,TZ];stage.camera(s,at,HALF);stage.lights(s,[0,-.05,.62],k=arg('k',1.))
for c,e,cc in((LB,2.2,(.45,1,.95)),(C,2.6,(.4,.9,1)),(O,1.1,(.35,.85,1))):
    l=bpy.data.lights.new('l','POINT');l.energy=e;l.color=cc;l.shadow_soft_size=.05;o=bpy.data.objects.new('l',l);o.location=c;s.collection.objects.link(o)
for k in('lure','bead','orb'):
    o=bpy.data.objects[k];o.visible_shadow=False
f=stage.shoot(s,OUTD+'/'+OUT,RES,SPP,passes=True);stage.look(f,f'{OUTD}/{OUT}.png');say('seen')
