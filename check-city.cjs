const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:960,height:540}});
 p.on('pageerror',e=>{console.error(e);process.exitCode=1});
 p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))});
 await p.goto(require('url').pathToFileURL(process.cwd()+'/Driftwing.html').href);
 await p.evaluate(()=>{build(3);$('menu').hidden=true;view()});
 await p.screenshot({path:'city-launch.jpg',quality:92});
 const shots=[[0,144,677,0,144,-30],[314,184,915,-20,137,-27],[-193,102,552,-227,75,291],[590,87,648,588,70,207],[0,43,272,0,85,-85],[-965,296,375,-644,52,-205],[-313,610,737,-33,22,-123],[170,52,562,77,28,350],[610,375,-842,85,96,-60]];
 for(const [i,shot] of shots.entries()){
 const jpg=await p.evaluate(([x,y,z,a,h,d])=>{
 pos.set(x,y,z);view();pilot.visible=false;
 camera.position.copy(pos);camera.lookAt(a,h,d);renderer.render(scene,camera);
 return renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]
 },shot);
 require('fs').writeFileSync('city-'+i+'.jpg',Buffer.from(jpg,'base64'))
 }
 const report=await p.evaluate(()=>{
 const issues=[];
 const check=(name,x,y,z)=>{pos.set(x,y,z);if(hit()&&!issues.some(e=>e.name===name))issues.push({name,x,y,z,ground:terrain(x,z)})};
 for(let z=-580;z<=96;z+=4)for(let x of [-786,-760,-734]){
  check('runway',x,11,z);if(terrain(x,z)<7.95)issues.push({name:'apron',x,z})
 }
 for(let z=-475;z<486;z+=3)check('avenue',0,25,z);
 for(const [x,z] of quarterHomes())for(let i of [-15,15])for(let j of [-15,15]){
  if(Math.abs(terrain(x+i,z+j)-8)>.1)issues.push({name:'house',x,z})
 }
 for(let x=-88;x<=218;x+=5)for(let z=391;z<=477;z+=5){
  if(terrain(x,z)>0)issues.push({name:'marina',x,z})
 }
 for(let z=231;z<356;z+=3)check('under bridge',600,24,z);
 for(const [x,z] of currents[3])check('thermal',x,terrain(x,z)+55,z);
 for(const thermal of [false,true]){
  reset();keys={};
  if(thermal){const [x,z]=currents[3][0];pos.x=x;pos.z=z+130}
  for(let k=0;k<(thermal?1300:1200)&&!crash;k++){if(k%200===0)queued=true;fly(.01)}
  if(crash)issues.push({thermal,x:pos.x,y:pos.y,z:pos.z})
 }
 return {issues,obstacles:obstacles.length,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
 });
 console.log(report);assert.deepEqual(report.issues,[]);
 }finally{await b.close()}
})();
