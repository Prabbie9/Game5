"""Zoomed crops with a ruler in 0..1 painting coordinates, for placing eyelids, mouths and lamps. usage: zoom.py out.jpg name:x:y:halfwidth ..."""
import sys; from PIL import Image,ImageDraw
T=[]
for a in sys.argv[2:]:
    n,x,y,r=a.split(':'); x,y,r=map(float,(x,y,r)); im=Image.open(f'/opt/art/out/{n}.png').convert('RGB'); W,H=im.size; ry=r*W/H; b=(int((x-r)*W),int((y-ry)*H),int((x+r)*W),int((y+ry)*H)); c=im.crop(b).resize((640,640),3); d=ImageDraw.Draw(c)
    st=.005 if r<.045 else .01 if r<.09 else .02
    k=int((x-r)/st)+1
    while k*st<x+r: px=(k*st-(x-r))/(2*r)*640; d.line((px,0,px,640),fill=(0,150,255) if k%2 else (255,0,80),width=1); d.text((px+2,2 if k%2 else 14),f'{k*st:.3f}',fill=(200,0,0)); k+=1
    k=int((y-ry)/st)+1; st2=st
    while k*st2<y+ry: py=(k*st2-(y-ry))/(2*ry)*640; d.line((0,py,640,py),fill=(0,150,255) if k%2 else (255,0,80),width=1); (k%2==0) and d.text((2,py+1),f'{k*st2:.3f}',fill=(200,0,0)); k+=1
    d.text((300,625),n,fill=(0,0,255)); T.append(c)
cols=min(3,len(T)); o=Image.new('RGB',(645*cols,645*((len(T)+cols-1)//cols)),'white'); [o.paste(c,(645*(i%cols),645*(i//cols))) for i,c in enumerate(T)]; o.save(sys.argv[1],quality=88)
