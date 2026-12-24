const fs=require('fs');
let s=fs.readFileSync('flight.js','utf8');
let start=s.indexOf('function fly(dt)'),end=s.indexOf('build(0);',start);
s=s.slice(0,start)+`
function hit(){
 if(pos.y<=terrain(pos.x,pos.z)+.55)return true;
 for(let o of obstacles){
 let y=pos.y-o.y;
 if(Math.abs(y)>o.h+.45)continue;
 let x=wrap(pos.x-o.x),z=wrap(pos.z-o.z);
 if(o.type==='box'){
 if(Math.abs(x)<o.w+.4&&Math.abs(z)<o.d+.4)return true
 }else{
 let t=(y/o.h+1)*.5;
 let r=o.type==='cone'?(o.rz===PI?t:1-t):o.type==='tower'?1-.32*t:o.type==='rock'?Math.sqrt(max(0,1-(y/o.h)**2))*.95:1;
 if(((x+sin(o.rz)*y)/(o.w*r+.4))**2+(z/(o.d*r+.4))**2<1)return true
 }
 }
 return false
}
function fly(dt){
 if(crash){
 crash-=dt;
 if(crash<=0){reset();keys={};flyTime=8}
 return
 }
 flyTime+=dt;if(flyTime>6)$('hint').style.opacity=0;
 let turn=axis(0)||down('ArrowRight','KeyD')-down('ArrowLeft','KeyA');
 let pull=axis(1)||down('ArrowDown','KeyS')-down('ArrowUp','KeyW');
 let brake=down('ShiftLeft','ShiftRight')||previous[2];
 bank=approach(bank,turn*1.13,dt*2.95);
 yaw+=sin(bank)*dt*min(1.35,24/speed)*.96;
 // Flight path rotation has inertia. Slow wings lose authority before the nose drops.
 if(speed<10.8)stalled=true;
 if(speed>16.5)stalled=false;
 let authority=min(1,(speed/19)**2);
 let target=stalled?-.98:pull*(pull>0?1.12:1.31)*authority-.062-.21*(1-cos(bank))-(1-authority)*.6;
 rate+=((target-pitch)*3.55-rate*2.68)*dt;
 pitch=max(-1.42,min(1.32,pitch+rate*dt));
 // Gravity exchanges speed for height. Drag increases quadratically.
 speed+=dt*(-10.8*sin(pitch)-.00117*speed*speed-.47*(1-cos(bank))-(brake?speed*.54:0));
 beat=max(0,beat-dt);
 if(!beat&&(keys.Space||previous[0]||queued)){beat=.91;queued=false}
 if(beat>.57){
 let force=sin((.91-beat)*PI/.34)*dt;
 speed+=force*27*max(.16,1-(speed/52)**2);
 lift+=force*38;
 }
 lift*=exp(-dt*1.5);speed=max(5,min(94,speed));
 let travel=speed*cos(pitch)*dt;
 let x=pos.x+sin(yaw)*travel,z=pos.z-cos(yaw)*travel;
 pos.x=wrap(x);pos.z=wrap(z);
 uniforms.offset.value.x+=x-pos.x;uniforms.offset.value.y+=z-pos.z;
 let climb=speed*sin(pitch)+lift;
 pos.y+=dt*climb*(climb>0?min(1,max(0,(2600-pos.y)/180)):1);
 if(hit()){
 crash=1.65;impact=age;beat=0;queued=false;$('hint').style.opacity=0
 }
}
function view(){
 let bob=sin(age*1.6),angle=beat?-.86*sin((.91-beat)*PI*2/.91):.03*bob;
 let tumble=crash?1.65-crash:0,fp=first&&!crash;
 let warning=stalled&&!crash;
 if(warning&&playing){$('hint').textContent=pad?'Stall · Push forward or flap':'Stall · Dive or flap';$('hint').style.opacity=1}
 else if($('hint').textContent.startsWith('Stall')){help();$('hint').style.opacity=0}
 pilot.visible=!fp;pilot.position.copy(pos);pilot.position.y+=bob*.07+sin(min(PI,tumble*2.1))*3.2;
 pilot.rotation.set(pitch+lift*.024-tumble*4,-yaw,-bank+tumble*6.4+(warning?.11*sin(age*12):0),'YXZ');
 wings.forEach((m,i)=>m.rotation.z=(i?1:-1)*(crash?.83*sin(tumble*9):angle));
 scarf.rotation.set(-.14+.065*sin(age*7),.21*sin(age*4),0);
 let tilt=crash?-.24:pitch;
 let distance=fp?0:10.6*cos(tilt)+tumble*5;
 camera.position.copy(pos);camera.position.x-=sin(yaw)*distance;camera.position.z+=cos(yaw)*distance;
 camera.position.y+=fp?.37:3.5-10.6*sin(tilt)+tumble*2;
 camera.position.y=max(camera.position.y,terrain(camera.position.x,camera.position.z)+.6);
 let look=fp?pitch-.04:Math.atan2(pos.y-camera.position.y,distance)+.17;
 camera.rotation.set(look,-yaw,-bank*(fp?.36:.14),'YXZ');
 let fov=60+max(0,speed-30)*.32;
 if(Math.abs(camera.fov-fov)>.1){camera.fov=fov;camera.updateProjectionMatrix()}
 $('veil').style.opacity=crash?max(0,1-crash/.48):0;
 sky.position.copy(camera.position);water.position.set(pos.x,0,pos.z);
 tiles.forEach(t=>t.visible=Math.abs(t.position.x-pos.x)<2350&&Math.abs(t.position.z-pos.z)<2350);
 uniforms.time.value=age
}
`+s.slice(end);
s=s.replace('if(playing)fly(dt);','if(playing){let n=Math.ceil(dt*100);for(let k=0;k<n;k++)fly(dt/n)}');
s=s.replace('if(!beat&&','if(!beat&&').replace('impact=0','impact=0');
fs.writeFileSync('flight.js',s);
fs.writeFileSync('index.html',fs.readFileSync('index.html','utf8').replace('<main id=', '<div id="veil" style="position:fixed;inset:0;pointer-events:none;background:#e7e3d9;opacity:0;transition:opacity .25s"></div><main id='));
