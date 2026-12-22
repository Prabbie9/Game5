"""Resumable image-to-video. usage: vid.py jobs.json OUTDIR   jobs: [{"name","image","prompt","w","h","frames","seed","last"}]
Stages keep separate files so an interruption loses at most one clip: emb -> latents (.pt) -> frames (.mp4, near lossless)."""
import sys, json, os, hashlib, time, gc, subprocess, torch, numpy as np
from PIL import Image
torch.set_num_threads(4); W='/opt/art/wan'; E='/opt/art/emb'
jobs=json.load(open(sys.argv[1])); out=sys.argv[2]; os.makedirs(out,exist_ok=True)
key=lambda p:f"{E}/w_{hashlib.md5(p.encode()).hexdigest()}.pt"
lat=lambda j:f"{out}/{j['name']}.pt"; mp4=lambda j:f"{out}/{j['name']}.mp4"
log=lambda *a:print(*a,flush=True)
from diffusers import AutoencoderKLWan, WanTransformer3DModel, WanImageToVideoPipeline, UniPCMultistepScheduler
A=[j for j in jobs if not os.path.exists(mp4(j)) and not os.path.exists(lat(j))]
need=sorted({j['prompt'] for j in A if not os.path.exists(key(j['prompt']))})
if need:
    from transformers import AutoTokenizer, UMT5EncoderModel
    tok=AutoTokenizer.from_pretrained(W+'/tokenizer'); te=UMT5EncoderModel.from_pretrained(W+'/text_encoder',dtype=torch.bfloat16).eval()
    for s in need:
        t=tok(s,padding='max_length',max_length=512,truncation=True,return_tensors='pt')
        with torch.no_grad(): e=te(t.input_ids,t.attention_mask).last_hidden_state
        n=int(t.attention_mask.sum()); e[:,n:]=0; torch.save(e.clone(),key(s))
    log('encoded',len(need)); del te; gc.collect()
if A:
    vae=AutoencoderKLWan.from_pretrained(W+'/vae',torch_dtype=torch.bfloat16)
    tr=WanTransformer3DModel.from_pretrained(W+'/transformer',torch_dtype=torch.bfloat16)
    sch=UniPCMultistepScheduler.from_pretrained(W+'/scheduler',flow_shift=5.0)
    pipe=WanImageToVideoPipeline(tokenizer=None,text_encoder=None,vae=vae,scheduler=sch,transformer=tr,expand_timesteps=True,boundary_ratio=None)
    pipe.set_progress_bar_config(disable=True)
    for j in A:
        t=time.time(); im=Image.open(j['image']).convert('RGB'); w,h=j['w'],j['h']
        s=max(w/im.width,h/im.height); im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
        x,y=(im.width-w)//2,(im.height-h)//2; im=im.crop((x,y,x+w,y+h))
        with torch.inference_mode():
            L=pipe(image=im,prompt_embeds=torch.load(key(j['prompt'])),width=w,height=h,num_frames=j['frames'],guidance_scale=1.0,
               num_inference_steps=j.get('steps',4),generator=torch.Generator().manual_seed(j.get('seed',43)),output_type='latent').frames
        torch.save(L.clone(),lat(j)); log('latent',j['name'],round(time.time()-t,1),'s')
    del pipe,tr,vae; gc.collect()
B=[j for j in jobs if not os.path.exists(mp4(j))]
if B:
    vae=AutoencoderKLWan.from_pretrained(W+'/vae',torch_dtype=torch.bfloat16)
    if '--tiny' in sys.argv:
        from diffusers import AutoencoderTinyVideo
        tv=AutoencoderTinyVideo.from_pretrained('/opt/art/taew',torch_dtype=torch.bfloat16)
    m=torch.tensor(vae.config.latents_mean).view(1,-1,1,1,1).float(); sd=torch.tensor(vae.config.latents_std).view(1,-1,1,1,1).float()
    for j in B:
        t=time.time(); L=torch.load(lat(j)).float()
        with torch.inference_mode():
            if '--tiny' in sys.argv: v=tv.decode(L.to(torch.bfloat16)).sample
            else: v=vae.decode((L*sd+m).to(torch.bfloat16)).sample
        v=((v[0].float().clamp(-1,1)+1)*127.5).round().byte().permute(1,2,3,0).numpy()
        tmp=mp4(j)+'.tmp.mp4'
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{v.shape[2]}x{v.shape[1]}','-r','24','-i','-','-c:v','libx264','-crf','8','-pix_fmt','yuv420p',tmp],stdin=subprocess.PIPE)
        p.communicate(v.tobytes()); os.replace(tmp,mp4(j)); log('decoded',j['name'],v.shape,round(time.time()-t,1),'s')
log('DONE')
