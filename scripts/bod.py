import functools,json,urllib.request,urllib.parse,io,time,re,os,sys
from PIL import Image,ImageDraw,ImageFont
print=functools.partial(print,flush=True)
UA={'User-Agent':'car-care-photo-check/1.0 (https://github.com/Tai870223/car-care)'}
def get(u,n=4):
    er=''
    for i in range(n):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read()
        except Exception as e:time.sleep(4*(i+1));er=e
    print('fail',u[:140],er);return None
def api(**k):
    k.update(format='json',formatversion='2',action='query')
    for i in range(6):
        b=get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(k));j=json.loads(b) if b else {}
        if j and 'error' not in j:return j
        print('retry',(b or b'')[:120]);time.sleep(12+10*i)
    return {}
I,N=map(int,sys.argv[1].split('/'));Q=json.load(open('tmp3d/cand.json'))[I::N];SB=sys.argv[2] if len(sys.argv)>2 else '';Q=Q[int(SB[0])::int(SB[2])] if SB else Q;I=f'{I}{"abcdefgh"[int(SB[0])]}' if SB else I;OD=f'tmp3d/bod/{I}';os.makedirs(OD,exist_ok=True);F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',13);OUT=[]
BAD=re.compile(r'interior|dashboard|engine|\brear\b|wheel|badge|logo|cockpit|police|taxi|\bheck\b|innen|\bback\b|motor(?!s|show)|boot|trunk|seat(?!\b.*le)|crash|race|racing|rally|tuning|model car|toy|verso|arri[eè]re|kofferraum|polizei|detail|key|roof mechanism',re.I)
BW={'s':r'sedan|saloon|limousine|stufenheck|berlina|4-?t[üu]rer|four-door','h':r'hatch|sportback|five-door|5-?t[üu]rer|5-door|sport','t':r'three-door|3-?t[üu]rer|3-door','w':r'wagon|estate|touring|avant|kombi|combi|variant|\bsw\b|caravan|turnier|grandtour|sport ?combi|sports ?tourer|break|t-modell|tourer|shooting','c':r'coup','v':r'cabrio|convertible|roadster|spyder|spider|\bcc\b|gtc|500c|595c','f':r'gran coupe|sportback|fastback|hatch','g':r'targa|\brf\b|hardtop|roadster coupe'}
for i,(k,qs) in enumerate(Q):
    bd=k[-1];seen={}
    for q in qs:
        P=api(generator='search',gsrsearch=q+' filetype:bitmap',gsrnamespace='6',gsrlimit='30',prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth='330',iiextmetadatafilter='Artist|LicenseShortName')
        for p in sorted(P.get('query',{}).get('pages',[]),key=lambda p:p.get('index',99)):
            t=p['title'][5:];z=(p.get('imageinfo') or [{}])[0]
            if t in seen or not re.search(r'\.jpe?g$',t,re.I) or z.get('width',0)<900 or not 1.15<z['width']/max(1,z['height'])<2.6 or BAD.search(t):continue
            m=z.get('extmetadata',{});L=m.get('LicenseShortName',{}).get('value','')
            if not re.match(r'(CC0|CC BY|Public|CC-BY)',L):continue
            seen[t]=[t,z['url'],re.sub('<[^>]+>','',m.get('Artist',{}).get('value','')).strip()[:60],L,z.get('thumburl'),z['width'],(0 if re.search(BW.get(bd,'.'),t,re.I) else 10)+len(seen)*.35]
        time.sleep(3)
    C=sorted(seen.values(),key=lambda c:c[6])[:8];OUT.append([k,C]);im=Image.new('RGB',(8*240,182),'#fff');d=ImageDraw.Draw(im);d.rectangle((0,0,1920,17),fill='#123');d.text((6,0),f'{I}-{i} {k}  {len(seen)}',font=F,fill='#fff')
    for j,c in enumerate(C):
        b=get(c[4]) if c[4] else None
        if b:
            try:t=Image.open(io.BytesIO(b)).convert('RGB');t.thumbnail((236,146));im.paste(t,(j*240,18))
            except Exception as e:print(e)
        d.text((j*240+2,164),f'{j} {c[0][:33]}',font=F,fill='#b00');time.sleep(.12)
    im.save(f'{OD}/{i:03d}.jpg',quality=78);json.dump(OUT,open(f'{OD}/photo.json','w'),ensure_ascii=False);print(k,len(C))
json.dump(OUT,open(f'{OD}/photo.json','w'),ensure_ascii=False)
