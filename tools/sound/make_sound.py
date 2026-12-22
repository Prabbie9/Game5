"""Builds every sound. Flute = University of Iowa MIS alto flute notes (free for any use), re-pitched with bends and breath.
Weather, water and steel are synthesised. usage: make_sound.py OUT_DIR"""
import numpy as np, subprocess, sys, os, glob
from scipy import signal
SR=44100; OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True); rng=np.random.default_rng(7)
def load(f):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(b,np.float32).copy()
def save(n,x,br='112k',peak=.89):
    x=np.atleast_2d(x); x=x if x.shape[0]==2 else np.vstack([x[0],x[0]]); x=x/np.abs(x).max()*peak
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-b:a',br,f'{OUT}/{n}.mp3'],stdin=subprocess.PIPE); p.communicate(x.T.astype(np.float32).tobytes()); print(n,round(x.shape[1]/SR,1),'s',flush=True)
def bp(x,lo,hi,o=2): return signal.sosfilt(signal.butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return signal.sosfilt(signal.butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return signal.sosfilt(signal.butter(o,f,'high',fs=SR,output='sos'),x)
def T(s): return np.arange(int(s*SR))/SR
def noise(s): return rng.standard_normal(int(s*SR))
# --- reverb: stereo decaying filtered noise
def ir(t=3.2,dark=3800):
    n=T(t); a=[]
    for _ in range(2):
        r=noise(t)*np.exp(-n*6.9/t); r=lp(r,dark); r[:int(.012*SR)]*=np.linspace(0,1,int(.012*SR)); a.append(r/np.sqrt((r**2).sum()))
    return a
IR=ir(); IRs=ir(1.1,5000)
def verb(x,wet=.35,r=None):
    r=r or IR; return np.vstack([np.pad(x,(0,len(r[0])-1))+wet*signal.fftconvolve(x,r[c]) for c in(0,1)])
# --- flute notes
def split(f,first):
    x=load(f); e=np.sqrt(np.clip(lp(x**2,12),0,None)); on=e>e.max()*.045; d=np.diff(on.astype(int)); s=np.where(d==1)[0]; q=np.where(d==-1)[0]
    if len(q) and len(s) and q[0]<s[0]: q=q[1:]
    out=[]
    for a in s:
        b=q[q>a]; b=b[0] if len(b) else len(x)-1
        if b-a>.6*SR: out.append(x[max(0,a-1500):b+3000])
    return out
def f0(x):
    m=len(x)//2; w=x[max(0,m-4096):m+4096]*np.hanning(min(len(x),8192)); a=signal.fftconvolve(w,w[::-1])[len(w)-1:]; lo,hi=int(SR/1100),int(SR/160); k=lo+np.argmax(a[lo:hi]); return SR/k
bank=[]
for f in sorted(glob.glob('/opt/art/snd/af.mf.*.aiff')+glob.glob('/opt/art/snd/af.pp.*.aiff')):
    for n in split(f,0): bank.append((69+12*np.log2(f0(n)/440),n/np.abs(n).max(),'pp' in f))
print('notes in bank',len(bank),'range',round(min(b[0] for b in bank)),round(max(b[0] for b in bank)))
def note(m,dur,soft=False,bend=-.6,vib=.12,fall=0):
    """one breath: scoops up into pitch, vibrato grows, optional fall at the end"""
    c=sorted(bank,key=lambda b:abs(b[0]-m)+(0 if b[2]==soft else .8)+(3 if len(b[1])/SR<1.2 else 0))[0]
    n=int(dur*SR); t=np.arange(n)/SR; src=c[1]
    p=m-c[0]+bend*np.exp(-t/.07)+vib*np.sin(2*np.pi*(4.6+.5*np.sin(t*1.3))*t)*np.clip((t-.5)/1.0,0,1)+fall*np.clip((t-dur+.35)/.35,0,1)**2
    pos=np.cumsum(2**(p/12)); L=len(src)
    a,b=int(L*.3),int(L*.72); XF=int(.12*SR)
    if pos[-1]>b:                       # sustain by a crossfaded loop
        need=int(pos[-1]-b)+L; seg=src[a:b].copy(); buf=src[:b].copy(); fi=np.sin(np.linspace(0,np.pi/2,XF))
        while len(buf)<need: buf[-XF:]=buf[-XF:]*fi[::-1]+seg[:XF]*fi; buf=np.concatenate([buf,seg[XF:]])
        src=buf
    y=np.interp(pos,np.arange(len(src)),src)
    env=np.minimum(1,t/.09)*np.minimum(1,(dur-t)/min(.45,dur*.4)).clip(0,1); env*=1-.25*np.cos(np.pi*np.clip(t/dur,0,1)*2)*.5
    hz=440*2**((m-69)/12); br=bp(rng.standard_normal(n),hz*.9,min(hz*5,9000))*(.05+.22*np.exp(-t/.05))
    return (y+br*.55)*env*(.72 if soft else 1)
def tune(seq,wet=.5,tail=3.5):
    """seq: (midi or None, seconds, options)"""
    tot=sum(s[1] for s in seq)+tail; x=np.zeros(int(tot*SR)+SR); p=0.
    for s in seq:
        if s[0] is not None:
            o=s[2] if len(s)>2 else {}; y=note(s[0],s[1]*o.pop('leg',1.03) if o else s[1]*1.03,**o); i=int(p*SR); x[i:i+len(y)]+=y
        p+=s[1]
    return verb(lp(hp(x,140),6500),wet)[:,:int(tot*SR)]
D,Eb,G,A,Bb,C,F,E_=62,63,67,69,70,72,65,64
S=dict(soft=True)
def music():
    # the promise: warm, pentatonic. It returns changed in every ending.
    P=[(D+0,1.1,{}),(G,.9,{}),(A,2.4,{}),(None,.5),(C,.7,{}),(A,.7,{}),(G,.7,{}),(E_,.7,{}),(D,2.8,{'vib':.2}),(None,1.0),
       (D,.8,{}),(G,.8,{}),(A,.8,{}),(C,1.1,{}),(D+12,2.8,{'vib':.2}),(None,.5),(C,.7,{}),(A,.9,{}),(G,.8,{}),(A,3.4,{'vib':.18,'fall':-.7}),(None,1.6)]
    save('m_promise',tune(P))
    # the hall: low, sparse, half-step unease
    save('m_hall',tune([(G-12+7,3.0,{'soft':True,'bend':-1}),(None,1.6),(Eb,1.0,{}),(D,3.6,{'soft':True,'vib':.2}),(None,3.0),(A,1.4,{'soft':True}),(Bb,.5,{}),(A,2.8,{'fall':-1}),(None,1.4),(G,.9,{'soft':True}),(Eb,1.0,{}),(D,4.0,{'vib':.25,'fall':-.6}),(None,3.5)],.6))
    # the road
    save('m_road',tune([(A,1.8,{}),(Bb,.35,{'bend':0}),(A,1.2,{}),(G,.8,{}),(D,2.8,{}),(None,1.6),(D,.7,{}),(Eb,.7,{}),(G,.7,{}),(A,2.6,{'vib':.2}),(None,1.0),(C,.9,{}),(Bb,.7,{}),(A,.7,{}),(G,1.0,{}),(Eb,1.2,{}),(D,3.6,{'vib':.2,'fall':-.6}),(None,3)]))
    # ash
    save('m_ash',tune([(D+12,2.8,{'soft':True,'fall':-1}),(None,.8),(Bb,.9,{'soft':True}),(A,3.0,{'soft':True}),(None,2.2),(G,1.2,{'soft':True}),(Eb,1.2,{'soft':True}),(D,3.8,{'soft':True,'vib':.2}),(None,3.5)],.7))
    # the shrine: the promise in a minor light
    save('m_shrine',tune([(D,1.2,S.copy()),(G,1.0,S.copy()),(A,2.6,S.copy()),(None,.7),(Bb,.8,S.copy()),(A,.8,S.copy()),(G,.8,S.copy()),(Eb,1.0,S.copy()),(D,3.2,{'vib':.2,'soft':True}),(None,1.6),(D,.9,{}),(G,.9,{}),(A,.9,{}),(Bb,1.4,{}),(D+12,3.0,{'vib':.22}),(None,.5),(C,.8,{}),(Bb,.8,{}),(A,1.1,{}),(G,1.2,{}),(A,3.4,{'fall':-1,'vib':.2}),(None,3)],.6))
    # obey: starts the promise, never finishes it
    save('m_obey',tune([(D,1.4,S.copy()),(G,1.2,S.copy()),(A,3.0,{'soft':True,'fall':-1.2}),(None,3.2),(D,1.5,S.copy()),(Eb,4.2,{'soft':True,'vib':.25,'fall':-1}),(None,4.5)],.8))
    # escape: the promise alone, high and far
    save('m_escape',tune([(D+12,1.4,S.copy()),(C,1.0,S.copy()),(A,2.8,S.copy()),(None,1.2),(G,.9,S.copy()),(A,.9,S.copy()),(C,1.0,S.copy()),(A,3.2,{'soft':True,'vib':.2}),(None,1.8),(D,1.1,S.copy()),(G,.9,S.copy()),(A,2.4,S.copy()),(C,.8,S.copy()),(D+12,4.2,{'soft':True,'vib':.2}),(None,3)],.75))
def ambience():
    Lq=16; PRE=.5; n=int((Lq+2*PRE)*SR); L=int(Lq*SR)
    def loop(f):                         # periodic noise shaped in the frequency domain: seamless by construction
        o=[]
        for _ in(0,1):
            sp=np.fft.rfft(rng.standard_normal(L)); fr=np.fft.rfftfreq(L,1/SR); o.append(np.fft.irfft(sp*f(np.maximum(fr,1)),L))
        x=np.vstack(o); return x/np.abs(x).max()
    lfo=lambda parts:sum(a*np.sin(2*np.pi*k*np.arange(L)/L+ph) for k,a,ph in parts)
    band=lambda c,w:(lambda f:np.exp(-(np.log2(f/c)/w)**2)/np.sqrt(f/c))
    def fin(n_,x,**k): p=int(PRE*SR); save(n_,np.concatenate([x[:,-p:],x,x[:,:p]],1),**k)
    g=np.clip(.55+lfo([(1,.22,0),(3,.14,1.1),(5,.09,2.6)]),.08,1)
    w=loop(band(260,1.0))*g+loop(band(620,.45))*np.clip(lfo([(2,.35,.4),(3,.25,2)]),0,1)**1.3*.55+loop(band(1500,.5))*.08*g; fin('a_wind',w)
    r=loop(lambda f:(f/1500)**.35/(1+(f/6500)**3)*(f>250))*.5+loop(band(420,.8))*.28
    drops=np.zeros((2,L)); 
    for _ in range(620):
        i=rng.integers(L); fq=rng.uniform(1400,5200); m=int(.02*SR); t=np.arange(m)/SR; d=np.sin(2*np.pi*(fq*t+rng.uniform(4000,16000)*t*t))*np.exp(-t*rng.uniform(220,500))*rng.uniform(.05,.4)**1.4
        pn=rng.uniform(.2,.8); idx=(i+np.arange(m))%L; drops[0,idx]+=d*pn; drops[1,idx]+=d*(1-pn)
    fin('a_rain',r+drops*.9)
    wt=loop(band(330,.9))*(.5+.2*lfo([(4,.6,0),(7,.5,1)]))+loop(band(900,.6))*.18; bub=np.zeros((2,L))
    for _ in range(260):
        i=rng.integers(L); m=int(rng.uniform(.04,.12)*SR); t=np.arange(m)/SR; fq=rng.uniform(260,900); d=np.sin(2*np.pi*(fq*t+fq*rng.uniform(1,3.2)*t*t))*np.sin(np.pi*t/t[-1])**2*np.exp(-t*22)*rng.uniform(.1,1)**2
        pn=rng.uniform(.15,.85); idx=(i+np.arange(m))%L; bub[0,idx]+=d*pn; bub[1,idx]+=d*(1-pn)
    fin('a_river',wt+lp(bub,1800)*.34)
    fr=loop(band(140,.9))*(.5+.2*lfo([(3,.5,0),(8,.5,1)])); cr=np.zeros((2,L))
    for _ in range(210):
        i=rng.integers(L); m=int(rng.uniform(.002,.012)*SR); d=rng.standard_normal(m)*np.exp(-np.arange(m)/(m/4))*rng.uniform(.1,1)**3; pn=rng.uniform(.2,.8); idx=(i+np.arange(m))%L; cr[0,idx]+=d*pn; cr[1,idx]+=d*(1-pn)
    fin('a_fire',fr*.7+cr*.4)
    fin('a_hall',loop(band(95,.7))*(.7+.2*lfo([(1,.8,0),(2,.4,1)]))+loop(band(480,.5))*.05+cr*.06)
def modal(fs,ds,am,s): t=T(s); return sum(a*np.sin(2*np.pi*f*t+rng.uniform(0,6))*np.exp(-t*d) for f,d,a in zip(fs,ds,am))
def steel(base,s=1.6,bright=1.):
    r=np.array([1,1.52,2.31,2.76,3.89,4.75,5.4,6.8,8.1]); f=base*r*(1+rng.uniform(-.012,.012,9)); k=f<17000
    x=modal(f[k],(3.2+np.arange(9)*1.5)[k],(np.array([.5,.8,1,.7,.9,.5,.6,.4,.3])*bright)[k],s)+modal(f[k]*1.006,(3.6+np.arange(9)*1.6)[k],np.full(9,.35)[k],s)
    t=T(s); return x*.4+hp(noise(s),2500)*np.exp(-t*95)*1.6+bp(noise(s),3000,9000)*np.exp(-t*20)*.22
def whoosh(s=.42,c=900,hi=3200,pk=.42,air=1.):
    t=T(s); e=np.exp(-((t/s-pk)/.17)**2); x=np.zeros_like(t); N=noise(s)
    for k in range(12): fc=c*(hi/c)**(k/11); x+=bp(N,fc*.8,fc*1.25)*np.exp(-((t/s-pk+.12-(k/11)*.2)/.13)**2)
    return x*e*air
def fx():
    for i,b in enumerate((1180,1420,990)): save(f's_clash{i+1}',verb(steel(b),.28,IRs),peak=.85)
    for i,(c,h) in enumerate(((650,3000),(800,3800),(520,2400))): save(f's_swing{i+1}',verb(whoosh(.40+.04*i,c,h),.12,IRs),peak=.8)
    t=T(1.5); sc=bp(noise(1.5),2600,7800)*np.exp(-((t-.28)/.17)**2)*(1+.35*np.sin(2*np.pi*74*t)); rg=np.zeros_like(t); q=steel(1650,1.0,.5); k=int(.42*SR); rg[k:k+len(q)]=q; save('s_draw',verb(sc*.7+rg*.42,.3,IRs),peak=.75)
    x=noise(.5); t=T(.5); save('s_cut',verb(bp(x,500,5200)*np.exp(-t*26)*np.minimum(1,t/.004)+lp(noise(.5),160)*np.exp(-t*16)*3.5,.2,IRs),peak=.85)
    t=T(1.6); dr=np.sin(2*np.pi*(52*t+26*(1-np.exp(-t*22))/22*2))*np.exp(-t*4.2)+lp(noise(1.6),500)*np.exp(-t*50)*1.3; save('s_drum',verb(dr,.4,IRs),peak=.9)
    t=T(.35); save('s_step',verb(lp(noise(.35),700)*np.exp(-t*38)*np.minimum(1,t/.006)+hp(noise(.35),2500)*np.exp(-t*30)*.12,.08,IRs),peak=.5)
    t=T(.9); pr=hp(noise(.9),1500)*(np.abs(np.interp(t,np.linspace(0,.9,46),rng.uniform(0,1,46)**3)))*np.sin(np.pi*t/.9); save('s_paper',verb(lp(pr,7500),.1,IRs),peak=.4)
    t=T(.5); save('s_ink',verb(lp(noise(.5),900)*np.exp(-((t-.09)/.07)**2)+np.sin(2*np.pi*(240*t+380*t*t))*np.exp(-t*24)*.4,.3,IRs),peak=.5)
    t=T(2.6); save('s_bell',verb(modal([523,1392,2710],[1.6,2.6,5],[1,.28,.1],2.6)*np.minimum(1,t/.004),.6),peak=.42)
    t=T(.10); save('s_tick',verb((np.sin(2*np.pi*820*t)+.4*np.sin(2*np.pi*2100*t))*np.exp(-t*75),.12,IRs),peak=.32)
    t=T(1.3); save('s_flame',verb(lp(noise(1.3),1100)*np.sin(np.pi*np.clip(t/1.3,0,1)**.5)**2,.15,IRs),peak=.6)
    t=T(.6); save('s_drop',verb(np.sin(2*np.pi*(150*t-60*t*t))*np.exp(-t*20)+lp(noise(.6),600)*np.exp(-t*45),.3,IRs),peak=.6)
    t=T(2.2); x=np.zeros_like(t)
    for i in range(7): k=int((.12+i*.23+rng.uniform(-.05,.05))*SR); q=steel(rng.uniform(700,1500),.7,.6)*rng.uniform(.25,.6); q[int(.12*SR):]*=.5; e=min(len(x),k+len(q)); x[k:e]+=q[:e-k]
    save('s_laydown',verb(lp(x,5200),.45),peak=.7)
for a in (sys.argv[2:] or ['music','ambience','fx']): globals()[a]()
