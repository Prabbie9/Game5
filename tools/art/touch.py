"""Small hand corrections after painting. touch(name, image) -> image"""
import numpy as np; from PIL import Image,ImageDraw,ImageFilter; from scipy import ndimage as nd
def lum(a): return a@np.array([.3,.55,.15])
def sat(a): return (a.max(2)-a.min(2))/np.maximum(a.max(2),1)
def zone(im,ellipses,soft=3):                                   # soft mask from ellipses given in 0..1: x,y,rx,ry
    m=Image.new('L',im.size,0); d=ImageDraw.Draw(m); W,H=im.size
    for x,y,rx,ry in ellipses: d.ellipse(((x-rx)*W,(y-ry)*H,(x+rx)*W,(y+ry)*H),fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(soft)),float)/255
def night(im,k=.40,glow=1):                                            # dusk paper to night, flames and fruit keep their colour
    a=np.asarray(im,float); s=np.clip((nd.gaussian_filter(sat(a),1.2)-.30)*3,0,1); s=nd.gaussian_filter(nd.grey_closing(s,size=(27,27)),1)[...,None]; H=a.shape[0]; y=np.linspace(0,1,H)[:,None,None]; t=a*(k+.10*y)*np.array([.96,.98,1.06]); fire=nd.gaussian_filter(np.where((sat(a)>.55)&(np.arange(H)[:,None]>H*.35)&(np.arange(a.shape[1])[None]>a.shape[1]*.5),1.,0),26)[...,None]
    o=t*(1-s)+a*.86*s; o=o+np.array([225,92,38])*np.clip(fire*3.2,0,.62)*(1-s)*glow; return Image.fromarray(np.clip(o,0,255).astype(np.uint8))
def grey_hair(im,z,lo=120,hi=200):                               # black hair to an old man's silver
    a=np.asarray(im,float); m=zone(im,z,1.2)[...,None]; l=lum(a)[...,None]; m=m*np.clip((150-l)/60,0,1); return Image.fromarray(np.clip(a*(1-m)+(lo+(hi-lo)*np.clip(l/200,0,1))*m,0,255).astype(np.uint8))
def beard(im,x,y,w,h):
    k=4; big=im.resize((im.width*k,im.height*k),3); d=ImageDraw.Draw(big); W,H=big.size; r=np.random.default_rng(2)
    for i in range(46): u=r.uniform(-1,1); d.line((( x+u*w)*W,(y-h*.4)*H,(x+u*w*.55)*W,(y+h*(1-u*u*.6))*H),fill=tuple([int(r.uniform(95,205))]*3),width=2)
    for s in(-1,1): d.line((x*W,(y-h*1.25)*H,(x+s*w*.95)*W,(y-h*.95)*H),fill=(110,108,106),width=5)
    return big.resize(im.size,1)
def recolour(im,z,col,smin=.35,keep=.0):                        # saturated paint inside the zone takes another colour, light and dark stay
    a=np.asarray(im,float); s=np.clip((sat(a)-smin)/.15,0,1); m=(zone(im,z,6)*nd.gaussian_filter(s,.7))[...,None]; l=a.max(2)[...,None]/235; return Image.fromarray(np.clip(a*(1-m)+np.array(col)*l*m,0,255).astype(np.uint8))
def erase(im,x,y,rx,ry,b=9):                                        # stray stamps: fill from the ring around them
    a=np.asarray(im,float); m=zone(im,[(x,y,rx,ry)],2 if b>5 else 1); hard=m>.05; w=(~hard).astype(float); f=np.stack([nd.gaussian_filter(a[...,c]*w,b)/np.maximum(nd.gaussian_filter(w,b),1e-3) for c in range(3)],2); g=np.random.default_rng(1).normal(0,3,a.shape[:2])[...,None]; M=np.clip(m*2.5,0,1)[...,None]; return Image.fromarray(np.clip(a*(1-M)+(f+g)*M,0,255).astype(np.uint8))
def no_green(im):                                               # grass is ink here
    a=np.asarray(im,float); g=np.clip((a[...,1]-np.maximum(a[...,2]*1.06,a[...,0]*.985))/6,0,1); g=nd.gaussian_filter(g,2)[...,None]; return Image.fromarray(np.clip(a*(1-g)+lum(a)[...,None]*np.array([1.01,1.,.965])*g,0,255).astype(np.uint8))
def mirror(im,ax,x,y,rx,ry,dy=0):                               # borrow a shoulder from the other side of the axis
    W,H=im.size; f=im.transpose(Image.FLIP_LEFT_RIGHT); s=Image.new('RGB',im.size); s.paste(f,(int(round((2*ax-1)*W)),int(dy*H))); m=Image.fromarray((zone(im,[(x,y,rx,ry)],4)*255).astype(np.uint8)); o=im.copy(); o.paste(s,(0,0),m); return o
def soften(im,zones,k=.6):                                             # pull strong colour in a zone back toward pale skin
    a=np.asarray(im,float); m=zone(im,zones,10)[...,None]; hi=a.max(2,keepdims=True); s=(hi-a.min(2,keepdims=True))/np.maximum(hi,1); f=np.clip((s-.16)/.35,0,1)*k*m; g=hi*np.array([.99,.90,.82]); return Image.fromarray(np.clip(a*(1-f)+g*f,0,255).astype(np.uint8))
def extend(im,a,b,half,shift):                                        # carry a straight blade on along its own line (pixels)
    ax,ay=a; bx,by=b; n=np.hypot(bx-ax,by-ay); ux,uy=(bx-ax)/n,(by-ay)/n; nx,ny=-uy*half,ux*half; m=Image.new('L',im.size,0); ImageDraw.Draw(m).polygon([(ax+nx,ay+ny),(bx+nx,by+ny),(bx-nx,by-ny),(ax-nx,ay-ny)],fill=255); m=m.filter(ImageFilter.GaussianBlur(.8)); A=np.asarray(im.convert('L'),float); M=np.asarray(m,float)/255; dx=round(ux*shift); W=im.size[0]
    def err(dy): S=np.roll(np.roll(A,dy,0),dx,1); K=np.roll(np.roll(M,dy,0),dx,1); K[:,:int(ax)+dx+4]=0; K[:,int(ax)+dx+70:]=0; return ((S-A)**2*K).sum()
    y0=round(uy*shift); d=(dx,min(range(y0-10,y0+11),key=err)); o=im.copy(); s=Image.new('RGB',im.size); s.paste(im,d); k=Image.new('L',im.size,0); k.paste(m,d); o.paste(s,(0,0),k); return o
def clone(im,x,y,rx,ry,dx,dy):                                        # borrow brushwork from (x+dx, y+dy)
    W,H=im.size; s=Image.new('RGB',im.size); s.paste(im,(-round(dx*W),-round(dy*H))); o=im.copy(); o.paste(s,(0,0),Image.fromarray((zone(im,[(x,y,rx,ry)],5)*255).astype(np.uint8))); return o
def children(im):                                                     # g_tree: swap the lone child for the two painted in k_two
    a=np.asarray(im,float); H,W=a.shape[:2]; Y,X=np.mgrid[0:H,0:W]; x=X/W; y=Y/H
    m=((x>.413)&(x<.572)&(y>.525)&(y<.70))|((x>.421)&(x<.525)&(y>=.70)&(y<.785)); f=a.copy(); c=lambda q:a[r,int(q*W):int(q*W)+14].mean(0)
    for r in range(int(.52*H),int(.79*H)):                                # each row runs from the wash on its left to the wash on its right
        lo=r<.70*H; e=.572 if lo else .525; R=c(e+.003 if lo else .566); L=c(.400) if lo else R; u=np.clip((X[r]/W-.413)/(e-.413),0,1)[:,None]; f[r]=L*(1-u)+R*u
    f=nd.gaussian_filter(f,(1.2,0,0))+np.random.default_rng(2).normal(0,3,(H,W,1)); M=nd.gaussian_filter(m.astype(float),2)[...,None]; o=Image.fromarray(np.clip(a*(1-M)+f*M,0,255).astype(np.uint8)); o=clone(clone(o,.462,.748,.050,.036,.085,.004),.436,.752,.022,.034,.135,.0)
    k=Image.open('/opt/art/out/k_two.png').convert('RGB'); K=np.asarray(k,float); paper=np.median(K[:40],(0,1)); d=np.abs(K-paper).max(2); lab,_=nd.label(d<13); edge=np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]); out=[*edge[edge>0],lab[540,300],lab[540,770]]; ink=~np.isin(lab,[q for q in out if q]); lab,_=nd.label(nd.binary_opening(ink,iterations=1)); n=np.bincount(lab.ravel()); n[0]=0; ink=nd.binary_dilation(n[lab]>6000)&ink
    ink[596:]=False; r=nd.gaussian_filter(ink.astype(float),.9); s=.305; sz=(round(k.width*s),round(k.height*s)); o.paste(k.resize(sz,Image.LANCZOS),(round(.503*W-sz[0]*.505),round(.735*H-592*s)),Image.fromarray((r*255).astype(np.uint8)).resize(sz,Image.LANCZOS)); return o
CORD=(200,52,40); STRAW=(196,176,140)
T={'g_tree':children,'g_two':lambda i:clone(clone(i,.907,.836,.058,.050,.0,-.092),.8385,.832,.018,.040,.055,-.085),'s_throat':lambda i:extend(i,(868,378.7),(1132,195.5),16.5,192),'v_arrow':lambda i:erase(i,.0,.45,.04,.20,22),'e_ren':lambda i:soften(i,[(.565,.36,.075,.12)],.72),'g_men':lambda i:erase(i,.8215,.846,.0065,.018,4),'o_burn':lambda i:night(i,.60,0),'o_ren':lambda i:mirror(i,.5098,.592,.305,.050,.085),'o_fall':lambda i:night(i,.46,0),'s_gate':lambda i:erase(i,.6625,.347,.0036,.0145,3),'s_wide':no_green,'s_ren':no_green,'v_hana':lambda i:recolour(i,[(.52,.38,.16,.26)],STRAW),'v_wide':lambda i:erase(recolour(i,[(.572,.66,.05,.14),(.575,.93,.06,.09)],STRAW,.16),.8213,.846,.009,.018),'v_ren':lambda i:recolour(i,[(.505,.74,.10,.07),(.555,.86,.03,.14)],CORD),
   'd_torch':lambda i:night(i),
   'h_wide':lambda i:beard(grey_hair(i,[(.5,.384,.0065,.012),(.4918,.402,.0022,.020),(.5095,.402,.0022,.020),(.5,.3925,.0085,.006)]),.5,.427,.0036,.009)}
def touch(n,im): return T[n](im) if n in T else im
if __name__=='__main__':
    import sys
    for n in sys.argv[2:]: touch(n,Image.open(f'/opt/art/out/{n}.png').convert('RGB')).save(f'{sys.argv[1]}/{n}.png')
