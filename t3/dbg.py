import json,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
L=json.load(open('t3/list.json'));os.makedirs('t3/out',exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8123),functools.partial(H,directory='t3/app'));threading.Thread(target=sv.serve_forever,daemon=True).start()
O=[]
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl'])
    pg=br.new_context(viewport={'width':1100,'height':900},service_workers='block').new_page()
    pg.on('console',lambda m:O.append('C '+m.type+' '+m.text[:300]));pg.on('response',lambda r:O.append(f'R {r.status} {r.url[:140]}'));pg.on('requestfailed',lambda r:O.append(f'F {r.failure} {r.url[:140]}'));pg.on('pageerror',lambda e:O.append('E '+str(e)[:300]))
    pg.add_init_script(path='t3/soft.js');pg.goto('http://127.0.0.1:8123/index.html');pg.wait_for_function('window.__t');O.append('gl '+str(pg.evaluate("(()=>{const g=document.createElement('canvas').getContext('webgl2');return g?g.getParameter(g.VERSION):null})()")))
    try:O.append(str(pg.evaluate("m=>__t.tstage(m).then(async b=>b?JSON.stringify([!!b.P,b.det&&b.det.g.length,b.det&&b.det.l.length]):'null',e=>String(e)+e.net)",L[0][1])))
    except Exception as e:O.append(str(e)[:300])
    u='https://sketchfab.com/models/'+L[0][1][0]+'/embed?autostart=1'
    r=pg.goto(u);O.append(f'embed {r.status}');pg.wait_for_timeout(45000);pg.screenshot(path='t3/out/dbg.png')
    open('t3/out/dbg.txt','w').write('\n'.join(O))
