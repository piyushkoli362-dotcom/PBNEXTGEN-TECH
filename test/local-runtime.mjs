import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
export const ownerEmail='owner@example.test';
export function runtime(){
 const db=new DatabaseSync(':memory:');
 for(const f of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort()){db.exec(readFileSync('drizzle/'+f,'utf8'))}
 const DB={prepare(sql){const stmt=db.prepare(sql);let params=[];return {bind(...p){params=p;return this},all(){return {results:stmt.all(...params)}},first(){return stmt.get(...params)},run(){return stmt.run(...params)}}}};
 const buckets=new Map();
 const BUCKET={
  async put(k,body,{httpMetadata}){buckets.set(k,{bytes:new Uint8Array(await new Response(body).arrayBuffer()),mime:httpMetadata.contentType})},
  async head(k){const v=buckets.get(k);return v&&{size:v.bytes.length,writeHttpMetadata(headers){headers.set('Content-Type',v.mime)}}},
  async get(k,options){const v=buckets.get(k);const r=options?.range;return v&&{body:r?v.bytes.subarray(r.offset,r.offset+r.length):v.bytes}},
  async delete(k){buckets.delete(k)}
 };
 return {DB,BUCKET,buckets};
}
export async function makeWorker(){
 const source=readFileSync('dist/server/index.js','utf8').replace(/^const OWNER_HASH=.*?;/,'const OWNER_HASH="'+createHash('sha256').update(ownerEmail).digest('hex')+'";');
 return (await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default;
}
