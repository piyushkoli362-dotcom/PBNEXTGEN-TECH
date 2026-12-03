import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { makeWorker, runtime } from './local-runtime.mjs';
const w=await makeWorker(),env=runtime(),port=Number(process.env.PORT||4173);
createServer(async(req,res)=>{
 try{
  const url='http://'+req.headers.host+req.url;
  const body=['GET','HEAD'].includes(req.method)?null:Readable.toWeb(req);
  const r=await w.fetch(new Request(url,{method:req.method,headers:req.headers,body,...(body?{duplex:'half'}:{})}),env);
  res.writeHead(r.status,Object.fromEntries(r.headers));if(!r.body)res.end();else Readable.fromWeb(r.body).pipe(res);
 }catch{res.writeHead(500);res.end('Preview error')}
}).listen(port,'0.0.0.0');
