window.portfolioProjects=fetch('/api/projects',{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('Projects unavailable');return (await r.json()).projects}).catch(()=>[]);
const assetFor=p=>p.cover||'';
const projectMedia=document.getElementById('projectMedia'),projectModal=document.getElementById('projectModal'),feature=document.getElementById('featuredProject'),featuredImage=document.getElementById('featuredImage'),featureTitle=document.getElementById('featureTitle'),featureType=document.getElementById('featureType');
window.openPortfolioProject=(p,asReel=false)=>{
document.getElementById('mediaTitle').textContent=asReel?'Watch Showreel':p.title;
document.getElementById('mediaCategory').textContent=(p.kind==='in-house'?'In-house product · ':p.kind==='concept'?'Concept project · ':'')+p.category;
document.getElementById('mediaDescription').textContent=p.description;
projectMedia.replaceChildren();
if(p.video){const v=document.createElement('video');v.src=p.video;if(p.cover)v.poster=p.cover;v.controls=true;v.playsInline=true;v.preload='metadata';projectMedia.append(v)}
else if(p.embed){const f=document.createElement('iframe');f.src=p.embed;f.title=p.title+' video';f.allow='accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';projectMedia.append(f)}
else if(p.cover){const t=new Image;t.src=p.cover;t.alt=p.title+' cover image';projectMedia.append(t)}
if(p.image){const extra=new Image();extra.src=p.image;extra.alt=p.title+' project image';extra.loading='lazy';projectMedia.append(extra)}
projectModal.showModal();
};
projectModal.addEventListener('close',()=>projectMedia.replaceChildren());
let dedicated=null;
function featureSet(item){
if(dedicated===item)return;dedicated=item;
featureTitle.textContent=item?.title||projects[0].title;
featureType.textContent=item?(item.kind==='in-house'?'In-house product · ':'')+item.category:'Product ad · Concept project';
if(item?.cover){const img=new Image();img.src=item.cover;img.alt='';featuredImage.replaceChildren(img)}
else if(item){const div=document.createElement('span');div.className='feature-art';div.textContent=item.title;featuredImage.replaceChildren(div)}
}
feature.onclick=()=>dedicated?window.openPortfolioProject(dedicated):openWork(projects[0],false);
window.portfolioProjects.then(rows=>{
if(!rows.length)return;featureSet(rows[0]);const workGrid=document.getElementById('workGrid'),gap=document.getElementById('projectWorkNote');
workGrid.replaceChildren();gap.textContent='Explore the edits, case studies and projects behind the work.';
for(const p of rows){const b=document.createElement('button'),im=document.createElement('span'),copy=document.createElement('span'),title=document.createElement('strong'),type=document.createElement('small');b.className='work';im.className='thumb studio-thumb';copy.className='worktext';title.textContent=p.title;type.textContent=(p.kind==='in-house'?'In-house product · ':p.kind==='concept'?'Concept project · ':'')+p.category;
if(p.cover){const img=new Image();img.src=p.cover;img.alt='';img.loading='lazy';im.append(img)}else{const label=document.createElement('span');label.textContent=p.category;im.append(label)}
copy.append(title,type);b.append(im,copy);b.onclick=()=>window.openPortfolioProject(p);workGrid.append(b)}
const reel=rows.find(x=>x.showreel&&(x.video||x.embed));if(reel)document.getElementById('openReel').onclick=()=>window.openPortfolioProject(reel,true);
}).catch(()=>{});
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
