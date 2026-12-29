"""把實車照片去背，做成像官網配車頁那樣的車圖：只留車子、清掉邊緣雜色、補上車底陰影。
照片都來自維基共享資源的自由授權作品；去背後的圖沿用原授權，作者與授權列在 cut/credits.json。
做不好的（車子被切到、旁邊黏著別的東西、輪廓不確定）就不用，App 會照舊顯示原照片。"""
import json,os,sys,time,urllib.request,urllib.error
import numpy as np,cv2
REL='https://github.com/danielgatis/rembg/releases/download/v0.0.0/'
BIR=REL+'BiRefNet-general-epoch_244.onnx'                                                                       # BiRefNet，MIT：主力，分得出車子和旁邊的看板、行李架、別台車
MODEL=REL+'isnet-general-use.onnx'                                                                              # ISNet（DIS），Apache-2.0：主力做不好時再試
YOLO='https://github.com/Megvii-BaseDetection/YOLOX/releases/download/0.1.1rc0/yolox_s.onnx'                    # YOLOX，Apache-2.0
SAM=(REL+'vit_b-encoder-quant.onnx',REL+'vit_b-decoder-quant.onnx')                                             # Segment Anything，Apache-2.0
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

class Fix:
    """去背後還黏著後面的車或旁邊的人時，把那一塊描出來扣掉。車裡的駕駛被車身包住，不會動到"""
    def __init__(s,get):
        s.get=get;s.y=session(get(YOLO));s.e=None;G,T=[],[]
        for st in(8,16,32):
            n=640//st;x,y=np.meshgrid(np.arange(n),np.arange(n));G.append(np.stack([x,y],2).reshape(-1,2));T.append(np.full((n*n,1),st))
        s.G=np.concatenate(G);s.T=np.concatenate(T)
    def det(s,im):
        h,w=im.shape[:2];r=min(640/w,640/h);p=np.full((640,640,3),114,np.uint8);q=cv2.resize(im,(int(w*r),int(h*r)),interpolation=cv2.INTER_AREA);p[:q.shape[0],:q.shape[1]]=q
        o=s.y.run(None,{s.y.get_inputs()[0].name:p.transpose(2,0,1)[None].astype(np.float32)})[0][0];xy=(o[:,:2]+s.G)*s.T;wh=np.exp(o[:,2:4])*s.T;S=o[:,4:5]*o[:,5:];B=np.concatenate([xy-wh/2,xy+wh/2],1)/r;out=[]
        for cls,th in(((2,5,7),.35),((0,1,3),.3)):
            c=S[:,cls].max(1);k=c>th;b,v=B[k],c[k];i=cv2.dnn.NMSBoxes([[float(z[0]),float(z[1]),float(z[2]-z[0]),float(z[3]-z[1])] for z in b],v.tolist(),th,.5) if len(b) else [];out.append([b[j] for j in np.array(i).flatten().astype(int)])
        return out
    def main(s,im):
        """照片裡的主角：大、又靠近中間的那台"""
        h,w=im.shape[:2];c=s.det(im)[0];return max(c,key=lambda z:(z[2]-z[0])*(z[3]-z[1])*(1-.5*abs((z[0]+z[2])/2/w-.5))) if c else None
    def find(s,im):
        h,w=im.shape[:2];out=s.det(im)
        cars=sorted(out[0],key=lambda b:-(b[2]-b[0])*(b[3]-b[1]));A=(cars[0][2]-cars[0][0])*(cars[0][3]-cars[0][1]) if cars else w*h
        return [b for b in cars[1:] if (b[2]-b[0])*(b[3]-b[1])<A*.5]+out[1]
    def __call__(s,im,b):
        comp=(im*b[...,None]+150*(1-b[...,None])).astype(np.uint8);solid=b>.3;A=(b>.5).sum()
        X=[x for x in s.find(comp) if solid[max(0,int(x[1])):int(x[3]),max(0,int(x[0])):int(x[2])].sum()>A*.0008]
        if not X:return b,0
        if s.e is None:s.e=session(s.get(SAM[0]));s.d=session(s.get(SAM[1]))
        h,w=im.shape[:2];k=1024/max(h,w);q=cv2.resize(comp,(round(w*k),round(h*k)),interpolation=cv2.INTER_AREA)[:,:,::-1].astype(np.float32);q=(q-np.array([123.675,116.28,103.53],np.float32))/np.array([58.395,57.12,57.375],np.float32);p=np.zeros((1024,1024,3),np.float32);p[:q.shape[0],:q.shape[1]]=q
        e=s.e.run(None,{'x':p.transpose(2,0,1)[None]})[0];out=b.copy();n=0;air=cv2.dilate((b<.15).astype(np.uint8),np.ones((9,9),np.uint8))>0
        for x in X:
            _,iou,lo=s.d.run(None,{'image_embeddings':e,'point_coords':(np.array([x[:2],x[2:]],np.float32)*k)[None],'point_labels':np.array([[2,3]],np.float32),'mask_input':np.zeros((1,1,256,256),np.float32),'has_mask_input':np.zeros(1,np.float32),'orig_im_size':np.array([1024,1024],np.float32)})
            lo=lo.reshape(-1,256,256)[int(np.argmax(iou))];m=cv2.resize(cv2.resize(lo,(1024,1024),interpolation=cv2.INTER_CUBIC)[:round(h*k),:round(w*k)],(w,h))>0;z=m&solid;ar=z.sum()
            if not A*.0008<ar<A*.22:continue
            c=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8))>0
            if (air&c).sum()<c.sum()*.22:continue
            out*=1-cv2.GaussianBlur(cv2.dilate(z.astype(np.uint8),np.ones((max(5,w//140),)*2,np.uint8)).astype(np.float32),(0,0),1.2);n+=1
        return out,n

def matte(s,im):
    x=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA)[:,:,::-1].astype(np.float32)/255-.5
    y=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0,0];lo,hi=float(y.min()),float(y.max())
    return cv2.resize((y-lo)/max(hi-lo,1e-6),(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1)

def matte2(s,im,box=None):
    """BiRefNet：先框出主角那台車再去背，車子佔滿畫面，細節比較準"""
    h,w=im.shape[:2];x0,y0,x1,y1=0,0,w,h
    if box is not None:
        mx,my=(box[2]-box[0])*.07,(box[3]-box[1])*.09;x0,y0,x1,y1=int(max(0,box[0]-mx)),int(max(0,box[1]-my)),int(min(w,box[2]+mx)),int(min(h,box[3]+my))
    x=cv2.resize(im[y0:y1,x0:x1],(1024,1024),interpolation=cv2.INTER_AREA)[:,:,::-1].astype(np.float32)/255;x=(x-np.array([.485,.456,.406],np.float32))/np.array([.229,.224,.225],np.float32)
    y=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze();y=1/(1+np.exp(-y)) if y.min()<-.01 or y.max()>1.01 else y
    a=np.zeros((h,w),np.float32);a[y0:y1,x0:x1]=cv2.resize(y.astype(np.float32),(x1-x0,y1-y0),interpolation=cv2.INTER_CUBIC).clip(0,1);return a

def clean(a,b=None):
    """只留最大的一塊，拿掉半透明的殘影；回傳 (輪廓, 評分)"""
    h,w=a.shape;again=b is not None;b=b if again else np.clip((a-.32)/.5,0,1);core=(b>.56).astype(np.uint8)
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
    un=0. if again else float((4*box*(1-box)).mean());fill=float((b[y0:y1,x0:x1]>.5).mean());r=bw/bh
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

def cutout(s,im,W=1000,fix=None,a=None):
    h,w=im.shape[:2];a=matte(s,im) if a is None else a;r,why=clean(a)
    if why:return None,why
    b,box,un,fill=r
    if fix:
        q,n=fix(im,b)
        if n:
            r,why=clean(a,q)
            if why:return None,why
            b,box,un,fill=r
    pad=int((box[3]-box[1])*.16);side=int((box[2]-box[0])*.02)
    im=cv2.copyMakeBorder(im,pad,pad,pad,pad,cv2.BORDER_REPLICATE);b=cv2.copyMakeBorder(b,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=0);box=tuple(v+pad for v in box)
    f=edgefix(im,b);sh=shadow(b,box);al=b+sh*(1-b);rgb=f*(b/np.maximum(al,1e-4))[...,None]
    x0,y0,x1,y1=box;x0-=side;x1+=side;y0-=2;y1+=int((box[3]-box[1])*.09);o=np.dstack([np.clip(rgb,0,255),al*255])[max(0,y0):y1,max(0,x0):x1]
    k=min(1,W/o.shape[1]);pm=o.copy();pm[...,:3]*=pm[...,3:]/255
    if k<1:pm=cv2.resize(pm,(W,round(o.shape[0]*k)),interpolation=cv2.INTER_AREA)
    q=np.maximum(pm[...,3:],1e-3)/255;pm[...,:3]=np.clip(pm[...,:3]/q,0,255);return pm.round().astype(np.uint8),(un,fill)

def best(M,im,W,fix):
    """先用 BiRefNet，做不好才換 ISNet；都不行就說明原因"""
    o,i=cutout(None,im,W,fix or None,matte2(M(BIR),im,fix.main(im) if fix else None))
    if o is None:
        q,j=cutout(M(MODEL),im,W,fix or None)
        if q is not None:return q,j
    return o,i

def little(o):
    """清單用的小圖"""
    p=o.astype(np.float32);p[...,:3]*=p[...,3:]/255;p=cv2.resize(p,(360,round(o.shape[0]*360/o.shape[1])),interpolation=cv2.INTER_AREA);p[...,:3]=np.clip(p[...,:3]/np.maximum(p[...,3:]/255,1e-3),0,255);return p.round().astype(np.uint8)

def same(p,q):
    """兩張去背圖的輪廓像不像（0–1），差不多就留原來的，不用整批重存"""
    t=[]
    for o in(p,q):
        m=(o[...,3]>235).astype(np.uint8);y,x=np.where(m)
        if not len(x):return 0
        t.append((cv2.resize(m[y.min():y.max()+1,x.min():x.max()+1],(480,270),interpolation=cv2.INTER_AREA)>0,(x.max()-x.min()+1)/(y.max()-y.min()+1)))
    (a,r),(b,k)=t;return float((a&b).sum()/max(1,(a|b).sum()))*min(r/k,k/r)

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
            for z in (e.get('o') or [])+(e.get('p') or []):   # 車廠官方照片也去背；授權不准改作（ND）的除外
                u=z[1].lstrip('!')
                if z[0]=='i' or 'ND' in str(z[3]).upper().replace('-',' ').split():continue
                h=lh(u);
                if h not in T or z[0]=='f':T[h]=(z[0],u,z[2],z[3],z[1][0]=='!')
    for h in [h for h in I if h not in T]:   # 換掉或拿掉的照片，去背圖也一起清掉
        I.pop(h);K.pop(h,None)
        for p in(f'{C}/{h}.webp',f'{C}/s/{h}.webp'):os.path.exists(p) and os.remove(p)
    todo=sorted([h for h in T if h not in I and h not in X],key=lambda h:'fqsbr'.find(T[h][0]))[:limit];fix=None;ok=bad=0;SS={};M=lambda u:SS.get(u) or SS.setdefault(u,session(model(u)));N=set(S.get('n',[]));redo=[h for h in I if h not in N]
    def save():
        w=lambda n,o:open(f'{C}/{n}','w',encoding='utf-8').write(json.dumps(o,ensure_ascii=False,separators=(',',':'),sort_keys=True)+'\n')
        w('index.json',I);w('state.json',{'v':VER,'x':X,'n':sorted(N&set(I))});w('credits.json',K)
    try:
        for h in todo+redo:
            if time.time()-t0>minutes*60:break
            v,u,au,lic,small=T[h];im=None
            if fix is None:
                try:fix=Fix(lambda u:model(u))
                except Exception as e:fix=False;print('偵測模型沒有載入，先不修邊',e,flush=True)
            if h in I and not fix:continue
            if h in I:   # 之前做好的：看有沒有黏著別的東西，有才重做
                o=cv2.imread(f'{C}/{h}.webp',-1)
                if o is not None:
                    a=o[...,3:]/255.
                    if not fix.find((o[...,:3]*a+150*(1-a)).astype(np.uint8)):N.add(h);continue
            for px in((500,) if small else (1280,960,500)):
                b=fetch(u if u.startswith('http') else f'https://upload.wikimedia.org/wikipedia/commons/thumb/{u}/{px}px-{u.split("/")[-1]}')
                if b:im=cv2.imdecode(np.frombuffer(b,np.uint8),cv2.IMREAD_COLOR);break
            time.sleep(float(os.environ.get('CUT_WAIT','.4')))
            if im is None:X[h]='讀不到';bad+=1;continue
            try:o,i=best(M,im,1000 if v=='f' else 900,fix)
            except Exception as e:o,i=None,'出錯 '+type(e).__name__
            if o is None:
                X[h]=i;bad+=1
                if I.pop(h,None):
                    for p in(f'{C}/{h}.webp',f'{C}/s/{h}.webp'):os.path.exists(p) and os.remove(p)
                continue
            N.add(h)
            cv2.imwrite(f'{C}/{h}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,80]);q=round(o.shape[1]/o.shape[0],2);I[h]=q if I.get(h)!=q else round(q+.01,2);K[h]=[au,lic,u];ok+=1
            if v=='f':
                cv2.imwrite(f'{C}/s/{h}.webp',little(o),[cv2.IMWRITE_WEBP_QUALITY,82])
            if (ok+bad)%100==0:save();print(f'{ok+bad}/{len(todo)} 完成 {ok}、不用 {bad}',flush=True)
    except Exception as e:print('中斷，下次接著做：',type(e).__name__,e,flush=True)
    save();left=len([h for h in T if h not in I and h not in X])+len([h for h in I if h not in N]);print(f'去背：這次完成 {ok} 張、不適合 {bad} 張，還剩 {left} 張。',flush=True);return left

def again(root,out):
    """整批重做：CUT_PART=第幾份/共幾份。跟現在差不多的不動，變好的、以前做不出來的才存到 out"""
    i,n=map(int,os.environ['CUT_PART'].split('/'));rd=lambda f:json.load(open(f'{root}/{f}',encoding='utf-8'));I=rd('cut/index.json');X=rd('cut/state.json').get('x',{});T={};os.makedirs(out+'/s',exist_ok=True)
    for f in sorted(os.listdir(f'{root}/look')):
        if not f.endswith('.json') or f in('index.json','no.json'):continue
        for e in rd('look/'+f).values():
            for z in (e.get('o') or [])+(e.get('p') or []):
                if z[0]=='i' or 'ND' in str(z[3]).upper().replace('-',' ').split():continue
                h=lh(z[1].lstrip('!'))
                if h not in T or z[0]=='f':T[h]=(z[0],z[1].lstrip('!'),z[2],z[3],z[1][0]=='!')
    D=sorted(T)[i::n];D.sort(key=lambda h:(h in I,'fqsbr'.find(T[h][0])));SS={};M=lambda u:SS.get(u) or SS.setdefault(u,session(model(u)));fix=Fix(model);R={};t0=time.time();save=lambda:json.dump(R,open(f'{out}/r{i}.json','w'),ensure_ascii=False)
    for c,h in enumerate(D):
        if time.time()-t0>float(os.environ.get('CUT_MIN','300'))*60:break
        v,u,au,lic,small=T[h];im=None
        try:
            for px in((500,) if small else (1280,960,500)):
                b=fetch(u if u.startswith('http') else f'https://upload.wikimedia.org/wikipedia/commons/thumb/{u}/{px}px-{u.split("/")[-1]}')
                if b:im=cv2.imdecode(np.frombuffer(b,np.uint8),cv2.IMREAD_COLOR);break
            time.sleep(.3)
            if im is None:R[h]=[0,'讀不到'];continue
            o,w=best(M,im,1000 if v=='f' else 900,fix)
        except Exception as e:R[h]=[0,'出錯 '+type(e).__name__];continue
        old=cv2.imread(f'{root}/cut/{h}.webp',-1) if h in I else None
        if o is None:R[h]=[0,w];continue
        k=same(old,o) if old is not None and old.shape[2]==4 else 0;R[h]=[1 if k<.972 else 2,round(k,3),round(o.shape[1]/o.shape[0],2)]
        if k<.972:
            cv2.imwrite(f'{out}/{h}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,80])
            if v=='f':cv2.imwrite(f'{out}/s/{h}.webp',little(o),[cv2.IMWRITE_WEBP_QUALITY,82])
        if c%25==0:save();print(c,len(D),round(time.time()-t0),R[h],flush=True)
    save()

def merge(root,src):
    """把各份重做的結果併回 cut/；做不好的保留原來那張"""
    import glob,shutil
    C=root+'/cut';rd=lambda f:json.load(open(f'{C}/{f}',encoding='utf-8'));I,S,K=rd('index.json'),rd('state.json'),rd('credits.json');X=S.get('x',{});N=set(S.get('n',[]));P={};T={};TN=json.load(open(f'{C}/tint.json')) if os.path.exists(f'{C}/tint.json') else {};PS=json.load(open(f'{C}/paint-state.json')) if os.path.exists(f'{C}/paint-state.json') else {}
    for f in os.listdir(f'{root}/look'):
        if f.endswith('.json') and f not in('index.json','no.json'):
            for e in json.load(open(f'{root}/look/{f}',encoding='utf-8')).values():
                for z in (e.get('o') or [])+(e.get('p') or []):T[lh(z[1].lstrip('!'))]=(z[1].lstrip('!'),z[2],z[3])
    for f in glob.glob(src+'/**/r*.json',recursive=True):P.update(json.load(open(f)))
    F={os.path.basename(f)[:-5]:f for f in glob.glob(src+'/**/*.webp',recursive=True) if '/s/' not in f};G={os.path.basename(f)[:-5]:f for f in glob.glob(src+'/**/s/*.webp',recursive=True)};n=m=0
    for h,r in P.items():
        if h not in T:continue
        if r[0]==1 and h in F:
            shutil.copy(F[h],f'{C}/{h}.webp');G.get(h) and shutil.copy(G[h],f'{C}/s/{h}.webp');q=r[2];I[h]=q if I.get(h)!=q else round(q+.01,2);K[h]=[T[h][1],T[h][2],T[h][0]];X.pop(h,None);N.add(h);TN.pop(h,None);PS.get('x',{}).pop(h,None);n+=1
            if os.path.exists(f'{C}/m/{h}.webp'):os.remove(f'{C}/m/{h}.webp')
        elif r[0]==0 and h not in I:X[h]=r[1];m+=1
    w=lambda f,o:open(f'{C}/{f}','w',encoding='utf-8').write(json.dumps(o,ensure_ascii=False,separators=(',',':'),sort_keys=True)+'\n')
    w('index.json',I);w('state.json',{'v':VER,'x':X,'n':sorted(N&set(I))});w('credits.json',K);TN and w('tint.json',TN);PS and w('paint-state.json',PS);print('換新',n,'張，還是做不出來',m,'張')

def model(u):
    p=os.path.join(os.environ.get('RUNNER_TEMP') or '/tmp',u.split('/')[-1])
    if not os.path.exists(p):urllib.request.urlretrieve(u,p+'.part');os.replace(p+'.part',p)
    return p

if __name__=='__main__':
    root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if sys.argv[1:2]==['again']:again(root,sys.argv[2]);sys.exit()
    if sys.argv[1:2]==['merge']:merge(root,sys.argv[2]);sys.exit()
    left=main(root,float(sys.argv[1]) if len(sys.argv)>1 else 20)
    if os.environ.get('GITHUB_OUTPUT'):open(os.environ['GITHUB_OUTPUT'],'a').write(f'left={left}\n')
