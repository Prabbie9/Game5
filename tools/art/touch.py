"""Small hand corrections after painting. touch(name, image) -> image"""
import numpy as np; from PIL import Image,ImageDraw,ImageFilter; from scipy import ndimage as nd
def lum(a): return a@np.array([.3,.55,.15])
def sat(a): return (a.max(2)-a.min(2))/np.maximum(a.max(2),1)
def zone(im,ellipses,soft=3):                                   # soft mask from ellipses given in 0..1: x,y,rx,ry
    m=Image.new('L',im.size,0); d=ImageDraw.Draw(m); W,H=im.size
    for x,y,rx,ry in ellipses: d.ellipse(((x-rx)*W,(y-ry)*H,(x+rx)*W,(y+ry)*H),fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(soft)),float)/255
def night(im,k=.40):                                            # dusk paper to night, flames and fruit keep their colour
    a=np.asarray(im,float); s=np.clip((nd.gaussian_filter(sat(a),1.2)-.30)*3,0,1)[...,None]; H=a.shape[0]; y=np.linspace(0,1,H)[:,None,None]; t=a*(k+.10*y)*np.array([.96,.98,1.06]); fire=nd.gaussian_filter(np.where((sat(a)>.55)&(np.arange(H)[:,None]>H*.35)&(np.arange(a.shape[1])[None]>a.shape[1]*.5),1.,0),26)[...,None]
    o=t*(1-s)+a*.86*s; o=o+np.array([225,92,38])*np.clip(fire*3.2,0,.62)*(1-s); return Image.fromarray(np.clip(o,0,255).astype(np.uint8))
def grey_hair(im,z,lo=120,hi=200):                               # black hair to an old man's silver
    a=np.asarray(im,float); m=zone(im,z,1.2)[...,None]; l=lum(a)[...,None]; m=m*np.clip((150-l)/60,0,1); return Image.fromarray(np.clip(a*(1-m)+(lo+(hi-lo)*np.clip(l/200,0,1))*m,0,255).astype(np.uint8))
def beard(im,x,y,w,h):
    k=4; big=im.resize((im.width*k,im.height*k),3); d=ImageDraw.Draw(big); W,H=big.size; r=np.random.default_rng(2)
    for i in range(46): u=r.uniform(-1,1); d.line((( x+u*w)*W,(y-h*.4)*H,(x+u*w*.55)*W,(y+h*(1-u*u*.6))*H),fill=tuple([int(r.uniform(95,205))]*3),width=2)
    for s in(-1,1): d.line((x*W,(y-h*1.25)*H,(x+s*w*.95)*W,(y-h*.95)*H),fill=(110,108,106),width=5)
    return big.resize(im.size,1)
T={'d_torch':lambda i:night(i),
   'h_wide':lambda i:beard(grey_hair(i,[(.5,.384,.0065,.012),(.4918,.402,.0022,.020),(.5095,.402,.0022,.020),(.5,.3925,.0085,.006)]),.5,.427,.0036,.009)}
def touch(n,im): return T[n](im) if n in T else im
if __name__=='__main__':
    import sys
    for n in sys.argv[2:]: touch(n,Image.open(f'/opt/art/out/{n}.png').convert('RGB')).save(f'{sys.argv[1]}/{n}.png')
