"""Finished paintings: out/NAME.png -> final/NAME.webp, plus a small depth map NAME__d.webp (Depth Anything V2 Small, Apache 2.0). Skips what is up to date."""
import os,sys,json,subprocess,numpy as np,torch; from PIL import Image,ImageFilter; from scipy import ndimage as nd
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from touch import touch
O,F='/opt/art/out/','/opt/art/final/'; torch.set_num_threads(int(os.environ.get('T','4')))
s=subprocess.run(['node','-e',"global.window={};eval(require('fs').readFileSync('/home/user/Game5/game/js/shots.js','utf8'));console.log(JSON.stringify(Object.values(window.SHOTS).map(x=>x.bg)))"],capture_output=True,text=True).stdout
pick=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/picks.json')) if os.path.exists(os.path.dirname(os.path.abspath(__file__))+'/picks.json') else {}
mt=lambda p:os.path.getmtime(p) if os.path.exists(p) else 0; pipe=None
for n in dict.fromkeys(json.loads(s)):
    src=O+pick.get(n,n)+'.png'; dst=F+n+'.webp'
    if not os.path.exists(src): continue
    small=os.path.exists(dst) and Image.open(dst).width<100
    if mt(dst)>mt(src) and not small and not '-f' in sys.argv and os.path.exists(F+n+'__d.webp') or (n.startswith('d_') and mt(dst)>mt(src) and not small): continue
    im=touch(n,Image.open(src).convert('RGB')); im.save(dst,quality=88,method=6)
    if not n.startswith('d_'):
        if pipe is None:
            from transformers import pipeline; pipe=pipeline('depth-estimation',model='depth-anything/Depth-Anything-V2-Small-hf',device='cpu')
        d=np.asarray(pipe(im)['predicted_depth'].float()).squeeze(); d=(d-np.percentile(d,2))/(np.percentile(d,98)-np.percentile(d,2)); d=np.asarray(Image.fromarray(np.clip(d,0,1).astype(np.float32)).resize((480,270),2))
        d=nd.grey_dilation(d,size=(7,7)); d=nd.gaussian_filter(d,3.2)          # near things reach a little past their outline: no torn edges
        Image.fromarray((np.clip(d,0,1)*255).astype(np.uint8)).save(F+n+'__d.webp',quality=90)
    print(n,im.size,flush=True)
