(() => {
const cap=40*1024*1024;
const wait=(node,type,ms=5000)=>new Promise((resolve,reject)=>{
 const stop=()=>{clearTimeout(timer);node.removeEventListener(type,ok);node.removeEventListener('error',bad)};
 const ok=()=>{stop();resolve()};const bad=()=>{stop();reject(Error('This browser could not read the video.'))};
 const timer=setTimeout(bad,ms);node.addEventListener(type,ok);node.addEventListener('error',bad);
});
const convert=file=>new Promise((resolve,reject)=>{
 const job=new Worker('/studio-transcode.js');
 const finish=(error,data)=>{clearTimeout(timer);job.terminate();if(error)reject(Error(error));else resolve(new File([data],file.name.replace(/\.[^.]+$/,'')+'.mp4',{type:'video/mp4'}))};
 const timer=setTimeout(()=>finish('Conversion took too long. Export H.264 MP4 at 1080p or 720p and retry.'),240000);
 job.onerror=()=>finish('The converter could not start. Export as H.264 MP4 and retry.');
 job.onmessage=({data})=>finish(data.error,data.bytes);
 job.postMessage(file);
});
async function galleryAssets(video,want){
 const source=URL.createObjectURL(video), element=document.createElement('video');element.muted=true;element.playsInline=true;element.preload='auto';
 let recorder,timer,stream;
 try{
  let frame=wait(element,'loadeddata');element.src=source;await frame;
  const duration=Number.isFinite(element.duration)?element.duration:0;
  if(duration>.6){const seek=wait(element,'seeked');element.currentTime=Math.min(.25,duration/3);await seek}
  const ratio=Math.min(1,640/Math.max(element.videoWidth,element.videoHeight)),canvas=document.createElement('canvas');
  canvas.width=Math.max(2,Math.round(element.videoWidth*ratio/2)*2);canvas.height=Math.max(2,Math.round(element.videoHeight*ratio/2)*2);
  const ctx=canvas.getContext('2d');if(!ctx)return {};
  const draw=()=>ctx.drawImage(element,0,0,canvas.width,canvas.height);draw();
  const cover=want.cover?await new Promise(r=>canvas.toBlob(r,'image/jpeg',.82)):null;
  if(!want.preview||!window.MediaRecorder||!canvas.captureStream)return {cover};
  const type=['video/webm;codecs=vp8','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t));if(!type)return {cover};
  try{
   stream=canvas.captureStream(20);
   recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:450000});
   const chunks=[];
   const output=new Promise(r=>{recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.onstop=()=>r(new Blob(chunks,{type:recorder.mimeType}));recorder.onerror=()=>r(null)});
   await element.play();recorder.start();
   const stop=()=>{if(recorder.state!=='inactive')recorder.stop()};
   element.addEventListener('ended',stop,{once:true});
   const limit=setTimeout(stop,3800);timer=setInterval(draw,50);
   const preview=await output;clearTimeout(limit);
   return {cover,preview:preview?.size&&preview.size<3*1024*1024?preview:null};
  }catch{return {cover}}
 }finally{
  clearInterval(timer);if(recorder&&recorder.state!=='inactive')recorder.stop();stream?.getTracks().forEach(t=>t.stop());
  element.pause();element.removeAttribute('src');element.load();URL.revokeObjectURL(source);
 }
}
window.prepareStudioVideo=async (file,want)=>{
 const head=new Uint8Array(await file.slice(0,12).arrayBuffer());
 const qt=String.fromCharCode(...head.slice(8,12))==='qt  ';
 let video=file,assets;
 if(qt||/\.mov$/i.test(file.name)||file.type==='video/quicktime'){
  want.progress('Converting MOV to browser-ready MP4 on this device. Keep this tab open…');video=await convert(file);
 }else{
  want.progress('Checking playback and preparing your gallery media…');
  try{assets=await galleryAssets(video,want)}catch{
   want.progress('Converting this video to browser-ready MP4 on this device…');video=await convert(file);
  }
 }
 if(video.size>cap)throw Error('The converted video exceeds 40 MB. Export a shorter or more compressed MP4 and retry.');
 if(!assets){want.progress('Preparing the thumbnail and lightweight preview…');try{assets=await galleryAssets(video,want)}catch{assets={}}}
 return {video,...assets};
};
})();
