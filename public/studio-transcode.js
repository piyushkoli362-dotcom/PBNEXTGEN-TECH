// The engine assets are pinned and integrity checked. Source footage is processed in this Worker, not uploaded to the CDN.
const base='https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/';
const checks={
 'ffmpeg-core.js':'b266ab5b952555881dd6310663986994a182acb2b7ff25cf10a25f7a37ac2b21',
 'ffmpeg-core.wasm':'9f57947a5bd530d8f00c5b3f2cb2a3492faa7e5d823315342d6a8656d0a6b7b7'
};
async function asset(name,type){
 const r=await fetch(base+name,{credentials:'omit',integrity:'sha256-'+btoa(checks[name].match(/../g).map(x=>String.fromCharCode(parseInt(x,16))).join(''))});
 if(!r.ok)throw Error('Converter asset not available');
 return URL.createObjectURL(new Blob([await r.arrayBuffer()],{type}));
}
self.onmessage=async({data:file})=>{
 let script,wasm,core;
 try{
  [script,wasm]=await Promise.all([asset('ffmpeg-core.js','text/javascript'),asset('ffmpeg-core.wasm','application/wasm')]);
  importScripts(script);
  core=await self.createFFmpegCore({mainScriptUrlOrBlob:script+'#'+btoa(JSON.stringify({wasmURL:wasm}))});
  core.FS.writeFile('input',new Uint8Array(await file.arrayBuffer()));
  const result=core.exec('-i','input','-map','0:v:0','-map','0:a:0?','-vf','scale=1280:1280:force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1','-c:v','libx264','-preset','ultrafast','-crf','25','-pix_fmt','yuv420p','-threads','1','-c:a','aac','-b:a','96k','-movflags','+faststart','output.mp4');
  if(result!==0)throw Error('Unsupported video');
  const bytes=core.FS.readFile('output.mp4');
  if(!bytes.length)throw Error('No output');
  self.postMessage({bytes},[bytes.buffer]);
 }catch{self.postMessage({error:'This video could not be converted on this device. Export as H.264 MP4 and try again.'})}
 finally{if(script)URL.revokeObjectURL(script);if(wasm)URL.revokeObjectURL(wasm)}
};
