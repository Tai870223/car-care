import functools,json,urllib.request,urllib.parse,io,time,re,os
from PIL import Image,ImageDraw,ImageFont
print=functools.partial(print,flush=True)
UA={'User-Agent':'car-care-photo-check/1.0 (https://github.com/Tai870223/car-care)'}
def get(u,n=4):
    for i in range(n):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read()
        except Exception as e:
            time.sleep(3*(i+1));er=e
    print('fail',u[:140],er);return None
def api(**k):
    k.update(format='json',formatversion='2',action='query');
    for i in range(3):
        b=get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(k));j=json.loads(b) if b else {}
        if j and 'error' not in j:return j
        print('retry',(b or b'')[:160]);time.sleep(20*(i+1))
    return {}
Q=json.load(open('tmp3d/cand.json'));os.makedirs('tmp3d/sheets',exist_ok=True);F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',15);OUT=[]
for i,(k,qs) in enumerate(Q):
    seen={};
    for q in qs:
        if q.startswith('Category:'):P=api(generator='categorymembers',gcmtitle=q,gcmtype='file',gcmlimit='60',prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth='330',iiextmetadatafilter='Artist|LicenseShortName')
        else:P=api(generator='search',gsrsearch=q,gsrnamespace='6',gsrlimit='24',prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth='330',iiextmetadatafilter='Artist|LicenseShortName')
        for p in P.get('query',{}).get('pages',[]):
            t=p['title'][5:];z=(p.get('imageinfo') or [{}])[0]
            if not re.search(r'\.jpe?g$',t,re.I) or z.get('width',0)<900 or z['width']<z['height'] or re.search(r'interior|dashboard|engine|rear|wheel|badge|logo|cockpit|police|taxi|heck',t,re.I):continue
            m=z.get('extmetadata',{});seen[t]=[t,z['url'],re.sub('<[^>]+>','',m.get('Artist',{}).get('value','')).strip()[:60],m.get('LicenseShortName',{}).get('value',''),z.get('thumburl'),z['width']]
        time.sleep(6)
    C=list(seen.values())[:18];OUT.append([k,C]);W=6;R=max(1,(len(C)+W-1)//W);im=Image.new('RGB',(W*300,26+R*225),'#fff');d=ImageDraw.Draw(im);d.rectangle((0,0,W*300,25),fill='#123');d.text((6,2),f'{i} {k} {len(C)}',font=F,fill='#fff')
    for j,c in enumerate(C):
        b=get(c[4]) if c[4] else None;x,y=j%W*300,26+j//W*225
        if b:
            try:t=Image.open(io.BytesIO(b)).convert('RGB');t.thumbnail((294,200));im.paste(t,(x,y))
            except Exception as e:print(e)
        d.text((x+2,y+202),f'{j} {c[0][:38]}',font=F,fill='#b00');time.sleep(.15)
    im.save(f'tmp3d/sheets/{i:03d}.jpg',quality=80);print(k,len(C))
json.dump(OUT,open('tmp3d/photo.json','w'),ensure_ascii=False)
