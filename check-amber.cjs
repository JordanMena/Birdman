const {chromium}=require('playwright-core');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:880,height:495}});
 p.on('pageerror',e=>{console.error(e);process.exitCode=1});
 await p.goto(require('url').pathToFileURL(process.cwd()+'/Driftwing.html').href);
 await p.evaluate(()=>{build(1);$('menu').hidden=true;view()});
 const shots=[[0,124,0,0,107,-420],[-135,246,-168,-314,111,-410],[-475,561,-315,-657,291,-672],[137,215,-525,105,169,-812],[-626,241,839,-690,40,454],[178,139,1070,161,89,790],[0,40,-269,0,44,-492],[790,127,431,820,66,217],[241,151,-284,323,117,-413]];
 shots.push([43,119,9,-188,95,362],[-520,119,256,-904,101,-134],
  [-161,232,561,-606,86,863],[412,700,644,-211,21,24],[-467,58,85,-101,47,189],
  [86,171,48,-187,81,464],[-540,113,162,-27,84,139]);
 shots[2]=[-439,351,-553,-788,190,-880];
 shots[3]=[138,284,-384,105,244,-812];
 shots.push([-575,284,-693,-750,311,-843],[-1070,476,-651,-788,186,-880],[-210,227,-276,-730,171,-836]);
 shots.push([339,334,-495,105,260,-812],[0,154,-124,105,212,-812]);
 shots.push([0,0,0,0,0,0],[161,63,1041,161,68,790],[402,266,1132,161,58,825],[161,111,1143,161,83,791]);
 for(const [i,shot] of shots.entries()){
 const jpg=await p.evaluate(([x,y,z,a,h,d])=>{
 if(x===-575||x===-439)age=1.1;
 pos.set(x,y,z);view();pilot.visible=false;
 if(x===0&&y===0){
  age=0;updateVultures();
  const m=new T.Matrix4();
  vultures.children[0].getMatrixAt(0,m);
  [a,h,d]=m.elements.slice(12,15);
  pos.set(a+4,h+13,d-12);view();pilot.visible=false
 }
 camera.position.copy(pos);camera.lookAt(a,h,d);renderer.render(scene,camera);
 return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1]
 },shot);
 require('fs').writeFileSync('amber-'+i+'.jpg',Buffer.from(jpg,'base64'))
 }
 const report=await p.evaluate(()=>{
 const issues=[];
 // Sample the articulated wings as well as the body along a full lap.
 const {bird,period}=sunHawk;
 for(let i=0;i<600;i++){
  sunHawk.animate(period*i/600);
  pos.copy(bird.position);
  bird.updateMatrixWorld(true);
  bird.traverse(m=>{
   if(!m.geometry)return;
   const vertices=m.geometry.attributes.position;
   for(let j=0;j<vertices.count;j+=61){
    pos.fromBufferAttribute(vertices,j).applyMatrix4(m.matrixWorld);
    if(!Number.isFinite(pos.lengthSq())||hit())throw Error('Hawk route at '+i+': '+pos.toArray())
   }
  })
 }
 for(const [x,y,z] of [[-114,155,-246],[265,201,-613],[-520,215,460],[409,275,-376]])
  clear('former airship',x,y,z);
 const pose=new T.Matrix4(),savedAge=age;
 pos.set(0,120,0);
 for(const [i,route] of vultureRoutes.entries()){
  pos.set(route[0],route[2],route[1]);
  for(let step=0;step<360;step++){
   age=step*PI/180/Math.abs(route[5]);
   updateVultures();
   vultures.children[0].getMatrixAt(i,pose);
   const [x,y,z]=pose.elements.slice(12,15),ground=terrain(x,z);
   pos.set(x,y,z);
   if(!ground||y-ground<20||hit()){
    issues.push({name:'vulture',i,x,y,z,ground});break
   }
  }
 }
 age=savedAge;
 function clear(name,x,y,z){
  pos.set(x,y,z);if(hit()&&!issues.some(e=>e.name===name))issues.push({name,x,y,z,ground:terrain(x,z)})
 }
 for(let z=-920;z<=920;z+=4)for(const dx of [-30,0,30])clear('canyon',canyonX(z)+dx,40,z);
 for(let x=-600;x<=120;x+=3)for(const z of [135,145,155])clear('flats',x,49,z);
 for(const {x,z} of mesas){
  if(!flatSite(x,terrain(x,z),z,9,3))issues.push({name:'summit',x,z})
 }
 for(let i=-1200;i<=1200;i+=12){
  if(Math.abs(height(-1200,i)-height(1200,i))>.001||Math.abs(height(i,-1200)-height(i,1200))>.001)
   issues.push({name:'seam',i});
 }
 let plain=0,landArea=0,water=0;
 for(let x=-1200;x<1200;x+=12)for(let z=-1200;z<1200;z+=12){
  const h=terrain(x,z);
  if(!h){water++;continue}
  landArea++;
  if(h<45&&flatSite(x,h,z,18,4))plain++
 }
 for(let dz=-60;dz<=60;dz+=3){
  for(const dx of [-192,-96,0,96,192])clear('capital',dx,37,-408+dz);
  for(const dx of [-96,0,96])clear('lake',-690+dx,24,454+dz);
 }
 const [gx,gz]=catGate;
 for(let dz=-255;dz<=255;dz++){
  for(const dx of [-23,0,23])for(const h of [43,65,79])clear('promenade',gx+dx,h,gz+dz);
 }
 for(const end of [-1,1])for(const d of [129,175]){
  for(let dx=-65;dx<=65;dx++)clear('side bay',gx+dx,61,gz+end*d)
 }
 for(const s of [-1,1]){
  for(let x=245;x<=479;x+=4)for(let z=-552;z<=-264;z+=4){
   if(Math.abs(terrain(s*x,z)-107)>.01)issues.push({name:'town grade',x:s*x,z})
  }
  for(let z=-550;z<=-266;z+=2)clear('cross street',s*321,111,z);
  for(let d=-49;d<=49;d+=2){
   clear('court north-south',s*410,129,-488+d);
   clear('court east-west',s*410+d,129,-488)
  }
 }
 for(let x=-475;x<=475;x+=2){
  clear('bridge deck',x,153,-408);
  for(const dz of [-6,0,6])clear('town to town',x,114,-408+dz)
 }
 clear('former volcano approach',-657,165,-672);
 clear('over serpent',snakeX,380,snakeZ);
 for(const [x,y,z] of [[10,259,26],[0,28,122],[0,86,-104]]){
  pos.set(x,y,z).applyAxisAngle(V(0,1,0),snakeYaw).add(V(snakeX,52,snakeZ));
  if(!hit())issues.push({name:'serpent',x,y,z})
 }
 for(const [x,z] of currents[1])clear('thermal',x,terrain(x,z)+55,z);
 for(const t of [0,Math.PI/.83/2,3*Math.PI/.83/2]){
  age=t;view();pos.set(105,sunAltitude(),-812);if(!hit())issues.push({name:'sun'});
  for(const s of [-1,1]){
   pos.set(105+s*106*sunScale,sunAltitude()-38*sunScale,-812+23*sunScale);
   if(!hit())issues.push({name:'palm',t,s})
  }
  for(let z=-960;z<=-650;z+=3)clear('shrine',105,89,z)
 }
 for(const thermal of [false,true]){
  reset();keys={};
  if(thermal){const [x,z]=currents[1][0];pos.x=x;pos.z=z+130}
  for(let k=0;k<(thermal?1300:1200)&&!crash;k++){if(k%200===0)queued=true;fly(.01)}
  if(crash)issues.push({thermal,x:pos.x,y:pos.y,z:pos.z})
 }
 return {issues,parts:sunParts.length,obstacles:obstacles.length,flatPercent:Math.round(plain*100/landArea),waterPercent:Math.round(water/400),triangles:renderer.info.render.triangles}
 });
 console.log(report);
 const assert=require('node:assert/strict');
 assert.deepEqual(report.issues,[]);
 assert(report.flatPercent>=30&&report.waterPercent>=8);
 }finally{await b.close()}
})();
