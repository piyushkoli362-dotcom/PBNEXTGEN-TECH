let catalog=[],catalogSignature='',loading;
async function refreshCatalog(){
 if(loading)return loading;
 loading=fetch('/api/projects',{cache:'no-store',signal:AbortSignal.timeout(6500)}).then(async r=>{
  if(!r.ok)throw Error('Projects unavailable');
  const rows=(await r.json()).projects;
  if(!Array.isArray(rows))throw Error('Invalid catalog');
  const signature=JSON.stringify(rows.map(p=>[p.id,p.updatedAt,p.locations,p.video,p.preview]));
  if(signature!==catalogSignature){catalog=rows;catalogSignature=signature;dispatchEvent(new CustomEvent('pb-catalog',{detail:rows}))}
  return catalog;
 }).catch(()=>catalog).finally(()=>{loading=null});
 return loading;
}
window.portfolioProjects=refreshCatalog();
window.pbCatalog={
 has:(p,location)=>p.locations?.includes(location),
 read:()=>catalog,
 subscribe:fn=>addEventListener('pb-catalog',e=>fn(e.detail))
};
try{const channel=new BroadcastChannel('pb-portfolio');channel.onmessage=()=>refreshCatalog()}catch{}
setInterval(()=>{if(!document.hidden)refreshCatalog()},20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshCatalog()});
addEventListener('pageshow',e=>{if(e.persisted)refreshCatalog()});
const projectMedia=document.getElementById('projectMedia'),projectModal=document.getElementById('projectModal'),feature=document.getElementById('featuredProject'),featuredImage=document.getElementById('featuredImage'),featureTitle=document.getElementById('featureTitle'),featureType=document.getElementById('featureType');
let openRecord=null,showingReel=false;
window.openPortfolioProject=(p,asReel=false)=>{
openRecord=p;showingReel=asReel;
document.getElementById('mediaTitle').textContent=asReel?'Watch Showreel':p.title;
document.getElementById('mediaCategory').textContent=(p.kind==='in-house'?'In-house product · ':p.kind==='concept'?'Concept project · ':'')+p.category;
document.getElementById('mediaDescription').textContent=p.description;
projectMedia.replaceChildren();
const canPlay=asReel||pbCatalog.has(p,'showcase');
if(canPlay&&p.video){const v=document.createElement('video');v.src=p.video;if(p.cover)v.poster=p.cover;v.controls=true;v.loop=p.loop;v.playsInline=true;v.preload='metadata';projectMedia.append(v)}
else if(canPlay&&p.embed){const f=document.createElement('iframe');f.src=p.embed;f.title=p.title+' video';f.allow='accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';projectMedia.append(f)}
else if(p.cover){const t=new Image;t.src=p.cover;t.alt=p.title+' cover image';projectMedia.append(t)}
if(p.image){const extra=new Image();extra.src=p.image;extra.alt=p.title+' project image';extra.loading='lazy';projectMedia.append(extra)}
if(!projectModal.open)projectModal.showModal();
};
projectModal.addEventListener('close',()=>{openRecord=null;projectMedia.replaceChildren()});
let dedicated;
const initialFeature=featuredImage.cloneNode(true), workGrid=document.getElementById('workGrid'), initialWork=[...workGrid.children], gap=document.getElementById('projectWorkNote'), originalNote=gap.textContent;
const reelButton=document.getElementById('openReel'),originalReel=reelButton.onclick;
function featureSet(item){
if(dedicated===item)return;dedicated=item;pbVideos.remove(featuredImage);
featureTitle.textContent=item?.title||projects[0].title;
featureType.textContent=item?(item.kind==='in-house'?'In-house product · ':'')+item.category:'Product ad · Concept project';
if(item?.cover){const img=new Image();img.src=item.cover;img.alt='';featuredImage.replaceChildren(img)}
else if(item){const div=document.createElement('span');div.className='feature-art';div.textContent=item.title;featuredImage.replaceChildren(div)}
else featuredImage.replaceChildren(...initialFeature.cloneNode(true).childNodes);
pbVideos.add(featuredImage,item,3);
}
feature.onclick=()=>dedicated?window.openPortfolioProject(dedicated):openWork(projects[0],false);
const footer=document.getElementById('footerShowcase'),track=document.getElementById('footerTrack');
function coverInto(el,p){
 if(p.cover){const img=new Image();img.alt='';img.src=p.cover;img.loading='lazy';el.append(img)}
 else {const caption=document.createElement('span');caption.textContent=p.category;el.append(caption)}
}
function renderCatalog(rows){
 const reel=rows.find(x=>x.showreel&&(x.video||x.embed));reelButton.onclick=reel?()=>window.openPortfolioProject(reel,true):originalReel;
 if(projectModal.open&&openRecord){const p=rows.find(x=>x.id===openRecord.id);if(!p)projectModal.close();else if(p.updatedAt!==openRecord.updatedAt)window.openPortfolioProject(p,showingReel)}
 const work=rows.filter(p=>pbCatalog.has(p,'work'));
 featureSet(work[0]||null);
 workGrid.querySelectorAll('.studio-thumb').forEach(pbVideos.remove);
 if(!work.length){workGrid.replaceChildren(...initialWork);gap.textContent=originalNote}
 else{
  workGrid.replaceChildren();gap.textContent='Explore the edits, case studies and projects behind the work.';
  for(const p of work){
   const b=document.createElement('button'),im=document.createElement('span'),copy=document.createElement('span'),title=document.createElement('strong'),type=document.createElement('small');
   b.type='button';b.className='work';im.className='thumb studio-thumb';copy.className='worktext';title.textContent=p.title;type.textContent=(p.kind==='in-house'?'In-house product · ':p.kind==='concept'?'Concept project · ':'')+p.category;
   coverInto(im,p);copy.append(title,type);b.append(im,copy);b.onclick=()=>window.openPortfolioProject(p);workGrid.append(b);pbVideos.add(im,p,2);
  }
 }
 track.querySelectorAll('.footer-frame').forEach(pbVideos.remove);track.replaceChildren();
 const footerRows=rows.filter(p=>p.video&&pbCatalog.has(p,'footer'));footer.hidden=!footerRows.length;
 for(const p of footerRows){
  const b=document.createElement('button'),im=document.createElement('span'),title=document.createElement('strong');
  b.type='button';b.className='footer-project';im.className='footer-frame';title.textContent=p.title;
  coverInto(im,p);b.append(im,title);b.onclick=()=>window.openPortfolioProject(p);track.append(b);pbVideos.add(im,p,3.5);
 }
}
pbCatalog.subscribe(renderCatalog);
for(const direction of [-1,1])document.getElementById(direction===-1?'footerPrev':'footerNext').onclick=()=>track.scrollBy({left:direction*track.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)'),narrow=matchMedia('(max-width: 740px)'),morph=document.getElementById('morphCard'),air=document.getElementById('airspace');let raf=0,renderedSource=null;
function scheduleMorph(){if(!raf)raf=requestAnimationFrame(morphFrame)}
const mix=(a,b,t)=>a+(b-a)*t, clamp=(x)=>Math.max(0,Math.min(1,x));
function morphFrame(){
raf=0;if(motionQuery.matches||narrow.matches){morph.hidden=true;return}
const hero=air.getBoundingClientRect();if(hero.bottom<=0||hero.bottom>=innerHeight*.78){morph.hidden=true;return}
const p=clamp((innerHeight*.78-hero.bottom)/(innerHeight*.75));const to=featuredImage.getBoundingClientRect();
if(p<.06||p>.94||to.top>innerHeight+70){morph.hidden=true;return}
const from=document.querySelector('.scene .card[aria-current="true"]');if(!from){morph.hidden=true;return}const box=from.getBoundingClientRect();
const t=p*p*(3-2*p), img=featuredImage.querySelector('img');const source=img?.getAttribute('src')||from.querySelector('img')?.getAttribute('src')||'';
if(source&&renderedSource!==source){const i=new Image();i.alt='';i.src=source;morph.replaceChildren(i);renderedSource=source}
if(!source){morph.hidden=true;return}
morph.hidden=false;morph.style.opacity=String(Math.min(1,p*9,(1-p)*12));
const width=mix(box.width,to.width,t),height=mix(box.height,to.height,t);morph.style.width=width+'px';morph.style.height=height+'px';morph.style.transform='translate3d('+mix(box.left,to.left,t)+'px,'+mix(box.top,to.top,t)+'px,0)';morph.style.borderRadius=mix(5,1,t)+'px';
}
addEventListener('scroll',scheduleMorph,{passive:true});addEventListener('resize',scheduleMorph);motionQuery.addEventListener('change',scheduleMorph);narrow.addEventListener('change',scheduleMorph);
