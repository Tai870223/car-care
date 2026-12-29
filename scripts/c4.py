import json,urllib.request,io,time,os,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw,ImageFont
N=sys.argv[1];Q=json.load(open(f'tmp3d/{N}.json'));os.makedirs(f'tmp3d/{N}',exist_ok=True);F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',12)
def get(u):
    for i in range(3):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'car-care-photo-check/1.0'}),timeout=30).read()
        except Exception as e:time.sleep(2*(i+1))
def row(g,w):
    def f(z):
        i,(k,C)=z;im=Image.new('RGB',(w*192,130),'#fff');d=ImageDraw.Draw(im);d.rectangle((0,0,w*192,15),fill='#123');d.text((6,0),f'{g}{i} {k}',font=F,fill='#fff')
        for j,c in enumerate(C):
            b=get(c[2]) if c[2] else None
            if b:
                try:t=Image.open(io.BytesIO(b)).convert('RGB');t.thumbnail((190,98));im.paste(t,(j*192,16))
                except Exception as e:print(e)
            d.text((j*192+2,114),f'{j} {c[1][:27]}',font=F,fill='#b00')
        return im
    return f
with ThreadPoolExecutor(8) as X:
    a=list(X.map(row('a',10),enumerate(Q['a'])));b=list(X.map(row('b',5),enumerate(Q['b'])))
P=a[:]
for i in range(0,len(b),2):
    o=Image.new('RGB',(1920,130),'#fff');o.paste(b[i],(0,0));i+1<len(b) and o.paste(b[i+1],(960,0));P.append(o)
for s in range(0,len(P),13):
    g=P[s:s+13];o=Image.new('RGB',(1920,130*len(g)))
    for n,im in enumerate(g):o.paste(im,(0,130*n))
    o.save(f'tmp3d/{N}/{s//13:02d}.jpg',quality=80)
print(len(P))
