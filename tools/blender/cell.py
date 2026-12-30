# from Blender's layers to the game's own two pictures: the sheet of four and, beside it, which way everything faces, how smooth it is, how near, what glows, what light comes through
import sys,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import stage;from PIL import Image;from scipy.ndimage import gaussian_filter as G,distance_transform_edt as DT
def box(a,n):
    k=a.shape[0]//n
    if k<1:sys.exit(f'the render has to be {n} px or a multiple of it')
    return a[:n*k,:n*k].reshape(n,k,n,k,-1).mean((1,3))
def glow(E,a,N):
    m=np.minimum(E,3.);q=sum(np.stack([G(m[...,j],N*s) for j in range(3)],-1)*w for s,w in((.008,.42),(.024,.40),(.060,.34)));return np.clip(q,0,.92)
def cell(path,N=576,half=.62,only=False,soft=0,hot=0): # only: the picture alone, in the size it was rendered. soft: takes light away from what is lit (white shells burn out on a stage), not from what glows, hot: from what glows (or a pupil drowns in it)
    L=stage.layers(path);C=stage.pick(L,'Combined');c=np.stack([C['R'],C['G'],C['B']],-1);N=c.shape[0] if only else N;a=np.clip(C['A'],0,1)[...,None];r=stage.film(c/np.maximum(a,1e-4)*(a>0));p=box(r*a,N);A=box(a,N)
    e=stage.pick(L,'Emi');E=box(np.stack([e['R'],e['G'],e['B']],-1),N);g=glow(E,A,N);g=stage.film(g*.55)*np.clip(g.max(-1,keepdims=True)*2,0,1)
    o=p+(1-p)*g*(.30+.70*(1-A));A2=A+(1-A)*g.max(-1,keepdims=True);y=np.arange(N)/N;k=np.maximum(0,np.minimum(1,1-(y-.84)/.15));k=(k*k*(3-2*k))[:,None,None];s=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1));k=k*s((y+.004)/.075)[:,None,None]*s((np.minimum(y,1-y)+.004)/.022)[None,:,None];sm=box((list(stage.pick(L,'thru').values())[0]*(C['A']>.03))[...,None],N)/np.maximum(box((C['A']>.03).astype(float)[...,None],N),1e-3);sm=s((sm-.66)/.05)*(1-s((sm-.84)/.04));k=k*(1-sm+sm*s((y-.015)/.20)[:,None,None]*s((np.minimum(y,1-y)-.005)/.10)[None,:,None]);rgb=np.where(A2>1e-3,o/np.maximum(A2,1e-3),0)
    if soft:rgb=np.clip(rgb,0,1)*(1-soft*np.clip(rgb,0,1).max(-1,keepdims=True)*(1-np.clip(E.max(-1,keepdims=True)*1.5,0,1)))
    if hot:rgb=rgb*(1-hot*np.clip(E.max(-1,keepdims=True),0,1))
    pic=np.concatenate([np.clip(rgb,0,1),np.clip(A2*k,0,1)],-1)
    if only:return pic
    # the second picture
    n=N*216//576;th=list(stage.pick(L,'thru').values())[0];w=((C['A']>.5)&~((th>.71)&(th<.84))).astype(float);q=stage.pick(L,'Normal');Nw=np.stack([q['X'],q['Y'],q['Z']],-1);R,U,F=stage.axes();nx=(Nw@R)*.5+.5;ny=(Nw@U)*.5+.5;ro=stage.pick(L,'rough');ro=list(ro.values())[0];zk=[k for k in L if 'Depth' in k or k.endswith('.Z') and 'Normal' not in k][0];z=(L[zk]-half/.1875)*1.15
    near=np.clip(.52-z/3.4,.2,1);em=np.clip(np.stack([e['R'],e['G'],e['B']],-1).max(-1)*.42*(1-hot),0,1)**2
    def small(v,m):
        from PIL import Image as I
        s=v.shape[0];b=lambda x:np.asarray(I.fromarray(x.astype(np.float32)).resize((m,m),I.BOX));W=b(w);o=np.where(W>.02,b(v*w)/np.maximum(W,1e-4),0);ok=W>.02;d,i=DT(~ok,return_distances=True,return_indices=True);f=o[tuple(i)];return np.where(ok,o,np.where(d<=3,f,np.nan))
    f=lambda v,m,z0:np.nan_to_num(small(v,m),nan=z0);h=n//2;t=np.zeros((n*3,n));t[:n]=f(nx,n,.5);t[n:2*n]=f(ny,n,.5);t[2*n:2*n+h,:h]=f(np.clip(ro,0,1),h,0);d_=f(near,h,0);d_[np.asarray(Image.fromarray(((th>.71)&(th<.84)&(C['A']>.2)).astype(np.float32)).resize((h,h),Image.BOX))>.45]=0;t[2*n:2*n+h,h:]=d_;t[2*n+h:,:h]=f(em,h,0);t[2*n+h:,h:]=f(np.clip(th,0,1),h,0)
    return pic,t
def crown(path): # how much of the picture is free above whoever stands there. smoke (also smoke over smoke, which counts double) and sparks don't count
    from scipy.ndimage import label
    L=stage.layers(path);a=stage.pick(L,'Combined')['A'];th=list(stage.pick(L,'thru').values())[0];m=(a>.5)&(th<.71);l,n=label(m);k=np.bincount(l.ravel());k[0]=0;return round(float(np.nonzero(np.isin(l,np.nonzero(k>m.sum()*.004)[0]).any(1))[0][0]/a.shape[0]),3)
def large(frames,out,name,q=80): # for a boss's arrival: standing, striking
    P=np.concatenate(frames,1);Image.fromarray((P*255+.5).astype('uint8'),'RGBA').save(f'{out}/big_{name}.webp',quality=q,method=6)
def sheets(frames,out,name,q=82):
    P=np.concatenate([f[0] for f in frames],1);Image.fromarray((P*255+.5).astype('uint8'),'RGBA').save(f'{out}/r_{name}.webp',quality=q,method=6);T=np.concatenate([f[1] for f in frames],1);Image.fromarray((np.clip(T,0,1)*255+.5).astype('uint8'),'L').save(f'{out}/g_r_{name}.webp',quality=62,method=6)
if __name__=='__main__':
    # python cell.py <render.exr> <folder> <rival>: until there are four poses the one picture stands in for all
    pic,t=cell(sys.argv[1]);sheets([(pic,t)]*4,sys.argv[2],sys.argv[3])
