import {readdirSync,readFileSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
const owner=process.env.OWNER_SHA256||'';
if(owner&&!/^[a-f0-9]{64}$/.test(owner))throw new Error('OWNER_SHA256 must be a lowercase SHA-256 hex digest.');
const mime={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',webp:'image/webp'};
const catalog={};
for(const f of readdirSync('public')) {
 const type=mime[f.split('.').at(-1)];
 if(type)catalog['/'+f]=[type,readFileSync('public/'+f).toString('base64')];
}
if(!catalog['/index.html']||!catalog['/studio.html'])throw Error('Missing portfolio pages.');
rmSync('dist',{recursive:true,force:true});mkdirSync('dist/server',{recursive:true});
writeFileSync('dist/server/index.js','const OWNER_HASH='+JSON.stringify(owner)+';\nconst ASSETS='+JSON.stringify(catalog)+';\n'+readFileSync('worker/index.mjs','utf8'));

