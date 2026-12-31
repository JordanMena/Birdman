const {chromium}=require('playwright-core');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:800,height:450}});
 p.on('pageerror',e=>{console.error(e);process.exitCode=1});
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,500));process.exitCode=1}});
 await p.goto(require('url').pathToFileURL(process.cwd()+'/Driftwing.html').href);
 await p.evaluate(()=>{$('menu').hidden=true;view()});
 const shots=[[0,124,0,0,98,-320],[63,169,-399,45,147,-575],[635,161,889,600,66,665],[-650,195,634,-735,27,390],[170,97,-2,110,15,-152],[-132,139,-119,-195,54,-290]];
 shots.push([-700,51,536,-735,35,448],[-179,71,-269,-143,57,-309]);
 shots.push([-328,248,186,53,21,-144],[561,239,77,-180,16,58],
  [-299,286,1007,-680,30,687],[48,310,-861,612,30,-624],
  [262,245,899,616,40,670],[-865,88,83,-137,28,60]);
 shots.push([-258,204,209,-530,50,-124],[-552,109,159,-455,70,0],
  [-506,87,-49,-540,50,-225],[-719,60,108,-752,43,-4],
  [-450,44,-95,-544,17,-172],[-719,74,-80,-650,23,-166],
  [-31,125,71,-510,50,-75],[-485,71,65,-485,69,-102],
  [-636,142,228,-496,63,-92],[-773,47,111,-753,49,-3]);
 for(const [i,shot] of shots.entries()){
 const jpg=await p.evaluate(([x,y,z,a,h,d])=>{
 if(x===-773)age=4*Math.PI/10.8;
 pos.set(x,y,z);view();pilot.visible=false;
 camera.position.copy(pos);camera.lookAt(a,h,d);renderer.render(scene,camera);
 return renderer.domElement.toDataURL('image/jpeg',.9).split(',')[1]
 },shot);
 require('fs').writeFileSync('clover-'+i+'.jpg',Buffer.from(jpg,'base64'))
 }
 const report=await p.evaluate(()=>{
 const issues=[];
 const savedBeeTime=beeTime;
 for(let step=0;step<600;step++){
  moveBees(.05);
  for(const [i,b] of bees.entries()){
   pos.copy(b.p);
   if(!hitBee())throw Error('Missing moving bee collision');
   for(const y of [pos.y-8,pos.y,pos.y+16])
    if(hitsParts(nearbyParts(pos.x,pos.z),pos.x,y,pos.z))throw Error('Bee intersects apiary '+i);
   for(let j=0;j<i;j++)if(pos.distanceTo(bees[j].p)<21)throw Error('Bee paths overlap')
  }
 }
 beeTime=savedBeeTime;moveBees(0);
 const savedAge=age,pose=new T.Matrix4();
 const fleet=parade.fleet,origins=fleet.map(f=>f.p.clone());
 const separation=parade.length/fleet.length;
 let clearance=Infinity,spacing=Infinity;
 for(let step=0;step<1200;step++){
  for(const [i,f] of fleet.entries()){
   const {p,r,yaw,hot}=f;
   pos.copy(p);
   if(!parade.hit())throw Error('Missing moving balloon collision');
   if(hot){
    pos.y-=1.88*r;
    if(!parade.hit())throw Error('Missing basket collision')
   }
   for(let j=0;j<i;j++)spacing=min(spacing,p.distanceTo(fleet[j].p));
   for(let k=-4;k<=4;k++){
    const u=hot?r*cos(k*PI/4):r*k,v=hot?r*sin(k*PI/4):0;
    const x=p.x+u*cos(yaw)+v*sin(yaw),z=p.z-u*sin(yaw)+v*cos(yaw);
    const bottom=p.y-r*(hot?2.1:1.15);
    clearance=min(clearance,bottom-terrain(x,z));
    if(hitsParts(nearbyParts(x,z),x,bottom,z)&&!issues.some(o=>o.name==='parade'))
     issues.push({name:'parade',x,z,bottom})
   }
  }
  parade.advance(parade.period/1200)
 }
 if(clearance<5||spacing<200)issues.push({clearance,spacing});
 for(const [i,f] of fleet.entries())if(Math.hypot(origins[i].x-f.p.x,origins[i].z-f.p.z)>.01)
  issues.push('open parade loop');
 for(let group=0,start=0;group<soundGulls.length;group++){
  const [x,z,,rx,rz,speed,,count]=soundGulls[group];
  let dry=terrain(x,z)>0?1:0;
  for(let step=0;step<360;step++){
   age=step*PI/180/speed;
   updateGulls();
   for(let i=start;i<start+count;i++){
    gulls.getMatrixAt(i,pose);
    if(terrain(pose.elements[12],pose.elements[14])>0)dry++
   }
  }
  if(dry)issues.push({group,dry});
  start+=count
 }
 age=savedAge;
 for(const side of [-1,1])for(let h of [42,65,90])for(let dx of [-5,0,5]){
  for(let z=-70;z<=70;z++){
   pos.set(clipperX+27.5*side+dx,h,clipperZ+z);
   if(hit()){issues.push({name:'mast gap',side,h,dx,z});break}
  }
 }
 for(const u of [-55,0,55]){
  pos.set(clipperX+u,70,clipperZ);
  if(!hit())issues.push('mast')
 }
 for(const t of [1.16,3.6]){
  age=t;view();
  const fins=tiles[4].children.filter(c=>c.name==='flipper');
  if(fins.length!==2)issues.push('missing flippers');
  for(const fin of fins){
   const hand=new T.Vector3(0,18,0).applyQuaternion(fin.quaternion).add(fin.position);
   pos.copy(hand);
   if(!hit()||Math.abs(hand.x-sealX)>(t<2?6:30))issues.push('clap')
  }
 }
 // Sample the wrapped sea, including the two sides of each tile boundary.
 const wet=new Set(),areas=[];
 for(let i=0;i<200;i++)for(let j=0;j<200;j++){
  if(ground[i][j][1]<0)wet.add(200*i+j)
 }
 const water=wet.size;
 while(wet.size){
  const stack=[wet.values().next().value];let area=0;
  while(stack.length){
   const cell=stack.pop();
   if(!wet.delete(cell))continue;
   area++;
   const j=cell%200;
   stack.push((cell+200)%40000,(cell+39800)%40000,cell+(j===199?-199:1),cell+(j===0?199:-1))
  }
  areas.push(area)
 }
 for(let i=0;i<=200;i++){
  if(Math.abs(ground[0][i][1]-ground[200][i][1])>.001||Math.abs(ground[i][0][1]-ground[i][200][1])>.001)issues.push('seam')
 }
 for(const [a,b] of farms)for(let x=-282;x<=282;x+=6)for(let z=-182;z<=182;z+=7)
  if(Math.abs(terrain(a+x,b+z)-28)>.01)issues.push('field');
 for(const [x,z,,,y] of cloverSites)if(Math.abs(terrain(x,z)-y)>.01)issues.push('landmark');
 for(const {a,b,u,v} of soundSpans)for(let i=0;i<=100;i++){
  const x=a+u*i/100,z=b+v*i/100;
  pos.set(wrap(x),21,wrap(z));
  if(terrain(x,z)>0||hit()){issues.push({x,z});break}
 }
 const shore=uniforms.shore.value;
 build(2);if(shore===uniforms.shore.value)issues.push('lake shoreline');
 build(0);if(shore!==uniforms.shore.value)issues.push('sound shoreline');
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
 return {issues,clearance,spacing,separation,period:parade.period,parts:maidParts.length,obstacles:obstacles.length,water:water/400,connected:100*max(...areas)/water}
 });
 console.log(report);
 require('node:assert/strict').deepEqual(report.issues,[]);
 require('node:assert/strict')(report.water>35&&report.connected>95);
 }finally{await b.close()}
})();
