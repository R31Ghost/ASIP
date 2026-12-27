/* Shared helpers, the tool registry, and the made-up data. */
const $=q=>document.querySelector(q),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),clone=o=>JSON.parse(JSON.stringify(o));
const P={down:'<path d="m7 10 5 5 5-5"/>',right:'<path d="m9.5 6 6 6-6 6"/>',left:'<path d="m14.5 6-6 6 6 6"/>',pin:'<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/>',x:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',col:'<path d="m11.500 6.500-5.500 5.500 5.500 5.500M18 6.500 12.500 12l5.500 5.500"/>',exp:'<path d="m12.500 6.500 5.500 5.500-5.500 5.500M6 6.500l5.500 5.500L6 17.500"/>',check:'<path d="m5.500 12.500 4.500 4.500 8.500-9.500"/>',grip:'<path stroke-width="2.6" d="M9 6v.01M15 6v.01M9 12v.01M15 12v.01M9 18v.01M15 18v.01"/>',pen:'<path d="M5 19l1-4L16 5l3 3L9 18z"/>',up:'<path d="m7 14 5-5 5 5"/>',find:'<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',plus:'<path d="M12 5v14M5 12h14"/>',chat:'<path d="M5 6h14v10h-8l-4 3v-3H5z"/>',tick:'<path d="M4 8h16v3a2 2 0 0 0 0 3v3H4v-3a2 2 0 0 0 0-3z"/>',cl:'<circle cx="7" cy="6" r="2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="9" r="2"/><path d="M7 8v8M17 11c0 4-6 3-9 5"/>',ret:'<path d="M19 6v6H6m4-4-4 4 4 4"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const RG={idle:'<circle cx="12" cy="12" r="9"/>',busy:'<circle cx="12" cy="12" r="9" opacity=".28"/><path class="arc" d="M12 3a9 9 0 0 1 9 9"/>',pend:'<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="M12 7.500v5.500M12 16.300v.01" stroke="#231500" stroke-width="2.600"/>',err:'<circle cx="12" cy="12" r="9"/><path d="M12 7.500v5M12 16v.01"/>',warn:'<circle cx="12" cy="12" r="9"/><path d="M12 7.500v5M12 16v.01"/>',ok:'<circle cx="12" cy="12" r="9"/><path d="m8 12.300 2.800 2.800 5.200-5.800"/>',off:'<circle cx="12" cy="12" r="9" opacity=".6"/>'};
const rg=(s,c,z)=>`<span class="rg ${s}" style="${c?`--c:var(${c});`:''}${z?`width:${z}px;height:${z}px`:''}"><svg viewBox="0 0 24 24" aria-hidden="true">${RG[s]}</svg></span>`;
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d},iso=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-'),md=n=>iso(day(n)).slice(5).replace('-',''),hm=()=>new Date().toTimeString().slice(0,5),stamp=()=>iso(new Date())+' '+hm(),wd=n=>day(n).toLocaleDateString('en',{weekday:'short'})+' '+day(n).getDate();

/* One entry is one panel. Adding a tool means adding an entry. */
const H={
 claude:{name:'Claude',c:'--claude',code:'Q',can:'Sessions, approvals, exact jump, connections',ch:[['Hieda','ok','41 ms'],['Google Drive','ok','88 ms'],['Slack','ok','Reported by the app']]},
 code:{name:'Claude Code',c:'--code',code:'C',can:'Sessions, approvals, exact jump, connections',ch:[['Hieda','ok','38 ms'],['Unreal Editor','ok','12 ms'],['Perforce','ok','20 ms'],['Session pipe','ok','Reachable']]},
 gpt:{name:'GPT',c:'--gpt',code:'G',can:'Sessions, exact jump',ch:[['GitHub','ok','95 ms'],['Hieda','off','Not set up']]},
 gemini:{name:'Gemini CLI',c:'--gemini',code:'M',can:'Sessions, exact jump',ch:[['GitHub','ok','102 ms']]}};
const APPS={claude:'Claude',code:'Claude Code',gpt:'GPT',gemini:'Gemini CLI',unreal:'Unreal Editor',p4:'Perforce',slack:'Slack',obsidian:'Obsidian',browser:'Browser',perm:'Privacy & Security',settings:'A SIP Settings'};
const AI={claude:['#23c9a7','#0a7d68','<path d="M5 6h14v10h-8l-4 3v-3H5z"/>'],code:['#e5916f','#b0502f','<path d="m6 8 4 4-4 4M13 16h5"/>'],gpt:['#79b6ff','#2c62c9','<path d="M12 4 19 8v8l-7 4-7-4V8zM12 12v8M12 12l7-4M12 12 5 8"/>'],gemini:['#f29dc3','#b04a83','<path d="M12 4c.6 5 3 7.400 8 8-5 .6-7.400 3-8 8-.6-5-3-7.400-8-8 5-.6 7.400-3 8-8z"/>'],unreal:['#5d6675','#23272f','<path d="M4 17 9 9l3 4 3-6 5 10z"/>'],p4:['#4c8df0','#1d4aa3','<circle cx="7" cy="6" r="2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="9" r="2"/><path d="M7 8v8M17 11c0 4-6 3-9 5"/>'],slack:['#8a5fb8','#4b2a73','<path d="M9 4v16M15 4v16M4 9h16M4 15h16"/>'],obsidian:['#9a80f0','#5331b0','<path d="M12 3 18 8l-1 9-5 4-5-4-1-9zM12 3l-1 9 1 9M6 8l5 4 6 5"/>'],browser:['#59c3e6','#1c6fa8','<circle cx="12" cy="12" r="8"/><path d="m15 9-2 4-4 2 2-4z"/>'],perm:['#8b95a4','#525b69','<path d="M12 4l7 3v5c0 4-3 7-7 8-4-1-7-4-7-8V7z"/>'],settings:['#8b95a4','#434b58','<path d="M4 8h9M18 8h2M4 16h2M11 16h9"/><circle cx="15.500" cy="8" r="2"/><circle cx="8.500" cy="16" r="2"/>']};
const ai=(a,z)=>`<span class="ai" style="width:${z}px;height:${z}px;background:${AI[a][1]}"><svg viewBox="0 0 24 24" aria-hidden="true">${AI[a][2]}</svg></span>`;
const DEF={harness:['claude','code','gpt'],order:['tools','focus','apps'],off:[],sig:'#c4ff14',maxFocus:3,confirm:'enter',hover:140,notify:false,cw:376,calm:'all',prog:'turn',err:'slab',nudge:true,shorts:['unreal','p4','slack','obsidian','browser']};
function T(id,title,b,due,proj,attrs,next,note,tk=[],cl=[]){return{id,title,b,due:iso(day(due)),plan:iso(day(Math.min(due,0))),proj,attrs,next,note,tk,cl,rep:{},cr:iso(day(-6))+' 10:12',up:iso(day(-1))+' 18:40'}}
const fresh=()=>({set:clone(DEF),punch:'out',since:'',log:[['08:58','18:40',14],['09:07','19:22',9],['09:03','18:15',11]],dirty:[],br:{},ack:{},done:{},os:'win',col:false,hid:false,edit:'',pick:{},first:true,next:{claude:48,code:113,gpt:10,gemini:4},stab:'tools',
 wins:[{a:'code',v:'C109'}],
 ses:[
 {id:'Q42',app:'claude',date:md(0),title:'Review nav mesh fix plan',mark:'!',st:'pending',ago:'2 min',proj:'Sky Harbor',task:'t1',ask:'Post the summary to #sky-harbor?',log:['Compare the two fixes for the nav mesh gaps under the harbour bridge. Which one should we ship?','Option B, a nav modifier on the bridge itself. It closes every gap and keeps the bake time flat. Option A also works, but it doubles the bake for the whole level.','I wrote a short summary for the team with both numbers and the reason.']},
 {id:'Q45',app:'claude',date:md(0),title:'Panel requirements',mark:'?',st:'idle',ago:'25 min',proj:'A SIP',task:'t2',pin:1,log:['List what we decided for the panel.','Twelve decisions, grouped by part. One point is still open: when one computer is punched in, may the other one take over?']},
 {id:'Q39',app:'claude',date:md(-1),title:'Save file migration risks',mark:'',st:'busy',ago:'6 min',proj:'Sky Harbor',task:'t4',log:['What breaks if we change the save header?','I am checking the three older versions against the new header.']},
 {id:'Q31',app:'claude',date:md(-4),title:'Lighting pass checklist',mark:'✓',st:'idle',ago:'4 days',proj:'Sky Harbor',task:'t9',log:['Make a checklist for the harbour lighting pass.','Eleven checks, in the order you walk the level.']},
 {id:'o1',app:'claude',off:1,date:md(0),title:'Oven temperature for bagels',mark:'',st:'idle',ago:'1 h',proj:'',log:['What oven temperature for bagels?','230 °C, for about 18 minutes.']},
 {id:'C109',app:'code',date:md(0),title:'Fix nav mesh gaps under bridge',mark:'',st:'busy',ago:'4 min',proj:'Sky Harbor',task:'t1',log:['Apply option B and rebuild the nav mesh.']},
 {id:'C112',app:'code',date:md(0),title:'Mac window focus test',mark:'!',st:'idle',ago:'40 min',proj:'A SIP',task:'t3',log:['Write a small focus test for macOS.']},
 {id:'C98',app:'code',date:md(-2),title:'Shader compile stutter',mark:'✗',st:'idle',ago:'2 days',proj:'Sky Harbor',log:['Profile the stutter on first load.']},
 {id:'G7',app:'gpt',date:md(-1),title:'Names for harbour districts',mark:'?',st:'idle',ago:'3 h',proj:'Sky Harbor',task:'t6',log:['Give me names for the four harbour districts.','Four sets, from plain to poetic. Pick one and I will carry on with street names in the same voice.']},
 {id:'G9',app:'gpt',date:md(0),title:'Second opinion on save format',mark:'',st:'idle',ago:'50 min',proj:'Sky Harbor',task:'t4',log:['Binary or JSON for the save header?','Binary, with a version number as the first field.']},
 {id:'M3',app:'gemini',date:md(0),title:'Summarise playtest clips',mark:'',st:'busy',ago:'1 min',proj:'Sky Harbor',task:'t5',log:['Summarise the six clips.']}],
 tasks:[
 T('t1','Close the nav mesh gaps','today',0,'Sky Harbor',['bug','ai','in-review','this-week'],'Approve the plan, then rebuild','Nav mesh gaps',['AI-412'],['88123']),
 T('t2','Settle the panel requirements','today',0,'A SIP',['design','docs'],'Decide who can take over a punch-in','Panel requirements'),
 T('t3','Test window focus on the MacBook','today',1,'A SIP',['mac'],'Run the C112 test',''),
 T('t4','Pick the new save file format','today',2,'Sky Harbor',['design','risk'],'Compare Q39 with G9','Save file format',['CORE-77']),
 T('t5','Read the playtest feedback','today',0,'Sky Harbor',['review'],'Start with the six clips',''),
 T('t6','Name the harbour districts','backlog',6,'Sky Harbor',['writing'],'',''),
 T('t7','Clean up old Perforce shelves','backlog',9,'Upkeep',['cleanup'],'','',[],['87990','88002']),
 T('t8','Try a lighter window framework','backlog',12,'A SIP',['research'],'',''),
 T('t9','Lighting pass checklist','archive',-4,'Sky Harbor',['review'],'','')],
 focus:['t1','t2'],
 tags:{p:['Sky Harbor','A SIP','Upkeep'],a:['bug','ai','design','docs','mac','risk','review','writing','cleanup','research','in-review','this-week']},
 notes:{
 'Nav mesh gaps':'## Purpose\nEnemies stop at the harbour bridge because the nav mesh has holes under it.\n\n## Assessment\nThe bridge collision is thinner than one nav cell. See [[Agent sizes]].\n\n## Direction\n- Option B: a nav modifier on the bridge\n- Keep the bake time flat\n- Check it against [[Save file format]] before shipping',
 'Panel requirements':'## Purpose\nOne panel that shows every AI session and today’s focus.\n\n## Direction\n- Each tool is one adapter\n- [[Punch card sync]] decides which side is in charge\n- Workflow first, memory use last',
 'Save file format':'## Purpose\nChange the save header without breaking old saves.\n\n## Assessment\nThree older versions are still in use.\n\n## Direction\n- Put a version number first\n- Related work: [[Nav mesh gaps]]',
 'Punch card sync':'## Rule\nPunch in: pull from Hieda, then lock it. This computer is in charge.\n\nPunch out: push the changes, then unlock it.',
 'Agent sizes':'## Sizes\n- Guard: 42 cm radius\n- Dockhand: 34 cm radius'}});
let S;
const task=i=>S.tasks.find(t=>t.id===i),ses=i=>S.ses.find(s=>s.id===i);
/* Titles: Hieda builds the string, the panel only shows it. */
const parts=s=>s.off?['[One-Off]','',s.title,'']:[`[${s.date}]`,s.mark?`[${s.mark}]`:'',s.title,`[${s.id}]`],full=s=>parts(s).filter(Boolean).join(' ');
const tt=(s,id=1)=>{const[a,m,t,z]=parts(s);return`<span class="tt" title="${esc(full(s))}"><i>${a}</i>${m?`<i class="${s.mark==='✓'?'d':s.mark==='✗'?'':'a'}">${m}</i>`:''}<span class="el">${esc(t)}</span>${z&&id?`<i>${z}</i>`:''}</span>`};
const rank=s=>s.st==='pending'?0:s.st==='busy'?1:2,list=a=>S.ses.filter(s=>s.app===a).sort((x,y)=>rank(x)-rank(y)),cur=a=>ses(S.pick[a])||list(a)[0];
const chans=a=>H[a].ch.map(([n,st,d])=>a==='claude'&&n==='Google Drive'&&S.br.mcp?[n,'err','No answer, HTTP 502']:a==='code'&&n==='Unreal Editor'&&S.br.disagree?[n,'warn','The app says connected. A direct check got no reply.']:n==='Hieda'&&st==='ok'&&S.br.remote?[n,'err','Can’t be reached']:[n,st,d]);
const worst=a=>{const c=chans(a).map(x=>x[1]);return c.includes('err')?'err':c.includes('warn')?'warn':''},broken=a=>a==='gpt'&&!!S.br.adapter;
const word=s=>s.st==='pending'?'Waiting for you':s.st==='busy'?'Working':s.mark==='✓'?'Done':s.mark==='✗'?'Dropped':s.mark==='!'?'Needs action':s.mark==='?'?'Needs a decision':'Ready';
const lamp=s=>s.st==='pending'?'pend':s.st==='busy'?'busy':s.mark==='✓'?'done':s.mark==='✗'?'nil':s.mark?'need':'';
const rst=s=>s.st==='pending'?'pend':s.st==='busy'?'busy':s.mark==='✓'?'ok':'idle';
