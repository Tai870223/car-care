import json,urllib.request,io,time,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw,ImageFont
Q=json.load(open('tmp3d/c3b.json'));os.makedirs('tmp3d/c3b',exist_ok=True);F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',14)
def get(z):
    for i in range(3):
        try:return Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(z[1],headers={'User-Agent':'car-care-photo-check/1.0'}),timeout=30).read())).convert('RGB')
        except Exception as e:time.sleep(2*(i+1))
with ThreadPoolExecutor(6) as X:R=list(X.map(get,Q))
for s in range(0,len(Q),20):
    o=Image.new('RGB',(5*384,4*240),'#fff');d=ImageDraw.Draw(o)
    for n,(z,t) in enumerate(zip(Q[s:s+20],R[s:s+20])):
        x,y=n%5*384,n//5*240
        if t:t.thumbnail((380,216));o.paste(t,(x,y))
        d.text((x+3,y+218),z[0][:48],font=F,fill='#b00')
    o.save(f'tmp3d/c3b/{s//20:02d}.jpg',quality=82)
