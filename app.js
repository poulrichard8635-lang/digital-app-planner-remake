'use strict';
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const iso=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const today=()=>addDays(0), nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const nice=s=>s?new Date(s+'T12:00').toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'}):'';
const daysTo=s=>Math.round((new Date(s+'T12:00')-new Date(today()+'T12:00'))/864e5);
const clock=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
const toMin=t=>{const[a,b]=String(t).split(':').map(Number);return a*60+(b||0)};
const dur=m=>m>=60?`${Math.floor(m/60)}h ${m%60}m`:`${m}m`;
const sum=(a,f)=>a.reduce((n,x)=>n+(+f(x)||0),0);
const money=n=>(n<0?'−':'')+S.cur+Math.abs(n).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
const COLORS=['peach','blue','green','yellow','pink','lilac','mint'];
const MOODS=[['Low','#9b8ee6','M11 27q8-7 16 0'],['Meh','#e87d2c','M11 26q8-4 16 0'],['Okay','#b3a69b','M12 25h14'],['Good','#efb93a','M11 23q8 6 16 0'],['Bright','#8ea45a','M10 22q9 12 18 0z']];
const face=i=>`<svg class="face" viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="19" fill="${MOODS[i][1]}"/><circle cx="13" cy="15" r="2.3" fill="#2f211a"/><circle cx="25" cy="15" r="2.3" fill="#2f211a"/><path d="${MOODS[i][2]}" fill="none" stroke="#2f211a" stroke-width="2.3" stroke-linecap="round"/></svg>`;
const ENERGY=['Empty','Low','Steady','High','Full'];

/* ---------- sample data (all fictional) ---------- */
function seed(){
 const r=(o)=>({id:uid(),...o});
 const task=(title,mins,o={})=>r({title,mins,date:today(),start:null,done:false,top:false,project:'',...o});
 const moods=[];for(let i=29;i>0;i--){if(i%6===4)continue;const m=[3,4,2,4,3,1,4,3,2,4][i%10];moods.push(r({date:addDays(-i),mood:m,energy:Math.max(0,m-(i%2)),feel:[['Calm','Proud','Focused','Tired','Hopeful'][m]],with:['Alone'],note:''}))}
 return {v:1,name:'Sam',cur:'£',theme:'light',start:'07:00',end:'22:30',onboarded:false,foggy:false,focus:25,
 tasks:[task('Draft the project outline',60,{start:600,top:true,note:'Next step: three headings'}),task('Call the dentist',10,{start:780,top:true}),task('Stretch and a cup of tea',15,{start:765}),task('Reply to the landlord',15,{top:true}),task('Water the plants',10),task('Cancel the unused trial',5),task('Book train tickets',20),task('Tidy the desk',15,{date:addDays(1)}),task('Renew library card',20,{date:addDays(3)})],
 inbox:[r({text:'Birthday idea for Robin',kind:'Inbox'}),r({text:'Look into a pottery class',kind:'Idea'})],
 projects:[r({name:'Open my online shop',next:'List three product ideas',progress:30}),r({name:'Repaint the hallway',next:'Pick two sample colours',progress:10})],
 countdowns:[r({title:'Trip to the coast',date:addDays(24)}),r({title:'New course starts',date:addDays(11)})],
 reset:{},focusLog:[],
 vision:[r({title:'A calm, sunny flat',color:'peach'}),r({title:'Run by the river',color:'green'}),r({title:'My own small shop',color:'lilac'})],
 goals:[r({title:'Run a 10k',why:'More energy',due:addDays(150),progress:25}),r({title:'Three month emergency fund',why:'Sleep better',due:addDays(260),progress:45}),r({title:'Open my online shop',why:'Creative income',due:addDays(200),progress:30})],
 miles:[[0,0,'Buy running shoes',true],[1,0,'Open a savings account',true],[2,0,'List product ideas',false],[0,1,'Run 5k without stopping',false],[2,1,'Make three samples',false],[1,2,'Save one month of costs',false],[2,2,'Publish the shop',false],[0,3,'Race day',false]].map(([g,q,title,done])=>r({g,q,title,done,steps:[]})),
 balance:{Health:6,Money:5,Work:7,Home:4,Friends:6,Fun:5},
 affirm:[r({text:'I can start small and still arrive.'}),r({text:'Rest is part of the plan.'})],
 lookback:[r({title:'Finished a whole sketchbook',date:addDays(-40)})],
 accounts:[r({name:'Everyday',type:'Checking',bal:1180,color:'mint'}),r({name:'Savings',type:'Savings',bal:1540,color:'green'}),r({name:'Cash tin',type:'Cash',bal:45,color:'yellow'}),r({name:'Store card',type:'Credit',bal:-380,color:'peach'})],
 tx:[r({title:'Groceries',amt:-42.5,cat:'Food',date:today()}),r({title:'Bus pass',amt:-30,cat:'Travel',date:addDays(-2)}),r({title:'Pay',amt:1900,cat:'Income',date:addDays(-9)})],
 payday:addDays(6),payamt:1900,
 bills:[r({title:'Rent share',amt:620,date:addDays(4),paid:false}),r({title:'Phone',amt:22,date:addDays(2),paid:false}),r({title:'Music app',amt:11,date:addDays(16),paid:false})],
 jars:[r({name:'Holiday',saved:420,target:900}),r({name:'Rainy day',saved:760,target:2000})],
 debts:[r({name:'Store card',left:380,total:900,rate:24,pay:50}),r({name:'Student loan',left:5400,total:9000,rate:5,pay:90})],
 wish:[r({title:'Noise-cancelling headphones',cost:180,date:today()})],nospend:{},
 routines:[r({name:'Morning',steps:['Glass of water','Meds with breakfast','Open the curtains'],done:{}}),r({name:'Evening',steps:['Set out clothes','Phone on charger','Three lines in journal'],done:{}})],
 habits:[r({name:'Move for 20 minutes',target:3,days:{[addDays(-1)]:1}}),r({name:'Read a few pages',target:4,days:{}})],
 meals:{0:'Pasta with pesto and peas',1:'Veggie curry',2:'Eggs on toast'},shop:[r({title:'Spinach',done:false}),r({title:'Oat milk',done:false})],
 meds:[r({name:'Vitamin D',time:'09:00',taken:{}}),r({name:'Evening magnesium',time:'21:00',taken:{}})],
 sleep:[r({date:addDays(-1),hours:7,quality:'Okay'})],moves:[r({title:'Walk in the park',mins:30,date:addDays(-1)})],
 moods,journal:[r({date:addDays(-1),text:'Got the hard email sent. Felt lighter after.'})],gratitude:[r({text:'Warm socks',date:today()})],
 therapy:[r({title:'Ask about sleep routine',note:'Bring last two weeks of notes',date:addDays(5)})],
 triggers:[r({title:'Too many open tasks',cope:'Pick one, hide the rest'})],
 dopamine:[r({title:'Dance to one song',size:'Starter'}),r({title:'Walk round the block',size:'Main'}),r({title:'Put on a podcast while cleaning',size:'Side'}),r({title:'Long bath',size:'Dessert'})],
 people:[r({name:'Grandma Jean',every:14,last:addDays(-22),ask:'Her new neighbour',ring:0}),r({name:'Dad',every:7,last:addDays(-9),ask:'The allotment',ring:0}),r({name:'Robin',every:45,last:addDays(-12),ask:'The job interview',ring:1}),r({name:'Alex',every:30,last:addDays(-34),ask:'Moving day',ring:1}),r({name:'Jo',every:60,last:addDays(-5),ask:'Their garden',ring:2})],
 log:[r({who:'Jo',text:'Swapped photos',date:addDays(-5)})],
 dates:[r({title:'Dad’s birthday',date:addDays(8)}),r({title:'Robin’s birthday',date:addDays(27)})],
 gifts:[r({who:'Dad',idea:'Seed tin',price:14}),r({who:'Robin',idea:'Film camera strap',price:20})],
 events:[r({title:'Board game night',date:addDays(12),todo:'Snacks, chairs, playlist'})],
 chores:[r({title:'Kitchen counters',every:2,last:addDays(-3)}),r({title:'Change bedding',every:14,last:addDays(-6)})],
 upkeep:[r({title:'Test smoke alarm',every:30,last:addDays(-31)})],
 pets:[r({title:'Biscuit: flea treatment',date:addDays(9),note:''})],docs:[r({title:'Passport',date:addDays(400),note:'Top drawer'})],
 courses:[r({title:'Intro to bookkeeping',progress:40,note:'Lesson 5 next'})],books:[r({title:'A book about gardens',status:'Reading',note:''})],notes:[r({title:'Pomodoro tip',note:'Stand up in the break'})],
 bucket:[r({title:'See the northern lights',done:false})],trips:[r({title:'Weekend at the coast',date:addDays(24),note:'Book a room'})],ideas:[r({title:'Sticker sheet set',note:''})],
 jobs:[r({title:'Junior designer',company:'Example Studio',status:'Applied',date:addDays(-6)})],wins:[r({title:'Led my first meeting',date:addDays(-12)})],skills:[r({title:'Spreadsheets',progress:55})]};
}
const KEY='daybloom.v1';let S;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||S.v!==1)S=seed();
let saveFailed=false;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){saveFailed=true}};

/* ---------- navigation ---------- */
const NAV={plan:['Plan','day:Day','week:Week','month:Month & Year','inbox:Inbox','tasks:All tasks','projects:Projects','focus:Focus timer','countdowns:Countdowns','reset:Weekly reset'],
goals:['Goals','vision:Vision board','smart:Smart goals','yearmap:Year garden','affirm:Affirmations & future self','lookback:Look back'],
money:['Money','overview:Overview','spending:Spending','bills:Bills & subs','jars:Savings jars','debt:Debt payoff','networth:Net worth','wish:Wishlist & no-spend'],
wellness:['Wellness','habits:Habits & routines','meals:Meals & groceries','meds:Meds','sleep:Sleep','movement:Movement'],
mind:['Mind','mood:Mood & energy','journal:Journal','gratitude:Gratitude','therapy:Therapy notes','triggers:Triggers & coping','dopamine:Dopamine menu'],
people:['People','circle:My people','dates:Birthdays & dates','gifts:Gift bank','events:Events & hosting'],
household:['Household','chores:Cleaning','upkeep:Home upkeep','pets:Pets','docs:Documents'],
learn:['Learn','courses:Courses','books:Books','notes:Notes'],
explore:['Explore','bucket:Bucket list','trips:Trips','ideas:Ideas'],
career:['Career','jobs:Job tracker','wins:Wins','skills:Skills']};
const route=()=>{const[a,b]=location.hash.slice(1).split('-');if(!NAV[a])return['home',''];const subs=NAV[a].slice(1).map(s=>s.split(':')[0]);return[a,subs.includes(b)?b:subs[0]]};
const go=h=>{if(location.hash==='#'+h)render();else location.hash=h};

/* ---------- ui builders ---------- */
const btn=(label,act,a='',b='',cls='')=>`<button class="${cls}" data-act="${act}" data-a="${esc(a)}" data-b="${esc(b)}">${label}</button>`;
const head=(kick,title,text,actions='')=>`<div class="head"><div><div class="kick">${kick}</div><h1>${title}</h1>${text?`<p>${text}</p>`:''}</div><div class="row">${actions}</div></div>`;
const card=(kick,title,body,cls='',right='')=>`<section class="card ${cls}"><div class="between"><div><div class="kick">${kick}</div><h2>${title}</h2></div>${right}</div>${body}</section>`;
const bar=p=>`<div class="bar"><i style="width:${Math.max(0,Math.min(100,p))}%"></i></div>`;
const check=(on,act,a,b,label)=>`<input type="checkbox" ${on?'checked':''} data-act="${act}" data-a="${a}" data-b="${b??''}" aria-label="${esc(label)}">`;
const empty=t=>`<p class="mut">${t}</p>`;
const stat=(v,l,cls='')=>`<div class="card ${cls}"><div class="big">${v}</div><div class="mut">${l}</div></div>`;
const taskRow=(t,n='')=>`<div class="item ${t.done?'done':''}">${n?`<b>${n}</b>`:''}${check(t.done,'tdone',t.id,'','Done: '+t.title)}<div class="grow">${esc(t.title)}<small>${dur(t.mins)} · ${nice(t.date)}${t.start!=null?' · '+clock(t.start):''}${t.note?' · '+esc(t.note):''}</small></div>${btn(t.top?'★':'☆','star',t.id,'','ghost sm')}${btn('Edit','edit','tasks',t.id,'sm')}</div>`;
const dayTasks=(d=today())=>S.tasks.filter(t=>t.date===d);

/* ---------- forms (one schema per collection) ---------- */
const F={tasks:['title','mins:number','date:date','time:time','note'],projects:['name','next','progress:number'],countdowns:['title','date:date'],vision:['title','color:select:'+COLORS.join('|')],goals:['title','why','due:date','progress:number'],affirm:['text:area'],lookback:['title','date:date'],
accounts:['name','type:select:Checking|Savings|Cash|Credit|Loan','bal:number','color:select:'+COLORS.join('|')],tx:['title','amt:number','cat','date:date'],bills:['title','amt:number','date:date'],jars:['name','saved:number','target:number'],debts:['name','left:number','total:number','rate:number','pay:number'],wish:['title','cost:number'],
habits:['name','target:number'],routines:['name','steps:lines'],meds:['name','time:time'],sleep:['date:date','hours:number','quality:select:Rough|Okay|Good'],moves:['title','mins:number','date:date'],shop:['title'],
journal:['date:date','text:area'],gratitude:['text','date:date'],therapy:['title','note:area','date:date'],triggers:['title','cope:area'],dopamine:['title','size:select:Starter|Main|Side|Dessert'],
people:['name','every:number','last:date','ask','ring:select:0|1|2'],dates:['title','date:date'],gifts:['who','idea','price:number'],events:['title','date:date','todo:area'],
chores:['title','every:number','last:date'],upkeep:['title','every:number','last:date'],pets:['title','date:date','note'],docs:['title','date:date','note'],
courses:['title','progress:number','note'],books:['title','status:select:Want to read|Reading|Finished','note'],notes:['title','note:area'],bucket:['title'],trips:['title','date:date','note:area'],ideas:['title','note:area'],
jobs:['title','company','status:select:Saved|Applied|Interview|Offer|Closed','date:date'],wins:['title','date:date'],skills:['title','progress:number']};
const LABEL={mins:'Minutes',amt:'Amount (minus for money out)',cat:'Category',bal:'Balance (minus if you owe it)',every:'Every how many days',last:'Last done',ask:'Ask them about',ring:'Closeness (0 = closest)',cope:'What helps',todo:'To prepare',pay:'Monthly payment',rate:'Interest %',target:'Target',steps:'Steps (one per line)',progress:'Progress %',time:'Time'};

const dlg=()=>$('#dlg');
function modal(kick,title,body,onSave,saveLabel='Save',extra=''){
 const d=dlg();document.body.appendChild($('#toast'));d.innerHTML=`<form method="dialog"><div class="between"><div><div class="kick">${kick}</div><h2>${title}</h2></div><button type="button" data-act="close" aria-label="Close">✕</button></div>${body}<div class="row" style="justify-content:flex-end;margin-top:16px">${extra}<button type="button" data-act="close">Cancel</button>${onSave?`<button class="pri">${saveLabel}</button>`:''}</div></form>`;
 d.querySelector('form').onsubmit=e=>{e.preventDefault();if(onSave(Object.fromEntries(new FormData(e.target)),e.target)!==false){d.close();save();render()}};
 if(!d.open)d.showModal();
}
function editForm(key,id,preset={}){
 const item=S[key].find(x=>x.id===id), cur={date:today(),mins:30,color:'peach',...preset,...item};
 if(key==='tasks'&&cur.start!=null)cur.time=clock(cur.start);
 const body=F[key].map(f=>{const[n,type='text',opts]=f.split(':'),l=LABEL[n]||n[0].toUpperCase()+n.slice(1),v=Array.isArray(cur[n])?cur[n].join('\n'):cur[n]??'';
  const req=f===F[key][0]?'required':'';
  let el=type==='area'||type==='lines'?`<textarea name="${n}" ${req}>${esc(v)}</textarea>`:type==='select'?`<select name="${n}">${opts.split('|').map(o=>`<option ${String(v)===o?'selected':''}>${o}</option>`).join('')}</select>`:`<input name="${n}" type="${type}" ${type==='number'?'step="any"':''} value="${esc(v)}" ${req}>`;
  return `<label>${l}${el}</label>`}).join('');
 modal(item?'Edit':'New',item?'Edit entry':'Add entry',body,data=>{
  F[key].forEach(f=>{const[n,t]=f.split(':');if(t==='number')data[n]=+data[n]||0;if(t==='lines')data[n]=data[n].split('\n').map(s=>s.trim()).filter(Boolean)});
  if(key==='people')data.ring=+data.ring;
  if(key==='tasks'){data.start=data.time?toMin(data.time):null;delete data.time;data.mins=Math.max(5,data.mins)}
  if(item)Object.assign(item,data);else S[key].push({id:uid(),done:false,top:false,taken:{},days:{},...(key==='routines'?{done:{}}:{}),...preset,...data});
 },'Save',item?btn('Delete','del',key,id):'');
}
const addBtn=(key,label='Add',cls='pri')=>btn('+ '+label,'edit',key,'',cls);
const listPage=(key,kick,title,text,line,extra=()=>'')=>head(kick,title,text,addBtn(key))+(S[key].length?`<div class="grid ga">${S[key].map(x=>`<div class="card pop ${COLORS[S[key].indexOf(x)%7]}">${line(x)}<div class="row" style="margin-top:10px">${extra(x)}${btn('Edit','edit',key,x.id,'sm')}</div></div>`).join('')}</div>`:empty('Nothing here yet. Add your first one.'));
const simple=(key,kick,title,text)=>listPage(key,kick,title,text,x=>`<h2>${esc(x.title||x.text||x.name)}</h2>${x.date?`<div class="kick">${nice(x.date)}</div>`:''}<p>${esc(x.note||x.cope||x.company||'')}</p>${x.status?`<span class="chip">${esc(x.status)}</span>`:''}${x.size?`<span class="chip">${x.size}</span>`:''}${x.progress!=null?`<div>${x.progress}%</div>${bar(x.progress)}`:''}`);
