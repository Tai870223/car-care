import json,sys,os,base64,time
from playwright.sync_api import sync_playwright
N,I,M=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);L=json.load(open(f'tmp3d/{N}.json'))[I::M];OD=f'tmp3d/{N}/';os.makedirs(OD,exist_ok=True)
if not L:sys.exit()
JS=open('scripts/t5.js').read();U='https://tai870223.github.io/car-care/'
def fix(r):
    z=r.fetch();b=z.text();n0=len(b)
    for a,c in(('hot?.ready?hot.ready(boot)','window.__e=s=>eval(s);hot?.ready?hot.ready(boot)'),('setTimeout(r,1500)','setTimeout(r,20000)'),('setTimeout(net,25000)','setTimeout(net,90000)'),('{slow:1})),75000)','{slow:1})),260000)')):
        assert a in b,a;b=b.replace(a,c)
    r.fulfill(response=z,body=b)
R={}
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',headless=False,args=['--use-angle=gl','--ignore-gpu-blocklist','--enable-gpu','--disable-dev-shm-usage'])
    left=L[:]
    for rnd in range(3):
        if not left:break
        c=b.new_context(viewport={'width':900,'height':700},service_workers='block',locale='zh-TW');g=c.new_page();g.route(U,fix);g.on('pageerror',lambda e:print('ERR',str(e)[:200]))
        g.goto(U);g.wait_for_timeout(4000);g.evaluate('L=>{window.__L=L}',left);g.evaluate('s=>{(0,eval)(s)}',JS);t=time.time();seen=0;last=time.time()
        while time.time()-t<2400:
            g.wait_for_timeout(5000)
            try:D=g.evaluate("()=>({f:window.__fin,r:Object.fromEntries(Object.entries(window.__R).filter(([u,r])=>r.done&&(!r.x||r.rq)&&!r.sent).map(([u,r])=>{r.sent=1;const z={...r};r.im=[];return[u,z]}))})")
            except Exception as e:print('頁面掛了',str(e)[:200]);break
            for u,r in D['r'].items():
                last=time.time()
                for i,s in enumerate(r.pop('im',[])):
                    if s:open(f'{OD}{u[:8]}_{i}.jpg','wb').write(base64.b64decode(s.split(',')[1]))
                R[u]=r;print(u[:8],r.get('k'),r.get('n'),r.get('t'),r.get('T'),'g',r.get('g'),r.get('x',''),flush=True);json.dump(R,open(f'{OD}r{I}.json','w'),ensure_ascii=False)
            if D['f'] or time.time()-last>600:break
        left=[x for x in L if x[0] not in R];c.close()
    b.close()
