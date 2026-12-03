const locations=()=>[...document.querySelectorAll('[name="locations"]')];
const allLocations=document.getElementById('allLocations');
function locationState(){const boxes=locations();allLocations.checked=boxes.every(x=>x.checked);allLocations.indeterminate=!allLocations.checked&&boxes.some(x=>x.checked)}
allLocations.addEventListener('change',()=>{for(const x of locations())x.checked=allLocations.checked;form.elements.namedItem('hideSphere').checked=!allLocations.checked});
document.getElementById('displayLocations').addEventListener('change',e=>{if(e.target.name==='locations'&&e.target.value==='sphere')form.elements.namedItem('hideSphere').checked=!e.target.checked;locationState()});
const form=document.getElementById('projectForm'),list=document.getElementById('list'),save=document.getElementById('save'),statusEl=document.getElementById('status'),editor=document.getElementById('editorTitle'),mediaInfo=document.getElementById('mediaInfo'),removals=document.getElementById('removeMedia');let edit='',items=[],busy=false;
form.elements.namedItem('hideSphere').addEventListener('change',e=>{locations().find(x=>x.value==='sphere').checked=!e.target.checked;locationState()});
const notifyCatalog=()=>{try{const c=new BroadcastChannel('pb-portfolio');c.postMessage('changed');c.close()}catch{}};
locationState();
function status(s,error=false){statusEl.textContent=s;statusEl.dataset.error=String(error)}
function render(){list.replaceChildren();if(!items.length){const p=document.createElement('p');p.textContent='No saved projects yet. Add your first project here.';list.append(p);return}for(const item of items){const b=document.createElement('button'),sub=document.createElement('span');b.type='button';b.className='entry';b.textContent=item.title;b.disabled=busy;b.setAttribute('aria-current',String(edit===item.id));sub.textContent=item.category+' · '+(item.status==='published'?'Published':'Draft');b.append(sub);b.onclick=()=>select(item);list.append(b)}}
function select(p,clear=true){if(busy)return;form.reset();edit=p?.id||'';editor.textContent=p?'Edit project':'New project';if(p){for(const key of ['title','category','description','kind','status','client','tags','tools','outcomes','external','sortOrder'])form.elements.namedItem(key).value=p[key]??'';form.elements.namedItem('showreel').checked=p.showreel;form.elements.namedItem('featured').checked=p.featured;form.elements.namedItem('hideSphere').checked=p.sphere===false;for(const x of locations())x.checked=p.locations.includes(x.value);form.elements.namedItem('autoplay').checked=p.autoplay;form.elements.namedItem('loop').checked=p.loop}locationState();document.getElementById('delete').hidden=!p;
const words=[];if(p?.video)words.push('Video upload saved');if(p?.embed)words.push('Embedded video saved');if(p?.cover)words.push('Cover saved');if(p?.image)words.push('Additional image saved');mediaInfo.textContent=words.join(' · ');removals.hidden=!words.length;if(clear)status('');render()}
function lock(v){busy=v;save.disabled=v;document.getElementById('new').disabled=v;render()}
async function update(){const r=await fetch('/api/studio/projects',{cache:'no-store'});const j=await r.json();if(!r.ok)throw new Error(j.error||'Could not load the projects.');items=j.projects;render()}
document.getElementById('new').onclick=()=>select(null);
form.addEventListener('submit',async(e)=>{e.preventDefault();if(busy)return;const video=form.elements.namedItem('video').files[0],thumb=form.elements.namedItem('cover').files[0];if(video?.size>40*1024*1024||thumb?.size>4*1024*1024||form.elements.namedItem('image').files[0]?.size>4*1024*1024){status('Max 40 MB per video and 4 MB per image.',true);return}
const id=edit, data=new FormData(form);lock(true);status('Saving'+(video||thumb?' and uploading media…':'…'));
try{
if(video){
 const prepared=await window.prepareStudioVideo(video,{cover:!thumb&&!data.has('removeCover'),preview:data.has('makePreview'),progress:status});
 data.set('video',prepared.video,prepared.video.name||'project.mp4');
 if(prepared.cover)data.set('cover',prepared.cover,'video-cover.jpg');
 if(prepared.preview)data.set('preview',prepared.preview,'gallery-preview.webm');
}
data.delete('makePreview');status('Saving project and media…');
const r=await fetch('/api/studio/projects'+(id?'/'+id:''),{method:'POST',body:data});let j;try{j=await r.json()}catch{throw new Error('The upload could not finish. Try a smaller file or a video link.')}if(!r.ok)throw new Error(j.error||'The project was not saved.');items=[j.project,...items.filter(x=>x.id!==j.project.id)];lock(false);select(j.project,false);notifyCatalog();status(j.project.status==='published'?'Published on your portfolio. The Site sharing settings did not change.':'Draft saved. It is hidden from the portfolio.')}
catch(e){lock(false);status(e.message,true)}
});
document.getElementById('delete').onclick=async()=>{if(!edit||busy||!confirm('Permanently delete this project and its uploaded media?'))return;
 const id=edit;lock(true);status('Deleting…');
 try{const r=await fetch('/api/studio/projects/'+id,{method:'DELETE'});const j=await r.json();if(!r.ok)throw Error(j.error||'Could not delete the project.');items=items.filter(x=>x.id!==id);lock(false);select(null,false);notifyCatalog();status('Project deleted.')}
 catch(e){lock(false);status(e.message,true)}
};
update().catch(e=>status(e.message,true));
fetch('/api/studio/enquiries',{cache:'no-store'}).then(async response=>{
 const data=await response.json();if(!response.ok)throw Error(data.error||'Could not load enquiries.');
 const box=document.getElementById('enquiries');box.replaceChildren();
 if(!data.enquiries.length){box.textContent='No contact enquiries yet.';return}
 for(const enquiry of data.enquiries){
   const item=document.createElement('article'),heading=document.createElement('h3'),time=document.createElement('time'),link=document.createElement('a'),brief=document.createElement('p');
   heading.textContent=enquiry.sender;time.dateTime=enquiry.created_at;time.textContent=new Date(enquiry.created_at).toLocaleString();
   link.href='mailto:'+encodeURIComponent(enquiry.email).replace(/%40/g,'@');link.textContent=enquiry.email;brief.textContent=enquiry.brief;
   item.append(heading,time,document.createTextNode(' · '),link,brief);box.append(item);
 }
}).catch(e=>{document.getElementById('enquiries').textContent=e.message});

if(new URLSearchParams(window.location.search).get('focus')==='upload'){
 const input=document.getElementById('upload-video');
 requestAnimationFrame(()=>{input.focus({preventScroll:true});input.scrollIntoView({block:'center',behavior:'instant'});});
}
