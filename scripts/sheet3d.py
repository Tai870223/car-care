"""把候選的 3D 縮圖和實車照片排在一起，方便一台一台看"""
import json,os,sys,subprocess,urllib.request,io
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw,ImageFont
C=json.load(open('tmp3d/cand.json'));OUT='tmp3d/sheets';os.makedirs(OUT,exist_ok=True)
F=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',s) if os.path.exists('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc') else ImageFont.load_default(s)
f1,f2=F(15),F(12)
def get(u):
    for _ in range(3):
        try:return Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'car-care/1.0 (https://github.com/Tai870223/car-care)'}),timeout=30).read())).convert('RGB')
        except Exception as e:x=e
    return None
U={r['t'] for c in C for r in c['c']}|{c['p'] for c in C if c['p'] and not c['h']}
with ThreadPoolExecutor(8) as ex:G=dict(zip(U,ex.map(get,U)))
W,H,R=296,200,9
for s in range(0,len(C),R):
    im=Image.new('RGB',(W*6,H*R),'#fff');d=ImageDraw.Draw(im)
    for j,c in enumerate(C[s:s+R]):
        y=j*H;p=None
        if c['h'] and os.path.exists(f"cut/{c['h']}.webp"):q=Image.open(f"cut/{c['h']}.webp").convert('RGBA');p=Image.new('RGB',q.size,'#ddd');p.paste(q,(0,0),q)
        elif c['p']:p=G.get(c['p'])
        if p:p.thumbnail((W-4,H-38));im.paste(p,(0,y+36))
        d.rectangle([0,y,W*6,y+17],fill='#123');d.text((4,y-1),f"{s+j}  {c['k']}  {c['n']}  {c['y']}",fill='#fff',font=f1)
        for i,r in enumerate(c['c'][:5]):
            t=G.get(r['t']);x=W*(i+1)
            if t:t=t.copy();t.thumbnail((W-4,H-38));im.paste(t,(x,y+36))
            d.text((x+2,y+18),f"{i} {r['n'][:36]} [{r['s']}]",fill='#a00',font=f2)
    im.save(f'{OUT}/{s//R:03d}.jpg',quality=80)
print(len(C),'款',len(os.listdir(OUT)),'張')
