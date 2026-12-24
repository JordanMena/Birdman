const {chromium}=require('playwright-core');
(async()=>{
let b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
try{
let p=await b.newPage({viewport:{width:960,height:540}});
p.on('pageerror',e=>console.log(e.message));p.on('console',m=>console.log(m.text().slice(0,400)));
if(process.argv.includes('--audio'))await p.addInitScript(()=>{
 const connect=AudioNode.prototype.connect;
 window.take=[];window.events=[];
 AudioNode.prototype.connect=function(dest,...args){
  if(dest instanceof AudioDestinationNode){
   const ctx=this.context,rec=ctx.createScriptProcessor(2048,2,1);
   window.bus=this;window.rate=ctx.sampleRate;
   rec.onaudioprocess=e=>take.push(new Float32Array(e.inputBuffer.getChannelData(0)));
   connect.call(this,rec);connect.call(rec,dest)
  }
  return connect.call(this,dest,...args)
 };
 const start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){
  events.push(this);return start.apply(this,args)
 }
});
await p.goto(require('url').pathToFileURL(process.cwd()+'/Driftwing.html').href);
if(process.argv.includes('--audio')){
 const assert=require('node:assert/strict');
 await p.click('#go');
 await p.waitForFunction(()=>events.length>=2,null,{timeout:4000});
 await p.evaluate(()=>{pos.y=680});
 await p.keyboard.down('Space');await p.waitForTimeout(1640);await p.keyboard.up('Space');
 const slow=await p.evaluate(()=>events[0].playbackRate.value);
 await p.keyboard.down('KeyW');await p.keyboard.down('KeyE');
 await p.waitForTimeout(2700);
 const fast=await p.evaluate(()=>events[0].playbackRate.value);
 await p.keyboard.up('KeyE');await p.keyboard.up('KeyW');await p.waitForTimeout(650);
 await p.keyboard.press('Escape');await p.waitForTimeout(700);
 await p.click('#go');await p.waitForTimeout(2180);
 const stats=await p.evaluate(()=>({rate,sizes:events.map(e=>e.buffer.duration),loops:events.map(e=>e.loop),seconds:take.length*2048/rate}));
 console.log({...stats,slow,fast});
 const pcm=await p.evaluate(()=>take.map(chunk=>{
  const samples=Int16Array.from(chunk,x=>Math.max(-32767,Math.min(32767,x*32767)));
  return btoa(String.fromCharCode(...new Uint8Array(samples.buffer)))
 }));
 const fs=require('fs'),wav=Buffer.from(fs.readFileSync('sounds/'+fs.readdirSync('sounds').find(f=>f.endsWith('.wav'))).subarray(0,44));
 const data=Buffer.concat(pcm.map(x=>Buffer.from(x,'base64')));
 wav.writeUInt16LE(1,22);wav.writeUInt32LE(stats.rate,24);wav.writeUInt32LE(stats.rate*2,28);wav.writeUInt16LE(2,32);
 wav.writeUInt32LE(data.length+36,4);wav.writeUInt32LE(data.length,40);
 fs.writeFileSync(require('path').join(require('os').tmpdir(),'driftwing-listen.wav'),Buffer.concat([wav,data]));
 assert(fast>slow&&stats.loops.filter(Boolean).length===2&&new Set(stats.sizes).size===5);
 await p.keyboard.press('Escape');await p.uncheck('#sound');await p.click('#go');await p.waitForTimeout(400);
 assert(await p.evaluate(()=>bus.gain.value<.001));
 await p.reload();assert(!await p.isChecked('#sound'));
 return
}
if(process.argv.includes('--visibility')){
 const label=process.argv[3]||'after';
 for(let i=0;i<4;i++){
  const stats=await p.evaluate(async i=>{
   build(i);$('menu').hidden=true;
   const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
   const sample=async()=>{
    for(let k=0;k<3;k++)await frame();
    const start=performance.now();
    for(let k=0;k<8;k++)await frame();
    return [renderer.info.render.triangles,renderer.info.render.calls,Math.round((performance.now()-start)/8)]
   };
   const launch=await sample();
   pos.set(...(i===3?[-735,230,320]:[1170,325,1170]));
   yaw=i===3?.66:2.38;pitch=path=cameraPitch=-.15;
   return {i,launch,edge:await sample(),fog:[scene.fog.near,scene.fog.far]}
  },i);
  console.log(stats);await p.screenshot({path:'fog-'+label+i+'.jpg'});
 }
 return
}
if(process.argv.includes('--thermals')){
 const assert=require('node:assert/strict');
 for(let i=0;i<4;i++){
  const stats=await p.evaluate(i=>{
   build(i);view();
   const centers=currents[i],blocked=[];
   let spacing=Infinity,coverage=0;
   const distance=(x,z,u,v)=>Math.hypot(wrap(x-u),wrap(z-v));
   centers.forEach(([x,z],j)=>{
    for(const [u,v] of centers.slice(j+1))spacing=min(spacing,distance(x,z,u,v));
    pos.set(x,terrain(x,z)+55,z);view();
    const plume=plumes[j].position;
    if(hit()||updraft()!==1||plume.x!==x||plume.z!==z)blocked.push(j);
   });
   for(let x=-1200;x<1200;x+=24)for(let z=-1200;z<1200;z+=24){
    if(i===3&&!terrain(x,z))continue;
    coverage=max(coverage,min(...centers.map(([u,v])=>distance(x,z,u,v))))
   }
   return {i,visible:plumes.filter(m=>m.visible).length,blocked,spacing,coverage}
  },i);
  console.log(stats);
  assert.equal(stats.visible,i===3?4:10);
  assert(!stats.blocked.length&&stats.spacing>600&&stats.coverage<680)
 }
 return
}
if(process.argv.includes('--tour')){
 const assert=require('node:assert/strict');
 for(let i=0;i<4;i++){
  const info=await p.evaluate(i=>{
   build(i);$('menu').hidden=true;view();
   const result={i,obstacles:obstacles.length,blocked:0};
   if(i===0){
    for(const [a,b] of farms)for(let x=-270;x<=270;x+=10)for(let z=-170;z<=170;z+=10)
     if(Math.abs(terrain(a+x,b+z)-28)>.01)result.blocked++;
    pos.set(-710,246,1110);pitch=path=cameraPitch=-.43
   }
   if(i===1){
    for(let z=-920;z<=920;z+=5)for(const dx of [-30,0,30]){
     pos.set(canyonX(z)+dx,40,z);if(hit())result.blocked++
    }
    pos.set(canyonX(440),100,440);yaw=.59;pitch=path=cameraPitch=-.12
   }
   if(i===2){
    result.peak=terrain(534,63);result.lap=lap;
    for(let s=0;s<lap;s+=5){
     const {x,z}=railAt(s);
     if(terrain(x,z)>89)result.blocked++
    }
    result.cars=tiles[4].children.filter(c=>c.name==='train').length;
    pos.set(310,377,927);yaw=.27;pitch=path=cameraPitch=-.04
   }
   if(i===3){
    for(let z=-580;z<=96;z+=5){
     pos.set(-760,11,z);if(hit()||terrain(-760,z)<7.95)result.blocked++
    }
    pos.set(-736,190,362);pitch=path=cameraPitch=-.28
   }
   view();return result
  },i);
  console.log(info);await p.waitForTimeout(420);
  await p.screenshot({path:'tour'+i+'.jpg'});
  if(i===2){
   await p.evaluate(()=>{pos.set(-687,348,1100);yaw=0;pitch=path=cameraPitch=-.5;view()});
   await p.waitForTimeout(300);await p.screenshot({path:'woods.jpg'})
  }
  assert.equal(info.blocked,0)
 }
 return
}
if(process.argv.includes('--landscapes')){
 const assert=require('node:assert/strict');
 for(let i=0;i<4;i++){
  await p.evaluate(i=>{build(i);$('menu').hidden=true;view()},i);
  await p.waitForTimeout(420);
  await p.screenshot({path:'scape'+i+'.jpg'});
  const result=await p.evaluate(i=>{
   let counts=[obstacles.length,renderer.info.render.triangles];
   keys={};
   for(let k=0;k<1200&&!crash;k++){if(k%200===0)queued=true;fly(.01)}
   const impact=crash;
   reset();const [x,z]=currents[level][0];pos.x=x;pos.z=z+130;
   for(let k=0;k<1300&&!crash;k++){if(k%200===0)queued=true;fly(.01)}
   const windImpact=crash;
   reset();
   if(i===3)pos.set(454,92,521);
   else pos.set(0,i===1?31:66,-104);
   view();
   return {i,counts,impact,windImpact}
  },i);
  console.log(result);
  await p.waitForTimeout(330);
  await p.screenshot({path:'low'+i+'.jpg'});
  assert(!result.impact&&!result.windImpact)
 }
 return
}
if(process.argv.includes('--boost')){
 const assert=require('node:assert/strict');
 await p.click('#go');
 await p.keyboard.down('e');
 await p.waitForFunction(()=>boosting&&glow>.95);
 await p.screenshot({path:'boost.jpg'});
 await p.keyboard.press('c');
 await p.waitForTimeout(180);
 await p.screenshot({path:'boost-first.jpg'});
 await p.keyboard.up('e');
 await p.waitForFunction(()=>!boosting&&!lightWake.visible);
 assert(await p.evaluate(()=>reserve>0&&reserve<3));
 return
}
if(process.argv.includes('--wind')){
 const assert=require('node:assert/strict');
 for(let i=0;i<4;i++){
  const stats=await p.evaluate(i=>{
   build(i);play();
   const [x,z]=currents[level][0];
   pos.x=x;pos.z=z+130;
   const start=pos.y;
   let maxRise=0;
   for(let k=0;k<1300&&!crash;k++){
    if(k%200===0)queued=true;
    fly(.01);maxRise=Math.max(maxRise,rise)
   }
   const result={level,gain:pos.y-start,maxRise,exit:rise,crash};
   reset();view();return result
  },i);
  console.log(stats);assert(!stats.crash&&stats.gain>135&&stats.exit<3);
  await p.waitForTimeout(350);
  if(!i)await p.screenshot({path:'wind.jpg'})
 }
 await p.evaluate(()=>{build(0);play();pos.y=450;keys={KeyW:true};for(let k=0;k<260;k++)fly(.01);view()});
 await p.waitForTimeout(200);
 await p.screenshot({path:'tuck.jpg'});
 return
}
if(process.argv.includes('--hud')){
 const assert=require('node:assert/strict');
 assert(await p.isChecked('#instruments'));
 await p.uncheck('#instruments');
 await p.click('#go');
 assert(await p.isHidden('#hud'));
 await p.keyboard.press('Escape');
 await p.check('#instruments');
 await p.click('#go');
 await p.waitForSelector('#hud');
 console.log(await p.innerText('#hud'));
 await p.evaluate(()=>{reset();pos.y=500;for(let i=0;i<900;i++)fly(.01);view()});
 console.log(await p.innerText('#hud'));
 assert(+await p.innerText('#forward')<4&&+await p.innerText('#vertical')< -25);
 await p.keyboard.press('Escape');
 await p.waitForSelector('#hud',{state:'hidden'});
 return
}
for(let i=0;i<4;i++){
await p.waitForTimeout(650);await p.screenshot({path:'view'+i+'.jpg'});
await p.evaluate(()=>{
reset();keys={};for(let k=0;k<6500&&!crash;k++)fly(.01);
console.log('Hands off impact',level,crash,pos.y);
reset();keys={};for(let k=0;k<1200;k++){if(k%200===0)queued=true;fly(.01)}
console.log('Cadence',level,pos.y,crash);
reset();menu()
});
if(i===3){
await p.evaluate(()=>{play();keys={KeyW:true};for(let k=0;k<700&&!crash;k++)fly(.01);console.log('City impact',crash);keys={};for(let k=0;k<170;k++)fly(.01);console.log('Reset',pos.y,crash);pos.y=1450;pitch=path=-1.02;airspeed=64;playing=false;view()});
await p.waitForTimeout(350);await p.screenshot({path:'high.jpg'});
await p.evaluate(()=>menu())
}
await p.keyboard.press('ArrowRight')
}
await p.click('#go');await p.keyboard.down('Space');await p.keyboard.down('ArrowRight');await p.waitForTimeout(1200);await p.keyboard.press('c');await p.waitForTimeout(200);console.log(await p.evaluate(()=>[pos,playing,first,bank,renderer.info.render]));await p.keyboard.press('Escape');console.log(await p.innerText('#go'))
console.log(await p.evaluate(()=>{
let gp={mapping:'standard',axes:[-.7,.3],buttons:Array.from({length:16},()=>({pressed:false}))};
Object.defineProperty(navigator,'getGamepads',{value:()=>[gp]});
function press(i){gp.buttons[i].pressed=true;gamepad();gp.buttons[i].pressed=false;gamepad()}
press(5);press(0);press(3);for(let i=0;i<60;i++)fly(1/60);
let result={level,playing,first,bank,pitch};press(9);return {...result,paused:!playing}
}))
}finally{await b.close()}
})();


