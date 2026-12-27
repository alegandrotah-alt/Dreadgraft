# Composes and renders the music of Dreadgraft: python3 tools/music.py [menu duel0 duel1 boss town wild iron high hunt lair]
# Every instrument is worked out here (low strings, choir, brass, distorted guitars, machines, war drums, bells); nothing is sampled. Writes www/music/*.mp3 and loops.json
import numpy as np, json, subprocess, sys, os, re, zlib
from scipy.signal import lfilter, butter, sosfilt
SR=44100; ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','www','music')
SEMI={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(n):
    m=re.match(r'([A-G])([#b]?)(-?\d)$',n); return 12*(int(m[3])+1)+SEMI[m[1]]+{'#':1,'b':-1,'':0}[m[2]]
hz=lambda m:440*2**((m-69)/12)
def T(d): return np.arange(int(d*SR))/SR
def fade(x,a=.002,r=.02):
    n=len(x);k=min(n//2,int(a*SR));q=min(n//2,int(r*SR))
    if k:x[:k]*=np.linspace(0,1,k)
    if q:x[-q:]*=np.linspace(1,0,q)
    return x
R=np.random.default_rng(11)
def noise(n): return R.standard_normal(n)
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,min(hi,SR*.45)],'band',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,min(f,SR*.45),'low',fs=SR,output='sos'),x)
def modal(f,ratios,amps,taus,d):
    t=T(d);y=np.zeros(len(t))
    for r,a,k in zip(ratios,amps,taus):
        if f*r<17000:y+=a*np.sin(2*np.pi*f*r*t+.3*r)*np.exp(-t/k)
    return y
def pluck(f,t60,bright,d,pos=.18):
    # a string: a short burst running round a loop that loses its high notes a little every time
    P=SR/f-.5;N=int(P);fr=P-N;g=10**(-3*P/(SR*t60));n=int(d*SR);x=np.zeros(n);b=lp(noise(N+400),bright)[400:];b-=b.mean();x[:N]=b/np.abs(b).max()
    q=int(N*pos)+1;x[q:q+N]-=x[:N].copy()*.8
    a=np.zeros(N+3);a[0]=1;h=np.convolve([.5,.5],[1-fr,fr]);a[N:N+3]-=g*h
    y=lfilter([1],a,x);return y/np.abs(y).max()
def saw(f,t,det=(0,),ph=0): # phase-true saws, a little apart; f may be a line
    y=np.zeros(len(t));p0=np.cumsum(np.broadcast_to(f,t.shape))/SR
    for i,c in enumerate(det):y+=2*((p0*2**(c/1200)+.37*i+ph)%1)-1
    return y/len(det)
def rich(f,t,cut,det=(0,),n0=0): # the same without folding back, for notes higher up
    y=np.zeros(len(t))
    for i,c in enumerate(det):
        q=f*2**(c/1200)
        for n in range(1,60):
            if q*n>min(15000,cut*5):break
            y+=np.sin(2*np.pi*q*n*t+n*n*.7+i*1.9)/n*np.exp(-q*n/cut)
    return y/len(det)
def ad(t,d,a,r): return np.clip(t/a,0,1)*np.where(t>d,np.exp(-(t-d)/(r*.35)),1)
drive=lambda x,k:np.tanh(x*k)/np.tanh(k)
def sweep(x,f0,f1,tau): # a filter that closes: a few still ones, faded into each other
    n=len(x);t=np.arange(n)/SR;c=f1+(f0-f1)*np.exp(-t/tau);fs=np.geomspace(max(60,f1),max(f0,f1*1.05),6);L=[lp(x,f,3) for f in fs];u=np.interp(np.log(c),np.log(fs),np.arange(6));y=np.zeros(n)
    for i in range(6):y+=L[i]*np.clip(1-np.abs(u-i),0,1)
    return y
def cab(x): # a loudspeaker box in front of a guitar
    return lp(hp(x,75,2),4300,3)+.55*bp(x,300,900,1)+.35*bp(x,1900,3300,1)
CACHE={}
def inst(k,m,d,v):
    d=round(d*24)/24;v=round(v*8)/8;key=(k,m,d,v)
    if key in CACHE:return CACHE[key]
    R.bit_generator.state=np.random.default_rng(zlib.crc32(repr(key).encode())).bit_generator.state
    f=hz(m) if m else 0
    if k=='drone':t=T(d+.9);y=lp(saw(f,t,(-9,0,8)),340+260*v,2)*(1+.25*np.sin(2*np.pi*.11*t))+.6*lp(saw(f*2,t,(-5,6)),520,2)*(.5+.5*np.sin(2*np.pi*.17*t+1));y=fade(y*ad(t,d,.6,.9),.01,.05)
    elif k=='choir':
        t=T(d+.8);vb=f*2**((9*np.sin(2*np.pi*4.9*t)*np.clip((t-.3)/.5,0,1))/1200);x=saw(vb,t,(-11,-4,5,12))+.05*noise(len(t));y=np.zeros(len(t))
        for F,w,g in((560,150,1),(980,190,.75),(2350,320,.30),(3200,420,.14)):y+=g*bp(x,F-w/2,F+w/2,2)
        y=fade((y+.12*lp(x,500))*ad(t,d,.28,.8),.01,.05)
    elif k=='str':t=T(min(.42,d+.14));y=rich(f,t,1500+2300*v,(-8,-2,5,11));y+=.05*bp(noise(len(t)),1800,5200)*np.exp(-t/.03);y*=np.clip(t/.010,0,1)*np.exp(-t/(.10+.05*v));y=fade(y,.002,.04)
    elif k=='strl':t=T(d+.35);vb=1+0*t;y=rich(f,t,1500+1500*v,(-9,-3,4,10))*(1+.05*np.sin(2*np.pi*5.3*t));y=fade(y*ad(t,d,.11,.35),.004,.04)
    elif k=='brass':
        t=T(d+.25);e=ad(t,d*.92,.06,.25)*(1-.18*np.clip(t/1.4,0,1));y=np.zeros(len(t));w=1+0.0028*np.sin(2*np.pi*4.8*t)*np.clip((t-.25)/.3,0,1);ph=2*np.pi*np.cumsum(f*w*(1-.02*np.exp(-t/.03)))/SR
        for c in(0,.004,-.005):
            for n in range(1,22):
                if f*n>9000:break
                y+=np.sin(ph*n*(1+c)+n*c*90)/n**.72*e**(1+n*.13)*np.exp(-f*n/(1900+2400*v))
        y=fade(drive(y/6,1.6),.002,.03)
    elif k=='braam':
        t=T(2.6);g=f*(1-.018*np.clip(t/2.2,0,1));x=saw(g,t,(-14,-5,4,13))+.8*saw(g*2,t,(-7,8))+.5*saw(g*3,t,(-6,5));y=drive(sweep(x,2600,220,.55)*1.4,3.2)*np.clip(t/.03,0,1)*np.exp(-t/.95);y+=.4*bp(noise(len(t)),200,1400)*np.exp(-t/.12);y=fade(y,.003,.2)
    elif k in('chug','gtr'):
        L=min(.30,d+.05) if k=='chug' else d+.12;y=np.zeros(int(L*SR))
        for iv,g in((0,1),(7,.85),(12,.6)):
            for dt in(0,6):q=pluck(f*2**(iv/12+dt/1200),.34 if k=='chug' else 3.2,1500 if k=='chug' else 3600,L,.12);y[:len(q)]+=q[:len(y)]*g
        y=lp(y,900 if k=='chug' else 5000,1)+.25*y if k=='chug' else y;y=cab(drive(y/2.2,16 if k=='chug' else 11));t=np.arange(len(y))/SR;y*=np.exp(-t/(.085 if k=='chug' else 9))*np.where(t>L-.05,np.exp(-(t-L+.05)/.012),1);y=fade(y,.0015,.02)
    elif k=='sbass':t=T(min(d,.9)+.06);x=saw(f,t,(-5,6))+.6*np.sign(np.sin(2*np.pi*f*t));y=drive(sweep(x,700+2200*v,190,.09)+.55*np.sin(2*np.pi*f*t),2.6)*ad(t,min(d,.9),.003,.06);y=fade(y,.002,.02)
    elif k=='reese':t=T(d+.15);y=drive(lp(saw(f,t,(-17,0,19)),620+500*v,2)+.5*np.sin(2*np.pi*f*t)+.25*bp(saw(f*2,t,(-21,23)),500,1500,1),2.4)*ad(t,d,.02,.15);y=fade(y,.003,.03)
    elif k=='arp':t=T(.55);y=sweep(rich(f,t,6000,(-6,7)),3400*v+500,350,.07)*np.exp(-t/.16);y=fade(y,.002,.05)
    elif k=='lead':t=T(d+.2);vb=f*2**((14*np.sin(2*np.pi*5.4*t)*np.clip((t-.22)/.3,0,1)-60*np.exp(-t/.03))/1200);y=drive(lp(saw(vb,t,(-6,0,7)),2900,2)*1.3,2.0)*ad(t,d*.95,.03,.2);y=fade(y,.003,.03)
    elif k=='piano':
        t=T(min(4,d+1.2));y=np.zeros(len(t));B=.0004
        for n in range(1,18):
            q=f*n*(1+B*n*n)**.5
            if q<11000:y+=np.sin(2*np.pi*q*t+n)/n**1.15*np.exp(-t/(1.7*(150/f)**.35/n**.62))*np.exp(-q/(1500+2200*v))
        y[:300]+=.05*lp(noise(300),1800)*np.exp(-np.arange(300)/70);y=fade(y*np.where(t>d+.4,np.exp(-(t-d-.4)/.25),1),.001,.1)
    elif k=='bell':y=fade(modal(f,[.5,1,1.183,1.506,2.0,2.66,3.01,4.17],[.5,1,.55,.35,.45,.22*v,.15*v,.10*v],[2.4,1.7,1.2,.9,.7,.4,.3,.2],4.2),.0008,.3)
    elif k=='kick':t=T(.36);p=2*np.pi*np.cumsum(46+150*np.exp(-t/.022)+40*np.exp(-t/.09))/SR;y=drive((np.sin(p)+.25*np.sin(2*p))*np.exp(-t/.11),1.8);y[:220]+=.5*bp(noise(220),1500,5000)*np.exp(-np.arange(220)/55);y=fade(y,.0006,.05)
    elif k=='mkick':t=T(.20);p=2*np.pi*np.cumsum(55+210*np.exp(-t/.012))/SR;y=np.sin(p)*np.exp(-t/.055);y[:170]+=.9*bp(noise(170),2500,7000)*np.exp(-np.arange(170)/38);y=fade(y,.0004,.03)
    elif k=='snare':
        n=int(.46*SR);a=np.arange(n)/SR;y=.7*np.sin(2*np.pi*np.cumsum(178+90*np.exp(-a/.014))/SR)*np.exp(-a/.075)+bp(noise(n),900,9000,1)*np.exp(-a/.085)*.8+.32*bp(noise(n),500,4200)*np.where(a<.27,1,np.exp(-(a-.27)/.016))*np.exp(-a/.35);y=fade(drive(y,1.7),.0006,.04)
    elif k=='tai':t=T(1.2);p=2*np.pi*np.cumsum(f*(1+.45*np.exp(-t/.035)))/SR;y=(np.sin(p)+.4*np.sin(1.59*p)*np.exp(-t/.10)+.22*np.sin(2.14*p)*np.exp(-t/.06))*np.exp(-t/.30);y[:1400]+=.55*lp(noise(1400),1500)*np.exp(-np.arange(1400)/260);y=fade(drive(y,1.6),.0008,.1)
    elif k=='hat':n=int(.07*SR);y=hp(noise(n),7000)*np.exp(-np.arange(n)/(.016*SR))
    elif k=='ohat':n=int(.34*SR);y=hp(noise(n),6000)*np.exp(-np.arange(n)/(.09*SR))
    elif k=='tick':n=int(.05*SR);a=np.arange(n)/SR;y=bp(noise(n),2500,5200)*np.exp(-a/.006)+.5*np.sin(2*np.pi*3100*a)*np.exp(-a/.008)
    elif k=='clang':y=modal(f,[1,1.71,2.43,3.19,4.52,6.1],[1,.8,.7,.55,.4,.3],[.30,.24,.18,.14,.10,.06],1.3);n=len(y);y+=.5*bp(noise(n),1800,6000)*np.exp(-np.arange(n)/(.02*SR));y=fade(drive(y/2,2.2),.0006,.1)
    elif k=='crash':n=int(2.6*SR);a=np.arange(n)/SR;y=hp(noise(n),3200)*np.exp(-a/.75)*np.minimum(a/.002,1)
    elif k=='rise':n=int(d*SR);u=np.arange(n)/n;y=sweep(noise(n)[::-1],5200,300,d/3)[::-1]*u**2.4+.35*saw(np.geomspace(60,240,n),u*d)*u**3;y=fade(y,.01,.01)
    elif k=='boom':t=T(2.4);p=2*np.pi*np.cumsum(38+70*np.exp(-t/.05))/SR;y=drive(np.sin(p)*1.4,2)*np.exp(-t/.60)+.25*lp(noise(len(t)),600)*np.exp(-t/.10);y=fade(y,.001,.2)
    elif k=='lute':t=T(min(2.2,d+1.1));y=pluck(f,1.9,3300+1800*v,len(t)/SR+.01,.22)[:len(t)]+.45*pluck(f*2**(3/1200),1.5,2400,len(t)/SR+.01,.31)[:len(t)];y=y+.35*bp(y,180,420,1);y[:260]+=.10*bp(noise(260),900,3600)*np.exp(-np.arange(260)/60);y=fade(y*np.where(t>d+.7,np.exp(-(t-d-.7)/.12),1),.0008,.05)
    elif k=='flute':
        t=T(d+.22);vb=f*2**((16*np.sin(2*np.pi*4.7*t)*np.clip((t-.35)/.5,0,1)-45*np.exp(-t/.035))/1200);ph=2*np.pi*np.cumsum(vb)/SR;e=ad(t,d*.94,.07,.22)*(1+.08*np.sin(2*np.pi*4.7*t));y=(np.sin(ph)+.34*np.sin(2*ph+.4)+.16*np.sin(3*ph+1)+.05*np.sin(4*ph))*e+.16*bp(noise(len(t)),f*.8,f*3.2,1)*e*(1+1.6*np.exp(-t/.05));y=fade(y,.004,.04)
    elif k=='glass':y=modal(f,[1,2.0,2.76,4.07,5.4],[1,.30,.42,.16*v,.10*v],[1.5,.9,.6,.35,.22],2.6);t=T(2.6);y=fade(y*np.clip(t/.006,0,1),.001,.25)
    else:raise KeyError(k)
    y=y/max(1e-9,np.abs(y).max());CACHE[key]=y;return y
# loudness, place (-1 left, 1 right) and echo of each instrument
MIX=dict(drone=(.20,0,.20),choir=(.15,0,.55),str=(.26,-.20,.26),strl=(.13,.18,.40),brass=(.26,.10,.34),braam=(.42,0,.40),chug=(.46,0,.06),gtr=(.20,0,.14),sbass=(.36,0,.05),reese=(.30,0,.08),arp=(.16,.25,.34),lead=(.17,-.05,.36),piano=(.30,-.10,.42),bell=(.20,.12,.60),
 lute=(.27,-.22,.34),flute=(.15,.10,.52),glass=(.12,.22,.72),
 kick=(.50,0,.05),mkick=(.40,0,.05),snare=(.36,.04,.22),tai=(.46,-.10,.32),hat=(.058,.28,.06),ohat=(.058,.28,.10),tick=(.08,-.35,.22),clang=(.13,.32,.45),crash=(.09,.15,.35),rise=(.16,0,.30),boom=(.50,0,.30))
class Song:
    def __init__(s,bpm,bars,swing=0,hum=.005):s.b=60/bpm;s.bars=bars;s.sw=swing;s.n=int(round(bars*4*s.b*SR));s.L=np.zeros(s.n);s.Rr=np.zeros(s.n);s.W=np.zeros(s.n);s.hum=hum;s.r=np.random.default_rng(3)
    def at(s,beat):
        i=np.floor(beat);f=beat-i;return(i+(f/.5*(.5+s.sw) if f<.5 else .5+s.sw+(f-.5)/.5*(.5-s.sw)))*s.b
    def hit(s,k,beat,m=0,d=1,v=.8,pan=None,g=1):
        if isinstance(m,str):m=midi(m)
        v2=np.clip(v*(1+s.r.normal()*.06),.1,1.1);t=s.at(beat%(s.bars*4))+s.r.normal()*s.hum;y=inst(k,m,d*s.b,min(1,v2));a,p,w=MIX[k];p=p if pan is None else pan
        i=(int(t*SR)+np.arange(len(y)))%s.n;q=y*a*v2*g;np.add.at(s.L,i,q*np.cos((p+1)*np.pi/4)*1.2);np.add.at(s.Rr,i,q*np.sin((p+1)*np.pi/4)*1.2);np.add.at(s.W,i,q*w)
    def line(s,k,bar,txt,v=.8,oct=0,g=1,leg=1):
        t=bar*4
        for q in txt.replace('|',' ').split():
            n,d=q.split(':');d=float(d)
            if n!='r':s.hit(k,t,midi(n)+12*oct,d*leg,v*(1.08 if t%4==0 else .94 if t%1 else 1),g=g)
            t+=d
        assert abs((t-bar*4)%4)<1e-6,(txt,t-bar*4)
    def render(s,name,wet=.9,room=1.0,lufs=-18.5):
        n=int(room*1.4*SR);a=np.arange(n)/SR;q=np.random.default_rng(5);F=np.fft.rfft(np.pad(s.W,(0,0)));out=[]
        for i,x in enumerate((s.L,s.Rr)):
            ir=lp(q.standard_normal(n),5200)*np.exp(-a/(room*.21));ir[:int(.011*SR)]=0
            for d,g in((.013+.004*i,.5),(.021-.003*i,.4),(.034+.005*i,.3),(.047,.22)):ir[int(d*SR)]+=g*6
            ir/=np.sqrt((ir**2).sum());h=np.zeros(s.n);np.add.at(h,np.arange(n)%s.n,ir);out.append(x+wet*np.fft.irfft(F*np.fft.rfft(h),s.n))
        y=np.stack(out,1);
        # take out what no phone can play, a little glue, one loudness for all pieces
        Y=np.fft.rfft(y,axis=0);fr=np.fft.rfftfreq(s.n,1/SR);Y*=(fr**4/(fr**4+64.**4))[:,None]**.5*(1-.42/(1+(fr/105.)**4))[:,None]*(1+.62*fr**2/(fr**2+2300.**2))[:,None]*(1-.30*fr**4/(fr**4+7000.**4))[:,None]*(1-.22*np.exp(-((np.log2(np.maximum(fr,1)/330))**2)/.8))[:,None];y=np.fft.irfft(Y,s.n,axis=0)
        y*=.24/np.sqrt((y**2).mean());y=np.tanh(y*1.15)/1.15
        ex=int(.35*SR);z=np.concatenate([y,y[:ex]]);w='/tmp/cm_'+name+'.wav'
        def write(z):
            p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-',w],stdin=subprocess.PIPE);p.communicate(z.astype('<f4').tobytes())
        write(z);e=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',w,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1])
        k=10**((lufs-I)/20);k=min(k,.89/np.abs(z).max());write(z*k);os.makedirs(ROOT,exist_ok=True)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-c:a','libmp3lame','-b:a','112k','-ar','44100',os.path.join(ROOT,name+'.mp3')],check=True)
        seg=[20*np.log10(np.sqrt((y[int(i*s.n/8):int((i+1)*s.n/8)]**2).mean())*k) for i in range(8)]
        print(name,f'{s.n/SR:.1f} s, was {I:.1f} LUFS, peak {np.abs(z).max()*k:.2f}, parts',' '.join(f'{q:.1f}' for q in seg),f"{os.path.getsize(os.path.join(ROOT,name+'.mp3'))//1024} KB");return{'a':.15,'b':round(.15+s.n/SR,6)}
Qual={'maj7':[0,4,7,11],'m7':[0,3,7,10],'7':[0,4,7,10],'6':[0,4,7,9],'m6':[0,3,7,9],'m7b5':[0,3,6,10],'dim':[0,3,6,9],'sus':[0,5,7,10],'':[0,4,7],'m':[0,3,7],'add9':[0,4,7,14]}
def chord(c):
    m=re.match(r'([A-G][#b]?)(.*)$',c);return midi(m[1]+'3')%12,Qual[m[2]]
def voice(c,lo,n=4):
    r,q=chord(c);out=[];m=lo
    while len(out)<n:
        if(m-r)%12 in[x%12 for x in q]:out.append(m)
        m+=1
    return out
def root(c,lo=28):
    r,_=chord(c);m=lo
    while m%12!=r:m+=1
    return m
def fifth(c):
    return chord(c)[1][2]
def bars(txt): # one entry a bar; "Gm7,C7" shares it
    return [b.split(',') for b in txt.split()]
def at(ch,bar,beat):
    c=ch[bar%len(ch)];return c[int(beat/4*len(c))]
def check(name,mel,ch,start=0):
    # long notes on strong beats should belong to the chord
    t=0;bad=[]
    for q in mel.replace('|',' ').split():
        n,d=q.split(':');d=float(d)
        if n!='r' and t%2==0 and d>=1:
            r,qq=chord(at(ch,int(t//4),t%4))
            if(midi(n)-r)%12 not in[x%12 for x in qq]:bad.append((int(t//4)+1,t%4,n,at(ch,int(t//4),t%4)))
        t+=d
    if bad:print(' ',name,'outside the chord:',bad)

def menu(): # the road under the black sun: choir, a slow piano, a bell a long way off
    A=bars('Dm Dm Bb Bb Gm Gm A7 A7');B=bars('F C Gm Dm Bb F Ebmaj7 A7');ch=A+B+A;s=Song(74,24,0,.010)
    ma='D5:2 A4:1 F4:1 | E4:3 r:1 | F4:2 D5:1 Bb4:1 | A4:2 F4:2 | G4:2 Bb4:1 D5:1 | D5:1.5 C5:.5 Bb4:2 | A4:2 C#5:1 E5:1 | E5:3 r:1'
    mb='A4:1 C5:1 F5:2 | E5:1.5 D5:.5 C5:2 | Bb4:1 D5:1 G5:2 | F5:1 E5:1 D5:2 | D5:1 F5:1 Bb5:2 | A5:1.5 G5:.5 F5:2 | G5:2 Eb5:1 Bb4:1 | A4:2 C#5:2'
    check('menu A',ma,A);check('menu B',mb,B)
    for b in range(24):
        sec=b//8;c=at(ch,b,0);r=root(c,38);v=voice(c,50)
        if b%2==0:s.hit('drone',b*4,r-12 if r>43 else r,8,.7);s.hit('bell',b*4,r+24 if r<44 else r+12,2,.45 if sec!=1 else .6)
        for i,k in enumerate([0,2,3,2,1,2,3,2]):
            if sec==0 and b<2 and i%2:continue
            s.hit('piano',b*4+i*.5,v[k]+(0 if sec!=1 else 0),.9,.62 if i==0 else .42+.05*(i%4==0),g=.75)
        s.hit('piano',b*4,r-12 if r>40 else r,3.6,.7)
        for m in voice(c,55,4):s.hit('choir',b*4,m,4.05,.6 if sec!=1 else .8,g=.75 if sec==0 else 1)
        if sec:s.hit('tai',b*4,'D2',1,.42);s.hit('tai',b*4+2.5,'D2',1,.30)
        if sec and b%2:s.hit('tai',b*4+3.5,'G2',1,.3)
        if sec==1:
            for t in(0,1,2,3):s.hit('strl',b*4+t,voice(c,57)[[0,1,2,1][t]],1,.55)
    s.hit('boom',0,0,1,.55);s.hit('boom',32,0,1,.8);s.hit('boom',64,0,1,.6);s.hit('rise',28,0,4,.6);s.hit('braam',32,'F2',1,.4,g=.5);s.hit('braam',64,'D2',1,.4,g=.5)
    s.line('strl',2,'r:2 A4:2 | D5:4 | F4:2 G4:2 | Bb4:2 D5:2 | C#5:4 | A4:3 r:1',.5,0,.8)
    s.line('strl',8,mb,.85,0,1.5);s.line('choir',8,mb,.7,0,.6);s.line('brass',16,ma,.55,-1,.8);s.line('strl',16,ma,.8,0,1.4)
    return s.render('menu',1.15,1.9,-19.5)

def duel0(): # low strings that will not stop, war drums, brass
    A=bars('Dm Dm Bb Bb Gm Gm Eb A7');B=bars('Dm F C Gm Bb F Eb A7');ch=A+A+B+A;s=Song(118,32,0,.004)
    ma='D4:2 F4:1 E4:1 | D4:3 A3:1 | Bb3:2 D4:1 F4:1 | F4:2 D4:2 | G4:2 Bb4:1 A4:1 | G4:3 D4:1 | Eb4:2 G4:1 Bb4:1 | A4:2 C#4:2'
    mb='A4:1.5 D5:.5 F5:2 | F5:1.5 E5:.5 C5:2 | E5:1 G5:1 C5:2 | D5:1.5 Bb4:.5 G4:2 | D5:1 F5:1 Bb5:2 | A5:1.5 G5:.5 F5:2 | G5:1 Eb5:1 Bb4:2 | C#5:1 E5:1 A5:2'
    check('duel0 A',ma,A);check('duel0 B',mb,B)
    for b in range(32):
        sec=b//8;c=at(ch,b,0);r=root(c,38);th=chord(c)[1][1];ff=fifth(c)
        pat=[0,0,12,0,ff,0,12+(1 if c=='Dm' else 0),12] if b%2==0 else [0,0,12,0,ff,0,th,ff]
        for i in range(16):
            n=pat[i//2];on=i%2==0
            s.hit('str',b*4+i*.25,r+n if on else r,.25,(.95 if i%4==0 else .72) if on else .48,-.28 if i%2 else -.12,1.0)
            if sec>=1 and on:s.hit('str',b*4+i*.25,r+n+12,.25,.55,.30,.62)
        for t,v in((0,.9),(1.5,.7),(2.5,.75),(3.5,.55)):s.hit('sbass',b*4+t,r-12 if r>40 else r,.5,v,g=.72)
        if b>=2 or sec:
            s.hit('tai',b*4,'D2',1,1);s.hit('tai',b*4+1.5,'D2',1,.62);s.hit('tai',b*4+2.5,'F2',1,.8);s.hit('tai',b*4+3.5,'D2',1,.5)
            if b%2:s.hit('tai',b*4+3.25,'A2',1,.45);s.hit('tai',b*4+3.75,'A2',1,.55)
        if sec>=1:
            s.hit('kick',b*4,0,1,.8);s.hit('kick',b*4+2.5,0,1,.6);s.hit('snare',b*4+2 if sec!=2 else b*4+1,0,1,.62)
            if sec==2:s.hit('snare',b*4+3,0,1,.7);s.hit('kick',b*4+2,0,1,.6)
            for i in range(8):s.hit('hat',b*4+i*.5,0,1,.8 if i%2 else .5)
        s.hit('clang',b*4+(3 if b%4==3 else 1),'A4' if b%2 else 'D5',1,.5 if b%2 else .34)
        if sec in(1,2,3):
            for m in voice(c,55,3):s.hit('choir',b*4,m,4,.55 if sec!=2 else .75,g=.8)
        if b%8==0:s.hit('crash',b*4,0,1,.8);s.hit('boom',b*4,0,1,.7)
        if b%8==7:
            for i in range(8):s.hit('tai',b*4+2+i*.25,['A2','F2','D2','F2'][i%4],1,.45+.06*i)
    s.hit('rise',28,0,4,.6);s.hit('rise',60,0,4,.8);s.hit('braam',64,'D2',1,.7);s.hit('braam',96,'D2',1,.8)
    s.line('brass',8,ma,.85);s.line('brass',8,ma,.6,-1,.7);s.line('strl',16,mb,.95,0,1.9);s.line('brass',16,mb,.55,-1,.75);s.line('brass',24,ma,1.0,0,1.05);s.line('brass',24,ma,.8,-1,.85);s.line('strl',24,ma,.8,1,1.3)
    return s.render('duel0',.95,1.25)

def duel1(): # machines
    A=bars('Em Em C D Em Em G B7');B=bars('Am Em F B7 Am C D B7');ch=A+A+B+A;s=Song(132,32,0,.0015)
    ma='E4:1.5 G4:.5 B4:2 | A4:.5 G4:.5 F#4:1 E4:2 | G4:1.5 E4:.5 C5:2 | A4:1 F#4:1 D4:2 | E4:1.5 G4:.5 B4:2 | E5:1 D5:.5 B4:.5 G4:2 | D5:1.5 B4:.5 G4:2 | F#4:1 A4:1 D#4:2'
    mb='C5:2 A4:1 E5:1 | B4:2 G4:2 | A4:1 C5:1 F5:2 | D#5:1.5 F#5:.5 B4:2 | E5:2 C5:1 A4:1 | G5:1.5 E5:.5 C5:2 | F#5:1 D5:1 A4:2 | B4:1 D#5:1 F#5:2'
    check('duel1 A',ma,A);check('duel1 B',mb,B)
    G=[1,0,.6,.8,0,.7,1,0,.6,0,.9,.6,0,.8,.7,.9]
    for b in range(32):
        sec=b//8;c=at(ch,b,0);r=root(c,28);v=voice(c,64,4)
        for i,g in enumerate(G):
            if g:s.hit('sbass',b*4+i*.25,r+(12 if i in(3,13) else fifth(c) if i==11 else 0),.22,g*.95)
        for i in range(16):
            if sec!=2 or i%2==0:s.hit('arp',b*4+i*.25,v[[0,1,2,3,2,1,3,2][i%8]]+(12 if i>=8 and b%2 else 0),.25,.8 if i%4==0 else .5,.35 if i%2 else -.35,.75 if sec else .5)
        full=b>=4
        if full:
            for t in(0,1,2,3):s.hit('kick',b*4+t,0,1,.95 if sec!=2 else .8)
            s.hit('snare',b*4+1,0,1,.8);s.hit('snare',b*4+3,0,1,.85)
            for i in range(16):
                if i%4!=0:s.hit('hat',b*4+i*.25,0,1,.85 if i%4==2 else .42)
            s.hit('ohat',b*4+3.5,0,1,.7)
        else:s.hit('kick',b*4,0,1,.9);s.hit('kick',b*4+2.5,0,1,.6);s.hit('tick',b*4+1,0,1,.9);s.hit('tick',b*4+3,0,1,.9)
        for t in((.75,2.25) if b%2==0 else(1.75,3.25)):s.hit('clang',b*4+t,'E5' if b%4<2 else 'B4',1,.45)
        for t in(.5,1.5,1.75,2.75):s.hit('tick',b*4+t,0,1,.6)
        if sec>=1:
            for m in voice(c,55,3):s.hit('choir',b*4,m,1.4 if sec!=2 else 4,.7,g=.85);
            if sec!=2:
                for m in voice(c,55,3):s.hit('choir',b*4+2.5,m,1,.6,g=.7)
        if b%8==0:s.hit('crash',b*4,0,1,.9);s.hit('boom',b*4,0,1,.7)
        if b%8==7:
            for i in range(8):s.hit('snare',b*4+2+i*.25,0,1,.35+.07*i)
    for b in(3,15,23):s.hit('rise',b*4,0,4,.8)
    s.hit('braam',64,'A1',1,.7);s.hit('braam',96,'E2',1,.8)
    s.line('lead',8,ma,.8);s.line('lead',16,mb,.9,0,1.1);s.line('strl',16,mb,.8,0,1.2);s.line('lead',24,ma,.9);s.line('brass',24,ma,.75,-1,.9);s.line('strl',24,ma,.7,1,1.1)
    return s.render('duel1',.8,.95)

def boss(): # guitars, a choir, and something very large
    A=bars('Cm Cm Ab Bb Cm Cm Db G');B=bars('Fm Cm Db Ab Fm Eb Db G');ch=A+A+B+A;s=Song(150,32,0,.002)
    ma='C5:2 Eb5:1 D5:1 | C5:1 G4:3 | Ab4:1 C5:1 Eb5:2 | D5:1.5 F5:.5 Bb4:2 | C5:1 Eb5:1 G5:2 | G5:1.5 F5:.5 Eb5:2 | F5:2 Db5:1 Ab4:1 | G4:1 B4:1 D5:2'
    mb='F5:3 Eb5:1 | C5:2 G4:2 | Ab4:2 Db5:2 | C5:3 Eb5:1 | F5:2 Ab5:2 | G5:2 Eb5:1 Bb4:1 | Db5:2 F5:2 | D5:4'
    check('boss A',ma,A);check('boss B',mb,B)
    CH=[(0,1),(.25,.6),(.5,.6),(1,.95),(1.5,.8),(1.75,.6),(2,1),(2.25,.6),(2.75,.8),(3,.9),(3.25,.6),(3.5,.75)]
    for b in range(32):
        sec=b//8;c=at(ch,b,0);r=root(c,36)
        if sec!=2:
            for t,g in CH:
                for p in(-.75,.75):s.hit('chug',b*4+t,r,.25,g,p,.85)
                s.hit('sbass',b*4+t,r-12 if r>=40 else r,.22,g*.8,g=.62)
            for t in(0,1.5,2,3):s.hit('mkick',b*4+t,0,1,.95)
            if b%2:
                for i in range(8):s.hit('mkick',b*4+2+i*.25,0,1,.7)
            else:
                for t in(.25,.5,2.25,2.75):s.hit('mkick',b*4+t,0,1,.65)
            s.hit('snare',b*4+1,0,1,.9);s.hit('snare',b*4+3,0,1,.95)
            for i in range(8):s.hit('hat' if i%2 else 'ohat',b*4+i*.5,0,1,.55)
        else:
            for p in(-.75,.75):s.hit('gtr',b*4,r,3.9,.9,p,.9)
            s.hit('reese',b*4,r-12 if r>=40 else r,3.9,.8);s.hit('mkick',b*4,0,1,1);s.hit('mkick',b*4+1.5,0,1,.7);s.hit('snare',b*4+2,0,1,1);s.hit('mkick',b*4+3.5,0,1,.7)
            for t in(0,1.5,2.5,3,3.5):s.hit('tai',b*4+t,'C2',1,.8)
            for i in range(4):s.hit('ohat',b*4+i,0,1,.6)
        for m in voice(c,55,4):s.hit('choir',b*4,m,(1.4 if sec in(1,) else 4),.8,g=1.0 if sec else .7)
        if sec==1:
            for m in voice(c,55,4):s.hit('choir',b*4+2,m,1.6,.8,g=1.0)
        if sec==3:
            for i in range(16):s.hit('str',b*4+i*.25,voice(c,60)[[0,2,1,3][i%4]],.25,.7,.2,.7)
        if b%4==0:s.hit('crash',b*4,0,1,.9)
        if b%8==0:s.hit('boom',b*4,0,1,.8);s.hit('bell',b*4,'C4',2,.8)
        if b%8==7:
            for i in range(8):s.hit('snare' if i%2 else 'tai',b*4+2+i*.25,'G2',1,.5+.06*i)
    for q in(0,64,96):s.hit('braam',q,'C2',1,.8)
    s.hit('rise',60,0,4,.8);s.hit('rise',92,0,4,.8)
    s.line('brass',8,ma,.95);s.line('brass',8,ma,.8,-1,.8);s.line('lead',16,mb,.9);s.line('brass',16,mb,.8,-1,.9);s.line('choir',16,mb,.8,0,1.2);s.line('brass',24,ma,1.0,0,1.05);s.line('brass',24,ma,.85,-1,.9);s.line('strl',24,ma,.8,1,1.5)
    return s.render('boss',.8,1.1,-17.5)

def town(): # the last city: neon in the ash
    A=bars('Am Am F F Dm Dm E7 E7');B=bars('F G Am Am Dm F E7 E7');ch=A+B+A;s=Song(92,24,0,.003)
    ma='E5:3 C5:1 | B4:2 A4:2 | A4:1 C5:1 F5:2 | E5:1.5 D5:.5 C5:2 | D5:2 F5:1 A5:1 | A5:1 G5:1 F5:2 | E5:3 D5:1 | B4:2 G#4:2'
    mb='C5:2 A5:2 | B4:2 G5:1 D5:1 | E5:3 D5:1 | C5:2 A4:2 | F5:2 D5:1 A4:1 | C5:2 F5:1 A5:1 | G#5:2 E5:2 | B4:4'
    check('town A',ma,A);check('town B',mb,B)
    for b in range(24):
        sec=b//8;c=at(ch,b,0);r=root(c,33);v=voice(c,64,4)
        s.hit('reese',b*4,r,2.4,.8);s.hit('reese',b*4+2.5,r,.5,.7);s.hit('reese',b*4+3.25,r+12 if b%2 else r+fifth(c),.6,.7)
        for i in range(16):
            if (i*5+b)%8 in(0,2,3,5,7):s.hit('arp',b*4+i*.25,v[(i*3+b)%4]+(12 if i%5==4 else 0),.25,.75 if i%4==0 else .5,.5 if i%2 else -.5,.85)
        s.hit('kick',b*4,0,1,.95);s.hit('kick',b*4+1.75,0,1,.6);s.hit('kick',b*4+2.5 if b%2 else b*4+3.25,0,1,.6)
        s.hit('snare',b*4+2,0,1,.9)
        for i in range(8):s.hit('hat',b*4+i*.5+(.0 if i%2==0 else .02),0,1,.75 if i%2 else .5)
        if b%2:s.hit('hat',b*4+3.25,0,1,.5);s.hit('hat',b*4+3.75,0,1,.6)
        s.hit('tick',b*4+.75,0,1,.7);s.hit('tick',b*4+2.75,0,1,.7);s.hit('clang',b*4+3.5,'E4' if b%4<2 else 'A4',1,.4)
        for m in voice(c,52,4):s.hit('choir',b*4,m,4.05,.6,g=.75);s.hit('strl',b*4,m,4,.5,g=.55)
        if b%8==0:s.hit('crash',b*4,0,1,.7);s.hit('boom',b*4,0,1,.7)
        if b%4==0:s.hit('bell',b*4,r+24,2,.45)
    s.hit('rise',28,0,4,.7);s.hit('rise',60,0,4,.7);s.hit('braam',32,'F2',1,.6);s.hit('braam',64,'A1',1,.6)
    s.line('brass',0,ma,.6,-1,.9);s.line('lead',8,mb,.8);s.line('brass',8,mb,.55,-1,.7);s.line('lead',16,ma,.85);s.line('strl',16,ma,.7,1,1.2);s.line('brass',16,ma,.6,-1,.8)
    return s.render('town',1.05,1.5,-18.8)

def wild(): # the road through the old wood: plucked strings, a flute, somebody walking
    A=bars('Dm Dm G G Bb C Dm Dm');B=bars('F C Gm Dm Bb F C A7');ch=A+B+A;s=Song(88,24,.02,.008)
    ma='D4:1 F4:.5 G4:.5 A4:2 | A4:1 C5:.5 B4:.5 A4:2 | B4:1 D5:1 G4:2 | B4:1.5 A4:.5 G4:2 | F4:1 D4:1 Bb4:2 | G4:1 E4:1 C5:2 | A4:1 F4:.5 E4:.5 D4:2 | D4:3 r:1'
    mb='C5:1 A4:1 F5:2 | E5:1.5 D5:.5 C5:2 | D5:1 Bb4:1 G4:2 | A4:1 F4:1 D5:2 | D5:1 F5:1 Bb4:2 | C5:1 A4:1 F4:2 | G4:1 A4:.5 Bb4:.5 C5:2 | A4:2 C#5:2'
    check('wild A',ma,A);check('wild B',mb,B)
    for b in range(24):
        sec=b//8;c=at(ch,b,0);r=root(c,38);v=voice(c,50,5)
        if b%2==0:s.hit('drone',b*4,'D2' if sec!=1 else(r-12 if r>43 else r),8,.6,g=.8)
        # the hand goes up and comes back, never quite the same way
        P=[(0,0),(.5,2),(1,3),(1.5,1),(2,4),(2.5,2),(3,3),(3.5,1)] if b%2==0 else [(0,0),(.5,2),(1,4),(1.75,3),(2,1),(2.5,3),(3,2),(3.25,3),(3.5,1)]
        for t,k in P:s.hit('lute',b*4+t,v[k],.8,.80 if t==0 else .50+.12*(t==2),g=.85)
        s.hit('lute',b*4,r-12 if r>43 else r,2.5,.8);
        if b%2:s.hit('lute',b*4+2.5,r,1,.55)
        s.hit('tai',b*4,'D2',1,.55 if sec else .40);s.hit('tai',b*4+2,'A2',1,.26)
        if sec:s.hit('tai',b*4+1.5,'D2',1,.30);s.hit('tai',b*4+3.5,'F2',1,.34);s.hit('tick',b*4+1,0,1,.45);s.hit('tick',b*4+3,0,1,.5)
        if sec==1 or b>=20:
            for m in voice(c,55,3):s.hit('choir',b*4,m,4.05,.6,g=.75)
        if b%4==3:s.hit('bell',b*4+2,r+24 if r<44 else r+12,2,.32)
    s.line('flute',2,'r:3 A4:1 | G4:1 B4:1 D5:2 | F5:2 D5:2 | E5:2 C5:2 | D5:4 | r:4',.6,0,.9);s.line('strl',8,mb,.7,0,1.3);s.line('flute',8,mb,.75,0,1.0);s.line('flute',16,ma,.85,1,1.15);s.line('strl',16,ma,.6,0,1.1);s.line('brass',16,ma,.35,-1,.55)
    s.hit('rise',28,0,4,.4);s.hit('boom',32,0,1,.5);s.hit('boom',64,0,1,.45)
    return s.render('wild',1.05,1.6,-19.5)

def iron(): # the road past furnaces and walls: anvils, chains, low brass
    A=bars('Fm Fm Db Eb Fm Ab Db C');B=bars('Bbm Fm Gb Db Bbm Ab Gb C');ch=A+B+A;s=Song(100,24,0,.005)
    ma='F4:2 Ab4:1 G4:1 | F4:3 C4:1 | Db4:1 F4:1 Ab4:2 | G4:2 Bb4:2 | C5:2 Ab4:1 F4:1 | Eb4:1 C4:1 Ab4:2 | Ab4:2 F4:1 Db4:1 | E4:2 G4:2'
    mb='Db5:2 F5:2 | C5:3 Ab4:1 | Bb4:2 Gb4:2 | Ab4:1 Db5:1 F5:2 | F5:2 Db5:1 Bb4:1 | C5:2 Eb5:2 | Db5:2 Bb4:2 | G4:1 C5:1 E5:2'
    check('iron A',ma,A);check('iron B',mb,B)
    for b in range(24):
        sec=b//8;c=at(ch,b,0);r=root(c,29);th=chord(c)[1][1];ff=fifth(c)
        for t,n,g in((0,0,1),(.75,0,.6),(1.5,ff,.7),(2,0,.9),(2.75,12,.55),(3.5,th,.6)):s.hit('sbass',b*4+t,r+n,.45,g,g=.72)
        s.hit('reese',b*4,r,3.8,.55,g=.7)
        # a hammer, a second one that answers, and the chain
        s.hit('clang',b*4+1,'F5' if b%2==0 else 'C5',1,.62);s.hit('clang',b*4+3,'C5' if b%4<2 else 'Ab4',1,.55)
        if b%2:s.hit('clang',b*4+3.5,'F5',1,.34)
        for t in(.5,1.25,1.5,2.5,3.25):s.hit('tick',b*4+t,0,1,.5)
        s.hit('tai',b*4,'C2',1,.9);s.hit('tai',b*4+2,'C2',1,.6);s.hit('tai',b*4+2.75,'F2',1,.45)
        if sec:
            s.hit('kick',b*4,0,1,.7);s.hit('snare',b*4+3,0,1,.42)
            for i in range(16):s.hit('str',b*4+i*.25,(r+24)+(0 if i%4 else 12 if i==8 else 0)+(th if i in(6,7) else 0),.25,.62 if i%4==0 else .38,-.3 if i%2 else -.1,.85)
        if sec==1 or b>=20:
            for m in voice(c,53,3):s.hit('choir',b*4,m,4,.55,g=.75)
        if b%8==0:s.hit('boom',b*4,0,1,.7);s.hit('crash',b*4,0,1,.45)
        if b%8==7:
            for i in range(6):s.hit('tai',b*4+2.5+i*.25,['C2','F2'][i%2],1,.4+.07*i)
    s.hit('rise',28,0,4,.6);s.hit('rise',60,0,4,.6);s.hit('braam',32,'Bb1',1,.55,g=.8);s.hit('braam',64,'F1',1,.6,g=.8)
    s.line('brass',0,ma,.55,-1,.85);s.line('brass',8,mb,.7,-1,.95);s.line('strl',8,mb,.75,0,1.3);s.line('brass',16,ma,.85,0,.9);s.line('brass',16,ma,.7,-1,.85);s.line('strl',16,ma,.7,1,1.0)
    return s.render('iron',.95,1.4,-19)

def high(): # the road up: glass, a choir that holds its breath, a heartbeat
    A=bars('C#m C#m A A F#m F#m G#7 G#7');B=bars('E B A E F#m A G#7 G#7');ch=A+B;s=Song(66,16,0,.012)
    ma='C#5:3 E5:1 | E5:2 C#5:2 | A4:2 C#5:2 | E5:4 | F#5:2 A5:2 | C#5:4 | D#5:2 F#5:2 | C5:2 G#4:2'
    mb='B4:2 E5:2 | F#5:3 D#5:1 | E5:2 C#5:2 | B4:4 | A4:1 C#5:1 F#5:2 | E5:2 C#5:2 | D#5:2 C5:2 | G#4:4'
    check('high A',ma,A);check('high B',mb,B)
    for b in range(16):
        sec=b//8;c=at(ch,b,0);r=root(c,37);v=voice(c,69,5)
        if b%2==0:s.hit('drone',b*4,r-12 if r>43 else r,8,.65);s.hit('bell',b*4,r+12,2,.42)
        for i in range(8):s.hit('glass',b*4+i*.5,v[[0,2,4,1,3,2,4,3][i]]+(12 if(i*3+b)%7==0 else 0),1,.62 if i==0 else .34+.10*(i%2==0),-.5+.14*((i*3)%8),1)
        if sec:
            for i in range(8):s.hit('glass',b*4+i*.5+.25,v[[4,1,3,0,2,4,1,2][i]],1,.26,.5-.14*((i*3)%8),.8)
        for m in voice(c,56,4):s.hit('choir',b*4,m,4.1,.55 if not sec else .75,g=.95)
        s.hit('tai',b*4,'C#2',1,.50);s.hit('tai',b*4+.42,'C#2',1,.30)
        if sec:s.hit('tai',b*4+2,'C#2',1,.42);s.hit('tai',b*4+2.42,'C#2',1,.26);s.hit('strl',b*4,voice(c,49)[0],4,.5,g=.9);s.hit('strl',b*4,voice(c,49)[2],4,.5,g=.8)
    s.line('strl',2,'r:2 E5:2 | E5:2 A4:2 | A4:2 F#4:2 | C#5:4 | D#5:4 | C5:3 r:1',.5,0,.9);s.line('strl',8,mb,.8,0,1.5);s.line('choir',8,mb,.7,0,.7)
    s.hit('rise',28,0,4,.5);s.hit('boom',32,0,1,.6);s.hit('boom',0,0,1,.4);s.hit('braam',32,'E2',1,.4,g=.45)
    return s.render('high',1.2,2.1,-20)

def hunt(): # drums in the dark, three and three and two
    A=bars('Dm Dm Eb Dm Dm Dm Eb C');B=bars('Gm Gm Eb F Gm Gm A7 A7');ch=A+A+B+A;s=Song(142,32,0,.004)
    ma='D4:1.5 A4:1.5 G4:1 | F4:1.5 E4:.5 D4:2 | Eb4:1.5 Bb4:1.5 G4:1 | A4:1 F4:1 D4:2 | D5:1.5 C5:.5 A4:2 | F4:1 G4:1 A4:2 | Bb4:1.5 G4:.5 Eb4:2 | E4:1 G4:1 C5:2'
    mb='G4:1 Bb4:1 D5:2 | D5:1.5 C5:.5 Bb4:2 | Bb4:1 Eb5:1 G5:2 | F5:1.5 E5:.5 C5:2 | D5:1 G5:1 Bb5:2 | Bb5:1.5 A5:.5 D5:2 | C#5:2 E5:2 | A5:1 G5:1 E5:2'
    check('hunt A',ma,A);check('hunt B',mb,B)
    for b in range(32):
        sec=b//8;c=at(ch,b,0);r=root(c,38);th=chord(c)[1][1];ff=fifth(c);v=voice(c,62,4)
        for t,m,g in((0,'D2',1),(1.5,'D2',.85),(3,'F2',.75),(.75,'A2',.35),(2.25,'A2',.38),(3.5,'A2',.45)):s.hit('tai',b*4+t,m,1,g*(1 if sec or b>1 else .8))
        if b%2:
            for t in(2,2.5,2.75):s.hit('tai',b*4+t,'D3',1,.42)
        for t in(0,1.5,3):s.hit('tick',b*4+t+.5,0,1,.6);s.hit('sbass',b*4+t,r-12 if r>40 else r,.6,.85,g=.66)
        pat=[0,0,12,0,0,ff,0,0,12,0,ff,0,0,12,th,ff]
        if sec or b>=4:
            for i in range(16):s.hit('str',b*4+i*.25,r+pat[i],.25,.92 if i in(0,6,12) else .48,-.28 if i%2 else -.10,.95)
        for i,(t,k) in enumerate(((0,0),(.5,2),(1,1),(1.5,3),(2,2),(2.5,1),(3,3),(3.5,2))):s.hit('lute',b*4+t,v[k]+(0 if sec!=2 else 12),.4,.72 if t in(0,1.5,3) else .42,.30,.62)
        if sec:
            s.hit('kick',b*4,0,1,.8);s.hit('kick',b*4+1.5,0,1,.6);s.hit('snare',b*4+3,0,1,.5)
            if sec==3:s.hit('kick',b*4+3,0,1,.6);s.hit('snare',b*4+1,0,1,.4)
        if sec>=2:
            for m in voice(c,55,3):s.hit('choir',b*4,m,4 if sec==2 else 1.4,.65,g=.85)
            if sec==3:
                for m in voice(c,55,3):s.hit('choir',b*4+1.5,m,1.4,.55,g=.75)
        if b%8==0:s.hit('crash',b*4,0,1,.75);s.hit('boom',b*4,0,1,.75)
        if b%8==7:
            for i in range(8):s.hit('tai',b*4+2+i*.25,['D2','F2','A2','D3'][i//2],1,.45+.07*i)
    s.hit('rise',28,0,4,.7);s.hit('rise',60,0,4,.7);s.hit('rise',92,0,4,.8);s.hit('braam',64,'G1',1,.6);s.hit('braam',96,'D2',1,.75)
    s.line('brass',8,ma,.8);s.line('brass',8,ma,.6,-1,.7);s.line('flute',4,'r:2 A4:.5 D5:1.5 | C5:1.5 A4:2.5 | r:2 G4:.5 Eb5:1.5 | C5:4',.8,0,1.2);s.line('strl',16,mb,.95,0,1.7);s.line('brass',16,mb,.6,-1,.8);s.line('brass',24,ma,1.0,0,1.05);s.line('brass',24,ma,.8,-1,.85);s.line('strl',24,ma,.8,1,1.3)
    return s.render('hunt',.9,1.15,-18.2)

def lair(): # something that doesn't have to hurry
    A=bars('Cm Cm Db Db Cm Cm Gb G');B=bars('Fm Fm Db Db Ab Eb Gb G');ch=A+B;s=Song(76,16,0,.006)
    ma='C4:3 Db4:1 | C4:2 G3:2 | Ab3:2 Db4:2 | F4:3 Eb4:1 | Eb4:2 G4:2 | C5:2 G4:2 | Gb4:2 Bb4:2 | B4:2 D4:2'
    mb='Ab4:2 C5:2 | F5:3 Eb5:1 | Db5:2 Ab4:2 | F4:4 | C5:2 Eb5:2 | Bb4:2 G4:2 | Db5:2 Bb4:2 | B4:2 G4:2'
    check('lair A',ma,A);check('lair B',mb,B)
    for b in range(16):
        sec=b//8;c=at(ch,b,0);r=root(c,29);th=chord(c)[1][1]
        for p in(-.8,.8):s.hit('gtr',b*4,r+12,3.6,.85,p,1.0);s.hit('chug',b*4+3,r+12,.25,.9,p,.9);s.hit('chug',b*4+3.25,r+12,.25,.7,p,.8);s.hit('chug',b*4+3.5,r+12,.25,.95,p,.9)
        s.hit('reese',b*4,r,3.6,.9,g=1.0);s.hit('sbass',b*4+3,r,.4,.9);s.hit('sbass',b*4+3.5,r,.4,.8)
        s.hit('mkick',b*4,0,1,1);s.hit('tai',b*4,'C2',1,1);s.hit('tai',b*4+1.5,'C2',1,.55);s.hit('snare',b*4+2,0,1,.95);s.hit('tai',b*4+2,'F2',1,.8);s.hit('mkick',b*4+3,0,1,.8);s.hit('mkick',b*4+3.5,0,1,.9)
        if sec:
            for i in range(8):s.hit('hat' if i%2 else 'ohat',b*4+i*.5,0,1,.45)
        for i in range(16):s.hit('str',b*4+i*.25,voice(c,60)[[0,1,0,2][(i//4)%4]],.25,.34+.14*(i%4==0)+.10*sec,.32 if i%2 else .12,.75)
        for m in voice(c,53,4):s.hit('choir',b*4,m,4.05,.8,g=.95+.2*sec)
        if b%2==0:s.hit('bell',b*4,'C4' if c!='Db' else 'Ab3',2,.7);s.hit('braam',b*4,r+12 if r<30 else r,1,.75,g=.75)
        if b%4==0:s.hit('boom',b*4,0,1,.9);s.hit('crash',b*4,0,1,.6)
        if b%8==7:
            for i in range(8):s.hit('tai',b*4+2+i*.25,['C2','F2'][i%2],1,.5+.06*i)
    s.hit('rise',28,0,4,.8);s.hit('rise',60,0,4,.8)
    s.line('brass',0,ma,.75,0,.9);s.line('brass',0,ma,.65,-1,.85);s.line('brass',8,mb,.95,-1,1.1);s.line('strl',8,mb,.9,0,1.6);s.line('choir',8,mb,.8,0,.9)
    return s.render('lair',.95,1.6,-17.8)

if __name__=='__main__':
    want=sys.argv[1:] or['menu','duel0','duel1','boss','town','wild','iron','high','hunt','lair'];p=os.path.join(ROOT,'loops.json');o=json.load(open(p)) if os.path.exists(p) else{}
    for w in want:o[w]=globals()[w]()
    json.dump(o,open(p,'w'))
