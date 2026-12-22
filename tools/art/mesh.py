"""painting -> 3D body (TripoSG, MIT). usage: mesh.py in.png out.obj [faces]"""
import sys, types, time, numpy as np, torch, trimesh
sys.path.insert(0,'/home/user/vast-ai-research/triposg')
d=types.ModuleType('diso'); d.DiffDMC=object; sys.modules['diso']=d
from PIL import Image; from scipy import ndimage as nd; from skimage import measure
torch.set_num_threads(4); t0=time.time(); log=lambda *a:print(round(time.time()-t0,1),*a,flush=True)
from triposg.pipelines.pipeline_triposg import TripoSGPipeline
from triposg.models.transformers.triposg_transformer import TripoSGDiTModel
from triposg.models.autoencoders.autoencoder_kl_triposg import TripoSGVAEModel
from triposg.schedulers import RectifiedFlowScheduler
from transformers import BitImageProcessor, Dinov2Model
# matte: paper connected to the border is background
im=Image.open(sys.argv[1]).convert('RGB'); a=np.asarray(im).astype(float); bg=np.median(np.concatenate([a[:8].reshape(-1,3),a[:, :8].reshape(-1,3)]),0)
near=np.abs(a-bg).max(2)<26; lab,_=nd.label(near); b=set(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]])-{0}; fg=~np.isin(lab,list(b)); fg=nd.binary_opening(fg,iterations=2); l,n=nd.label(fg); fg=l==1+np.argmax(nd.sum(fg,l,range(1,n+1))); fg=nd.binary_fill_holes(fg) if '--fill' in sys.argv else fg
ys,xs=np.where(fg); a[~fg]=255; c=a[ys.min():ys.max()+1,xs.min():xs.max()+1]; s=int(max(c.shape[:2])*1.12); q=np.full((s,s,3),255.); y,x=(s-c.shape[0])//2,(s-c.shape[1])//2; q[y:y+c.shape[0],x:x+c.shape[1]]=c
img=Image.fromarray(q.astype(np.uint8)).resize((1024,1024),3); img.save(sys.argv[2]+'.in.png')
W='/opt/art/tsg'; dt=torch.bfloat16
pipe=TripoSGPipeline(vae=TripoSGVAEModel.from_pretrained(W+'/vae',torch_dtype=dt),transformer=TripoSGDiTModel.from_pretrained(W+'/transformer',torch_dtype=dt),scheduler=RectifiedFlowScheduler.from_pretrained(W+'/scheduler'),image_encoder_dinov2=Dinov2Model.from_pretrained(W+'/image_encoder_dinov2',dtype=dt),feature_extractor_dinov2=BitImageProcessor.from_pretrained(W+'/feature_extractor_dinov2'))
keep={}
import triposg.pipelines.pipeline_triposg as P
P.hierarchical_extract_geometry=lambda f,*a,**k:[(np.zeros((3,3)),np.array([[0,1,2]]))]
def cb(p,i,t,k): keep['l']=k['latents']; (i%5==0) and log('step',i); return {}
log('loaded')
with torch.inference_mode():
    pipe(image=img,generator=torch.Generator().manual_seed(int(__import__('os').environ.get('SEED','42'))),num_inference_steps=30,guidance_scale=7.0,use_flash_decoder=False,callback_on_step_end=cb)
    L=keep['l'].to(dt); f=lambda p:torch.cat([pipe.vae.decode(L,sampled_points=torch.from_numpy(p[i:i+60000]).to(dt)[None]).sample[0,:,0].float() for i in range(0,len(p),60000)]).numpy()
    B=1.005; N=65; g=np.linspace(-B,B,N,dtype=np.float32); v=f(np.stack(np.meshgrid(g,g,g,indexing='ij'),-1).reshape(-1,3)).reshape(N,N,N); log('coarse',v.min(),v.max())
    for M in (129,257):
        u=nd.zoom(v,M/N,order=1); e=np.sign(u); m=(nd.maximum_filter(e,5)!=nd.minimum_filter(e,5)); g=np.linspace(-B,B,M,dtype=np.float32); i=np.argwhere(m); u[m]=f(np.stack([g[i[:,0]],g[i[:,1]],g[i[:,2]]],-1)); v,N=u,M; log('refined',M,m.sum())
V,F,_,_=measure.marching_cubes(v,0.0); V=V/(N-1)*2*B-B; mesh=trimesh.Trimesh(V,F[:,::-1]); p=mesh.split(only_watertight=False); mesh=max(p,key=lambda z:len(z.faces)); log(mesh, 'extent',mesh.extents); mesh.export(sys.argv[2])
