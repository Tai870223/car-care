import json,sys,base64,io,time,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
from PIL import Image
n,of=int(sys.argv[1]),int(sys.argv[2])
L=json.load(open('t3/list.json'))[n::of];os.makedirs('t3/out',exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8123),functools.partial(H,directory='t3/app'));threading.Thread(target=sv.serve_forever,daemon=True).start()
JS='''async([m,hex])=>{const {tstage,tgoto,tstop,tint,grab,tb}=window.__t,t0=performance.now(),o={},say=()=>Math.round((performance.now()-t0)/100)/10;try{localStorage.clear();tb()&&tstop();const b=await tstage(m);o.t1=say();if(!b){o.why='量不到（背景退不掉或中斷）';return o}
 if(!b.P){o.why='不像立著的車';o.raw=await grab(b.a);return o}o.g=b.det?.g.length||0;o.l=b.det?.l?.length||0;if(o.g)tint(b.a,b.det.l,b.det.g,hex,b.det.e);const A=[];for(const r of[0,Math.PI]){await tgoto(b,b.P.z+r);await new Promise(r=>setTimeout(r,1500));A.push(await grab(b.a))}o.a=A;o.ok=1;return o}catch(e){o.why=String(e&&e.message||e);o.net=e&&(e.net?1:e.slow?2:0);return o}finally{o.t=say();try{tstop()}catch{}}}'''
R={}
def one(pg,m):
    return pg.evaluate(JS,[m,'#b3122a'])
with sync_playwright() as p:
    br=None
    for i,(k,m) in enumerate(L):
        if i%6==0:
            if br:br.close()
            br=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl'])
        cx=br.new_context(viewport={'width':1100,'height':900},locale='zh-TW',service_workers='block');pg=cx.new_page();pg.set_default_timeout(200000)
        try:
            pg.add_init_script(path='t3/soft.js');pg.goto('http://127.0.0.1:8123/index.html');pg.wait_for_function('window.__t');pg.wait_for_timeout(600)
            th=threading.Timer(210,lambda:None);r=one(pg,m)
        except Exception as e:r={'why':'程式 '+str(e)[:160]}
        A=r.pop('a',None) or ([r.pop('raw')] if r.get('raw') else []);r.pop('raw',None)
        A=[z for z in A if z]
        if A:
            c=Image.new('RGB',(480*len(A),264),(226,228,231))
            for j,z in enumerate(A):
                im=Image.open(io.BytesIO(base64.b64decode(z.split(',',1)[1]))).convert('RGBA');im.thumbnail((480,264));c.paste(im,(480*j+(480-im.width)//2,(264-im.height)//2),im)
            c.save(f't3/out/{m[0]}.jpg',quality=80)
        R[k]=dict(r,u=m[0]);print(i,k,m[1][:30],{x:y for x,y in r.items()},flush=True);json.dump(R,open(f't3/out/r{n}.json','w'),ensure_ascii=False)
        cx.close()
        time.sleep(2)
    br.close()
