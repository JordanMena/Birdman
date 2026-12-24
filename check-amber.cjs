const {chromium}=require('playwright-core');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:880,height:495}});
 p.on('pageerror',e=>{console.error(e);process.exitCode=1});
 await p.goto(require('url').pathToFileURL(process.cwd()+'/Driftwing.html').href);
 await p.evaluate(()=>{build(1);$('menu').hidden=true;view()});
 const shots=[[0,124,0,0,107,-420],[-135,246,-168,-314,111,-410],[-475,561,-315,-657,291,-672],[137,215,-525,105,169,-812],[-626,241,839,-690,40,454],[178,139,1070,161,89,790],[0,40,-269,0,44,-492],[790,127,431,820,66,217],[241,151,-284,323,117,-413]];
 for(const [i,shot] of shots.entries()){
 const jpg=await p.evaluate(([x,y,z,a,h,d])=>{
 pos.set(x,y,z);view();pilot.visible=false;
 camera.position.copy(pos);camera.lookAt(a,h,d);renderer.render(scene,camera);
 return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1]
 },shot);
 require('fs').writeFileSync('amber-'+i+'.jpg',Buffer.from(jpg,'base64'))
 }
 const report=await p.evaluate(()=>{
 const issues=[];
 function clear(name,x,y,z){
  pos.set(x,y,z);if(hit()&&!issues.some(e=>e.name===name))issues.push({name,x,y,z,ground:terrain(x,z)})
 }
 for(let z=-920;z<=920;z+=4)for(const dx of [-30,0,30])clear('canyon',canyonX(z)+dx,40,z);
 for(let dz=-60;dz<=60;dz+=3){
  for(const dx of [-192,-96,0,96,192])clear('capital',dx,37,-408+dz);
  for(const dx of [-96,0,96])clear('lake',-690+dx,24,454+dz);
  clear('gate',161,65,790+dz)
 }
 for(const s of [-1,1]){
  for(let x=245;x<=403;x+=4)for(let z=-510;z<=-306;z+=4){
   if(Math.abs(terrain(s*x,z)-107)>.01)issues.push({name:'town grade',x:s*x,z})
  }
  for(let z=-505;z<=-311;z+=2)clear('cross street',s*321,111,z);
 }
 for(let x=-395;x<=395;x+=3)clear('bridge deck',x,153,-408);
 clear('crater',-657,296,-672);
 for(const [x,z] of currents[1])clear('thermal',x,terrain(x,z)+55,z);
 for(const t of [0,2,6]){
  age=t;view();pos.set(105,sunAltitude(),-812);if(!hit())issues.push({name:'sun'});
  clear('shrine',105,89,-812)
 }
 for(const thermal of [false,true]){
  reset();keys={};
  if(thermal){const [x,z]=currents[1][0];pos.x=x;pos.z=z+130}
  for(let k=0;k<(thermal?1300:1200)&&!crash;k++){if(k%200===0)queued=true;fly(.01)}
  if(crash)issues.push({thermal,x:pos.x,y:pos.y,z:pos.z})
 }
 return {issues,parts:sunParts.length,obstacles:obstacles.length}
 });
 console.log(report);
 require('node:assert/strict').deepEqual(report.issues,[]);
 }finally{await b.close()}
})();
