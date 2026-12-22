"""Turns a front-view ink figure (arms out 45 degrees) into a solid, skinned body: the silhouette is inflated, so the painting is the surface.
usage: body.py name   reads /opt/art/out/m_NAME.png, writes /opt/art/final/f_NAME__tex.webp + /opt/art/bodies/NAME.json"""
import sys, json, os, numpy as np; from PIL import Image; from scipy import ndimage as nd; from scipy.spatial import Delaunay; from skimage import measure
n=sys.argv[1]; L=json.load(open(os.path.dirname(__file__)+'/landmarks.json')); L={**L['base'],**L.get(n,{})}
im=Image.open(f'/opt/art/out/{L.get("src","m_"+n)}.png').convert('RGB'); a=np.asarray(im).astype(float); H,W=a.shape[:2]
bg=np.median(np.r_[a[:6].reshape(-1,3),a[:,:6].reshape(-1,3)],0); near=np.abs(a-bg).max(2)<L.get('tol',22); lab,_=nd.label(near); b=set(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]])-{0}
fg=~np.isin(lab,list(b)); gap=(lab>0)&fg                      # gaps between the legs are background too
for i,s in enumerate(nd.find_objects(lab),1):
    if i not in b and (lab[s]==i).sum()>900 and s[0].start>H*.55 and abs((s[1].start+s[1].stop)/2-W/2)<W*.12: fg[lab==i]=False
if 'footgap' in L: fg[int(L['hem'])+3:,int(W/2-L['footgap']):int(W/2+L['footgap'])]=False   # dark hollow inside the sandal
for y0,y1,hw in L.get('headtrim',[]): fg[y0:y1,:int(W/2-hw)]=False; fg[y0:y1,int(W/2+hw):]=False   # blank paper caught between loose strands of hair
fg=nd.binary_opening(fg,np.ones((3,3)),iterations=2); l,k=nd.label(fg); fg=l==1+np.argmax(nd.sum(fg,l,range(1,k+1))); fg=nd.gaussian_filter(fg.astype(float),1.6)>.5
P={k:np.array(v,float) for k,v in L.items() if isinstance(v,list) and len(v)==2}
top=L['top']; sole=L['sole']; S=1.74/(sole-top); cx=P['hips'][0]; to=lambda p:np.array([(p[0]-cx)*S,(sole-p[1])*S])
# ---- depth
d=nd.distance_transform_edt(fg); r=d.copy()
for _ in range(26): r=np.where(fg,np.maximum(r,nd.maximum_filter(r,5)*.985),0)
r=nd.gaussian_filter(r,9)/np.maximum(nd.gaussian_filter(fg.astype(float),9),.2); r=np.maximum(r,d); yy,xx=np.mgrid[:H,:W]
sm=lambda x,a,b:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
armx=np.abs(xx-cx)>L['armx']; sc=np.full((H,W),.70); sc[(yy>P['hips'][1])]=.80; sc[yy<P['neck'][1]]=1.12; sc=np.where(armx&(yy<P['wristL'][1]+80),.92,sc); sc=nd.gaussian_filter(sc,14)
z=np.sqrt(np.clip(d*(2*r-d),0,None))*sc; z=np.where(fg,nd.gaussian_filter(z,3.5),0)*np.clip(d/3,0,1)
foot=sm(yy,L['hem']-4,L['hem']+22)
# ---- mesh
cs=max(measure.find_contours(nd.gaussian_filter(np.pad(fg,2).astype(float),1),.5),key=len)-2; q=np.r_[0,np.cumsum(np.hypot(*np.diff(cs,axis=0).T))]; m=int(q[-1]/6.5); C=np.c_[np.interp(np.linspace(0,q[-1],m,endpoint=False),q,cs[:,1]),np.interp(np.linspace(0,q[-1],m,endpoint=False),q,cs[:,0])]
st=11; gy,gx=np.mgrid[0:H:st,0:W:st]; gx=gx+(gy//st%2)*st/2; I=np.c_[gx.ravel(),gy.ravel()]; ii=np.clip(I.round().astype(int),0,[W-1,H-1]); I=I[d[ii[:,1],ii[:,0]]>5.5]
hd=(np.random.default_rng(0).random((900,2))*[150,190]+[cx-75,top]); hh=np.clip(hd.round().astype(int),0,[W-1,H-1]); 
Q=np.r_[C,I]; T=Delaunay(Q).simplices; c=Q[T].mean(1).round().astype(int); T=T[fg[np.clip(c[:,1],0,H-1),np.clip(c[:,0],0,W-1)]]
e1=Q[T[:,1]]-Q[T[:,0]]; e2=Q[T[:,2]]-Q[T[:,0]]; T=np.where((e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0])[:,None]>0,T[:,[0,2,1]],T); T=T[np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0])>2]
qi=np.clip(Q.round().astype(int),0,[W-1,H-1]); zz=z[qi[:,1],qi[:,0]]*S; zz[:len(C)]=0; ft=foot[qi[:,1],qi[:,0]]; nI=len(Q)-len(C)
X=np.c_[(Q[:,0]-cx)*S,(sole-Q[:,1])*S]
front=np.c_[X,zz+ft*(.10+0*zz)*np.clip(zz*30,0,1)]; back=np.c_[X,-zz*np.where(Q[:,1]<P['neck'][1],1.1,.92)][len(C):]
V=np.r_[front,back]; bm=np.r_[np.arange(len(C)),np.arange(nI)+len(Q)]; F=np.r_[T,bm[T][:,[0,2,1]]]; UV=np.r_[Q,Q[len(C):]]/[W,H]; isb=np.r_[np.zeros(len(Q)),np.ones(nI)]
# ---- weights
names=['pelvis','spine','chest','neck','head','uaR','faR','hdR','uaL','faL','hdL','thR','shR','ftR','thL','shL','ftL','slR','slL','hem']; ix={k:i for i,k in enumerate(names)}
Wt=np.zeros((len(V),20)); px=np.r_[Q,Q[len(C):]]; x,y=px[:,0],px[:,1]
def chain(vals): return vals
hy,sy,cy,ny,hdy=P['hips'][1],P['spine'][1],P['chest'][1],P['neck'][1],P['head'][1]
up=lambda a,w:sm(-y,-a-w,-a+w)                                   # 1 above line a
wp=1-up(sy,34); wc=up(cy,34); wn=up(ny,9); wh=up(hdy,10); tr={'pelvis':wp,'spine':(1-wp)*(1-wc),'chest':wc*(1-wn),'neck':wn*(1-wh),'head':wh}
arm=np.zeros(len(V)); Wa=np.zeros((len(V),20))
for s,sg in(('R',-1),('L',1)):                                   # the figure's right hand is on the left of the picture
    sh,el,wr=P['shoulder'+s],P['elbow'+s],P['wrist'+s]; ax=(wr-sh)/np.linalg.norm(wr-sh); t=(px-sh)@ax; off=(px-sh)@np.array([-ax[1],ax[0]])*sg   # off>0 = hanging side
    on=sm(t,-20,34)*(sg*(x-cx)>0)*(y<P['wrist'+s][1]+130)*sm(sg*(x-cx),L['armx']-26,L['armx']+16)*(1-sm(off,82,108)); te=(el-sh)@ax; tw=(wr-sh)@ax
    f=sm(t,te-26,te+26); h=sm(t,tw-9,tw+9)*(np.abs(off)<46); slv=sm(off,12,62)*sm(t,te-34,te+34)*(1-h)*.88
    Wa[:,ix['ua'+s]]+=on*(1-f); Wa[:,ix['fa'+s]]+=on*f*(1-h)*(1-slv); Wa[:,ix['hd'+s]]+=on*f*h; Wa[:,ix['sl'+s]]+=on*f*(1-h)*slv; arm+=on
for k,v in tr.items(): Wt[:,ix[k]]=v
leg=1-up(hy+34,46); xr=sm(-(x-cx),-46,46); kn=P['kneeL'][1]; an=L['hem']+6; g=sm(y,kn-70,kn+70); f=sm(y,an-7,an+7); hm=sm(y,kn,an)*(1-f)*.30
for s,k in(('R',xr),('L',1-xr)): Wt[:,ix['th'+s]]+=leg*k*(1-g); Wt[:,ix['sh'+s]]+=leg*k*g*(1-f)*(1-hm); Wt[:,ix['ft'+s]]+=leg*k*f
Wt[:,ix['hem']]+=leg*g*(1-f)*hm; tk=[ix[k] for k in tr]; Wt[:,tk]*=(1-leg)[:,None]; Wt=Wt*(1-np.clip(arm,0,1))[:,None]+Wa; Wt/=np.maximum(Wt.sum(1,keepdims=True),1e-6)
o=np.argsort(-Wt,1)[:,:4]; w=np.take_along_axis(Wt,o,1); w/=w.sum(1,keepdims=True); w8=np.round(w*255).astype(int); w8[:,0]+=255-w8.sum(1)
# ---- normals, joints
fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros_like(V); [np.add.at(N,F[:,i],fn) for i in range(3)]; N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
j3=lambda p,z=0:[*to(P[p]).round(4).tolist(),z]; J=[j3('hips'),j3('spine'),j3('chest'),j3('neck'),j3('head')]
for s in 'RL': J+=[j3('shoulder'+s),j3('elbow'+s),j3('wrist'+s)]
for s in 'RL': J+=[j3('hip'+s),j3('knee'+s),j3('ankle'+s)]
sl={s:(P['sleeve'+s]-(P['elbow'+s]+P['wrist'+s])/2)*[1,-1] for s in 'RL'}; J+=[[*to((P['elbow'+s]+P['wrist'+s])/2).round(4).tolist(),0] for s in 'RL']; J.append(j3('kneeMid') if 'kneeMid' in P else [0,J[12][1],0])
os.makedirs('/opt/art/bodies',exist_ok=True); os.makedirs('/opt/art/final',exist_ok=True)
json.dump(dict(joints=J,sleeve={s:[*v.tolist(),0] for s,v in sl.items()},hip=0,k=J[0][1]/.93,hand=.085,n=len(V),p=np.round(V*8000).astype(int).ravel().tolist(),nm=np.round(N*127).astype(int).ravel().tolist(),uv=np.round(UV*65535).astype(int).ravel().tolist(),j=o.ravel().tolist(),w=w8.ravel().tolist(),b=isb.astype(int).tolist(),f=F.ravel().tolist()),open(f'/opt/art/bodies/{n}.json','w'),separators=(',',':'))
# ---- texture: bleed the paint outward so the rim never shows paper
ind=nd.distance_transform_edt(~nd.binary_erosion(fg,iterations=2),return_distances=False,return_indices=True); t=a[ind[0],ind[1]]
if 'hairside' in L:                                               # side of the head: hair, then the shaded neck
    h=L['hairside']; k=np.clip((np.abs(xx-cx)-h)/5,0,1)*np.clip((L['nape']-yy)/5,0,1); s=nd.gaussian_filter1d(np.random.default_rng(3).random((H,W)),30,axis=0); s=(s-s.min())/np.ptp(s); t=t*(1-k[...,None])+(16+46*s[...,None]**3)*k[...,None]; k=np.clip((np.abs(xx-cx)-24)/9,0,1)*np.clip((yy-L['nape']+5)/5,0,1)*(yy<P['neck'][1]-18); t=t*(1-.55*k[...,None])
Image.fromarray(t.astype(np.uint8)).save(f'/opt/art/final/f_{n}__tex.webp',quality=90,method=6)
print(n,'verts',len(V),'faces',len(F),'max depth',round(zz.max(),3),'joints ok',len(J))
