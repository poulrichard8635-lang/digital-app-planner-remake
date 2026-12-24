const {chromium}=require('playwright'),fs=require('fs');
const W=process.argv[2];
(async()=>{
const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1200,height:675},deviceScaleFactor:1.5,locale:'en-GB'});
await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href);
const scenes=[];let cur,n=0;
const scene=(id,o)=>{cur={id,...o,beats:[]};scenes.push(cur)};
/* a beat: a still of the screen, plus where the pointer goes and whether it clicks there */
async function beat(sel,{click=true,hold=1,scroll}={}){
 if(scroll)await p.evaluate(s=>document.querySelector(s).scrollIntoView({block:'center'}),scroll);
 await p.waitForTimeout(60);
 let at=null;
 if(sel){const l=p.locator(sel).first();const r=await l.boundingBox();at=[(r.x+r.width/2)/1200,(r.y+r.height/2)/675]}
 const f=`s${n++}.png`;await p.screenshot({path:`${W}/${f}`});cur.beats.push({img:f,at,click:!!(sel&&click),hold});
 if(sel&&click){await p.locator(sel).first().click();}
}
const quiet=()=>p.evaluate(()=>{document.querySelector('#toast').style.display='none'});
const goto=async h=>{await p.evaluate(h=>{if(document.querySelector('#dlg').open)document.querySelector('#dlg').close();location.hash=h},h);await p.waitForTimeout(100);await quiet();await p.evaluate(()=>scrollTo(0,0))};

scene('setup',{step:1,title:'Set it up in three taps',color:'#e9e1f8'});
await p.fill('dialog input[name=name]','Alex');await beat('dialog button.pri');
await beat('dialog button.pri');await beat('dialog button.pri');await beat(null,{hold:1.2});

scene('capture',{step:2,title:'Get a thought out of your head',color:'#ffe1d6'});
await quiet();await beat('header button.pri');
await beat('dialog textarea',{hold:.6});
for(const t of ['Book the','Book the eye test']){await p.fill('dialog textarea',t);await beat(null,{hold:.45})}
await beat('dialog [data-kind="Task for today"]');await beat('dialog button.pri');await beat(null,{hold:1.2});

scene('day',{step:3,title:'Let it plan your day',color:'#fbefc4'});
await goto('plan-day');await beat('[data-act=fill]',{hold:1.4});await quiet();await beat(null,{hold:2});

scene('mood',{step:4,title:'Check in with your mood',color:'#fadce6'});
await goto('mind-mood');await beat('[data-act=checkin]');
await beat('dialog [data-a=mood][data-b="4"]');await beat('dialog [data-a=energy][data-b="3"]');
await beat('dialog [data-b=Calm]');await beat('dialog button.pri');await beat(null,{hold:1.6});

scene('money',{step:5,title:'See your daily spending room',color:'#d6f0ea'});
await goto('money-overview');await beat('[data-act=maths]',{hold:1.6});await beat('dialog button[data-act=close]:has-text("Cancel")',{hold:2});

scene('goals',{step:6,title:'Watch your year bloom',color:'#dcefdc'});
await goto('goals-yearmap');await beat('.bloom[aria-pressed=false]',{hold:1.2});await beat('.bloom[aria-pressed=false]');await beat(null,{hold:1.4});

scene('habits',{step:7,title:'Tick off small habits',color:'#dde8fb'});
await goto('wellness-habits');
for(const i of [0,1,2])await beat(`[data-act=rstepdone][data-b="${i}"]`,{hold:.6});await beat(null,{hold:1.2});

scene('home',{step:0,title:'Everything in one calm place',color:'#e9e1f8'});
await goto('home');await beat('[data-act=theme]',{hold:1.4});await beat(null,{hold:1.6});

/* caption cards and title/end cards */
const c=await b.newPage({viewport:{width:1920,height:1080}});
const base=(bg,body)=>`<body style="margin:0;width:1920px;height:1080px;overflow:hidden;position:relative;background:${bg};color:#2b2440;font-family:Georgia,serif;text-align:center">${body}</body>`;
const brand=`<div style="position:absolute;right:54px;top:40px;font-size:38px;font-weight:700;color:#4b3a72">daybloom</div>`;
for(const s of scenes){
 await c.setContent(base(s.color,brand+`<div style="position:absolute;left:0;right:0;top:44px"><span style="font:700 26px system-ui;letter-spacing:3px;background:#4b3a72;color:#fff;border-radius:40px;padding:10px 28px">${s.step?'STEP '+s.step+' OF 7':'ALL DONE'}</span><div style="font-size:70px;margin-top:30px">${s.title}</div></div><div style="position:absolute;left:256px;top:244px;width:1408px;height:792px;background:#2b2440;border-radius:30px;box-shadow:0 30px 70px #2b244055"></div>`));
 await c.screenshot({path:`${W}/bg_${s.id}.png`});
}
for(const [i,s] of ['capture','day','mood','goals'].map(id=>scenes.find(x=>x.id===id)).entries()){
 await c.setContent(base(s.color,brand+`<div style="position:absolute;left:0;right:0;top:44px"><span style="font:700 26px system-ui;letter-spacing:3px;background:#4b3a72;color:#fff;border-radius:40px;padding:10px 28px">${'STEP '+(i+1)+' OF 4'}</span><div style="font-size:70px;margin-top:30px">${s.title}</div></div><div style="position:absolute;left:256px;top:244px;width:1408px;height:792px;background:#2b2440;border-radius:30px;box-shadow:0 30px 70px #2b244055"></div>`));
 await c.screenshot({path:`${W}/bg_short_${s.id}.png`});
}
const card=async(name,h,sub,pill)=>{await c.setContent(base('#e9e1f8',`<div style="padding-top:300px"><div style="font-size:54px;font-weight:700;color:#4b3a72">daybloom</div><div style="font-size:112px;margin-top:30px">${h}</div><div style="font:44px system-ui;margin-top:30px;opacity:.8">${sub}</div>${pill?`<div style="display:inline-block;margin-top:56px;font:700 34px system-ui;background:#4b3a72;color:#fff;border-radius:50px;padding:20px 48px">${pill}</div>`:''}</div>`));await c.screenshot({path:`${W}/${name}.png`})};
await card('intro','Your life, gently planned','Here is how it works, step by step','');
await card('end','Start your calmer day','Day plan · mood · money · goals · habits','No subscription · Digital download');
fs.writeFileSync(W+'/scenes.json',JSON.stringify(scenes));
await b.close();
})();
