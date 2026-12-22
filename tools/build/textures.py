"""Paper grain, ink noise and brush strokes used by the shaders (all seamless)."""
import numpy as np; from PIL import Image; from scipy import ndimage as nd; import sys
O=sys.argv[1]; r=np.random.default_rng(3)
def pn(n,lo,hi,beta):            # periodic coloured noise in 0..1
    f=np.fft.fftfreq(n)*n; k=np.hypot(f[:,None],f[None]); k[0,0]=1; a=np.where((k>=lo)&(k<=hi),k**-beta,0)
    x=np.fft.ifft2(a*np.exp(2j*np.pi*r.random((n,n)))).real; s=np.sort(x.ravel()); return np.searchsorted(s,x.ravel()).reshape(n,n)/x.size
n=512; img=np.dstack([pn(n,1,60,1.7),pn(n,3,200,1.25),pn(n,20,256,.6)]); Image.fromarray((img*255).astype(np.uint8)).save(O+'/noise.png')
# washi: cloudy tone, fine tooth, long fibres
n=1024; p=.5+.10*(pn(n,2,40,1.3)-.5)+.34*(pn(n,90,512,.25)-.5)
fib=np.zeros((n,n))
for _ in range(1500):
    x,y=r.random(2)*n; a=r.random()*np.pi*2; L=int(r.uniform(12,90)); c=r.normal(0,.02); v=r.uniform(.25,1)*r.choice([-1,1],p=[.35,.65])
    for _ in range(L): x+=np.cos(a); y+=np.sin(a); a+=c+r.normal(0,.03); fib[int(y)%n,int(x)%n]+=v
fib=nd.gaussian_filter(fib,.7,mode='wrap'); lit=nd.sobel(nd.gaussian_filter(p,1.1,mode='wrap'),mode='wrap')
p=p+.22*np.clip(fib,-1,1)+lit*.35; p=(p-p.mean())/p.std()*.115+.5; Image.fromarray((np.clip(p,0,1)*255).astype(np.uint8)).save(O+'/paper.png')
# dry brush stroke: bristle streaks that run out of ink towards the end (x = along the stroke)
H,W=256,1024
def stroke(dry):
    x=np.linspace(0,1,W)[None]; y=np.linspace(-1,1,H)[:,None]
    br=nd.gaussian_filter1d(r.random((H,1)),1.3,axis=0); br=(br-br.min())/(br.max()-br.min())
    var=nd.gaussian_filter(r.random((H,W)),(1.0,42)); var=(var-var.mean())/var.std()
    ink=1.28-x*dry-(1-br)*(.25+x*.9)+var*.16
    edge=1-np.abs(y)-.10-.05*nd.gaussian_filter1d(r.standard_normal((1,W)),9,axis=1)*3
    a=np.clip(ink*2.2-.35,0,1)*np.clip(edge*7,0,1); a*=np.clip(x*40,0,1)*np.clip((1-x)*9,0,1); return a
S=np.dstack([stroke(.75),stroke(1.0),stroke(.45)]); Image.fromarray((S*255).astype(np.uint8)).save(O+'/brush.png')
