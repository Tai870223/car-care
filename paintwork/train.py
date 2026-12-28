"""車漆範圍模型：從公眾領域（CC0）的「Car Parts」標註資料學會分辨 車漆／車窗車燈輪子等／背景。"""
import glob,json,os,sys,time,random,zipfile,numpy as np,cv2,torch,torch.nn as nn,torch.nn.functional as F
import segmentation_models_pytorch as smp
random.seed(7);np.random.seed(7);torch.manual_seed(7);torch.set_num_threads(os.cpu_count())
PAINT={'quarter-panel','trunk','front-door','back-door','rocker-panel','hood','fender','front-bumper','back-bumper','mirror','roof'}
OTHER={'front-wheel','back-wheel','back-window','front-window','windshield','back-windshield','grille','headlight','tail-light','license-plate'}
T0=time.time();LIM=float(os.environ.get('HOURS','3.6'))*3600
os.makedirs('/tmp/p',exist_ok=True);z=zipfile.ZipFile('/tmp/hitl.zip');names=z.namelist();ann=[n for n in names if n.endswith('.json') and '/ann/' in n];S=set(names);X=[];seen={}
for n in ann:
    i=n.replace('/ann/','/img/')[:-5]
    if i not in S:continue
    a=json.loads(z.read(n))
    if not any(o['classTitle'].lower().replace(' ','-') in PAINT for o in a['objects']):continue
    im=cv2.imdecode(np.frombuffer(z.read(i),np.uint8),1)
    if im is None:continue
    h,w=im.shape[:2];H,W=a['size']['height'],a['size']['width'];k=min(1,900/max(h,w));im=cv2.resize(im,(round(w*k),round(h*k)),interpolation=cv2.INTER_AREA);m=np.zeros(im.shape[:2],np.uint8);sx,sy=im.shape[1]/W,im.shape[0]/H
    for rnd in(0,1):
        for o in a['objects']:
            c=o['classTitle'].lower().replace(' ','-');seen[c]=seen.get(c,0)+1;v=1 if c in PAINT else 2 if c in OTHER else 0
            if not v or(v==2)!=rnd or 'points' not in o:continue
            P=[np.round(np.array(q,np.float32)*[sx,sy]).astype(np.int32) for q in[o['points']['exterior']]+o['points'].get('interior',[]) if len(q)>2]
            if P:
                q=np.zeros_like(m);cv2.fillPoly(q,P,1);m[q>0]=v
    if (m>0).mean()<.04:continue
    X.append((im,m,os.path.basename(i)))
print('張數',len(X),'類別',seen,flush=True);assert len(X)>300;random.shuffle(X);nv=70;V,T=X[:nv],X[nv:]
S0=448;MEAN=np.array([.406,.456,.485],np.float32);STD=np.array([.225,.224,.229],np.float32)
def aug(im,m):
    h,w=m.shape;ys,xs=np.where(m>0);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max();cw,ch=x1-x0+1,y1-y0+1
    if random.random()<.55:   # 去背照片的樣子：背景換成單色
        o=cv2.dilate((cv2.morphologyEx((m>0).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((int(cw*.05)|1,)*2,np.uint8))),np.ones((5,5),np.uint8));b=cv2.GaussianBlur(o.astype(np.float32),(0,0),1.2)[...,None];im=(im*b+(1-b)*np.array([random.choice([0,60,128,150,200,235,255])]*3)).astype(np.uint8)
    p=random.uniform(.02,.3);s=max(cw,ch)*(1+p)*random.choice([1,1,1,.7]);cx=(x0+x1)/2+random.uniform(-.12,.12)*s;cy=(y0+y1)/2+random.uniform(-.12,.12)*s;k=S0/s;ang=random.uniform(-6,6);M=cv2.getRotationMatrix2D((cx,cy),ang,k);M[:,2]+=[S0/2-cx,S0/2-cy]
    if random.random()<.5:M=np.array([[-1,0,S0-1],[0,1,0]],np.float64)@np.vstack([M,[0,0,1]])
    g=random.choice([0,128,150,255]);im=cv2.warpAffine(im,M,(S0,S0),flags=cv2.INTER_AREA if k<1 else cv2.INTER_LINEAR,borderValue=(g,g,g));m=cv2.warpAffine(m,M,(S0,S0),flags=cv2.INTER_NEAREST)
    f=im.astype(np.float32)/255
    if random.random()<.75:   # 換車色：學的是形狀，不是顏色
        hsv=cv2.cvtColor(f,cv2.COLOR_BGR2HSV);hsv[...,0]=(hsv[...,0]+random.uniform(0,360))%360;hsv[...,1]=np.clip(hsv[...,1]*random.uniform(.1,1.6),0,1);f=cv2.cvtColor(hsv,cv2.COLOR_HSV2BGR)
    f=np.clip((f-.5)*random.uniform(.7,1.35)+.5+random.uniform(-.15,.15),0,1)**random.uniform(.7,1.45)
    if random.random()<.2:f=cv2.GaussianBlur(f,(0,0),random.uniform(.5,1.4))
    return ((f-MEAN)/STD).transpose(2,0,1)[::-1].copy(),m.astype(np.int64)
def fit(im,m=None,S=S0):
    h,w=im.shape[:2];k=S/max(h,w);a,b=round(h*k),round(w*k);o=np.full((S,S,3),150,np.uint8);o[(S-a)//2:(S-a)//2+a,(S-b)//2:(S-b)//2+b]=cv2.resize(im,(b,a),interpolation=cv2.INTER_AREA);t=None
    if m is not None:t=np.zeros((S,S),np.uint8);t[(S-a)//2:(S-a)//2+a,(S-b)//2:(S-b)//2+b]=cv2.resize(m,(b,a),interpolation=cv2.INTER_NEAREST)
    return o,t
norm=lambda o:((o.astype(np.float32)/255-MEAN)/STD).transpose(2,0,1)[::-1].copy()
net=smp.Unet('resnet34',encoder_weights='imagenet',classes=3,decoder_channels=(192,96,64,40,24)).to(memory_format=torch.channels_last)
E=[p for p in net.encoder.parameters()];R=[p for n,p in net.named_parameters() if not n.startswith('encoder.')];BS=8;EP=int(os.environ.get('EP','18'));N=len(T)//BS*EP
opt=torch.optim.AdamW([{'params':E,'lr':1.6e-4},{'params':R,'lr':1.2e-3}],weight_decay=1e-2);sch=torch.optim.lr_scheduler.OneCycleLR(opt,[2e-4,1.5e-3],total_steps=N+1,pct_start=.15)
dice=smp.losses.DiceLoss('multiclass');W=torch.tensor([1.,1.2,1.4])
def val(show=0):
    net.eval();I=np.zeros(3);U=np.zeros(3);rows=[]
    with torch.no_grad():
        for j,(im,m,_) in enumerate(V):
            o,t=fit(im,m);p=net(torch.from_numpy(norm(o))[None]).softmax(1)[0].numpy();q=p.argmax(0)
            for c in range(3):I[c]+=((q==c)&(t==c)).sum();U[c]+=((q==c)|(t==c)).sum()
            if show and j<24:c=o.copy();c[q==1]=c[q==1]*.4+np.array([40,40,255])*.6;c[q==2]=c[q==2]*.5+np.array([255,200,0])*.5;rows.append(np.hstack([o,c]))
    net.train()
    if show:cv2.imwrite('paintwork/val.jpg',cv2.resize(np.vstack([np.hstack(rows[i:i+4]) for i in range(0,len(rows)//4*4,4)]),None,fx=.4,fy=.4,interpolation=cv2.INTER_AREA),[1,80])
    return (I/U).round(3)
class Out(nn.Module):
    def __init__(s,n):super().__init__();s.n=n
    def forward(s,x):return s.n(x).softmax(1)
def save():
    net.eval();torch.onnx.export(Out(net),torch.zeros(1,3,512,512),'/tmp/p/paint.onnx',input_names=['x'],output_names=['y'],dynamic_axes={'x':{0:'n',2:'h',3:'w'},'y':{0:'n',2:'h',3:'w'}},opset_version=17,dynamo=False);net.train()
    import onnx;from onnxconverter_common import float16
    onnx.save(float16.convert_float_to_float16(onnx.load('/tmp/p/paint.onnx'),keep_io_types=True),'paintwork/paint.onnx');print('模型',os.path.getsize('paintwork/paint.onnx')//1000000,'MB',flush=True)
from concurrent.futures import ThreadPoolExecutor
cv2.setNumThreads(1);step=0;net.train();stop=0
with ThreadPoolExecutor(3) as ex:
    for ep in range(EP):
        random.shuffle(T);tot=0;Q=[]
        for i in range(0,len(T)//BS*BS,BS):Q.append(T[i:i+BS])
        pend=[]
        def load(b):
            r=[aug(im,m) for im,m,_ in b];return torch.from_numpy(np.stack([x[0] for x in r])),torch.from_numpy(np.stack([x[1] for x in r]))
        it=iter(Q)
        for _ in range(3):
            b=next(it,None)
            if b:pend.append(ex.submit(load,b))
        while pend:
            x,y=pend.pop(0).result();b=next(it,None)
            if b:pend.append(ex.submit(load,b))
            p=net(x.to(memory_format=torch.channels_last));l=F.cross_entropy(p,y,W)+dice(p,y);opt.zero_grad();l.backward();opt.step();sch.step();tot+=l.item();step+=1
            if step==20:print('每批',round((time.time()-T0)/20,1),'秒（含準備）',flush=True)
        print(f'第{ep+1}輪 損失{tot/len(Q):.3f} 驗證(背景,車漆,其他){val(ep%4==3 or ep==EP-1)} {(time.time()-T0)/60:.0f}分',flush=True)
        if ep%4==3 or ep==EP-1:
            save();os.system('git add paintwork; git commit -q -m "模型進度 [skip ci]"; git pull -q --rebase origin workpaint; git push -q origin HEAD:workpaint')
        if time.time()-T0+(time.time()-T0)/(ep+1)>LIM:save();print('時間到',flush=True);break
