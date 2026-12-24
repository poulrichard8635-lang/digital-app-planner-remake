'use strict';
const find=(k,id)=>S[k].find(x=>x.id===id);
function toast(t){const e=$('#toast');(dlg().open?dlg():document.body).appendChild(e);e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',3500)}
function render(){
 const[a,b]=route();document.documentElement.dataset.theme=S.theme;
 $('#main-nav').innerHTML=Object.entries(NAV).map(([k,v])=>btn(v[0],'go',k,'',a===k?'on':'')).join('');
 const badge={inbox:S.inbox.length,bills:S.bills.filter(x=>!x.paid&&daysTo(x.date)<=7).length};
 $('#subs').innerHTML=a==='home'?'':`<b style="white-space:nowrap">${NAV[a][0]}</b>`+NAV[a].slice(1).map(s=>{const[k,l]=s.split(':');return btn(l+(badge[k]?`<span class="badge">${badge[k]}</span>`:''),'go',a+'-'+k,'',b===k?'on':'')}).join('');
 $('#app').innerHTML=(a==='home'?home():PAGES[a+'-'+b]())+(saveFailed?'<p class="pink card">This browser is blocking storage, so changes will be lost when you close the page.</p>':'');
 $('#subs .on')?.scrollIntoView({block:'nearest',inline:'nearest'});
 drag();
}
function drag(){
 const sc=$('#sched');if(!sc)return;const a=toMin(S.start),end=toMin(S.end);
 sc.onclick=e=>{if(e.target!==sc&&!e.target.classList.contains('hour'))return;const m=Math.round((a+(e.clientY-sc.getBoundingClientRect().top)/PX)/15)*15;editForm('tasks','',{time:clock(m),start:m})};
 sc.querySelectorAll('.blk').forEach(el=>{
  const t=find('tasks',el.dataset.id);
  el.onkeydown=e=>{if(e.key==='Enter')editForm('tasks',t.id);const d={ArrowUp:-15,ArrowDown:15}[e.key];if(d){e.preventDefault();t.start=Math.max(a,Math.min(end-t.mins,t.start+d));save();render();$(`.blk[data-id="${t.id}"]`)?.focus()}};
  el.onpointerdown=e=>{const y=e.clientY,from=t.start;let moved=false;el.setPointerCapture(e.pointerId);
   el.onpointermove=ev=>{if(Math.abs(ev.clientY-y)>4)moved=true;if(moved){t.start=Math.max(a,Math.min(end-t.mins,Math.round((from+(ev.clientY-y)/PX)/5)*5));el.style.top=(t.start-a)*PX+'px'}};
   el.onpointerup=()=>{el.onpointermove=null;if(moved){save();render()}else editForm('tasks',t.id)};
   el.onpointercancel=()=>{el.onpointermove=null;t.start=from;render()}};
 });
}
function capture(){
 let kind='Inbox';
 modal('Quick note','Get it out of your head',`<textarea name="text" required autofocus aria-label="Your thought"></textarea><label>Send it to</label><div class="row">${['Inbox','Task for today','Idea','Shopping list','Gift idea','Bucket list'].map(k=>`<button type="button" class="chip ${k===kind?'on':''}" data-kind="${k}">${k}</button>`).join('')}</div>`,d=>{
  const t=d.text.trim();if(!t)return false;const id=uid();
  if(kind==='Task for today')S.tasks.push({id,title:t,mins:30,date:today(),start:null,done:false,top:false});
  else if(kind==='Idea')S.ideas.push({id,title:t,note:''});
  else if(kind==='Shopping list')S.shop.push({id,title:t,done:false});
  else if(kind==='Gift idea')S.gifts.push({id,who:'Someone',idea:t,price:0});
  else if(kind==='Bucket list')S.bucket.push({id,title:t,done:false});
  else S.inbox.push({id,text:t,kind});
  toast('Saved to '+kind);
 });
 dlg().querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;dlg().querySelectorAll('[data-kind]').forEach(x=>x.classList.toggle('on',x===b))});
}
function search(){
 modal('Find anything','Search','<input id="q" type="search" autofocus aria-label="Search" placeholder="Type to search…"><div id="hits"></div>',null);
 $('#q').oninput=e=>{const q=e.target.value.toLowerCase(),out=[];if(q.length>1)for(const k in F)for(const x of S[k]||[]){const t=x.title||x.name||x.text||x.idea;if(t&&t.toLowerCase().includes(q))out.push(`<div class="item"><div class="grow">${esc(t)}<small>${k}</small></div>${btn('Open','edit',k,x.id,'sm')}</div>`)}$('#hits').innerHTML=out.slice(0,20).join('')||(q.length>1?empty('No matches.'):'')};
}
function settings(){
 modal('Make it yours','Settings',`<label>Your name<input name="name" value="${esc(S.name)}"></label><label>Day starts<input type="time" name="start" value="${S.start}" required></label><label>Day ends<input type="time" name="end" value="${S.end}" required></label><label>Currency symbol<input name="cur" value="${esc(S.cur)}" maxlength="3"></label><label>Backup (copy this somewhere safe, or paste one here and tap Restore)<textarea id="backup">${esc(JSON.stringify(S))}</textarea></label><div class="row">${btn('Copy backup','copy','','','sm').replace('<button','<button type="button"')}${btn('Restore','restore','','','sm').replace('<button','<button type="button"')}${location.protocol!=='about:'&&!location.host.includes('claude')?btn('Save backup file','download','','','sm').replace('<button','<button type="button"'):''}${btn('Start blank','wipe','','','sm').replace('<button','<button type="button"')}</div>`,d=>{if(toMin(d.end)<=toMin(d.start)){toast('Day end must be after day start.');return false}Object.assign(S,d)});
}
function onboard(step=0){
 const steps=[['Welcome to Daybloom','Your days, goals, money and wellbeing, kept together.',`<label>What should we call you?<input name="name" value="${esc(S.name)}" required></label>`],['When is your day?','This draws your time bar.',`<label>I usually start at<input type="time" name="start" value="${S.start}" required></label><label>I usually wind down at<input type="time" name="end" value="${S.end}" required></label>`],['Pick a look','You can change it any time.',`<label>Theme<select name="theme"><option value="light">Light</option><option value="dark" ${S.theme==='dark'?'selected':''}>Dark</option></select></label><label>Currency symbol<input name="cur" value="${esc(S.cur)}" maxlength="3"></label><label class="row"><input type="checkbox" name="blank"> Start empty instead of with example entries</label>`]];
 const[t,p,body]=steps[step];
 modal(`Step ${step+1} of 3`,t,`<div class="steps">${steps.map((_,i)=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div><p>${p}</p>${body}`,d=>{const blank=d.blank;delete d.blank;Object.assign(S,d);if(blank)wipe();if(step<2){save();onboard(step+1);return false}S.onboarded=true},step<2?'Next':'Start');
}
function wipe(){for(const k in S)if(Array.isArray(S[k]))S[k]=[];S.meals={};S.nospend={};S.reset={};S.balance={Health:5,Money:5,Work:5,Home:5,Friends:5,Fun:5}}
function flow(sign){
 modal('Money',sign>0?'Money in':'Money out',`<label>What for<input name="title" required></label><label>Amount<input name="amt" type="number" step="0.01" min="0.01" required></label><label>Account<select name="acc">${S.accounts.map(a=>`<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></label>`,d=>{const a=find('accounts',d.acc);if(!a){toast('Add an account first.');return false}a.bal=+(a.bal+sign*d.amt).toFixed(2);S.tx.push({id:uid(),title:d.title,amt:sign*d.amt,cat:sign>0?'Income':'Other',date:today()})});
}
function move(to){
 const opts=sel=>S.accounts.map(a=>`<option value="${a.id}" ${a.id===sel?'selected':''}>${esc(a.name)}</option>`).join('');
 modal('Money','Move money',`<label>From<select name="from">${opts()}</select></label><label>To<select name="to">${opts(to||S.accounts[1]?.id)}</select></label><label>Amount<input name="amt" type="number" step="0.01" min="0.01" required></label>`,d=>{if(d.from===d.to){toast('Pick two different accounts.');return false}find('accounts',d.from).bal-=+d.amt;find('accounts',d.to).bal+=+d.amt});
}
const ask=(title,label,value,fn,type='number')=>modal('Update',title,`<label>${label}<input name="v" type="${type}" ${type==='number'?'step="any"':''} value="${esc(value)}" required></label>`,d=>fn(d.v));
let delArm='';
const ACT={
 go:a=>go(a),more:()=>{modal('All areas','More',`<div class="row" style="margin-top:12px">${Object.entries(NAV).map(([k,v])=>btn(v[0],'jump',k)).join('')}${btn('Help','help')}</div>`,null);return false},jump:a=>{dlg().close();go(a);return false},close:()=>dlg().close(),theme:()=>S.theme=S.theme==='dark'?'light':'dark',foggy:()=>S.foggy=!S.foggy,
 edit:(a,b)=>{editForm(a,b);return false},del:(a,b)=>{if(delArm!==a+b){delArm=a+b;toast('Tap delete again to confirm.');return false}S[a]=S[a].filter(x=>x.id!==b);dlg().close()},
 capture:()=>{capture();return false},search:()=>{search();return false},settings:()=>{settings();return false},help:()=>{modal('Help','Quick tips','<p>Press <b>C</b> anywhere to capture a thought.</p><p>Drag schedule blocks, or focus one and use the arrow keys.</p><p>Everything is saved in this browser only. Back up from Settings.</p>',null);return false},
 tdone:a=>{const t=find('tasks',a);t.done=!t.done},star:a=>{const t=find('tasks',a);if(!t.top&&dayTasks(t.date).filter(x=>x.top).length>=3){toast('You already have three priorities. Unstar one first.');return false}t.top=!t.top},
 place:a=>place([find('tasks',a)]),fill:()=>place(dayTasks().filter(t=>t.start==null&&!t.done).sort((a,b)=>b.top-a.top)),
 addon:a=>{editForm('tasks','',{date:a});return false},month:a=>monthOff=+a?monthOff+ +a:0,tfilter:a=>tfilter=a,
 totask:a=>{const x=find('inbox',a);S.tasks.push({id:uid(),title:x.text,mins:30,date:today(),start:null,done:false,top:false});S.inbox=S.inbox.filter(y=>y!==x);toast('Added to today.')},
 ptask:a=>{const p=find('projects',a);S.tasks.push({id:uid(),title:p.next||p.name,mins:30,date:today(),start:null,done:false,top:false});toast('Added to today.')},
 mtask:a=>{const m=find('miles',a);if(S.tasks.some(t=>t.title===m.title&&!t.done)){toast('Already on your list.');return false}S.tasks.push({id:uid(),title:m.title,mins:20,date:today(),start:null,done:false,top:false});toast('Added to today.')},
 timer:(a,b)=>{const stop=()=>{clearInterval(timer.id);timer.id=0};
  if(a==='len'){S.focus=+b;stop();timer.left=0}else if(a==='reset'){stop();timer.left=0}
  else if(timer.id){timer.left=Math.max(1,Math.round((timer.end-Date.now())/1000));stop()}
  else{timer.end=Date.now()+(timer.left||S.focus*60)*1000;timer.id=setInterval(()=>{const s=Math.max(0,Math.round((timer.end-Date.now())/1000)),e=$('#clock');if(e)e.textContent=clockS(s);if(!s){stop();timer.left=0;S.focusLog.push(today());save();toast('Focus block done. Take a breather.');if(e)render()}},500)}},
 rstep:a=>rstep=(rstep+ +a+RESET.length)%RESET.length,rdone:(a,b)=>{(S.reset[a]??={})[b]=!S.reset[a][b];if(S.reset[a][b]&&rstep<RESET.length-1)rstep++},
 mdone:a=>{const m=find('miles',a);m.done=!m.done},sdone:(a,b)=>{const s=find('miles',a).steps[b];s.done=!s.done},
 break:a=>{const m=find('miles',a);ask('Break it down','Tiny steps, separated by commas',m.steps.map(s=>s.t).join(', '),v=>m.steps=v.split(',').map(t=>t.trim()).filter(Boolean).map(t=>({t,done:false})),'text');return false},
 mnew:()=>{modal('New','Milestone',`<label>Milestone<input name="title" required></label><label>Goal<select name="g">${S.goals.map((g,i)=>`<option value="${i}">${esc(g.title)}</option>`).join('')}</select></label><label>Quarter<select name="q">${QN.map((q,i)=>`<option value="${i}">${q}</option>`).join('')}</select></label>`,d=>{S.miles.push({id:uid(),title:d.title,g:+d.g||0,q:+d.q,done:false,steps:[]})});return false},
 coach:a=>coach=coach===a?null:a,
 rate:()=>{modal('1 to 10','How full each area feels',Object.entries(S.balance).map(([k,v])=>`<label>${k}<input type="range" name="${k}" min="1" max="10" value="${v}"></label>`).join(''),d=>{for(const k in d)S.balance[k]=+d[k]});return false},
 flow:a=>{flow(+a);return false},move:a=>{move(a);return false},
 bank:a=>{const x=find('accounts',a);ask('Correct balance','Real balance (minus if owed)',x.bal,v=>x.bal=+v);return false},
 payday:()=>{ask('Next payday','Date',S.payday,v=>S.payday=v,'date');return false},
 maths:()=>{const s=safe();modal('Daily spending room','The maths',`<p>Checking and cash: <b>${money(s.cash)}</b><br>Minus bills due by payday: <b>${money(s.due)}</b><br>Free: <b>${money(s.free)}</b><br>Divided by ${s.days} days: <b>${money(s.day)}</b></p><p class="mut">Savings jars are kept aside and never counted.</p>`,null);return false},
 jar:a=>{const j=find('jars',a);ask('Add to '+esc(j.name),'Amount',10,v=>j.saved=+(j.saved+ +v).toFixed(2));return false},
 dpay:a=>{const d=find('debts',a);d.left=+Math.max(0,d.left-d.pay).toFixed(2);toast('Payment logged.')},
 paid:a=>{const b=find('bills',a);b.paid=!b.paid;toast(b.paid?'Marked paid. Record the payment with Money out.':'Marked unpaid.')},
 nospend:a=>S.nospend[a]=!S.nospend[a],
 med:a=>{const m=find('meds',a);m.taken[today()]=!m.taken[today()]},
 habit:(a,b)=>{const h=find('habits',a);h.days[b]=!h.days[b]},rstepdone:(a,b)=>{const r=find('routines',a),d=r.done[today()]??=[];d[b]=!d[b]},run:a=>{const r=find('routines',a),d=r.done[today()]||[],i=r.steps.findIndex((_,n)=>!d[n]);run(a,i<0?0:i);return false},
 shop:a=>{const x=find('shop',a);x.done=!x.done},
 checkin:()=>{checkin();return false},quick:(a,b)=>setMood({[a]:+b}),
 ci:(a,b)=>{ci.note=$('#cinote').value;if(a==='mood'||a==='energy')ci[a]=+b;else ci[a].has(b)?ci[a].delete(b):ci[a].add(b);drawCheckin();return false},
 hist:a=>hist=a,over:a=>over=a,
 mday:a=>{const m=S.moods.find(x=>x.date===a);toast(m?`${nice(a)}: ${MOODS[m.mood][0]}, energy ${ENERGY[m.energy].toLowerCase()}${m.note?' — '+m.note:''}`:`${nice(a)}: no check-in`);return false},
 surprise:()=>{const d=S.dopamine[Math.floor(Math.random()*S.dopamine.length)];toast(d?'Try: '+d.title:'Add something to your menu first.');return false},
 talked:a=>{const p=find('people',a);p.last=today();S.log.push({id:uid(),who:p.name,text:'Caught up',date:today()})},
 chore:(a,b)=>find(a,b).last=today(),bdone:a=>{const x=find('bucket',a);x.done=!x.done},
 download:()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download='daybloom-backup.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),1000);return false},
 copy:()=>{const t=$('#backup');t.select();navigator.clipboard?.writeText(t.value).then(()=>toast('Copied.'),()=>toast('Select the text and copy it.'));return false},
 restore:()=>{try{const d=JSON.parse($('#backup').value);if(d.v!==1||!Array.isArray(d.tasks))throw 0;S={...seed(),...d};save();dlg().close();render();toast('Restored.')}catch(e){toast('That doesn’t look like a Daybloom backup.')}return false},
 wipe:()=>{if(delArm!=='wipe'){delArm='wipe';toast('Tap again to erase everything.');return false}wipe();dlg().close()}
};
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;const act=el.dataset.act;
 if(act!=='del'&&act!=='wipe')delArm='';
 /* every handler returns false when it manages the screen itself */
 if(ACT[act](el.dataset.a,el.dataset.b)!==false&&act!=='go'&&act!=='close'){save();render()}
});
document.addEventListener('change',e=>{if(e.target.dataset.change==='meal'){S.meals[e.target.dataset.a]=e.target.value;save()}});
document.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='c'&&!e.metaKey&&!e.ctrlKey&&!dlg().open&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();capture()}});
addEventListener('hashchange',()=>{render();scrollTo(0,0)});
render();
if(!S.onboarded)onboard();
setInterval(()=>{const a=route()[0];if((a==='home'||location.hash==='#plan-day')&&!dlg().open&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))render()},60000);
