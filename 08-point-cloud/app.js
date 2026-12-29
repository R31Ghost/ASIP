{
/* The panel: strip, drop panels, messages, actions. */
let ov=null,undo=null,hoverT,drag=null,q='',tab='today',tq='',msgT,scale=1,fit=false,brkOpen=false,DW=1440,DH=820,toast0=null,small=false;
const later=(f,ms)=>setTimeout(f,ms),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,E='cubic-bezier(.22,1,.3,1)';
const anim=(e,k,o)=>calm||!e?.animate?null:e.animate(k,{easing:E,duration:320,...o});
const box=e=>{const a=e.getBoundingClientRect(),b=$('#desk').getBoundingClientRect();return{x:(a.left-b.left)/scale,y:(a.top-b.top)/scale,w:a.width/scale,h:a.height/scale}};
const patch=(el,h)=>morphdom(el,`<${el.localName}>${h}</${el.localName}>`,{childrenOnly:true,getNodeKey:n=>n.id||n.dataset?.k,onBeforeElUpdated:(a,b)=>!(a===document.activeElement&&/INPUT|TEXTAREA/.test(a.tagName))&&a.id!=='pat'&&!a.isEqualNode(b)});
const todo=()=>S.tasks.filter(t=>t.b==='today'&&!S.focus.includes(t.id)&&!t.del);

/* ---------- strip ---------- */
/* one point is one session, everywhere */
const dot=k=>`<i class="pt ${k||'idle'}"></i>`;
const stp=s=>`<button class="sp ${lamp(s)}" data-k="l-${s.id}" data-do="jump" data-id="${s.id}" data-tip="${s.id}" aria-label="Jump to ${esc(full(s))}, ${word(s).toLowerCase()}">${dot(lamp(s))}</button>`;
const lampI=s=>`<span class="lm">${dot(lamp(s))}</span>`,ord=s=>S.ses.indexOf(s); // specks keep their place; only colour changes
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
 return`<div class="foc" id="focus" data-k="p-focus" data-drop="focus">${f.map((t,i)=>`<div class="fo ${S.going===t.id?'go':''}" id="fo-${t.id}" data-k="fo-${t.id}" data-do="task" data-id="${t.id}" role="button" tabindex="0">${chk(t,i+1)}<div class="tx"><strong class="el">${esc(t.title)}</strong><small class="el">${esc(t.next)}</small></div></div>`).join('')}<button class="tdb" id="todob" data-do="todo"><span>${f.length?'To do':'Nothing in focus. Pick from to do'}</span><b>${todo().length}</b></button></div>`}
const since=()=>{const m=Math.floor((Date.now()-S.t0)/60000);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
/* The knob, drawn with one thin line. The specks around it are changes not pushed yet. */
function punchBtn(){const p=S.punch,on=p==='in',tr=p.startsWith('sync'),bad=!tr&&(S.br.remote||S.br.lock&&!on),n=S.dirty.length,N=13;
 return`<button class="pun ${on||p==='syncin'?'in':''} ${bad?'bad':''}" id="punch" data-do="punch" title="${on?'Punched in since '+S.since:'Punch in'}"><span class="lb"><b>${tr?'Syncing':S.br.lock&&!on?'Read only':on?since():'Punch in'}</b><small>${tr?'':bad?S.br.remote?'offline':'other computer':on?n?n+' to push':'in':''}</small></span><svg viewBox="0 0 44 44" aria-hidden="true">${[...Array(N)].map((_,i)=>{const a=(-135+i*270/(N-1))*Math.PI/180;return`<rect class="${on&&i<n?'l':''}" x="${(20.750+19*Math.sin(a)).toFixed(2)}" y="${(20.750-19*Math.cos(a)).toFixed(2)}" width="2.500" height="2.500"/>`}).join('')}<circle cx="22" cy="22" r="13"/><path class="ptr" d="M22 9v8"/></svg></button>`}
const waiting=()=>S.set.off.includes('tools')?[]:S.set.harness.filter(a=>!broken(a)).flatMap(a=>list(a).filter(s=>s.st==='pending'));
const faults=()=>S.set.err==='mark'?[]:[S.br.adapter&&S.set.harness.includes('gpt')&&{k:'adapter',t:'Can’t read GPT',u:'The app changed after an update',d:'tool',i:'gpt'},S.br.mcp&&S.set.harness.includes('claude')&&{k:'mcp',t:'Google Drive isn’t answering',u:'Claude can’t use it right now',d:'tool',i:'claude'},S.br.remote&&{k:'remote',t:'Hieda can’t be reached',u:'Your changes are safe here',d:'punch',i:''}].filter(x=>x&&!S.ack[x.k]);
function ask(){const w=waiting(),F=faults(),s=S.sent?ses(S.sent):w.find(x=>x.id===S.send)||w[0],more=w.length+F.length-1,plus=more>0?`<span class="mo mr">+${more}</span>`:'';
 if(s){const sent=S.sent===s.id;return`<div class="pn fl ${S.send===s.id?'snd':''} ${sent?'sent':''}" id="ask" data-k="ask-${s.id}" data-do="confirm" data-id="${s.id}"><span class="q"><span class="el">${esc(sent?s.askd:s.ask)}</span><small class="el">${H[s.app].name}, ${esc(s.title)}</small></span>${sent?'':plus}<button id="ok" data-do="confirm" data-id="${s.id}">${sent?'Sent':(S.set.confirm==='jump'?'Open':'Confirm')+ic('ret')}</button></div>`}
 const f=F[0];return f?`<div class="pn fl err" id="ask" data-k="ask-${f.k}" data-do="${f.d}" data-id="${f.i}"><span class="q"><span class="el">${f.t}</span><small class="el">${f.u}</small></span>${plus}<button id="lt" data-do="later" data-id="${f.k}">Later</button><button id="ok" data-do="${f.d}" data-id="${f.i}">Look</button></div>`:''}
/* At rest: the goal in one line, and the quick keys. No mark, no icon. The focus is the place to bring things up.
   A point lights at the end of the line for each thing that waits on you. Sessions that are moving along show nothing. */
const lit=()=>[...S.set.harness.filter(a=>broken(a)||worst(a)==='err'||worst(a)==='uns').map(()=>'bad'),...S.ses.filter(x=>/pend|need/.test(lamp(x))).map(lamp)].slice(0,5);
function goal(){const c=S.set.calm,f=task(lead()),bare=c==='dots'||S.set.off.includes('focus'),L=lit();
 return`<div id="top" class="pn"><div id="line" role="button" tabindex="0" aria-label="A SIP. ${waiting().length?'Something needs you.':'Nothing needs you.'} Open the panel">${bare?`<span class="lbl bare">${L.map(dot).join('')||dot('rest')}</span>`:`<span class="lbl fl"><span class="el">${f?esc(f.title):'Pick a focus'}</span>${L.length?`<span class="pts">${L.map(dot).join('')}</span>`:''}</span>`}</div>${keysUp()?part('apps'):''}</div>`}
const keysUp=()=>S.set.calm==='all'&&!S.set.off.includes('apps');
const strip=()=>goal()+(ov?'':ask())+(isOpen()&&!ov?`<div class="pn blk fl" id="bar">${S.set.order.filter(k=>k!=='apps').map(part).join('')}<div class="ftr" data-k="ftr">${keysUp()?'':part('apps')}<button class="ib" id="gear" data-do="settings" title="Settings" aria-label="Settings"><svg class="i" viewBox="0 0 24 24">${AI.settings[2]}</svg></button><span style="flex:1"></span>${punchBtn()}</div></div>`:'');

/* ---------- fields ----------
   A panel is not a box. It is a field of points: packed solid under the text, thinning out in order at the edge.
   One small tile per colour, drawn once. */
const tiles={};function tile(c){if(tiles[c])return tiles[c];const n=192,e=document.createElement('canvas');e.width=e.height=n;const g=e.getContext('2d'),v=c.match(/\w\w/g).map(x=>parseInt(x,16)),dark=v[0]*.3+v[1]*.59+v[2]*.11<90,far=(x,y)=>Math.hypot(Math.max(0,24-x,x-n+24),Math.max(0,24-y,y-n+24));
 g.fillStyle=`rgb(${v})`;g.beginPath();g.roundRect(14,14,n-28,n-28,5);g.fill();
 for(let y=1.5,r=0;y<n;y+=3,r++)for(let x=r%2?3:0;x<=n;x+=6){const d=far(x,y);if(d<10.5||d>23.5)continue;const k=1-(d-10.5)/13;g.fillStyle=`rgb(${v})`;g.beginPath();g.arc(x,y,.35+1.55*k,0,7);g.fill();if(dark&&r%4===1&&x%12<4){g.fillStyle=`rgba(168,196,206,${.75*k+.1})`;g.beginPath();g.arc(x,y,.6,0,7);g.fill()}}
 return tiles[c]=`url(${e.toDataURL()})`}
/* ---------- atoms ----------
   snap() draws what is really on the panel. film() turns every grain of it into a point with a depth.
   A scan line lifts the panel off the glass as a hologram, the points run along a vector field, close into a Hopf
   fibration (circles that fill a 4D sphere), and pour into the letters of your focus. Assembling is the same backwards.
   Nothing runs once it has ended. */
const home0=()=>{const e=$('.lbl .el')||$('#line');return{e,b:box(e)}};
function snap(el,c0){const b=box(el);if(b.w<3||b.h<3)return null;const A=b.w*b.h,c=1/Math.min(2,Math.max(1,(devicePixelRatio||1)*scale)),lc=c0||(A<30000?.8:A<100000?1.2:A<230000?1.8:2.3),mk=()=>{const e=document.createElement('canvas');e.width=Math.ceil(b.w/c);e.height=Math.ceil(b.h/c);return e},cv=mk(),ck=mk(),g=cv.getContext('2d'),g2=ck.getContext('2d'),R=el.getBoundingClientRect(),k=1/(scale*c),base=g=>g.setTransform(k,0,0,k,-R.left*k,-R.top*k),clear=v=>!v||v==='transparent'||/, 0\)$/.test(v);
 const ink=f=>[g,g2].forEach(g=>{g.save();base(g);f(g);g.restore()});
 const txt=(str,q,cs,clip)=>{if(!str.trim()||q.width<1)return;ink(g=>{if(clip){g.beginPath();g.rect(clip.left,clip.top,clip.width,clip.height);g.clip()}g.font=`${cs.fontWeight} ${parseFloat(cs.fontSize)*scale}px ${cs.fontFamily}`;g.fillStyle=cs.color;g.textBaseline='middle';const w=g.measureText(str).width||1;g.translate(q.left,q.top+q.height/2);g.scale(q.width/w,1);g.fillText(str,0,0)})};
 const walk=(e,clip)=>{const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return;const q=e.getBoundingClientRect();
  if(e.localName==='svg'){for(const p of e.querySelectorAll('path,circle,rect,polygon')){const m=p.getScreenCTM(),ps=getComputedStyle(p),P=p.localName==='path'?new Path2D(p.getAttribute('d')):new Path2D,n=v=>+p.getAttribute(v);if(!m)continue;if(p.localName==='circle')P.arc(n('cx'),n('cy'),n('r'),0,7);else if(p.localName==='rect')P.rect(n('x'),n('y'),n('width'),n('height'));ink(g=>{g.transform(m.a,m.b,m.c,m.d,m.e,m.f);g.globalAlpha=+ps.opacity;if(ps.fill!=='none'){g.fillStyle=ps.fill;g.fill(P)}if(ps.stroke!=='none'){g.strokeStyle=ps.stroke;g.lineWidth=parseFloat(ps.strokeWidth);g.stroke(P)}})}return}
  if(e.classList.contains('pt'))return ink(g=>{const z=q.width/2,x=q.left+z,y=q.top+z,bw=parseFloat(cs.borderTopWidth)*scale;g.beginPath();g.arc(x,y,Math.max(.1,z-bw/2),0,7);if(!clear(cs.backgroundColor)){g.fillStyle=cs.backgroundColor;g.fill()}if(bw){g.lineWidth=bw;g.strokeStyle=cs.borderTopColor;g.stroke()}});
  base(g);const fc=cs.borderImageSource!=='none'?cs.getPropertyValue('--fc').trim():'';if(fc||!clear(cs.backgroundColor)){g.fillStyle=fc?css(fc):cs.backgroundColor;g.fillRect(q.left,q.top,q.width,q.height)}if(parseFloat(cs.borderBottomWidth)>0){g.fillStyle=cs.borderBottomColor;g.fillRect(q.left,q.bottom-scale,q.width,scale)}
  const cl=cs.overflowX!=='visible'?q:clip;if(/^(input|textarea)$/.test(e.localName)){const v=e.value||e.placeholder||'';g.font=`${cs.fontWeight} ${parseFloat(cs.fontSize)*scale}px ${cs.fontFamily}`;return txt(v,{left:q.left,top:q.top,height:q.height,width:Math.min(q.width,g.measureText(v).width)},cs,q)}
  for(const n of e.childNodes){if(n.nodeType===1)walk(n,cl);else if(n.nodeType===3&&n.data.trim()){const rg=document.createRange();rg.selectNodeContents(n);const L=rg.getClientRects();if(L.length===1)txt(n.data,L[0],cs,cl);else{const W=n.data.split(/(?<=\s)/);let o=0;for(const w of W){rg.setStart(n,o);rg.setEnd(n,o+w.length);o+=w.length;const z=rg.getClientRects()[0];if(z)txt(w,z,cs,cl)}}}}};
 walk(el,null);const w=Math.ceil(b.w/lc),h=Math.ceil(b.h/lc),low=v=>{const e=document.createElement('canvas');e.width=w;e.height=h;const t=e.getContext('2d',{willReadFrequently:true});t.drawImage(v,0,0,b.w/lc,b.h/lc);return t.getImageData(0,0,w,h).data};
 const fc=getComputedStyle(el).getPropertyValue('--fc').trim(),tc=fc?(css(fc).match(/\w\w/g)||[]).map(x=>parseInt(x,16)/255):[0,0,0];return{b,cv,w,h,c:lc,px:low(cv),ik:low(ck),tint:[...tc,+(Math.max(...tc)-Math.min(...tc)>.4)],uw:cv.width*c,uh:cv.height*c}}
const VS=`precision highp float;attribute vec2 p;attribute vec4 col;attribute vec4 r;attribute vec4 h;attribute vec2 tg;attribute float k;
uniform vec2 res,mid,cen,org,siz;uniform float S,dir,tr,px,rip,R,ang,kind,ax,cell,kp;uniform vec4 tint;varying vec4 vc;varying float ps;
float E(float x){x=clamp(x,0.,1.);return dir>0.?1.-pow(1.-x,2.4):pow(x,2.4);}
vec3 abc(vec3 q){return vec3(sin(q.z)+cos(q.y),sin(q.x)+cos(q.z),sin(q.y)+cos(q.x));}
vec3 hopf(float ph){float a=h.x,u=ph+h.y;vec4 v=vec4(cos(a)*cos(u),cos(a)*sin(u),sin(a)*cos(ph),sin(a)*sin(ph));float o=cos(ang),s=sin(ang);v.xw=vec2(v.x*o-v.w*s,v.x*s+v.w*o);o=cos(ang*.7+.9);s=sin(ang*.7+.9);v.yz=vec2(v.y*o-v.z*s,v.y*s+v.z*o);return v.xyz*(1.15/(1.55-v.w));}
vec3 at(float S,float dp,out vec4 st){vec2 n=(p-org)/siz;float a=ax>.5?1.-n.x:1.-n.y;vec3 w=vec3(p,0.);
 if(rip>0.){float m=clamp(1.-abs(n.x-S*1.5+.22)*5.,0.,1.);m=m*m*(3.-2.*m)*rip;vec3 v=abc(vec3(p*.05,S*5.));w+=v*vec3(9.,11.,20.)*m;w.z+=(r.w>.5?70.:46.*r.y)*m;st=vec4(m,m,0.,0.);return w;}
 float l=S-a*.30,e0=E((l-r.x*.03)/.19),fl=E((l-.10)/.30),e2=E((S-.40-a*.09-r.z*.05)/.19),e3=E((S-.74-r.x*.10)/.16);
 w.z=(r.w>.5?46.:-(8.+170.*r.y*r.y))*e0;float t=.60*e0,c=cos(t),s=sin(t),d=w.x-mid.x;w.x=mid.x+d*c+w.z*s;w.z=w.z*c-d*s;
 vec3 v=abc(vec3(p*.019,S*2.2+w.z*.006))+.45*abc(vec3(p*.06+7.,S*3.));w+=v*vec3(34.,27.,56.)*fl*(.75+.5*r.y)+(r.xyz-.5)*vec3(7.,7.,26.)*fl;
 w=mix(w,vec3(cen,0.)+hopf(h.z+dp*e2+S*1.4)*R,e2);
 vec2 to=tg-w.xy;w=mix(w,vec3(tg,0.),e3)+vec3(vec2(-to.y,to.x)*.35*e3*(1.-e3),0.);st=vec4(e0,fl,e2,e3);return w;}
void main(){vec4 st,s2;vec3 w=at(S,0.,st);if(k>.5)w=at(clamp(S+tr,0.,1.),.17,s2);
 float f=620./(620.-w.z);vec2 v=cen+(w.xy-cen)*f,n=v*px/res*2.-1.;gl_Position=vec4(n.x,-n.y,0.,1.);
 float z=clamp(w.z/170.,-1.,1.);float hu=.5+.5*sin(6.283*(z*.45+(p.x-org.x)/siz.x*.35+.1));vec3 ho=mix(mix(vec3(.05,.60,.70),vec3(.33,.44,.53),hu),vec3(.72,.88,.96),smoothstep(.35,.9,z)*.55);
 float g=dot(col.rgb,vec3(.3,.59,.11));vec3 c=mix(col.rgb,ho*(g>.5?1.12:.92),st.x*.85*(1.-tint.a));c=mix(c,tint.rgb*(g<.35?.72:1.),tint.a*max(st.y*.7,st.z));c=mix(c,vec3(.93),st.w);
 float al=(.42+.58*clamp(.62+z,0.,1.))*mix(1.,.9,st.x);if(st.x<=0.)al=0.;al*=1.-smoothstep(.86,1.,st.w);if(r.z>mix(1.,kp,max(st.z,st.w)))al=0.;
 if(rip>0.)al=smoothstep(.05,.4,st.x)*(r.w>.5?1.:.75);if(kind>.5)al*=(rip>0.?.5:.5)*st.y;
 if(al<=0.)gl_Position=vec4(2.,2.,0.,1.);ps=max(1.,(r.w>.5?cell*1.05:mix(1.,1.9,r.y*r.y))*f*px*mix(1.,.85,st.z));gl_PointSize=ps;vc=vec4(c*al,al);}`;
const FS=`precision highp float;uniform float kind;varying vec4 vc;varying float ps;void main(){if(kind<.5&&ps>2.6){vec2 g=gl_PointCoord-.5;if(dot(g,g)>.25)discard;}gl_FragColor=vc;}`;
/* the part of the panel the scan line has not reached yet stays exactly as it was */
const QV=`attribute vec2 p;uniform vec2 res,org,siz;uniform float px;varying vec2 n;void main(){n=p;vec2 v=(org+p*siz)*px/res*2.-1.;gl_Position=vec4(v.x,-v.y,0.,1.);}`;
const QF=`precision highp float;uniform sampler2D tx;uniform vec2 siz;uniform float S,ax;uniform vec4 tint;varying vec2 n;void main(){float a=ax>.5?1.-n.x:1.-n.y,len=ax>.5?siz.x:siz.y,d=(a-S/.30)*len;if(d<0.)discard;vec4 t=texture2D(tx,n);if(t.a<.02)discard;if(S>.001&&d<1.4){gl_FragColor=vec4(mix(vec3(.80,.92,.98),tint.a>.5?vec3(1.):vec3(.80,.92,.98),tint.a),1.);return;}gl_FragColor=t;}`;
let gl,pr,qr,qb,U={},V={},raf=0,lastAsk='';const jobs=[],AT=[['p',2],['col',4],['r',4],['h',4],['tg',2],['k',1]],ST=17;
function glInit(){if(gl!==undefined)return gl;const e=$('#fx');gl=e.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true})||null;if(!gl)return null;
 const mk=(t,c)=>{const h=gl.createShader(t);gl.shaderSource(h,c);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));return h},link=(v,f,A,u,N)=>{const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,v));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,f));A.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));N.forEach(n=>u[n]=gl.getUniformLocation(p,n));return p};
 try{U={};V={};pr=link(VS,FS,AT.map(a=>a[0]),U,['res','mid','cen','org','siz','S','dir','tr','px','rip','R','ang','kind','ax','cell','kp','tint']);qr=link(QV,QF,['p'],V,['res','org','siz','px','S','ax','tint']);qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}catch(x){console.warn(x);gl=null}
 e.addEventListener('webglcontextlost',x=>{x.preventDefault();const J=jobs.splice(0);J.forEach(j=>j.done?.());gl=undefined},{once:true});return gl}
/* where everything goes back to: the letters of the focus line */
let let0={};function letters(){const{e,b}=home0(),k=e.textContent+b.x+b.y+b.w;if(let0.k===k)return let0.P;const s=e.textContent?snap(e,.7):null,P=[];if(s)for(let i=0;i<s.w*s.h;i++)if(s.ik[i*4+3]>110)P.push([s.b.x+(i%s.w+.5)*s.c,s.b.y+((i/s.w|0)+.5)*s.c]);if(!P.length)P.push([b.x+b.w/2,b.y+b.h/2]);let0={k,P};return P}
/* mode: in, out, rip. done() runs when it ends. */
function film(sn,mode,ms,done,rip=0){if(calm||!sn||!glInit()){done?.();return false}const{b,w,h,c,px,ik}=sn,L=letters(),rnd=Math.random,big=b.w*b.h>40000,D=new Float32Array(w*h*ST),LN=new Float32Array(w*h*ST);let n=0,m=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,ink=ik[i+3]>70;if(px[i+3]<24||!ink&&rnd()>.55)continue;const o=n*ST,t=L[rnd()*L.length|0],f=big?30:18,sh=[.36,.785,1.16][rnd()*3|0];
  D[o]=b.x+(x+.5)*c;D[o+1]=b.y+(y+.5)*c;D[o+2]=px[i]/255;D[o+3]=px[i+1]/255;D[o+4]=px[i+2]/255;D[o+5]=1;D[o+6]=rnd();D[o+7]=rnd();D[o+8]=rnd();D[o+9]=+ink;D[o+10]=sh;D[o+11]=(rnd()*f|0)/f*6.2832;D[o+12]=rnd()*6.2832;D[o+13]=0;D[o+14]=t[0];D[o+15]=t[1];D[o+16]=0;n++;
  if(rnd()<(big?.24:.32)&&m*2+2<=w*h){const q=m*2*ST;LN.set(D.subarray(o,o+ST),q);LN.set(D.subarray(o,o+ST),q+ST);LN[q+2*ST-1]=1;m++}}
 const mk=d=>{const x=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,x);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return x};let tex=null;
 if(mode!=='rip'){tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sn.cv);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
 const R=big?Math.min(92,Math.sqrt(b.w*b.h)*.33):50,mid=[b.x+b.w/2,b.y+b.h/2];jobs.push({P:mk(D.subarray(0,n*ST)),L:mk(LN.subarray(0,m*2*ST)),n,m:m*2,tex,R,mid,cen:[mid[0],Math.max(mid[1],L[0][1]+R*1.25)],org:[b.x,b.y],siz:[b.w,b.h],ax:+(b.w>b.h*3.5),c,kp:Math.min(1,(big?9000:4200)/n),tint:sn.tint,mode,ms,rip,done,t:0});if(!raf)raf=requestAnimationFrame(tick);return true}
function tick(now){const e=$('#fx'),q=Math.min(2,(devicePixelRatio||1)*scale),W=Math.round(DW*q),Hh=Math.round(DH*q);if(!gl){raf=0;return}if(e.width!==W||e.height!==Hh){e.width=W;e.height=Hh}gl.viewport(0,0,W,Hh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 for(let i=jobs.length;i--;){const j=jobs[i];j.t||=now;if(now-j.t>=j.ms){jobs.splice(i,1);gl.deleteBuffer(j.P);gl.deleteBuffer(j.L);if(j.tex)gl.deleteTexture(j.tex);j.done?.()}}
 for(const j of jobs){const u=(now-j.t)/j.ms,S=j.mode==='in'?1-u:u,set=(p,L)=>{gl.useProgram(p===pr?pr:qr);const M=p===pr?U:V;for(const[k,v]of L)Array.isArray(v)?v.length>2?gl.uniform4f(M[k],...v):gl.uniform2f(M[k],...v):gl.uniform1f(M[k],v)};
  if(j.tex&&S<.3){set(qr,[['res',[W,Hh]],['org',j.org],['siz',j.siz],['px',q],['S',S],['ax',j.ax],['tint',j.tint]]);gl.bindTexture(gl.TEXTURE_2D,j.tex);gl.bindBuffer(gl.ARRAY_BUFFER,qb);for(let i=1;i<AT.length;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  set(pr,[['res',[W,Hh]],['mid',j.mid],['cen',j.cen],['org',j.org],['siz',j.siz],['S',S],['dir',j.mode==='in'?-1:1],['tr',j.mode==='in'?.05:-.05],['px',q],['rip',j.rip],['R',j.R],['ang',.5+S*2.6],['ax',j.ax],['cell',j.c],['kp',j.kp],['tint',j.tint]]);
  const go=(x,kind,mode,n)=>{gl.bindBuffer(gl.ARRAY_BUFFER,x);let o=0;AT.forEach(([,z],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,z,gl.FLOAT,false,ST*4,o);o+=z*4});gl.uniform1f(U.kind,kind);gl.drawArrays(mode,0,n)};
  go(j.L,1,gl.LINES,j.m);go(j.P,0,gl.POINTS,j.n)}
 raf=jobs.length?requestAnimationFrame(tick):0;e.style.visibility=raf?'visible':'hidden';if(!raf)e.width=e.height=1}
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
 const key=ov.k+ov.id,had=!!e.innerHTML,same=e.dataset.key===key&&had,pk=e.dataset.kind;e.className='pn w-'+ov.k+(/tool|session/.test(ov.k)?' blk fl':' blk fl');const h=OV[ov.k](ov.id);if(same)patch(e,h);else{e.innerHTML=h;e.scrollTop=0}
 e.dataset.key=key;e.dataset.kind=ov.k;const l=box($('#line')),p=box($('#sip')),y=l.y+l.h+GAP;e.style.width=p.w+'px';e.style.left=p.x+'px';e.style.top=y+'px';e.style.maxHeight=DH-y-(S.os==='mac'?84:58)+'px';
 if(!same){const deep={todo:0,tool:0,task:1,session:1,swap:1};if(had||barWas)[...e.children].forEach(c=>anim(c,[{opacity:0,transform:`translateX(${pk in deep&&ov.k in deep&&deep[pk]>deep[ov.k]?-18:18}px)`},{opacity:1,transform:'none'}],{duration:220}));else form(e,T_IN);pan(e)}place()}
const GAP=6;
function tip(id){const e=$('#tip'),s=ses(id),n=s&&document.querySelector(`#bar [data-tip="${id}"]`);if(!n||ov){e.innerHTML='';return}const o=box(n),l=box($('#bar'));e.innerHTML=`<span class="mo">${s.off?'one-off':s.id}</span><b>${esc(s.title)}</b><span>${stt(s)}</span>`;e.style.left=(l.x+l.w+8+e.offsetWidth<DW?l.x+l.w+1:Math.max(4,l.x-e.offsetWidth-1))+'px';e.style.top=o.y+o.h/2-13+'px'}

/* ---------- messages ---------- */
function say(m,k='',act){clearTimeout(msgT);toast0={m,k,act};const e=$('#toast');e.innerHTML=`<div class="to pn fl ${k}"><span>${esc(m)}</span>${act?`<button data-do="${act[1]}" data-id="${esc(act[2]||'')}">${esc(act[0])}</button>`:''}</div>`;place();msgT=later(()=>{const a=anim(e.firstChild,[{opacity:1},{opacity:0,transform:'translateY(-6px)'}],{duration:180});a?a.onfinish=()=>e.innerHTML='':e.innerHTML=''},act?6500:3200)}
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
const STEPS=[['confirm','Something needs you. Press Confirm, and it answers for you.','#ask'],['open',touchy?'Nothing needs you, so the rest is gone. Tap your focus to bring it up.':'Nothing needs you, so the rest is gone. Look at your focus, and it comes up.','#line'],['punchin','Turn the knob to punch in','#punch'],['jump','Each point is a session. Click one to land in it.','#fr-code .sts'],['mark','Press a letter, open a session’s details, and set its state','#fr-gpt .ltr'],['pick','Open to do and put a third task in focus','#todob'],['note','Open a focus, then its note, and follow a link','#focus'],['tool','Open Settings and add Gemini CLI','#gear'],['punchout','Press the knob again and punch out','#punch']];
const BR=[['mcp','A connection goes down','Loud: it builds in pink. Put it aside, and one pink point stays by your focus.','#ask'],['disagree','Two checks disagree','Not urgent, so no motion. One pink point joins your focus.','#line'],['adapter','An app update breaks one tool','Loud once. Then one pink point stays by your focus.','#ask'],['confirm','The app won’t come forward','Press Confirm. Enter is not sent blindly.','#ask'],['access','macOS blocks key presses','Press Confirm on the Mac desktop.','#ask'],['link','A session link is dead','Click the Claude session, then search by ID.','#fr-claude'],['remote','Hieda is unreachable','Loud once, then keep working. Try to punch out.','#ask'],['lock','The MacBook is punched in','Quiet. Everything turns read only until you decide.','#punch'],['replaced','A linked ticket is replaced','Open your first focus and look at its links.','#focus'],['note','A note is missing from the vault','Open your first focus and look at its note.','#focus']];
function rDemo(){Desk.bar({steps:STEPS,done:S.done,breaks:BR,on:S.br,open:brkOpen,fit:small?fit:null,
 extras:`<div class="fs" title="Signal colour">${SIG.slice(0,3).map(([c,n])=>`<button class="${S.set.sig===c?'on':''}" style="background:${c}" data-do="set" data-id="sig" data-s="${c}" title="${n}" aria-label="${n} signal"></button>`).join('')}</div>`})}
function rDesk(){document.body.className=S.os==='mac'?'mac':'';$('#desk').className=(S.os==='mac'?'mac':'')+(S.set.prog==='still'?' pst':'');$('#desk').style.setProperty('--sig',S.set.sig);for(const[k,v]of[['--fk','#0b0c0d'],['--fs',S.set.sig],['--fh','#ff3565'],['--fw','#eef1ef']])$('#desk').style.setProperty(k,tile(v));Desk.draw()}
function all(){rSip();rDesk();rOv();rDemo();try{localStorage.setItem('asip-mock-10',JSON.stringify(S.set))}catch{}}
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
function land(i,a){const e=$('#fo-'+i)||$('#line');if(!a||!e||calm)return;const b=box(e),g=document.createElement('div');g.className='ghost';g.textContent=task(i).title;g.style.left=a.x+'px';g.style.top=a.y+6+'px';$('#desk').append(g);const m=g.animate([{transform:'none'},{transform:`translate(${(b.x+18-a.x)*.5}px,${(b.y-a.y)*.5+26}px) scale(1.05)`,offset:.45},{transform:`translate(${b.x+18-a.x}px,${b.y-a.y-6}px)`,opacity:1,offset:.9},{transform:`translate(${b.x+18-a.x}px,${b.y-a.y-6}px)`,opacity:0}],{duration:520,easing:'cubic-bezier(.5,0,.2,1)'});m.onfinish=()=>g.remove();e.animate([{opacity:0},{opacity:0,offset:.85},{opacity:1}],{duration:560})}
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
function menu(x,y){const m=$('#menu');m.innerHTML=`<div class="pn blk fl"><button data-do="small">${S.set.calm==='dots'?'Show focus and quick keys':'Hide focus and quick keys'}</button><button data-do="settings">Settings</button><button data-do="hide">Hide</button></div>`;m.style.left=Math.max(6,Math.min(x,DW-150))+'px';m.style.top=y+'px';anim(m,[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],{duration:160});S.menuAt=Date.now()}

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
document.addEventListener('pointermove',e=>{const p=e.pointerType==='mouse'&&!calm&&e.target.closest?.('#bar');if(!p)return;const q=p.getBoundingClientRect();p.style.setProperty('--px',((e.clientX-q.left)/q.width-.5).toFixed(3));p.style.setProperty('--py',((e.clientY-q.top)/q.height-.5).toFixed(3))},{passive:true});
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
function start(d){S=d?.S?.set&&'calm'in d.S.set?d.S:fresh();if(S.punch.startsWith('sync'))S.punch=S.punch==='syncin'?'out':'in';Object.assign(S,{send:'',sent:'',going:'',morph:0,pk:0,ack:S.ack||{},bye:0});if(!d?.S)try{const s=JSON.parse(localStorage.getItem('asip-mock-10'));if(s)S.set={...clone(DEF),...s}}catch{}lw=innerWidth;Desk.start(host);layout();home()}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));hot?.ready?hot.ready(start):start(hot?.data);
let mins='';setInterval(()=>{nudge();if(S.punch==='in'&&!document.hidden&&since()!==mins){mins=since();if(!isOpen())rSip()}if(S.pk&&!ov&&Date.now()-lastTouch>9000){S.pk=0;tip();rSip()}},1000);let lastTouch=Date.now();document.addEventListener('pointerdown',()=>lastTouch=Date.now(),true);
window.__m={A};
}
