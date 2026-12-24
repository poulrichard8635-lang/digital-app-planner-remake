const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const out=require('os').tmpdir()+'/';
for(const [w,h,tag] of [[1200,850,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href);
await p.screenshot({path:out+tag+'_onboard.png'});
for(let i=0;i<3;i++)await p.click('dialog button.pri');
const routes=await p.evaluate(()=>['home',...Object.entries(NAV).flatMap(([k,v])=>v.slice(1).map(s=>k+'-'+s.split(':')[0]))]);
const over=[];
for(const r of routes){await p.evaluate(r=>{location.hash=r},r);await p.waitForTimeout(40);
 const x=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,document.querySelector('#app').innerText.length]);if(x[0]>x[1])over.push(r+':'+x[0]);if(x[2]<20)over.push('empty '+r);
 if(['home','plan-day','goals-yearmap','money-overview','mind-mood','people-circle','wellness-habits'].includes(r))await p.screenshot({path:out+tag+'_'+r+'.png'});
 // click every action once, closing any dialog
 const n=await p.$$eval('#app [data-act]',l=>l.length);
 for(let i=0;i<Math.min(n,40);i++){await p.evaluate(i=>{const e=document.querySelectorAll('#app [data-act]')[i];if(e&&!['del','go'].includes(e.dataset.act))e.dispatchEvent(new MouseEvent('click',{bubbles:true}));const d=document.querySelector('#dlg');if(d.open)d.close()},i)}
}
await p.evaluate(()=>{location.hash='home'});await p.click('[aria-label=Search]');await p.fill('#q','dad');await p.evaluate(()=>document.querySelector('#dlg').close());
await p.evaluate(()=>{location.hash='mind-mood'});await p.click('#app button[data-act=checkin]');await p.screenshot({path:out+tag+'_checkin.png'});await p.click('dialog button.pri');
console.log(tag,routes.length,'routes','overflow/empty:',over,'errors:',[...new Set(errs)]);await p.close()}
await b.close()})();
