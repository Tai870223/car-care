"""一次性：用更準的去背模型（BiRefNet，MIT）再試一次，先抓出主車再去背"""
import json,sys,os,time
sys.path.insert(0,'scripts')
import numpy as np,cv2,cut
from PIL import Image,ImageDraw,ImageFont
i,n=map(int,sys.argv[1].split('/'));Q=json.load(open('tmp3d/bir.json'))[i::n];OD=f'tmp3d/bir/{i}';os.makedirs(OD,exist_ok=True)
B=cut.session(cut.model(cut.REL+'BiRefNet-general-epoch_244.onnx'));fix=cut.Fix(lambda u:cut.model(u));F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',13)
def cars(im):
    h,w=im.shape[:2];r=min(640/w,640/h);p=np.full((640,640,3),114,np.uint8);q=cv2.resize(im,(int(w*r),int(h*r)),interpolation=cv2.INTER_AREA);p[:q.shape[0],:q.shape[1]]=q
    o=fix.y.run(None,{fix.y.get_inputs()[0].name:p.transpose(2,0,1)[None].astype(np.float32)})[0][0];xy=(o[:,:2]+fix.G)*fix.T;wh=np.exp(o[:,2:4])*fix.T;S=(o[:,4:5]*o[:,5:])[:,(2,5,7)].max(1);b=np.concatenate([xy-wh/2,xy+wh/2],1)/r;k=S>.3;b,v=b[k],S[k]
    j=cv2.dnn.NMSBoxes([[float(z[0]),float(z[1]),float(z[2]-z[0]),float(z[3]-z[1])] for z in b],v.tolist(),.3,.5) if len(b) else []
    L=[b[t] for t in np.array(j).flatten().astype(int)];cx=lambda z:abs((z[0]+z[2])/2/w-.5)
    return sorted(L,key=lambda z:-(z[2]-z[0])*(z[3]-z[1])*(1-.5*cx(z)))
def mb(s,im):
    h,w=im.shape[:2];L=cars(im)
    if L:
        x0,y0,x1,y1=L[0];mx,my=(x1-x0)*.07,(y1-y0)*.09;x0,y0,x1,y1=int(max(0,x0-mx)),int(max(0,y0-my)),int(min(w,x1+mx)),int(min(h,y1+my))
    else:x0,y0,x1,y1=0,0,w,h
    c=im[y0:y1,x0:x1];x=cv2.resize(c,(1024,1024),interpolation=cv2.INTER_AREA)[:,:,::-1].astype(np.float32)/255;x=(x-np.array([.485,.456,.406],np.float32))/np.array([.229,.224,.225],np.float32)
    y=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze();y=1/(1+np.exp(-y)) if y.min()<-.01 or y.max()>1.01 else y
    a=np.zeros((h,w),np.float32);a[y0:y1,x0:x1]=cv2.resize(y.astype(np.float32),(x1-x0,y1-y0),interpolation=cv2.INTER_CUBIC).clip(0,1);return a
cut.matte=mb;R={};rows=[]
def lay(im,o,why,k):
    c=Image.new('RGB',(480,186),'#dfe6ee');d=ImageDraw.Draw(c);t=Image.fromarray(im[:,:,::-1]);t.thumbnail((236,164));c.paste(t,(0,0))
    if o is not None:
        t=Image.fromarray(cv2.cvtColor(o,cv2.COLOR_BGRA2RGBA));t.thumbnail((238,164));c.paste(t,(240,0),t)
    d.text((2,168),f'{k} {why if o is None else ""}'[:60],font=F,fill='#c00' if o is None else '#234');return c
for z,(k,u) in enumerate(Q):
    try:
        im=None
        for px in(1280,960,500):
            b=cut.fetch(u if u.startswith('http') else f'https://upload.wikimedia.org/wikipedia/commons/thumb/{u}/{px}px-{u.split("/")[-1]}')
            if b:im=cv2.imdecode(np.frombuffer(b,np.uint8),cv2.IMREAD_COLOR);break
        if im is None:R[k]=[u,'讀不到'];continue
        t=time.time();o,w=cut.cutout(B,im,900,fix);R[k]=[u,0 if o is not None else w];
        if o is not None:cv2.imwrite(f'{OD}/{cut.lh(u)}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,80])
        rows.append(lay(im,o,w,k));print(z,k,R[k][1],round(time.time()-t,1),flush=True)
    except Exception as e:R[k]=[u,'出錯 '+repr(e)[:80]];print(k,repr(e)[:200],flush=True)
    time.sleep(.3)
json.dump(R,open(f'{OD}/r.json','w'),ensure_ascii=False)
for p in range(0,len(rows),24):
    g=rows[p:p+24];s=Image.new('RGB',(480*4,186*-(-len(g)//4)),'#fff')
    for j,c in enumerate(g):s.paste(c,(j%4*480,j//4*186))
    s.save(f'{OD}/m{p//24}.jpg',quality=82)
