{
const $=q=>document.querySelector(q),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const P={ok:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',busy:'<circle cx="12" cy="12" r="9" stroke-dasharray="4 3.1"/>',idle:'<circle cx="12" cy="12" r="9"/>',err:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.1"/>',
down:'<path d="m6 9 6 6 6-6"/>',right:'<path d="m9 6 6 6-6 6"/>',pin:'<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',col:'<path d="m11 6-6 6 6 6M19 6l-6 6 6 6"/>',exp:'<path d="m13 6 6 6-6 6M5 6l6 6-6 6"/>',
gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',check:'<path d="m5 12 5 5 9-10"/>',grip:'<path d="M9 6v.1M15 6v.1M9 12v.1M15 12v.1M9 18v.1M15 18v.1"/>',up:'<path d="m6 15 6-6 6 6"/>',target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d},iso=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-'),md=n=>iso(day(n)).slice(5).replace('-',''),
hm=()=>new Date().toTimeString().slice(0,5),stamp=()=>iso(new Date())+' '+hm(),clone=o=>JSON.parse(JSON.stringify(o));

/* Harness registry: one entry is one panel. Adding a tool means adding an entry. */
const H={
 claude:{name:'Claude',c:'--claude',code:'Q',win:'claude',ch:[['Hieda (Supabase)','ok','Handshake OK'],['Google Drive','ok','Handshake OK'],['Slack','ok','Reported by the app']]},
 code:{name:'Claude Code',c:'--code',code:'C',win:'code',ch:[['Hieda (Supabase)','ok','Handshake OK'],['Unreal editor','ok','Handshake OK'],['Perforce','ok','Handshake OK'],['Session pipe','ok','Reachable']]},
 gpt:{name:'GPT',c:'--gpt',code:'G',win:'gpt',ch:[['GitHub','ok','Handshake OK'],['Hieda (Supabase)','off','Not set up for this tool']]},
 gemini:{name:'Gemini CLI',c:'--gemini',code:'M',win:'gemini',ch:[['GitHub','ok','Handshake OK']]}};
const APPS={claude:'Claude',code:'Claude Code',gpt:'GPT',gemini:'Gemini CLI',unreal:'Unreal Editor',p4:'Perforce',slack:'Slack',obsidian:'Obsidian',browser:'Browser',perm:'Privacy & Security'};
const DEF={harness:['claude','code','gpt'],shortPos:'above',focusPos:'below',rest:100,maxFocus:3,tagCap:3,confirm:'enter',titleClick:'edit',hover:200,notify:true,shorts:['unreal','p4','slack','obsidian']};
const fresh=()=>({set:clone(DEF),punch:'out',since:'',dirty:[],br:{},done:{},os:'win',col:false,hid:false,edit:'',pick:{},first:true,next:{claude:48,code:113,gpt:10,gemini:4},
 wins:[{a:'unreal'},{a:'code',v:'C109'}],
 ses:[
 {id:'Q42',app:'claude',date:md(0),title:'Review nav mesh fix plan',mark:'!',st:'pending',proj:'Sky Harbor',task:'t1',ask:'Post the review summary to Slack #sky-harbor?',log:['Compare the two fixes for the gaps under the bridge.','Option B keeps the bake time flat. I have a summary ready to post.']},
 {id:'Q45',app:'claude',date:md(0),title:'Panel requirements',mark:'?',st:'idle',proj:'A SIP',task:'t2',pin:1,log:['List what we decided for the panel.','Done. One open point: who may take over a punch-in?']},
 {id:'Q39',app:'claude',date:md(-1),title:'Save file migration risks',mark:'',st:'busy',proj:'Sky Harbor',task:'t4',log:['What breaks if we change the save header?','Checking the three older versions now.']},
 {id:'Q31',app:'claude',date:md(-4),title:'Lighting pass checklist',mark:'✓',st:'idle',proj:'Sky Harbor',log:['Make a checklist for the harbour lighting pass.','Here are 11 checks, in the order you walk the level.']},
 {id:'o1',app:'claude',off:1,date:md(0),title:'Oven temperature for bagels',mark:'',st:'idle',proj:'',log:['What temperature for bagels?','230 °C, about 18 minutes.']},
 {id:'C109',app:'code',date:md(0),title:'Fix nav mesh gaps under bridge',mark:'',st:'busy',proj:'Sky Harbor',task:'t1',log:['Apply option B and rebuild the nav mesh.','Editing NavBridgeModifier.cpp, then a test bake.']},
 {id:'C112',app:'code',date:md(0),title:'Mac window focus test',mark:'!',st:'idle',proj:'A SIP',task:'t3',log:['Write a small focus test for macOS.','Test is ready. It needs a run on the MacBook.']},
 {id:'C98',app:'code',date:md(-2),title:'Shader compile stutter',mark:'✗',st:'idle',proj:'Sky Harbor',log:['Profile the stutter on first load.','Dropped: the engine update fixed it.']},
 {id:'G7',app:'gpt',date:md(-1),title:'Name ideas for harbour districts',mark:'?',st:'idle',proj:'Sky Harbor',task:'t6',log:['Give me names for four districts.','Four sets are ready. Pick one to continue.']},
 {id:'G9',app:'gpt',date:md(0),title:'Second opinion on save format',mark:'',st:'idle',proj:'Sky Harbor',task:'t4',log:['Binary or JSON for the save header?','Binary, with a version number first.']},
 {id:'M3',app:'gemini',date:md(0),title:'Summarise playtest clips',mark:'',st:'busy',proj:'Sky Harbor',task:'t5',log:['Summarise the six clips.','Clip 4 of 6.']}],
 tasks:[
 T('t1','Close the nav mesh gaps under the bridge','today',0,'Sky Harbor',['bug','ai','blocked-by-review','ship-this-week'],'Approve the plan, then rebuild','Nav mesh gaps',['AI-412'],['88123']),
 T('t2','Settle the panel requirements','today',0,'A SIP',['design','docs'],'Decide who can take over a punch-in','Panel requirements'),
 T('t3','Test window focus on the MacBook','today',1,'A SIP',['mac'],'Run the C112 test',''),
 T('t4','Pick the new save file format','today',2,'Sky Harbor',['design','risk'],'Compare Q39 and G9','Save file format',['CORE-77']),
 T('t5','Read the playtest feedback','today',0,'Sky Harbor',['review'],'Start with the six clips',''),
 T('t6','Name the harbour districts','backlog',6,'Sky Harbor',['writing'],'',''),
 T('t7','Clean up old Perforce shelves','backlog',9,'Upkeep',['cleanup'],'','',[],['87990','88002']),
 T('t8','Try a lighter window framework','backlog',12,'A SIP',['research'],'',''),
 T('t9','Lighting pass checklist','archive',-4,'Sky Harbor',['review'],'','')],
 focus:['t1','t2'],
 tags:{p:['Sky Harbor','A SIP','Upkeep'],a:['bug','ai','design','docs','mac','risk','review','writing','cleanup','research','blocked-by-review','ship-this-week']},
 notes:{
 'Nav mesh gaps':'## Purpose\nEnemies stop at the harbour bridge because the nav mesh has holes under it.\n\n## Assessment\nThe bridge collision is thinner than one nav cell. See [[Agent sizes]].\n\n## Direction\n- Option B: a nav modifier on the bridge\n- Keep the bake time flat\n- Check it against [[Save file format]] before shipping',
 'Panel requirements':'## Purpose\nOne panel that shows every AI session and today’s focus.\n\n## Direction\n- Each tool is one adapter\n- [[Punch card sync]] decides which side is in charge\n- Workflow first, memory use last',
 'Save file format':'## Purpose\nChange the save header without breaking old saves.\n\n## Assessment\nThree older versions are still in use.\n\n## Direction\n- Put a version number first\n- Related work: [[Nav mesh gaps]]',
 'Punch card sync':'## Rule\nPunch in: pull from Hieda, then lock it. Local is in charge.\nPunch out: push the changes, then unlock it.\n\nUsed by [[Panel requirements]].',
 'Agent sizes':'## Sizes\n- Guard: 42 cm radius\n- Dockhand: 34 cm radius\n\nUsed by [[Nav mesh gaps]].'}});
function T(id,title,b,due,proj,attrs,next,note,tk=[],cl=[]){return{id,title,b,due:iso(day(due)),plan:iso(day(Math.min(due,0))),proj,attrs,next,note,tk,cl,rep:{},cr:iso(day(-6))+' 10:12',up:iso(day(-1))+' 18:40'}}
let S,ov=null,undo=null,hoverT,drag=null,busyKey=0,tab='today',query='',setTab='tools';
const task=i=>S.tasks.find(t=>t.id===i),ses=i=>S.ses.find(s=>s.id===i),later=(f,ms)=>setTimeout(f,ms);
const todo=()=>S.tasks.filter(t=>t.b==='today'&&!S.focus.includes(t.id)&&!t.del);

/* Titles: Hieda builds the string, the panel only shows it. */
const parts=s=>s.off?['[One-Off]','',s.title,'']:[`[${s.date}]`,s.mark?`[${s.mark}]`:'',s.title,`[${s.id}]`];
const full=s=>parts(s).filter(Boolean).join(' ');
const tt=(s,d='')=>{const[a,m,t,z]=parts(s);return`<span class="tt" ${d} title="${esc(full(s))}"><i>${a}</i>${m?`<i class="${s.mark==='✓'?'d':'a'}">${m}</i>`:''}<span class="el">${esc(t)}</span>${z?`<i>${z}</i>`:''}</span>`};
const ts=(s,d)=>`<span class="tt" ${d} title="${esc(full(s))}"><i class="dt">${s.off?'[One-Off]':`[${s.date}]`}</i>${s.mark&&!s.off?`<i class="${s.mark==='✓'?'d':'a'}">[${s.mark}]</i>`:''}<span class="el">${esc(s.title)}</span></span>`;
const rank=s=>s.st==='pending'?0:s.st==='busy'?1:2;
const list=a=>S.ses.filter(s=>s.app===a).sort((x,y)=>rank(x)-rank(y));
const cur=a=>ses(S.pick[a])||list(a)[0];
const chans=a=>H[a].ch.map(([n,st,d])=>{
 if(a==='claude'&&n==='Google Drive'&&S.br.mcp)return[n,'err','No answer, HTTP 502'];
 if(a==='code'&&n==='Unreal editor'&&S.br.disagree)return[n,'warn','App says connected. Direct check got no reply.'];
 if(n.startsWith('Hieda')&&st==='ok'&&S.br.remote)return[n,'err','Supabase is unreachable'];
 return[n,st,d]});
const worst=a=>{const c=chans(a).map(x=>x[1]);return c.includes('err')?'err':c.includes('warn')?'warn':''};
const broken=a=>a==='gpt'&&S.br.adapter;
const stWord=s=>s.st==='pending'?'Waiting for you':s.st==='busy'?'Working':s.mark==='✓'?'Done':s.mark==='✗'?'Dropped':s.mark==='!'?'Needs action':s.mark==='?'?'Needs a decision':'Ready';

function toast(m,k='',act){const e=document.createElement('div');e.className='to '+k;e.innerHTML=`<span>${esc(m)}</span>${act?`<button data-do="${act[1]}" data-id="${esc(act[2]||'')}">${esc(act[0])}</button>`:''}`;
 const b=$('#toasts');while(b.children.length>2)b.firstChild.remove();b.append(e);later(()=>e.remove(),act?8000:4200)}
function did(k){if(!S.done[k]){S.done[k]=1;rSim()}}
/* Every edit goes through here: blocked unless punched in, undoable, counted for sync. */
function edit(desc,fn,msg){
 if(S.punch!=='in'){toast(S.br.lock?'The MacBook is punched in, so this is read only.':'Punch in first. Hieda is in charge until you do.','w',S.br.lock?['Details','punch']:['Punch in','punchIn']);all();return false}
 undo=clone({tasks:S.tasks,focus:S.focus,ses:S.ses,dirty:S.dirty,tags:S.tags,notes:S.notes});fn();S.dirty.push(desc);all();if(msg)toast(msg,'',['Undo','undo']);return true}
const touch=t=>t.up=stamp();

/* ---------- strip ---------- */
function frame(a){const h=H[a],s=cur(a),n=list(a).length-1;
 if(S.col)return`<div class="fr ${broken(a)?'broken':worst(a)}" style="--c:var(${h.c})" data-do="jump" data-id="${s?.id||''}" data-app="${a}" tabindex="0">${circ(a,s)}<b>${esc(s?.off?h.name:s?.id||h.name)}</b></div>`;
 if(broken(a))return`<div class="fr broken" id="fr-${a}" data-app="${a}" data-do="chan" data-id="${a}" tabindex="0"><button class="st c-err" data-do="chan" data-id="${a}" aria-label="What went wrong">${ic('err')}</button><div class="tx"><div class="el" style="font-weight:600">Can’t read ${h.name}</div><div class="sb el">Last seen: ${esc(s?full(s):'')}</div></div><button class="bt" style="min-height:32px" data-do="retry">Retry</button></div>`;
 if(!s)return`<div class="fr" id="fr-${a}" style="--c:var(${h.c})" data-app="${a}">${circ(a)}<div class="tx sb">No sessions in ${h.name}</div></div>`;
 return`<div class="fr ${worst(a)} ${s.st==='pending'?'pn':''}" id="fr-${a}" style="--c:var(${h.c})" data-do="jump" data-id="${s.id}" data-app="${a}" tabindex="0" aria-label="Jump to ${esc(full(s))}">${circ(a,s)}
 <div class="tx">${S.edit===s.id?`<input class="inp" style="height:32px" id="ren" value="${esc(s.title)}" aria-label="Session title">`:ts(s,`data-do="title" data-id="${s.id}"`)+`<div class="sb el">${s.off?'':`[${s.id}] `}${h.name}, ${stWord(s).toLowerCase()}</div>`}</div>
 ${s.st==='pending'?`<button class="pill" data-do="confirm" data-id="${s.id}">Confirm</button>`:''}
 <button class="ib pin ${s.pin?'on':''}" data-do="pin" data-id="${s.id}" aria-label="${s.pin?'Unpin':'Pin'}" title="${s.pin?'Unpin':'Pin'}">${ic('pin')}</button>
 <button class="ib" data-do="sessions" data-id="${a}" aria-label="${h.name} sessions">${ic('down')}${n}</button></div>`}
const circ=(a,s)=>`<button class="st ${broken(a)?'c-err':s?.st==='pending'?'pend':s?.st==='busy'?'busy':''}" data-do="chan" data-id="${a}" data-hov="${a}" aria-label="${H[a].name} connections">${ic(broken(a)?'err':s?.st==='pending'?'err':s?.st==='busy'?'busy':'idle')}</button>`;
function punchBtn(){const p=S.punch,bad=S.br.remote||S.br.lock&&p!=='in',n=S.dirty.length;
 return`<button class="punch ${bad?'bad':p==='in'?'in':''}" id="punch" data-do="punch"><span class="dot"></span><span class="lb">${p==='sync'?'Syncing':p==='in'?'Punched in':S.br.lock?'Read only':'Punched out'}</span>${p==='in'&&n?`<b title="Changes not in Hieda yet">${n}</b>`:''}</button>`}
function ribbon(k){const pos=S.set[k+'Pos'];if(pos==='hidden')return'';
 if(k==='short')return`<div class="rib r-short" data-rib="short" style="--rc:var(--short)"><b></b><div class="chips">${S.set.shorts.map(a=>`<button class="chip" draggable="true" data-chip="${a}" data-do="app" data-id="${a}">${APPS[a]}</button>`).join('')}</div></div>`;
 const f=S.focus.map(task).filter(Boolean),one=f.length===1;
 return`<div class="rib r-focus ${/todo|task/.test(ov?.k)?'act':''}" id="focus" data-rib="focus" data-drop="focus" style="--rc:var(--focus)"><b></b>${f.map(t=>`<div class="fo"><button class="el" data-do="task" data-id="${t.id}" title="${esc(t.title)}">${esc(t.title)}</button><small class="el">${one||f.length===2?esc(t.next):''}</small><span class="tag p">${esc(t.proj)}</span>${one?t.attrs.slice(0,S.set.tagCap).map(x=>`<span class="tag">${esc(x)}</span>`).join(''):''}${t.attrs.length>(one?S.set.tagCap:0)?`<span class="tag" title="${esc(t.attrs.join(', '))}">+${t.attrs.length-(one?S.set.tagCap:0)}</span>`:''}<button class="mini" data-do="doneT" data-id="${t.id}" aria-label="Mark done" title="Mark done">${ic('check')}</button></div>`).join('')||'<button class="fo c-mut" data-do="todo">No focus yet. Pick one from the to-do list.</button>'}
 <button class="ib" id="todob" data-do="todo">To-do ${todo().length}${ic('down')}</button></div>`}
function rStrip(){const e=$('#sip');document.body.className=S.os==='mac'?'mac':'';e.style.display=S.hid?'none':'';if(S.edit&&$('#ren'))return;
 e.className=S.col?'col':'';e.style.setProperty('--rest',S.set.rest/100);
 const at=p=>['short','focus'].filter(k=>S.set[k+'Pos']===p).map(ribbon).join('');
 e.innerHTML=at('above')+`<div class="bar"><span class="grip" id="grip" title="Drag to move">${ic('grip')}</span><div class="frames">${S.set.harness.map(frame).join('')}</div>${punchBtn()}<span><button class="ib hide" id="gear" data-do="settings" aria-label="Settings" title="Settings">${ic('gear')}</button><button class="ib" data-do="collapse" aria-label="${S.col?'Expand':'Collapse'}" title="${S.col?'Expand':'Collapse'}">${ic(S.col?'exp':'col')}</button><button class="ib" data-do="hide" aria-label="Hide to tray" title="Hide to tray">${ic('x')}</button></span></div>`+at('below');
 $('#stage').style.setProperty('--sb',e.offsetTop+e.offsetHeight+'px');
 if(S.edit){const i=$('#ren');if(i){i.focus();i.select()}else S.edit=''}}

/* ---------- drop panels ---------- */
const head=(t,x='')=>`<div class="oh"><span class="el">${t}</span>${x}<button class="ib" data-do="close" aria-label="Close">${ic('x')}</button></div>`;
const seg=(d,opts,v)=>`<div class="seg">${opts.map(([k,l])=>`<button data-do="${d}" data-id="${k}" class="${String(k)===String(v)?'on':''}">${l}</button>`).join('')}</div>`;
const OV={
 sessions:a=>head(H[a].name+' sessions',S.pick[a]?`<button class="ib" data-do="auto" data-id="${a}">Auto pick</button>`:'')+(broken(a)?`<div class="sec c-warn">This list is from the last good read. It may be out of date.</div>`:'')+list(a).map(s=>`<div class="row"><span class="${s.st==='pending'?'c-warn':s.st==='busy'?'busy c-ok':'c-mut'}">${ic(s.st==='pending'?'err':s.st==='busy'?'busy':s.mark==='✓'?'ok':'idle')}</span><div class="tx" data-do="jump" data-id="${s.id}">${tt(s)}<div class="sb">${stWord(s)}${s.proj?', '+esc(s.proj):''}</div></div>${S.pick[a]!==s.id?`<button class="ib" data-do="pickS" data-id="${s.id}" title="Show in the strip" aria-label="Show in the strip">${ic('up')}</button>`:''}<button class="ib ${s.pin?'on':''}" data-do="pin" data-id="${s.id}" aria-label="Pin">${ic('pin')}</button><button class="ib" data-do="session" data-id="${s.id}" aria-label="Details">${ic('right')}</button></div>`).join(''),
 session:i=>{const s=ses(i);if(!s)return head('Session');return head('Session '+(s.off?'':s.id))+`<div class="sec f"><label for="sti">Title</label><input class="inp" id="sti" data-ch="sTitle" data-id="${i}" value="${esc(s.title)}">
 <span>Shown as</span><span>${esc(full(s))}</span>${s.off?'':`<span>State</span>${seg('mark',[['','Active'],['!','! Act'],['?','? Decide'],['✓','✓ Done'],['✗','✗ Drop']],s.mark).replaceAll('data-id=',`data-s="${i}" data-id=`)}<label for="sta">Task</label><select class="inp" id="sta" data-ch="sTask" data-id="${i}"><option value="">None</option>${S.tasks.filter(t=>!t.del).map(t=>`<option value="${t.id}" ${s.task===t.id?'selected':''}>${esc(t.title)}</option>`).join('')}</select>`}</div>
 <div class="sec bts"><button class="bt pri" data-do="jump" data-id="${i}">Jump to session</button>${s.off?`<button class="bt" data-do="register" data-id="${i}">Register in Hieda</button>`:s.task?`<button class="bt" data-do="task" data-id="${s.task}">Open task</button>`:''}</div>${s.off?'<div class="sec"><p>One-off chats stay out of Hieda. Registering gives this one a date and an ID.</p></div>':''}`},
 chan:a=>{if(broken(a))return head('Can’t read '+H[a].name)+`<div class="sec"><p>The app updated and its session files changed format. The other tools are not affected.</p><p>The strip keeps showing the last good read, marked as old.</p><div class="bts"><button class="bt pri" data-do="retry">Retry</button><button class="bt" data-do="app" data-id="${a}">Open ${H[a].name}</button></div></div>`;
 const c=chans(a);return head(`${H[a].name} connections, ${c.filter(x=>x[1]==='ok').length} of ${c.length} OK`)+c.map(([n,st,d])=>`<div class="row"><span class="c-${st}">${ic(st==='ok'?'ok':st==='err'||st==='warn'?'err':'idle')}</span><div class="tx"><b style="font-weight:600">${n}</b><div class="sb">${d}</div></div><span class="rs c-${st}">${{ok:'OK',err:'Down',warn:'Unsure',off:'Off'}[st]}</span></div>`).join('')},
 todo:()=>head('To-do',`<button class="ib" data-do="newT">New task</button>`)+`<div class="sec"><input class="inp" id="q" type="search" placeholder="Search, or try “enemy”" value="${esc(query)}" aria-label="Search tasks"><div style="height:8px"></div><div class="seg">${[['today','Today'],['backlog','Backlog'],['archive','Archive']].map(([k,l])=>`<button data-do="tab" data-id="${k}" data-drop="${k}" class="${tab===k&&!query?'on':''}">${l} ${S.tasks.filter(t=>t.b===k&&!t.del).length}</button>`).join('')}</div></div><div id="tl">${tlist()}</div>`,
 swap:i=>head('Focus is full')+`<div class="sec"><p>You can hold ${S.set.maxFocus} at a time. Which one goes back to the to-do list?</p></div>`+S.focus.map(f=>`<button class="row" data-do="swapT" data-id="${f}" data-s="${i}">${esc(task(f).title)}</button>`).join(''),
 task:i=>{const t=task(i);if(!t)return head('Task');const f=S.focus.includes(i),ss=S.ses.filter(s=>s.task===i&&(s.app!=='gemini'||S.set.harness.includes('gemini')));
 return head(f?'Focus':'Task',`<button class="ib" data-do="todo">All to-dos</button>`)+`<div class="sec f"><label for="ti">Title</label><input class="inp" id="ti" data-ch="title" data-id="${i}" value="${esc(t.title)}"><label for="nx">Next step</label><input class="inp" id="nx" data-ch="next" data-id="${i}" value="${esc(t.next)}" placeholder="What to do first">
 <label for="pj">Project</label><select class="inp" id="pj" data-ch="proj" data-id="${i}">${S.tags.p.map(p=>`<option ${p===t.proj?'selected':''}>${esc(p)}</option>`).join('')}</select>
 <label for="pl">Planned</label><input class="inp" type="date" id="pl" data-ch="plan" data-id="${i}" value="${t.plan}"><label for="du">Due</label><input class="inp" type="date" id="du" data-ch="due" data-id="${i}" value="${t.due}">
 <label for="tg">Tags</label><div class="tags">${t.attrs.map(x=>`<button class="tag" data-do="untag" data-id="${i}" data-s="${esc(x)}" title="Remove tag">${esc(x)} ×</button>`).join('')}<input class="inp" style="flex:1 1 130px" id="tg" data-ch="tag" data-id="${i}" list="tgl" placeholder="Find or add a tag"><datalist id="tgl">${S.tags.a.filter(x=>!t.attrs.includes(x)).map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div></div>
 <div class="sec"><h4>Linked</h4>${ss.map(s=>`<div class="lk"><span class="c-mut">Session</span><button class="el" data-do="jump" data-id="${s.id}">${esc(full(s))}</button></div>`).join('')}${t.tk.map(k=>{const r=t.rep[k];return`<div class="lk"><span class="c-mut">Ticket</span>${r?`<s>${k}</s><span class="c-warn">replaced by</span><button data-do="ticket" data-id="${r}">${r}</button>`:`<button data-do="ticket" data-id="${esc(k)}">${esc(k)}</button>`}</div>`}).join('')}${t.cl.map(k=>`<div class="lk"><span class="c-mut">Changelist</span><button data-do="cl" data-id="${esc(k)}">${esc(k)}</button></div>`).join('')}
 <input class="inp" id="ln" data-ch="link" data-id="${i}" placeholder="Add a ticket (AI-415) or changelist (88201)" aria-label="Add a link"></div>
 <div class="sec"><h4>Note</h4>${t.note?S.br.note&&i==='t1'?`<p class="c-warn">“${esc(t.note)}” is not in the vault. It may have been moved or renamed.</p><div class="bts"><button class="bt" data-do="refind">Find it again</button><button class="bt" data-do="mkNote" data-id="${i}">Write a new one</button></div>`:`<div class="bts"><button class="bt" data-do="note" data-id="${esc(t.note)}">Open “${esc(t.note)}” in Obsidian</button></div>`:`<p>No note, and that’s fine if the next step is clear.</p><div class="bts"><button class="bt" data-do="mkNote" data-id="${i}">Write a report from the links</button></div>`}</div>
 <div class="sec bts"><button class="bt pri" data-do="${f?'unfocus':'focusT'}" data-id="${i}">${f?'Back to to-do':'Make it a focus'}</button>${t.b==='archive'?`<button class="bt" data-do="reopen" data-id="${i}">Reopen</button>`:`<button class="bt" data-do="doneT" data-id="${i}">Done</button>`}<button class="bt red" data-do="delT" data-id="${i}">Remove</button></div>
 <div class="sec c-mut" style="font-size:13px">Created ${t.cr}<br>Changed ${t.up}</div>`},
 punch:()=>{const n=S.dirty.length,p=S.punch;let b;
 if(p==='sync')b='<p>Talking to Hieda…</p>';
 else if(p==='in')b=`${S.br.remote?'<p class="c-warn">Hieda can’t be reached. Keep working: your changes are safe on this computer.</p>':''}<p>Punched in since ${S.since}. This computer is in charge, and Hieda is locked for everyone else.</p>${n?`<h4>${n} change${n>1?'s':''} to push</h4><ul style="margin:0 0 12px;padding-left:18px">${S.dirty.slice(-7).map(d=>`<li>${esc(d)}</li>`).join('')}</ul>`:'<p>Nothing to push yet.</p>'}<div class="bts"><button class="bt pri" data-do="punchOut">Punch out</button><button class="bt" data-do="syncNow">Sync and stay in</button></div>`;
 else if(S.br.lock)b='<p>The MacBook has been punched in since 09:12. You can read everything here, but not change it.</p><p>If you take over, anything the MacBook has not pushed stays on the MacBook until you sort it out there.</p><div class="bts"><button class="bt pri" data-do="close">Keep reading</button><button class="bt red" data-do="takeover">Take over</button></div>';
 else b=`<p>Hieda is in charge. The panel shows the last copy it pulled.</p><p>Punching in pulls the latest list and locks Hieda.</p><div class="bts"><button class="bt pri" data-do="punchIn">Punch in</button></div>`;
 return head('Punch card')+`<div class="sec">${b}</div>`},
 settings:()=>{const s=S.set,off=Object.keys(H).filter(k=>!s.harness.includes(k));return head('Settings')+`<div class="sec">${seg('setTab',[['tools','AI tools'],['focus','Focus'],['short','Shortcuts'],['feel','Behaviour']],setTab)}</div>`+({
 tools:()=>`${s.harness.map((k,n)=>`<div class="row"><span style="color:var(${H[k].c})">${ic('target')}</span><div class="tx">${H[k].name}<div class="sb">IDs start with ${H[k].code}</div></div>${n?`<button class="ib" data-do="hUp" data-id="${k}" aria-label="Move left" title="Move left">${ic('up')}</button>`:''}<button class="bt" data-do="hDel" data-id="${k}">Remove</button></div>`).join('')}${off.map(k=>`<div class="row"><span class="c-mut">${ic('target')}</span><div class="tx c-mut">${H[k].name}</div><button class="bt" data-do="hAdd" data-id="${k}">Add</button></div>`).join('')}`,
 focus:()=>`<div class="sec f"><span>Position</span>${seg('focusPos',[['above','Above'],['below','Below'],['hidden','Hidden']],s.focusPos)}<span>Hold up to</span>${seg('maxFocus',[[1,'1'],[2,'2'],[3,'3']],s.maxFocus)}<span>Tags shown</span>${seg('tagCap',[[0,'0'],[1,'1'],[2,'2'],[3,'3']],s.tagCap)}</div><div class="sec"><p>Tags are written out when one focus is held. With more, they fold into a count.</p></div>`,
 short:()=>`<div class="sec f"><span>Position</span>${seg('shortPos',[['above','Above'],['below','Below'],['hidden','Hidden']],s.shortPos)}</div>${['unreal','p4','slack','obsidian','browser'].map(a=>`<div class="row"><div class="tx">${APPS[a]}</div><button class="bt" data-do="sTog" data-id="${a}">${s.shorts.includes(a)?'Remove':'Add'}</button></div>`).join('')}`,
 feel:()=>`<div class="sec f"><span>Confirm</span>${seg('confirm',[['enter','Jump and press Enter'],['jump','Jump only']],s.confirm)}<span>Title click</span>${seg('titleClick',[['edit','Rename'],['jump','Jump']],s.titleClick)}<span>Pop-ups</span>${seg('notify',[[true,'On'],[false,'Off']],s.notify)}<label for="hv">Hover delay</label><span style="display:flex;gap:8px;align-items:center"><input type="range" id="hv" data-in="hover" min="0" max="800" step="50" value="${s.hover}" style="flex:1"><span id="hvv">${s.hover} ms</span></span><label for="rs">Ribbon opacity</label><span style="display:flex;gap:8px;align-items:center"><input type="range" id="rs" data-in="rest" min="25" max="100" step="5" value="${s.rest}" style="flex:1"><span id="rsv">${s.rest}%</span></span></div><div class="sec"><button class="bt" data-do="setReset">Restore defaults</button></div>`})[setTab]()}};
/* stand-in for vector search: words that sit close together in meaning */
const NEAR=[['enemy','enemies','ai','nav','mesh','guard','path','monster'],['save','file','format','data','storage','load'],['mac','macbook','window','apple','laptop'],['name','writing','words','title'],['feedback','playtest','review','opinion'],['clean','cleanup','shelves','tidy','old'],['performance','lighter','memory','fast','speed','framework'],['light','lighting','lamp','brightness']];
function hits(t){const w=query.toLowerCase().trim(),tx=[t.title,t.next,t.proj,t.note,...t.attrs,...t.tk,...t.cl].join(' ').toLowerCase();if(tx.includes(w))return 2;if(w.length<3)return 0;const g=NEAR.filter(g=>g.some(x=>x.startsWith(w)||w.startsWith(x)));return g.some(g=>g.some(x=>(' '+tx.replace(/[^a-z]+/g,' ')+' ').includes(' '+x+' ')))?1:0}
function tlist(){const L=S.tasks.filter(t=>!t.del&&(query.trim()?hits(t):t.b===tab)).sort((a,b)=>query.trim()?hits(b)-hits(a):0),now=iso(new Date());
 return L.map(t=>{const f=S.focus.includes(t.id);return`<div class="row" draggable="true" data-task="${t.id}"><button class="mini" data-do="${t.b==='archive'?'reopen':'doneT'}" data-id="${t.id}" aria-label="${t.b==='archive'?'Reopen':'Mark done'}">${ic(t.b==='archive'?'ok':'idle')}</button><div class="tx" data-do="task" data-id="${t.id}"><div class="el" style="font-weight:600">${esc(t.title)}</div><div class="sb el">${esc(t.proj)}, due <span class="${t.due<now&&t.b!=='archive'?'c-err':''}">${t.due===now?'today':t.due.slice(5).replace('-','/')}</span>${query.trim()&&hits(t)===1?' <span class="c-warn">similar meaning</span>':''}</div></div>${f?'<span class="tag">Focus</span>':t.b==='archive'?'':`<button class="bt" style="min-height:32px" data-do="focusT" data-id="${t.id}">Focus</button>`}</div>`}).join('')||`<div class="empty">${query.trim()?'Nothing matches. Try another word.':'Nothing here. Drag a task onto this tab to move it.'}</div>`}
function rOv(){const e=$('#ov');if(!ov||S.hid){e.innerHTML='';return}
 const sc=e.scrollTop,same=e.dataset.k===ov.k+ov.id;e.innerHTML=OV[ov.k](ov.id);e.dataset.k=ov.k+ov.id;e.scrollTop=same?sc:0;
 const st=$('#stage').getBoundingClientRect(),b=$('#sip .bar').getBoundingClientRect(),a=(ov.k==='punch'?$('#punch'):ov.k==='settings'?$('#gear'):/todo|task|swap/.test(ov.k)?$('#focus'):$('#fr-'+(ov.app||ov.id)))?.getBoundingClientRect()||b;
 const w=e.offsetWidth;let x=(ov.k==='punch'||ov.k==='settings'?a.right-w:/todo|task|swap/.test(ov.k)?a.right-w:a.left)-st.left;
 e.style.left=Math.max(8,Math.min(x,st.width-w-8))+'px';let y=b.bottom-st.top+6;if(st.height-y<300)y=Math.max(8,st.height-360);e.style.top=y+'px';e.style.maxHeight=st.height-y-54+'px'}
const open=(k,id='',app='')=>{ov={k,id,app,stick:1};S.edit='';rStrip();rOv()};

/* ---------- windows ---------- */
function show(a,v){S.wins=S.wins.filter(w=>w.a!==a||(v=v??w.v,false));S.wins.push({a,v});rWins()}
const bub=s=>`<h2>${esc(full(s))}</h2><p class="me">${esc(s.log[0])}</p><p>${esc(s.log[1])}</p>${s.said?`<p>${esc(s.said)}</p>`:''}${s.st==='busy'?'<p style="opacity:.7">Working…</p>':''}${s.st==='pending'?`<div class="ask"><p>${esc(s.ask)}</p><button data-do="allow" data-id="${s.id}">Allow (Enter)</button></div>`:''}`;
const wl=n=>`<button class="wl ${S.notes[n]||S.ses.some(s=>s.id===n)?'':'no'}" data-do="${S.ses.some(s=>s.id===n)?'jump':'note'}" data-id="${esc(n)}">${esc(n)}</button>`;
function mdn(t){return esc(t).split('\n').map(l=>l.startsWith('## ')?`<h3>${l.slice(3)}</h3>`:l.startsWith('- ')?`<li>${l.slice(2)}</li>`:l?`<p>${l}</p>`:'').join('').replace(/(<li>.*?<\/li>)+/g,'<ul>$&</ul>').replace(/\[\[(.+?)\]\]/g,(_,n)=>wl(n))}
const W={
 chat:(a,v)=>{const s=ses(v)||(v==='?'?null:cur(a));if(String(v).startsWith('find:')){const id=v.slice(5),r=S.ses.filter(x=>x.id===id);return`<h2>Search</h2><p class="me">[${esc(id)}]</p>${r.map(x=>`<p><button class="wl" data-do="found" data-id="${x.id}">${esc(full(x))}</button></p>`).join('')}`}return s?bub(s):'<h2>Conversation not found</h2><p>This link points to a chat that is no longer here.</p>'},
 unreal:()=>`<svg viewBox="0 0 560 300" style="width:100%"><rect width="560" height="300" rx="6" fill="#39495a"/><path d="M0 210 560 170v130H0z" fill="#5d7487"/><path d="M60 190 280 120 500 176v22L280 146 60 214z" fill="#c9d3da"/><path d="M90 236l90-10 20 44-120 14zM330 214l120-8 24 40-130 14z" fill="#4fc27f" opacity=".75"/><path d="M196 226l130-10 16 44-130 10z" fill="none" stroke="#ff6f6f" stroke-width="3" stroke-dasharray="7 6"/><text x="216" y="252" fill="#fff" font-size="15">no nav mesh</text></svg>`,
 p4:v=>`<h2>${v?'Changelist '+esc(v):'Pending changelists'}</h2>${(v?[v]:['88123','88002','87990']).map(c=>`<p><b>${esc(c)}</b> ${{88123:'Bridge nav modifier, 3 files',88002:'Old shelf: lighting test',87990:'Old shelf: door audio'}[c]||'New link'}</p>`).join('')}`,
 slack:()=>'<h2>#sky-harbor</h2><p><b>Mika</b> Is the bridge fix going in today?</p><p><b>Tom</b> Waiting on the review summary.</p>',
 browser:v=>`<h2>${esc(v||'New tab')}</h2>${v?'<p>Ticket page. Status: in progress.</p>':'<p>No page open.</p>'}`,
 perm:()=>`<h2>Accessibility</h2><p>Allow these apps to control your computer.</p><div class="ask"><p>A SIP is not allowed to press keys.</p><button data-do="grant">Allow A SIP</button></div>`,
 obsidian:v=>{const n=v||'Panel requirements',t=S.tasks.find(t=>t.note===n&&!t.del);if(!S.notes[n])return`<h2>${esc(n)}</h2><p>This note does not exist yet.</p><button class="pb" data-do="blank" data-id="${esc(n)}">Create it</button>`;
 const ss=t?S.ses.filter(s=>s.task===t.id):[],bl=Object.keys(S.notes).filter(k=>k!==n&&S.notes[k].includes(`[[${n}]]`));
 return`<h2>${esc(n)}</h2>${t?`<div class="props"><b>project</b><span>${esc(t.proj)}</span><b>tags</b><span>${esc(t.attrs.join(', '))}</span><b>tickets</b><span>${esc(t.tk.map(k=>t.rep[k]?`${t.rep[k]} (was ${k})`:k).join(', ')||'none')}</span><b>sessions</b><span>${ss.map(s=>wl(s.id)).join(' ')||'none'}</span></div>`:''}${mdn(S.notes[n])}${bl.length?`<h3>Linked from</h3><p>${bl.map(wl).join(', ')}</p>`:''}`}};
function rWins(){const wide=$('#stage').clientWidth;$('#wins').innerHTML=S.wins.map((w,i)=>{const chat=H[w.a],k=S.wins.length-1-i,p={unreal:[4,30],p4:[34,38],slack:[30,42],obsidian:[36,30],code:[8,37],claude:[22,33],gpt:[28,36],gemini:[12,34],browser:[18,40],perm:[26,34]}[w.a];
 return`<section class="win ${k?'':'top'} ${w.a==='code'||w.a==='gemini'?'term':''} ${/p4|slack|gpt|browser|perm/.test(w.a)?'lt':''}" style="left:${p[0]}%;top:${p[1]}%" data-win="${w.a}" aria-label="${APPS[w.a]} window"><header><span class="el">${APPS[w.a]}</span><button data-do="shut" data-id="${w.a}" aria-label="Close window">✕</button></header><div>${chat?W.chat(w.a,w.v):W[w.a](w.v)}</div>${busyKey&&!k?'<span class="key">Enter</span>':''}</section>`}).join('');
 const top=S.wins.at(-1)?.a;$('#bar2').innerHTML=`<button id="simb" data-do="sim">Simulator</button><span class="apps">${S.wins.map(w=>`<button class="${w.a===top?'on':''}" data-do="app" data-id="${w.a}">${APPS[w.a]}</button>`).join('')}</span><span class="tray"><button class="tr" id="tray" data-do="tray" title="Show or hide the panel">A SIP${S.ses.some(s=>s.st==='pending'&&S.set.harness.includes(s.app))?' !':''}</button></span>`}

/* ---------- simulator ---------- */
const STEPS=[['punchin','Punch in to start the day','#punch'],['pick','Pick a third focus from the to-do list','#todob'],['jump','Click a frame to jump into that session','#fr-code'],['confirm','Answer the waiting approval in one click','#fr-claude .pill'],['rename','Click a title to rename it, or set its state','#fr-code .tt'],['conn','Hover or tap a circle to check connections','#fr-code .st'],['note','Open a focus and follow its note’s links','#focus .el'],['tool','Add Gemini CLI as another tool in Settings','#gear'],['punchout','Punch out to push everything to Hieda','#punch']];
const BR=[['mcp','A connection goes down','Red outline on Claude. The circle says which one.','#fr-claude'],['disagree','Two checks disagree','Amber on Claude Code, never a false green.','#fr-code'],['adapter','An app update breaks one tool','GPT says so and keeps its last title. The rest works.','#fr-gpt'],['confirm','Enter can’t be sent','Press Confirm on a waiting session.','.pill'],['link','A session link is dead','Jump to a Claude session, then search by its ID.','#fr-claude'],['remote','Hieda is unreachable','Keep working, then try to punch out.','#punch'],['lock','The MacBook is already punched in','Everything is read only until you decide.','#punch'],['replaced','A linked ticket gets replaced','The first focus keeps the old link, crossed out.','#focus'],['note','A note is missing from the vault','Open the first focus and look under Note.','#focus'],['access','macOS blocks key presses','Switch to Mac, then press Confirm.','.pill']];
function rSim(){const n=STEPS.filter(s=>S.done[s[0]]).length;$('#sim').innerHTML=`<button class="ib simx" data-do="sim" aria-label="Close simulator">${ic('x')}</button><h1>Simulator</h1><p>The dark strip is the panel. All data and windows are made up.</p>${seg('os',[['win','Windows'],['mac','Mac']],S.os)}
<h2>Walk through a day, ${n} of ${STEPS.length}</h2>${STEPS.map(([k,l,t])=>`<button class="stp ${S.done[k]?'ok':''}" data-do="spot" data-id="${esc(t)}">${ic(S.done[k]?'ok':'idle')}<span>${l}</span></button>`).join('')}
<h2>Make something happen</h2><div class="bts"><button class="bt" data-do="evAsk">Ask for approval</button><button class="bt" data-do="evDone">Finish a session</button></div>
<h2>Break something</h2>${BR.map(([k,l,d])=>`<button class="sw" role="switch" aria-checked="${!!S.br[k]}" data-do="brk" data-id="${k}"><b>${l}</b><em></em><small>${d}</small></button>`).join('')}
<div class="bts" style="margin-top:14px"><button class="bt" data-do="fixAll">Fix everything</button><button class="bt" data-do="reset">Start over</button></div>`}
function all(){rStrip();rOv();rWins();rSim();try{localStorage.setItem('asip-mock-set',JSON.stringify(S.set))}catch{}}
function spot(q){$('#sim').classList.remove('open');if(S.hid){S.hid=false;rStrip()}const e=$(q)||$('#sip .bar');e.classList.remove('spot');void e.offsetWidth;e.classList.add('spot');later(()=>e.classList.remove('spot'),1900)}

/* ---------- actions ---------- */
function work(s){s.st='busy';s.mark='';s.ask='';s.said='Approved. Carrying on.';later(()=>{if(ses(s.id)?.st==='busy'&&ses(s.id).said==='Approved. Carrying on.'){const x=ses(s.id);x.st='idle';x.said='Finished.';if(S.set.notify)toast(`${x.id} finished in ${H[x.app].name}.`,'',['Jump','jump',x.id]);all()}},9000)}
function newTask(){let id='n'+Date.now();if(edit('New task',()=>{S.tasks.unshift({...T(id,'New task','today',0,S.tags.p[0],[],'',''),cr:stamp(),up:stamp()})}))open('task',id),later(()=>$('#ti')?.select(),0)}
function sync(ms,ok,bad){S.punch='sync';all();later(()=>{S.br.remote?bad():ok();all()},ms)}
function toFocus(i){if(S.focus.includes(i))return;if(S.punch==='in'&&S.focus.length>=S.set.maxFocus)return open('swap',i);const t=task(i);if(edit('Focus: '+t.title,()=>{if(t.b!=='today')t.b='today';S.focus.push(i);touch(t)},'Now a focus.'))did('pick')}
const A={
 close(){ov=null;S.edit='';rOv();rStrip()},
 jump(i,e){const s=ses(i);if(!s)return;did('jump');ov=null;S.edit='';if(S.br.link&&s.app==='claude'){show('claude','?');rOv();toast(`Couldn’t open ${s.off?'that chat':s.id} by its link.`,'e',['Search by ID','find',s.id]);return}show(H[s.app].win,s.id);all()},
 find(i){show('claude','find:'+i);did('jump')},found(i){show('claude',i)},
 title(i){if(S.set.titleClick==='jump')return A.jump(i);if(S.punch!=='in')return edit('');S.edit=i;ov=null;rOv();rStrip()},
 confirm(i){const s=ses(i);if(!s)return;ov=null;show(H[s.app].win,i);rOv();
  if(S.set.confirm==='jump')return toast('Jumped to it. Press Allow there.');
  if(S.os==='mac'&&S.br.access)return toast('macOS won’t let A SIP press keys yet. The session is open for you.','e',['Fix permission','perm']);
  if(S.br.confirm)return later(()=>toast(`${H[s.app].name} didn’t come to the front, so Enter was not sent.`,'e',['Try again','confirm',i]),500);
  busyKey=1;rWins();later(()=>{busyKey=0;const x=ses(i);if(x){work(x);did('confirm');toast(`Confirmed in ${H[x.app].name}.`)}all()},1000)},
 allow(i){work(ses(i));did('confirm');all()},perm(){show('perm')},grant(){delete S.br.access;S.wins=S.wins.filter(w=>w.a!=='perm');all();toast('Allowed. Confirm works now.')},
 chan(i){did('conn');if(ov?.k==='chan'&&ov.id===i&&ov.stick)return A.close();open('chan',i,i)},
 sessions(i){ov?.k==='sessions'&&ov.id===i?A.close():open('sessions',i,i)},session(i){open('session',i,ses(i).app)},
 auto(i){delete S.pick[i];all()},pickS(i){S.pick[ses(i).app]=i;all()},pin(i){const s=ses(i);s.pin=!s.pin;all();toast(s.pin?'Pinned.':'Unpinned.')},
 mark(m,e){const s=ses(e.dataset.s);if(edit(`${s.id} state: ${m||'active'}`,()=>s.mark=m))did('rename'),toast('Title is now '+full(s))},
 register(i){const s=ses(i),id=H[s.app].code+S.next[s.app];if(edit('Register '+id,()=>{S.next[s.app]++;s.off=0;s.id=id;s.date=md(0);S.wins.forEach(w=>w.v===i&&(w.v=id))}))open('session',id,s.app),rWins(),toast('Hieda returned '+full(s))},
 todo(){ov?.k==='todo'?A.close():(query='',tab='today',open('todo'))},tab(t){tab=t;query='';rOv()},task(i){open('task',i)},newT:newTask,
 focusT:toFocus,swapT(o,e){const i=e.dataset.s;if(edit('Swap focus: '+task(i).title,()=>{S.focus=S.focus.map(f=>f===o?i:f);task(i).b='today'},'Swapped.'))did('pick');A.close()},
 unfocus(i){edit('Back to to-do: '+task(i).title,()=>S.focus=S.focus.filter(f=>f!==i),'Back in the to-do list.')},
 doneT(i){const t=task(i);if(edit('Done: '+t.title,()=>{t.b='archive';S.focus=S.focus.filter(f=>f!==i);touch(t)},'Done.')&&ov?.k==='task')A.close()},
 reopen(i){const t=task(i);edit('Reopen: '+t.title,()=>{t.b='today';touch(t)},'Back in Today.')},
 delT(i){const t=task(i);if(edit('Remove: '+t.title,()=>{t.del=stamp();S.focus=S.focus.filter(f=>f!==i)},'Removed.'))open('todo')},
 untag(i,e){const t=task(i),x=e.dataset.s;edit(`Untag ${x}: ${t.title}`,()=>t.attrs=t.attrs.filter(a=>a!==x))},
 undo(){if(undo){Object.assign(S,undo);undo=null;all();toast('Undone.')}},
 ticket(i){show('browser',i);A.close()},cl(i){show('p4',i);A.close()},
 note(i){did('note');show('obsidian',i);A.close()},blank(i){if(edit('New note: '+i,()=>S.notes[i]='## Purpose\nWhat this is for.'))show('obsidian',i)},
 mkNote(i){const t=task(i),n=t.title,ss=S.ses.filter(s=>s.task===i);if(edit('Report: '+n,()=>{t.note=n;delete S.br.note;S.notes[n]=`## Purpose\n${t.title}.\n\n## Where it stands\n${ss.map(s=>`- [[${s.id}]] ${s.title}: ${stWord(s).toLowerCase()}`).join('\n')||'- No sessions linked yet'}\n\n## Next step\n${t.next||'Not decided.'}`}))A.note(n)},
 refind(){delete S.br.note;all();toast('Found it in Archive/2026. Link repaired.')},
 app(a){const on=S.wins.some(w=>w.a===a);show(a);ov=null;rOv();if(!on)toast('Started '+APPS[a]+'.')},shut(a){S.wins=S.wins.filter(w=>w.a!==a);rWins()},
 punch(){ov?.k==='punch'?A.close():open('punch')},
 punchIn(){if(S.punch!=='out')return;if(S.br.lock)return open('punch');sync(1100,()=>{S.punch='in';S.since=hm();let x='';if(S.first){S.first=false;S.tasks.unshift(T('t0','Reply to the lighting notes','today',0,'Sky Harbor',['review'],'Added from the phone',''));x=' 1 new task came in.'}ov=null;did('punchin');toast('Punched in. Hieda is locked.'+x)},()=>{S.punch='out';toast('Hieda didn’t answer, so you’re still punched out. The last copy stays readable.','e',['Try again','punchIn'])})},
 punchOut(){const n=S.dirty.length;sync(1200,()=>{S.punch='out';S.dirty=[];ov=null;did('punchout');toast(`Punched out. ${n} change${n===1?'':'s'} pushed, Hieda unlocked.`)},()=>{S.punch='in';ov={k:'punch',id:''};toast(`Hieda didn’t answer. You’re still punched in and ${n} change${n===1?' is':'s are'} safe here.`,'e',['Try again','punchOut'])})},
 syncNow(){const n=S.dirty.length;sync(900,()=>{S.punch='in';S.dirty=[];toast(`Synced ${n} change${n===1?'':'s'}. Still punched in.`)},()=>{S.punch='in';toast('Hieda didn’t answer. Nothing is lost.','e',['Try again','syncNow'])})},
 takeover(){delete S.br.lock;S.punch='out';A.punchIn()},
 settings(i){if(ov?.k==='settings')return A.close();if(i)setTab=i;open('settings')},setTab(i){setTab=i;rOv()},
 hAdd(k){S.set.harness.push(k);did('tool');all();toast(H[k].name+' added as its own panel.')},hDel(k){S.set.harness=S.set.harness.filter(x=>x!==k);all()},hUp(k){const h=S.set.harness,i=h.indexOf(k);h.splice(i-1,0,h.splice(i,1)[0]);all()},
 sTog(a){const s=S.set.shorts;S.set.shorts=s.includes(a)?s.filter(x=>x!==a):[...s,a];all()},
 maxFocus(v){S.set.maxFocus=+v;const extra=S.focus.splice(+v);all();if(extra.length)toast(`${extra.length} focus went back to the to-do list.`)},tagCap(v){S.set.tagCap=+v;all()},notify(v){S.set.notify=v==='true';all()},setReset(){S.set=clone(DEF);all()},
 collapse(){S.col=!S.col;ov=null;all()},hide(){S.hid=true;ov=null;all();toast('Hidden. Click A SIP in the taskbar to bring it back.','',['Show','tray'])},tray(){S.hid=!S.hid;ov=null;all()},
 retry(){if(S.br.adapter)toast('Still can’t read it. Turn the break off in the simulator to fix it.','w');else all()},
 sim(){$('#sim').classList.toggle('open')},os(v){S.os=v;all()},spot(q){spot(q)},
 evAsk(){const s=S.ses.find(s=>s.app==='code'&&s.st!=='pending')||S.ses.find(s=>s.app==='claude'&&s.st!=='pending');if(!s)return;s.st='pending';s.mark='!';s.said='';s.ask=s.app==='code'?'Run p4 submit on changelist 88123?':'Update this task in Hieda?';delete S.pick[s.app];all();spot('#fr-'+s.app);if(S.set.notify)toast(`${s.id} is waiting for you in ${H[s.app].name}.`,'w',['Jump','jump',s.id])},
 evDone(){const s=S.ses.find(s=>s.st==='busy'&&S.set.harness.includes(s.app));if(!s)return toast('Nothing is working right now.');s.st='idle';s.said='Finished.';all();$('#sim').classList.remove('open');if(S.set.notify)toast(`${s.id} finished in ${H[s.app].name}.`,'',['Jump','jump',s.id])},
 brk(k){const on=!S.br[k];if(on)S.br[k]=1;else delete S.br[k];const t1=task('t1');
  if(k==='lock'&&on){if(S.punch==='in'){delete S.br.lock;toast('You’re punched in, so the MacBook can’t. Punch out first to try this.','w');return all()}}
  if(k==='replaced'&&t1)t1.rep=on?{'AI-412':'AI-431'}:{};
  if(k==='adapter'&&on&&!S.set.harness.includes('gpt'))S.set.harness.push('gpt');
  if(k==='access'&&on)S.os='mac';if((k==='confirm'||k==='access')&&on&&!S.ses.some(s=>s.st==='pending'&&s.app==='claude')){const s=ses('Q42');if(s){s.st='pending';s.mark='!';s.said='';s.ask='Post the review summary to Slack #sky-harbor?';delete S.pick.claude}}
  ov=null;all();if(on){spot(BR.find(b=>b[0]===k)[3]);if(k==='replaced')toast('AI-412 was replaced by AI-431. The old link is kept.','w',['Show','task','t1'])}},
 fixAll(){S.br={};const t=task('t1');if(t)t.rep={};all();toast('Everything works again.')},reset(){S=fresh();ov=null;all();$('#sim').classList.remove('open');toast('Back to the start.')}};
for(const k of['focusPos','shortPos','confirm_','titleClick'])A[k]=A[k]||(v=>{S.set[k]=v;all()});

const setSeg=e=>{const g=e.closest('#ov .seg');return g&&e.dataset.do==='confirm'};
document.addEventListener('click',ev=>{const e=ev.target.closest('[data-do]');$('#menu').innerHTML='';
 if(e){if(setSeg(e)){S.set.confirm=e.dataset.id;return all()}if(e.closest('.to'))e.closest('.to').remove();A[e.dataset.do](e.dataset.id,e);return}
 const w=ev.target.closest('[data-win]');if(w&&S.wins.at(-1).a!==w.dataset.win)show(w.dataset.win);
 if(ov&&!ev.target.closest('#ov,#sip,#sim'))A.close()});
document.addEventListener('keydown',e=>{if(e.target.id==='ren'){if(e.key==='Enter')rename(e.target.value);if(e.key==='Escape'){S.edit='';e.target.remove();rStrip()}return}
 if(e.key==='Escape'&&(ov||$('#sim').classList.contains('open'))){$('#sim').classList.remove('open');A.close()}
 if(e.key==='Enter'&&e.target.matches('.fr'))e.target.click();if(e.key==='Enter'&&e.target.matches('#ov input[data-ch]'))e.target.blur()});
function rename(v){const s=ses(S.edit);S.edit='';$('#ren')?.remove();v=v.trim();if(s&&v&&v!==s.title){if(edit(`Rename ${s.off?'one-off':s.id}`,()=>s.title=v))did('rename'),toast('Title is now '+full(s))}else rStrip()}
document.addEventListener('focusout',e=>{if(e.target.id==='ren'&&S.edit)rename(e.target.value)});
document.addEventListener('change',e=>{const c=e.target.dataset.ch,i=e.target.dataset.id;if(!c)return;const v=e.target.value.trim();
 if(c==='sTitle'||c==='sTask'){const s=ses(i);if(v||c==='sTask')if(edit(`${s.off?'One-off':s.id} ${c==='sTask'?'task link':'title'}`,()=>s[c==='sTask'?'task':'title']=v))did('rename');return}
 const t=task(i);if(!t)return;if(c==='tag'){if(v&&!t.attrs.includes(v)){const known=S.tags.a.find(x=>x.toLowerCase()===v.toLowerCase());edit(`Tag ${v}: ${t.title}`,()=>{if(!known)S.tags.a.push(v);if(!t.attrs.includes(known||v))t.attrs.push(known||v);touch(t)},known?'':'New tag registered.')}return}
 if(c==='link'){if(!v)return;const cl=/^(cl\s*)?\d{4,}$/i.test(v),tk=/^[a-z]+-\d+$/i.test(v);if(!cl&&!tk)return toast('Use a ticket like AI-415 or a changelist like 88201.','w');edit(`Link ${v}: ${t.title}`,()=>{cl?t.cl.push(v.replace(/\D/g,'')):t.tk.push(v.toUpperCase());touch(t)});return}
 if(c==='title'&&!v)return rOv();edit(`${{title:'Title',next:'Next step',proj:'Project',plan:'Planned date',due:'Due date'}[c]}: ${c==='title'?v:t.title}`,()=>{t[c]=v;touch(t)})});
document.addEventListener('input',e=>{if(e.target.id==='q'){query=e.target.value;$('#tl').innerHTML=tlist()}const k=e.target.dataset.in;if(k){S.set[k]=+e.target.value;$('#'+e.target.id+'v').textContent=e.target.value+(k==='rest'?'%':' ms');$('#sip').style.setProperty('--rest',S.set.rest/100)}});
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||S.edit)return;const c=e.target.closest('[data-hov]');clearTimeout(hoverT);
 if(c&&!(ov?.stick)&&!(ov?.k==='chan'&&ov.id===c.dataset.hov))hoverT=later(()=>{ov={k:'chan',id:c.dataset.hov,app:c.dataset.hov};did('conn');rOv()},S.set.hover);
 else if(ov&&!ov.stick&&!e.target.closest('#ov')&&!c)hoverT=later(()=>{if(ov&&!ov.stick){ov=null;rOv()}},Math.max(200,S.set.hover))});
document.addEventListener('contextmenu',e=>{const s=e.target.closest('#sip');if(!s)return;e.preventDefault();const r=e.target.closest('[data-rib]')?.dataset.rib,b=$('#stage').getBoundingClientRect(),m=$('#menu');m.innerHTML=r?`<button data-do="settings" data-id="${r}">Settings</button>`:'<button data-do="settings" data-id="feel">Settings</button><button data-do="collapse">Collapse or expand</button><button data-do="hide">Hide to tray</button>';m.style.left=Math.min(e.clientX-b.left,b.width-180)+'px';m.style.top=e.clientY-b.top+'px'});
/* drag: tasks onto tabs or the focus ribbon, shortcut chips to reorder, grip to move */
document.addEventListener('dragstart',e=>{const t=e.target.closest?.('[data-task],[data-chip]');if(t){drag={...t.dataset};e.dataTransfer.setData('text/plain','')}});
const dz=e=>drag&&(drag.task?e.target.closest?.('[data-drop]'):e.target.closest?.('[data-chip]'));
document.addEventListener('dragover',e=>{document.querySelectorAll('.drop').forEach(x=>x.classList.remove('drop'));const z=dz(e);if(z){e.preventDefault();z.classList.add('drop')}});
document.addEventListener('drop',e=>{const z=dz(e),d=drag;drag=null;if(!z)return;e.preventDefault();if(d.task){const k=z.dataset.drop,t=task(d.task);if(k==='focus')toFocus(t.id);else if(t.b!==k)edit(`Move to ${k}: ${t.title}`,()=>{t.b=k;if(k!=='today')S.focus=S.focus.filter(f=>f!==t.id);touch(t)},'Moved to '+k+'.')}else{const s=S.set.shorts;s.splice(s.indexOf(d.chip),1);s.splice(s.indexOf(z.dataset.chip),0,d.chip);all()}});
document.addEventListener('dragend',()=>{drag=null;document.querySelectorAll('.drop').forEach(x=>x.classList.remove('drop'))});
let mv=null,dx=0,dy=0;document.addEventListener('pointerdown',e=>{if(e.target.closest('#grip'))mv={x:e.clientX-dx,y:e.clientY-dy}});
document.addEventListener('pointermove',e=>{if(!mv)return;const r=$('#stage'),m=Math.max(0,(r.clientWidth-$('#sip').offsetWidth)/2+(S.col?0:120));dx=Math.max(-m,Math.min(m,e.clientX-mv.x));dy=Math.max(-10,Math.min(r.clientHeight*.4,e.clientY-mv.y));$('#sip').style.setProperty('--dx',dx+'px');$('#sip').style.setProperty('--dy',dy+'px');rOv()});
document.addEventListener('pointerup',()=>mv=null);addEventListener('resize',()=>{if(!$('#ov').contains(document.activeElement))rOv()});
function start(d){S=d?.S||fresh();if(S.punch==='sync')S.punch='out';if(!d?.S)try{const s=JSON.parse(localStorage.getItem('asip-mock-set'));if(s)S.set={...clone(DEF),...s}}catch{}all()}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));hot?.ready?hot.ready(start):start(hot?.data);
window.__mock={get S(){return S},A};
}
