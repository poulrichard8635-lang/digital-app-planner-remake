import json,os,shutil,re
from PIL import Image,ImageDraw
for d in ('sell/web','sell/buyer','sell/images'): os.makedirs(d,exist_ok=True)
h=open('index.html',encoding='utf-8').read()
shutil.copy('index.html','sell/buyer/Daybloom-computer.html')
def icon(n):
    im=Image.new('RGB',(n,n),'#4b3a72');d=ImageDraw.Draw(im);c=n/2;r=n*.14;o=n*.19
    import math
    for k in range(5):
        a=k*2*math.pi/5-math.pi/2;x,y=c+o*math.cos(a),c+o*math.sin(a);d.ellipse((x-r,y-r,x+r,y+r),fill='#fadce6')
    d.ellipse((c-r*.75,c-r*.75,c+r*.75,c+r*.75),fill='#f4c542');im.save(f'sell/web/icon-{n}.png')
for n in (180,192,512):icon(n)
extra='<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><meta name="theme-color" content="#4b3a72">'
w=h.replace('<style>',extra+'\n<style>',1).replace('</body>',"<script>if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js')</script></body>")
open('sell/web/index.html','w',encoding='utf-8').write(w)
json.dump({"name":"Daybloom Life Planner","short_name":"Daybloom","start_url":"./","display":"standalone","background_color":"#f4f6f1","theme_color":"#4b3a72","icons":[{"src":f"icon-{n}.png","sizes":f"{n}x{n}","type":"image/png"} for n in (192,512)]},open('sell/web/manifest.webmanifest','w'))
import hashlib;v=hashlib.md5(w.encode()).hexdigest()[:8]
open('sell/web/sw.js','w').write(f"""const C='daybloom-{v}',F=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(fetch(e.request).then(r=>{{if(r.ok&&e.request.method==='GET'){{const y=r.clone();caches.open(C).then(c=>c.put(e.request,y))}}return r}}).catch(()=>caches.match(e.request,{{ignoreSearch:true}}))));
""")
