"""Stand-ins for paintings that do not exist yet, so the engine can be tested. Never overwrites art."""
import re,os,subprocess,json; from PIL import Image
s=subprocess.run(['node','-e',"global.window={};eval(require('fs').readFileSync('/home/user/Game5/game/js/shots.js','utf8'));console.log(JSON.stringify(Object.values(SHOTS=window.SHOTS).map(x=>x.bg)))"],capture_output=True,text=True).stdout
n=0
for b in json.loads(s):
    p=f'/opt/art/final/{b}.webp'
    if not os.path.exists(p): Image.new('RGB',(64,36),(200+hash(b)%40,205,195)).save(p); n+=1
print('placeholders',n)
