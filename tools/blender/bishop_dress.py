# lets the Bishop's robe fall over his body, then the mantle over the robe: python bishop_dress.py [fast]   -> $OUT/bishop.npz (7 minutes, fast: one)
import sys,os;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);OUTD=os.environ.get('OUT','/tmp/blender');os.makedirs(OUTD,exist_ok=True)
import body as mh,stage,bpy,numpy as np,time,math
from bishop_pose import *
from numpy import sin,cos,pi
T0=time.time();say=lambda *a:print(f'{time.time()-T0:6.1f}',*a,flush=True)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
FAST='fast' in sys.argv
s=stage.fresh()
real=np.zeros(mh.N,bool);real[mh.rng('body')]=True
P,F,ids=mh.part(p,real);body=stage.mesh(s,'body',P,F);body.hide_render=True;c=body.modifiers.new('c','COLLISION');body.collision.thickness_outer=.010;body.collision.cloth_friction=12
# ---- cloth that really falls. grid (n round, m down) -> hangs where it is pinned
def grid(n,m,closed):
    f=[]
    for i in range(n if closed else n-1):
        for j in range(m-1):a=i*m+j;b_=((i+1)%n)*m+j;f.append((a,b_,b_+1,a+1))
    return f
def drape(name,V,n,m,closed,pin,frames=70,mass=.35,bend=1.2,shrink=0,wind=None,self_=False):
    o=stage.mesh(s,name,V,grid(n,m,closed));g=o.vertex_groups.new(name='pin');k=np.asarray(pin,float).ravel()
    for i in np.nonzero(k>0)[0]:g.add([int(i)],float(k[i]),'REPLACE')
    c=o.modifiers.new('cloth','CLOTH');t=c.settings;t.quality=7 if not FAST else 5;t.mass=mass;t.tension_stiffness=t.compression_stiffness=18;t.shear_stiffness=6;t.bending_stiffness=bend;t.air_damping=2.5;t.tension_damping=t.compression_damping=8;t.vertex_group_mass='pin';t.pin_stiffness=1;t.shrink_min=shrink;k_=c.collision_settings;k_.collision_quality=3;k_.distance_min=.006;k_.use_self_collision=self_;k_.self_distance_min=.006;c.point_cache.frame_start=1;c.point_cache.frame_end=frames+1
    return o
def settle(frames,skip=()):
    s.frame_start=1;s.frame_end=frames+1
    for f in range(1,frames+2):s.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get();R={}
    for o in list(s.collection.objects):
        if 'cloth' in o.modifiers:
            e=o.evaluated_get(dg);me=e.to_mesh();a=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',a);R[o.name]=a.reshape(-1,3);e.to_mesh_clear()
    for n,a in R.items():
        o=bpy.data.objects[n];o.modifiers.remove(o.modifiers['cloth']);o.data.vertices.foreach_set('co',a.ravel());o.data.update()
    return R
neck=b.at('neck01');nb=neck+[0,.01,-.035]
# the robe under it: a tube that hangs from the shoulders
n2,m2=(110,54) if not FAST else (80,38);th=np.linspace(0,2*pi,n2,endpoint=False);t2=np.linspace(0,1,m2);A,Tt=np.meshgrid(th,t2,indexing='ij');z=nb[2]-.02-Tt*.95;wd=.10+(.215-.10)*ss(0,.13,Tt)+.05*Tt+.012*sin(A*11)*ss(.1,.5,Tt)+.008*sin(A*23+2)*ss(.1,.5,Tt);dp=.088+(.150-.088)*ss(0,.20,Tt)+.07*Tt+.012*sin(A*11)*ss(.1,.5,Tt);V=np.stack([nb[0]+wd*cos(A),nb[1]-.02-.01*Tt+dp*sin(A),z],-1);pin=np.zeros((n2,m2));pin[:,:3]=1;drape('robe',V.reshape(-1,3),n2,m2,True,pin,mass=.35,bend=1.4)
# sleeves: narrow at the shoulder, wide where the hands come out
def sleeve(side,w1=.15):
    a,e,w=b.at('upperarm01.'+side),b.at('lowerarm01.'+side),b.at('wrist.'+side);L1,L2=np.linalg.norm(e-a),np.linalg.norm(w-e);n,m=(56,60) if not FAST else (40,44);V=np.zeros((n,m,3));u0=(e-a)/L1;u1=(w-e)/L2;ref=np.array([0,0,1.])
    for j in range(m):
        k=j/(m-1)*(L1+L2*.94);c=a+u0*k if k<L1 else e+u1*(k-L1);q=ss(L1-.07,L1+.07,k);d=u0*(1-q)+u1*q;d/=np.linalg.norm(d);x=np.cross(d,ref);x/=np.linalg.norm(x);y=np.cross(x,d);y=-y if y[2]>0 else y;r=.088+(w1-.088)*ss(L1*.7,L1+L2,k)
        for i in range(n):h=2*pi*i/n;r2=r*(1+.05*sin(h*7+j*.25)*ss(.1,.5,j/m));V[i,j]=c+x*cos(h)*r2+y*sin(h)*r2*1.0+y*(r-.088)*.75
    pin=np.zeros((n,m));pin[:,:2]=1;return drape('sleeve'+side,V.reshape(-1,3),n,m,True,pin,mass=.35,bend=1.0)
sleeve('R');sleeve('L')
settle(50 if not FAST else 36);say('robe fallen')
# what has fallen carries what falls next
for k in('robe','sleeveR','sleeveL'):
    o=bpy.data.objects[k];o.modifiers.new('c','COLLISION');o.collision.thickness_outer=.012;o.collision.thickness_inner=.03;o.collision.cloth_friction=8
# the cope: a wide mantle, open in front, closed on the chest by a clasp
n,m=(128,54) if not FAST else (96,42);th=np.linspace(.20,2*pi-.20,n)-pi/2;t=np.linspace(0,1,m);A,Tt=np.meshgrid(th,t,indexing='ij')
wave=1+.05*Tt*sin(A*17+.6)+.03*Tt*sin(A*29);rad=(.088+Tt*1.02)*wave;V=np.stack([nb[0]+rad*cos(A)*1.05,nb[1]+rad*sin(A)*.95+.01,nb[2]+.085-.10*np.minimum(rad,.34)-.28*np.clip(rad-.34,0,.30)-.75*np.clip(rad-.64,0,9)+.035*Tt*sin(A*13+1)],-1);pin=np.zeros((n,m));pin[:,0]=1;pin[:,1]=.6
fr=np.minimum(np.arange(n),np.arange(n)[::-1]);
for i in range(n):
    if fr[i]<2:pin[i,:int(m*.13)]=1
# its front edges come together at the clasp
cl=np.array([0,nb[1]-.150,nb[2]-.085])
for i in range(n):
    e=np.exp(-(fr[i]/5.)**2)
    for j in range(m):
        q=np.exp(-((t[j]-.10)/.06)**2)*e;V[i,j]=V[i,j]*(1-q)+(cl+[(-.022 if i>=n/2 else .022),0,0])*q
drape('cope',V.reshape(-1,3),n,m,False,pin,mass=.45,bend=2.2)
settle(62 if not FAST else 50);say('cope fallen')
np.savez(OUTD+'/bishop.npz',p=p,clasp=cl,nb=nb,n=n,m=m,th0=.20,**{k:np.array([q.co for q in bpy.data.objects[k].data.vertices]) for k in('cope','robe','sleeveR','sleeveL')},n2=n2,m2=m2,ns=56 if not FAST else 40,ms=60 if not FAST else 44)
