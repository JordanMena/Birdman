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
 for(const subject of ['plane','traffic']){
  const jpg=await p.evaluate(subject=>{
   age=0;view();pilot.visible=false;
   const target=land.getObjectByName('cityPlane').position.clone();
   if(subject==='traffic'){
    const m=new T.Matrix4();
    land.getObjectByName('traffic').children[0].getMatrixAt(0,m);
    target.setFromMatrixPosition(m);target.y+=2
   }
   camera.position.copy(target).add(subject==='plane'?V(33,15,39):V(12,7,13));
   camera.lookAt(target);renderer.render(scene,camera);
   return renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
  },subject);
  require('fs').writeFileSync('city-'+subject+'.jpg',Buffer.from(jpg,'base64'))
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
 for(let z=bridgeZ-65;z<=bridgeZ+65;z+=3)check('under bridge',739,24,z);
 for(let x=448;x<=948;x++){
  const y=x<457?8.27:x<637?8.27+(x-457)*36.73/180:x<853?45:x<937?45-(x-853)*20.73/84:24.27;
  for(const z of [bridgeZ-6,bridgeZ+6]){
   check('bridge clearance',x,y+3,z);
   pos.set(x,y-.2,z);
   if(!hit())issues.push({name:'road gap',x,y,z})
  }
 }
 for(let i=0;i<180;i++){
  const a=i*Math.PI/90;
  const x=parkX+pathX+(pathRX+pathWidth/2)*Math.cos(a),z=bridgeZ+(pathRZ+pathWidth/2)*Math.sin(a);
  if(terrain(x,z)<parkY-.1)issues.push({name:'park path',x,z});
  if(island(1200,z)>=0)issues.push({name:'clipped shoreline',z});
  check('park canopy clearance',x,parkY+45,z)
 }
 for(let x=900;x<1180;x+=3)check('park approach',x,55,bridgeZ);
 const traffic=land.getObjectByName('traffic'),plane=land.getObjectByName('cityPlane');
 const cars=traffic.children.at(-1),m=new T.Matrix4();
 const previous=Array.from({length:cars.count},()=>V());
 for(let t=0;t<220;t+=.25){
  age=t;animateCity();
  for(let i=0;i<cars.count;i++){
   cars.getMatrixAt(i,m);pos.setFromMatrixPosition(m);
   const distance=pos.distanceTo(previous[i]);
   // Speeds span 13–19 units/s. On bends the chord is shorter than the arc.
   if(t&&(distance<3.1||distance>4.76))throw Error('Traffic discontinuity');
   previous[i].copy(pos);
   const lane=Math.min(Math.abs(pos.x%112),112-Math.abs(pos.x%112),Math.abs(pos.z%112),112-Math.abs(pos.z%112));
   if(lane>7.1)
    throw Error('Car outside road')
   if(!traffic.hitsCar())throw Error('Missing traffic collision')
  }
  if(t<60){
   const {x,y,z}=plane.position;
   if(hitsParts(nearbyParts(x,z),x,y,z))throw Error('Plane intersects scenery')
  }
 }
 age=0;animateCity();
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
 // Observe actual Web Audio playback, including the packed engine loop.
 await p.evaluate(()=>{
 const start=AudioBufferSourceNode.prototype.start;
 window.notes=[];
 AudioBufferSourceNode.prototype.start=function(...args){
   notes.push(this);
   return start.apply(this,args)
 };
 $('sound').checked=true;
 flightAudio.setPlaying(true)
 });
 await p.waitForFunction(()=>notes.some(n=>n.loop),null,{timeout:6000});
 await p.evaluate(()=>flightAudio.city(50,.2,150,.5,1));
 await p.waitForTimeout(5500);
 console.log(await p.evaluate(async()=>{
 const engine=notes.find(n=>n.loop&&n.loopStart===.65);
 if(!engine||engine.playbackRate.value<=1)throw Error('Missing engine');
 const count=()=>notes.filter(n=>Math.abs(n.buffer.duration-1.1)<.001).length;
 flightAudio.city(400,0,950,0,0);
 if(count())throw Error('Distant horn');
 flightAudio.city(50,.1,900,.1,-1);
 flightAudio.city(10,.1,20,.1,-1);
 if(count()!==1)throw Error('Horn cooldown');
 $('sound').checked=false;$('sound').onchange();
 flightAudio.city(10,0,10,0,1);
 const ended=new Promise(resolve=>engine.onended=()=>resolve('Sound checks passed'));
 flightAudio.setPlaying(false);
 return Promise.race([ended,new Promise((_,reject)=>setTimeout(()=>reject(Error('Engine still playing')),1500))])
 }));
 }finally{await b.close()}
})();
