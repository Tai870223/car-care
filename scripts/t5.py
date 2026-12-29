# 每個模型開一個新的瀏覽器（軟體算圖時，同一頁連開幾個會卡死），一台機器同時兩個
import json,sys,os,base64,time,signal
import multiprocessing;Process=multiprocessing.get_context('fork').Process
N,I,M=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);OD=f'tmp3d/{N}/';os.makedirs(OD,exist_ok=True)
JS='window.__w=208;'+open('scripts/t5.js').read().replace('[0,1].map','[0].map').replace('window.__rq=()=>{','window.__rq=()=>{return 0;');U='https://tai870223.github.io/car-care/'
def fix(r):
    z=r.fetch();b=z.text()
    for a,c in(('hot?.ready?hot.ready(boot)','window.__e=s=>eval(s);hot?.ready?hot.ready(boot)'),('setTimeout(r,1500)','setTimeout(r,90000)'),('performance.now()-t0>6000','performance.now()-t0>90000'),('setTimeout(net,25000)','setTimeout(net,90000)'),('j<34&&c<2','j<400&&c<2'),('{slow:1})),75000)','{slow:1})),600000)')):
        assert a in b,a;b=b.replace(a,c)
    r.fulfill(response=z,body=b)
def one(x):
    from playwright.sync_api import sync_playwright
    os.setsid();u=x[0]
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chromium',headless=False,args=['--use-angle=gl','--ignore-gpu-blocklist','--enable-gpu','--disable-dev-shm-usage'])
        g=b.new_context(viewport={'width':700,'height':420},service_workers='block',locale='zh-TW').new_page();g.route(U,fix);g.goto(U);g.wait_for_timeout(3000);g.evaluate('L=>{window.__L=L}',[x[:5] if len(x)>4 else x]);g.evaluate('s=>{(0,eval)(s)}',JS)
        while 1:
            g.wait_for_timeout(1500)
            r=g.evaluate("u=>{const r=window.__R[u];return r?.done?r:null}",u)
            if r:break
        for i,s in enumerate(r.pop('im',[])):
            if s:open(f'{OD}{u[:8]}_{i}.jpg','wb').write(base64.b64decode(s.split(',')[1]))
        json.dump({u:r},open(f'{OD}r_{u[:8]}.json','w'),ensure_ascii=False);b.close()
L=json.load(open(f'tmp3d/{N}.json'));L=[x for x in L[I::M] if not os.path.exists(f'{OD}{x[0][:8]}_2.jpg')];q=[(x,0) for x in L];run=[];print(len(q))
T=int(os.environ.get('LIM','360'))
while q or run:
    while q and len(run)<int(os.environ.get('PAR','2')):
        x,t=q.pop(0);p=Process(target=one,args=(x,));p.start();run.append((p,x,t,time.time()))
    time.sleep(1)
    for z in run[:]:
        p,x,t,s=z;el=time.time()-s
        if p.is_alive() and el<T:continue
        ok=os.path.exists(f'{OD}r_{x[0][:8]}.json')
        if p.is_alive():
            try:os.killpg(p.pid,signal.SIGKILL)
            except Exception:p.kill()
        p.join(5);run.remove(z);print(x[0][:8],x[1],x[3],'好' if ok else '沒成功',round(el),flush=True)
        if not ok and t<int(os.environ.get('RT','1')):q.append((x,t+1))
