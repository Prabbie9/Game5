"""Packs art, sound and fonts into .js/.css so the game runs from file:// with nothing installed.
usage: build.py [--zip]   Reads /opt/art/final/*.webp|png|json, /opt/art/tex, game/assets/sound -> writes game/assets/*.js, game/style.css"""
import base64, json, os, sys, glob, re, shutil, zipfile
G='/home/user/Game5/game'; F='/opt/art/final'; X='/opt/art/tex'; A=G+'/assets'
b=lambda p:base64.b64encode(open(p,'rb').read()).decode(); mime={'png':'image/png','webp':'image/webp','jpg':'image/jpeg','mp4':'video/mp4'}
uri=lambda p:f"data:{mime[p.rsplit('.',1)[1]]};base64,{b(p)}"
packs={'core':{os.path.basename(p)[:-4]:p for p in glob.glob(X+'/*.png')}}
def packof(n):
    if n.startswith('title'): return 'core'
    if n.startswith('d_'): return 'pack_duels'
    if n[0]=='f' and n[1]=='_': return 'pack_'+n.split('.')[0].split('__')[0]
    return {'p':'pack_tree','h':'pack_hall','r':'pack_river','v':'pack_village','s':'pack_shrine','t':'pack_torches','o':'pack_obey','e':'pack_escape','g':'pack_together'}[n[0]]
for p in sorted(glob.glob(F+'/*')):
    n,e=os.path.basename(p).rsplit('.',1)
    if e in mime: packs.setdefault(packof(n),{})[n]=p
for old in glob.glob(A+'/*.js'): os.remove(old)
idx={}
for k,v in packs.items():
    idx.update({n:k for n in v})
    if k!='core': open(f'{A}/{k}.js','w').write('Object.assign(window.ART,{'+','.join(f'"{n}":"{uri(p)}"' for n,p in v.items())+'});\n')
for p in glob.glob('/opt/art/bodies/*.json'):
    n=os.path.basename(p)[:-5]; open(f'{A}/pack_f_{n}.js','a').write(f'(window.BODIES=window.BODIES||{{}})["{n}"]='+open(p).read()+';\n')
snd={os.path.basename(p)[:-4]:p for p in glob.glob('/home/user/Game5/tools/sound/out/*.mp3')}
open(A+'/index.js','w').write('window.ART={'+','.join(f'"{n}":"{uri(p)}"' for n,p in packs['core'].items())+'};\nwindow.ART_INDEX='+json.dumps(idx)+';\nwindow.SOUND_DATA={'+','.join(f'"{n}":"{b(p)}"' for n,p in snd.items())+'};\n')
ff='/opt/art/fonts'; face=lambda f,w,p:f"@font-face{{font-family:'{f}';font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b(p)}) format('woff2')}}\n"
Y=glob.glob(ff+'/x_yuji*/package/files/yuji-syuku-latin-400-normal.woff2')[0]; S=glob.glob(ff+'/x_ship*/package/files/shippori-mincho-latin-500-normal.woff2')[0]
open(G+'/style.css','w').write(open('/home/user/Game5/tools/build/style.src.css').read().replace('/*FONTS*/',face('Yuji Syuku',400,Y)+face('Shippori Mincho',500,S)))
for f in sorted(glob.glob(A+'/*.js')): print(os.path.basename(f),round(os.path.getsize(f)/1e6,1),'MB')
if '--zip' in sys.argv:
    o='/home/user/Game5/The-Persimmon-Promise.zip'; os.path.exists(o) and os.remove(o)
    with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for r,_,fs in os.walk(G):
            for f in fs: p=os.path.join(r,f); z.write(p,'The Persimmon Promise/'+os.path.relpath(p,G))
    print('zip',round(os.path.getsize(o)/1e6,1),'MB')
