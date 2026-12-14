import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../zaixianyasuo.cn/public/app.js', import.meta.url), 'utf8');
new vm.Script(source);
function section(start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from);
  assert.ok(from >= 0 && to > from, 'Could not locate the production handler');
  return source.slice(from, to);
}
const deletion = section('  async function deleteImagesByIds', '  async function pollOnce');
const clear = section('  if (els.btnClear)', '  if (els.btnSelectPreview)');
const worker = section('        await runPool(newTasks', '\n      }catch(e){');
function fixture({confirm=true, server=false}={}) {
  let requests = [];
  let handlers = {};
  const images = [1,2,3].map(id => ({id, filename: id+'.png', file:{name:id+'.png'}}));
  const tasks = images.flatMap(i => [0,1].map(j => ({id:i.id*10+j, image_id:i.id, status:1, _blob:{}})));
  const state = {token:server?'test-token':'', images:[...images], tasks:[...tasks], selectedImg:new Set()};
  const local = {images:new Map(images.map(x=>[x.id,x])),tasks:new Map(tasks.map(x=>[x.id,x]))};
  const button = id => ({addEventListener(_,fn){handlers[id]=fn;}});
  const context = vm.createContext({
    state,local,els:{btnDelAll:button('all'),btnDelSelected:button('selected'),btnClear:button('clear')},
    escapeHtml:s=>s,showConfirm:async()=>confirm,useServer:()=>server,renderImages(){},renderTasks(){},msg(){},
    api:async(path,options)=>{requests.push([path,options.method]);return {deleted:1};},
    ensurePolling(){},console
  });
  // Only register deletion/clear controls; all backing state and files are fake.
  new vm.Script(deletion).runInContext(context);
  new vm.Script(clear).runInContext(context);
  return {context, state, local, handlers, requests};
}
{
  const f=fixture(); f.state.selectedImg.add(1); f.state.selectedImg.add(3);
  await f.context.deleteImagesByIds([...f.state.selectedImg]);
  assert.deepEqual([...f.local.images.keys()],[2]);
  assert.deepEqual([...f.local.tasks.keys()],[20,21]);
  assert.deepEqual(Array.from(f.state.images,x=>x.id),[2]);
  assert.deepEqual(Array.from(f.state.tasks,t=>t.id),[20,21]);
  assert.equal(f.requests.length,0);
}
{
  const f=fixture(); await f.handlers.all();
  assert.equal(f.state.images.length+f.local.images.size+f.state.tasks.length+f.local.tasks.size,0);
  assert.equal(f.requests.length,0);
}
{
  const f=fixture({confirm:false}); f.state.selectedImg.add(1);
  await f.context.deleteImagesByIds([...f.state.selectedImg]); await f.handlers.all(); await f.handlers.clear();
  assert.equal(f.state.images.length+f.local.images.size+f.state.tasks.length+f.local.tasks.size,18);
}
{
  const f=fixture(); f.local.tasks.get(11).status=0; await f.handlers.clear();
  assert.equal(f.local.images.size,3);
  assert.deepEqual([...f.local.tasks.keys()],[11]);
}
{
  const f=fixture({server:true}); await f.handlers.all();
  assert.deepEqual(f.requests,[['/api/v1/images?all=1','DELETE']]);
  assert.equal(f.local.images.size,3);
}
{
  const f=fixture();
  const first=f.local.tasks.get(10), queued=f.local.tasks.get(20);
  first.status=0; first._blob=null; queued.status=0;
  let release;
  let starts=0;
  let completionMessage=false;
  Object.assign(f.context,{
    newTasks:[first,queued],fmt:'png',quality:80,opts:{concurrency:1},
    compressLocal:()=>{ starts++; return new Promise(r=>{release=r;}); },
    runPool:async(items,_limit,fn)=>{for(const item of items) await fn(item);},
    msg:(_,m)=>{if(m.includes('本地压缩完成')) completionMessage=true;}
  });
  const pending=new vm.Script('(async()=>{'+worker+'})()').runInContext(f.context);
  assert.equal(starts,1);
  await f.handlers.all(); release({name:'finished.png',size:1}); await pending;
  assert.equal(starts,1); // the removed queued item never reached the encoder
  assert.equal(first._blob,null); // the removed in-flight result was discarded
  assert.equal(f.state.tasks.length,0);
  assert.equal(completionMessage,false);
}
console.log('6 queue regression cases passed (synthetic files, no network).');
