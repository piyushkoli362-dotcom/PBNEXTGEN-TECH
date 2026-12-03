const LIMIT=1024*1024, NO_CACHE="private, no-store";
const emailFor=s=>(s||"").trim().toLowerCase();
// Identity headers are only trusted when verified and injected by ChatGPT Sites.
const owner=async (r)=>{if(!OWNER_HASH)return false;const e=emailFor(r.headers.get("oai-authenticated-user-email"));if(!e||!r.headers.get("oai-authenticated-user-id"))return false;const h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(e))),b=>b.toString(16).padStart(2,'0')).join('');return h===OWNER_HASH};
const headers={"X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin-when-cross-origin","Cache-Control":NO_CACHE};
const json=(x,status=200)=>Response.json(x,{status,headers});
const err=(error,status)=>json({error},status);
const safeKey=/^[a-f0-9-]{36}$/i;
const externalLink=value=>{if(!value)return '';try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}};
const locations=['hero','sphere','work','footer','showcase'];
function detailsFor(p){try{return JSON.parse(p?.details||'{}')||{}}catch{return {}}}
function view(p){const d=detailsFor(p);const root='/media/'+p.id+'/';return {id:p.id,title:p.title,category:p.category,description:p.description,kind:p.kind,status:p.status,showreel:!!p.showreel,embed:p.embed||'',video:p.video_key?root+'video?v='+encodeURIComponent(p.updated_at):'',cover:p.cover_key?root+'cover?v='+encodeURIComponent(p.updated_at):'',preview:d.previewKey?root+'preview?v='+encodeURIComponent(p.updated_at):'',locations:d.locations??locations.filter(x=>x!=='footer'&&(x!=='sphere'||p.sphere!==0)),autoplay:d.autoplay!==false,loop:d.loop!==false,updatedAt:p.updated_at,image:p.image_key?root+'image?v='+encodeURIComponent(p.updated_at):'',client:d.client||'',tags:d.tags||'',tools:d.tools||'',outcomes:d.outcomes||'',external:d.external||'',featured:!!p.featured,sortOrder:p.sort_order??100,sphere:p.sphere!==0}}
function link(raw){
if(!raw)return '';let u;try{u=new URL(raw)}catch{return null}
if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
const host=u.hostname.toLowerCase(), parts=u.pathname.split('/').filter(Boolean);
if(['youtube.com','www.youtube.com','m.youtube.com','youtu.be','www.youtube-nocookie.com'].includes(host)){
const id=host==='youtu.be'?parts[0]:u.searchParams.get('v')||(['shorts','embed','live'].includes(parts[0])?parts[1]:'');
return /^[\w-]{11}$/.test(id||'')?'https://www.youtube-nocookie.com/embed/'+id:null;
}
if(['vimeo.com','www.vimeo.com','player.vimeo.com'].includes(host)){
const id=parts[0]==='video'?parts[1]:parts[0],token=u.searchParams.get('h')||(parts[0]==='video'?parts[2]:parts[1]);
return /^\d{5,14}$/.test(id||'')?'https://player.vimeo.com/video/'+id+(/^[\w-]{4,32}$/.test(token||'')?'?h='+token:''):null;
}
return null;
}
async function fileKind(f,video){
const a=new Uint8Array(await f.slice(0,16).arrayBuffer()),t=(start,end)=>String.fromCharCode(...a.slice(start,end));
if(video){if(t(4,8)==='ftyp'&&t(8,12)!=='qt  ')return 'video/mp4';if(a[0]===26&&a[1]===69&&a[2]===223&&a[3]===163)return 'video/webm'}
else{if(a[0]===255&&a[1]===216&&a[2]===255)return 'image/jpeg';if(a[0]===137&&t(1,4)==='PNG'&&a[4]===13&&a[5]===10)return 'image/png';if(t(0,4)==='RIFF'&&t(8,12)==='WEBP')return 'image/webp'}
return null;
}
const mediaFile=(form,key)=>{const v=form.get(key);return v&&typeof v==='object'&&v.size>0?v:null};
const field=(form,key)=>{const v=form.get(key);return typeof v==='string'?v.trim():''};
async function write(r,env,id){
if(!await owner(r))return err('Owner access required.',403);
const u=new URL(r.url), origin=r.headers.get('origin');if(origin!==u.origin)return err('Use the Studio on this website to save.',403);
if(!r.headers.get('content-type')?.startsWith('multipart/form-data;'))return err('Invalid form format.',415);
const len=Number(r.headers.get('content-length')||0);if(!Number.isFinite(len)||len<0||len>52*LIMIT)return err('File total is too large.',413);
let form;try{
let incoming=r;if(!len&&r.body){let n=0;const bounded=r.body.pipeThrough(new TransformStream({transform(chunk,c){n+=chunk.byteLength;if(n>52*LIMIT)throw new Error('request too large');c.enqueue(chunk)}}));incoming=new Response(bounded,{headers:{'content-type':r.headers.get('content-type')}})}form=await incoming.formData()
}catch{return err('Upload could not be read. Keep the combined files below 52 MB.',400)}
const title=field(form,'title'),category=field(form,'category'),description=field(form,'description');
const status=field(form,'status'),kind=field(form,'kind'),showreel=field(form,'showreel')==='on'?1:0;
if(!title||title.length>72||!category||category.length>42||!description||description.length>3200)return err('Add a title, category and description within their limits.',400);
if(!['draft','published'].includes(status)||!['project','in-house','concept'].includes(kind))return err('Choose a valid project type and visibility.',400);
const v=mediaFile(form,'video'),c=mediaFile(form,'cover'),image=mediaFile(form,'image'),preview=mediaFile(form,'preview'),raw=field(form,'embed'),embed=link(raw);
if(raw&&!embed)return err('Use a shareable HTTPS YouTube or Vimeo video link.',400);
if(v&&embed)return err('Choose either a video upload or a video link.',400);
if(v&&v.size>40*LIMIT||c&&c.size>4*LIMIT)return err('Max 40 MB per video and 4 MB per image.',413);
const details={client:field(form,'client'),tags:field(form,'tags'),tools:field(form,'tools'),outcomes:field(form,'outcomes'),external:externalLink(field(form,'external'))};
if(details.external===null||Object.values(details).some(x=>x.length>350))return err('Use a valid HTTPS project link and keep optional details within their limits.',400);
const orderText=field(form,'sortOrder')||'100',sortOrder=Number(orderText),featured=field(form,'featured')==='on'?1:0,sphere=field(form,'hideSphere')==='on'?0:1;
if(!/^\d{1,3}$/.test(orderText))return err('Project order must be a whole number from 0 to 999.',400);
if(image&&image.size>4*LIMIT)return err('Max 4 MB per project image.',413);
const im=image?await fileKind(image,false):null;if(image&&!im)return err('Use JPG, PNG or WebP for project images.',415);
if(preview&&(!v||preview.size>3*LIMIT))return err('A video preview must accompany its upload and be under 3 MB.',413);
const vm=v?await fileKind(v,true):null,cm=c?await fileKind(c,false):null,pm=preview?await fileKind(preview,true):null;if(v&&!vm||c&&!cm||preview&&!pm)return err('Use MP4/WebM for video or JPG/PNG/WebP for thumbnails.',415);
const previous=id?await env.DB.prepare('SELECT * FROM projects WHERE id=?').bind(id).first():null;
if(id&&!previous)return err('Project not found.',404);
if(!id){const result=await env.DB.prepare('SELECT COUNT(*) AS count FROM projects').first();if(result.count>=36)return err('This Studio supports up to 36 saved projects.',409)}
const key=id||crypto.randomUUID(), rev=crypto.randomUUID(), nextVideo=v?key+'/'+rev+'/video':embed||field(form,'removeVideo')==='on'?null:previous?.video_key||null,nextCover=c?key+'/'+rev+'/cover':field(form,'removeCover')==='on'?null:previous?.cover_key||null;
const nextImage=image?key+'/'+rev+'/image':field(form,'removeImage')==='on'?null:previous?.image_key||null;
const nextEmbed=v||field(form,'removeVideo')==='on'&&!embed?'':embed||previous?.embed||'';
if(showreel&&!nextVideo&&!nextEmbed)return err('A showreel needs a video upload or link.',400);
const prior=detailsFor(previous);
const explicit=field(form,'mediaSettings')==='1';
const requested=form.getAll('locations');
if(explicit&&requested.some(x=>!locations.includes(x)))return err('Choose valid display locations.',400);
if(explicit){details.locations=locations.filter(x=>requested.includes(x)&&(x!=='sphere'||sphere));details.autoplay=field(form,'autoplay')==='on';details.loop=field(form,'loop')==='on';}
else for(const x of ['locations','autoplay','loop'])if(prior[x]!==undefined)details[x]=prior[x];
const nextPreview=preview?key+'/'+rev+'/preview':nextVideo&&!v?prior.previewKey||null:null;
if(nextPreview)details.previewKey=nextPreview;
const created=previous?.created_at||new Date().toISOString(), updated=new Date().toISOString(),createdKeys=[];
try{
if(v){await env.BUCKET.put(nextVideo,v.stream(),{httpMetadata:{contentType:vm}});createdKeys.push(nextVideo)}
if(preview){await env.BUCKET.put(nextPreview,preview.stream(),{httpMetadata:{contentType:pm}});createdKeys.push(nextPreview)}
if(c){await env.BUCKET.put(nextCover,c.stream(),{httpMetadata:{contentType:cm}});createdKeys.push(nextCover)}
if(image){await env.BUCKET.put(nextImage,image.stream(),{httpMetadata:{contentType:im}});createdKeys.push(nextImage)}
await env.DB.prepare('INSERT INTO projects (id,title,category,description,kind,status,showreel,embed,video_key,cover_key,created_at,updated_at,details,image_key,featured,sort_order,sphere) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,category=excluded.category,description=excluded.description,kind=excluded.kind,status=excluded.status,showreel=excluded.showreel,embed=excluded.embed,video_key=excluded.video_key,cover_key=excluded.cover_key,updated_at=excluded.updated_at,details=excluded.details,image_key=excluded.image_key,featured=excluded.featured,sort_order=excluded.sort_order,sphere=excluded.sphere').bind(key,title,category,description,kind,status,showreel,nextEmbed,nextVideo,nextCover,created,updated,JSON.stringify(details),nextImage,featured,sortOrder,sphere).run();
}catch(e){await Promise.allSettled(createdKeys.map(k=>env.BUCKET.delete(k)));throw e}
const old=[prior.previewKey!==nextPreview?prior.previewKey:null,previous?.image_key!==nextImage?previous?.image_key:null,previous?.cover_key!==nextCover?previous?.cover_key:null,previous?.video_key!==nextVideo?previous?.video_key:null].filter(Boolean);await Promise.allSettled(old.map(k=>env.BUCKET.delete(k)));
return json({project:view({id:key,title,category,description,kind,status,showreel,embed:nextEmbed,video_key:nextVideo,cover_key:nextCover,image_key:nextImage,details:JSON.stringify(details),featured,sort_order:sortOrder,sphere,updated_at:updated})},id?200:201);
}
function rangeFor(input,len){
if(!input)return null;const m=/^bytes=(\d*)-(\d*)$/.exec(input);if(!m||!m[1]&&!m[2])return false;
const start=m[1]?Number(m[1]):Math.max(0,len-Number(m[2])),end=m[1]&&m[2]?Math.min(len-1,Number(m[2])):len-1;
if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=len||start>end)return false;return {start,end};
}
async function serveMedia(r,env,id,type){
const row=await env.DB.prepare('SELECT * FROM projects WHERE id=?').bind(id).first();if(!row||row.status!=='published'&&!await owner(r))return err('Not found.',404);
const key=type==='video'?row.video_key:type==='preview'?detailsFor(row).previewKey:type==='image'?row.image_key:row.cover_key;if(!key)return err('Not found.',404);
const info=await env.BUCKET.head(key);if(!info)return err('Not found.',404);
const h=new Headers(headers);info.writeHttpMetadata(h);h.set('Accept-Ranges','bytes');
const range=rangeFor(r.headers.get('range'),info.size);if(range===false){h.set('Content-Range','bytes */'+info.size);return new Response(null,{status:416,headers:h})}
const span=range?{offset:range.start,length:range.end-range.start+1}:null;
if(range)h.set('Content-Range','bytes '+range.start+'-'+range.end+'/'+info.size);
h.set('Content-Length',String(span?.length??info.size));
const data=r.method==='HEAD'?null:await env.BUCKET.get(key,span?{range:span}:undefined);if(r.method!=='HEAD'&&!data)return err('Not found.',404);
return new Response(data?.body||null,{status:range?206:200,headers:h});
}
async function submitEnquiry(r,env,u){
 const len=Number(r.headers.get('content-length')||0);
 if(r.headers.get('origin')!==u.origin)return err('Open the contact form on this website.',403);
 if(!r.headers.get('content-type')?.startsWith('application/json'))return err('Invalid form format.',415);
 if(len>10000||!Number.isSafeInteger(len))return err('The brief is too long.',413);
 let value;
 try{
   let n=0;const stream=r.body.pipeThrough(new TransformStream({transform(bytes,c){n+=bytes.byteLength;if(n>10000)throw Error('too large');c.enqueue(bytes)}}));
   value=await new Response(stream).json();
 }catch{return err('The brief could not be read.',400)}
 if(!value||typeof value!=='object')return err('Enter your name, reply email and brief.',400);
 const read=(key)=>typeof value[key]==='string'?value[key].trim():'';
 const sender=read('name'),email=read('email').toLowerCase(),brief=read('brief');
 if(read('website'))return json({received:true},201);
 if(sender.length<2||sender.length>100||email.length>200||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||brief.length<20||brief.length>3200)return err('Enter your name, a valid reply email and a short brief.',400);
 const since=new Date(Date.now()-60*60e3).toISOString();
 const limits=await env.DB.prepare('SELECT COUNT(*) AS total, SUM(email=?) AS sender_total FROM enquiries WHERE created_at>?').bind(email,since).first();
 if(limits.total>=60||limits.sender_total>=5)return err('Please wait before sending another brief.',429);
 await env.DB.prepare('INSERT INTO enquiries (id,sender,email,brief,created_at) VALUES (?,?,?,?,?)').bind(crypto.randomUUID(),sender,email,brief,new Date().toISOString()).run();
 return json({received:true},201);
}
function studioGate(request,signedIn){
 const status=signedIn?403:200;
 const title=signedIn?'This account does not own the site':'Sign in to Portfolio Studio';
 const text=signedIn?'Sign out of this site and sign back in with the ChatGPT account that owns The Edit Suite.':'Use the ChatGPT account that owns The Edit Suite. Only the owner can upload projects and view enquiries.';
 const requested=new URL(request.url).searchParams.get('focus');
 const returnTo=encodeURIComponent(requested==='upload'?'/studio?focus=upload':'/studio');
 const action=(signedIn?'/signout-with-chatgpt':'/signin-with-chatgpt')+'?return_to='+returnTo;
 const actionName=signedIn?'Switch account':'Sign in with ChatGPT';
 return new Response(request.method==='HEAD'?null:'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><link rel="stylesheet" href="/studio.css"><title>Portfolio Studio | The Edit Suite</title></head><body><header><a href="/">THE EDIT SUITE</a><span>OWNER WORKSPACE</span></header><main><div class="intro"><p class="label">PB NEXT-GEN TECHNOLOGY</p><h1>'+title+'</h1><p>'+text+'</p><p><a class="main" target="_top" href="'+action+'">'+actionName+'</a></p></div></main></body></html>',{status,headers:{...headers,'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex, nofollow'}});
}
export default {async fetch(r,env){
try{
const u=new URL(r.url),p=u.pathname,m=r.method;
if(p==='/studio'||p==='/studio/'){if(m!=='GET'&&m!=='HEAD')return err('Method not allowed.',405);if(!await owner(r))return studioGate(r,!!r.headers.get('oai-authenticated-user-id'));return asset(r,'/studio.html')}
if(p==='/api/contact'&&m==='POST')return await submitEnquiry(r,env,u);
if(p==='/api/studio/enquiries'&&m==='GET'){
 if(!await owner(r))return err('Owner access required.',403);
 const rows=await env.DB.prepare('SELECT id,sender,email,brief,created_at FROM enquiries ORDER BY created_at DESC LIMIT 50').all();
 return json({enquiries:rows.results});
}
if(p==='/api/projects'&&m==='GET'){const rows=await env.DB.prepare("SELECT * FROM projects WHERE status='published' ORDER BY featured DESC, sort_order ASC, updated_at DESC LIMIT 36").all();return json({projects:rows.results.map(view)})}
if(p==='/api/studio/projects'){if(m==='POST')return await write(r,env,null);if(m==='GET'){if(!await owner(r))return err('Owner access required.',403);const rows=await env.DB.prepare("SELECT * FROM projects ORDER BY featured DESC, sort_order ASC, updated_at DESC LIMIT 36").all();return json({projects:rows.results.map(view)})}return err('Method not allowed.',405)}
const update=/^\/api\/studio\/projects\/([^/]+)$/.exec(p);if(update&&m==='POST'&&safeKey.test(update[1]))return await write(r,env,update[1]);
if(update&&m==='DELETE'&&safeKey.test(update[1])){
 if(!await owner(r)||r.headers.get('origin')!==u.origin)return err('Owner access required.',403);
 const id=update[1],data=await env.DB.prepare('SELECT * FROM projects WHERE id=?').bind(id).first();if(!data)return err('Project not found.',404);
 await env.DB.prepare('DELETE FROM projects WHERE id=?').bind(id).run();
 await Promise.allSettled([data.cover_key,data.video_key,data.image_key,detailsFor(data).previewKey].filter(Boolean).map(k=>env.BUCKET.delete(k)));
 return json({deleted:true});
}
const media=/^\/media\/([^/]+)\/(video|preview|cover|image)$/.exec(p);if(media&&['GET','HEAD'].includes(m)&&safeKey.test(media[1]))return await serveMedia(r,env,media[1],media[2]);
if(p==='/studio.html')return err('Not found.',404);
if(m!=='GET'&&m!=='HEAD')return err('Method not allowed.',405);
return asset(r,p==='/'?'/index.html':p);
}catch(e){console.error('studio request failed',e?.name,e?.message);return err('The Studio could not complete that request. Try again.',500)}
}};
function asset(req,p){if(!Object.hasOwn(ASSETS,p))return err('Not found.',404);const a=ASSETS[p];return new Response(req.method==='HEAD'?null:Uint8Array.from(atob(a[1]),c=>c.charCodeAt(0)),{headers:{...headers,'Content-Type':a[0]}})}

