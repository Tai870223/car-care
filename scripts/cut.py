"""把實車照片去背，做成像官網配車頁那樣的車圖：只留車子、清掉邊緣雜色、補上車底陰影。
照片都來自維基共享資源的自由授權作品；去背後的圖沿用原授權，作者與授權列在 cut/credits.json。
做不好的（車子被切到、旁邊黏著別的東西、輪廓不確定）就不用，App 會照舊顯示原照片。"""
import json,os,sys,time,urllib.request,urllib.error
import numpy as np,cv2
MODEL='https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx'   # ISNet（DIS），Apache-2.0
VER=1;UA='car-care/1.0 (personal maintenance app; https://github.com/%s)'%os.environ.get('GITHUB_REPOSITORY','car-care')

def lh(s):   # 和 App 裡的 lh() 一樣，用照片路徑算檔名
    h=2166136261
    for c in s.encode():h=((h^c)*16777619)&0xffffffff
    d='0123456789abcdefghijklmnopqrstuvwxyz';o=''
    while True:
        h,r=divmod(h,36);o=d[r]+o
        if not h:return o

def session(path,threads=0):
    import onnxruntime as ort
    o=ort.SessionOptions();o.intra_op_num_threads=threads;o.enable_cpu_mem_arena=False
    return ort.InferenceSession(path,o,providers=['CPUExecutionProvider'])

def matte(s,im):
    x=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA)[:,:,::-1].astype(np.float32)/255-.5
    y=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0,0];lo,hi=float(y.min()),float(y.max())
    return cv2.resize((y-lo)/max(hi-lo,1e-6),(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1)

def clean(a):
    """只留最大的一塊，拿掉半透明的殘影；回傳 (輪廓, 評分)"""
    h,w=a.shape;b=np.clip((a-.32)/.5,0,1);core=(a>.6).astype(np.uint8)
    core=cv2.morphologyEx(core,cv2.MORPH_OPEN,np.ones((max(3,w//170),)*2,np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(core)
    if n<2:return None,'找不到車'
    k=1+int(np.argmax(st[1:,4]));x,y,bw,bh,area=st[k];rest=int(st[1:,4].sum()-area)
    m=cv2.dilate((lab==k).astype(np.uint8),np.ones((max(5,w//110),)*2,np.uint8));b=b*m
    # 線狀凸出物（立牌、桿子、皮帶）用開運算切掉，只留跟車身連在一起的厚實部分
    s=max(5,int(bh*.045))|1;fat=cv2.morphologyEx((b>.5).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(s,s)));fat=cv2.dilate(fat,np.ones((max(3,int(bh*.03)),)*2,np.uint8));b=b*cv2.GaussianBlur(fat.astype(np.float32),(0,0),1)
    ys,xs=np.where(b>.5)
    if not len(xs):return None,'找不到車'
    x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;bw,bh=x1-x0,y1-y0;box=a[y0:y1,x0:x1]
    un=float((4*box*(1-box)).mean());fill=float((b[y0:y1,x0:x1]>.5).mean());r=bw/bh
    edge=lambda v:float((v>.5).mean())
    why=None
    if edge(b[:, :2].max(1))>.07 or edge(b[:, -2:].max(1))>.07 or edge(b[:2].max(0))>.05 or edge(b[-2:].max(0))>.05:why='車子被照片切到'
    elif bw<w*.42:why='車子太小'
    elif not 1.15<r<3.7:why='形狀不像整台車'
    elif not .5<fill<.93:why='形狀不像整台車'
    elif un>.085:why='輪廓不確定'
    elif rest>area*.12:why='旁邊還有別的東西'
    return (b,(x0,y0,x1,y1),round(un,3),round(fill,2)),why

def edgefix(im,b):
    """邊緣半透明處換成車身裡面的顏色，免得留下原背景的色邊"""
    core=(b>.97).astype(np.uint8);core=cv2.erode(core,np.ones((3,3),np.uint8));f=im.astype(np.float32);m=core.astype(np.float32);out=f.copy();done=core.copy()
    for s in(1.5,3,6,12):
        num=cv2.GaussianBlur(f*m[...,None],(0,0),s);den=cv2.GaussianBlur(m,(0,0),s);ok=(den>.02)&(done==0);out[ok]=num[ok]/den[ok][:,None];done[ok]=1
    return out

def shadow(b,box):
    """車底陰影：把最低的輪胎連成地面線，線與車底之間塗黑後柔化"""
    x0,y0,x1,y1=box;h,w=b.shape;m=b>.5;cols=np.arange(x0,x1);bot=np.array([np.max(np.where(m[:,x])[0]) if m[:,x].any() else -1 for x in cols]);pts=np.array([(x,y) for x,y in zip(cols,bot) if y>=0],np.int32)
    hull=cv2.convexHull(pts)[:,0];L=hull[np.argsort(hull[:,0])];low=[p for p in L if p[1]>=np.interp(p[0],[x0,x1-1],[bot[bot>=0][0],bot[bot>=0][-1]])-1];low=np.array(low);line=np.interp(cols,low[:,0],low[:,1])
    s=np.zeros((h,w),np.float32);H=y1-y0
    for x,yb,yl in zip(cols,bot,line):
        if yb>=0:s[max(0,min(yb,int(yl))-int(H*.10)):int(yl)+max(2,int(H*.012)),x]=1
    p=int(H*.06);s[:,:x0+p]*=np.clip((np.arange(x0+p)-x0+p*.2)/(p*1.2),0,1);s[:,x1-p:]*=np.clip((x1-np.arange(x1-p,w)+p*.2)/(p*1.2),0,1)
    near=cv2.GaussianBlur(s,(0,0),max(1.2,H*.012));far=cv2.GaussianBlur(s,(0,0),H*.055)
    return np.clip(near*.72+far*.55,0,.9)

def cutout(s,im,W=1000):
    h,w=im.shape[:2];a=matte(s,im);r,why=clean(a)
    if why:return None,why
    b,box,un,fill=r;pad=int((box[3]-box[1])*.16);side=int((box[2]-box[0])*.02)
    im=cv2.copyMakeBorder(im,pad,pad,pad,pad,cv2.BORDER_REPLICATE);b=cv2.copyMakeBorder(b,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=0);box=tuple(v+pad for v in box)
    f=edgefix(im,b);sh=shadow(b,box);al=b+sh*(1-b);rgb=f*(b/np.maximum(al,1e-4))[...,None]
    x0,y0,x1,y1=box;x0-=side;x1+=side;y0-=2;y1+=int((box[3]-box[1])*.09);o=np.dstack([np.clip(rgb,0,255),al*255])[max(0,y0):y1,max(0,x0):x1]
    k=min(1,W/o.shape[1]);pm=o.copy();pm[...,:3]*=pm[...,3:]/255
    if k<1:pm=cv2.resize(pm,(W,round(o.shape[0]*k)),interpolation=cv2.INTER_AREA)
    q=np.maximum(pm[...,3:],1e-3)/255;pm[...,:3]=np.clip(pm[...,:3]/q,0,255);return pm.round().astype(np.uint8),(un,fill)

def fetch(u):
    for n in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=40) as r:return r.read()
        except urllib.error.HTTPError as e:
            if e.code in(400,404,410):return None
            if e.code in(429,503) and n<3:time.sleep(min(120,int(e.headers.get('Retry-After') or 20)));continue
            raise
        except (urllib.error.URLError,TimeoutError):
            if n==3:raise
            time.sleep(5)

def main(root,minutes,limit=10**9):
    t0=time.time();C=os.path.join(root,'cut');os.makedirs(os.path.join(C,'s'),exist_ok=True)
    rd=lambda f,d:json.load(open(f,encoding='utf-8')) if os.path.exists(f) else d
    I=rd(f'{C}/index.json',{});S=rd(f'{C}/state.json',{});K=rd(f'{C}/credits.json',{});X=S.get('x',{}) if S.get('v')==VER else {};I=I if S.get('v')==VER else {}
    T={}
    for f in sorted(os.listdir(f'{root}/look')):
        if not f.endswith('.json') or f in('index.json','no.json'):continue
        for e in rd(f'{root}/look/{f}',{}).values():
            for z in e.get('p') or []:
                u=z[1].lstrip('!')
                if z[0]=='i' or u.startswith('http') or 'ND' in str(z[3]).upper().replace('-',' ').split():continue
                h=lh(u);
                if h not in T or z[0]=='f':T[h]=(z[0],u,z[2],z[3],z[1][0]=='!')
    for h in [h for h in I if h not in T]:   # 換掉或拿掉的照片，去背圖也一起清掉
        I.pop(h);K.pop(h,None)
        for p in(f'{C}/{h}.webp',f'{C}/s/{h}.webp'):os.path.exists(p) and os.remove(p)
    todo=sorted([h for h in T if h not in I and h not in X],key=lambda h:'fqsbr'.find(T[h][0]))[:limit];s=None;ok=bad=0
    def save():
        w=lambda n,o:open(f'{C}/{n}','w',encoding='utf-8').write(json.dumps(o,ensure_ascii=False,separators=(',',':'),sort_keys=True)+'\n')
        w('index.json',I);w('state.json',{'v':VER,'x':X});w('credits.json',K)
    try:
        for h in todo:
            if time.time()-t0>minutes*60:break
            v,u,au,lic,small=T[h];im=None
            for px in((500,) if small else (1280,960,500)):
                b=fetch(f'https://upload.wikimedia.org/wikipedia/commons/thumb/{u}/{px}px-{u.split("/")[-1]}')
                if b:im=cv2.imdecode(np.frombuffer(b,np.uint8),cv2.IMREAD_COLOR);break
            time.sleep(float(os.environ.get('CUT_WAIT','.4')))
            if im is None:X[h]='讀不到';bad+=1;continue
            if s is None:s=session(os.environ.get('CUT_MODEL') or model(root))
            try:o,i=cutout(s,im,1000 if v=='f' else 900)
            except Exception as e:o,i=None,'出錯 '+type(e).__name__
            if o is None:X[h]=i;bad+=1;continue
            cv2.imwrite(f'{C}/{h}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,80]);I[h]=round(o.shape[1]/o.shape[0],2);K[h]=[au,lic,u];ok+=1
            if v=='f':
                p=o.astype(np.float32);p[...,:3]*=p[...,3:]/255;p=cv2.resize(p,(360,round(o.shape[0]*360/o.shape[1])),interpolation=cv2.INTER_AREA);p[...,:3]=np.clip(p[...,:3]/np.maximum(p[...,3:]/255,1e-3),0,255);cv2.imwrite(f'{C}/s/{h}.webp',p.round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])
            if (ok+bad)%100==0:save();print(f'{ok+bad}/{len(todo)} 完成 {ok}、不用 {bad}',flush=True)
    except Exception as e:print('中斷，下次接著做：',type(e).__name__,e,flush=True)
    save();left=len(todo)-ok-bad;print(f'去背：這次完成 {ok} 張、不適合 {bad} 張，還剩 {left} 張。',flush=True);return left

def model(root):
    p=os.path.join(os.environ.get('RUNNER_TEMP') or '/tmp','isnet.onnx')
    if not os.path.exists(p):urllib.request.urlretrieve(MODEL,p+'.part');os.replace(p+'.part',p)
    return p

if __name__=='__main__':
    root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));left=main(root,float(sys.argv[1]) if len(sys.argv)>1 else 20)
    if os.environ.get('GITHUB_OUTPUT'):open(os.environ['GITHUB_OUTPUT'],'a').write(f'left={left}\n')
