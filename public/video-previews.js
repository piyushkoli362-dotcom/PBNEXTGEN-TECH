(() => {
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width: 740px)');
 const items=new Map(), net=navigator.connection;
 let paused=false, pending=0;
 const enabled=()=>!paused&&!motion.matches&&!document.hidden&&!net?.saveData&&!['slow-2g','2g'].includes(net?.effectiveType)&&!document.querySelector('dialog[open]');
 function schedule(){if(!pending)pending=requestAnimationFrame(reconcile)}
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  for(const e of entries){const x=items.get(e.target);if(x)x.visible=e.isIntersecting&&e.intersectionRatio>.2}
  schedule();
 },{threshold:[0,.22,.6]}):null;
 function stop(x){
  if(!x.video)return;
  const v=x.video;x.video=null;v.pause();v.removeAttribute('src');v.load();v.remove();
 }
 function start(x){
  if(x.video||x.failed||x.finished)return;
  const v=document.createElement('video');x.video=v;
  v.className='pb-motion-preview';v.setAttribute('aria-hidden','true');v.tabIndex=-1;
  v.muted=true;v.defaultMuted=true;v.playsInline=true;v.loop=x.project.loop;v.preload='none';
  if(x.project.cover)v.poster=x.project.cover;
  v.addEventListener('playing',()=>v.classList.add('is-playing'),{once:true});
  const failed=()=>{
   if(x.video!==v)return;
   if(x.project.preview&&!x.useFull){stop(x);x.useFull=true;schedule()}
   else{x.failed=true;stop(x);schedule()}
  };
  v.addEventListener('error',failed,{once:true});
  v.addEventListener('ended',()=>{x.finished=true;stop(x);schedule()},{once:true});
  // The cover remains visible until frames are actually playing.
  x.host.append(v);
  v.src=!x.useFull&&x.project.preview||x.project.video;
  v.play().catch(()=>{if(x.video===v){x.failed=true;stop(x);schedule()}});
 }
 function reconcile(){
  pending=0;
  const cap=mobile.matches||net?.effectiveType==='3g'||navigator.hardwareConcurrency<=4?1:3;
  const set=[];
  for(const x of items.values()){
   if(!x.host.isConnected){remove(x.host);continue}
   if(x.visible&&x.rank>0&&!x.failed&&!x.finished)set.push(x);
  }
  set.sort((a,b)=>b.rank-a.rank+(b.video?.paused===false?.1:0)-(a.video?.paused===false?.1:0));
  const keep=new Set(enabled()?set.slice(0,cap):[]);
  for(const x of items.values())if(!keep.has(x))stop(x);
  for(const x of keep)start(x);
 }
 function add(host,project,rank=1){
  remove(host);
  if(!project?.video||!project.autoplay)return;
  const item={host,project,rank,visible:false};
  items.set(host,item);observer?.observe(host);
 }
 function remove(host){const x=items.get(host);if(!x)return;observer?.unobserve(host);stop(x);items.delete(host)}
 const toggle=document.getElementById('togglePreviews');
 toggle.addEventListener('click',()=>{paused=!paused;toggle.setAttribute('aria-pressed',String(paused));toggle.textContent=paused?'Play previews':'Pause previews';schedule()});
 for(const q of [motion,mobile,net])q?.addEventListener('change',schedule);
 document.addEventListener('visibilitychange',schedule);
 const dialogs=new MutationObserver(schedule);document.querySelectorAll('dialog').forEach(d=>dialogs.observe(d,{attributes:true,attributeFilter:['open']}));
 window.pbVideos={add,remove,rank(host,rank){const x=items.get(host);if(x&&Math.abs(x.rank-rank)>.1){x.rank=rank;schedule()}}};
})();
