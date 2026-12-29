const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:900,height:506}});
 p.on('pageerror',e=>{console.error(e);process.exitCode=1});
 await p.goto(require('url').pathToFileURL(process.cwd()+'/Driftwing.html').href);
 await p.evaluate(()=>{build(2);$('menu').hidden=true;view()});
 const shots=[[0,135,0,0,93,-370],[-544,697,762,-101,57,-14],[47,102,-16,108,38,-146],[-313,118,299,-519,12,234],[-139,192,351,-238,105,582],[-437,227,-530,-488,186,-864],[391,168,1192,358,93,888],[-343,181,-142,-460,126,-254],[-220,356,274,534,315,63],[0,46,-395,0,53,-665]];
 shots.push([508,661,42,528,655,60,5],[508,661,42,528,655,60,0],[24,355,-829,48,350,-852,0]);
 for(const [i,shot] of shots.entries()){
 const jpg=await p.evaluate(([x,y,z,a,h,d,t])=>{
 if(t!==undefined)age=t;
 pos.set(x,y,z);view();pilot.visible=false;
 camera.position.copy(pos);camera.lookAt(a,h,d);renderer.render(scene,camera);
 return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1]
 },shot);
 require('fs').writeFileSync('frost-'+i+'.jpg',Buffer.from(jpg,'base64'))
 }
 const report=await p.evaluate(()=>{
 const issues=[];
 const goats=tiles[4].children.filter(c=>c.name==='goat');
 if(goats.length!==5)issues.push('missing goats');
 for(const goat of goats){
  const i=goat.userData.index,head=goat.children[0].children[0];
  for(const grazing of [false,true]){
   age=((grazing?4:5)*PI-2.4*i)/(.63+.064*i);view();
   const nose=head.localToWorld(V(3.16,-.73,0));
   const gap=nose.y-terrain(nose.x,nose.z);
   pos.copy(nose);
   if(!hitGoat()||(grazing?Math.abs(gap-.55)>.2:gap<8))issues.push({i,grazing,gap})
  }
 }
 const check=(name,x,y,z)=>{pos.set(x,y,z);if(hit()&&!issues.some(e=>e.name===name))issues.push({name,x,y,z,ground:terrain(x,z)})};
 const rails=obstacles.filter(o=>o.type==='box'&&Math.abs(o.y-101.3)<.01);
 const high=obstacles.filter(o=>o.y+o.h+Math.abs(sin(o.rz))*o.w>102.5&&o.y-o.h<121&&trackGap(o.x,o.z)<o.w+o.d+22);
 let maxGround=0;
 for(let s=0;s<lap;s+=1){
  const {x,z,angle}=railAt(s);
  for(const side of [-1,1]){
   const u=x-side*4*sin(angle),v=z+side*4*cos(angle);
   if(!hitsParts(rails,u,101.3,v)&&!issues.some(e=>e.name==='rail'))issues.push({name:'rail',s,x,z})
  }
  for(const offset of [-6,0,6]){
   const u=x-offset*sin(angle),v=z+offset*cos(angle);
   maxGround=max(maxGround,terrain(u,v));
   for(const h of [103,109,115,120])if(hitsParts(high,u,h,v)&&!issues.some(e=>e.name==='clearance'))issues.push({name:'clearance',s,u,h,v})
  }
 }
 for(let x=liftMid-liftSpan+6;x<=liftMid+liftSpan-6;x+=2)for(let side of [-1,1]){
  for(let h of [6,14,21])for(let dx of [-9,0,9])for(let dz of [-6,0,6]){
   if(hitsParts(obstacles,x+dx,cable(x)-h,liftZ+side*10+dz)&&!issues.some(e=>e.name==='lift'))issues.push({name:'lift',x,h,dx,dz})
  }
 }
 for(const [x,z] of currents[2])check('thermal',x,terrain(x,z)+55,z);
 for(let z=755;z<1020;z+=4)check('palace',358,79,z);
 for(const thermal of [false,true]){
  reset();keys={};
  if(thermal){const [x,z]=currents[2][0];pos.x=x;pos.z=z+130}
  for(let k=0;k<(thermal?1300:1200)&&!crash;k++){if(k%200===0)queued=true;fly(.01)}
  if(crash)issues.push({thermal,x:pos.x,y:pos.y,z:pos.z})
 }
 const cars=tiles[4].children.filter(c=>c.name==='train');
 for(let t=0;t<=lap/23;t+=1){
  age=t;view();
  if(cars.some(c=>trackGap(c.position.x,c.position.z)>.001))issues.push({name:'derailed',t})
 }
 return {issues,maxGround,lap,cars:cars.length,peak:terrain(534,63),rails:rails.length,obstacles:obstacles.length}
 });
 console.log(report);
 assert(report.peak>630&&report.maxGround<89&&report.cars===6);
 assert.deepEqual(report.issues,[]);
 }finally{await b.close()}
})();
