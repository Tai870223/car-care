"""一次性：重找照片。維基共享資源的搜尋＋分類，再用 Openverse（Flickr 的創用 CC），先用偵測模型濾掉車子太小、被切到、旁邊有別台車的"""
import functools,json,urllib.request,urllib.parse,io,time,re,os,sys
sys.path.insert(0,'scripts')
import numpy as np,cv2,cut
from PIL import Image,ImageDraw,ImageFont
print=functools.partial(print,flush=True);UA={'User-Agent':'car-care-photo-check/1.0 (https://github.com/Tai870223/car-care)'}
def get(u,n=4,q=0):
    for i in range(n):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read()
        except urllib.error.HTTPError as e:
            er=e
            if e.code in(400,401,404):return None
            time.sleep(min(60,int(e.headers.get('Retry-After') or 5)))
        except Exception as e:er=e;time.sleep(4*(i+1))
    q or print('fail',u[:140],er);return None
def api(**k):
    k.update(format='json',formatversion='2',action='query')
    for i in range(5):
        b=get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(k));j=json.loads(b) if b else {}
        if j and 'error' not in j:return j
        time.sleep(8+8*i)
    return {}
I,N=map(int,sys.argv[1].split('/'));Q=json.load(open(os.environ.get('PH','tmp3d/ph2.json')))[I::N];OD=os.environ.get('OD','tmp3d/ph2')+f'/{I}';os.makedirs(OD,exist_ok=True);F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',13);OUT=[]
BAD=re.compile(r'interior|dashboard|engine|\brear|wheel|badge|logo|cockpit|police|taxi|\bheck\b|heckansicht|innen|\bback\b|motor(?!s|show| co| show)|\bboot\b|trunk|crash|race\b|racing|rally|tuning|tuned|model car|toy(?!ota)|verso|arri[eè]re|kofferraum|polizei|detail|\bkey\b|mechanism|sketch|concept|seitenansicht|chassis|ambulance|wreck|accident|abandon|scrap|limo\b|hearse|_r_\d|\br\.jpg',re.I)
BW={'s':r'sedan|saloon|limousine|stufenheck|four-door|4-door','h':r'hatch|sportback|five-door|5-door','t':r'three-door|3-door','w':r'wagon|estate|touring|avant|kombi|variant|\bsw\b|turnier|grandtour|combi|tourer|break|t-modell|shooting','c':r'coup','v':r'cabrio|convertible|roadster|spyder|spider|\bcc\b','f':r'gran coupe|sportback|fastback','g':r'targa|\brf\b|hardtop'}
y=cut.session(cut.model(cut.YOLO));fx=cut.Fix.__new__(cut.Fix);G,T=[],[]
for st in(8,16,32):
    n=640//st;a,b=np.meshgrid(np.arange(n),np.arange(n));G.append(np.stack([a,b],2).reshape(-1,2));T.append(np.full((n*n,1),st))
G=np.concatenate(G);T=np.concatenate(T)
def det(im):
    h,w=im.shape[:2];r=min(640/w,640/h);p=np.full((640,640,3),114,np.uint8);q=cv2.resize(im,(int(w*r),int(h*r)));p[:q.shape[0],:q.shape[1]]=q
    o=y.run(None,{y.get_inputs()[0].name:p.transpose(2,0,1)[None].astype(np.float32)})[0][0];xy=(o[:,:2]+G)*T;wh=np.exp(o[:,2:4])*T;S=(o[:,4:5]*o[:,5:]);b=np.concatenate([xy-wh/2,xy+wh/2],1)/r;R=[]
    for c,t in(((2,5,7),.35),((0,),.4)):
        s=S[:,c].max(1);k=s>t;B,v=b[k],s[k];j=cv2.dnn.NMSBoxes([[float(z[0]),float(z[1]),float(z[2]-z[0]),float(z[3]-z[1])] for z in B],v.tolist(),t,.5) if len(B) else [];R.append([B[t2] for t2 in np.array(j).flatten().astype(int)])
    return R
def qual(im):
    h,w=im.shape[:2];C,P=det(im)
    if not C:return -9
    A=lambda z:(z[2]-z[0])*(z[3]-z[1])/(w*h);C.sort(key=lambda z:-A(z));m=C[0];a=A(m);ov=lambda z:max(0,min(m[2],z[2])-max(m[0],z[0]))*max(0,min(m[3],z[3])-max(m[1],z[1]))/(w*h)
    s=min(a,.6)*4-(a<.18)*3;s-=sum(min(ov(z)*14,1.6) for z in C[1:])+sum(min(ov(z)*18,1.6) for z in P);s-=1.3*(m[0]<w*.006)+1.3*(m[2]>w*.994)+1*(m[1]<h*.006)+1*(m[3]>h*.994)
    r=(m[2]-m[0])/(m[3]-m[1]);s+=.9 if 1.45<r<2.45 else -.6*(r<1.3)-.3;return round(float(s),2)
ov_left=int(os.environ.get('OV','180'))
for i,z in enumerate(Q):
    k,bd,(y1,y2)=z['k'],z['bd'],z['y'];seen={}
    def add(t,url,au,lic,th,w,h,src):
        if t in seen or w<800 or not 1.1<w/max(1,h)<2.7 or BAD.search(t):return
        if z.get('m') and not re.search(z['m'],t,re.I):return
        yr=[int(v) for v in re.findall(r'(?<!\d)(19[89]\d|20[0-3]\d)(?!\d)',t)][:1];s=0
        if yr:s+=1 if y1-1<=yr[0]<=y2+1 else -1.2
        if re.search(r'front|frontansicht|vorne|quarter',t,re.I):s+=1.2
        if bd:s+=1.5 if re.search(BW.get(bd,'.'),t,re.I) else -.3
        if w>=1600:s+=.3
        seen[t]=[t,url,au,lic,th,w,round(s-len(seen)*.012,2),src]
    def com(P,src):
        for p in P.get('query',{}).get('pages',[]):
            t=p['title'][5:];e=(p.get('imageinfo') or [{}])[0];m=e.get('extmetadata',{});L=m.get('LicenseShortName',{}).get('value','')
            if re.search(r'\.jpe?g$',t,re.I) and re.match(r'(CC0|CC BY|Public|CC-BY|Attribution)',L) and e.get('url') and z['cur'].split('/')[-1]!=e['url'].split('?')[0].split('/')[-1]:add(t,e['url'].split('?')[0],re.sub('<[^>]+>','',m.get('Artist',{}).get('value','')).strip()[:60],L,(e.get('thumburl') or '').split('?')[0],e.get('width',0),e.get('height',1),src)
    IF=dict(prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth='500',iiextmetadatafilter='Artist|LicenseShortName')
    cats=[]
    for c in z['c'][:4]:
        r=api(list='search',srsearch=c,srnamespace='14',srlimit='6',srprop='')
        for s in r.get('query',{}).get('search',[]):
            t=s['title']
            if t not in cats and not BAD.search(t) and not re.search(r'race|police|by |concept|museum|in \w+$',t[9:],re.I):cats.append(t)
        time.sleep(.6)
    for c in cats[:7]:com(api(generator='categorymembers',gcmtitle=c,gcmtype='file',gcmlimit='50',**IF),'c');time.sleep(.8)
    for q in z['q']:com(api(generator='search',gsrsearch=q+' filetype:bitmap',gsrnamespace='6',gsrlimit='30',**IF),'s');time.sleep(1.2)
    for q in z['q'][:2]:
        if ov_left<=0:break
        b=get('https://api.openverse.org/v1/images/?'+urllib.parse.urlencode({'q':q,'license':'by,by-sa,by-nc,by-nc-sa,cc0,pdm','source':'flickr','page_size':'20'}),2);ov_left-=1
        if b is None:ov_left-=60;print('openverse 停');continue
        for m in json.loads(b).get('results',[]):
            u=m.get('url','')
            if re.match(r'https://(live|farm\d+)\.static\.?flickr\.com/.*_b\.jpg$',u) or 'staticflickr.com' in u:add(m.get('title') or m['id'],u,m.get('creator') or '','CC '+m.get('license','').upper()+' '+(m.get('license_version') or ''),re.sub(r'(_[a-z])?\.jpg$','_z.jpg',u),m.get('width') or 1024,m.get('height') or 680,'f')
        time.sleep(3.2)
    C=sorted(seen.values(),key=lambda c:-c[6])[:34];G2=[]
    for c in C:
        b=get(c[4],2,1) if c[4] else None;time.sleep(.1)
        if not b:continue
        im=cv2.imdecode(np.frombuffer(b,np.uint8),cv2.IMREAD_COLOR)
        if im is None:continue
        G2.append((c[6]+qual(im),c,im))
    G2.sort(key=lambda t:-t[0]);G2=G2[:12];OUT.append([k,[c+[round(s,2)] for s,c,_ in G2]]);o=Image.new('RGB',(12*160,137),'#fff');d=ImageDraw.Draw(o);d.rectangle((0,0,1920,17),fill='#123');d.text((6,0),f'{I}-{i} {k}  共 {len(seen)}  {cats[:4]}'[:200],font=F,fill='#fff')
    for j,(s,c,im) in enumerate(G2):
        t=Image.fromarray(im[:,:,::-1]);t.thumbnail((158,104));o.paste(t,(j*160,18));d.text((j*160+1,121),f'{j}{c[7]} {c[0][:19]}',font=F,fill='#b00')
    o.save(f'{OD}/{i:03d}.jpg',quality=80);json.dump(OUT,open(f'{OD}/photo.json','w'),ensure_ascii=False);print(i,k,len(seen),len(G2))
import glob
L=sorted(glob.glob(f'{OD}/[0-9][0-9][0-9].jpg'))
for p in range(0,len(L),12):
    g=[Image.open(x) for x in L[p:p+12]];o=Image.new('RGB',(1920,137*len(g)))
    for n,x in enumerate(g):o.paste(x,(0,137*n))
    o.save(f'{OD}/m{p//12}.jpg',quality=82)
for x in L:os.remove(x)
