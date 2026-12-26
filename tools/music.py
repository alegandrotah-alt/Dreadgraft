# Composes and renders the music of Claymash: python3 tools/music.py [menu duel0 duel1 boss town]
# Every instrument is worked out here (struck bars, plucked strings, blown pipes, clay pots); nothing is sampled. Writes www/music/*.mp3 and loops.json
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
def body(y,fs=((230,60,.7),(480,120,.5),(1100,300,.25))):
    o=y*.75
    for f,w,g in fs:o=o+g*bp(y,f-w/2,f+w/2,1)
    return o
def blown(f,d,amps,cut,att,rel,vib=5.2,vc=8,scoop=-35,br=.012,late=.22):
    t=T(d+rel);c=scoop*np.exp(-t/.035)+vc*np.sin(2*np.pi*vib*t)*np.clip((t-late)/.25,0,1);ph=2*np.pi*np.cumsum(f*2**(c/1200))/SR;y=np.zeros(len(t))
    e=np.clip(t/att,0,1)**.8*np.where(t>d,np.exp(-(t-d)/(rel*.33)),1)*(1-.12*np.clip(t/1.2,0,1))
    for i,a in enumerate(amps):
        k=i+1
        if f*k<15000:y+=a*np.exp(-f*k/cut)*np.sin(k*ph)*e**(1+i*.10)
    if br:y+=br*bp(noise(len(t)),max(200,f*.9),f*1.12+200,1)*e*6
    return fade(y,.001,.01)
CACHE={}
def inst(k,m,d,v):
    d=round(d*24)/24;v=round(v*8)/8;key=(k,m,d,v)
    if key in CACHE:return CACHE[key]
    R.bit_generator.state=np.random.default_rng(zlib.crc32(repr(key).encode())).bit_generator.state
    f=hz(m) if m else 0
    if k=='marimba':y=modal(f,[1,3.93,9.5],[1,.30*v,.12*v],[.50*(220/f)**.45,.13*(220/f)**.3,.035],1.5);y[:500]+=.10*v*lp(noise(500),2400)*np.exp(-np.arange(500)/110);y=fade(y,.0008,.05)
    elif k=='kalimba':t=T(2.2);y=modal(f,[1,2.0,5.43,8.93],[1,.18,.15*v,.05*v],[.95*(262/f)**.5,.5,.14,.05],2.2)*(1+.07*np.sin(2*np.pi*4.6*t));y[:300]+=.07*hp(noise(300),2500)*np.exp(-np.arange(300)/60);y=fade(y,.0008,.1)
    elif k=='glock':y=fade(modal(f,[1,2.76,5.4],[1,.35,.14*v],[1.1,.4,.12],2.4),.0006,.2)
    elif k=='pizz':y=fade(body(pluck(f,.55*(220/f)**.35,1400+2600*v,.8)),.001,.1)
    elif k=='uke':y=fade(body(pluck(f,1.0*(330/f)**.4,2200+2800*v,1.4,.22),((330,80,.6),(620,140,.4),(1500,400,.2))),.001,.15)
    elif k=='bass':
        dd=min(1.6,max(.25,d*1.05));t=T(dd+.12);y=body(pluck(f,1.3,900+700*v,dd+.12,.25),((120,40,.5),(240,60,.5)));y+=.55*sum(a*np.sin(2*np.pi*f*n*t)*np.exp(-t/(.7/n**.6)) for n,a in((1,1),(2,.55),(3,.28),(4,.12)));y*=np.where(t>dd,np.exp(-(t-dd)/.03),1);y=fade(y,.002,.02)
    elif k=='tuba':y=blown(f,d*.86,[1/n**.95 for n in range(1,13)],760+500*v,.035,.10,5,5,-60,.004)
    elif k=='clar':y=blown(f,d*.92,[1,.07,.52,.06,.27,.05,.15,.04,.08],3300,.028,.09)
    elif k=='whistle':y=blown(f,d*.90,[1,.045,.012],9000,.045,.10,5.6,17,-70,.030,.14)
    elif k=='reed':
        t=T(d+.22);e=np.clip(t/.10,0,1)*np.where(t>d,np.exp(-(t-d)/.07),1);y=np.zeros(len(t))
        for dt in(-4,3.5):
            q=f*2**(dt/1200)
            for n in range(1,15):
                if q*n<9000:y+=np.sin(2*np.pi*q*n*t+n*n*.7+dt)/n**1.05*np.exp(-q*n/2300)
        y=fade(y*e*(1+.05*np.sin(2*np.pi*4.3*t)),.002,.02)
    elif k=='stab':
        t=T(.34);y=sum(np.sin(2*np.pi*f*n*t+n*.9)/n**.8*np.exp(-f*n/(1500+1500*v))*np.exp(-t/(.13/n**.25)) for n in range(1,13));y=fade(y,.003,.05)
    elif k=='shaker':n=int(.11*SR);e=np.minimum(np.arange(n)/(.012*SR),1)*np.exp(-np.arange(n)/(.026*SR));y=hp(noise(n),5200)*e
    elif k=='brush':n=int(.24*SR);e=np.minimum(np.arange(n)/(.006*SR),1)*np.exp(-np.arange(n)/(.055*SR));y=bp(noise(n),1700,8500)*e
    elif k=='snap':n=int(.16*SR);a=np.arange(n)/SR;y=bp(noise(n),1300,3000)*np.exp(-a/.016)+.35*np.sin(2*np.pi*1900*a)*np.exp(-a/.009)+.22*bp(noise(n),900,4000)*np.exp(-a/.055)
    elif k=='clap':
        n=int(.28*SR);a=np.arange(n)/SR;e=.55*np.exp(-np.clip(a-.026,0,1)/.05)*(a>.026)
        for q in(0,.010,.019,.026):e+=np.where(a>=q,np.exp(-np.clip(a-q,0,1)/.0045),0)
        y=bp(noise(n),850,3200)*e
    elif k=='wood':y=modal(f,[1,2.42,4.1],[1,.4,.15],[.045,.022,.01],.2);y[:80]+=.2*noise(80)*np.exp(-np.arange(80)/18)
    elif k=='pot':t=T(.6);p=2*np.pi*np.cumsum(f*(1+.35*np.exp(-t/.018)))/SR;y=np.sin(p)*np.exp(-t/.13)+.30*np.sin(2.13*p)*np.exp(-t/.045)+.16*np.sin(3.7*p)*np.exp(-t/.02);y[:200]+=.12*lp(noise(200),3000)*np.exp(-np.arange(200)/40);y=fade(y,.0008,.05)
    elif k=='kick':t=T(.32);p=2*np.pi*np.cumsum(50+95*np.exp(-t/.030))/SR;y=(np.sin(p)+.35*np.sin(2*p))*np.exp(-t/.085);y[:160]+=.18*lp(noise(160),1800)*np.exp(-np.arange(160)/40);y=fade(y,.0008,.05)
    elif k=='tom':t=T(.55);p=2*np.pi*np.cumsum(f*(1+.55*np.exp(-t/.030)))/SR;y=(np.sin(p)+.28*np.sin(1.6*p)*np.exp(-t/.05))*np.exp(-t/.17);y[:400]+=.16*lp(noise(400),2600)*np.exp(-np.arange(400)/90);y=fade(y,.0008,.05)
    elif k=='cym':n=int(1.9*SR);a=np.arange(n)/SR;y=hp(noise(n),4800)*np.exp(-a/.5)*np.minimum(a/.004,1)*.8
    else:raise KeyError(k)
    y=y/max(1e-9,np.abs(y).max());CACHE[key]=y;return y
# loudness, place (-1 left, 1 right) and echo of each instrument
MIX=dict(marimba=(.42,.18,.20),kalimba=(.34,-.22,.34),glock=(.15,.35,.42),pizz=(.34,-.12,.18),uke=(.23,.30,.16),bass=(.46,0,.05),tuba=(.32,-.08,.12),clar=(.20,-.18,.26),whistle=(.17,.12,.36),reed=(.050,0,.24),stab=(.13,.22,.22),shaker=(.095,.38,.10),brush=(.095,-.32,.14),snap=(.20,.16,.28),clap=(.20,-.10,.22),wood=(.15,.42,.24),pot=(.27,-.26,.18),kick=(.42,0,.04),tom=(.34,-.15,.18),cym=(.06,.25,.3))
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
        Y=np.fft.rfft(y,axis=0);fr=np.fft.rfftfreq(s.n,1/SR);Y*=(fr**4/(fr**4+48.**4))[:,None]**.5*(1+.95*fr**2/(fr**2+2300.**2))[:,None]*(1-.22*np.exp(-((np.log2(np.maximum(fr,1)/330))**2)/.8))[:,None];y=np.fft.irfft(Y,s.n,axis=0)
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

def menu():
    A=bars('Fmaj7 Dm7 Gm7 C7 Am7 Dm7 Gm7,C7 F6');B=bars('Bbmaj7 Bbm6 Am7 D7 Gm7 C7 Fmaj7 Csus');ch=A+B+A;s=Song(88,24,.11)
    ma='A4:1.5 C5:.5 E5:1 D5:1 | C5:1 A4:1 F4:2 | Bb4:1.5 D5:.5 F5:1 E5:1 | D5:.5 C5:.5 Bb4:1 G4:2 | A4:1 C5:1 E5:1 G5:1 | F5:1.5 E5:.5 D5:2 | Bb4:1 D5:1 C5:1 E5:1 | F5:2.5 r:1.5'
    mb='D5:2 F5:1 A5:1 | G5:1.5 F5:.5 Db5:2 | C5:1 E5:1 G5:1 E5:1 | F#5:1.5 E5:.5 D5:2 | Bb4:1 D5:1 F5:1 D5:1 | E5:1.5 D5:.5 C5:1 Bb4:1 | A4:1 C5:1 E5:2 | D5:1 C5:1 G4:2'
    check('menu A',ma,A);check('menu B',mb,B)
    for b in range(24):
        sec=b//8;v=voice(at(ch,b,0),57);w=voice(at(ch,b,2),57)
        for i,k in enumerate([0,2,1,3,2,3,1,2] if b%2==0 else [0,1,2,3,1,2,3,2]):
            if sec==1 and i in(1,5):continue
            q=v if i<4 else w;s.hit('kalimba',b*4+i*.5,q[k],1,.62 if i%2 else .74,g=.80 if sec!=1 else .95)
        c0,c2=at(ch,b,0),at(ch,b,2);s.hit('bass',b*4,root(c0,29),1.6,.85);s.hit('bass',b*4+2,root(c2,29) if c2!=c0 else root(c0,29)+fifth(c0)-(12 if root(c0,29)>36 else 0),1.3,.72)
        nx=root(at(ch,b+1,0),29)
        if b%2:s.hit('bass',b*4+3.5,nx-1 if b%4==3 else nx+2,.45,.6)
        for m in voice(c0,53,3):s.hit('reed',b*4,m,(2 if c2!=c0 else 4)*.98,.7)
        if c2!=c0:
            for m in voice(c2,53,3):s.hit('reed',b*4+2,m,1.95,.7)
        for i in range(4):s.hit('shaker',b*4+i+.5,0,1,.7)
        s.hit('brush',b*4+1,0,1,.7);s.hit('brush',b*4+3,0,1,.75);s.hit('pot',b*4,'D3',1,.42)
        if b%2:s.hit('pot',b*4+2.5,'A3',1,.34)
        if b%4==3:s.hit('wood',b*4+3,'A5',1,.5);s.hit('wood',b*4+3.5,'E5',1,.42)
    s.line('whistle',0,ma,.8);s.line('clar',8,mb,.8,0);s.line('whistle',16,ma,.8);s.line('glock',16,ma,.42,1)
    s.line('clar',16,'r:2 A4:1 G4:1 | r:1 F4:1 A4:2 | r:2 D4:1 G4:1 | r:1 E4:1 G4:2 | r:2 G4:1 E4:1 | r:1 A4:1 F4:2 | r:2 G4:1 Bb4:1 | A4:3 r:1',.6)
    return s.render('menu',1.0,1.15,-19.5)

def duel0():
    A=bars('Dm Dm Gm A7 Dm Bb Em7b5,A7 Dm');B=bars('F C Gm Dm Bb F E7 A7');ch=A+A+B+A;s=Song(116,32,.05)
    ma='D4:.5 r:.5 F4:.5 r:.5 A4:.5 G#4:.5 A4:1 | D5:1 A4:.5 r:.5 F4:.5 G4:.5 A4:1 | Bb4:.5 A4:.5 G4:.5 r:.5 D4:1 G4:1 | A4:.5 G4:.5 E4:.5 r:.5 C#4:1 E4:1 | D4:.5 r:.5 F4:.5 r:.5 A4:.5 G#4:.5 A4:1 | D5:1 F5:.5 D5:.5 Bb4:1 D5:1 | E5:.5 D5:.5 Bb4:.5 G4:.5 C#5:.5 E5:.5 A4:1 | D5:1 r:1 D4:1 r:1'
    mb='A4:2 C5:1 F5:1 | E5:1.5 D5:.5 C5:2 | Bb4:1 D5:1 G5:1 F5:1 | F5:1.5 E5:.5 D5:2 | D5:1 F5:1 Bb5:1 A5:1 | A5:1 F5:1 C5:2 | B4:1 D5:1 G#4:1 B4:1 | C#5:1 E5:1 A4:2'
    check('duel0 A',ma,A);check('duel0 B',mb,B)
    for b in range(32):
        sec=b//8;c0,c2=at(ch,b,0),at(ch,b,2);r0,r2=root(c0,33),root(c2,33);f5=r0+fifth(c0)-(12 if r0>38 else 0)
        for t,m,v in((0,r0,.9),(1.5,r0,.6),(2,f5 if c2==c0 else r2,.8),(3,r2,.7),(3.5,root(at(ch,b+1,0),33)+(1 if b%2 else -1),.5)):s.hit('pizz',b*4+t,m,1,v,0,1.15);s.hit('bass',b*4+t,m,.5,v*.7,g=.62)
        for t,c in((1,c0),(3,c2)):
            for m in voice(c,57,3):s.hit('pizz',b*4+t,m,1,.55,.35,.52)
        if sec==2:
            for i in range(8):s.hit('marimba',b*4+i*.5,voice(at(ch,b,i*.5),57)[[0,2,3,2,1,2,3,2][i]],1,.5 if i%2 else .62,-.3,.62)
        s.hit('kick',b*4,0,1,.75);s.hit('kick',b*4+2,0,1,.55);s.hit('snap',b*4+1,0,1,.75);s.hit('snap',b*4+3,0,1,.85)
        for i in range(8):s.hit('shaker',b*4+i*.5,0,1,.45 if i%2==0 else .75)
        for t,n in([(.5,'G5'),(1.5,'D5'),(2.5,'G5')] if b%2==0 else[(.5,'G5'),(2,'D5'),(2.5,'G5'),(3.5,'B5')]):s.hit('wood',b*4+t,n,1,.5)
        s.hit('pot',b*4+1.5,'C3',1,.5);s.hit('pot',b*4+(2.75 if b%2 else 3.5),'G3',1,.45)
        if b%8==7:
            for i,n in enumerate(('A3','F3','D3','C3')):s.hit('pot',b*4+3+i*.25,n,1,.55+.08*i)
        if b%8==0 and b:s.hit('cym',b*4,0,1,.7)
    s.line('marimba',0,ma,.85);s.line('marimba',8,ma,.85);s.line('clar',8,ma,.75,0,.9,.8);s.line('clar',16,mb,.85);s.line('whistle',20,'r:4 | r:4 | r:2 D5:1 B4:1 | E5:2 C#5:2',.6)
    s.line('marimba',24,ma,.9);s.line('marimba',24,ma,.6,1,.7);s.line('tuba',24,'D3:1 r:1 A2:1 r:1 | D3:1 r:1 F3:1 r:1 | G2:1 r:1 Bb2:1 r:1 | A2:1 r:1 C#3:1 r:1 | D3:1 r:1 A2:1 r:1 | Bb2:1 r:1 D3:1 r:1 | E3:1 r:1 A2:1 r:1 | D3:1 r:1 D3:1 r:1',.8)
    return s.render('duel0',.85,.85)

def duel1():
    A=bars('G F C G G F C,D G');B=bars('Em C G D Em C Am D');ch=A+A+B+A;s=Song(126,32,0,.004)
    ma='G4:.5 B4:.5 D5:1 B4:.5 D5:.5 G5:1 | F5:.5 E5:.5 C5:1 A4:1 C5:1 | E5:.5 D5:.5 C5:.5 E5:.5 G5:1 E5:1 | D5:1.5 B4:.5 G4:2 | G4:.5 B4:.5 D5:1 B4:.5 D5:.5 G5:1 | F5:.5 E5:.5 F5:.5 A5:.5 F5:.5 E5:.5 C5:1 | E5:.5 G5:.5 E5:1 F#5:.5 A5:.5 F#5:1 | G5:2 r:2'
    mb='B4:1 E5:1 G5:1 F#5:1 | E5:1.5 D5:.5 C5:2 | B4:1 D5:1 G5:1 B5:1 | A5:1.5 F#5:.5 D5:2 | G5:1 F#5:.5 E5:.5 B4:2 | C5:1 E5:1 G5:1 E5:1 | E5:1 C5:1 A4:1 C5:1 | D5:1 F#5:1 A5:1 r:1'
    check('duel1 A',ma,A);check('duel1 B',mb,B)
    for b in range(32):
        sec=b//8;c0,c2=at(ch,b,0),at(ch,b,2);r0,r2=root(c0,31),root(c2,31)
        for t,m,v in((0,r0,.9),(1,r0,.6),(1.5,r0+12,.55),(2,r2 if c2!=c0 else r0+fifth(c0)-(12 if r0>36 else 0),.8),(3,r2,.65),(3.5,root(at(ch,b+1,0),31)-(1 if b%2 else 2),.55)):s.hit('bass',b*4+t,m,.55,v)
        for t,v,up in((0,.8,0),(1,.62,0),(1.5,.5,1),(2.5,.55,1),(3,.7,0),(3.5,.5,1)):
            q=voice(at(ch,b,t),60,4);q=q[::-1] if up else q
            for i,m in enumerate(q):s.hit('uke',b*4+t+i*.022,m,1,v*(1-.06*i),g=1.05 if sec!=2 else .8)
        for i in range(4):s.hit('kick',b*4+i,0,1,.72 if i%2==0 else .45)
        s.hit('clap',b*4+1,0,1,.8);s.hit('clap',b*4+3,0,1,.85)
        for i in range(16):
            if i%4!=0:s.hit('shaker',b*4+i*.25,0,1,.65 if i%4==2 else .32)
        s.hit('pot',b*4+.75,'D3',1,.45);s.hit('pot',b*4+2.25,'A3',1,.45);s.hit('pot',b*4+2.5,'D3',1,.5)
        if b%2:s.hit('wood',b*4+3.25,'D6',1,.45);s.hit('wood',b*4+3.5,'A5',1,.5)
        if sec==2:
            for i in range(8):s.hit('kalimba',b*4+i*.5,voice(at(ch,b,i*.5),64)[[0,1,2,3,2,1,3,2][i]],1,.6,-.35,.9)
        if b%8==7:
            for i,n in enumerate(('D4','B3','G3','D3','G3','D3')):s.hit('pot',b*4+2.5+i*.25,n,1,.5+.06*i)
        if b%8==0 and b:s.hit('cym',b*4,0,1,.8)
    s.line('marimba',0,ma,.85);s.line('whistle',8,ma,.8);s.line('marimba',8,ma,.6,-1,.8);s.line('clar',16,mb,.85);s.line('whistle',24,ma,.8);s.line('glock',24,ma,.5,1);s.line('marimba',24,ma,.75)
    s.line('tuba',24,'G2:1 r:1 D3:1 r:1 | F2:1 r:1 C3:1 r:1 | C3:1 r:1 G2:1 r:1 | G2:1 r:1 B2:1 r:1 | G2:1 r:1 D3:1 r:1 | F2:1 r:1 A2:1 r:1 | C3:1 r:1 D3:1 r:1 | G2:1 r:1 G2:1 r:1',.75)
    return s.render('duel1',.8,.8)

def boss():
    A=bars('Cm Cm Ab G7 Cm Fm Db G7');B=bars('Fm Cm Ab Eb Fm Cm Ddim G7');ch=A+A+B+A;s=Song(142,32,0,.003)
    ma='C5:1.5 B4:.5 C5:1 Eb5:1 | G5:2 F#5:.5 G5:.5 Eb5:1 | Ab5:1 G5:.5 F5:.5 Eb5:1 C5:1 | D5:1 B4:1 G4:2 | C5:1.5 B4:.5 C5:1 Eb5:1 | Ab5:1 F5:1 C5:1 F5:1 | F5:.5 Eb5:.5 Db5:1 Ab4:1 Db5:1 | B4:1 D5:1 F5:1 G5:1'
    mb='Ab4:2 C5:2 | G4:2 Eb5:2 | C5:1 Eb5:1 Ab5:2 | G5:1.5 F5:.5 Eb5:2 | F5:1 Ab5:1 C6:1 Ab5:1 | G5:1 Eb5:1 C5:2 | D5:1 F5:1 Ab5:1 F5:1 | G5:1 F5:1 D5:1 B4:1'
    check('boss A',ma,A);check('boss B',mb,B)
    for b in range(32):
        sec=b//8;c0,c2=at(ch,b,0),at(ch,b,2);r=root(c0,36);q=chord(c0)[1]
        for i,k in enumerate((0,0,q[1],0,q[2],0,q[2]-1 if q[2]>6 else q[1]+1,q[2])):s.hit('marimba',b*4+i*.5,r+k,1,.72 if i%2==0 else .5,-.1,.75);s.hit('bass',b*4+i*.5,r+k-(12 if r>40 else 0),.42,.62 if i%2==0 else .42,g=.6)
        s.hit('tuba',b*4,r-(12 if r>40 else 0),1.4,.85);s.hit('tuba',b*4+2.5,r-(12 if r>40 else 0)+(q[2] if b%2 else 0),.8,.7)
        for t,v in((1.5,.8),(3,.6)) if b%2==0 else((.5,.6),(1.5,.8),(3.5,.75)):
            for m in voice(at(ch,b,t),55,4):s.hit('stab',b*4+t,m,1,v)
        for t,n,v in((0,'G2',.9),(.75,'G2',.5),(1.5,'C3',.7),(2,'G2',.8),(2.75,'C3',.5),(3,'E3',.65),(3.5,'C3',.7)):s.hit('tom',b*4+t,n,1,v*(.85 if sec==2 else 1))
        s.hit('kick',b*4,0,1,.85);s.hit('kick',b*4+2,0,1,.8);s.hit('clap',b*4+1,0,1,.7);s.hit('clap',b*4+3,0,1,.8)
        for i in range(8):s.hit('shaker',b*4+i*.5,0,1,.7 if i%2 else .45)
        if b%4==3:
            for i in range(6):s.hit('pot',b*4+2.5+i*.25,('C4','G3','E3','C3','G3','C3')[i],1,.5+.08*i)
        if b%8==0:s.hit('cym',b*4,0,1,1)
        if sec==2:
            for m in voice(c0,53,3):s.hit('reed',b*4,m,3.9,.9,g=1.5)
    s.line('clar',0,ma,.85,-1,1.1);s.line('clar',8,ma,.85);s.line('marimba',8,ma,.8);s.line('whistle',16,mb,.9);s.line('clar',16,mb,.75,-1);s.line('clar',24,ma,.85);s.line('marimba',24,ma,.8,1,.8);s.line('tuba',28,'C3:1 r:1 G2:1 r:1 | F2:1 r:1 Ab2:1 r:1 | Db3:1 r:1 F2:1 r:1 | G2:1 B2:1 D3:1 G2:1',.7)
    return s.render('boss',.85,1.0,-17.5)
def town():
    # out in the street: a fast little swing for clarinet, strings on every beat and a walking bass
    A=bars('Am6 Am6 Dm6 Dm6 E7 E7 Am6 E7');B=bars('Dm6 G7 Cmaj7 Fmaj7 Bm7b5 E7 Am6 A7');E=bars('Am6 Am6 Dm6 Dm6 Bm7b5 E7 Am6 Am6');ch=A+A+B+E;s=Song(154,32,.17,.004)
    ma='r:.5 E5:.5 D#5:.5 E5:.5 C5:1 A4:1 | r:.5 E5:.5 F#5:.5 E5:.5 C5:2 | r:.5 D5:.5 C#5:.5 D5:.5 F5:1 A5:1 | B5:.5 A5:.5 F5:1 D5:2 | r:.5 B4:.5 C5:.5 B4:.5 G#4:1 B4:1 | D5:.5 E5:.5 D5:.5 B4:.5 G#4:2 | A4:.5 C5:.5 E5:.5 A5:.5 G#5:.5 A5:.5 E5:1 | D5:.5 C5:.5 B4:1 E5:1 r:1'
    mb='F5:2 A5:1 F5:1 | D5:1.5 F5:.5 B5:2 | G5:1 E5:1 C5:2 | A5:1.5 G5:.5 E5:2 | D5:1 F5:1 A5:1 F5:1 | G#5:1.5 F5:.5 E5:1 D5:1 | C5:1 E5:1 A5:2 | C#5:1 E5:1 G5:2'
    me='r:.5 E5:.5 D#5:.5 E5:.5 C5:1 A4:1 | r:.5 E5:.5 F#5:.5 E5:.5 C5:2 | r:.5 D5:.5 C#5:.5 D5:.5 F5:1 A5:1 | B5:.5 A5:.5 F5:1 D5:2 | F5:.5 E5:.5 D5:.5 F5:.5 A5:1 F5:1 | E5:.5 D5:.5 B4:.5 G#4:.5 B4:1 D5:1 | C5:.5 B4:.5 A4:1 E5:.5 D#5:.5 E5:1 | A5:1 r:1 A4:1 r:1'
    check('town A',ma,A);check('town B',mb,B);check('town E',me,E)
    for b in range(32):
        sec=b//8;c0=at(ch,b,0);nx=at(ch,b+1,0);r=root(c0,33);q=chord(c0)[1];n=root(nx,33);walk=[r,r+q[1],r+q[2],(n-1 if n>r else n+1)]
        if b%2:walk=[r+q[2]-(12 if r>38 else 0),r+q[1],r,(n+1 if n<r else n-1)]
        for i,m in enumerate(walk):s.hit('bass',b*4+i,m,.92,.85 if i%2==0 else .72);s.hit('pizz',b*4+i,m,.6,.4,0,.7)
        for i in range(4):
            v=voice(c0,57 if b%2==0 else 60,4)
            for j,m in enumerate(v):s.hit('uke',b*4+i+j*.014,m,.34 if i%2 else .55,(.80 if i%2 else .52)*(1-.05*j),.30,g=1.0 if sec!=2 else .82)
        if b%2:
            for j,m in enumerate(voice(c0,60,4)[::-1]):s.hit('uke',b*4+3.5+j*.014,m,.3,.42,.30,g=.8)
        s.hit('brush',b*4+1,0,1,.8);s.hit('brush',b*4+3,0,1,.85);s.hit('kick',b*4,0,1,.42);s.hit('kick',b*4+2,0,1,.34)
        for t,v in((0,.5),(1,.62),(1.5,.40),(2,.5),(3,.62),(3.5,.42)):s.hit('shaker',b*4+t,0,1,v)
        if sec in(1,3):s.hit('snap',b*4+1,0,1,.6);s.hit('snap',b*4+3,0,1,.7)
        if sec==2:
            for m in voice(c0,55,3):s.hit('reed',b*4+.5,m,1.1,.8);s.hit('reed',b*4+2.5,m,1.1,.7)
        if b%4==3:s.hit('wood',b*4+2.5,'E5',1,.45);s.hit('wood',b*4+3,'A5',1,.5);s.hit('wood',b*4+3.5,'E5',1,.4)
        if b%8==7:
            for i,m in enumerate(('A3','F3','D3','A2')):s.hit('pot',b*4+2+i*.5,m,1,.5+.07*i)
        if b%8==0 and b:s.hit('cym',b*4,0,1,.6)
    s.line('clar',0,ma,.9);s.line('clar',8,ma,.85);s.line('marimba',8,ma,.6,0,.8);s.line('whistle',16,mb,.8);s.line('clar',16,mb,.7,-1,.8);s.line('clar',24,me,.95);s.line('glock',24,me,.32,1);s.line('marimba',24,me,.6,0,.75)
    s.line('tuba',24,'A2:1 r:1 E2:1 r:1 | A2:1 r:1 C3:1 r:1 | D3:1 r:1 A2:1 r:1 | D3:1 r:1 F2:1 r:1 | B2:1 r:1 F2:1 r:1 | E2:1 r:1 G#2:1 r:1 | A2:1 r:1 E2:1 r:1 | A2:1 r:1 A2:1 r:1',.6)
    return s.render('town',.85,.8)
if __name__=='__main__':
    want=sys.argv[1:] or['menu','duel0','duel1','boss','town'];p=os.path.join(ROOT,'loops.json');o=json.load(open(p)) if os.path.exists(p) else{}
    for w in want:o[w]=globals()[w]()
    json.dump(o,open(p,'w'))
