import json,sys,time,base64,os
from playwright.sync_api import sync_playwright
I,N=map(int,sys.argv[1].split('/'));L=json.load(open('tmp3d/new3.json'));L=(L[:int(sys.argv[2])] if len(sys.argv)>2 else L)[I::N];O={};os.makedirs('tmp3d/v3',exist_ok=True)
U='https://tai870223.github.io/car-care/'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl'],channel=None)
    for u,k,n,mb,lic in L:
        c=b.new_context(viewport={'width':393,'height':852},device_scale_factor=1);g=c.new_page();msgs=[];g.on('console',lambda m:msgs.append(m.text[:120]) if m.type=='error' else None)
        g.goto(U+'oil.json');t0=time.time()
        g.evaluate("""([u,n])=>{localStorage.setItem('car-pop',new Date().toLocaleDateString('sv'));localStorage.setItem('car-care-v1',JSON.stringify({cars:{t1:{id:'t1',brand:'BMW',model:'5 系列',gen:'F10',variant:'520d（N47）',name:n,year:2012,eng:'n47',tr:'zf8',cls:'eu',odo:100000,odoDate:'2026-12-01',custom:[],ov:{},paint:'red',m3:[u,n,'x','CC Attribution',5]}},records:{}}))}""",[u,n]);g.goto(U);r={'k':k,'n':n,'st':'timeout'}
        if I==0 and not O:
            try:print(g.evaluate("(()=>{const c=document.createElement('canvas').getContext('webgl2');return c?c.getParameter(c.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL):'no webgl2'})()"))
            except Exception as e:print(e)
        pm=None;on=False
        while time.time()-t0<240:
            g.wait_for_timeout(1500)
            s=g.evaluate("""u=>({pm:JSON.parse(localStorage.getItem('car-pm2')||'{}')[u]||null,on:!!document.querySelector('.tt>canvas')?.closest('.on'),t:document.querySelector('#toast')?.textContent||'',m:document.querySelector('.tm')?.textContent||'',f:!!document.querySelector('.tbk iframe')})""",u)
            pm=s['pm'] or pm
            if s['t'] and '3D' in s['t']:r['toast']=s['t']
            if pm and s['on']:r['st']='ok';g.wait_for_timeout(9000);break
            if r.get('toast') and not s['f'] and time.time()-t0>12:r['st']='toast';break
        r['pm']=pm;r['sec']=round(time.time()-t0);r['err']=msgs[:4]
        try:
            d=g.evaluate("""()=>{const c=document.querySelector('.tt>canvas');if(!c||!c.width)return null;const k=document.createElement('canvas');k.width=320;k.height=176;const x=k.getContext('2d');x.fillStyle='#e8edf2';x.fillRect(0,0,320,176);x.drawImage(c,0,0,320,176);return k.toDataURL('image/jpeg',.82)}""")
            if d:open(f'tmp3d/v3/{u[:8]}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
            else:g.screenshot(path=f'tmp3d/v3/{u[:8]}.jpg',type='jpeg',quality=60)
        except Exception as e:r['err'].append(str(e)[:100])
        O[u]=r;print(u[:8],k,json.dumps({z:r.get(z) for z in('st','sec','toast','pm')},ensure_ascii=False)[:200],flush=True);json.dump(O,open(f'tmp3d/v3/r{I}.json','w'),ensure_ascii=False);c.close()
    b.close()
