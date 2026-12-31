const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--enable-precise-memory-info']});
 try{
  const p=await b.newPage({viewport:{width:640,height:360}});
  const errors=[];
  p.on('pageerror',e=>{console.error(e.stack);errors.push(e.stack)});
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))});
  const file=process.argv.includes('--packed')?'Driftwing.html':'index.html';
  await p.goto(require('url').pathToFileURL(process.cwd()+'/'+file).href);
  await p.evaluate(()=>{
   window.loads=[];
   const steps=buildSteps;
   buildSteps=function*(i){
    const record={i,times:[]};loads.push(record);
    const iterator=steps(i);
    for(;;){
     const start=performance.now(),result=iterator.next();
     record.times.push(Math.round(performance.now()-start));
     if(result.done)return;
     yield
    }
   }
  });
  const waitForMap=i=>p.waitForFunction(i=>level===i&&selection===null&&!renderer.getContext().isContextLost(),i,{timeout:15000});
  console.log('map | build ms | longest step ms | heap MB | geometries | textures | programs | calls | triangles');
  for(const i of process.argv.includes('--short')?[6,7,6,7,6,0]:[1,2,3,4,5,6,7,8,9,0,6,7,6,0]){
   await p.evaluate(i=>{
    const count=(i-level+worlds.length)%worlds.length;
    for(let k=0;k<count;k++)$('next').click()
   },i);
   await waitForMap(i);
   console.log(await p.evaluate(()=>{
    const {i,times}=loads.at(-1),r=renderer.info;
    if(i!==level||$('place').textContent!==worlds[i][0]||!r.render.calls)throw Error('Incomplete map '+i);
    if(i===6&&astralParts.filter(m=>m.petal).length!==26)throw Error('Missing petals');
    if(i!==6&&astralParts.length)throw Error('Retained Astral parts');
    return [i,times.reduce((a,b)=>a+b),Math.max(...times),Math.round(performance.memory.usedJSHeapSize/1e6),r.memory.geometries,r.memory.textures,r.programs.length,r.render.calls,r.render.triangles].join(' ')
   }))
  }
  assert.equal(await p.evaluate(()=>loads.length),process.argv.includes('--short')?6:14);
  await p.keyboard.press('ArrowRight');
  await p.waitForFunction(()=>loading!==null);
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('Space');
  await waitForMap(2);
  await p.waitForFunction(()=>playing&&flyTime>0);
  await p.keyboard.press('Escape');
  await p.click('#prev');
  await waitForMap(1);
  assert.deepEqual(errors,[]);
  console.log('Map switches, rapid selection, queued flight and pause passed.')
 }finally{await b.close()}
})();
