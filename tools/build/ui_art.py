"""Brush shapes for buttons and text backing (white shape in alpha)."""
import numpy as np, sys; from PIL import Image; from scipy import ndimage as nd
O=sys.argv[1]; r=np.random.default_rng(11)
def smooth(n,s): x=nd.gaussian_filter1d(r.standard_normal(n+400),s)[200:-200]; return x/x.std()
def save(n,a): h,w=a.shape; i=np.zeros((h,w,4),np.uint8); i[...,:3]=255; i[...,3]=np.clip(a,0,1)*255; Image.fromarray(i).save(f'{O}/{n}.png')
H,W=200,900; y=np.linspace(-1,1,H)[:,None]; x=np.linspace(0,1,W)[None]
top=.80+.045*smooth(W,60)+.012*smooth(W,3); bot=.80+.045*smooth(W,60)+.012*smooth(W,3); lft=.018+.012*smooth(H,7)[:,None]; rgt=.975+.014*smooth(H,3)[:,None]
a=np.clip((np.where(y<0,top,bot)-np.abs(y))*24,0,1)*np.clip((x-lft)*90,0,1)*np.clip((rgt-x)*60,0,1)
br=nd.gaussian_filter1d(r.random((H,1)),1.1,axis=0); br=(br-br.min())/(br.max()-br.min()); v=nd.gaussian_filter(r.standard_normal((H,W)),(.9,50)); v/=v.std()
t=np.clip((x-.66)/.34,0,1); dry=np.clip(1.7-t*.95-(1-br)*t*1.7+v*.16,0,1); save('ui_stroke',a*np.clip(dry*1.5,0,1))
H,W=220,1000; y=np.linspace(-1,1,H)[:,None]; x=np.linspace(-1,1,W)[None]; n=nd.gaussian_filter(r.standard_normal((H,W)),(9,26)); n/=n.std(); n2=nd.gaussian_filter(r.standard_normal((H,W)),(2.5,5)); n2/=n2.std()
d=1-np.maximum(np.abs(x)**5,np.abs(y)**3)-.0; a=np.clip((d-.22+n*.07+n2*.02)*3.2,0,1); save('ui_wash',a)
n=360; yy,xx=np.mgrid[-1:1:n*1j,-1:1:n*1j]; R=np.hypot(xx,yy); th=np.arctan2(yy,xx); k=((th+2.2)%(2*np.pi))/(2*np.pi); w=.10*(1-.55*k); b=nd.gaussian_filter1d(r.random(64),.8); g=np.interp((R-.78+.2)/.4*63,np.arange(64),b); a=np.clip((w-np.abs(R-.80-.03*np.sin(3*th)*.4))*40,0,1)*np.clip((1.35-k*1.1-(1-g)*k*1.2)*2,0,1)*np.clip((.965-k)*40,0,1)*np.clip(k*60,0,1); save('ui_ring',a)
