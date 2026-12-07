const LIVE={hr:0};
if(!window.claude){window.claude={use:async n=>n==='sample'?async(input,o={})=>{const p=Array.isArray(input)?input[input.length-1].content:input;const r=await fetch('/api/ai',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({prompt:p})});if(!r.ok)throw{code:'unavailable'};const j=await r.json();o.onText&&o.onText({text:j.text});return{text:j.text}}:n==='downloads'?{save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=filename;a.click()}}:null}}
const SYS={
 nervous:{n:'Nervous',d:'Brain and nerves: focus, mood, reaction speed.',k:'sleep, stress and hydration'},
 cardio:{n:'Heart',d:'Heart and vessels: how efficiently blood is moved.',k:'movement, calm and sleep'},
 respiratory:{n:'Lungs',d:'Breathing capacity and oxygen delivery.',k:'movement and low stress'},
 digestive:{n:'Gut',d:'Digestion and nutrient absorption.',k:'food quality, water and calm'},
 muscular:{n:'Muscle',d:'Strength, repair and power.',k:'protein-rich food, sleep and balanced training'},
 skeletal:{n:'Bones',d:'Posture, density and joint health.',k:'loading, nutrients and sleep'}};
const INP=[
 {k:'sleep',l:'Sleep',u:'h',min:3,max:10,st:.5,h:'Last night'},
 {k:'water',l:'Water',u:' L',min:0,max:4,st:.25,h:'Today so far'},
 {k:'move',l:'Active minutes',u:' min',min:0,max:150,st:5,h:'Walking, training, sport'},
 {k:'food',l:'Food quality',u:'/10',min:0,max:10,st:1,h:'Whole foods, protein, fibre'},
 {k:'stress',l:'Stress',u:'/10',min:0,max:10,st:1,h:'How wound-up you felt'}];
const PRE={'Rough week':{sleep:5,water:1,move:10,food:3,stress:8},'Balanced':{sleep:8,water:2.5,move:50,food:8,stress:3},'Overtrained':{sleep:5.5,water:2,move:130,food:6,stress:6}};
let S={sleep:6,water:1.5,move:25,food:5,stress:7},H=0,sel='cardio';
const $=id=>document.getElementById(id),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function f(s){const q=cl(1-Math.abs(s.sleep-8)/5),h=cl(s.water/2.5),m=cl(s.move/60),over=cl((s.move-90)/60),fd=s.food/10,c=1-s.stress/10;
 const mm=m*(1-.6*over*(1-q));
 return{nervous:100*(.45*q+.3*c+.15*h+.1*fd),cardio:100*(.4*mm+.2*c+.2*q+.2*h),respiratory:100*(.45*mm+.25*c+.15*q+.15*fd),
 digestive:100*(.4*fd+.3*h+.2*c+.1*q),muscular:100*(.25*mm+.3*fd+.3*q+.15*h)-18*over*(1-q),skeletal:100*(.3*mm+.3*fd+.2*q+.2*c)}}
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const vit=sc=>avg(Object.values(sc));
function proj(sc,d){const o={};for(const k in sc){const L=cl(50+(sc[k]-50)*1.45,5,98);o[k]=sc[k]+(L-sc[k])*(1-Math.exp(-d/45))}return o}
const col=v=>v<42?'var(--bad)':v<66?'var(--mid)':'var(--ok)';
const R=Math.round;
function render(){
 const base=f(S),sc=proj(base,H);
 paint3d(sc);
 $('vit').textContent=R(vit(sc));$('vit').style.color=col(vit(sc));
 $('vitl').textContent=H?`Projected, if this rhythm continues`:'Twin vitality right now';
 const q=cl(1-Math.abs(S.sleep-8)/5)*100,hy=cl(S.water/2.5)*100;
 const sg=[['Energy',avg([sc.nervous,sc.cardio,sc.muscular])],['Skin & eyes',avg([hy,q,sc.digestive])],['Strength',avg([sc.muscular,sc.skeletal])],['Mood',avg([sc.nervous,100-S.stress*10])]];
 $('signs').innerHTML=sg.map(([n,v])=>`${n}<i style="color:${col(v)}">${v<42?'Low':v<66?'Fair':'Strong'}</i>`).join('');
 $('hz').innerHTML=[['Now',0],['1 month',30],['6 months',180]].map(([n,d])=>`<button class="${H===d?'on':''}" data-h="${d}">${n}</button>`).join('');
 $('chips').innerHTML=Object.keys(SYS).map(k=>`<button class="chip ${sel===k?'on':''}" style="--c:${col(sc[k])}" data-s="${k}"><span class="dot"></span>${SYS[k].n} ${R(sc[k])}</button>`).join('');
 const dr=drivers(sel);
 $('detail').style.setProperty('--c',col(sc[sel]));
 $('detail').innerHTML=`<h3>${SYS[sel].n}<em>${R(sc[sel])}</em></h3><p>${SYS[sel].d} Shaped most by ${SYS[sel].k}. ${verdict(sel,sc[sel],base[sel])}</p>`+
  dr.map(([n,v])=>`<div class="bar"><span>${n}</span><div><i style="width:${v}%;background:${col(v)}"></i></div><b>${R(v)}</b></div>`).join('');
 why(base);future(base);
}
function drivers(k){const q=cl(1-Math.abs(S.sleep-8)/5)*100,h=cl(S.water/2.5)*100,m=cl(S.move/60)*100,fd=S.food*10,c=100-S.stress*10;
 const M={nervous:[['Sleep',q],['Calm',c],['Water',h]],cardio:[['Movement',m],['Calm',c],['Sleep',q]],respiratory:[['Movement',m],['Calm',c],['Food',fd]],digestive:[['Food',fd],['Water',h],['Calm',c]],muscular:[['Food',fd],['Sleep',q],['Movement',m]],skeletal:[['Movement',m],['Food',fd],['Sleep',q]]};return M[k]}
function verdict(k,v,now){const t=H?` In ${H>60?'6 months':'a month'} this settles near ${R(v)} if nothing changes.`:'';
 return(v<42?'It is under strain.':v<66?'It is holding, with room to improve.':'It is thriving.')+t}
function chains(){const o=[];const s=S;
 if(s.sleep<6.5)o.push({sev:(6.5-s.sleep)*2,c:'var(--bad)',t:'Short sleep',ch:['Less deep sleep','Growth hormone drops','Muscle repair slows','Cravings rise next day'],sys:'muscular, nervous',tip:'Your muscles rebuild mostly at night. Protect the last hour before bed.'});
 if(s.stress>6)o.push({sev:s.stress-5,c:'var(--bad)',t:'High stress',ch:['Cortisol & adrenaline up','Heart rate rises','Breathing turns shallow','Gut slows down'],sys:'heart, lungs, gut',tip:'Six slow breaths (4 in, 6 out) lowers heart rate within minutes.'});
 if(s.water<1.8)o.push({sev:(1.8-s.water)*3,c:'var(--mid)',t:'Low water',ch:['Blood thickens slightly','Heart works harder','Focus dips','Digestion drags'],sys:'heart, nervous, gut',tip:'A glass on waking and one per meal closes most of the gap.'});
 if(s.move<25)o.push({sev:(25-s.move)/5,c:'var(--mid)',t:'Little movement',ch:['Low loading signal','Bone & muscle upkeep falls','Circulation idles','Lung capacity stagnates'],sys:'bones, muscle, heart',tip:'Three 10-minute walks do more than one skipped workout.'});
 if(s.move>100&&s.sleep<7.5)o.push({sev:4+(s.move-100)/15,c:'var(--bad)',t:'Training without recovery',ch:['Micro-tears outpace repair','Strength plateaus','Joint & tendon strain','Injury risk climbs'],sys:'muscle, bones',tip:'Same effort, an extra hour of sleep: that is where the gains are made.'});
 if(s.food<5)o.push({sev:(5-s.food)*1.2,c:'var(--mid)',t:'Low-quality fuel',ch:['Fewer amino acids & minerals','Muscle lacks building blocks','Bones lose support','Gut bacteria starve'],sys:'muscle, bones, gut',tip:'Protein plus one fibre-rich plant at each meal is enough to start.'});
 if(s.sleep>=7.5&&s.move>=30&&s.move<=100)o.push({sev:.5,c:'var(--ok)',t:'Sleep + steady movement',ch:['Deep sleep consolidates training','Resting heart rate trends down','Mood chemistry lifts','Energy compounds'],sys:'heart, nervous',tip:'This pairing is the strongest signal for long-term adaptation. Keep it.'});
 return o.sort((a,b)=>b.sev-a.sev)}
function why(base){const v0=vit(base);let best=null;
 INP.forEach(i=>{const t={...S},dir=i.k==='stress'?-1:1;t[i.k]=cl(S[i.k]+dir*(i.k==='move'?20:i.k==='sleep'?1:i.k==='water'?.5:i.k==='food'?2:2),i.min,i.max);
  if(i.k==='stress'&&0)return;const g=vit(f(t))-v0;if(!best||g>best.g)best={g,i,t:t[i.k]-S[i.k]}});
 const lv=best&&best.g>.3?`<div class="card lever"><h3>Your biggest lever today</h3><p style="color:var(--tx)">${best.i.k==='stress'?'Lowering stress by 2':best.i.l+' '+(best.t>0?'+':'')+R(best.t*100)/100+best.i.u.replace('/10','')} lifts your whole twin by about <b>${best.g.toFixed(1)}</b> points, more than any other single change.</p></div>`:'';
 $('lever').innerHTML=lv;
 const c=chains();$('chains').innerHTML=c.length?c.map(x=>`<div class="card why" style="--c:${x.c}"><h3>${x.t}</h3><div class="chain">${x.ch.map((s,i)=>(i?'<b>›</b>':'')+`<span>${s}</span>`).join('')}</div><p>Affects: ${x.sys}. ${x.tip}</p></div>`).join(''):'<div class="card"><p>Nothing is pulling your twin down right now. Try the Rough week preset in Log to see the chains light up.</p></div>'}
function series(sc){return Array.from({length:7},(_,i)=>vit(proj(sc,i*30)))}
function future(base){const a=series(base),b=series(f(PRE.Balanced)),X=i=>20+i*50,Y=v=>150-(v-20)*1.3;
 const path=s=>s.map((v,i)=>(i?'L':'M')+X(i)+' '+Y(v)).join('');
 $('chart').innerHTML=[30,50,70,90].map(v=>`<line x1="20" x2="320" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-dasharray="3 5"/><text x="0" y="${Y(v)+4}" font-size="9" fill="var(--mu)">${v}</text>`).join('')+
 [0,2,4,6].map(i=>`<text x="${X(i)}" y="167" font-size="9" text-anchor="middle" fill="var(--mu)">${i?i+' mo':'now'}</text>`).join('')+
 `<path d="${path(b)}" fill="none" stroke="var(--ok)" stroke-width="2.5" stroke-linecap="round"/><path d="${path(a)}" fill="none" stroke="var(--mid)" stroke-width="2.5" stroke-linecap="round"/>`;
 const p=proj(base,180);
 $('drift').innerHTML=Object.keys(p).map(k=>{const d=p[k]-base[k];return`<div class="card" style="padding:12px 16px"><h3 style="font-size:13px">${SYS[k].n}<span style="font-size:13px;font-weight:600;color:${d<-1?'var(--bad)':d>1?'var(--ok)':'var(--mu)'}">${R(base[k])} → ${R(p[k])}</span></h3></div>`}).join('')}
function sliders(){$('sliders').innerHTML=INP.map(i=>`<div class="row"><label for="i-${i.k}">${i.l}<span id="v-${i.k}"></span></label><small>${i.h}</small><input type="range" id="i-${i.k}" min="${i.min}" max="${i.max}" step="${i.st}" value="${S[i.k]}" data-k="${i.k}"></div>`).join('');INP.forEach(i=>lab(i))}
function lab(i){$('v-'+i.k).textContent=S[i.k]+i.u}
$('presets').innerHTML=Object.keys(PRE).map(n=>`<button data-p="${n}">${n}</button>`).join('');
const ICON={twin:'<circle cx="12" cy="5" r="3"/><path d="M6 21l2-9 4-2 4 2 2 9M9 12h6"/>',log:'<path d="M12 5v14M5 12h14"/>',why:'<circle cx="6" cy="12" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 12l8-5M8 12l8 5"/>',ask:'<path d="M4 5h16v11H9l-5 4z"/>',future:'<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>'};
const TABS=[['twin','Twin'],['log','Log day'],['why','Why'],['future','Future'],['ask','Ask']];
$('nav').innerHTML=TABS.map(([k,n],i)=>`<button class="${i?'':'on'}" data-t="${k}"><svg viewBox="0 0 24 24">${ICON[k]}</svg>${n}</button>`).join('');
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.t){document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.id==='t-'+b.dataset.t));document.querySelectorAll('nav button').forEach(n=>n.classList.toggle('on',n===b));$('app').querySelector('main').scrollTop=0}
 if(b.dataset.h){H=+b.dataset.h;render()}
 if(b.dataset.s){sel=b.dataset.s;render()}
 if(b.dataset.p){S={...PRE[b.dataset.p]};sliders();render()}});
document.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;S[k]=+e.target.value;lab(INP.find(i=>i.k===k));render()});

let rend,scene,cam,body3,OR={},rotY=.5,drag=null,T3=!!window.THREE;
const HEX=v=>v<42?0xFF6B7A:v<66?0xFFC857:0x4FF0C0;
function init3d(){
 const cv=$('gl');rend=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});rend.setPixelRatio(Math.min(devicePixelRatio,2));
 scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(35,1,.1,100);cam.position.set(0,.2,13.5);
 scene.add(new THREE.AmbientLight(0xffffff,.7));const pl=new THREE.PointLight(0x9db8ff,1.3,60);pl.position.set(5,6,10);scene.add(pl);
 body3=new THREE.Group();scene.add(body3);
 const glass=new THREE.MeshStandardMaterial({color:0x6C93D6,transparent:true,opacity:.1,roughness:.2,depthWrite:false}),wire=new THREE.MeshBasicMaterial({color:0x6C93D6,wireframe:true,transparent:true,opacity:.14,depthWrite:false});
 const C=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,18),Sp=r=>new THREE.SphereGeometry(r,20,16);
 const shell=(g,x,y,z,sx=1,sy=1,sz=1)=>{[glass,wire].forEach(m=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);body3.add(o)})};
 shell(Sp(.55),0,3.5,0,1,1.1,1);shell(C(.2,.24,.4),0,2.9,0);shell(C(.9,.68,2.7),0,1.3,0,1,1,.62);shell(Sp(.7),0,-.1,0,1,.65,.7);
 [-1,1].forEach(d=>{shell(Sp(.3),d*1.0,2.4,0);shell(C(.2,.17,1.2),d*1.12,1.7,0);shell(C(.16,.12,1.2),d*1.22,.55,0);shell(C(.32,.25,1.9),d*.38,-1.2,0);shell(C(.23,.16,1.9),d*.36,-3.05,0)});
 const mk=k=>{const g=new THREE.Group();g.mat=new THREE.MeshStandardMaterial({color:0x4FF0C0,emissive:0x4FF0C0,emissiveIntensity:.5,roughness:.35,transparent:true});OR[k]=g;body3.add(g);return g};
 const add=(k,geo,x,y,z,sx=1,sy=1,sz=1,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,OR[k].mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,0,rz);o.userData.k=k;OR[k].add(o);return o};
 ['skeletal','muscular','nervous','respiratory','cardio','digestive'].forEach(mk);
 add('nervous',Sp(.4),0,3.5,0,1,.85,1.05);add('nervous',C(.045,.045,2.6),0,1.4,-.22);
 for(let i=0;i<14;i++)add('skeletal',Sp(.1),0,2.55-i*.17,-.32);
 for(let i=0;i<5;i++)add('skeletal',new THREE.TorusGeometry(.56-i*.03,.03,6,20,Math.PI*1.35),0,2.3-i*.3,0,1,1,.7,Math.PI/2,0).rotation.set(Math.PI/2,0,Math.PI*.83);
 add('skeletal',new THREE.TorusGeometry(.5,.07,8,20),0,-.1,0,1,.7,1,Math.PI/2,0);
 [-1,1].forEach(d=>{add('skeletal',C(.06,.06,1.2),d*1.12,1.7,0);add('skeletal',C(.05,.05,1.2),d*1.22,.55,0);add('skeletal',C(.08,.08,1.9),d*.38,-1.2,0);add('skeletal',C(.06,.06,1.9),d*.36,-3.05,0);
  add('muscular',C(.15,.12,.95),d*1.12,1.7,0);add('muscular',C(.12,.08,1,),d*1.22,.55,0);add('muscular',C(.23,.18,1.6),d*.38,-1.2,.02);add('muscular',C(.16,.1,1.5),d*.36,-3.05,0);add('muscular',Sp(.32),d*.4,2.0,.3,1,.7,.45);
  add('respiratory',Sp(.42),d*.42,1.75,0,.8,1.3,.75)});
 add('cardio',Sp(.27),.15,1.55,.28,1,1.15,.9);
 add('digestive',new THREE.TorusKnotGeometry(.3,.09,70,8,2,3),0,.55,.1,1,1,.7);
 const rs=()=>{const r=cv.parentElement.getBoundingClientRect();rend.setSize(r.width,r.height,false);cam.aspect=r.width/r.height;cam.updateProjectionMatrix()};
 new ResizeObserver(rs).observe(cv.parentElement);rs();
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,r:rotY,m:0};cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.abs(dx));rotY=drag.r+dx*.01});
 cv.addEventListener('pointerup',e=>{if(drag&&drag.m<6){const r=cv.getBoundingClientRect(),rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),cam);
  const h=rc.intersectObjects(Object.values(OR),true)[0];if(h){sel=h.object.userData.k;render()}}drag=null});
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 (function loop(t){requestAnimationFrame(loop);if(!drag&&!calm)rotY+=.005;body3.rotation.y=rotY;t/=1000;
  const bpm=LIVE.hr||(cur?(95-cur.cardio*.35):80),b=Math.pow(Math.max(0,Math.sin(t*bpm/60*Math.PI)),10);OR.cardio.scale.setScalar(1+.14*b);OR.cardio.position.set(0,0,0);
  const br=1+.05*Math.sin(t*1.6);OR.respiratory.scale.set(br,br,br);rend.render(scene,cam)})(0)}
let cur=null;
function paint3d(sc){cur=sc;if(!T3||!rend)return;for(const k in OR){const m=OR[k].mat,c=new THREE.Color(HEX(sc[k])),on=sel===k;m.color.copy(c);m.emissive.copy(c);m.emissiveIntensity=on?.95:.3;m.opacity=on?1:.5}}
const QS=['Why do I feel tired by 3pm?','What happens if I sleep 8 hours for a month?','Build me a 7-day plan from my numbers','Best foods for my weakest system','Is my training helping or hurting me?','How does stress change my gut?','Can I fix a bad week in one weekend?'];
$('qs').innerHTML=QS.map(q=>`<button class="chip" data-q="${q}">${q}</button>`).join('');
async function ask(q){const out=$('ans');if(!q.trim())return;out.textContent='Thinking…';
 try{const sample=window.claude&&await claude.use('sample');if(!sample){out.textContent='AI answers are not available in this view. Open the artifact link directly.';return}
  const b=f(S),r6=proj(b,180),rd=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,R(v)]));
  const ctx=JSON.stringify({today:S,unitsNote:'sleep h, water L, move minutes, food 0-10, stress 0-10',systemScoresNow:rd(b),scoresIn6MonthsIfUnchanged:rd(r6),vitality:R(vit(b)),activeCauseEffectChains:chains().map(c=>c.t)});
  const res=await sample([{role:'user',content:`You are the voice of a Human Digital Twin app. Answer ANY question about the person's body, lifestyle, food, training, recovery, sleep or mindset, always linking daily habits to the physiological systems they affect (cause then effect). Use their data below with real numbers. Plain text only, no markdown symbols, short paragraphs, under 170 words; for plans use short lines like "Mon: ...". For worrying symptoms advise seeing a doctor. This is educational, not medical advice.\n\nTWIN DATA: ${ctx}\n\nQUESTION: ${q}`}],{onText:({text})=>{out.textContent=text},cache:false});
  out.textContent=res.text}catch(e){out.textContent=e&&e.code==='not_granted'?'Permission was declined. Tap a question to try again.':'Could not get an answer. Try again in a moment.'}}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.q){$('q').value=b.dataset.q;ask(b.dataset.q)}if(b.id==='go')ask($('q').value)});
$('q').addEventListener('keydown',e=>{if(e.key==='Enter')ask($('q').value)});
const NUM='(\\d+(?:\\.\\d+)?)';
function parse(t){t=t.toLowerCase();const o={};let m;
 m=t.match(new RegExp('(?:slept|sleep)\\D{0,18}?'+NUM))||t.match(new RegExp(NUM+'\\s*(?:h|hr|hrs|hours?)\\s*(?:of\\s*)?sleep'));if(m)o.sleep=+m[1];
 m=t.match(new RegExp(NUM+'\\s*(?:l|lit(?:er|re)s?)\\b'));if(m)o.water=+m[1];else if(m=t.match(/(\d+)\s*glass/))o.water=+m[1]*.25;
 m=t.match(new RegExp(NUM+'\\s*steps'));if(m)o.move=+m[1]/100;
 m=t.match(new RegExp('(?:walk(?:ed)?|run|ran|gym|workout|exercise[d]?|training|cardio|yoga)\\D{0,14}?(\\d+)\\s*(?:min|minutes)'))||t.match(/(\d+)\s*(?:min|minutes)\s*(?:of\s*)?(?:walk|run|gym|workout|exercise|training|cardio|yoga)/)||t.match(/(\d+)\s*(?:hr|hrs|hours?)\s*(?:of\s*)?(?:workout|gym|training|exercise)/);if(m)o.move=/hr|hour/.test(m[0])&&!/min/.test(m[0])?+m[1]*60:+m[1];
 if(/no (?:exercise|workout)|skipped (?:gym|workout)|sat all day/.test(t))o.move=0;
 if(/junk|pizza|burger|fast food|fries|skipped (?:meal|breakfast|lunch)|chips|soda/.test(t))o.food=3;else if(/healthy|salad|protein|home.?cooked|fruit|vegetable/.test(t))o.food=8;
 m=t.match(/stress\w*\D{0,8}(\d+)/);if(m)o.stress=+m[1];else if(/stress|anxious|deadline|overwhelm|worried|burn/.test(t))o.stress=8;else if(/relax|calm|peaceful|meditat/.test(t))o.stress=2;
 return o}
function tell(text){const o=parse(text),rep=$('rep'),ks=Object.keys(o);rep.hidden=false;
 if(!ks.length){rep.innerHTML='<p>I could not find numbers in that. Try: “I slept 4 hrs, drank 1 litre, walked 20 min”.</p>';return}
 ks.forEach(k=>{const i=INP.find(x=>x.k===k);S[k]=cl(Math.round(o[k]/i.st)*i.st,i.min,i.max)});sliders();render();
 const b=f(S),v=R(vit(b)),p1=R(vit(proj(b,30))),p6=R(vit(proj(b,180))),pr=proj(b,180),w=Object.keys(b).sort((x,y)=>b[x]-b[y]).slice(0,2),ch=chains();
 const heard=ks.map(k=>{const i=INP.find(x=>x.k===k);return i.l+' '+S[k]+i.u}).join(', ');
 const cond=v<42?'Your body is under strain.':v<66?'Your body is coping, but not thriving.':'Your body is in good shape.';
 const dm=pr.muscular-b.muscular,trend=p6-v;
 const imp=ch.filter(c=>c.sev>1).slice(0,3).map(c=>`<li>${c.t}: ${c.tip}</li>`).join('')||'<li>Keep this rhythm. Consistency is what compounds.</li>';
 rep.innerHTML=`<p class="heard"></p><div class="rb"><b>Your condition</b><p>${cond} Vitality is ${v}/100. Weakest now: ${w.map(k=>SYS[k].n+' '+R(b[k])).join(' and ')}.</p></div><div class="rb"><b>Your growth</b><p>If days like this continue, vitality goes ${v} → ${p1} in a month → ${p6} in 6 months (${trend<-1?'declining':trend>1?'improving':'flat'}). Muscle repair ${dm<-1?'falls behind':dm>1?'keeps building':'holds steady'}.</p></div><div class="rb"><b>What to improve</b><ul>${imp}</ul></div><button class="chip" data-v="skel" style="margin-top:12px">View my skeleton scan</button><div class="rb" id="coach"><b>Coach</b><p id="coachp">Thinking…</p></div>`;
 rep.querySelector('.heard').textContent='Understood: '+heard;
 coach(text,v,b,pr)}
async function coach(text,v,b,pr){const el=$('coachp');try{const sm=window.claude&&await claude.use('sample');if(!sm){$('coach').remove();return}
 const rd=o=>Object.fromEntries(Object.entries(o).map(([k,x])=>[k,R(x)]));
 const r=await sm([{role:'user',content:`Human Digital Twin coach. The person said: "${text}". Twin data: inputs ${JSON.stringify(S)}, system scores now ${JSON.stringify(rd(b))}, in 6 months if unchanged ${JSON.stringify(rd(pr))}. In plain text under 90 words, no markdown: say how their body is likely feeling right now (cause then effect), what their growth looks like if they repeat this, and the two most valuable changes for tomorrow. Educational, not medical advice.`}],{onText:({text})=>{el.textContent=text},cache:false});el.textContent=r.text}catch(e){$('coach')&&$('coach').remove()}}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.say){$('say').value=b.dataset.say;tell(b.dataset.say)}if(b.id==='tellgo'&&$('say').value.trim())tell($('say').value)});
$('say').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.value.trim())tell(e.target.value)});
if(T3){try{init3d()}catch(e){T3=false}}
const SKR=['skull','spine','ribs','pelvis','arms','legs','joints'],SKM={},SKN={skull:'Skull & neck',spine:'Spine & posture',ribs:'Rib cage',pelvis:'Pelvis & hips',arms:'Arm bones',legs:'Leg bones',joints:'Joints'};
const SKT={skull:['Neck and head carry heavy tension: expect stiffness and headaches.','Mild tension is building in the neck.','Head and neck are relaxed.'],spine:['Spine is under strain: poor recovery and little movement tighten the back and dry out the discs.','Posture is holding, but the discs want more movement.','Spine is well supported.'],ribs:['Breathing is shallow, so the rib cage stiffens.','Rib cage mobility is average.','Ribs expand freely with each breath.'],pelvis:['Hips and pelvis are under-loaded and stiff.','Hips are fair; add mobility work.','Pelvis is stable and strong.'],arms:['Arm bones get too little loading or building blocks.','Arm bone density is holding.','Arm bones are well loaded and fed.'],legs:['Leg bones get too little loading or nutrients; density slowly falls.','Leg bone health is fair.','Leg bones are strong and well loaded.'],joints:['Joints are dry and poorly recovered: injury risk is up.','Joints are okay; hydrate and recover.','Joints are well lubricated and recovered.']};
let SKG=null,SHELL=[],view='body';
function skScores(){const q=cl(1-Math.abs(S.sleep-8)/5),h=cl(S.water/2.5),m=cl(S.move/60),ov=cl((S.move-90)/60),fd=S.food/10,c=1-S.stress/10;return{skull:100*(.5*c+.3*q+.2*h),spine:100*(.35*m+.25*c+.25*q+.15*fd),ribs:f(S).respiratory,pelvis:100*(.4*m+.3*fd+.3*q),arms:100*(.4*m+.4*fd+.2*q),legs:100*(.45*m+.35*fd+.2*q),joints:100*(.3*h+.3*q+.2*fd+.2*(1-ov))}}
function buildSk(){SHELL=body3.children.filter(o=>!Object.values(OR).includes(o));SKG=new THREE.Group();SKG.visible=false;body3.add(SKG);
 SKR.forEach(r=>SKM[r]=new THREE.MeshStandardMaterial({color:0xE9E2D0,emissive:0x4FF0C0,emissiveIntensity:.3,roughness:.5}));
 const A=(r,g,x,y,z,sx=1,sy=1,sz=1,rz=0)=>{const o=new THREE.Mesh(g,SKM[r]);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.z=rz;SKG.add(o);return o},Cy=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,12),Sx=r=>new THREE.SphereGeometry(r,14,12);
 A('skull',Sx(.5),0,3.55,0,1,1.1,1.05);A('skull',new THREE.BoxGeometry(.5,.2,.4),0,3.0,.15);
 for(let i=0;i<24;i++)A('spine',Cy(.1,.1,.08),0,2.75-i*.12,-.3+.12*Math.sin(i*.28),1.3,1,1);
 for(let i=0;i<10;i++){const g=new THREE.TorusGeometry(.38+.3*Math.sin((i+1)/11*Math.PI),.03,6,24,Math.PI*1.5);g.rotateX(Math.PI/2);g.rotateY(Math.PI*.25);A('ribs',g,0,2.4-i*.18,0,1,1,.75)}
 A('ribs',new THREE.BoxGeometry(.12,1.1,.05),0,1.9,.4);A('ribs',Cy(.04,.04,1.1),0,2.55,.1,1,1,1,Math.PI/2);
 const pg=new THREE.TorusGeometry(.5,.1,8,18);pg.rotateX(Math.PI/2);A('pelvis',pg,0,-.05,0,1,1,.7);A('pelvis',Sx(.18),0,.1,-.3,1,1.3,.6);
 [-1,1].forEach(d=>{A('arms',Cy(.07,.06,1.1),d*1.1,1.7,0);A('arms',Cy(.04,.04,1.1),d*1.2,.6,.05);A('arms',Cy(.04,.04,1.1),d*1.2,.6,-.05);A('arms',new THREE.BoxGeometry(.18,.3,.06),d*1.25,-.2,0);
  A('legs',Cy(.1,.08,1.9),d*.38,-1.2,0);A('legs',Cy(.07,.05,1.8),d*.36,-3.05,0);A('legs',new THREE.BoxGeometry(.2,.1,.5),d*.36,-4,.15);
  [[1,2.3,0,.14],[1.15,1.12,0,.1],[1.24,0,0,.07]].forEach(a=>A('joints',Sx(a[3]),d*a[0],a[1],a[2]));[[.38,-.2,0,.18],[.37,-2.15,.02,.14],[.36,-3.98,0,.1]].forEach(a=>A('joints',Sx(a[3]),d*a[0],a[1],a[2]))})}
function skCurrent(){return proj(skScores(),H)}
function paintSk(){if(!SKG)return;const sk=skCurrent();SKR.forEach(r=>{const c=new THREE.Color(HEX(sk[r]));SKM[r].color.set(0xE9E2D0).lerp(c,.45);SKM[r].emissive.copy(c)});
 const ov=avg(Object.values(sk)),p6=avg(Object.values(proj(skScores(),180)));
 $('skp').innerHTML=`<div class="card" style="--c:${col(ov)}"><h3>Skeleton condition<em>${R(ov)}</em></h3><p>${ov<42?'Your skeleton is under strain.':ov<66?'Your skeleton is holding, with weak spots.':'Your skeleton is in good shape.'} If this rhythm continues, bone and joint health goes ${R(ov)} \u2192 ${R(p6)} in 6 months.</p>`+SKR.map(r=>{const v=sk[r];return`<div class="bar" style="align-items:flex-start;margin-top:12px"><span class="dot" style="--c:${col(v)};margin-top:5px"></span><div style="height:auto;background:none;overflow:visible"><b style="color:var(--tx)">${SKN[r]} ${R(v)}</b><br>${SKT[r][v<42?0:v<66?1:2]}</div></div>`}).join('')+'</div>'}
function setView(v){view=v;const s=v==='skel';if(SKG){SKG.visible=s;SHELL.forEach(o=>o.visible=!s);Object.values(OR).forEach(o=>o.visible=!s)}
 $('skp').hidden=!s;$('chips').hidden=s;$('detail').hidden=s;document.querySelectorAll('#vw button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));paintSk()}
const _p3=paint3d;paint3d=function(sc){_p3(sc);paintSk()};
if(T3&&rend)buildSk();
let alT=null,alLast='',actx=null;try{alT=localStorage.getItem('bts_alarm')}catch(e){}
function alUI(){$('alst').textContent=alT?`Alarm set for ${alT} every day, while this page is open.`:'No alarm set.';if(alT)$('altime').value=alT}
function beep(){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();[0,.35,.7].forEach(t=>{const o=actx.createOscillator(),g=actx.createGain(),n=actx.currentTime+t;o.frequency.value=880;g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.3,n+.02);g.gain.exponentialRampToValueAtTime(.0001,n+.28);o.connect(g);g.connect(actx.destination);o.start(n);o.stop(n+.3)})}catch(e){}}
function ring(){$('ring').hidden=false;beep();try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}try{if(window.Notification&&Notification.permission==='granted')new Notification('Time to log your day',{body:'Tell your twin how today went.'})}catch(e){}}
setInterval(()=>{if(!alT)return;const d=new Date(),hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),k=d.toDateString()+hm;if(hm===alT&&alLast!==k){alLast=k;ring()}},15000);
function goTwin(){document.querySelector('nav [data-t=twin]').click()}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.v){goTwin();setView(b.dataset.v)}
 if(b.id==='scanbtn'){goTwin();setView('skel')}
 if(b.id==='alset'){alT=$('altime').value;try{localStorage.setItem('bts_alarm',alT)}catch(x){}try{window.Notification&&Notification.requestPermission()}catch(x){}beep();alUI()}
 if(b.id==='altest')ring();
 if(b.id==='rstop')$('ring').hidden=true;
 if(b.id==='rsnz'){$('ring').hidden=true;setTimeout(ring,600000)}
 if(b.id==='rlog'){$('ring').hidden=true;goTwin();setView('body');$('say').focus()}
 if(b.id==='alics'){const [hh,mm]=($('altime').value||'21:00').split(':'),d=new Date(),ymd=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0'),ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BeyondTheSurface//EN','BEGIN:VEVENT','UID:bts-daily@beyondthesurface','DTSTAMP:'+d.toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+ymd+'T'+hh+mm+'00','DURATION:PT10M','RRULE:FREQ=DAILY','SUMMARY:Log your day with your Digital Twin','BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Log your day','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  try{const dl=window.claude&&await claude.use('downloads');if(!dl){$('alst').textContent='Calendar download is not available in this view.';return}await dl.save({filename:'daily-checkin.ics',data:ics});$('alst').textContent='Calendar file saved. Open it to add a daily alarm to your phone.'}catch(x){$('alst').textContent='Calendar file was not saved.'}}});
alUI();
if(!T3)$('gl').insertAdjacentHTML('afterend','<p class="lead" style="position:absolute;top:50%;width:100%;text-align:center">3D view needs WebGL. Scores still update.</p>');

const _f=f;f=function(s){const o=_f(s);if(LIVE.hr)o.cardio=cl(o.cardio+(70-LIVE.hr)*.3,0,100);return o};
ICON.devices='<path d="M7 7l10 10-5 5V2l5 5L7 17"/>';ICON.hist='<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 7v5l3 2"/>';
const ITEMS=[['twin','Twin'],['log','Log day'],['why','Why it happens'],['future','Future'],['ask','Ask your twin'],['devices','Devices'],['hist','History']];
function showTab(t){document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x.id==='t-'+t));document.querySelectorAll('nav button').forEach(n=>n.classList.toggle('on',n.dataset.t===t));document.querySelectorAll('.sbi').forEach(n=>n.classList.toggle('on',n.dataset.go===t));document.querySelector('main').scrollTop=0;if(t==='hist')loadHist()}
function side(on){$('side').classList.toggle('on',on);$('scrim').hidden=!on}
$('side').innerHTML='<div class="sbp"><div class="av">T</div><div><b>Your twin</b><small>Synced to your account device</small></div></div>'+ITEMS.map(([k,n])=>`<button class="sbi" data-go="${k}"><svg viewBox="0 0 24 24">${ICON[k]}</svg>${n}</button>`).join('')+'<div class="sbf"><span class="tag" id="sbb">Bluetooth: not connected</span><span class="tag" id="sbm">Phone: not linked</span></div>';
$('burger').onclick=()=>side(true);$('scrim').onclick=()=>side(false);document.addEventListener('keydown',e=>{if(e.key==='Escape')side(false)});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.go){showTab(b.dataset.go);side(false)}if(b.id==='bleb')connectBLE();if(b.id==='pairb')newPair()});
async function connectBLE(){const st=$('blest');if(!navigator.bluetooth){st.textContent='Web Bluetooth is not supported in this browser. Use Chrome or Edge (Android or desktop) over HTTPS.';return}
 try{const d=await navigator.bluetooth.requestDevice({filters:[{services:['heart_rate']}]}),srv=await d.gatt.connect(),ch=await(await srv.getPrimaryService('heart_rate')).getCharacteristic('heart_rate_measurement');
  ch.addEventListener('characteristicvaluechanged',e=>{const v=e.target.value,bpm=v.getUint8(0)&1?v.getUint16(1,true):v.getUint8(1);LIVE.hr=bpm;$('hr').textContent=bpm+' bpm';render()});await ch.startNotifications();
  st.textContent='Connected to '+(d.name||'device')+'. Live heart rate now drives the 3D heart and your heart score.';$('sbb').textContent='Bluetooth: '+(d.name||'connected');$('sbb').classList.add('live');
  d.addEventListener('gattserverdisconnected',()=>{LIVE.hr=0;$('hr').textContent='--';st.textContent='Disconnected.';$('sbb').textContent='Bluetooth: not connected';$('sbb').classList.remove('live');render()})}
 catch(e){st.textContent=e&&e.name==='NotFoundError'?'No device was chosen.':'Could not connect: '+(e&&e.message||'unknown error')}}
let pairCode=null,pairT=0,pairTimer=null;
async function newPair(){const box=$('pairbox');try{const r=await fetch('/api/pair',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'new'})});pairCode=(await r.json()).code;if(!pairCode)throw 0}catch(e){box.textContent='Server not reachable. Deploy the backend to Vercel to pair a phone.';return}
 const url=location.origin+'/phone.html?code='+pairCode;box.innerHTML='<p>Pairing code</p><p id="pc" style="color:var(--ok);font-size:26px;letter-spacing:.25em;font-weight:700"></p><p id="pu" style="word-break:break-all"></p><button class="pill ghost" id="pshare" style="padding:10px 16px;margin-bottom:10px">Share link</button>';$('pc').textContent=pairCode;$('pu').textContent=url;
 $('pshare').onclick=()=>navigator.share?navigator.share({url}):navigator.clipboard&&navigator.clipboard.writeText(url);
 clearInterval(pairTimer);pairTimer=setInterval(async()=>{try{const j=await(await fetch('/api/pair?code='+pairCode)).json();if(j&&j.t>pairT){pairT=j.t;const d=j.data||{};['sleep','water','move','food','stress'].forEach(k=>{if(typeof d[k]==='number'){const i=INP.find(x=>x.k===k);S[k]=cl(d[k],i.min,i.max)}});if(d.hr)LIVE.hr=d.hr;sliders();render();$('sbm').textContent='Phone: linked';$('sbm').classList.add('live')}}catch(e){}},3000)}
const UID=(()=>{try{let u=localStorage.getItem('bts_uid');if(!u){u=crypto.randomUUID();localStorage.setItem('bts_uid',u)}return u}catch(e){return'anon-'+Math.random().toString(36).slice(2,12)}})();
let svT;function saveLog(){clearTimeout(svT);svT=setTimeout(()=>{const b=f(S),d=new Date(),date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');fetch('/api/log',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({uid:UID,date,inputs:S,vitality:R(vit(b)),scores:Object.fromEntries(Object.entries(b).map(([k,v])=>[k,R(v)]))})}).catch(()=>{})},1500)}
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.k)saveLog()});const _tell=tell;tell=function(t){_tell(t);saveLog()};
async function loadHist(){const el=$('histl');el.textContent='Loading…';try{const j=await(await fetch('/api/log?uid='+UID)).json(),rows=j.logs||[];el.innerHTML=rows.length?rows.map(r=>`<div class="card" style="padding:12px 16px"><h3 style="font-size:13px">${r.date}<span style="color:${col(r.vitality)}">${r.vitality}/100</span></h3><div class="bar"><div><i style="width:${r.vitality}%;background:${col(r.vitality)}"></i></div></div><p>Sleep ${r.inputs.sleep}h, water ${r.inputs.water}L, move ${r.inputs.move}min, food ${r.inputs.food}/10, stress ${r.inputs.stress}/10</p></div>`).join(''):'<div class="card"><p>No days saved yet. Log a day and it appears here.</p></div>'}catch(e){el.innerHTML='<div class="card"><p>History needs the Vercel backend.</p></div>'}}
sliders();render();
