"""一次性：只有車頭照片的車款，找同一台車的車尾、側面、內裝。先看檔名成對的，再用 CLIP 分辨角度"""
import functools,json,urllib.request,urllib.parse,io,time,re,os,sys,collections
import numpy as np
from PIL import Image,ImageDraw,ImageFont
print=functools.partial(print,flush=True);UA={'User-Agent':'car-care-photo-check/1.0 (https://github.com/Tai870223/car-care)'}
def get(u,n=4):
    for i in range(n):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read()
        except urllib.error.HTTPError as e:
            if e.code in(400,404):return None
            time.sleep(min(60,int(e.headers.get('Retry-After') or 6)))
        except Exception as e:time.sleep(4*(i+1))
def api(**k):
    k.update(format='json',formatversion='2',action='query')
    for i in range(6):
        b=get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(k));j=json.loads(b) if b else {}
        if j and 'error' not in j:return j
        time.sleep(8+8*i)
    return {}
I,N=map(int,sys.argv[1].split('/'));Q=json.load(open('tmp3d/pair.json'))[I::N];OD=f'tmp3d/pair/{I}';os.makedirs(OD,exist_ok=True);F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',12)
import torch,open_clip
M,_,PP=open_clip.create_model_and_transforms('ViT-B-32',pretrained='laion2b_s34b_b79k');M.eval();TK=open_clip.get_tokenizer('ViT-B-32')
TX={'f':['a photo of the front of a car','a front three-quarter view of a car showing headlights and grille'],'r':['a photo of the rear of a car','a rear three-quarter view of a car showing tail lights and trunk'],'s':['a side profile view of a car','a car seen exactly from the side'],'i':['the interior of a car with steering wheel and dashboard','car dashboard'],'x':['a close-up detail of a car part','a car engine bay','a car wheel','car seats','a crowd at a motor show']}
with torch.no_grad():
    KS=list(TX);TF=[]
    for k in KS:
        e=M.encode_text(TK(TX[k]));e/=e.norm(dim=-1,keepdim=True);TF.append(e)
def view(im):
    with torch.no_grad():
        e=M.encode_image(PP(im).unsqueeze(0));e/=e.norm();s=torch.tensor([float((e@t.T).max()) for t in TF]);p=(s*100).softmax(0)
    return KS[int(p.argmax())],float(p.max()),e[0].numpy()
VW=r'rear|front|heckansicht|frontansicht|hinten|vorne|seitenansicht|innenraum|innenansicht|interior|dashboard|cockpit|side|back|left|right|quarter|view'
ttl=lambda p:urllib.parse.unquote(p.split('/')[-1]).replace('_',' ')
def stem(t):
    t=re.sub(r'\.(jpe?g|png)$','',t,flags=re.I);t=re.sub(r'\(cropped\)|, wuppertal.*$','',t,flags=re.I);t=re.sub(r'\b('+VW+r')\b','§',t,flags=re.I);t=re.sub(r'[\s_,\-–()]*\(?\b0{0,2}\d{1,2}\)?\s*$','',t);return re.sub(r'[§\s,\-–()]+',' ',t).strip().lower()
CT={};FILES={}
for a in range(0,len(Q),40):
    g=Q[a:a+40];r=api(prop='categories',titles='|'.join('File:'+ttl(p) for _,p in g),clshow='!hidden',cllimit='500')
    nm={z['to']:z['from'] for z in r.get('query',{}).get('normalized',[])}
    for p in r.get('query',{}).get('pages',[]):CT[p['title'][5:]]=[c['title'] for c in p.get('categories',[])]
    time.sleep(1)
GEN=re.compile(r'license|taken|photograph|uploaded|\bin (germany|china|taiwan|australia|japan)|vehicles|cars|automobile|motor show|\b(white|black|silver|red|blue|gr[ae]y|green) |files|images|20\d\d-\d\d',re.I)
def files(c):
    if c in FILES:return FILES[c]
    L=[];k={}
    for _ in range(3):
        r=api(generator='categorymembers',gcmtitle=c,gcmtype='file',gcmlimit='100',prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth='330',iiextmetadatafilter='Artist|LicenseShortName',**k);L+=r.get('query',{}).get('pages',[]);k={x:y for x,y in r.get('continue',{}).items() if x!='continue'};time.sleep(.7)
        if not k:break
    FILES[c]=L;return L
OUT={};rows=[]
for n,(k,p) in enumerate(Q):
    t=ttl(p);S=stem(t);cs=[c for c in CT.get(t,[]) if not GEN.search(c[9:])][:4];A={};au=None
    for c in cs:
        for z in files(c):
            if not re.search(r'\.jpe?g$',z['title'],re.I):continue
            A[z['title'][5:]]=z
    me=A.get(t);ar=lambda z:re.sub('<[^>]+>','',(((z.get('imageinfo') or [{}])[0].get('extmetadata') or {}).get('Artist') or {}).get('value','')).strip()[:60]
    if not me:
        print(n,k,'自己不在分類裡',cs);continue
    au=ar(me);C=[]
    for u,z in A.items():
        if u==t or ar(z)!=au:continue
        s=stem(u)
        if s!=S:continue
        e=(z.get('imageinfo') or [{}])[0]
        if e.get('width',0)<800 or not re.match(r'(CC0|CC BY|Public|CC-BY|Attribution)',(e.get('extmetadata',{}).get('LicenseShortName',{}) or {}).get('value','')):continue
        C.append((u,z,e))
    if not C:print(n,k,'沒有成對的',S);continue
    C=C[:14];b=get(me['imageinfo'][0]['thumburl'].split('?')[0]);mi=Image.open(io.BytesIO(b)).convert('RGB') if b else None;best={}
    if mi is None:continue
    _,_,me_e=view(mi)
    for u,z,e in C:
        b=get(e['thumburl'].split('?')[0]);time.sleep(.1)
        if not b:continue
        try:im=Image.open(io.BytesIO(b)).convert('RGB')
        except Exception:continue
        v,c,em=view(im);w=None
        for q,x in(('r',r'rear|heckansicht|hinten|\bback\b'),('i',r'interior|innen|dashboard|cockpit'),('f',r'front|vorne')):
            if re.search(x,u,re.I):w=q;break
        if w and v!=w and not(w=='r' and v=='s'):v=w;c=.5
        if v in'fx' or c<.55 and not w:continue
        if e['width']<e['height']*1.05:continue
        sc=c+(.4 if w else 0)
        if v not in best or sc>best[v][0]:best[v]=(sc,u,e,im)
    if not best:continue
    OUT[k]={v:['/'.join(e['url'].split('?')[0].split('/')[-3:]),au,e['extmetadata']['LicenseShortName']['value'],round(s,2)] for v,(s,u,e,im) in best.items()}
    c=Image.new('RGB',(640,116),'#fff');d=ImageDraw.Draw(c);x=0
    for im in [mi]+[best[v][3] if v in best else None for v in'rsi']:
        if im:im=im.copy();im.thumbnail((158,100));c.paste(im,(x,0))
        x+=160
    d.text((2,101),k,font=F,fill='#c00');rows.append((k,c));print(n,k,list(best))
json.dump(OUT,open(f'{OD}/r.json','w'),ensure_ascii=False);json.dump([k for k,_ in rows],open(f'{OD}/o.json','w'),ensure_ascii=False)
for p in range(0,len(rows),42):
    g=rows[p:p+42];s=Image.new('RGB',(1920,116*-(-len(g)//3)),'#fff');d=ImageDraw.Draw(s)
    for j,(k,c) in enumerate(g):s.paste(c,(j%3*640,j//3*116));d.text((j%3*640+590,j//3*116+100),f'{I}.{p+j}',font=F,fill='#00c')
    s.save(f'{OD}/m{p//42}.jpg',quality=80)
print(len(OUT),'/',len(Q))
