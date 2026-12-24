'use strict';
/* ---------- home ---------- */
function daybar(){
 const a=toMin(S.start),b=Math.max(a+60,toMin(S.end)),pct=m=>Math.max(0,Math.min(100,(m-a)/(b-a)*100)),left=Math.max(0,b-Math.max(a,nowMin()));
 return `<div class="card grid" style="grid-template-columns:auto 1fr;align-items:center"><div><div class="big">${dur(left)}</div><div class="kick">left today</div></div><div><div class="daybar">${dayTasks().filter(t=>t.start!=null).map(t=>`<i style="left:${pct(t.start)}%;width:${Math.max(1,pct(t.start+t.mins)-pct(t.start))}%" title="${esc(t.title)}"></i>`).join('')}<b style="left:${pct(nowMin())}%"></b></div><div class="between mut" style="font-size:11px;margin-top:6px"><span>${S.start}</span><span>About ${Math.floor(left/S.focus)} focus blocks of ${S.focus} minutes left.</span><span>${S.end}</span></div></div></div>`;
}
const moodPick=(m,e,act)=>`<div class="kick" style="margin-top:10px">Mood</div><div class="moods">${MOODS.map((x,i)=>`<button type="button" class="${m===i?'on':''}" data-act="${act}" data-a="mood" data-b="${i}">${face(i)}${x[0]}</button>`).join('')}</div><div class="kick" style="margin-top:10px">Energy</div><div class="energy">${ENERGY.map((n,i)=>`<button type="button" class="${e===i?'on':''}" data-act="${act}" data-a="energy" data-b="${i}"><i><b style="height:${12+i*22}%"></b></i>${n}</button>`).join('')}</div>`;
const todayMood=()=>S.moods.find(m=>m.date===today());
function nudges(){
 const n=[];S.people.filter(p=>-daysTo(p.last)>=p.every).forEach(p=>n.push([`It has been ${-daysTo(p.last)} days since you talked to ${esc(p.name)}.`,btn('We talked','talked',p.id,'','sm')]));
 S.bills.filter(b=>!b.paid&&daysTo(b.date)<=3).forEach(b=>n.push([`${esc(b.title)} (${money(b.amt)}) is due ${nice(b.date)}.`,btn('Open','go','money-bills','','sm')]));
 const m=S.miles.find(m=>!m.done);if(m)n.push([`Tiny step for <b>${esc(S.goals[m.g]?.title||'your goal')}</b>: ${esc(m.title)}.`,btn('Add','mtask',m.id,'','sm')]);
 if(S.inbox.length)n.push([`${S.inbox.length} thoughts in your inbox to sort.`,btn('Sort','go','plan-inbox','','sm')]);
 n.push(['Your planner lives only in this browser. Back it up now and then.',btn('Back up','settings','','','sm')]);
 return n.map(x=>`<div class="item"><div class="grow">${x[0]}</div>${x[1]}</div>`).join('');
}
function topThree(){
 const t=dayTasks().filter(t=>t.top).slice(0,3);
 return card('Do these first','Today’s three',t.length?t.map((x,i)=>taskRow(x,i+1)).join(''):empty('Pick up to three with the star.'),'yellow pop',btn('All tasks ›','go','plan-tasks','','sm'));
}
function home(){
 const h=new Date().getHours(),n=nowMin(),timed=dayTasks().filter(t=>t.start!=null&&!t.done).sort((a,b)=>a.start-b.start),cur=timed.find(t=>t.start<=n&&n<t.start+t.mins),next=timed.find(t=>t.start>n),tm=todayMood();
 let out=head(new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'}),`Good ${h<12?'morning':h<18?'afternoon':'evening'}, <em>${esc(S.name)}</em>`,'',`<span class="chip">✿ One petal at a time</span>${btn(S.foggy?'☀ Show everything':'☁ Foggy day','foggy')}${btn(S.theme==='dark'?'☀':'☾','theme')}`)+daybar();
 const cards=`<div class="grid g3"><div class="card peach pop"><div class="kick">Now</div><h2>${cur?esc(cur.title):'Open time'}</h2><div class="mut">${cur?`${cur.start+cur.mins-n}m left`:'Nothing scheduled right now'}</div>${cur?bar((n-cur.start)/cur.mins*100):''}</div><div class="card blue pop"><div class="kick">Next</div><h2>${next?esc(next.title):'Nothing else timed'}</h2><div class="mut">${next?`at ${clock(next.start)} · ${dur(next.mins)}`:'Enjoy the space'}</div></div><div class="card green pop"><div class="kick">Dinner tonight</div><h2>${esc(S.meals[(new Date().getDay()+6)%7]||'Not decided yet')}</h2>${btn('Meal plan ›','go','wellness-meals','','sm ghost')}</div></div>`;
 if(S.foggy)return out+cards+`<div class="card lilac pop"><h2>Foggy day mode</h2><p>Here is a single task. The rest is hidden for now.</p>${(t=>t?taskRow(t):empty('Nothing to do. Rest.'))(dayTasks().find(t=>!t.done&&t.top)||dayTasks().find(t=>!t.done))}</div>`;
 return out+cards+`<div class="grid g2"><div class="col">${card('Daily check-in','How is today going?',moodPick(tm?.mood,tm?.energy,'quick'),'',btn('Trends ›','go','mind-mood','','sm'))}${topThree()}</div><div class="col">${card('Worth a look','Reminders',nudges(),'pink pop')}${card('Tick when taken','Medication',S.meds.map(m=>`<div class="item ${m.taken[today()]?'done':''}">${check(m.taken[today()],'med',m.id,'',m.name)}<div class="grow">${esc(m.name)}<small>${m.time}</small></div></div>`).join(''),'',btn('Meds ›','go','wellness-meds','','sm'))}</div></div>`;
}
/* ---------- plan ---------- */
const PX=1; /* pixels per minute */
function planDay(){
 const a=toMin(S.start),b=Math.max(a+60,toMin(S.end)),all=dayTasks(),timed=all.filter(t=>t.start!=null).sort((x,y)=>x.start-y.start),un=all.filter(t=>t.start==null&&!t.done),planned=sum(timed,t=>t.mins);
 let lines='';for(let m=Math.ceil(a/60)*60;m<b;m+=60)lines+=`<div class="hour" style="top:${(m-a)*PX}px">${clock(m)}</div>`;
 const overlap=timed.some((t,i)=>timed[i+1]&&t.start+t.mins>timed[i+1].start);
 const blocks=timed.map((t,i)=>`<div class="blk ${COLORS[i%7]}" tabindex="0" data-id="${t.id}" style="top:${(t.start-a)*PX}px;height:${Math.max(17,t.mins*PX-2)}px;${t.done?'opacity:.5':''}"><b>${esc(t.title)}</b> ${clock(t.start)} · ${dur(t.mins)}</div>`).join('');
 return head(new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'}),'Your day','Move blocks around until the day feels doable.',btn('✦ Fill my day','fill','','','pri')+addBtn('tasks','Task',''))+
 `<div class="grid g4">${stat(dur(planned),'planned')}${stat(dur(Math.max(0,b-a-planned)),'free')}${stat(timed.length,'blocks')}${stat(S.focus+'m','focus block')}</div><div class="grid g2"><section class="card"><div class="between"><div><div class="kick">Tap an empty spot to add · drag a block to move</div><h2>The schedule</h2></div>${overlap?'<span class="chip pink">⚠ Overlapping blocks</span>':''}</div><div class="sched" id="sched" style="height:${(b-a)*PX}px">${lines}${blocks}${nowMin()>a&&nowMin()<b?`<div class="nowline" style="top:${(nowMin()-a)*PX}px"><span>Now ${clock(nowMin())}</span></div>`:''}</div></section><div class="col">${card('Waiting for a time','Unscheduled',(un.map(t=>`<div class="item"><div class="grow">${esc(t.title)}<small>${dur(t.mins)}</small></div>${btn('Place','place',t.id,'','sm')}</div>`).join('')||empty('Everything has a place.'))+(un.length?`<p>${btn('Place them all','fill','','','sm')}</p><small class="mut">A 10 minute breather is left between blocks.</small>`:''),'blue pop')}${topThree()}</div></div>`;
}
function freeSlot(mins){
 const busy=dayTasks().filter(t=>t.start!=null).sort((a,b)=>a.start-b.start);
 let s=Math.ceil(Math.max(toMin(S.start),nowMin())/5)*5;
 for(const t of busy){if(s+mins+10<=t.start)break;s=Math.max(s,t.start+t.mins+10)}
 return s+mins<=toMin(S.end)?s:null;
}
function place(list){let miss=0;list.forEach(t=>{const s=freeSlot(t.mins);if(s==null)miss++;else t.start=s});if(miss)toast(`${miss} didn’t fit before ${S.end}. They can wait.`)}
function week(){
 const off=(new Date().getDay()+6)%7;
 return head('Seven days at a glance','Week','',addBtn('tasks','Task'))+`<div class="grid ga">${[0,1,2,3,4,5,6].map(i=>{const d=addDays(i-off);return `<div class="card ${d===today()?'peach pop':''}"><h2>${nice(d)}</h2>${dayTasks(d).map(t=>`<div class="item ${t.done?'done':''}">${check(t.done,'tdone',t.id,'',t.title)}<div class="grow">${esc(t.title)}</div></div>`).join('')||empty('Clear')}<p>${btn('+ Add','addon',d,'','sm')}</p></div>`}).join('')}</div>`;
}
let monthOff=0;
function month(){
 const b=new Date();b.setDate(1);b.setMonth(b.getMonth()+monthOff);const lead=(b.getDay()+6)%7,len=new Date(b.getFullYear(),b.getMonth()+1,0).getDate();
 let cells=['Mo','Tu','We','Th','Fr','Sa','Su'].map(d=>`<b class="kick">${d}</b>`).join('');
 cells=`<div class="cal" style="margin:0">${cells.replace(/<b class="kick">/g,'<b class="kick" style="min-height:0;background:none">')}</div><div class="cal">${'<span style="background:none"></span>'.repeat(lead)}`;
 for(let i=1;i<=len;i++){const d=iso(new Date(b.getFullYear(),b.getMonth(),i));const ev=[...dayTasks(d),...S.dates.filter(x=>x.date===d),...S.countdowns.filter(x=>x.date===d)];cells+=`<button class="${d===today()?'today':''}" data-act="addon" data-a="${d}">${i}${ev.slice(0,3).map(e=>`<small>• ${esc(e.title)}</small>`).join('')}</button>`}
 const yr=[...S.dates,...S.countdowns,...S.events].filter(x=>daysTo(x.date)>=0).sort((a,b)=>a.date.localeCompare(b.date));
 return head('The bigger picture','Month & Year','',btn('‹','month',-1)+btn('Today','month',0)+btn('›','month',1))+card('Tap a day to add',b.toLocaleDateString(undefined,{month:'long',year:'numeric'}),cells+'</div>')+'<p></p>'+card('Coming up this year','Key dates',yr.map(x=>`<div class="item"><div class="grow">${esc(x.title)}<small>${nice(x.date)}</small></div><b>${daysTo(x.date)}d</b></div>`).join(''));
}
const inbox=()=>head('Unsorted notes','Inbox','Turn each note into a task or bin it.',btn('+ Capture','capture','','','pri'))+(S.inbox.map(x=>`<div class="item"><div class="grow">${esc(x.text)}<small>${x.kind}</small></div>${btn('Make task','totask',x.id,'','sm')}${btn('Delete','del','inbox',x.id,'sm')}</div>`).join('')||empty('Inbox zero. Nice.'));
let tfilter='Open';
const tasks=()=>{const list=S.tasks.filter(t=>tfilter==='All'||(tfilter==='Done')===!!t.done).sort((a,b)=>a.date.localeCompare(b.date));return head('Everything in one list','All tasks','',addBtn('tasks','Task'))+`<div class="row">${['Open','Done','All'].map(f=>btn(f,'tfilter',f,'',tfilter===f?'pri sm':'sm')).join('')}</div>`+(list.map(t=>taskRow(t)).join('')||empty('Nothing here.'))};
let timer={left:0,end:0,id:0};
function focus(){
 const left=timer.id?Math.max(0,Math.round((timer.end-Date.now())/1000)):timer.left||S.focus*60;
 const done=S.focusLog.filter(d=>d===today()).length;
 return head('One thing at a time','Focus timer','')+`<div class="card peach pop" style="text-align:center;padding:40px 16px"><div class="kick">Focus block</div><div class="big" id="clock" style="font-size:84px">${clockS(left)}</div><select id="ftask" aria-label="Task to focus on" style="max-width:320px"><option>Just focus</option>${dayTasks().filter(t=>!t.done).map(t=>`<option>${esc(t.title)}</option>`).join('')}</select><div class="row" style="justify-content:center;margin-top:16px">${btn(timer.id?'Pause':'Start','timer','toggle','','pri')}${btn('Reset','timer','reset')}${[10,25,45].map(m=>btn(m+'m','timer','len',m,S.focus===m?'pri sm':'sm')).join('')}</div><p class="mut">${done} block${done===1?'':'s'} finished today</p></div>`;
}
const clockS=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
const RESET=[['Empty your head','Capture anything still floating around.','capture'],['Clear the inbox','Turn each thought into a task, or let it go.','plan-inbox'],['Check your money','Bills due and safe to spend.','money-overview'],['Glance at your goals','Pick one tiny step for the week.','goals-yearmap'],['Plan meals','Three dinners is plenty.','wellness-meals'],['Choose your top three','Star them for tomorrow.','plan-tasks']];
let rstep=0;
function reset(){
 const wk=addDays(-((new Date().getDay()+6)%7)),done=S.reset[wk]||{},[t,d,link]=RESET[rstep];
 return head('About ten minutes','Weekly reset','One step at a time. Skip any.')+`<div class="steps">${RESET.map((_,i)=>`<i class="${done[i]||i===rstep?'on':''}"></i>`).join('')}</div><div class="card lilac pop"><div class="kick">Step ${rstep+1} of ${RESET.length}</div><h1>${t}</h1><p>${d}</p><div class="row">${btn(link==='capture'?'Capture':'Open',link==='capture'?'capture':'go',link)}${btn(done[rstep]?'✓ Done':'Mark done','rdone',wk,rstep,'pri')}${btn('Back','rstep',-1)}${btn('Next','rstep',1)}</div></div>${Object.values(done).filter(Boolean).length===RESET.length?'<div class="card green" style="margin-top:14px"><h2>Week reset. Well done.</h2></div>':''}`;
}
/* ---------- goals ---------- */
const QN=['Q1','Q2','Q3','Q4'],QM=['Jan – Mar','Apr – Jun','Jul – Sep','Oct – Dec'],GC=['#8ea45a','#3d9488','#e0762b','#9b8ee6'];
const flower=(c,done)=>`<svg width="22" height="22" viewBox="-11 -11 22 22" aria-hidden="true">${done?[0,72,144,216,288].map(a=>`<circle cy="-6" r="4.5" fill="${c}" transform="rotate(${a})"/>`).join('')+'<circle r="3.5" fill="#f4c542"/>':`<circle r="6" fill="none" stroke="${c}" stroke-width="2.5"/>`}</svg>`;
let coach=null;
const COACH={'I can’t get going':'Set a two minute timer and only open what you need.','It looks huge':'Split it up and work on the first piece alone.','I’ve slipped':'Shift one milestone to a later season. That is allowed.','The spark has gone':'Look at your reason for this goal, then do a tiny version.','My plate is full':'Keep one goal active and park the others.'};
function yearmap(){
 const q=Math.floor(new Date().getMonth()/3);
 const garden=`<div class="blooms">${[0,1,2,3].map(n=>`<div class="season ${n===q?'now':''}"><div class="kick">${QM[n]}${n===q?' · now':''}</div><h2>${['Seed','Sprout','Bud','Bloom'][n]}</h2>${S.miles.filter(m=>m.q===n).map(m=>`<button class="bloom" data-act="mdone" data-a="${m.id}" aria-pressed="${!!m.done}">${flower(GC[m.g%4],m.done)}<span>${esc(m.title)}</span></button>`).join('')||'<p class="mut">Resting</p>'}</div>`).join('')}</div>`;
 const qm=S.miles.filter(m=>m.q===q),keys=Object.keys(S.balance);
 const pt=(i,v)=>{const an=i/keys.length*2*Math.PI-Math.PI/2;return[150+Math.cos(an)*v*9,120+Math.sin(an)*v*9]};
 return head(`My year · ${new Date().getFullYear()}`,'Year garden','Each milestone is a bud. It flowers when you get there.',btn('+ Milestone','mnew','','','')+addBtn('goals','Big goal'))+
 `${garden}<div class="row" style="margin-top:10px">${S.goals.map((g,i)=>`<span class="chip" style="border-left:8px solid ${GC[i%4]}">${esc(g.title)}</span>`).join('')}<small class="mut">Tap a flower when you reach it.</small></div><p></p><div class="grid g2">${card(QM[q],'This quarter',bar(qm.filter(m=>m.done).length/(qm.length||1)*100)+(qm.map(m=>`<div class="item ${m.done?'done':''}">${check(m.done,'mdone',m.id,'',m.title)}<div class="grow">${esc(m.title)}<small>${esc(S.goals[m.g]?.title||'')}</small>${m.steps.map((s,i)=>`<small>${check(s.done,'sdone',m.id,i,s.t)} ${esc(s.t)}</small>`).join('')}</div>${m.done?'<span class="chip green">Reached</span>':btn('Break down','break',m.id,'','sm')}</div>`).join('')||empty('No milestones this quarter.')),'',`<span class="chip peach">${QN[q]}</span>`)}<div class="col">${card('A little help','Feeling stuck?',Object.keys(COACH).map(k=>`<div style="margin-top:8px">${btn(k+' ›','coach',k,'',coach===k?'pri':'')}</div>${coach===k?`<p><b>${COACH[k]}</b></p>`:''}`).join(''),'yellow pop')}${card('Where you are','Life balance',`<svg viewBox="0 0 300 240" style="width:100%">${[3,6,10].map(v=>`<polygon points="${keys.map((_,i)=>pt(i,v)).join(' ')}" fill="none" stroke="var(--line)"/>`).join('')}<polygon points="${keys.map((k,i)=>pt(i,S.balance[k])).join(' ')}" fill="#9b8ee655" stroke="#9b8ee6" stroke-width="2"/>${keys.map((k,i)=>{const[x,y]=pt(i,12.2);return `<text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" fill="currentColor">${k}</text>`}).join('')}</svg>`,'',btn('Re-rate','rate','','','sm'))}</div></div>`;
}
/* ---------- money ---------- */
function safe(){
 const cash=sum(S.accounts.filter(a=>a.type==='Checking'||a.type==='Cash'),a=>a.bal),days=Math.max(1,daysTo(S.payday)),due=sum(S.bills.filter(b=>!b.paid&&b.date<=S.payday),b=>b.amt);
 return{cash,days,due,free:cash-due,day:(cash-due)/days};
}
function overview(){
 const s=safe(),jar=sum(S.jars,j=>j.saved),owe=-sum(S.accounts.filter(a=>a.bal<0),a=>a.bal),net=sum(S.accounts,a=>a.bal);
 return head('Balances and bills','Money','All your accounts, side by side.',btn('⇄ Move','move')+btn('↑ Money out','flow',-1)+btn('↓ Money in','flow',1,'','pri'))+
 `<div class="card mint pop grid g2" style="box-shadow:3px 4px 0 var(--shadow)"><div><div class="kick">Daily spending room</div><div class="big">${money(s.day)} <small class="mut" style="font-size:14px">a day</small></div><p>${money(s.free)} free for the next ${s.days} day${s.days===1?'':'s'}, after bills.</p><div class="row">${btn('Show the maths','maths','','','pri')}${btn('Next payday '+nice(S.payday),'payday')}</div></div><div class="grid" style="grid-template-columns:1fr 1fr;margin:0">${[['Cash to spend',s.cash],['In savings jars',jar],['Owed on cards and loans',owe],['Net worth',net]].map(([l,v])=>`<div class="card"><small class="mut">${l}</small><h2>${money(v)}</h2></div>`).join('')}</div></div><div class="kick">Use “Correct balance” if a figure looks off</div><h2>Accounts</h2><p></p><div class="grid ga">${S.accounts.map(a=>`<div class="card pop ${a.color}"><div class="between"><div><b>${esc(a.name)}</b><br><small class="mut">${a.type}</small></div>${btn('✎','edit','accounts',a.id,'sm')}</div><div class="big">${money(Math.abs(a.bal))}${a.bal<0?' <small style="font-size:12px">owed</small>':''}</div><div class="row">${btn('Correct balance','bank',a.id,'','sm')}${btn(a.bal<0?'Pay it':'⇄ Move','move',a.id,'','sm')}</div></div>`).join('')}<div class="card" style="display:grid;place-items:center">${addBtn('accounts','Add an account','')}</div></div>`;
}
function spending(){
 const m=today().slice(0,7),month=S.tx.filter(t=>t.date.startsWith(m)),inn=sum(month.filter(t=>t.amt>0),t=>t.amt),out=-sum(month.filter(t=>t.amt<0),t=>t.amt),cats={};month.filter(t=>t.amt<0).forEach(t=>cats[t.cat]=(cats[t.cat]||0)-t.amt);
 return head('This month','Spending','',addBtn('tx','Entry'))+`<div class="grid g3">${stat(money(inn),'money in','green')}${stat(money(out),'money out','peach')}${stat(money(inn-out),'left over','blue')}</div><div class="grid g2">${card('Newest first','Entries',[...S.tx].sort((a,b)=>b.date.localeCompare(a.date)).map(t=>`<div class="item"><div class="grow">${esc(t.title)}<small>${esc(t.cat)} · ${nice(t.date)}</small></div><b>${money(t.amt)}</b>${btn('✎','edit','tx',t.id,'sm')}</div>`).join(''))}${card('Where it went','By category',Object.entries(cats).map(([k,v])=>`<p>${esc(k)} · ${money(v)}${bar(v/(out||1)*100)}</p>`).join('')||empty('No spending yet.'))}</div>`;
}
const bills=()=>head('No surprise charges','Bills & subs',`${money(sum(S.bills.filter(b=>!b.paid),b=>b.amt))} still to pay.`,addBtn('bills','Bill'))+[...S.bills].sort((a,b)=>a.date.localeCompare(b.date)).map(b=>`<div class="item ${b.paid?'done':''}">${check(b.paid,'paid',b.id,'','Paid: '+b.title)}<div class="grow">${esc(b.title)}<small>due ${nice(b.date)}</small></div><b>${money(b.amt)}</b>${btn('✎','edit','bills',b.id,'sm')}</div>`).join('');
const jars=()=>listPage('jars','Save for something','Savings jars','',j=>`<h2>${esc(j.name)}</h2><div class="big">${money(j.saved)}</div><small>of ${money(j.target)}</small>${bar(j.saved/(j.target||1)*100)}`,j=>btn('+ Add money','jar',j.id,'','sm pri'));
const debt=()=>listPage('debts','Highest interest first','Debt payoff',`Total left: ${money(sum(S.debts,d=>d.left))}.`,d=>`<h2>${esc(d.name)}</h2><div class="big">${money(d.left)}</div><small>${d.rate}% · ${money(d.pay)} a month · ${payoff(d)}</small>${bar((1-d.left/(d.total||1))*100)}`,d=>btn('✓ Paid this month','dpay',d.id,'','sm pri'));
function payoff(d){let l=d.left,n=0;while(l>0&&n<600){l+=l*d.rate/1200-d.pay;n++}return n>=600?'payment too small to clear it':`about ${n} month${n===1?'':'s'} to go`}
function networth(){
 const own=S.accounts.filter(a=>a.bal>=0),owe=S.accounts.filter(a=>a.bal<0),o=sum(own,a=>a.bal),w=-sum(owe,a=>a.bal)+sum(S.debts.filter(d=>!owe.some(a=>a.name===d.name)),d=>d.left);
 const rows=l=>l.map(a=>`<div class="item"><div class="grow">${esc(a.name)}</div><b>${money(Math.abs(a.bal??a.left))}</b></div>`).join('');
 return head('Own minus owe','Net worth','')+`<div class="grid g3">${stat(money(o),'you own','green')}${stat(money(w),'you owe','peach')}${stat(money(o-w),'net worth','lilac')}</div><div class="grid g3" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">${card('Assets','You own',rows(own))}${card('Debts','You owe',rows([...owe,...S.debts.filter(d=>!owe.some(a=>a.name===d.name))]))}</div>`;
}
function wish(){
 const off=(new Date().getDay()+6)%7;
 return head('Sleep on it first','Wishlist & no-spend','Give it two days. If you still want it, great.',addBtn('wish','Wish'))+card('Tap a day you spent nothing on extras','No-spend days',`<div class="row" style="margin-top:8px">${[0,1,2,3,4,5,6].map(i=>{const d=addDays(i-off);return btn(nice(d),'nospend',d,'',S.nospend[d]?'pri sm':'sm')}).join('')}</div>`,'green')+S.wish.map(w=>`<div class="item"><div class="grow">${esc(w.title)}<small>${money(w.cost)} · waiting ${-daysTo(w.date)} days</small></div>${btn('✎','edit','wish',w.id,'sm')}</div>`).join('');
}
/* ---------- wellness ---------- */
function habits(){
 const off=(new Date().getDay()+6)%7,wk=[0,1,2,3,4,5,6].map(i=>addDays(i-off));
 return head('Aim for a number per week','Habits & routines','Checklists start fresh each morning. Skipping a day costs nothing.',addBtn('routines','Routine','')+addBtn('habits','Habit'))+`<div class="grid g2">${card('Resets every morning','Today’s routines',S.routines.map(r=>{const d=r.done[today()]||[];return `<div class="card yellow" style="margin-top:10px"><div class="between"><b>${esc(r.name)} · ${d.filter(Boolean).length}/${r.steps.length}</b><span>${btn('▶ Start','run',r.id,'','sm pri')} ${btn('✎','edit','routines',r.id,'sm')}</span></div>${r.steps.map((s,i)=>`<div class="item ${d[i]?'done':''}">${check(d[i],'rstepdone',r.id,i,s)}<div class="grow">${esc(s)}</div></div>`).join('')}</div>`}).join(''))}${card('This week','Habits',S.habits.map(h=>{const n=wk.filter(d=>h.days[d]).length;return `<div style="margin-top:14px"><div class="between"><b>${esc(h.name)}</b><span>${n}/${h.target} ${btn('✎','edit','habits',h.id,'sm')}</span></div><div class="row" style="margin-top:6px">${wk.map((d,i)=>btn('MTWTFSS'[i],'habit',h.id,d,h.days[d]?'pri sm':'sm')).join('')}</div>${bar(n/(h.target||1)*100)}</div>`}).join(''))}</div>`;
}
function run(id,i){
 const r=S.routines.find(x=>x.id===id);
 if(i>=r.steps.length)return modal(r.name,'All done 🎉','<p>Routine complete.</p>',null);
 modal(`${r.name} · step ${i+1} of ${r.steps.length}`,esc(r.steps[i]),`<div class="steps">${r.steps.map((_,n)=>`<i class="${n<=i?'on':''}"></i>`).join('')}</div>`,()=>{(r.done[today()]??=[])[i]=true;save();render();run(id,i+1);return false},'Done, next');
}
const meals=()=>head('Good enough is good','Meals & groceries','Three dinners planned is a win.')+`<div class="grid g2">${card('This week','Dinners',['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,i)=>`<label>${d}<input data-change="meal" data-a="${i}" value="${esc(S.meals[i]||'')}" placeholder="Not decided"></label>`).join(''),'green pop')}${card('Tick as you go','Shopping list',(S.shop.map(x=>`<div class="item ${x.done?'done':''}">${check(x.done,'shop',x.id,'',x.title)}<div class="grow">${esc(x.title)}</div>${btn('✕','del','shop',x.id,'ghost sm')}</div>`).join('')||empty('List is empty.'))+`<p>${addBtn('shop','Item','')}</p>`)}</div>`;
const meds=()=>head('Tap when taken','Meds','A record only. Follow your prescriber’s advice.',addBtn('meds','Medication'))+[...S.meds].sort((a,b)=>a.time.localeCompare(b.time)).map(m=>`<div class="item ${m.taken[today()]?'done':''}">${check(m.taken[today()],'med',m.id,'',m.name)}<div class="grow">${esc(m.name)}<small>${m.time} · taken ${Object.values(m.taken).filter(Boolean).length} days</small></div>${btn('✎','edit','meds',m.id,'sm')}</div>`).join('');
const sleep=()=>listPage('sleep','Rest counts','Sleep',S.sleep.length?`Average ${(sum(S.sleep,s=>s.hours)/S.sleep.length).toFixed(1)} hours.`:'',s=>`<div class="kick">${nice(s.date)}</div><div class="big">${s.hours}h</div><span class="chip">${s.quality}</span>`);
/* ---------- mind ---------- */
let hist='Week',over='Month';
function mood(){
 const tm=todayMood(),n=hist==='Week'?7:30,by=Object.fromEntries(S.moods.map(m=>[m.date,m]));
 const seg=(cur,opts,act)=>`<div class="row">${opts.map(o=>btn(o,act,o,'',cur===o?'pri sm':'sm')).join('')}</div>`;
 let h;
 if(hist==='Calendar'){h='<div class="cal">';for(let i=34;i>=0;i--){const d=addDays(-i),m=by[d];h+=`<button data-act="mday" data-a="${d}" ${m?`style="background:${MOODS[m.mood][1]};color:#2f211a"`:''}>${+d.slice(8)}</button>`}h+='</div>'}
 else{h='<div class="hist">';for(let i=n-1;i>=0;i--){const d=addDays(-i),m=by[d];h+=`<div data-act="mday" data-a="${d}" style="cursor:pointer"><i style="height:${m?20+m.mood*18:5}%;${m?`background:${MOODS[m.mood][1]}`:''}"></i>${n===7?nice(d).slice(0,3):''}</div>`}h+='</div>'}
 const span={Week:7,Month:30,'3 months':90}[over],ins=S.moods.filter(m=>daysTo(m.date)>-span),counts=MOODS.map((_,i)=>ins.filter(m=>m.mood===i).length);
 const feel={};ins.filter(m=>m.mood>=3).forEach(m=>m.feel.forEach(f=>feel[f]=(feel[f]||0)+1));
 const avg=k=>ins.length?(sum(ins,m=>m[k]+1)/ins.length).toFixed(1):'–';
 return head('Your check-ins over time','Mood & energy','Log a mood and energy level, then look for patterns.',btn('+ Check in','checkin','','','pri'))+
 `<div class="card pop ${tm?'green':'yellow'}" style="text-align:center">${tm?`<div style="transform:scale(1.5);margin:14px;display:inline-block">${face(tm.mood)}</div><h1>I’m feeling ${MOODS[tm.mood][0].toLowerCase()}</h1><p class="row" style="justify-content:center"><span class="chip">⚡ Energy ${ENERGY[tm.energy].toLowerCase()}</span>${tm.feel.map(f=>`<span class="chip">${f}</span>`).join('')}</p>${btn('✎ Add details','checkin','','','pri')}`:`<h1>How are you feeling?</h1><p>No check-in yet today.</p>${btn('Check in','checkin','','','pri')}`}</div><p></p><div class="grid g2">${card('Tap a day for details','Mood history',h,'',seg(hist,['Week','30 days','Calendar'],'hist'))}${card(`${ins.length} check-ins`,'Mood overview',`<div class="stack">${counts.map((c,i)=>c?`<span style="flex:${c};background:${MOODS[i][1]}" title="${MOODS[i][0]}">${c}</span>`:'').join('')}</div><div class="row">${MOODS.map(m=>`<small><span style="color:${m[1]}">●</span> ${m[0]}</small>`).join('')}</div><div class="grid" style="grid-template-columns:1fr 1fr;margin-top:10px">${stat(avg('mood'),'average mood')}${stat(avg('energy'),'average energy')}</div>`,'',seg(over,['Week','Month','3 months'],'over'))}</div>${card('Patterns from your good days','What lifts you',`<div class="row" style="margin-top:8px">${Object.entries(feel).sort((a,b)=>b[1]-a[1]).map(([f,c])=>`<span class="chip">${esc(f)} · ${c}</span>`).join('')||'Keep checking in.'}</div>`,'yellow')}`;
}
let ci;
function checkin(){
 const t=todayMood();ci={mood:t?.mood??3,energy:t?.energy??2,feel:new Set(t?.feel),with:new Set(t?.with),note:t?.note||''};drawCheckin();
}
function drawCheckin(){
 const chips=(list,set,k)=>`<div class="row">${list.map(f=>`<button type="button" class="chip ${ci[set].has(f)?'on':''}" data-act="ci" data-a="${k}" data-b="${f}">${f}</button>`).join('')}</div>`;
 modal('Today','Check in',`${moodPick(ci.mood,ci.energy,'ci')}<label>Feelings (pick any)</label>${chips(['Calm','Focused','Grateful','Proud','Excited','Hopeful','Tired','Anxious','Overwhelmed','Restless','Irritable','Lonely','Sad','Bored'],'feel','feel')}<label>Who were you with?</label>${chips(['Alone','Partner','Family','Friends','Coworkers','Pets'],'with','with')}<label>Anything else? (optional)<textarea id="cinote" placeholder="What happened, what helped…">${esc(ci.note)}</textarea></label>`,()=>{setMood({mood:ci.mood,energy:ci.energy,feel:[...ci.feel],with:[...ci.with],note:$('#cinote').value})},'Save check-in');
}
function setMood(o){const t=todayMood();if(t)Object.assign(t,o);else S.moods.push({id:uid(),date:today(),mood:2,energy:2,feel:[],with:[],note:'',...o})}
const journal=()=>head('A few lines is enough','Journal',`Prompt: what was one thing that went okay today?`,addBtn('journal','Entry'))+[...S.journal].sort((a,b)=>b.date.localeCompare(a.date)).map(j=>`<div class="item"><div class="grow" style="white-space:pre-wrap">${esc(j.text)}<small>${nice(j.date)}</small></div>${btn('✎','edit','journal',j.id,'sm')}</div>`).join('');
const affirm=()=>listPage('affirm','Words to keep close','Affirmations & future self','Write to the person you are becoming.',a=>`<h2>“${esc(a.text)}”</h2>`);
function dopamine(){
 return head('Pick a lift, not a scroll','Dopamine menu','Ready-made choices for when your brain wants something.',btn('🎲 Surprise me','surprise')+addBtn('dopamine','Item'))+`<div class="grid ga">${['Starter','Main','Side','Dessert'].map((s,i)=>`<div class="card pop ${COLORS[i]}"><div class="kick">${['Quick spark','Longer reset','Add to a chore','Treat'][i]}</div><h2>${s}s</h2>${S.dopamine.filter(d=>d.size===s).map(d=>`<div class="item"><div class="grow">${esc(d.title)}</div>${btn('✎','edit','dopamine',d.id,'sm')}</div>`).join('')}</div>`).join('')}</div>`;
}
/* ---------- people ---------- */
const initials=n=>esc(n.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase());
function circle(){
 const due=S.people.filter(p=>-daysTo(p.last)>=p.every),soon=S.dates.filter(d=>daysTo(d.date)>=0&&daysTo(d.date)<=30).sort((a,b)=>a.date.localeCompare(b.date));
 const rings=[0,1,2].map(r=>S.people.filter(p=>p.ring===r));
 const orbit=`<div class="tiers">${['Closest','Close','Wider circle'].map((n,i)=>`<div class="tier"><div class="kick">${n}</div><div class="row">${rings[i].map(p=>`<button class="chip" style="${due.includes(p)?'border:2px solid var(--acc)':''}" data-act="edit" data-a="people" data-b="${p.id}">${esc(p.name)}</button>`).join('')||'<span class="mut">Nobody yet</span>'}</div></div>`).join('')}</div>`;
 return head('Stay in touch','My people','',addBtn('people','Person'))+`<div class="card pink pop grid g2" style="box-shadow:3px 4px 0 var(--shadow)"><div><h2>Your people</h2><p>A pink outline means it has been a while.</p><div class="grid g3">${stat(due.length,'to catch up with')}${stat(soon.length,'dates in 30 days')}${stat(S.gifts.length,'gift ideas')}</div></div>${orbit}</div><div class="grid g2">${card('Overdue a hello','Say hi',due.map(p=>`<div class="item"><span class="av">${initials(p.name)}</span><div class="grow">${esc(p.name)}<small>Last talked ${-daysTo(p.last)} days ago · every ${p.every}</small>${p.ask?`<span class="chip yellow">Ask about: ${esc(p.ask)}</span>`:''}</div>${btn('✓ We talked','talked',p.id,'','sm pri')}</div>`).join('')||empty('You’re all caught up.'))}<div class="col">${card('Next 30 days','Coming up',soon.map(d=>`<div class="item"><div class="grow">${esc(d.title)}<small>${nice(d.date)}</small></div><b>${daysTo(d.date)}d</b></div>`).join('')||empty('Nothing soon.'),'',btn('All dates','go','people-dates','','sm'))}${card('Catch-up log','Recently',S.log.slice(-6).reverse().map(l=>`<div class="item"><div class="grow">${esc(l.who)}<small>${esc(l.text)}</small></div><small>${nice(l.date)}</small></div>`).join(''))}</div></div>`;
}
/* ---------- the rest ---------- */
const recurring=(key,title,kick)=>listPage(key,kick,title,'',c=>`<h2>${esc(c.title)}</h2><p>Every ${c.every} days · last ${nice(c.last)}</p><span class="chip">${-daysTo(c.last)>=c.every?'Due now':`Due in ${c.every+daysTo(c.last)} days`}</span>`,c=>btn('✓ Done today','chore',key,c.id,'sm pri'));
const PAGES={'plan-day':planDay,'plan-week':week,'plan-month':month,'plan-inbox':inbox,'plan-tasks':tasks,'plan-focus':focus,'plan-reset':reset,
'plan-projects':()=>listPage('projects','One next action each','Projects','',p=>`<h2>${esc(p.name)}</h2><p>Next: ${esc(p.next)}</p>${p.progress}%${bar(p.progress)}`,p=>btn('Next → task','ptask',p.id,'','sm pri')),
'plan-countdowns':()=>listPage('countdowns','Make time visible','Countdowns','',c=>`<div class="big">${daysTo(c.date)}</div><div class="kick">days until</div><h2>${esc(c.title)}</h2><small>${nice(c.date)}</small>`),
'goals-vision':()=>listPage('vision','What you are building towards','Vision board','',v=>`<div class="card ${esc(v.color)}" style="min-height:130px;display:grid;place-items:center;text-align:center"><h1 style="font-size:22px">${esc(v.title)}</h1></div>`),
'goals-smart':()=>listPage('goals','Specific and doable','Smart goals','',g=>`<h2>${esc(g.title)}</h2><p>Why: ${esc(g.why)}<br>By ${nice(g.due)}</p>${g.progress}%${bar(g.progress)}`),
'goals-yearmap':yearmap,'goals-affirm':affirm,'goals-lookback':()=>simple('lookback','Proof you move forward','Look back'),
'money-overview':overview,'money-spending':spending,'money-bills':bills,'money-jars':jars,'money-debt':debt,'money-networth':networth,'money-wish':wish,
'wellness-habits':habits,'wellness-meals':meals,'wellness-meds':meds,'wellness-sleep':sleep,'wellness-movement':()=>listPage('moves','Any movement counts','Movement','',m=>`<h2>${esc(m.title)}</h2><p>${m.mins} min · ${nice(m.date)}</p>`),
'mind-mood':mood,'mind-journal':journal,'mind-gratitude':()=>simple('gratitude','Small good things','Gratitude'),'mind-therapy':()=>simple('therapy','Bring it to your session','Therapy notes'),'mind-triggers':()=>simple('triggers','Plan for the hard moments','Triggers & coping'),'mind-dopamine':dopamine,
'people-circle':circle,'people-dates':()=>simple('dates','Never forget','Birthdays & dates'),
'people-gifts':()=>listPage('gifts','Save ideas when you hear them','Gift bank','',g=>`<div class="kick">For ${esc(g.who)}</div><h2>${esc(g.idea)}</h2><p>${money(+g.price||0)}</p>`),
'people-events':()=>listPage('events','Hosting without panic','Events & hosting','',e=>`<div class="kick">${nice(e.date)}</div><h2>${esc(e.title)}</h2><p>${esc(e.todo)}</p>`),
'household-chores':()=>recurring('chores','Cleaning','Little and often'),'household-upkeep':()=>recurring('upkeep','Home upkeep','The things you forget'),'household-pets':()=>simple('pets','Care for your companions','Pets'),'household-docs':()=>simple('docs','Where it is and when it expires','Documents'),
'learn-courses':()=>simple('courses','Keep your place','Courses'),'learn-books':()=>simple('books','Reading list','Books'),'learn-notes':()=>simple('notes','Keep what you learn','Notes'),
'explore-bucket':()=>listPage('bucket','Someday, maybe','Bucket list','',b=>`<h2>${b.done?'✓ ':''}${esc(b.title)}</h2>`,b=>btn(b.done?'Undo':'Did it','bdone',b.id,'','sm pri')),
'explore-trips':()=>simple('trips','Things to look forward to','Trips'),'explore-ideas':()=>simple('ideas','Catch them while fresh','Ideas'),
'career-jobs':()=>simple('jobs','Track applications','Job tracker'),'career-wins':()=>simple('wins','Evidence for hard days','Wins'),'career-skills':()=>simple('skills','Growing slowly','Skills')};
