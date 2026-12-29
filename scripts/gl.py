# 試哪種設定能讓 Actions 上的瀏覽器跑 WebGL
import sys,os
from playwright.sync_api import sync_playwright
os.makedirs('tmp3d/gl',exist_ok=True)
S={'a':dict(channel='chromium',headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']),
'b':dict(channel='chromium',headless=False,args=['--use-angle=gl','--ignore-gpu-blocklist','--enable-gpu']),
'c':dict(channel='chrome',headless=False,args=['--use-angle=gl','--ignore-gpu-blocklist']),
'd':dict(channel='chromium',headless=False,args=['--use-angle=vulkan','--enable-features=Vulkan','--ignore-gpu-blocklist'])}
U='https://sketchfab.com/models/a72de3f3c1604409a7e6fc6be9854c9d/embed?autostart=1'
with sync_playwright() as p:
    for k,o in S.items():
        try:
            b=p.chromium.launch(**o);g=b.new_page(viewport={'width':640,'height':400});g.on('console',lambda m:print('  C',m.text[:200]));g.goto('https://tai870223.github.io/car-care/oil.json')
            print(k,b.version,g.evaluate('''()=>{const r={};for(const n of['webgl','webgl2'])for(const f of[false,true]){const c=document.createElement('canvas').getContext(n,{failIfMajorPerformanceCaveat:f});if(!c){r[n+f]=null;continue}const e=c.getExtension('WEBGL_debug_renderer_info');r[n+f]=e&&c.getParameter(e.UNMASKED_RENDERER_WEBGL)}return JSON.stringify(r)}'''))
            g.set_content(f'<iframe id=f width=600 height=340 allow="autoplay" src="{U}"></iframe>');g.wait_for_timeout(45000);g.screenshot(path=f'tmp3d/gl/{k}.png');b.close()
        except Exception as e:print(k,'ERR',str(e)[:400])
