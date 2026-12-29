{
/* The panel: strip, drop panels, messages, actions. */
let ov=null,undo=null,hoverT,drag=null,q='',tab='today',tq='',msgT,scale=1,fit=false,brkOpen=false,DW=1440,DH=820,toast0=null,small=false;
const later=(f,ms)=>setTimeout(f,ms),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,E='cubic-bezier(.22,1,.3,1)';
const anim=(e,k,o)=>calm||!e?.animate?null:e.animate(k,{easing:E,duration:320,...o});
const box=e=>{const a=e.getBoundingClientRect(),b=$('#desk').getBoundingClientRect();return{x:(a.left-b.left)/scale,y:(a.top-b.top)/scale,w:a.width/scale,h:a.height/scale}};
const patch=(el,h)=>morphdom(el,`<${el.localName}>${h}</${el.localName}>`,{childrenOnly:true,getNodeKey:n=>n.id||n.dataset?.k,onBeforeElUpdated:(a,b)=>!(a===document.activeElement&&/INPUT|TEXTAREA/.test(a.tagName))&&a.id!=='pat'&&!a.isEqualNode(b)});
const todo=()=>S.tasks.filter(t=>t.b==='today'&&!S.focus.includes(t.id)&&!t.del);

/* ---------- strip ---------- */
/* one triangle is one session, everywhere */
const tri=k=>`<i class="tri ${k||'idle'}"><svg viewBox="0 0 12 12"><path d="M6 1.200 11 10H1z"/></svg></i>`;
const stp=s=>`<button class="sp ${lamp(s)}" data-k="l-${s.id}" data-do="jump" data-id="${s.id}" data-tip="${s.id}" aria-label="Jump to ${esc(full(s))}, ${word(s).toLowerCase()}">${tri(lamp(s))}</button>`;
const lampI=s=>`<span class="lm">${tri(lamp(s))}</span>`,ord=s=>S.ses.indexOf(s); // specks keep their place; only colour changes
const stt=s=>{const w=word(s).toLowerCase();return/pend|need/.test(lamp(s))?`<span class="mk">${w}</span>`:w};
const by=a=>list(a).slice(0,8).sort((x,y)=>ord(x)-ord(y));
/* Calm: a few still specks, the focus and the time. Open: the panel has assembled under them. */
let hov=false;const isOpen=()=>hov||!!S.pk||!!ov;
function row(a){const s=cur(a),b=broken(a);
 return`<div class="cel ${b?'brk':s?lamp(s):''}" id="fr-${a}" data-k="r-${a}" data-do="${b||!s?'tool':'jump'}" data-id="${b||!s?a:s.id}"><button class="ltr ${b?'err':worst(a)}" data-do="tool" data-id="${a}" title="All ${H[a].name} sessions" aria-label="${H[a].name}: sessions and connections">${H[a].code}</button><div class="ttl el" title="${esc(s?full(s):'')}">${b?'Can’t read '+H[a].name:s?esc(s.title):'No sessions'}</div><div class="sts">${by(a).map(stp).join('')}</div></div>`}
const lead=()=>S.focus.includes(S.lead)?S.lead:S.focus[0];
const chk=(t,n,on)=>`<button class="num ${on||S.going===t.id?'on':''}" data-do="${on?'reopen':'doneT'}" data-id="${t.id}" title="${on?'Reopen':'Done'}" aria-label="${on?'Reopen':'Mark done'}: ${esc(t.title)}">${n}</button>`;
function part(k){if(S.set.off.includes(k))return'';
 if(k==='tools')return`<div class="trs" data-k="p-tools">${S.set.harness.map(row).join('')}</div>`;
 if(k==='apps')return`<div class="apps" id="apps" data-k="p-apps">${S.set.shorts.map(a=>`<button data-k="c-${a}" draggable="true" data-chip="${a}" data-do="app" data-id="${a}" title="${APPS[a]}" aria-label="${APPS[a]}"><svg viewBox="0 0 24 24">${AI[a][2]}</svg></button>`).join('')}</div>`;
 const f=S.focus.map(task).filter(Boolean);
 return`<div class="foc wht" id="focus" data-k="p-focus" data-drop="focus">${f.map((t,i)=>`<div class="fo ${S.going===t.id?'go':''}" id="fo-${t.id}" data-k="fo-${t.id}" data-do="task" data-id="${t.id}" role="button" tabindex="0">${chk(t,i+1)}<div class="tx"><strong class="el">${esc(t.title)}</strong><small class="el">${esc(t.next)}</small></div></div>`).join('')}<button class="tdb" id="todob" data-do="todo"><span>${f.length?'To do':'Nothing in focus. Pick from to do'}</span><b>${todo().length}</b></button></div>`}
const since=()=>{const m=Math.floor((Date.now()-S.t0)/60000);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
/* The knob, drawn with one thin line. The specks around it are changes not pushed yet. */
function punchBtn(){const p=S.punch,on=p==='in',tr=p.startsWith('sync'),bad=!tr&&(S.br.remote||S.br.lock&&!on),n=S.dirty.length,N=13;
 return`<button class="pun ${on||p==='syncin'?'in':''} ${bad?'bad':''}" id="punch" data-do="punch" title="${on?'Punched in since '+S.since:'Punch in'}"><span class="lb"><b>${tr?'Syncing':S.br.lock&&!on?'Read only':on?since():'Punch in'}</b><small>${tr?'':bad?S.br.remote?'offline':'other computer':on?n?n+' to push':'in':''}</small></span><svg viewBox="0 0 44 44" aria-hidden="true">${[...Array(N)].map((_,i)=>{const a=(-135+i*270/(N-1))*Math.PI/180;return`<rect class="${on&&i<n?'l':''}" x="${(20.750+19*Math.sin(a)).toFixed(2)}" y="${(20.750-19*Math.cos(a)).toFixed(2)}" width="2.500" height="2.500"/>`}).join('')}<circle cx="22" cy="22" r="13"/><path class="ptr" d="M22 9v8"/></svg></button>`}
const waiting=()=>S.set.off.includes('tools')?[]:S.set.harness.filter(a=>!broken(a)).flatMap(a=>list(a).filter(s=>s.st==='pending'));
const faults=()=>S.set.err==='mark'?[]:[S.br.adapter&&S.set.harness.includes('gpt')&&{k:'adapter',t:'Can’t read GPT',u:'The app changed after an update',d:'tool',i:'gpt'},S.br.mcp&&S.set.harness.includes('claude')&&{k:'mcp',t:'Google Drive isn’t answering',u:'Claude can’t use it right now',d:'tool',i:'claude'},S.br.remote&&{k:'remote',t:'Hieda can’t be reached',u:'Your changes are safe here',d:'punch',i:''}].filter(x=>x&&!S.ack[x.k]);
function ask(){const w=waiting(),F=faults(),s=S.sent?ses(S.sent):w.find(x=>x.id===S.send)||w[0],more=w.length+F.length-1,plus=more>0?`<span class="mo mr">+${more}</span>`:'';
 if(s){const sent=S.sent===s.id;return`<div class="pn ${S.send===s.id?'snd':''} ${sent?'sent':''}" id="ask" data-k="ask-${s.id}" data-do="confirm" data-id="${s.id}"><span class="q"><span class="el">${esc(sent?s.askd:s.ask)}</span><small class="el">${H[s.app].name}, ${esc(s.title)}</small></span>${sent?'':plus}<button id="ok" data-do="confirm" data-id="${s.id}">${sent?'Sent':(S.set.confirm==='jump'?'Open':'Confirm')+ic('ret')}</button></div>`}
 const f=F[0];return f?`<div class="pn err" id="ask" data-k="ask-${f.k}" data-do="${f.d}" data-id="${f.i}"><span class="q"><span class="el">${f.t}</span><small class="el">${f.u}</small></span>${plus}<button id="lt" data-do="later" data-id="${f.k}">Later</button><button id="ok" data-do="${f.d}" data-id="${f.i}">Look</button></div>`:''}
/* At rest: one small 4D solid to bring things up, the goal, and the quick keys. Sessions that are moving along show nothing.
   One face of it lights for each thing that waits on you. */
const lit=()=>[...S.set.harness.filter(a=>broken(a)||worst(a)==='err'||worst(a)==='uns').map(()=>'bad'),...S.ses.filter(x=>/pend|need/.test(lamp(x))).map(lamp)].slice(0,5);
const V5=(()=>{const f=5**.5;return[[1,1,1,-1/f],[1,-1,-1,-1/f],[-1,1,-1,-1/f],[-1,-1,1,-1/f],[0,0,0,4/f]]})(),E5=[],F5=[[1,3,2],[3,0,4],[1,0,4],[1,2,4],[3,2,4],[1,3,0]];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)E5.push([i,j]);
let gA=0;const GP=[3.041,2.018,3.612,-0.244,2.434,0.579];
function pose(a){return V5.map(p=>{const v=[...p];[[0,3],[1,2],[0,2],[1,3],[0,1],[2,3]].forEach(([i,j],n)=>{const t=GP[n]+(n===0||n===5?a:0),c=Math.cos(t),s=Math.sin(t),x=v[i],y=v[j];v[i]=x*c-y*s;v[j]=x*s+y*c});const k=2.6/(3.6-v[3]),z=5/(5-v[2]*k);return[12.50+v[0]*k*z*8.696,7.35+v[1]*k*z*8.696]})}
const fx1=v=>v.toFixed(2),hull=P=>{const s=[...P].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),h=l=>{const o=[];for(const p of l){while(o.length>1&&(o.at(-1)[0]-o.at(-2)[0])*(p[1]-o.at(-2)[1])-(o.at(-1)[1]-o.at(-2)[1])*(p[0]-o.at(-2)[0])<=0)o.pop();o.push(p)}o.pop();return o};return[...h(s),...h(s.reverse())]},pts=L=>L.map(p=>p.map(fx1).join()).join(' ');
const wire=P=>E5.map(([i,j])=>`M${pts([P[i]])}L${pts([P[j]])}`).join('');
function spin(a){gA=a;const g=$('#gem');if(!g)return;const P=pose(a);g.querySelector('.hul').setAttribute('points',pts(hull(P)));g.querySelector('path').setAttribute('d',wire(P));g.querySelectorAll('[data-f]').forEach(e=>e.setAttribute('points',pts(F5[e.dataset.f].map(i=>P[i]))))}
function gem(){const c=S.set.calm,f=task(lead()),P=pose(gA);
 return`<div id="top" class="pn"><div id="line" role="button" tabindex="0" aria-label="A SIP. ${waiting().length?'Something needs you.':'Nothing needs you.'} Open the panel"><svg id="gem" viewBox="0 0 25 20" width="25" height="20"><polygon class="hul" points="${pts(hull(P))}"/>${lit().map((k,i)=>`<polygon class="${k}" data-f="${i}" points="${pts(F5[i].map(j=>P[j]))}"/>`).join('')}<path d="${wire(P)}"/></svg>${c==='dots'||S.set.off.includes('focus')?'':`<span class="lbl el">${f?esc(f.title):'Pick a focus'}</span>`}</div>${keysUp()?part('apps'):''}</div>`}
const keysUp=()=>S.set.calm==='all'&&!S.set.off.includes('apps');
const strip=()=>gem()+(ov?'':ask())+(isOpen()&&!ov?`<div class="pn blk" id="bar">${S.set.order.filter(k=>k!=='apps').map(part).join('')}<div class="ftr" data-k="ftr">${keysUp()?'':part('apps')}<button class="ib" id="gear" data-do="settings" title="Settings" aria-label="Settings"><svg class="i" viewBox="0 0 24 24">${AI.settings[2]}</svg></button><span style="flex:1"></span>${punchBtn()}</div></div>`:'');

/* ---------- geometry ----------
   snap() draws what is really on the panel into a texture. The panel is then a mesh, and comes apart in five hits:
   polygons, triangles, edges, points on a 600-cell (a 4D solid made of 1200 triangles), and the small mark at the top.
   Assembling is the same thing backwards. Nothing runs once it has ended. */
const calmSrc=()=>{const g=box($('#gem'));return[g.x+g.w/2,g.y+g.h/2]};
function snap(el){const b=box(el);if(b.w<8||b.h<8)return null;const c=1/Math.min(2,Math.max(1,(devicePixelRatio||1)*scale)),cv=document.createElement('canvas');cv.width=Math.ceil(b.w/c);cv.height=Math.ceil(b.h/c);const g=cv.getContext('2d'),R=el.getBoundingClientRect(),k=1/(scale*c),base=()=>g.setTransform(k,0,0,k,-R.left*k,-R.top*k),clear=v=>!v||v==='transparent'||/, 0\)$/.test(v);
 const txt=(str,q,cs,clip)=>{if(!str.trim()||q.width<1)return;g.save();base();if(clip){g.beginPath();g.rect(clip.left,clip.top,clip.width,clip.height);g.clip()}const z=parseFloat(cs.fontSize)*scale;g.font=`${cs.fontWeight} ${z}px ${cs.fontFamily}`;g.fillStyle=cs.color;g.textBaseline='middle';const w=g.measureText(str).width||1;g.translate(q.left,q.top+q.height/2);g.scale(q.width/w,1);g.fillText(str,0,0);g.restore()};
 const walk=(e,clip)=>{const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return;const q=e.getBoundingClientRect();if(e.localName==='svg'){for(const p of e.querySelectorAll('path,circle,rect,polygon')){const m=p.getScreenCTM(),ps=getComputedStyle(p),P=p.localName==='path'?new Path2D(p.getAttribute('d')):new Path2D,n=v=>+p.getAttribute(v);if(!m)continue;if(p.localName==='circle')P.arc(n('cx'),n('cy'),n('r'),0,7);else if(p.localName==='rect')P.rect(n('x'),n('y'),n('width'),n('height'));g.save();base();g.transform(m.a,m.b,m.c,m.d,m.e,m.f);g.globalAlpha=+ps.opacity;if(ps.fill!=='none'){g.fillStyle=ps.fill;g.fill(P)}if(ps.stroke!=='none'){g.strokeStyle=ps.stroke;g.lineWidth=parseFloat(ps.strokeWidth);g.stroke(P)}g.restore()}return}
  base();if(!clear(cs.backgroundColor)){g.fillStyle=cs.backgroundColor;g.fillRect(q.left,q.top,q.width,q.height)}if(parseFloat(cs.borderBottomWidth)>0){g.fillStyle=cs.borderBottomColor;g.fillRect(q.left,q.bottom-scale,q.width,scale)}
  const cl=cs.overflowX!=='visible'?q:clip;if(/^(input|textarea)$/.test(e.localName)){const v=e.value||e.placeholder||'';g.font=`${cs.fontWeight} ${parseFloat(cs.fontSize)*scale}px ${cs.fontFamily}`;return txt(v,{left:q.left,top:q.top,height:q.height,width:Math.min(q.width,g.measureText(v).width)},cs,q)}
  for(const n of e.childNodes){if(n.nodeType===1)walk(n,cl);else if(n.nodeType===3&&n.data.trim()){const rg=document.createRange();rg.selectNodeContents(n);const L=rg.getClientRects();if(L.length===1)txt(n.data,L[0],cs,cl);else{const W=n.data.split(/(?<=\s)/);let o=0;for(const w of W){rg.setStart(n,o);rg.setEnd(n,o+w.length);o+=w.length;const z=rg.getClientRects()[0];if(z)txt(w,z,cs,cl)}}}}};
 walk(el,null);const tc=(getComputedStyle(el).backgroundColor.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(v=>v/255);return{b,cv,tint:[...tc,+(Math.max(...tc)-Math.min(...tc)>.4)],uw:cv.width*c,uh:cv.height*c}}
const VS=`precision highp float;attribute vec2 p;attribute vec2 c;attribute vec2 C;attribute vec3 st;attribute vec3 sp;attribute vec4 q;attribute float k;
uniform vec2 res,gem,mid,org,siz;uniform float S,dir,px,far,rip,R,ang,kind,keep;varying vec2 uv;varying vec3 b;varying vec4 e;varying float sh,ln,dup;
float E(float r){r=clamp(r,0.,1.);return dir>0.?1.-pow(1.-r,3.4):pow(r,3.4);}
vec3 rot(vec3 v,vec3 a,float t){a=normalize(a);float s=sin(t),o=cos(t);return v*o+cross(a,v)*s+a*dot(a,v)*(1.-o);}
vec3 four(vec4 v){float a=ang,o=cos(a),s=sin(a);v.xw=vec2(v.x*o-v.w*s,v.x*s+v.w*o);o=cos(a*.62+.5);s=sin(a*.62+.5);v.yz=vec2(v.y*o-v.z*s,v.y*s+v.z*o);o=cos(a*.4);s=sin(a*.4);v.zw=vec2(v.z*o-v.w*s,v.z*s+v.w*o);return v.xyz*(1.25/(1.75-v.w));}
void main(){float d=clamp(distance(C,gem)/far,0.,1.),lag=(1.-d)*.55+sp.x*.35,T=S*5.;
 float e0=E(T-lag),e1=E(T-.9-lag*.7),eh=E((T-1.65-lag*.45)*1.25),e2=E((T-2.4-lag*.2)*1.5),e3=E((T-3.4-st.x*.1)*1.6),e4=E((T-4.)*1.);
 if(rip>0.){float w=clamp(1.-abs(d*1.1-S*1.5+.15)*4.,0.,1.);w=w*w*(3.-2.*w)*rip;e0=w*.75;e1=w*.16*step(.45,st.y);eh=e2=e3=e4=0.;}
 vec3 ap=vec3(sp.x-.5,sp.y-.5,.12),at=vec3(st.y-.5,st.z-.5,st.x-.5)+.001;float tp=(sp.z-.5)*2.3*e0,tt=(st.x-.5)*7.*e1;
 vec3 arm=rot(vec3(c-C,0.),ap,tp),loc=rot(rot(vec3(p-c,0.),ap,tp),at,tt)*(1.-.22*e1);
 vec3 w=vec3(C+(C-mid)*(.16*e0+.10*e1),(sp.y*.9-.15)*120.*e0)+arm*(1.+.35*e1)+loc+(vec3(st.y,st.z,st.x)-.5)*vec3(46.,46.,150.)*e1;
 vec3 o4=four(q);vec3 cen=vec3(mix(mid,gem,e4),0.);vec3 h=cen+o4*mix(R,5.,e4);w=mix(w,h,e2);
 float f=620./(620.-w.z);vec2 v=mid+(w.xy-mid)*f;
 vec2 n=v*px/res*2.-1.;gl_Position=vec4(n.x,-n.y,-w.z/1500.,1.);
 vec3 N=rot(rot(vec3(0.,0.,1.),ap,tp),at,tt);sh=mix(1.,.45+.95*abs(dot(N,normalize(vec3(-.35,-.5,.8)))),min(1.,e0*1.6));
 uv=(kind<.5?p:c)-org;uv/=siz;b=vec3(k<.5,k>.5&&k<1.5,k>1.5);e=vec4(e1,eh,e3,e4);ln=k;dup=st.z>keep?1.-smoothstep(.0,.75,e2):1.;
 gl_PointSize=(1.4+1.5*f*(.4+st.z)*(1.-e4*.5))*px;}`;
const FS=`precision highp float;uniform sampler2D tx;uniform float kind,rip;uniform vec4 tint;varying vec2 uv;varying vec3 b;varying vec4 e;varying float sh,ln,dup;
void main(){vec4 t=texture2D(tx,uv);if(t.a<.05)discard;
 if(kind<.5){if(min(b.x,min(b.y,b.z))*3.>1.001-e.y*1.05)discard;gl_FragColor=vec4(t.rgb*min(sh,1.)+max(0.,sh-1.)*.10*(1.-t.rgb),1.);return;}
 float l=dot(t.rgb,vec3(.3,.59,.11)),sat=max(t.r,max(t.g,t.b))-min(t.r,min(t.g,t.b));vec3 c=mix(vec3(l<.5?.34:.47)+vec3(-.01,.01,.02),t.rgb,smoothstep(.2,.5,sat));c=mix(c,tint.rgb,tint.a*max(e.y*.6,e.z));float a;
 if(kind<1.5){if(min(ln,1.-ln)>.5*(1.-e.z)+.001||e.z>.995)discard;a=smoothstep(.15,.8,e.x)*(1.-.2*e.y)*dup;if(rip>0.)a*=4.;}
 else{vec2 g=gl_PointCoord-.5;if(dot(g,g)>.25)discard;a=smoothstep(.0,.3,e.z)*(1.-smoothstep(.9,1.,e.w));}
 a=clamp(a,0.,1.);gl_FragColor=vec4(c*a,a);}`;
/* the solids: a 24-cell (24 points, 96 triangles) for small things, a 600-cell (120 points, 1200 triangles) for the panel */
const cells={};function faces(big){if(cells[big])return cells[big];const f=(1+5**.5)/2,V=[];for(let i=0;i<4;i++)for(const s of[1,-1]){const v=[0,0,0,0];v[i]=s;V.push(v)}for(let i=0;i<16;i++)V.push([0,1,2,3].map(j=>i>>j&1?.5:-.5));
 const P=[],near=big?f/2:.5;if(big)(function go(a,l){if(!l.length)return P.push(a);l.forEach((x,i)=>go([...a,x],l.filter((_,j)=>j!==i)))})([],[0,1,2,3]);for(const p of P){let n=0;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)n+=p[i]>p[j];if(n%2)continue;for(let m=0;m<8;m++){const b=[f/2*(m&1?1:-1),.5*(m&2?1:-1),.5/f*(m&4?1:-1),0];V.push(p.map(i=>b[i]))}}
 const N=V.map((a,i)=>V.map((b,j)=>j).filter(j=>j>i&&Math.abs(a.reduce((t,x,d)=>t+x*V[j][d],0)-near)<.01)),F=[];N.forEach((l,i)=>l.forEach(j=>N[j].forEach(k=>{if(l.includes(k))F.push([V[i],V[j],V[k]])})));for(let i=F.length;i--;){const j=Math.random()*(i+1)|0;[F[i],F[j]]=[F[j],F[i]]}return cells[big]=F}
/* the panel as a mesh: irregular polygons, each cut into triangles of several sizes */
function mesh(b){const L=Math.max(38,Math.min(58,Math.sqrt(b.w*b.h)/6)),H=L*.866,O=[],pt=new Map,rnd=Math.random,cx=v=>Math.max(b.x,Math.min(b.x+b.w,v)),cy=v=>Math.max(b.y,Math.min(b.y+b.h,v));
 const P=(i,j)=>{const k=i+','+j;let v=pt.get(k);if(!v)pt.set(k,v=[cx(b.x+(i+(j&1?.5:0))*L+(rnd()-.5)*L*.42),cy(b.y+j*H+(rnd()-.5)*H*.42)]);return v};
 const A=b.w*b.h/Math.max(12,Math.min(34,b.w*b.h/(L*L*1.3))),gx=Math.max(1,Math.round(b.w/Math.sqrt(A))),gy=Math.max(1,Math.round(b.h/Math.sqrt(A))),pl=[];for(let i=0;i<gx;i++)for(let j=0;j<gy;j++)pl.push([b.x+(i+.05+rnd()*.9)*b.w/gx,b.y+(j+.05+rnd()*.9)*b.h/gy,rnd(),rnd(),rnd(),0,0,0]);const base=[];
 for(let j=-1;j<=b.h/H+1;j++)for(let i=-2;i<=b.w/L+1;i++){const o=j&1?1:0;for(const t of[[P(i,j),P(i+1,j),P(i+o,j+1)],[P(i+1,j),P(i+o+1,j+1),P(i+o,j+1)]]){const[a,c,d]=t;if(Math.abs((c[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(c[1]-a[1]))<.5)continue;const x=(a[0]+c[0]+d[0])/3,y=(a[1]+c[1]+d[1])/3;let q=pl[0],m=1e9;for(const z of pl){const l=(z[0]-x)**2+(z[1]-y)**2;if(l<m){m=l;q=z}}q[5]+=x;q[6]+=y;q[7]++;base.push([t,q])}}
 const cutT=(t,q,n)=>{if(n<1||n<2&&rnd()<.5)return O.push([t,q]);const[a,c,d]=t,m=(p,r)=>{const u=.5+(rnd()-.5)*.24;return[p[0]+(r[0]-p[0])*u,p[1]+(r[1]-p[1])*u]},x=m(a,c),y=m(c,d),z=m(d,a);for(const u of[[a,x,z],[x,c,y],[z,y,d],[x,y,z]])cutT(u,q,n-1)};for(const[t,q]of base)cutT(t,q,3);return O}
let gl,pr,U={},raf=0,lastAsk='';const jobs=[],AT=[['p',2],['c',2],['C',2],['st',3],['sp',3],['q',4],['k',1]],ST=17;
function glInit(){if(gl!==undefined)return gl;const e=$('#fx');gl=e.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true})||null;if(!gl)return null;const mk=(t,c)=>{const h=gl.createShader(t);gl.shaderSource(h,c);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));return h};
 try{pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,VS));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,FS));AT.forEach((a,i)=>gl.bindAttribLocation(pr,i,a[0]));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);for(const n of['res','gem','mid','org','siz','S','dir','px','far','rip','R','ang','kind','keep','tint'])U[n]=gl.getUniformLocation(pr,n);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL)}catch(x){console.warn(x);gl=null}
 e.addEventListener('webglcontextlost',x=>{x.preventDefault();const J=jobs.splice(0);J.forEach(j=>j.done?.());gl=undefined},{once:true});return gl}
/* mode: in, out, rip. done() runs when it ends. */
function film(sn,mode,ms,done,rip=0){if(calm||!sn||!glInit()){done?.();return false}const b=sn.b,src=calmSrc(),M=mesh(b),F=faces(+(b.w*b.h>40000)),n=M.length,tri=new Float32Array(n*3*ST),lin=new Float32Array(n*6*ST);let ti=0,li=0,far=1;
 M.forEach(([t,q],i)=>{const c=[(t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3],C=[q[5]/q[7],q[6]/q[7]],r=[Math.random(),Math.random(),Math.random()],f=F[i%F.length];if(i>=F.length)r[2]=.5+r[2]/2;else r[2]/=2;far=Math.max(far,Math.hypot(C[0]-src[0],C[1]-src[1]));
  const v=(j,k)=>[t[j][0],t[j][1],c[0],c[1],C[0],C[1],r[0],r[1],r[2],q[2],q[3],q[4],f[j][0],f[j][1],f[j][2],f[j][3],k];
  for(let j=0;j<3;j++){tri.set(v(j,j),ti);ti+=ST;lin.set(v(j,0),li);lin.set(v((j+1)%3,1),li+ST);li+=2*ST}});
 const mk=d=>{const x=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,x);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return x},tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sn.cv);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 const R=b.w*b.h>40000?Math.min(108,Math.sqrt(b.w*b.h)*.38):58;jobs.push({T:mk(tri),L:mk(lin),n,tex,src,far,R,mid:[b.x+b.w/2,Math.max(b.y+b.h/2,src[1]+R*.8)],org:[b.x,b.y],siz:[sn.uw,sn.uh],tint:sn.tint,mode,ms,rip,done,t:0});if(!raf)raf=requestAnimationFrame(tick);return true}
function tick(now){const e=$('#fx'),q=Math.min(2,(devicePixelRatio||1)*scale),W=Math.round(DW*q),Hh=Math.round(DH*q);if(!gl){raf=0;return}if(e.width!==W||e.height!==Hh){e.width=W;e.height=Hh}gl.viewport(0,0,W,Hh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 for(let i=jobs.length;i--;){const j=jobs[i];j.t||=now;if(now-j.t>=j.ms){jobs.splice(i,1);gl.deleteBuffer(j.T);gl.deleteBuffer(j.L);gl.deleteTexture(j.tex);j.done?.()}}
 let turn=0;for(const j of jobs){const u=(now-j.t)/j.ms,S=j.mode==='in'?1-u:u,u1=(k,v)=>gl.uniform1f(U[k],v),u2=(k,v)=>gl.uniform2f(U[k],v[0],v[1]);if(j.mode!=='rip')turn=j.mode==='in'?1-Math.pow(1-u,2.5):Math.pow(u,2);else turn=Math.max(turn,1-Math.pow(1-u,3));
  gl.bindTexture(gl.TEXTURE_2D,j.tex);u2('res',[W,Hh]);u2('gem',j.src);u2('mid',j.mid);u2('org',j.org);u2('siz',j.siz);u1('S',S);u1('dir',j.mode==='in'?-1:1);u1('px',q);u1('far',j.far);u1('rip',j.rip);u1('R',j.R);u1('keep',.5);gl.uniform4f(U.tint,...j.tint);u1('ang',.35+S*3.1);
  const bind=x=>{gl.bindBuffer(gl.ARRAY_BUFFER,x);let o=0;AT.forEach(([,z],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,z,gl.FLOAT,false,ST*4,o);o+=z*4})};gl.clear(gl.DEPTH_BUFFER_BIT);
  bind(j.T);gl.enable(gl.DEPTH_TEST);u1('kind',0);if(S*5<4)gl.drawArrays(gl.TRIANGLES,0,j.n*3);gl.disable(gl.DEPTH_TEST);if(!j.rip&&S*5>3.3){u1('kind',2);gl.drawArrays(gl.POINTS,0,j.n*3)}if(j.rip||S*5>.9){bind(j.L);u1('kind',1);gl.drawArrays(gl.LINES,0,j.n*6)}}
 spin(jobs.length?turn*6.2832:0);raf=jobs.length?requestAnimationFrame(tick):0;e.style.visibility=raf?'visible':'hidden';if(!raf)e.width=e.height=1}
const BEAT=60000/132/4,T_IN=BEAT*5,T_ASK=BEAT*9,T_OUT=BEAT*8;
function form(el,ms){if(calm||S.live)return;const sn=snap(el);const h=el.animate([{opacity:0},{opacity:0}],{duration:6e4});film(sn,'in',ms,()=>h.cancel())}
/* an approval left waiting nudges once, then again later and a little harder; never a loop */
const NUDGE=[8,22,48,100];let since0=0,nn=0,askK='';
function nudge(){const e=$('#ask'),k=e?.dataset.k||'';if(k!==askK){askK=k;since0=Date.now();nn=0;return}if(!e||!S.set.nudge||e.matches('.err,.snd,.sent')||document.hidden||nn>=NUDGE.length||Date.now()-since0<NUDGE[nn]*1000)return;nn++;const a=1+nn;film(snap(e),'rip',900,null,.6+nn*.25);anim(e,[0,1,-1,.6,-.3,0].map(x=>({transform:`translateX(${x*a*.6}px)`})),{duration:320,easing:'linear'})}
const css=v=>getComputedStyle($('#desk')).getPropertyValue(v).trim();
let hadOv=false;
function rSip(){const e=$('#sip'),A0=$('#ask'),B0=$('#bar'),willBar=isOpen()&&!ov&&!S.hid,askH=ov||S.hid?'':ask(),swap=hadOv!==!!ov&&isOpen();hadOv=!!ov;
 const outs=[];if(A0&&!askH&&!ov)outs.push([snap(A0),T_OUT]);if(B0&&!willBar&&!swap)outs.push([snap(B0),T_OUT*.8]);
 e.className=(S.hid?'gone ':'')+(isOpen()?'open':'calm')+(askH?' loud':'');$('#desk').style.setProperty('--cw',S.set.cw+'px');patch(e,strip());if(S.hid)return;
 for(const[sn,ms]of outs)film(sn,'out',ms);const a=$('#ask'),b=$('#bar');
 if(a&&a.dataset.k!==lastAsk)form(a,T_ASK);if(b&&!B0&&!swap)form(b,T_IN);lastAsk=a?.dataset.k||'';place()}

/* ---------- drop panels ---------- */
const head=(t,r='',bk='')=>`<div class="oh ${bk?'bk':''}" data-k="oh">${bk?`<button class="ib" data-do="${bk[0]}" data-id="${bk[1]||''}" aria-label="Back">${ic('left')}</button>`:''}<span class="el">${t}</span>${r}</div>`;
const lk=(i,l,d,id,x='')=>`<button class="lk" data-do="${d}" data-id="${esc(id)}"><span class="kd">${i}</span><span class="el">${l}</span>${x}</button>`;
const dl=t=>{const n=iso(new Date());return`<span class="id mo due" ${t.due<n&&t.b!=='archive'?'style="color:var(--hot)"':''}>${t.due===n?'':t.due===iso(day(1))?'Tomorrow':t.due.slice(5).replace('-','/').replace(/^0/,'')}</span>`};
/* stand-in for vector search: words that sit close together in meaning */
const NEAR=[['enemy','enemies','ai','nav','mesh','guard','path','monster'],['save','file','format','data','storage','load'],['mac','macbook','window','apple','laptop'],['name','writing','words','title'],['feedback','playtest','review','opinion'],['clean','cleanup','shelves','tidy','old'],['performance','lighter','memory','fast','speed','framework'],['light','lighting','lamp','brightness']];
function hit(t){const w=q.toLowerCase().trim(),x=[t.title,t.next,t.proj,t.note,...t.attrs,...t.tk,...t.cl].join(' ').toLowerCase();if(x.includes(w))return 2;if(w.length<3)return 0;const y=' '+x.replace(/[^a-z]+/g,' ')+' ';return NEAR.some(g=>g.some(z=>z.startsWith(w)||w.startsWith(z))&&g.some(z=>y.includes(' '+z+' ')))?1:0}
const trow=t=>{const f=S.focus.includes(t.id);return`<div class="rw ${S.going===t.id?'go':''}" data-k="t-${t.id}" data-row="${t.id}" draggable="true" data-task="${t.id}" data-do="task" data-id="${t.id}" tabindex="0">${chk(t,t.b==='archive'?'':f?S.focus.indexOf(t.id)+1:'○',t.b==='archive')}<div class="tx"><div class="nm el">${esc(t.title)}</div><small>${q.trim()&&hit(t)===1?'<b>close in meaning</b>':esc(t.proj)}</small></div>${f?'<span class="id" style="color:inherit;font-weight:600">In focus</span>':dl(t)+(t.b==='archive'?'':`<button class="bt sm" data-do="focusT" data-id="${t.id}">Focus</button>`)}</div>`};
const hr=t=>{const[a,b]=t.split(':');return(+a+b/60-7)/14*100};
const gate=(n,a,b,now)=>`<span class="${now?'now':''}">${n}</span><i class="${now?'now':''}" style="--a:${a?Math.max(0,hr(a)):0}%;--w0:${a?Math.max(3,(b?hr(b):hr(hm()))-hr(a)):0}%"></i><span class="mo ${now?'now':''}">${a?a+(b?'–'+b:''):''}</span>`;
const OV={
 tool:a=>{const b=broken(a),c=chans(a),L=list(a);return head(H[a].name,S.pick[a]?`<button class="bt sm" data-do="auto" data-id="${a}" title="Let the panel choose what to show">Auto</button>`:'')+(b?`<div class="pd"><p>${H[a].name} updated and changed how it stores sessions. This is the last list it could read. Nothing else is affected.</p><div class="bts"><button class="bt" data-do="retry">Retry</button><button class="bt q" data-do="app" data-id="${a}">Open ${H[a].name}</button></div></div>`:'')
 +L.map(s=>`<div class="rw ${cur(a)===s?'cur':''}" data-k="s-${s.id}" data-do="jump" data-id="${s.id}" tabindex="0">${lampI(s)}<div class="tx"><div class="nm el">${esc(s.title)}</div></div><small class="stt">${stt(s)}</small><button class="ib hv ${s.pin?'on':''}" data-do="pin" data-id="${s.id}" title="${s.pin?'Unpin':'Pin'}" aria-label="${s.pin?'Unpin':'Pin'}">${ic('pin')}</button><span class="id mo sw0">${s.off?'':s.id}</span><button class="ib hv" data-do="session" data-id="${s.id}" title="Details" aria-label="Details">${ic('right')}</button></div>`).join('')
 +(b?'<div style="height:8px"></div>':`<div class="con">${[...c].sort((x,y)=>/err|warn/.test(y[1])-/err|warn/.test(x[1])).map(([n,st,d])=>`<span class="${st}" title="${d}">${n}${/err|warn/.test(st)?': '+d.replace(/^The app/,'the app').replace(/^No/,'no').replace(/^Can/,'can'):''}</span>`).join('')}</div>`)},
 session:i=>{const s=ses(i);if(!s)return'';const t=task(s.task);return head(s.off?'One-off chat':s.id,`<button class="bt sm" data-do="jump" data-id="${i}" style="margin-right:3px">Jump</button>`,['tool',s.app])+`<div class="pd"><input class="big" id="sti" data-ch="sTitle" data-id="${i}" value="${esc(s.title)}" aria-label="Title"><div class="nx mo" style="font-size:10.500px">${esc(full(s))}</div></div>${s.off?`<div class="ln"><p>One-off chats stay out of Hieda. Register it to give it a date and an ID.</p><button class="bt" data-do="register" data-id="${i}">Register</button></div>`:`<div class="tabs" style="border-top:1px solid var(--l)">${[['','Active'],['!','Act'],['?','Decide'],['✓','Done'],['✗','Drop']].map(([m,l])=>`<button class="${s.mark===m?'on':''}" data-do="mark" data-id="${m}" data-s="${i}">${m?m+' ':''}${l}</button>`).join('')}</div><div class="meta" style="padding:4px 14px 8px;margin:0"><label>Task</label><select class="fld" style="max-width:210px" id="sta" data-ch="sTask" data-id="${i}" aria-label="Task"><option value="">None</option>${S.tasks.filter(t=>!t.del).map(t=>`<option value="${t.id}" ${s.task===t.id?'selected':''}>${esc(t.title)}</option>`).join('')}</select>${t?`<button class="ib" data-do="task" data-id="${t.id}" title="Open the task" aria-label="Open the task">${ic('right')}</button>`:''}</div>`}`},
 todo:()=>{const w=q.trim(),L=S.tasks.filter(t=>!t.del&&(w?hit(t):t.b===tab)).sort((a,b)=>w?hit(b)-hit(a):0),C=[['today','Today'],['backlog','Backlog'],['archive','Done']];
 return`<label class="srch" data-k="srch"><input class="in0" id="q" value="${esc(q)}" placeholder="Search or add" aria-label="Search or add a task" autocomplete="off"></label>${w?'':`<div class="tabs" data-k="tabs">${C.map(([k,l])=>`<button data-do="tab" data-id="${k}" data-drop="${k}" class="${tab===k?'on':''}">${l}<em>${S.tasks.filter(t=>t.b===k&&!t.del).length}</em></button>`).join('')}</div>`}<div data-k="tl">${L.map(trow).join('')||(w?'':'<div class="emp">Nothing here.</div>')}${w&&!L.some(t=>t.title.toLowerCase()===w.toLowerCase())?`<div class="rw" data-k="add" data-do="addT" tabindex="0">${ic('plus')}<div class="tx el">Add “<b>${esc(w)}</b>” to Today</div></div>`:''}<div style="height:8px"></div></div>`},
 swap:i=>head('Swap which one?','',['todo'])+`<div class="pd" >You hold ${S.set.maxFocus} at a time.</div>`+S.focus.map(f=>`<div class="rw" data-do="swapT" data-id="${f}" data-s="${i}" tabindex="0"><div class="tx"><div class="nm el">${esc(task(f).title)}</div><small>${esc(task(f).proj)}</small></div></div>`).join('')+'<div style="height:8px"></div>',
 task:i=>{const t=task(i);if(!t)return'';const f=S.focus.includes(i),ss=S.ses.filter(s=>s.task===i&&S.set.harness.includes(s.app)),miss=S.br.note&&t.note==='Nav mesh gaps',v=tq.trim().toLowerCase(),sug=v?S.tags.a.filter(x=>x.includes(v)&&!t.attrs.includes(x)).slice(0,4):[];
 return head('','' +(f?`<button class="bt sm" data-do="unfocus" data-id="${i}" style="margin-right:3px">Put back</button>`:t.b==='archive'?`<button class="bt sm" data-do="reopen" data-id="${i}" style="margin-right:3px">Reopen</button>`:`<button class="bt sm" data-do="focusT" data-id="${i}" style="margin-right:3px">Focus</button>`),['todo'])
 +`<div class="pd"><textarea class="big" id="ti" rows="1" data-ch="title" data-id="${i}" aria-label="Title">${esc(t.title)}</textarea><input class="big nx" id="nx" data-ch="next" data-id="${i}" value="${esc(t.next)}" placeholder="What’s the next step?" aria-label="Next step"></div>
 <div class="ln"><div class="meta"><select class="fld" id="pj" data-ch="proj" data-id="${i}" aria-label="Project">${S.tags.p.map(p=>`<option ${p===t.proj?'selected':''}>${esc(p)}</option>`).join('')}</select></div><div class="meta"><label for="pl">Plan</label><input class="fld" type="date" id="pl" data-ch="plan" data-id="${i}" value="${t.plan}"><label for="du">Due</label><input class="fld" type="date" id="du" data-ch="due" data-id="${i}" value="${t.due}"></div><div class="tgs">${t.attrs.map(x=>`<button class="tag rm" data-do="untag" data-id="${i}" data-s="${esc(x)}" title="Remove this tag">#${esc(x)}</button>`).join('')}<input id="tq" data-t="${i}" value="${esc(tq)}" placeholder="Add tag" aria-label="Add a tag" autocomplete="off">${sug.map(x=>`<button class="tag new" data-do="tag" data-id="${i}" data-s="${esc(x)}">#${esc(x)}</button>`).join('')}${v&&!S.tags.a.includes(v)?`<button class="tag new" data-do="tag" data-id="${i}" data-s="${esc(v)}">New tag #${esc(v)}</button>`:''}</div></div>
 <div class="ln">${ss.map(s=>`<button class="lk" data-do="jump" data-id="${s.id}">${lampI(s)}<span class="el" style="flex:1">${esc(s.title)}</span><span class="id mo">${s.id}</span></button>`).join('')}${t.tk.map(k=>{const r=t.rep[k];return r?lk('Ticket',`<s>${esc(k)}</s> ${esc(r)}`,'ticket',r,'<span class="mk" style="margin-right:8px">replaced</span>'):lk('Ticket',esc(k),'ticket',k)}).join('')}${t.cl.map(k=>lk('Changelist',esc(k),'cl',k)).join('')}<label class="lk" style="cursor:text"><span class="kd">Add</span><input class="in0" id="ln" data-ch="link" data-id="${i}" placeholder="ticket or changelist number" aria-label="Link a ticket or changelist"></label></div>
 <div class="ln">${!t.note?`<button class="bt" data-do="mkNote" data-id="${i}">Write a report</button>`:miss?`<div class="nt bad"><b>“${esc(t.note)}” isn’t in the vault</b>It may have been moved or renamed.<div class="bts" style="margin-top:9px"><button class="bt sm" data-do="refind">Find it</button><button class="bt sm" data-do="mkNote" data-id="${i}">Write a new one</button></div></div>`:`<button class="nt" data-do="note" data-id="${esc(t.note)}"><b>${esc(t.note)}</b>${esc((S.notes[t.note]||'').split('\n').find(l=>l&&!l.startsWith('#'))||'Open the note').replace(/\[\[|\]\]/g,'')}</button>`}</div>
 <div class="ln bts">${t.b==='archive'?'':`<button class="bt" data-do="doneT" data-id="${i}">Done</button>`}<button class="bt q" data-do="delT" data-id="${i}">Remove</button><span class="tms mo">Made ${t.cr.slice(5,10).replace('-','/')}<br>Changed ${t.up.slice(5).replace('-','/')}</span></div>`},
 punch:()=>{const n=S.dirty.length,p=S.punch,on=p==='in',sy=p.startsWith('sync');
 return head(sy?'Syncing with Hieda':on?'This computer is in charge':S.br.lock?'The MacBook is in charge':'Hieda is in charge')+`<div class="gt">${S.log.map((l,i)=>gate(wd(i-S.log.length),l[0],l[1])).join('')}${gate('Today',S.since,S.out,1)}</div><div class="pd">${sy?'':on?`${S.br.remote?'<p class="hotp">Hieda can’t be reached. Keep working, your changes are safe here.</p>':''}<ul class="chg"><li><b>${n?`${n} change${n>1?'s':''} to push`:'Nothing to push yet'}</b></li>${S.dirty.slice(-4).reverse().map(d=>`<li class="el">${esc(d)}</li>`).join('')}</ul><div class="bts"><button class="bt" data-do="punchOut">Punch out</button><button class="bt q" data-do="syncNow" >Sync and stay</button></div>`:S.br.lock?`<p>Punched in there since 09:12, so this is read only. If you take over, anything it hasn’t pushed stays on the MacBook.</p><div class="bts"><button class="bt" data-do="close">Keep reading</button><button class="bt q" data-do="takeover">Take over</button></div>`:`<p>You’re looking at the last copy. Punch in to change things.</p><button class="bt" data-do="punchIn">Punch in</button>`}</div>`}};
function rOv(){const e=$('#ov');if(!ov||S.hid){if(e.innerHTML){const sn=isOpen()?null:snap(e);e.innerHTML='';e.className='pn';if(sn)film(sn,'out',T_OUT*.8)}return}
 const key=ov.k+ov.id,had=!!e.innerHTML,same=e.dataset.key===key&&had,pk=e.dataset.kind;e.className='pn w-'+ov.k+(/tool|session/.test(ov.k)?' blk':' wht');const h=OV[ov.k](ov.id);if(same)patch(e,h);else{e.innerHTML=h;e.scrollTop=0}
 e.dataset.key=key;e.dataset.kind=ov.k;const l=box($('#line')),p=box($('#sip')),y=l.y+l.h+GAP;e.style.width=p.w+'px';e.style.left=p.x+'px';e.style.top=y+'px';e.style.maxHeight=DH-y-(S.os==='mac'?84:58)+'px';
 if(!same){const deep={todo:0,tool:0,task:1,session:1,swap:1};if(had||barWas)[...e.children].forEach(c=>anim(c,[{opacity:0,transform:`translateX(${pk in deep&&ov.k in deep&&deep[pk]>deep[ov.k]?-18:18}px)`},{opacity:1,transform:'none'}],{duration:220}));else form(e,T_IN);pan(e)}place()}
const GAP=6;
function tip(id){const e=$('#tip'),s=ses(id),n=s&&document.querySelector(`#bar [data-tip="${id}"]`);if(!n||ov){e.innerHTML='';return}const o=box(n),l=box($('#bar'));e.innerHTML=`<span class="mo">${s.off?'one-off':s.id}</span><b>${esc(s.title)}</b><span>${stt(s)}</span>`;e.style.left=(l.x+l.w+8+e.offsetWidth<DW?l.x+l.w+1:Math.max(4,l.x-e.offsetWidth-1))+'px';e.style.top=o.y+o.h/2-13+'px'}

/* ---------- messages ---------- */
function say(m,k='',act){clearTimeout(msgT);toast0={m,k,act};const e=$('#toast');e.innerHTML=`<div class="to pn ${k}"><span>${esc(m)}</span>${act?`<button data-do="${act[1]}" data-id="${esc(act[2]||'')}">${esc(act[0])}</button>`:''}</div>`;place();msgT=later(()=>{const a=anim(e.firstChild,[{opacity:1},{opacity:0,transform:'translateY(-6px)'}],{duration:180});a?a.onfinish=()=>e.innerHTML='':e.innerHTML=''},act?6500:3200)}
function place(){const e=$('#toast');if(!e.firstChild)return;const l=box($('#line')),low=isOpen()||S.hid;e.style.top=low?DH-(S.os==='mac'?132:100)+'px':l.y+l.h+($('#ask')?52:0)+10+'px';
 const v=small?view():null;e.style.left=(v?Math.max(v.x+v.w/2,170):DW/2)+'px'}
function edit(desc,fn,msg,act){if(S.punch!=='in'){say(S.br.lock?'The MacBook is punched in, so this is read only.':'Punch in first, then you can change things.','w',S.br.lock?['Details','punch']:['Punch in','punchIn']);all();return false}
 undo=clone({tasks:S.tasks,focus:S.focus,ses:S.ses,dirty:S.dirty,tags:S.tags,notes:S.notes});fn();S.dirty.push(desc);all();if(msg)say(msg,'',act||['Undo','undo']);return true}
const touch=t=>t.up=stamp();

/* ---------- desktop size, panning and demo bar ---------- */
const view=()=>{const p=$('#port');return{x:p.scrollLeft/scale,y:p.scrollTop/scale,w:p.clientWidth/scale,h:p.clientHeight/scale}};
function size(){const p=$('#port'),w=p.clientWidth,h=p.clientHeight;small=w<1180||h<600;if(small){DW=1440;DH=820;scale=fit?Math.min(w/DW,h/DH):Math.max(.68,Math.min(1,h/DH))}else{DW=w;DH=h;scale=1}
 const d=$('#desk').style;d.width=DW+'px';d.height=DH+'px';d.transform=scale===1?'none':`scale(${scale})`;const s=$('#size').style;s.width=DW*scale+'px';s.height=DH*scale+'px';s.margin=small&&fit?'auto':'0'}
function pan(e){if(!small||fit||!e)return;const p=$('#port'),b=box(e),v=view(),x=b.w>v.w?b.x-8:b.x+b.w/2-v.w/2,y=b.y<v.y?b.y-12:b.y+Math.min(b.h,v.h-20)>v.y+v.h?b.y+Math.min(b.h,v.h)-v.h+14:v.y;p.scrollTo({left:x*scale,top:y*scale,behavior:calm?'auto':'smooth'})}
const touchy=matchMedia('(hover:none)').matches;
const STEPS=[['confirm','Something needs you. Press Confirm, and it answers for you.','#ask'],['open',touchy?'Nothing needs you, so the rest is gone. Tap your focus to bring it up.':'Nothing needs you, so the rest is gone. Look at your focus, and it comes up.','#line'],['punchin','Turn the knob to punch in','#punch'],['jump','Each triangle is a session. Click one to land in it.','#fr-code .sts'],['mark','Press a letter, open a session’s details, and set its state','#fr-gpt .ltr'],['pick','Open to do and put a third task in focus','#todob'],['note','Open a focus, then its note, and follow a link','#focus'],['tool','Open Settings and add Gemini CLI','#gear'],['punchout','Press the knob again and punch out','#punch']];
const BR=[['mcp','A connection goes down','Loud: it builds in pink. Put it aside, and one face of the mark stays pink.','#ask'],['disagree','Two checks disagree','Not urgent, so no motion. One face of the mark turns pink.','#line'],['adapter','An app update breaks one tool','Loud once. Then one face of the mark stays pink.','#ask'],['confirm','The app won’t come forward','Press Confirm. Enter is not sent blindly.','#ask'],['access','macOS blocks key presses','Press Confirm on the Mac desktop.','#ask'],['link','A session link is dead','Click the Claude session, then search by ID.','#fr-claude'],['remote','Hieda is unreachable','Loud once, then keep working. Try to punch out.','#ask'],['lock','The MacBook is punched in','Quiet. Everything turns read only until you decide.','#punch'],['replaced','A linked ticket is replaced','Open your first focus and look at its links.','#focus'],['note','A note is missing from the vault','Open your first focus and look at its note.','#focus']];
function rDemo(){Desk.bar({steps:STEPS,done:S.done,breaks:BR,on:S.br,open:brkOpen,fit:small?fit:null,
 extras:`<div class="fs" title="Signal colour">${SIG.slice(0,3).map(([c,n])=>`<button class="${S.set.sig===c?'on':''}" style="background:${c}" data-do="set" data-id="sig" data-s="${c}" title="${n}" aria-label="${n} signal"></button>`).join('')}</div>`})}
function rDesk(){document.body.className=S.os==='mac'?'mac':'';$('#desk').className=(S.os==='mac'?'mac':'')+(S.set.prog==='still'?' pst':'');$('#desk').style.setProperty('--sig',S.set.sig);Desk.draw()}
function all(){rSip();rDesk();rOv();rDemo();try{localStorage.setItem('asip-mock-9',JSON.stringify(S.set))}catch{}}
function spot(sel){if(S.hid)A.tray();if(ov)A.close();if(!$(sel)&&sel!=='#ask'&&sel!=='.pill'){S.pk=1;rSip()}const e=$(sel)||$('#line');if(!e)return;pan(e);later(()=>{const b=box(e),d=document.createElement('div');document.querySelectorAll('.spot').forEach(x=>x.remove());d.className='spot';d.style.cssText=`left:${b.x-5}px;top:${b.y-5}px;width:${b.w+10}px;height:${b.h+10}px`;$('#desk').append(d);later(()=>d.remove(),1900)},small?380:0)}
const did=k=>{if(!S.done[k]){S.done[k]=1;rDemo()}};
const show=(a,v,p=1)=>Desk.show(a,v,p);

/* ---------- what the desktop around the panel needs from it ---------- */
const wants=s=>S.set.notify&&S.set.harness.includes(s.app);
const host={S:()=>S,title:full,tools:()=>S.set.harness,draw:()=>all(),show:e=>pan(e),answered(){did('confirm');all()},
 done(s){if(wants(s))say(`${s.off?'Your chat':s.id} is finished.`,'o',['Jump','jump',s.id])},
 own:{settings:{className:'own',html:SET,patch}},
 create(app,text){const s={id:'o'+Date.now().toString(36),app,off:1,date:md(0),title:text.slice(0,40),mark:'',st:'idle',ago:'now',proj:'',log:[]};S.ses.push(s);return s},
 fail(on){if(on===!!S.br.mcp)return false;if(on){S.br.mcp=1;delete S.ack?.mcp}else delete S.br.mcp;all();return true}};

/* ---------- actions ---------- */
let barWas=false;const open=(k,id='',app='')=>{barWas=!!$('#bar');ov={k,id,app,stick:1};tq='';rSip();rOv()};
function sync(back,ms,ok,bad){S.punch=back==='in'?'syncin':'syncout';all();later(()=>{S.br.remote?bad():ok();S.fresh=1;all();S.fresh=0},ms)}
function fly(id){const r=document.querySelector(`#ov [data-row="${id}"]`)||$('#ov .big');return r&&box(r)}
function toFocus(i){if(S.focus.includes(i))return;const t=task(i);if(S.punch==='in'&&S.focus.length>=S.set.maxFocus)return open('swap',i);const a=fly(i);if(edit('Focus: '+t.title,()=>{t.b='today';S.focus.push(i);S.lead=i;touch(t)})){land(i,a);did('pick')}}
function land(i,a){const e=$('#fo-'+i)||$('#gem');if(!a||!e||calm)return;const b=box(e),g=document.createElement('div');g.className='ghost';g.textContent=task(i).title;g.style.left=a.x+'px';g.style.top=a.y+6+'px';$('#desk').append(g);const m=g.animate([{transform:'none'},{transform:`translate(${(b.x+18-a.x)*.5}px,${(b.y-a.y)*.5+26}px) scale(1.05)`,offset:.45},{transform:`translate(${b.x+18-a.x}px,${b.y-a.y-6}px)`,opacity:1,offset:.9},{transform:`translate(${b.x+18-a.x}px,${b.y-a.y-6}px)`,opacity:0}],{duration:520,easing:'cubic-bezier(.5,0,.2,1)'});m.onfinish=()=>g.remove();e.animate([{opacity:0},{opacity:0,offset:.85},{opacity:1}],{duration:560})}
const A={
 close(){ov=null;rSip();rOv()},
 jump(i){const s=ses(i);if(!s)return;did('jump');ov=null;S.pick[s.app]=i;if(cur(s.app)===list(s.app)[0])delete S.pick[s.app];if(S.br.link&&s.app==='claude'){show('claude','?');rSip();rOv();return say(`The link to ${s.off?'that chat':s.id} is dead.`,'e',s.off?null:['Search by ID','find',s.id])}rSip();rOv();show(s.app,s.id);rDemo()},
 find(i){show('claude','find:'+i)},found(i){show('claude',i);say('Found it by its ID.','o')},
 
 confirm(i){const s=ses(i);if(!s||S.send||S.sent)return;ov=null;rOv();show(s.app,i);
  if(S.set.confirm==='jump')return say('Here it is. Press Allow when you’re ready.');
  if(S.os==='mac'&&S.br.access)return say('macOS doesn’t let A SIP press keys yet.','e',['Allow it','perm']);
  S.send=i;rSip();if(S.br.confirm)return later(()=>{S.send='';rSip();say(`${H[s.app].name} didn’t come forward, so Enter was not sent.`,'e',['Try again','confirm',i])},900);
  later(()=>Desk.press(i),180);later(()=>{const x=ses(i);if(!x)return S.send='';x.askd=x.ask;Desk.answer(x,true);S.send='';Desk.press('');S.sent=i;did('confirm');all();later(()=>{S.sent='';pan($('#sip'));all()},900)},780)},
 later(k){S.ack[k]=1;all()},perm(){show('perm')},grant(){delete S.br.access;all();say('Allowed. Confirm works now.','o')},
 tool(i){did('conn');ov?.k==='tool'&&ov.id===i&&ov.stick?A.close():open('tool',i,i)},session(i){open('session',i,ses(i).app)},auto(i){delete S.pick[i];all()},
 pin(i){const s=ses(i);s.pin=!s.pin;all()},
 mark(m,e){const s=ses(e.dataset.s);if(edit(`${s.id} is ${word({...s,mark:m,st:'idle'}).toLowerCase()}`,()=>s.mark=m))did('mark')},
 register(i){const s=ses(i),id=H[s.app].code+S.next[s.app];if(edit('Register '+id,()=>{S.next[s.app]++;s.off=0;s.id=id;s.date=md(0);Desk.rename(i,id);if(S.pick[s.app]===i)S.pick[s.app]=id}))open('session',id,s.app),rDesk(),say(`Registered as ${id}.`,'o')},
 todo(){ov?.k==='todo'?A.close():(q='',tab='today',open('todo'))},tab(t){tab=t;rOv()},task(i){if(S.focus.includes(i))S.lead=i;ov?.k==='task'&&ov.id===i?A.close():open('task',i)},
 addT(){const v=q.trim(),id='n'+Date.now();if(v&&edit('New: '+v,()=>S.tasks.unshift({...T(id,v,'today',0,S.tags.p[0],[],'',''),cr:stamp(),up:stamp()}),'Added to Today.')){q='';tab='today';const i=$('#q');if(i)i.value='';rOv()}},
 focusT:toFocus,swapT(o,e){const i=e.dataset.s,a=box(e);if(edit('Swap focus: '+task(i).title,()=>{S.focus=S.focus.map(f=>f===o?i:f);S.lead=i;task(i).b='today'})){A.close();land(i,a);did('pick')}},
 unfocus(i){if(edit('Put back: '+task(i).title,()=>S.focus=S.focus.filter(f=>f!==i)))A.close()},
 doneT(i){const t=task(i);if(S.punch!=='in')return edit('');if(S.going)return;S.going=i;all();later(()=>{S.going='';const was=ov?.k==='task'&&ov.id===i;if(edit('Done: '+t.title,()=>{t.b='archive';S.focus=S.focus.filter(f=>f!==i);touch(t)},'Done.')&&was)A.close()},calm?0:480)},
 reopen(i){const t=task(i);edit('Reopen: '+t.title,()=>{t.b='today';touch(t)},'Back in Today.')},
 delT(i){const t=task(i);if(edit('Remove: '+t.title,()=>{t.del=stamp();S.focus=S.focus.filter(f=>f!==i)},'Removed.'))open('todo')},
 untag(i,e){const t=task(i),x=e.dataset.s;edit(`Untag ${x}: ${t.title}`,()=>t.attrs=t.attrs.filter(a=>a!==x))},
 tag(i,e){addTag(i,e.dataset.s)},undo(){if(undo){Object.assign(S,undo);undo=null;all();$('#toast').innerHTML=''}},
 ticket(i){A.close();show('browser',i)},cl(i){A.close();show('p4',i)},note(i){did('note');if(ov)A.close();show('obsidian',i)},
 mkNote(i){const t=task(i),n=t.title,ss=S.ses.filter(s=>s.task===i);if(edit('Report: '+n,()=>{t.note=n;delete S.br.note;S.notes[n]=`## Purpose\n${t.title}.\n\n## Where it stands\n${ss.map(s=>`- [[${s.id}]] ${word(s).toLowerCase()}`).join('\n')||'- No sessions linked yet'}\n\n## Next step\n${t.next||'Not decided.'}`}))A.note(n)},
 refind(){delete S.br.note;all();say('Found it in Archive/2026. The link is repaired.','o')},
 app(a){ov=null;rSip();rOv();show(a)},
 punch(){if(S.punch==='out'&&!S.br.lock)return A.punchIn();ov?.k==='punch'?A.close():open('punch')},
 punchIn(){if(S.punch!=='out')return;if(S.br.lock)return open('punch');sync('in',1100,()=>{S.punch='in';S.t0=Date.now();S.since=hm();S.out='';let x='';if(S.first){S.first=false;S.tasks.unshift(T('t0','Reply to the lighting notes','today',0,'Sky Harbor',['review'],'Added from the phone',''));x=' One new task from your phone.'}did('punchin');say('Punched in.'+x,'o');if(ov?.k==='punch')A.close()},()=>{S.punch='out';say('Hieda didn’t answer. You can still read the last copy.','e',['Try again','punchIn'])})},
 punchOut(){const n=S.dirty.length;sync('out',1100,()=>{S.punch='out';S.out=hm();S.dirty=[];ov=null;did('punchout');say(n?`Punched out. ${n} change${n>1?'s':''} pushed.`:'Punched out.','o')},()=>{S.punch='in';say('Hieda didn’t answer. You’re still in, and nothing is lost.','e',['Try again','punchOut'])})},
 syncNow(){const n=S.dirty.length;sync('in',900,()=>{S.punch='in';S.dirty=[];say(n?`${n} change${n>1?'s':''} pushed.`:'Already up to date.','o')},()=>{S.punch='in';say('Hieda didn’t answer. Nothing is lost.','e',['Try again','syncNow'])})},
 takeover(){delete S.br.lock;S.punch='out';A.punchIn()},
 settings(i){if(i)S.stab=i;if(ov)A.close();show('settings')},stab(i){S.stab=i;rDesk()},
 set(k,e){const v=e.dataset.s;S.set[k]=v==='true'?true:v==='false'?false:isNaN(v)?v:+v;if(k==='maxFocus')S.focus.splice(+v);all()},
 hTog(k){const h=S.set.harness;S.set.harness=h.includes(k)?h.filter(x=>x!==k):[...h,k];if(k==='gemini'&&!h.includes(k))did('tool');all()},hUp(k){mv1(S.set.harness,k)},pUp(k){mv1(S.set.order,k)},pTog(k){const o=S.set.off;S.set.off=o.includes(k)?o.filter(x=>x!==k):[...o,k];all()},flip(k){S.set[k]=!S.set[k];all()},
 sTog(a){const s=S.set.shorts;S.set.shorts=s.includes(a)?s.filter(x=>x!==a):[...s,a];all()},setReset(){S.set=clone(DEF);all()},
 small(){S.set.calm=S.set.calm==='dots'?'all':'dots';S.pk=0;hov=false;ov=null;all()},open(){S.pk=S.pk?0:1;rSip();if(S.pk)pan($('#sip'))},ridge(x,y){menu(x,y)},hide(){S.hid=true;ov=null;all();say(`A SIP is in the ${S.os==='mac'?'menu bar':'tray'}.`,'',['Bring it back','tray'])},tray(){S.hid=!S.hid;ov=null;all();if(!S.hid)$('#toast').innerHTML=''},
 retry(){say('Still can’t read it. Turn this off under Break it.','w')},
 fit(){fit=!fit;layout();if(!fit)home()},os(v){S.os=v;all()},brkP(){brkOpen=!brkOpen;rDemo()},tour(){const s=STEPS.find(s=>!S.done[s[0]]);if(!s){brkOpen=true;return rDemo()}brkOpen=false;rDemo();spot($(s[2])?s[2]:'#line')},
 evAsk(){brkOpen=false;const s=S.ses.find(s=>s.app==='code'&&s.st!=='pending')||S.ses.find(s=>s.app==='claude'&&s.st!=='pending');if(!s)return;Desk.ask(s,s.app==='code'?'Submit changelist 88123?':'Update the task in Hieda?');pan($('#ask'))},
 evDone(){brkOpen=false;const s=S.ses.find(s=>s.st==='busy'&&S.set.harness.includes(s.app));if(!s){rDemo();return say('Nothing is working right now.')}Desk.finish(s)},
 brk(k){const on=!S.br[k],t1=task('t1');delete S.ack[k];if(k==='lock'&&on&&S.punch!=='out'){brkOpen=false;rDemo();return say('You’re punched in, so the MacBook can’t be. Punch out first.','w')}
  if(on)S.br[k]=1;else delete S.br[k];if(k==='replaced'&&t1)t1.rep=on?{'AI-412':'AI-431'}:{};if(k==='adapter'&&on&&!S.set.harness.includes('gpt'))S.set.harness.push('gpt');if(k==='access'&&on)S.os='mac';
  if(/confirm|access/.test(k)&&on&&!S.ses.some(s=>s.st==='pending')){const s=ses('Q42')||S.ses.find(s=>s.app==='claude'&&!s.off);Desk.ask(s,'Post the summary to #sky-harbor?')}
  ov=null;if(on){brkOpen=false}all();if(on){spot(BR.find(b=>b[0]===k)[3]);if(k==='replaced')0}},
 fixAll(){S.br={};const t=task('t1');if(t)t.rep={};brkOpen=false;all();say('Everything works again.','o')},reset(){S=fresh();Desk.reset();ov=null;brkOpen=false;all();home()}};
function addTag(i,v){v=v.trim().toLowerCase();const t=task(i),nw=!S.tags.a.includes(v);tq='';const f=$('#tq');if(f)f.value='';if(!v||t.attrs.includes(v))return rOv();edit(`Tag ${v}: ${t.title}`,()=>{if(nw)S.tags.a.push(v);t.attrs.push(v);touch(t)})}
const mv1=(h,k)=>{const i=h.indexOf(k);h.splice(i-1,0,h.splice(i,1)[0]);all()};
function menu(x,y){const m=$('#menu');m.innerHTML=`<div class="pn blk"><button data-do="small">${S.set.calm==='dots'?'Show focus and quick keys':'Hide focus and quick keys'}</button><button data-do="settings">Settings</button><button data-do="hide">Hide</button></div>`;m.style.left=Math.max(6,Math.min(x,DW-150))+'px';m.style.top=y+'px';anim(m,[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],{duration:160});S.menuAt=Date.now()}

/* ---------- input ---------- */
document.addEventListener('click',ev=>{const t=ev.target;if($('#menu').innerHTML&&!t.closest('#menu'))$('#menu').innerHTML='';if(t.closest('#line')){if(Date.now()-tapAt<700||Date.now()-drg<250||Date.now()-(S.menuAt||0)<700)return;if(ov)return A.close();return A.open()}const e=t.closest('[data-do]');
 if(brkOpen&&!t.closest('#brk,#demo')){brkOpen=false;rDemo()}
 if(e){if(e.closest('#toast'))$('#toast').innerHTML='';$('#menu').innerHTML='';return A[e.dataset.do](e.dataset.id,e)}
 if(S.pk&&!t.closest('#sip,#ov,#demo,#brk')){S.pk=0;rSip()}if(ov&&!t.closest('#ov,#demo,#brk'))A.close()});
document.addEventListener('keydown',e=>{const t=e.target;if(e.isComposing)return;
 if(t.id==='tq'&&e.key==='Enter'){const s=$('#ov .tgs button[data-do=tag]');return addTag(t.dataset.t,S.tags.a.includes(t.value.trim())?t.value:s&&s.dataset.s||t.value)}
 if(t.id==='q'&&e.key==='Enter'){const r=$('#ov [data-row]');return $('#ov [data-do=addT]')&&!r?A.addT():r&&q.trim()?A.task(r.dataset.row):0}
 if(e.key==='Escape'){if(brkOpen){brkOpen=false;return rDemo()}return A.close()}
 if(/ArrowDown|ArrowUp/.test(e.key)&&ov&&!t.matches('textarea,select,[type=date]')){const L=[...document.querySelectorAll('#ov .rw[tabindex]')],i=L.indexOf(document.activeElement);L[e.key==='ArrowDown'?Math.min(i+1,L.length-1):Math.max(i-1,0)]?.focus();return e.preventDefault()}
 if(e.key==='Enter'){if(t.matches('[data-do]:not(button)'))t.click();else if(t.matches('[data-ch]')){e.preventDefault();t.blur()}}});
document.addEventListener('input',e=>{const t=e.target,k=t.dataset.in;if(t.id==='q'){q=t.value;rOv()}if(t.id==='tq'){tq=t.value;rOv()}if(k){S.set[k]=+t.value;S.live=1;all();S.live=0}});
document.addEventListener('change',e=>{const c=e.target.dataset.ch,i=e.target.dataset.id,v=e.target.value.trim();if(!c)return;later(()=>{
 if(c==='sTitle'||c==='sTask'){const s=ses(i),k=c==='sTask'?'task':'title';if(s&&(v||k==='task'))edit(`${s.off?'One-off':s.id}: ${k}`,()=>s[k]=v);return}
 const t=task(i);if(!t)return;if(c==='link'){if(!v)return;const cl=/^(cl\s*)?\d{4,}$/i.test(v),tk=/^[a-z]+-\d+$/i.test(v);if(!cl&&!tk)return say('Try a ticket like AI-415, or a changelist like 88201.','w');e.target.value='';return edit(`Link ${v}: ${t.title}`,()=>{cl?t.cl.push(v.replace(/\D/g,'')):t.tk.push(v.toUpperCase());touch(t)})}
 if(c==='title'&&!v)return rOv();edit(`${{title:'Title',next:'Next step',proj:'Project',plan:'Planned',due:'Due'}[c]}: ${c==='title'?v:t.title}`,()=>{t[c]=v;touch(t)})},0)});
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const t=e.target,l=t.closest('#bar [data-tip]'),inn=t.closest('#line,#bar,#ov,#menu,#ask,#top')&&(hov||!t.closest('#ask,#apps'));tip(l?.dataset.tip);clearTimeout(hoverT);if(mv?.go)return;
 if(inn&&!hov)hoverT=later(()=>{hov=true;rSip();did('open')},S.set.hover);else if(!inn&&hov)hoverT=later(()=>{hov=false;tip();rSip()},380)});
document.addEventListener('pointerdown',e=>{if(ov&&!ov.stick&&e.target.closest('#ov'))ov.stick=1});
document.addEventListener('contextmenu',e=>{const s=e.target.closest('#sip');if(!s)return;e.preventDefault();const b=$('#desk').getBoundingClientRect();menu((e.clientX-b.left)/scale,(e.clientY-b.top)/scale)});
/* iPhone and iPad send no contextmenu event, so a long press opens the same menu */
let lp;document.addEventListener('touchstart',e=>{const s=e.target.closest('#sip');if(s){const t=e.touches[0];lp=later(()=>{if(mv?.go)return;if(Date.now()-(S.menuAt||0)>900)e.target.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:t.clientX,clientY:t.clientY}));lp='held'},520)}},{passive:true});
for(const k of['touchmove','touchend','touchcancel'])document.addEventListener(k,e=>{if(lp==='held'&&k==='touchend'&&e.cancelable)e.preventDefault();clearTimeout(lp);lp=0},{passive:false});
document.addEventListener('dragstart',e=>{const t=e.target.closest?.('[data-task],[data-chip]');if(t){drag={...t.dataset};e.dataTransfer.setData('text/plain','');e.dataTransfer.effectAllowed='move'}});
const dz=e=>drag&&(drag.task?e.target.closest?.('[data-drop]'):e.target.closest?.('[data-chip]')),clr=()=>document.querySelectorAll('.drop').forEach(x=>x.classList.remove('drop'));
document.addEventListener('dragover',e=>{clr();const z=dz(e);if(z){e.preventDefault();z.classList.add('drop')}});
document.addEventListener('drop',e=>{const z=dz(e),d=drag;drag=null;clr();if(!z)return;e.preventDefault();if(d.task){const k=z.dataset.drop,t=task(d.task);if(k==='focus')toFocus(t.id);else if(t.b!==k)edit(`Move to ${k}: ${t.title}`,()=>{t.b=k;if(k!=='today')S.focus=S.focus.filter(f=>f!==t.id);touch(t)},'Moved.')}else{const s=S.set.shorts;if(d.chip!==z.dataset.chip){const to=s.indexOf(z.dataset.chip);s.splice(s.indexOf(d.chip),1);s.splice(to,0,d.chip);all()}}});
document.addEventListener('dragend',()=>{drag=null;clr()});
let mv=null,dx=0,dy=0;document.addEventListener('pointerdown',e=>{const r=e.target.closest('#line');if(r)mv={x:e.clientX/scale-dx,y:e.clientY/scale-dy,cx:e.clientX,cy:e.clientY,r}});
document.addEventListener('pointermove',e=>{if(!mv||!mv.go&&Math.hypot(e.clientX-mv.cx,e.clientY-mv.cy)<5)return;if(!mv.go){mv.go=1;hov=false;S.pk=0;ov=null;rSip();rOv()}const m=Math.max(0,(DW-$('#sip').offsetWidth)/2-8);dx=Math.max(-m,Math.min(m,e.clientX/scale-mv.x));dy=Math.max(-8,Math.min(DH*.6,e.clientY/scale-mv.y));const s=$('#sip').style;s.setProperty('--dx',dx+'px');s.setProperty('--dy',dy+'px');place()});
/* touch opens the line on release: Safari does not always follow a tap with a click */
let drg=0,tapAt=0;document.addEventListener('pointerup',e=>{const m=mv;mv=null;if(m?.go)drg=Date.now();else if(m?.r&&e.pointerType==='touch'&&lp!=='held'&&Date.now()-(S.menuAt||0)>700){tapAt=Date.now();ov?A.close():A.open()}});

function home(){if(small&&!fit)$('#port').scrollTo({left:Math.max(0,(box($('#sip')).x-7)*scale),top:0})}
function layout(){rDemo();size();rDemo();size();all()}
let lw=0;addEventListener('resize',()=>{if(touchy&&document.activeElement?.matches('input,textarea,[contenteditable]')&&innerWidth===lw)return;lw=innerWidth;layout()});
function start(d){S=d?.S?.set&&'calm'in d.S.set?d.S:fresh();if(S.punch.startsWith('sync'))S.punch=S.punch==='syncin'?'out':'in';Object.assign(S,{send:'',sent:'',going:'',morph:0,pk:0,ack:S.ack||{},bye:0});if(!d?.S)try{const s=JSON.parse(localStorage.getItem('asip-mock-9'));if(s)S.set={...clone(DEF),...s}}catch{}lw=innerWidth;Desk.start(host);layout();home()}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));hot?.ready?hot.ready(start):start(hot?.data);
let mins='';setInterval(()=>{nudge();if(S.punch==='in'&&!document.hidden&&since()!==mins){mins=since();if(!isOpen())rSip()}if(S.pk&&!ov&&Date.now()-lastTouch>9000){S.pk=0;tip();rSip()}},1000);let lastTouch=Date.now();document.addEventListener('pointerdown',()=>lastTouch=Date.now(),true);
window.__m={A};
}
