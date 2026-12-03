(() => {
  const byId = id => document.getElementById(id);
  const space = byId('universeSpace'), globe = byId('universeGlobe'), dialog = byId('universePreview');
  const media = byId('uPreviewMedia'), status = byId('universeFocus'), count = byId('universeCount');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const is3D = CSS.supports('transform-style', 'preserve-3d') && CSS.supports('perspective', '900px');
  const concepts = window.pbOrbitConcepts || [], modulo = (a,b) => (a%b+b)%b;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v)), nearest = (angle,base) => base+modulo(angle-base+180,360)-180;
  const colors=['#314b74','#5a375a','#775347','#2e695d'];
  const escapeSvg=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function placeholder(name,index){
    return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 185"><defs><linearGradient id="l"><stop stop-color="#e3ebff"/><stop offset="1" stop-color="#839bce" stop-opacity=".2"/></linearGradient></defs><path fill="'+colors[index%4]+'" d="M0 0h300v185H0z"/><g transform="rotate('+((index%7-3)*9)+' 180 84)" fill="none" stroke="url(#l)"><ellipse cx="180" cy="84" rx="66" ry="36" stroke-width="2"/><ellipse cx="180" cy="84" rx="91" ry="60"/><ellipse cx="180" cy="84" rx="24" ry="73"/><path d="M104 84h152m-76-70v140"/></g><path d="M14 14h272v157H14z" fill="none" stroke="white" opacity=".24"/><text x="24" y="35" fill="#e0e8ff" font-size="9" font-family="monospace" letter-spacing="2">PB / STUDIO</text><text x="24" y="153" fill="white" font-size="14" font-family="Arial">'+escapeSvg(name.slice(0,29))+'</text></svg>');
  }
  let entries=[], tiles=[], selected=0, zooming=false, ready=true, paused=false, visible=false, flat=false, request=0, last=0;
  let yaw=12,pitch=-8,wantYaw=12,wantPitch=-8,scale=1,wantScale=1, presentYaw=12,presentPitch=-8, mx=0,my=0;
  let pointer=null,settle=0,blockClick=0,prior=null,previousFocus=null,openTimer=0;
  let seedSignature='',deferredCatalog=null;
  function seed(rows){
    const available=rows.filter(p=>p.sphere!==false&&pbCatalog.has(p,'sphere'));
    const sig=JSON.stringify(available.map(p=>[p.id,p.updatedAt]));
    if(sig===seedSignature)return;
    if(dialog.open||zooming){deferredCatalog=rows;if(entries[selected]?.record&&!available.some(p=>p.id===entries[selected].record.id)){if(dialog.open)dialog.close();else restore()}return}
    const key=entries[selected]?.record?.id||entries[selected]?.title;
    seedSignature=sig;tiles.forEach(pbVideos.remove);globe.querySelectorAll('.u-tile').forEach(x=>x.remove());tiles=[];
    const records=available.slice(0,36).map((p,i)=>({title:p.title,category:(p.kind==='concept'?'Concept project · ':'')+p.category,body:p.description,image:p.cover||placeholder(p.title,i),record:p}));
    const studies=concepts.map(p=>({title:p.title,category:p.type,body:p.body,image:p.image,concept:p}));
    const originals=[...records,...(records.length<24?studies:[])];
    if(!originals.length)return;
    const n=originals.length;
    // Supplement a sparse catalogue with labeled visual studies, never extra client projects.
    const extra=Array.from({length:Math.max(0,28-n)},(_,i)=>{
      const src=studies[i%studies.length]||originals[i%n];return {title:src.title,category:'Concept visual study',body:'An alternate color and composition study for '+src.title+'. This is not client work.',image:placeholder(src.title,i+6),study:true};
    });
    entries=[...originals,...extra].slice(0,36);
    const slices=entries.length<=28?[4,6,8,6,4]:[5,8,10,8,5];
    const ys=[-57,-29,0,29,57]; const ringSlots=[];
    slices.forEach((n,r)=>{for(let i=0;i<n;i++)ringSlots.push({lat:ys[r],lon:360*i/n+(r%2?180/n:0)+(r-2)*8});});
    // Begin with the strongest project at the front of the middle ring.
    ringSlots.sort((a,b)=>Math.abs(a.lat)+Math.abs(nearest(a.lon,0))*.18-Math.abs(b.lat)-Math.abs(nearest(b.lon,0))*.18);
    for(const [i,p] of entries.entries()){
      Object.assign(p,ringSlots[i]);const tile=document.createElement('button');
      tile.type='button';tile.className='u-tile';tile.setAttribute('aria-label',p.title+', '+p.category);tile.dataset.index=i;
      tile.style.setProperty('--lon',p.lon+'deg');tile.style.setProperty('--lat',p.lat+'deg');
      tile.style.setProperty('--size',(i%4===0?1.1:i%4===2?.9:1));tile.style.setProperty('--ratio',i%8===2?.88:i%5===0?1.78:1.52);
      const img=new Image();img.alt='';img.draggable=false;img.decoding='async';img.loading=i<12?'eager':'lazy';img.src=p.image;
      img.onerror=()=>{img.onerror=null;img.src=placeholder(p.title,i)};
      const label=document.createElement('span');label.textContent=p.title+(p.study?' / Study':'');tile.append(img,label);globe.append(tile);pbVideos.add(tile,p.record,0);
      tile.addEventListener('click',()=>{if(performance.now()>blockClick)open(i,tile)});
      tile.addEventListener('focus',()=>{if(!zooming&&!dialog.open&&performance.now()>blockClick)setSelected(i,true)});
      tiles.push(tile);
    }
    globe.parentElement.classList.add('is-ready');
    mode();setSelected(Math.max(0,entries.findIndex(p=>(p.record?.id||p.title)===key)),false);size();wake();
  }
  function mode(){
    flat=preference.matches||!is3D;space.classList.toggle('u-flat',flat);
    byId('uPause').hidden=flat;byId('uReset').hidden=flat;
    tiles.forEach(b=>{b.tabIndex=0;pbVideos.rank(b,flat?3:0)});if(flat){scale=wantScale=1;globe.style.transform='';}
    wake();
  }
  function size(){
    const radius=Math.max(90,Math.min(space.clientWidth*.34,space.clientHeight*.323,202));
    const width=radius* .67;
    space.style.setProperty('--radius',radius+'px');
    tiles.forEach(b=>{const w=width*Number(b.style.getPropertyValue('--size'));b.style.setProperty('--tile',w+'px');b.style.setProperty('--tile-h',w/Number(b.style.getPropertyValue('--ratio'))+'px')});
    wake();
  }
  function setSelected(i,aim){
    selected=modulo(i,entries.length);const p=entries[selected];
    status.textContent=p.title;count.textContent=p.category+' / '+(selected+1)+' of '+entries.length;
    tiles.forEach((b,k)=>b.setAttribute('aria-current',String(k===selected)));
    if(aim){
      settle=performance.now()+2800;
      if(flat)globe.scrollTo({left:tiles[selected].offsetLeft-10,behavior:'auto'});
      else{wantYaw=nearest(-p.lon,yaw);wantPitch=-p.lat;}
    }
    wake();
  }
  function wake(){if(!request&&!flat&&visible)request=requestAnimationFrame(draw)}
  function draw(now){
    request=0;if(!visible||flat||!entries.length)return;
    const dt=Math.min(35,now-(last||now-16));last=now;
    if(!paused&&!pointer&&!zooming&&!dialog.open&&now>settle&&!document.hidden)wantYaw+=dt*.0105;
    const k=1-Math.pow(.91,dt/16);
    yaw+=(wantYaw-yaw)*k;pitch+=(wantPitch-pitch)*k;scale+=(wantScale-scale)*k;
    presentYaw=yaw+(!zooming?mx*4:0);presentPitch=pitch+(!zooming?my*3:0);
    globe.style.transform='scale('+scale.toFixed(3)+') rotateX('+presentPitch.toFixed(2)+'deg) rotateY('+presentYaw.toFixed(2)+'deg)';
    const rad=Math.PI/180,cos=Math.cos(presentPitch*rad),sin=Math.sin(presentPitch*rad);
    entries.forEach((p,i)=>{
      const lat=p.lat*rad;
      const depth=Math.cos(lat)*Math.cos((p.lon+presentYaw)*rad)*cos-Math.sin(lat)*sin;
      pbVideos.rank(tiles[i],visible&&!zooming&&depth>.42?2+depth*2+(i===selected?.45:0):0);
    });
    space.style.setProperty('--ux',mx*17+'px');space.style.setProperty('--uy',my*12+'px');space.style.setProperty('--ur',mx*5+'deg');
    if(!paused&&!pointer&&!zooming&&!dialog.open)wake();
    else if(Math.abs(wantYaw-yaw)+Math.abs(wantPitch-pitch)+Math.abs(wantScale-scale)>.01)wake();
  }
  function restore(){
    clearTimeout(openTimer);zooming=false;wantScale=1;space.classList.remove('is-zooming');
    tiles.forEach(b=>b.classList.remove('u-chosen')); if(prior){wantYaw=prior.yaw;wantPitch=prior.pitch;}
    settle=performance.now()+3200;
    const focus=previousFocus;prior=previousFocus=null;if(focus?.isConnected){blockClick=performance.now()+100;focus.focus({preventScroll:true})}
    if(deferredCatalog){const data=deferredCatalog;deferredCatalog=null;seed(data)}
    wake();
  }
  function fill(){
    const p=entries[selected],r=p.record;
    byId('uPreviewTitle').textContent=p.title;byId('uPreviewCategory').textContent=p.category;byId('uPreviewBody').textContent=p.body;
    const fields=[r?.client&&'Client: '+r.client,r?.tools&&'Tools: '+r.tools,r?.tags&&'Tags: '+r.tags,r?.outcomes&&'Outcome: '+r.outcomes].filter(Boolean);
    byId('uPreviewDetails').textContent=fields.join(' · ');
    const link=byId('uPreviewLink');link.hidden=!r?.external;if(r?.external)link.href=r.external;else link.removeAttribute('href');
    media.replaceChildren();
    if(r?.video&&pbCatalog.has(r,'showcase')){const v=document.createElement('video');v.controls=true;v.loop=r.loop;v.playsInline=true;v.preload='metadata';v.src=r.video;if(r.cover)v.poster=r.cover;media.append(v)}
    else if(r?.embed&&pbCatalog.has(r,'showcase')){const f=document.createElement('iframe');f.src=r.embed;f.title=p.title+' video';f.allow='encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';media.append(f)}
    else{const img=new Image();img.src=p.image;img.alt=p.title+' preview';media.append(img)}
    if(r?.image){const extra=new Image();extra.src=r.image;extra.alt=p.title+' additional project image';extra.loading='lazy';media.append(extra)}
  }
  function open(i,source){
    if(zooming||dialog.open||!entries.length)return;
    previousFocus=source;prior={yaw,pitch};zooming=true;setSelected(i,true);
    tiles[selected].classList.add('u-chosen');space.classList.add('is-zooming');wantScale=1.37;wake();
    const show=()=>{fill();dialog.showModal()};
    if(flat)show();else openTimer=setTimeout(show,780);
  }
  const next=i=>{if(entries.length&&!zooming){setSelected(selected+i,true);wake()}};
  function setPause(value){paused=value;byId('uPause').setAttribute('aria-pressed',String(paused));byId('uPause').textContent=paused?'Play':'Pause';wake()}
  byId('uPrev').onclick=()=>next(-1);byId('uNext').onclick=()=>next(1);byId('uPause').onclick=()=>setPause(!paused);
  byId('uReset').onclick=()=>{if(zooming)return;wantYaw=nearest(12,yaw);wantPitch=-8;settle=performance.now()+2600;setSelected(0,false);wake()};
  byId('universeOpen').onclick=e=>open(selected,e.currentTarget);
  for(const n of [-1,1])byId(n<0?'uProjectPrev':'uProjectNext').onclick=()=>{tiles[selected].classList.remove('u-chosen');setSelected(selected+n,true);tiles[selected].classList.add('u-chosen');fill()};
  dialog.addEventListener('close',()=>{media.replaceChildren();restore()});
  space.addEventListener('keydown',e=>{
    if(zooming)return;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)){
      e.preventDefault();
      if(e.key==='Home')byId('uReset').click();
      else if(e.key==='ArrowUp'||e.key==='ArrowDown'){if(flat)next(e.key==='ArrowUp'?-1:1);else{wantPitch=clamp(wantPitch+(e.key==='ArrowUp'?24:-24),-70,70);settle=performance.now()+2600;wake()}}
      else next(e.key==='ArrowLeft'?-1:1);
    }else if(e.key==='Enter'&&e.target===space)open(selected,space);
  });
  space.addEventListener('pointerdown',e=>{
    if(flat||zooming||!e.isPrimary||e.button!==0)return;
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,a:wantYaw,b:wantPitch,t:performance.now(),lastX:e.clientX,lastY:e.clientY,vx:0,vy:0,moved:false};
  });
  space.addEventListener('pointermove',e=>{
    const rect=space.getBoundingClientRect();
    if(e.pointerType!=='touch'){mx=clamp((e.clientX-rect.left)/rect.width-.5,-.5,.5);my=clamp((e.clientY-rect.top)/rect.height-.5,-.5,.5);}
    if(pointer?.id===e.pointerId){
      const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
      if(!pointer.moved&&e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx)+8){pointer=null;return}
      if(!pointer.moved&&Math.hypot(dx,dy)>7){pointer.moved=true;space.classList.add('u-dragging');space.setPointerCapture(e.pointerId);}
      if(pointer.moved){
        const t=performance.now(),delta=Math.max(10,t-pointer.t);
        pointer.vx=(e.clientX-pointer.lastX)/delta;pointer.vy=(e.clientY-pointer.lastY)/delta;
        pointer.t=t;pointer.lastX=e.clientX;pointer.lastY=e.clientY;
        wantYaw=pointer.a+dx*.43;wantPitch=clamp(pointer.b-dy*.34,-70,70);blockClick=t+350;
      }
    }
    wake();
  });
  function end(e){
    if(pointer?.id!==e.pointerId)return;
    if(pointer.moved){
      if(e.type==='pointerup'&&performance.now()-pointer.t<125){wantYaw+=clamp(pointer.vx,-2.5,2.5)*27;wantPitch=clamp(wantPitch-clamp(pointer.vy,-2,2)*17,-70,70)}
      blockClick=performance.now()+320;settle=performance.now()+2800;
    }
    pointer=null;space.classList.remove('u-dragging');wake();
  }
  space.addEventListener('pointerleave',()=>{mx=my=0;wake()});
  addEventListener('pointerup',end);addEventListener('pointercancel',end);
  addEventListener('resize',size,{passive:true});preference.addEventListener('change',mode);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=0;wake()}});
  if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{
    visible=e.isIntersecting;if(visible){last=0;space.closest('.universe').querySelector('.u-header').classList.add('u-reveal');wake()}
  },{rootMargin:'20px'}).observe(space);
  else visible=true;
  const catalog=window.portfolioProjects||Promise.resolve([]);
  catalog.then(rows=>{if(ready){ready=false;seed(rows)}}).catch(()=>{if(ready){ready=false;seed([])}});
  pbCatalog.subscribe(rows=>{ready=false;seed(rows)});
})();
