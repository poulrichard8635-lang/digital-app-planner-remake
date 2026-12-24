const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
(async()=>{
const types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{let f=path.join('sell/web',q.url==='/'?'index.html':q.url);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]});r.end(fs.readFileSync(f))}).listen(8765);
const b=await chromium.launch();
/* offline check */
const c=await b.newContext();const p=await c.newPage();await p.goto('http://localhost:8765/');await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await c.setOffline(true);await p.reload();console.log('offline title:',await p.title(),(await p.locator('#app h1').count())>0);await c.close();
async function shot(route,w,h,theme){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,locale:'en-GB'});const p=await c.newPage();await p.goto('http://localhost:8765/');
 await p.evaluate(t=>{S.onboarded=true;S.theme=t;setMood({mood:3,energy:3,feel:['Calm','Hopeful']});S.meals[(new Date().getDay()+6)%7]='Veggie curry';save()},theme);
 await p.goto('http://localhost:8765/#'+route);await p.reload();await p.waitForTimeout(200);const s=(await p.screenshot()).toString('base64');await c.close();return 'data:image/png;base64,'+s}
const slide=async(name,bg,ink,title,sub,body)=>{const c=await b.newContext({viewport:{width:2000,height:1600}});const p=await c.newPage();
 await p.setContent(`<body style="margin:0;width:2000px;height:1600px;overflow:hidden;background:${bg};color:${ink};font-family:Georgia,serif;text-align:center"><div style="font-size:40px;padding-top:56px;font-weight:700">daybloom</div><div style="font-size:92px;margin-top:18px">${title}</div><div style="font:40px system-ui;margin-top:14px;opacity:.8">${sub}</div>${body}</body>`);
 await p.screenshot({path:'sell/images/'+name+'.jpg',quality:90,type:'jpeg'});await c.close()};
const lap=s=>`<img src="${s}" style="position:absolute;left:150px;top:420px;width:1700px;border-radius:24px;border:16px solid #2b2440;box-shadow:0 30px 60px #0004">`;
const ph=(s,x,y,w)=>`<img src="${s}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;border-radius:56px;border:14px solid #2b2440;box-shadow:0 30px 60px #0005">`;
const D=(r,t='light')=>shot(r,1280,860,t),M=(r,t='light')=>shot(r,390,800,t);
await slide('1-cover','#e9e1f8','#2b2440','Your whole life, gently planned','Day plan · goals · money · habits · mood · people',lap(await D('home'))+ph(await M('mind-mood'),1520,700,380));
await slide('2-day','#fbefc4','#2b2440','See your day at a glance','Drag tasks around, or let “Fill my day” place them',lap(await D('plan-day')));
await slide('3-money','#d6f0ea','#2b2440','Know your daily spending room','Accounts, bills, savings jars and debt payoff',lap(await D('money-overview')));
await slide('4-goals','#dcefdc','#2b2440','Watch your year bloom','Every milestone flowers when you reach it',lap(await D('goals-yearmap')));
await slide('5-phone','#fadce6','#2b2440','Fits your pocket too','Check in, capture a thought, tick a habit',ph(await M('home'),130,400,520)+ph(await M('mind-mood'),740,400,520)+ph(await M('wellness-habits'),1350,400,520));
await slide('6-dark','#15121f','#f1eefa','Light or dark','Whichever is kinder on your eyes',lap(await D('home','dark')));
await c.close?.();
/* buyer guide */
const pg=await b.newPage();
await pg.setContent(`<body style="font:14px/1.6 system-ui;color:#2b2440;margin:0"><h1 style="font-family:Georgia">Welcome to Daybloom</h1><p>Thank you for your order.</p>
<h2>Phone or tablet</h2><p>Open your private app link:</p><p style="border:2px dashed #d9566f;padding:14px;font-size:18px">[ PASTE YOUR APP LINK HERE ]</p>
<p><b>iPhone / iPad:</b> open it in Safari, tap Share, then Add to Home Screen.<br><b>Android:</b> open it in Chrome, tap the menu, then Add to Home screen or Install app.<br>Open the new icon and do your setup there.</p>
<h2>Computer</h2><p>Use the same link, or save Daybloom-computer.html somewhere permanent and open it in your browser. Always open it from the same place in the same browser.</p>
<h2>Your data</h2><p>Entries are saved on the device and browser you use. They do not sync between devices. Clearing browser data can erase them, so back up often: Settings (⚙), then Copy backup or Save backup file. To move or restore, paste the backup into the same box and tap Restore.</p>
<h2>Good to know</h2><p>Daybloom is an organisation tool. It is not medical, mental health or financial advice. Personal use only: please do not share or resell the link or files.</p></body>`);
await pg.pdf({path:'sell/buyer/Daybloom-start-here.pdf',format:'A4',margin:{top:'18mm',bottom:'18mm',left:'18mm',right:'18mm'}});
await b.close();srv.close();
})();
