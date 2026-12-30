# The Watchspire: a vane that stopped turning with the wind. an iron bird on a derrick, a lighthouse lamp for a head
from kit import *
HOT=(1.,.46,.11);Mi=metal('iron',(.085,.078,.076),rust=(.17,.055,.020),amt=.55,ro=(.36,.78),wear=.9,hi=(.46,.43,.41),d=.005,bump=.0040,scale=.9);Mf=metal('feather',(.070,.062,.062),rust=(.20,.060,.020),amt=.62,ro=(.34,.78),wear=1.,hi=(.50,.44,.40),d=.0022,bump=.0030,scale=1.2,brush=(3,3,.6));Mk=metal('dark',(.038,.035,.037),rust=(.10,.032,.012),amt=.45,ro=(.42,.8),wear=.7,hi=(.34,.31,.30),d=.004,bump=.003);Mst=metal('steel',(.16,.155,.155),rust=(.13,.042,.016),amt=.32,ro=(.24,.7),wear=1.,hi=(.60,.57,.55),d=.003);Mc=metal('copper',(.44,.18,.07),rust=(.035,.085,.070),amt=.40,ro=(.24,.64),wear=.5,hi=(.84,.48,.27),d=.003)
Mir=K.Mat('iris');v_=Mir.n('ShaderNodeTexNoise',i_Scale=34,i_Detail=5,i_Distortion=1.2);h_=Mir.attr('heat');Mir=Mir.end((.03,.008,.002),.12,0,None,coat=1.,cr=.03,emit=Mir.mix(Mir.math('MULTIPLY',h_,Mir.step(v_,.35,.70)),(1.,.12,.012),(1.,.62,.16)),es=Mir.math('MULTIPLY',Mir.math('ADD',.35,Mir.math('MULTIPLY',h_,Mir.step(v_,.30,.72))),4.6));Mbl=K.Mat('slit').end((0,0,0),1.,0,spec=0.);Mgl=fire('core',(1.,.42,.09),6.);Msp=fire('spark',(1.,.50,.12),8)
Q=np.random.RandomState(6)
def feather(p,d,n,l,w,q,m=16,bend=.10,point=.72,notch=2): # a blade of sheet iron with a rib, torn along its edges
    d=unit(d);x=unit(np.cross(d,n));n=np.cross(x,d);t=np.linspace(0,1,m);pr=np.minimum(1,(t/.10)**.6)*np.where(t>point,np.clip((1-t)/(1-point),0,1)**.62,1)*(1+.10*sin(t*3));V=[];cut=[np.ones(m),np.ones(m)]
    for s_ in(0,1):
        for _ in range(q.randint(0,notch+1)):i=q.randint(int(m*.35),m-2);cut[s_][i]*=q.uniform(.35,.70)
    for i in range(m):
        c=p+d*l*t[i]+n*bend*l*t[i]**2;ww=w*pr[i]
        for s_,k in((-1,0),(-.5,None),(0,None),(.5,None),(1,1)):a=cut[k][i] if k is not None else 1.;V.append(c+x*s_*ww*a-n*(.22*ww*abs(s_)**1.6))
    return A(V),[(i*5+j,i*5+j+1,(i+1)*5+j+1,(i+1)*5+j) for i in range(m-1) for j in range(4)],tube(A([p+d*l*k+n*(bend*l*k*k+.0035) for k in np.linspace(0,.94,12)]),np.linspace(.0052,.0012,12)*max(.8,w/.035),7)
# ---- the head: a lamp behind glass
hc=A([-.010,-.150,.735]);fd=unit(A([-.10,-1.,-.10]));R=frame(fd,(0,0,1));H_='head'
pf=[(.0,-.150),(.060,-.145),(.105,-.120),(.128,-.070),(.134,.0),(.134,.030),(.150,.036),(.156,.050),(.150,.066),(.132,.070),(.124,.060),(.122,.036)];put('drum',lathe(pf,72,hc,R),Mi,H_,bevel=.002);put('drumr',join([ring(hc+R@A([0,0,z]),r_,.0062,fd,72,8)[0] for z,r_ in((-.066,.131),(.004,.1355))]+[rivets([(hc+R@A([cos(a)*.1535,sin(a)*.1535,.058]),R@A([cos(a)*.5,sin(a)*.5,1.])) for a in np.arange(18)*pi/9],.0078,10,4),rivets([(hc+R@A([cos(a)*.1345,sin(a)*.1345,-.030]),R@A([cos(a),sin(a),0])) for a in np.arange(20)*pi/10],.0062,8,3)]),Mc,H_)
n,m=72,18;a=np.linspace(0,2*pi,n,endpoint=False);r=np.linspace(0,.122,m);A_,R_=np.meshgrid(a,r,indexing='ij');V=np.stack([R_*cos(A_),R_*sin(A_),.030+.034*(1-(R_/.122)**2)],-1).reshape(-1,3)@R.T+hc;o=put('iris',(V,grid(n,m,True)),Mir,H_,shadow=False);fatt(o,'heat',np.clip(1.15-R_/.125,0,1).ravel());t_=np.linspace(0,2*pi,40,endpoint=False);P_=[]
for k in np.linspace(.02,1,9):
    for q in t_:x,y=.0185*k*cos(q)*abs(cos(q))**.5,.094*k*sin(q);P_.append([x,y,.0708-.034*((x*x+y*y)/.122**2)])
P_=A(P_);put('slit',(P_@R.T+hc,[(i*40+j,i*40+(j+1)%40,(i+1)*40+(j+1)%40,(i+1)*40+j) for i in range(8) for j in range(40)]+[tuple(range(40))]),Mbl,H_)
# shutters: lids of iron that close over the glass, above and below
for nm,s0,s1,k in(('lidU',1,.40,1),('lidD',-1,.52,1)):
    a=np.linspace(.06,pi-.06,34);V=[]
    for q in a:
        for w in np.linspace(0,1,8):rr=.126;y0=sin(q)*rr;y1=(.126-(.126*(1-s1))*1.0)*0+sin(q)*rr*0+(.126*s1*(1+.18*cos(q)**2) if s0>0 else .126*s1*(1+.25*cos(q)**2));y=y0*(1-w)+min(y0,y1)*w;x=cos(q)*rr;V.append([x*(1-.0*w),s0*y,.046+.044*np.sqrt(max(0,1-(x*x+y*y)/.140**2))])
    put(nm,(A(V)@R.T+hc,grid(34,8,flip=s0>0)),Mi,H_,thick=.007,off=0,sub=1);E=(A(V)@R.T+hc).reshape(34,8,3)[:,-1];put(nm+'r',tube(E,.0058,8),Mk,H_)
bw=[]
for sg in(1,-1):bw.append(strap(spline([hc+R@A([sg*.012,.076,.110]),hc+R@A([sg*.070,.098,.092]),hc+R@A([sg*.135,.146,.040]),hc+R@A([sg*.180,.200,-.030])],20),.034,.018,False,up=R@A([0,.5,.8])))
put('brow',join(bw),Mst,H_,bevel=.003);lamp(hc+fd*.30,3.2,(1,.56,.20),H_,.08)
# the beak: two hooks of steel
def beak(P0,w0,h0,n1=24,k=14,flip=1):
    X=spline(P0,n1);T=np.gradient(X,axis=0);V=[]
    for i in range(n1):
        t=i/(n1-1);d=unit(T[i]);x=R[:,0];y=unit(np.cross(d,x))*flip;w=w0*(1-t)**.75+.0012;h=h0*(1-t)**.70+.0012
        for j in range(k):q=2*pi*j/k;c,s_=cos(q),sin(q);V.append(X[i]+x*c*w*(1 if s_>-.2 else .55)+y*s_*h)
    return A(V),grid(n1,k,True) if False else [(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(n1-1) for j in range(k)]+[tuple(range(k))[::-1]]
u,f=R[:,1],R[:,2];b0=hc-u*.098+f*.020;put('beakU',beak([b0,b0+f*.090-u*.006,b0+f*.158-u*.060,b0+f*.168-u*.150,b0+f*.128-u*.232],.068,.050),Mst,H_,sub=1);b1=hc-u*.142+f*.010;put('beakD',beak([b1,b1+f*.060-u*.020,b1+f*.098-u*.070],.046,.018),Mst,H_,sub=1);put('hinge',join([lathe([(0,-.062),(.024,-.060),(.026,-.050),(.026,.050),(.024,.060),(0,.062)],24,hc-u*.128+f*.006,frame(R[:,0]))]),Mc,H_)
# a crest of blades that lies back, none like the next
Fv=[];Rb=[]
def add(p,d,n_,l,w,**k):v,f_,rb=feather(A(p,float),d,A(n_,float),l,w,Q,**k);Fv.append((v,f_));Rb.append(rb)
for i,(x,l,tl) in enumerate(((-.095,.190,-.55),(-.062,.285,-.34),(-.030,.250,-.14),(.004,.355,.02),(.036,.270,.20),(.066,.300,.38),(.098,.200,.58))):p=hc+R@A([x,.118-.35*x*x/.1*.1,-.040-.02*(i%2)]);add(p,unit(u*1.-f*.62+R[:,0]*tl),f,l,.030+.006*(i%3),bend=-.16)
put('crest',join(Fv),Mf,H_,thick=.0035,off=0);put('crestr',join(Rb),Mk,H_);bpy.data.objects['crest'].data.polygons.foreach_set('use_smooth',[True]*len(bpy.data.objects['crest'].data.polygons))
# ---- the neck, a turntable, the derrick
nk=A([0,-.02,.560]);put('neck',join([lathe([(.050,.0),(.056,.010),(.044,.030),(.040,.075),(.048,.095)],36,nk),lathe([(.105,-.030),(.118,-.026),(.118,.0),(.098,.010),(.052,.016)],52,nk),tube(spline([nk+[0,0,.07],nk+[0,-.03,.11],hc-f*.10-u*.01],12),.040,18)]),Mk,bevel=.0015);put('neckr',join([ring(nk+[0,0,-.013],.119,.0060,(0,0,1),60,8)[0],rivets([(nk+A([cos(a)*.118,sin(a)*.118,-.013]),A([cos(a),sin(a),0])) for a in np.arange(18)*pi/9],.0070,10,4)]+[tube(spline([nk+A([sg*.075,.02,.0]),nk+A([sg*.100,.03,.10]),hc-f*.12+R@A([sg*.07,.03,0])],16),.0105,10) for sg in(1,-1)]),Mc)
tz,bz,tw,bw_=.530,-.42,.092,.255;cn=[(-1,-1),(1,-1),(1,1),(-1,1)];leg=lambda i,z:A([cn[i][0]*np.interp(z,[bz,tz],[bw_,tw]),cn[i][1]*np.interp(z,[bz,tz],[bw_,tw])*.86-.01,z]);L=[];L2=[];Rv=[]
for i in range(4):a,b=leg(i,bz),leg(i,tz);L.append(strap(A([a*(1-t)+b*t for t in np.linspace(0,1,8)]),.030,.030,False,up=(1,.2,0)))
zs=[.515,.385,.235,.055,-.17,-.42]
for k,z in enumerate(zs):
    for i in range(4):
        a,b=leg(i,z),leg((i+1)%4,z);L.append(strap(A([a*(1-t)+b*t for t in np.linspace(0,1,4)]),.024,.016,False));Rv.append((a+unit(a*[1,1,0])*.016,unit(a*[1,1,0])))
        if k<len(zs)-1:
            c,d=leg(i,zs[k+1]),leg((i+1)%4,zs[k+1])
            for p,q in((a,d),(b,c)):L2.append(tube(A([p,q]),.0068,8))
put('derrick',join(L),Mi,bevel=.0025);put('braces',join(L2),Mk);put('derriv',rivets(Rv,.010,10,4),Mc)
# what turns inside: a shaft, two gears, a fire at the foot of it
put('shaft',tube(A([[0,-.01,bz],[0,-.01,.54]]),.016,14),Mst)
def gear(c,r,k,h=.018):
    P2=[];
    for i in range(k):
        for q,rr in((-.28,.88),(-.18,1.),(.18,1.),(.28,.88)):a=2*pi*(i+q)/k;P2.append((cos(a)*rr*r,sin(a)*rr*r))
    return slab(P2,h,c,(1,0,0),(0,1,0))
put('gears',join([gear(A([0,-.01,.300]),.112,20),gear(A([.055,-.035,.262]),.060,12),gear(A([0,-.01,.120]),.140,24)]),Mc,bevel=.0015,smooth=False);put('ember',ball((0,-.01,.205),.040,24,16),Mgl);lamp(A([0,-.10,.205]),.6,(1,.45,.12))
# ---- wings: an arm of girders, two rows of sheets
for q,sg in(('R',-1),('L',1)):
    S0,E0,W0=A([sg*.105,.055,.500]),A([sg*.330,.080,.660]),A([sg*.545,.0,.560]);put('arm'+q,join([tube(spline([S0,(S0+E0)/2+[0,.01,.02],E0],14),.0185,12),tube(spline([E0,(E0+W0)/2+[0,.0,.03],W0],14),np.linspace(.0165,.0085,14),12),ball(E0,.030,20,12),ball(S0,.036,20,12)]),Mi,q);put('armr'+q,join([ring(E0,.031,.0060,unit(W0-E0+E0-S0),28,8)[0],ring(S0,.037,.0066,unit(E0-S0),28,8)[0],tube(A([S0+[0,.02,-.07],E0-[0,0,.012]]),.0088,9),cone(W0,unit(W0-E0)+[0,-.2,-.5],.013,.090,n=10)]),Mst,q)
    Fv,Rb=[],[]
    for i in range(12):
        t=i/11;p=E0*(1-t)+W0*t+A([0,.0,.03*sin(pi*t)]) if i>3 else S0*(1-(i+1)/5)+E0*((i+1)/5);tt=(i+.5)/12;d=A([sg*(.02+.62*tt**1.4),-.05-.10*tt,-1.+.32*tt]);l=.235+.215*sin(pi*(tt*.80+.12))+Q.uniform(-.02,.03);add(p+[0,.018,.0],d,A([sg*.10,-1.,.12]),l,.030+.004*(i%2),bend=.05,notch=2)
    for i in range(10):
        tt=(i+.5)/10;p=(S0*(1-tt*2)+E0*tt*2) if tt<.5 else (E0*(2-tt*2)+W0*(tt*2-1));d=A([sg*(.05+.50*tt),-.12,-1.+.2*tt]);add(p+[0,-.012,.004],d,A([sg*.10,-1.,.18]),.135+.055*sin(pi*tt)+Q.uniform(-.012,.02),.0255,bend=.07,notch=1)
    o=put('wing'+q,join(Fv),Mf,q,thick=.0034,off=0);put('wingr'+q,join(Rb),Mk,q)
# ---- claws that grip the platform, chains, what it caught
bar=.062
for sg in(1,-1):
    k0=A([sg*.115,-.200,.250]);an=A([sg*.150,-.292,.105]);put('shin%d'%sg,join([tube(spline([A([sg*.085,-.080,.385]),k0,an],18),np.linspace(.024,.0135,18),12),ball(k0,.0235,16,10),ball(an,.0225,16,10)]),Mi);L=[]
    for q,(dx,dy) in enumerate(((-.075,-.075),(-.012,-.105),(.058,-.080),(.0,.080))):a=an+[sg*dx if q!=1 else dx,dy*.6,-.010];b=an+[(sg*dx if q!=1 else dx)*1.25,dy*1.05,-.070];c=an+[(sg*dx if q!=1 else dx)*1.15,dy*.92,-.140];L.append(tube(spline([an,a,b,c],20),.0165*(1-np.linspace(0,1,20)**1.7)+.0008,11))
    put('claw%d'%sg,join(L),Mst)
put('perch',join([tube(A([[-.30,-.292-.02,bar-.035],[.30,-.292-.02,bar-.035]]),.0225,14)]+[tube(A([[sg*.21,-.31,bar-.035],[sg*.215,-.15,bar-.030]]),.0125,10) for sg in(1,-1)]),Mk);L=[]
for x,l in((-.255,.20),(.262,.26)):t=np.linspace(0,1,14);L.append(chain(A([[x+.012*sin(k*5),-.312,bar-.06-l*k] for k in t]),.0125,.0038))
put('chains',join(L),Mst);L=[]
for i in range(70):p=A([Q.normal(0,.30),Q.normal(-.12,.12),Q.uniform(.15,1.20)]);d=unit(Q.normal(0,.6,3)+[.5,0,.6]);L.append(tube(A([p,p+d*Q.uniform(.004,.015)]),Q.uniform(.0008,.0019),5))
put('sparks',join(L),Msp)
s=lambda q,sg:(A([sg*.105,.055,.500]),A([sg*.330,.080,.660]),A([sg*.545,.0,.560]),0.)
show(dict(neck=nk+[0,0,.04],hip=(-.30,.25),R=s('R',-1),L=s('L',1)),at=(.040,-.05,.600),half=.725,poses=dict(i1=dict(lift=2.5,liftL=2.5),hit=dict(lean=5,twist=-3,nod=9,lift=14,liftL=14),ow=dict(lean=-5,twist=4,nod=-9,roll=9,lift=-13,liftL=-15,glow=.25)))
