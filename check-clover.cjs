const {chromium}=require('playwright-core');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:800,height:450}});
 p.on('pageerror',e=>{console.error(e);process.exitCode=1});
 await p.goto(require('url').pathToFileURL(process.cwd()+'/Driftwing.html').href);
 await p.evaluate(()=>{$('menu').hidden=true;view()});
 const shots=[[0,124,0,0,98,-320],[63,169,-399,45,147,-575],[635,161,889,600,66,665],[-650,195,634,-735,27,390],[170,97,-2,110,15,-152],[-132,139,-119,-195,54,-290]];
 shots.push([-700,51,536,-735,35,448],[-179,71,-269,-143,57,-309]);
 for(const [i,shot] of shots.entries()){
 const jpg=await p.evaluate(([x,y,z,a,h,d])=>{
 pos.set(x,y,z);view();pilot.visible=false;
 camera.position.copy(pos);camera.lookAt(a,h,d);renderer.render(scene,camera);
 return renderer.domElement.toDataURL('image/jpeg',.9).split(',')[1]
 },shot);
 require('fs').writeFileSync('clover-'+i+'.jpg',Buffer.from(jpg,'base64'))
 }
 const report=await p.evaluate(()=>{
 const issues=[];
 for(const t of [0,1.2,3.6]){
 age=t;view();
 const bucket=new T.Vector3(43,-17,1).applyAxisAngle(V(0,0,1),maidSway()).add(V(45,130,-575));
 pos.copy(bucket);if(!hit())issues.push('bucket');
 pos.set(600,45,702);if(hit())issues.push('hive lane');
 }
 for(const thermal of [false,true]){
  reset();keys={};
  if(thermal){const [x,z]=currents[0][0];pos.x=x;pos.z=z+130}
  for(let k=0;k<(thermal?1300:1200)&&!crash;k++){if(k%200===0)queued=true;fly(.01)}
  if(crash)issues.push({thermal,x:pos.x,y:pos.y,z:pos.z})
 }
 return {issues,parts:maidParts.length,obstacles:obstacles.length}
 });
 console.log(report);
 require('node:assert/strict').deepEqual(report.issues,[]);
 }finally{await b.close()}
})();
