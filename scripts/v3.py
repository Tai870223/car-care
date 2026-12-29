import json,time
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':640,'height':400});g.on('response',lambda r:print(r.status,r.request.resource_type,r.url[:110]) if 'sketchfab' in r.url and r.request.resource_type in('document','script','xhr','fetch') else None);g.on('console',lambda m:print('C',m.text[:160]))
    g.goto('https://tai870223.github.io/car-care/oil.json');g.set_content('<iframe id=f width=600 height=340 allow="autoplay" src="https://sketchfab.com/models/a72de3f3c1604409a7e6fc6be9854c9d/embed?autostart=1"></iframe>');g.wait_for_timeout(40000);import os;os.makedirs('tmp3d/v3',exist_ok=True);g.screenshot(path='tmp3d/v3/diag.png');b.close()
