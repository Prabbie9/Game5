"""Resumable painter. usage: gen.py jobs.json OUTDIR
jobs: [{"name","prompt","w","h","seed","refs":[paths],"steps"}]. Finished images are skipped."""
import sys, json, os, hashlib, time, gc, torch
from PIL import Image
torch.set_num_threads(4)
jobs = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
E = '/opt/art/emb'; os.makedirs(E, exist_ok=True)   # cached prompt readings; safe to delete only when no painter is running
todo = [j for j in jobs if not os.path.exists(f"{out}/{j['name']}.png")]
key = lambda p: f"{E}/{hashlib.md5(p.encode()).hexdigest()}.pt"
need = sorted({j['prompt'] for j in todo if not os.path.exists(key(j['prompt']))})
from diffusers import Flux2KleinPipeline
if need:
    from transformers import AutoTokenizer, AutoModelForCausalLM
    t = time.time()
    tok = AutoTokenizer.from_pretrained('/opt/art/klein_te/tokenizer')
    te = AutoModelForCausalLM.from_pretrained('/opt/art/klein_te/text_encoder', dtype=torch.bfloat16).eval()
    p = Flux2KleinPipeline(scheduler=None, vae=None, text_encoder=te, tokenizer=tok, transformer=None)
    print('te load', round(time.time()-t,1), flush=True)
    for s in need:
        with torch.no_grad(): e, _ = p.encode_prompt(prompt=s, device='cpu')
        torch.save(e.to(torch.bfloat16), key(s))
    print('encoded', len(need), round(time.time()-t,1), flush=True)
    del p, te; gc.collect()
if todo:
    t = time.time()
    pipe = Flux2KleinPipeline.from_pretrained('/opt/art/klein', text_encoder=None, tokenizer=None, torch_dtype=torch.bfloat16)
    pipe.vae.to(memory_format=torch.channels_last); pipe.set_progress_bar_config(disable=True)
    print('model load', round(time.time()-t,1), flush=True)
    for j in todo:
        t = time.time()
        refs = [Image.open(r).convert('RGB') for r in j.get('refs', [])] or None
        im = pipe(image=refs, prompt_embeds=torch.load(key(j['prompt'])), width=j['w'], height=j['h'],
                  num_inference_steps=j.get('steps', 4), guidance_scale=1.0,
                  generator=torch.Generator().manual_seed(j.get('seed', 1))).images[0]
        im.save(f"{out}/.tmp.png"); os.replace(f"{out}/.tmp.png", f"{out}/{j['name']}.png")
        print(j['name'], round(time.time()-t,1), 's', flush=True)
print('DONE', flush=True)
