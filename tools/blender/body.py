# reads the free body (MakeHuman, CC0) as plain data: points, shape controls, bones, weights. Out comes a posed body in metres, z up, looking towards -y
# where the data comes from: art/BLENDER.md. MH is the folder that holds mpfb2 and faceunits01
import json,gzip,os,numpy as np
MH=os.environ.get('MH','/tmp/mh/anny/data');R=MH+'/mpfb2/';U=MH+'/faceunits01/targets/faceunits/'
def _obj():
    v=[];f=[];g=[];cur=''
    for l in open(R+'3dobjs/base.obj'):
        p=l.split()
        if not p:continue
        if p[0]=='v':v.append([float(x) for x in p[1:4]])
        elif p[0]=='g':cur=p[1]
        elif p[0]=='f':f.append([int(x.split('/')[0])-1 for x in p[1:]]);g.append(cur)
    return np.array(v),f,g
V0,FACES,FG=_obj();N=len(V0)
def target(n):
    p=(U+n[1:]+'.target') if n[0]=='@' else R+'targets/'+n+'.target.gz';o=(gzip.open(p,'rt') if p.endswith('.gz') else open(p));d=np.zeros((N,3))
    for l in o:
        if l[0]=='#' or not l.strip():continue
        a=l.split();d[int(a[0])]=[float(x) for x in a[1:4]]
    return d
def shape(mix):
    v=V0.copy()
    for n,k in mix.items():
        if '|' in n: # left and right at once
            a,b=n.split('|');v+=target(a+'l-'+b)*k;v+=target(a+'r-'+b)*k
        else:v+=target(n)*k
    return v
def human(age=.8,muscle='average',weight='min',more={},sex='male'): # adults only: 0 is 25 years, 1 is 90
    m={}
    for r in('caucasian','asian','african'):
        m[f'macrodetails/{r}-{sex}-old']=age/3;m[f'macrodetails/{r}-{sex}-young']=(1-age)/3
    for a,k in(('old',age),('young',1-age)):m[f'macrodetails/universal-{sex}-{a}-{muscle}muscle-{weight}weight']=k
    m.update(more);v=shape(m);return np.stack([v[:,0],-v[:,2],v[:,1]],1)*.1
RG=json.load(open(R+'rigs/standard/rig.default.json'));RG=RG.get('bones',RG);GR=json.load(open(R+'mesh_metadata/basemesh_vertex_groups.json'))
W=json.load(open(R+'rigs/standard/weights.default.json'))['weights']
def rng(n):return np.concatenate([np.arange(a,b+1) for a,b in GR[n]])
def joint(v,e):
    s=e['strategy']
    if s=='CUBE':return v[rng(e['cube_name'])].mean(0)
    if s=='VERTEX':return v[e['vertex_index']]
    if s in('MEAN','XYZ'):
        q=e['vertex_indices'];return v[q].mean(0) if s=='MEAN' else np.array([v[q[0]][0],v[q[1]][1],v[q[2]][2]])
    raise ValueError(s)
def rot(ax,deg):
    a=np.array(ax,float);a/=np.linalg.norm(a);t=np.radians(deg);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def arc(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);s=np.linalg.norm(c);d=a@b
    if s<1e-8:return np.eye(3) if d>0 else rot([0,0,1],180)
    return rot(c,np.degrees(np.arctan2(s,d)))
def M(Rm,p,h):m=np.eye(4);m[:3,:3]=Rm;m[:3,3]=p-Rm@h;return m
class Body:
    def __init__(s,v):
        s.v=v;s.h={b:joint(v,RG[b]['head']) for b in RG};s.t={b:joint(v,RG[b]['tail']) for b in RG};s.L={};s.O={}
        s.order=[];left=set(RG)
        while left:
            for b in list(left):
                p=RG[b]['parent']
                if not p or p not in left:s.order.append(b);left.discard(b)
    def turn(s,b,ax,deg):s.L[b]=rot(ax,deg)@s.L.get(b,np.eye(3))
    def solve(s):
        G={}
        for b in s.order:
            p=RG[b]['parent'];g=G[p] if p else np.eye(4)
            if b in s.O:G[b]=s.O[b]
            else:G[b]=g@M(s.L.get(b,np.eye(3)),s.h[b],s.h[b])
        s.G=G;return G
    def at(s,b,tail=0):h=(s.t if tail else s.h)[b];return s.G[b][:3,:3]@h+s.G[b][:3,3]
    # an arm that reaches for a point. pole: where the elbow points
    def reach(s,side,T,pole,hand=None):
        s.solve();a,b,c='upperarm01.'+side,'lowerarm01.'+side,'wrist.'+side;Gp=s.G[RG[a]['parent']];S=Gp[:3,:3]@s.h[a]+Gp[:3,3];E,Wr=s.h[b],s.h[c];A=np.linalg.norm(E-s.h[a]);B=np.linalg.norm(Wr-E)
        T=np.array(T,float);d=T-S;l=min(np.linalg.norm(d),(A+B)*.999);d/=np.linalg.norm(d);T=S+d*l;x=(A*A+l*l-B*B)/(2*l);y=np.sqrt(max(A*A-x*x,0));p=np.array(pole,float);p-=d*(p@d);p/=np.linalg.norm(p);E2=S+d*x+p*y
        R1=arc(Gp[:3,:3]@(E-s.h[a]),E2-S)@Gp[:3,:3];s.O[a]=M(R1,S,s.h[a]);R2=arc(R1@(Wr-E),T-E2)@R1;s.O[b]=M(R2,E2,E)
        if hand: # (where the fingers point, where the palm looks)
            f0,n0=s.palm(side);f1,n1=[np.array(q,float)/np.linalg.norm(q) for q in hand];n1=n1-f1*(n1@f1);n1/=np.linalg.norm(n1);B0=np.stack([f0,n0,np.cross(f0,n0)],1);B1=np.stack([f1,n1,np.cross(f1,n1)],1);s.O[c]=M(B1@B0.T,T,Wr)
        s.solve();return T
    def palm(s,side):
        w=s.h['wrist.'+side];a,b,c=[s.h[f'finger{i}-1.'+side]-w for i in(2,3,5)];f=b/np.linalg.norm(b);n=np.cross(a,c);n*=(1 if side=='R' else -1);n-=f*(n@f);n/=np.linalg.norm(n);return f,n
    def curl(s,side,deg,thumb=(0,0,0),spread=0):
        f,n=s.palm(side);ax=np.cross(f,n)
        for i in range(2,6):
            q=deg[i-2] if isinstance(deg[0],(list,tuple)) else deg
            for j in range(3):s.L[f'finger{i}-{j+1}.{side}']=rot(ax,q[j])
            if spread:s.L[f'finger{i}-1.{side}']=s.L[f'finger{i}-1.{side}']@rot(n,(i-3.5)*spread*(1 if side=='R' else -1))
        for j in range(3):s.L[f'finger1-{j+1}.{side}']=rot(f*.6+n*.2+ax*.4,thumb[j])
        s.solve()
    def skin(s,v=None):
        s.solve();v=s.v if v is None else v;o=np.zeros((N,3));w=np.zeros(N);h=np.c_[v,np.ones(N)]
        for b,L in W.items():
            if not L or b not in s.G:continue
            i=np.array([q[0] for q in L]);k=np.array([q[1] for q in L]);o[i]+=(h[i]@s.G[b][:3].T)*k[:,None];w[i]+=k
        i=w>1e-6;o[i]/=w[i][:,None];
        g=s.G['head'][:3]
        for n in('helper-l-eye','helper-r-eye','helper-upper-teeth','helper-lower-teeth','helper-tongue'):
            q=rng(n);bad=q[w[q]<1e-6];o[bad]=h[bad]@g.T
        return o
def weight(*bones):
    w=np.zeros(N)
    for b in W:
        if any(b.startswith(x) for x in bones):
            for i,k in W[b]:w[i]+=k
    return w
def part(v,keep,faces=None):
    # the faces whose points are all kept, numbered anew
    fs=[f for f,g in zip(FACES,FG) if all(keep[i] for i in f)] if faces is None else faces;ids=sorted({i for f in fs for i in f});m={a:b for b,a in enumerate(ids)};return v[ids],[[m[i] for i in f] for f in fs],np.array(ids)
