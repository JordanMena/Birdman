const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:640,height:360}});
  const file=process.argv.includes('--packed')?'Driftwing.html':'index.html';
  await p.goto(require('url').pathToFileURL(process.cwd()+'/'+file).href);
  const failures=await p.evaluate(()=>{
   const errors=[];
   for(const [id,rate] of [[6,.42],[7,.68]]){
    build(id);
    for(const phase of [0,Math.PI/2,Math.PI+.001,1.5*Math.PI]){
     age=phase/rate;
     try{view(0)}catch(e){errors.push([worlds[id][0],phase,e.stack.split('\n').slice(0,5)]);break}
    }
   }
   return errors
  });
  assert.deepEqual(failures,[]);
  console.log('Astral Tides and Cloud Nine preview cycles passed.')
 }finally{await b.close()}
})();
