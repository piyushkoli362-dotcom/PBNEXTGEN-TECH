(async () => {
const scene=document.getElementById('scene'), zone=document.getElementById('airspace'), prev=document.getElementById('galleryPrev'),next=document.getElementById('galleryNext'),pause=document.getElementById('galleryPause'), action=document.getElementById('galleryCase'), intro=document.getElementById('loaderUI'),count=document.getElementById('loadingCount'),pref=matchMedia('(prefers-reduced-motion: reduce)');
const more=[
['Frame by frame','Motion graphics','Editorial title design and typography in motion.','#2c242f','#fca77f','MOTION'],
['Form in light','3D product study','A concept for lighting and compositing a product in three dimensions.','#493959','#b788cc','3D'],
['Made for the feed','Paid social','A concept for building multiple ad cuts from the same edit.','#433326','#ffc278','SOCIAL'],
['Night sequence','Color and sound','An editorial concept focused on atmosphere, grading, and sound.','#17253c','#8daef4','COLOR'],
['Opening titles','Motion typography','A sequence that introduces a fictional production through type.','#263f39','#9bdfbd','TITLES'],
['A site with depth','Web experience','A study in using motion and layered layout to present creative work.','#283844','#aaceea','WEB'],
['Inbox to action','AI automation','An illustrative workflow concept, not a deployed client system.','#38282c','#e291a4','WORKFLOW'],
['Grounded answers','AI agents','An illustrative concept for an assistant that links answers to reference material.','#2b3543','#7dc8dd','AI AGENT'],
['Studio handoff','White-label post','A concept showing a brief, review cut and final delivery for an agency partner.','#3c2c23','#f1b681','POST']
].map(([title,type,body,bg,accent,tag],i)=>({title,type:type+' · Concept preview',body,bg,accent,steps:['Establish the brief and visual direction','Develop the core sequence','Review the result and prepare delivery'],tag,style:i+3}));
const products=[
{title:'Croptera AI',type:'In-house product',tag:'AGRI INTELLIGENCE',bg:'#203c31',accent:'#b9ed8e',style:12,steps:['Mandi price insights','Farm and satellite context','Decision support for farmers'],body:'Croptera AI is an in-house farm decision product. Its focus is helping farmers think through what, when, how much and where to sell using mandi, weather and farm data.'},
{title:'Nexora AI',type:'In-house product',tag:'AI PLATFORM',bg:'#322943',accent:'#bcafff',style:13,steps:['Model and assistant experiments','Agent workflows','Tools and integrations'],body:'Nexora AI is an in-house AI platform project exploring models, assistants and agent workflows. It is not presented as client work.'}
];
function safeText(s){return s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function art(p,i){
const patterns=[
'<circle cx="303" cy="83" r="46" fill="url(#g)"/><circle cx="303" cy="83" r="29" fill="none" stroke="#fff" stroke-opacity=".48"/><path d="M240 155h131" stroke="#fff" opacity=".52"/>',
'<path d="M226 111l17-20 10 33 15-47 15 66 15-74 13 61 14-37 11 19 24-11" fill="none" stroke="url(#g)" stroke-width="5"/><rect x="206" y="46" width="167" height="120" rx="8" fill="none" stroke="#fff" opacity=".35"/>',
'<path d="M193 165l51-85 44 52 32-31 54 64" fill="url(#g)"/><circle cx="325" cy="66" r="25" fill="#ffe1b5" opacity=".8"/>',
'<path d="M300 40l61 36v71l-61 37-61-37V76zM300 40v68l61 39m-61-39-61 39m61-39 61-32m-61 32-61-32m61 32v76" fill="none" stroke="url(#g)" stroke-width="3"/>',
'<g fill="none" stroke="url(#g)" stroke-width="2"><ellipse cx="295" cy="111" rx="84" ry="47" transform="rotate(-27 295 111)"/><ellipse cx="295" cy="111" rx="72" ry="74"/><ellipse cx="295" cy="111" rx="55" ry="41" transform="rotate(38 295 111)"/></g>',
'<path d="M210 66h157v96H210z" fill="url(#g)" opacity=".73"/><path d="M230 126l29-28 25 19 26-33 31 27" fill="none" stroke="#172428" stroke-width="4"/><path d="M230 145h107" stroke="#fff" opacity=".6"/>'];
const shape=p.art||patterns[i%patterns.length];
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240"><defs><linearGradient id="g" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="'+p.accent+'"/><stop offset="1" stop-color="'+p.bg+'"/></linearGradient><radialGradient id="b" cx=".78" cy=".37"><stop stop-color="'+p.accent+'" stop-opacity=".4"/><stop offset="1" stop-color="'+p.bg+'" stop-opacity="0"/></radialGradient></defs><path fill="'+p.bg+'" d="M0 0h400v240H0z"/><path fill="url(#b)" d="M0 0h400v240H0z"/><path d="M17 17h366v206H17zM17 192h366" fill="none" stroke="#fff" opacity=".27"/>'+(p.art?'<g transform="translate(65 0) scale(.82)">'+shape+'</g>':shape)+'<text x="29" y="42" fill="#fff" font-size="11" font-family="monospace" letter-spacing="2">'+safeText(p.tag||p.type.split(' · ')[0].toUpperCase())+'</text><text x="30" y="214" fill="#fff" font-size="14" font-family="Arial,sans-serif" font-weight="bold">'+safeText(p.title)+'</text><path d="M351 205h15" stroke="'+p.accent+'" stroke-width="3"/></svg>';
}
window.pbOrbitConcepts=[...projects,...more].map((p,i)=>({...p,image:"data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(art(p,i))}));
const loaded=await Promise.race([window.portfolioProjects||Promise.resolve([]),new Promise(r=>setTimeout(()=>r([]),700))]);
const data=[],cards=[];let total=0,queued=null;
function catalogData(rows){
 const published=rows.filter(p=>pbCatalog.has(p,'hero')).map((p,i)=>({title:p.title,type:(p.kind==='in-house'?'In-house product · ':p.kind==='concept'?'Concept project · ':'')+p.category,bg:['#2b3540','#402d29','#33364d'][i%3],accent:['#bec1ff','#edab84','#afd1c5'][i%3],tag:p.category,record:p,cover:p.cover}));
 return [...published,...[...projects,...more].slice(0,Math.max(0,12-published.length)),...products];
}
const loop=(n,m)=>((n%m)+m)%m, wrap=(n)=>loop(n+total/2,total)-total/2;
let pos=0,target=0,active=-1,playing=false,drag=null,noClick=0,mx=0,my=0,X=0,Y=0,request=0,last=0,visible=true,hover=false,now=0;
let started=0,assetsAt=0,leaveAt=0,ready=0,tasks=0,introOn=false;
const doc=document.documentElement,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mix=(a,b,k)=>a+(b-a)*k,ease=n=>1-Math.pow(1-clamp(n,0,1),3),snap=()=>{target=Math.round(target)};
let played=false;try{played=sessionStorage.getItem('pb-cloud-intro-v2')==='1'}catch{}
introOn=!played&&!pref.matches;if(introOn){intro.hidden=false;doc.classList.add('loader-active','loader-on');started=performance.now()}
function trackedAsset(p){tasks++;p.then(done,done)}function done(){ready++;if(ready===tasks)assetsAt=performance.now();wake()}
function rebuild(rows,initial=false){
 if(!initial&&introOn){queued=rows;return}
 const key=data[active]?.record?.id||data[active]?.title;
 const list=catalogData(rows);
 if(!initial&&list.length===data.length&&list.every((p,i)=>p.title===data[i].title&&p.record?.id===data[i].record?.id&&p.record?.updatedAt===data[i].record?.updatedAt))return;
 cards.forEach(pbVideos.remove);scene.replaceChildren();cards.length=0;
 data.splice(0,data.length,...list);total=data.length;
 for(const [i,p] of data.entries()){
  const b=document.createElement('button');b.className='card';b.type='button';b.setAttribute('aria-label',p.title+' — '+p.type);
  const img=document.createElement('img');img.alt='';img.draggable=false;
  const fallback='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(art(p,i));
  img.src=p.cover||fallback;if(p.cover)img.onerror=()=>{img.onerror=null;img.src=fallback};
  b.append(img);scene.append(b);if(initial&&i<14&&img.decode)trackedAsset(img.decode());cards.push(b);
  pbVideos.add(b,p.record,0);
  b.addEventListener('click',()=>{if(performance.now()<noClick||introOn)return;openWork(p,false)});
  b.addEventListener('focus',()=>{if(!introOn&&performance.now()>noClick){target=pos+wrap(i-pos);wake()}});
  b.addEventListener('pointerenter',()=>{b.dataset.lift='1';wake()});b.addEventListener('pointerleave',()=>{b.dataset.lift='0';wake()});
 }
 active=-1;pos=target=Math.max(0,data.findIndex(p=>(p.record?.id||p.title)===key));info(pos);wake();
}
rebuild(loaded,true);pbCatalog.subscribe(rows=>rebuild(rows));
const sky=new Image();const skyReady=new Promise(res=>{sky.onload=sky.onerror=res;sky.src='./clouds.webp'});trackedAsset(skyReady);
function info(i){if(i===active)return;active=i;const p=data[i];document.getElementById('projectType').textContent=p.type;document.getElementById('projectName').textContent=p.title;cards.forEach((b,k)=>b.setAttribute('aria-current',String(i===k)))}
info(0);
function advance(amount){target=Math.round(target)+amount;wake()}
function setPlay(state){playing=state&&!pref.matches;pause.textContent=playing?'Pause':'Play';pause.setAttribute('aria-pressed',String(playing));pause.setAttribute('aria-label',playing?'Pause gallery motion':'Play gallery motion');wake()}
prev.onclick=()=>{setPlay(false);advance(-1)};next.onclick=()=>{setPlay(false);advance(1)};pause.onclick=()=>setPlay(!playing);action.onclick=()=>openWork(data[active],false);
document.getElementById('skipIntro').onclick=()=>stopIntro(true);
function stopIntro(focus=false){if(!introOn)return;introOn=false;intro.hidden=true;doc.classList.remove('loader-active','loader-on','loader-exit');try{sessionStorage.setItem('pb-cloud-intro-v2','1')}catch{}if(queued){const rows=queued;queued=null;rebuild(rows)}if(focus)document.getElementById('openReel').focus({preventScroll:true});wake()}
zone.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setPlay(false);advance(e.key==='ArrowLeft'?-1:1)}});
zone.addEventListener('pointermove',e=>{
const box=zone.getBoundingClientRect();if(e.pointerType!=='touch'){mx=clamp((e.clientX-box.left)/box.width-.5,-.5,.5);my=clamp((e.clientY-box.top)/box.height-.5,-.5,.5)}
if(drag&&e.pointerId===drag.id){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.abs(dy)>Math.abs(dx)+8){drag=null;return}if(Math.abs(dx)>7&&!drag.moved){drag.moved=true;zone.classList.add('dragging');zone.setPointerCapture(e.pointerId)}
if(drag.moved){const tm=performance.now();drag.v=(e.clientX-drag.last)/Math.max(12,tm-drag.t);drag.last=e.clientX;drag.t=tm;target=drag.base-dx/(zone.clientWidth<700?67:105);noClick=tm+350}}
wake()});
zone.addEventListener('pointerdown',e=>{if((e.pointerType!=='touch'&&e.button!==0)||introOn||e.target.closest('.air-control'))return;setPlay(false);drag={id:e.pointerId,x:e.clientX,y:e.clientY,base:target,last:e.clientX,t:performance.now(),v:0,moved:false}});
const end=e=>{if(drag&&e.pointerId===drag.id){if(drag.moved){if(e.type==='pointerup'&&performance.now()-drag.t<110)target-=clamp(drag.v,-2,2)*.52;snap();noClick=performance.now()+360}drag=null;zone.classList.remove('dragging');wake()}};
zone.addEventListener('pointerup',end);zone.addEventListener('pointercancel',end);window.addEventListener('pointerup',end);zone.addEventListener('pointerleave',()=>{mx=my=0;hover=false;wake()});zone.addEventListener('pointerenter',()=>{hover=true});zone.addEventListener('focusin',()=>{if(playing)setPlay(false)});
pref.addEventListener('change',()=>{if(pref.matches){stopIntro();setPlay(false)}wake()});window.addEventListener('resize',wake);if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake()}).observe(zone);
function wake(){if(!request)request=requestAnimationFrame(render)}
function render(t){
request=0;now=t;const dt=clamp(t-(last||t-16),0,40);last=t;if(!visible&&!introOn)return;
const mobile=zone.clientWidth<740, w=zone.clientWidth, h=zone.clientHeight, radius=w*(mobile?.62:.57),perspective=Math.max(650,w*.82),width=mobile?Math.min(143,w*.285):clamp(w*.128,105,182);
zone.style.setProperty('--persp',perspective+'px');zone.style.setProperty('--cw',width+'px');
if(playing&&!hover&&!drag)target+=dt*.00062;
if(pref.matches){pos=target;X=Y=0}else{pos+=(target-pos)*(1-Math.pow(.85,dt/16));X+=(mx-X)*.13;Y+=(my-Y)*.13}
zone.style.setProperty('--mx',X);zone.style.setProperty('--my',Y);info(loop(Math.round(pos),total));
let open=1, age=9999;
if(introOn){age=t-started;const pct=tasks?ready/tasks:0;count.textContent=String(Math.min(100,Math.round(pct*100))).padStart(2,'0');
if(!leaveAt&&((assetsAt&&age>1350)||age>2150)){leaveAt=t;doc.classList.remove('loader-on');doc.classList.add('loader-exit');count.textContent='100'}
open=leaveAt?ease((t-leaveAt)/860):0;if(open>=1)stopIntro()}
cards.forEach((b,i)=>{
const d=wrap(i-pos), a=d*(mobile?.40:.24),sp=Math.abs(a),limit=mobile?3.65:5.8;
let x=Math.sin(a)*radius+X*40,y=Y*18+Math.abs(d)*2,z=(1-Math.cos(a))*radius*.98-125+X*d*8,yaw=-a*49,roll=0,scale=1,alpha=1-clamp((Math.abs(d)-(limit-.6))/.6,0,1);
if(introOn){const order=i===0?0:i<=total/2?2*i-1:2*(total-i), build=ease((age-order*62)/430), angle=wrap(i)*.29, lr=radius*(mobile?.46:.43),sx=Math.sin(angle)*lr*mix(.06,1,build), sy=-12+Math.cos(angle)*-31+wrap(i)*-3,sz=(1-Math.cos(angle))*130-140;alpha=mix(build*(Math.abs(wrap(i))>6?.65:1),alpha,open);x=mix(sx,x,open);y=mix(sy,y,open);z=mix(sz,z,open);scale=mix(.54*mix(.55,1,build),scale,open);yaw=mix(-angle*48-12,yaw,open);roll=mix(-9+wrap(i)*2,0,open)}
const lifted=b.dataset.lift==='1'||document.activeElement===b;
if(!introOn&&lifted){z+=pref.matches?0:23;y-=pref.matches?0:7}
b.style.transform='translate(-50%,-50%) translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,'+z.toFixed(2)+'px) rotateY('+yaw.toFixed(2)+'deg) rotateZ('+roll.toFixed(2)+'deg) scale('+scale.toFixed(3)+')';
pbVideos.rank(b,!introOn&&alpha>.55?5-Math.min(4,Math.abs(d))*.75:0);
b.style.zIndex=String(500+Math.round(z));b.style.opacity=alpha.toFixed(3);b.style.visibility=alpha>.01?'visible':'hidden';b.tabIndex=introOn||alpha<.55?-1:0;if(introOn||alpha<.55)b.setAttribute('aria-hidden','true');else b.removeAttribute('aria-hidden');
});
if(introOn||playing||Math.abs(target-pos)>.002||Math.abs(X-mx)>.005||Math.abs(Y-my)>.005)if(!pref.matches||introOn)wake()
}
wake();
})();
