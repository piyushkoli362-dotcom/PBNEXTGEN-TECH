import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const script=readFileSync('public/studio-shortcut.js','utf8');
function harness() {
 let now=0,shown=false;
 const handlers={},urls=[];
 class Element { constructor(editable=false){this.isContentEditable=editable} matches(){return false} }
 const addEventListener=(name,callback)=>handlers[name]=callback;
 runInNewContext(script,{Element,performance:{now:()=>now},window:{addEventListener,location:{assign:url=>urls.push(url)}}, document:{addEventListener,querySelector:()=>shown}});
 return {urls,advance:ms=>{now+=ms},blur:()=>handlers.blur(),showDialog:()=>{shown=true},fire(key,opts={}){
  const state={prevented:false};
  handlers.keydown({key,ctrlKey:true,composedPath:()=>[new Element(opts.editable)],preventDefault:()=>{state.prevented=true},...opts});
  return state.prevented;
 }};
}
test('Ctrl+V is not intercepted; Ctrl+X directly after it opens the actual upload route',()=>{
 const u=harness();
 assert.equal(u.fire('x'),false);
 assert.equal(u.fire('v'),false);
 assert.deepEqual(u.urls,[]);
 u.advance(300);
 assert.equal(u.fire('x'),true);
 assert.deepEqual(u.urls,['/studio?focus=upload']);
 assert.equal(u.fire('x'),false);
});
test('normal editing, inactive windows, stale sequences and open dialogs do not activate the shortcut',()=>{
 const u=harness();
 assert.equal(u.fire('v',{editable:true}),false);
 assert.equal(u.fire('x',{editable:true}),false);
 u.fire('v');u.advance(1201);
 assert.equal(u.fire('x'),false);
 u.fire('v');u.blur();
 assert.equal(u.fire('x'),false);
 u.fire('v');u.showDialog();
 assert.equal(u.fire('x'),false);
 assert.deepEqual(u.urls,[]);
});
