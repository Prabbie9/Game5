"""contact sheet: sheet.py out.jpg height cols img..."""
import sys
from PIL import Image, ImageDraw
o,h,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in fs]; ims=[i.resize((round(i.width*h/i.height),h)) for i in ims]
rows=[ims[i:i+c] for i in range(0,len(ims),c)]; W=max(sum(i.width+6 for i in r) for r in rows)
S=Image.new('RGB',(W,(h+18)*len(rows)),'white'); d=ImageDraw.Draw(S); k=0
for y,r in enumerate(rows):
  x=0
  for i in r: S.paste(i,(x,y*(h+18)+16)); d.text((x+3,y*(h+18)+2),fs[k].split('/')[-1],fill='red'); x+=i.width+6; k+=1
S.save(o,quality=88)
