"""找出去背車圖上哪裡是車漆，App 才能照車主選的顏色換色：cut/m/<名稱>.webp 是車漆範圍（白＝車漆），cut/tint.json 記原本的車色與明暗。
模型用公眾領域（CC0）的 Humans in the Loop「Car Parts」標註資料訓練；看不出車漆範圍的照片就不換色。"""
import json,os,sys,urllib.request
import numpy as np,cv2
MODEL='https://raw.githubusercontent.com/%s/paint-model/paint.onnx'%os.environ.get('GITHUB_REPOSITORY','Tai870223/car-care');VER=1
MEAN=np.array([.406,.456,.485],np.float32);STD=np.array([.225,.224,.229],np.float32)

def session(p):
    import onnxruntime as ort
    o=ort.SessionOptions();o.enable_cpu_mem_arena=False;return ort.InferenceSession(p,o,providers=['CPUExecutionProvider'])

def prob(s,im,S):
    """im：BGR；回傳 (背景,車漆,其他) 機率，和原圖同大小"""
    h,w=im.shape[:2];k=S/max(h,w)*.94;a,b=round(h*k),round(w*k);H=(a+63)//32*32;W=(b+63)//32*32;y,x=(H-a)//2,(W-b)//2
    o=np.full((H,W,3),150,np.uint8);o[y:y+a,x:x+b]=cv2.resize(im,(b,a),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_LINEAR);t=((o.astype(np.float32)/255-MEAN)/STD)[:,:,::-1].transpose(2,0,1)
    p=s.run(None,{'x':np.stack([t,t[:,:,::-1]]).astype(np.float32)})[0];q=(p[0]+p[1][:,:,::-1])/2
    return np.stack([cv2.resize(c[y:y+a,x:x+b],(w,h),interpolation=cv2.INTER_LINEAR) for c in q])

def guided(I,p,r,eps):
    B=lambda v:cv2.boxFilter(v,-1,(2*r+1,)*2,borderType=cv2.BORDER_REFLECT);mi,mp=B(I),B(p);a=(B(I*p)-mi*mp)/(B(I*I)-mi*mi+eps);b=mp-a*mi;return B(a)*I+B(b)

def paint(s,rgba):
    """回傳 (車漆範圍 0–255, [車色, 暗部, 中間, 亮部])，不行就回傳 (None, 原因)"""
    al=rgba[...,3].astype(np.float32)/255;f=rgba[...,:3].astype(np.float32);comp=(f*al[...,None]+150*(1-al[...,None])).astype(np.uint8);h,w=al.shape
    solid=np.clip((al-.93)/.06,0,1);P=(prob(s,comp,512)+prob(s,comp,736))/2;q=P[1]/np.maximum(P.sum(0),1e-6)
    g=cv2.cvtColor(comp,cv2.COLOR_BGR2GRAY).astype(np.float32)/255;r=max(3,w//160);m=guided(g,q,r,2e-3);m=np.clip((m-.34)/.34,0,1)*solid
    core=m>.85;car=(solid>.5).sum();n=core.sum()
    if n<car*.16:return None,'車漆太少'
    if n>car*.8:return None,'分不出車窗'
    unsure=float(((q>.3)&(q<.7)&(solid>.5)).sum()/car)
    if unsure>.16:return None,'範圍不確定'
    px=comp[core].astype(np.float32);Y=(.114*px[:,0]+.587*px[:,1]+.299*px[:,2])/255;lo,md,hi=np.percentile(Y,[8,50,95]);k=np.abs(Y-md)<max(.05,md*.2);c=np.median(px[k] if k.sum()>200 else px,0)
    # 模型沒把握、但顏色和車漆一樣又緊鄰車漆的（窗柱、門把、保險桿下緣）補進來
    lab=cv2.cvtColor(comp,cv2.COLOR_BGR2LAB).astype(np.float32);cl=cv2.cvtColor(np.uint8([[c]]),cv2.COLOR_BGR2LAB)[0,0].astype(np.float32);cr=float(np.hypot(*(cl[1:]-128)))
    if cr>22:
        ab=lab[...,1:]-128;u=(cl[1:]-128)/cr;along=ab@u;off=np.abs(ab@np.array([-u[1],u[0]]));like=np.clip((along/cr-.35)/.25,0,1)*np.clip(1.6-off/(cr*.4+6),0,1)
        near=cv2.dilate(m,np.ones((max(5,w//60)|1,)*2,np.uint8));m=np.maximum(m,cv2.GaussianBlur(like*near*np.clip((.7-P[2])/.2,0,1),(0,0),.8)*solid)
    elif md>.33:   # 白、銀、灰：窗柱、車頂這些模型沒把握、顏色又和車漆一樣的補進來。黑車不補，免得把輪胎和玻璃也算進去
        L=g;d=np.abs(comp.astype(np.float32)-c[None,None]).max(2)/255;ab=np.hypot(lab[...,1]-cl[1],lab[...,2]-cl[2]);like=np.clip((.2-d)/.07,0,1)*np.clip((16-ab)/7,0,1);near=cv2.dilate(m,np.ones((max(7,w//45)|1,)*2,np.uint8))
        add=like*np.clip((near-.4)/.4,0,1)*np.clip((.5-P[2])/.2,0,1)*solid;add=cv2.morphologyEx(add,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));m=np.maximum(m,cv2.GaussianBlur(add,(0,0),.8)*solid)
    return (m*255).round().astype(np.uint8),['#%02x%02x%02x'%tuple(int(round(v)) for v in c[::-1]),round(float(lo),3),round(float(md),3),round(float(hi),3)]

def main(lim=1e9):
    os.makedirs('cut/m',exist_ok=True);T=json.load(open('cut/tint.json')) if os.path.exists('cut/tint.json') else {};sp='cut/paint-state.json';S=json.load(open(sp)) if os.path.exists(sp) else {}
    if S.get('v')!=VER:S={'v':VER,'x':{}};T={}
    I=json.load(open('cut/index.json'));todo=[h for h in I if h not in T and h not in S['x']]
    for h in[h for h in T if h not in I]:
        T.pop(h)
        if os.path.exists(f'cut/m/{h}.webp'):os.remove(f'cut/m/{h}.webp')
    if os.environ.get('PAINT_PART'):i,n=map(int,os.environ['PAINT_PART'].split('/'));todo=todo[i::n]   # 第一次量大，分給幾台一起跑
    print('還沒處理',len(todo),flush=True)
    if todo:
        p=os.environ.get('PAINT_MODEL','/tmp/paint.onnx')
        if not os.path.exists(p):urllib.request.urlretrieve(MODEL,p)
        s=session(p)
        for n,h in enumerate(todo):
            if n>=lim:break
            im=cv2.imread(f'cut/{h}.webp',cv2.IMREAD_UNCHANGED)
            if im is None or im.shape[2]<4:S['x'][h]='讀不到';continue
            m,t=paint(s,im)
            if m is None:S['x'][h]=t;continue
            k=min(1,640/m.shape[1]);m=cv2.resize(m,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) if k<1 else m;cv2.imwrite(f'cut/m/{h}.webp',m,[cv2.IMWRITE_WEBP_QUALITY,60]);T[h]=t
    json.dump(dict(sorted(T.items())),open('cut/tint.json','w'),separators=(',',':'));json.dump(S,open(sp,'w'),ensure_ascii=False,separators=(',',':'));left=sum(1 for h in I if h not in T and h not in S['x']);print('可以換色',len(T),'不換色',len(S['x']),'還剩',left,'張',flush=True)
if __name__=='__main__':main(float(sys.argv[1]) if len(sys.argv)>1 else 1e9)
