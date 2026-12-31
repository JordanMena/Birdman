const T=require('three'),assert=require('node:assert/strict');
const s=require('fs').readFileSync('flight.js','utf8');
const part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const camera={updateProjectionMatrix(){}},uniforms={offset:{value:{set(){}}}};
const wrap=x=>x,$=()=>({style:{}});
let chimes=0;
const flightAudio={flap(){},recharge(){chimes++}};
eval(part('const {sin','const uniforms')+part('let diveTime=','function help')+
 part('const down','function hit()')+part('const beatLength','// Tapered')+`
function hit(){return pos.y<=.55}
function help(){}
function shoulder(side){
 gamepad([{mapping:'standard',axes:[0,0],buttons:Array.from({length:16},(_,i)=>({pressed:!!side&&i===(side<0?4:5)}))}])
}
function run(input,duration,period=0,dt=.01){
 keys={[input]:true};
 let low=pos.y,peak=airspeed,stall=0;
 for(let i=0;i<Math.round(duration/dt)&&!crash;i++){
 if(period&&i%Math.round(period/dt)===0)queued=true;
 fly(dt);low=min(low,pos.y);peak=max(peak,airspeed);if(stalled)stall+=dt;
 assert(Number.isFinite(pos.y+airspeed+pitch+yaw))
 }
 return {low,peak,stall}
}
function start(){reset();pos.y=1000}
for(const dt of [.01,1/120,1/144]){
 const go=(key,time,period)=>run(key,time,period,dt);
 for(const side of [-1,1]){
  start();playing=true;
  shoulder(side);go('',.06);shoulder(0);go('',.9);
  assert(Math.abs(yaw-side*Math.PI/50)<.001&&bank===0&&pos.x*side>0);
  start();shoulder(side);go('',1.35);shoulder(0);go('',.7);
  assert(yaw*side>.306&&yaw*side<.342&&bank===0&&!rollSide);
  const settled=yaw;go('',.3);assert.equal(yaw,settled);
  start();
  shoulder(side);go('',.15);shoulder(side);
  assert.equal(rollSide,0);
  shoulder(0);go('',.4);shoulder(side);shoulder(0);
  assert.equal(rollSide,0);
  shoulder(-side);shoulder(0);assert.equal(rollSide,0);
  start();shoulder(side);shoulder(0);go('',.15);shoulder(side);shoulder(0);
  assert.equal(rollSide,side);
  // Split the last step to sample the exact midpoint at every test rate.
  const steps=Math.floor(.43/dt);
  go('',steps*dt);
  if(.43>steps*dt)fly(.43-steps*dt);
  assert(Math.abs(pos.x-side*24)<1e-6&&pos.y>1000);
  go('',.57);assert(Math.abs(pos.x-side*48)<1e-6&&rollSide===0&&yaw===0);
  for(const button of [side,-side]){
   shoulder(button);shoulder(0);go('',.1);shoulder(button);shoulder(0);
   assert.equal(rollSide,0);
  }
  assert(Math.abs(rollWait-.3)<.02);
  go('',.32);shoulder(-side);shoulder(0);go('',.1);shoulder(-side);shoulder(0);
  assert.equal(rollSide,-side);
  go('',1);assert(Math.abs(pos.x)<1e-6);
  start();
  keys={KeyW:true,[side>0?'KeyD':'KeyA']:true};
  function carve(seconds){
   const initial=yaw;
   for(let i=0;i<Math.round(seconds/dt);i++){
    const before=yaw;
    fly(dt);
    assert((yaw-before)*side>0&&!stalled&&!crash);
   }
   return (yaw-initial)*side
  }
  carve(2);
  const early=carve(1);
  assert(pos.x*side>20&&yaw*side>1.8&&streamline>.98);
  const earlyRadius=horizontal()/early;
  carve(2);
  const late=carve(1);
  assert(late>.35&&late<early&&horizontal()/late>earlyRadius*1.8);
  keys.KeyW=false;keys.KeyS=true;
  const entryHeight=pos.y;
  assert(carve(1)>late*1.6);
  carve(3);
  assert(path>.2&&entryHeight-pos.y<100);
  start();
  for(let i=0;i<Math.round(2/dt);i++)advanceFlight(dt,side*.5,-.5);
  assert(side*yaw>.2&&side*yaw<.8&&path<-.3);
 }
 start();
 pitch=.6;path=-.4;
 const initialX=horizontal(),initialY=airspeed*sin(path);
 boost(dt,true);
 assert(Math.abs(horizontal()-initialX-64*dt*cos(pitch))<1e-8);
 assert(Math.abs(airspeed*sin(path)-initialY-64*dt*sin(pitch))<1e-8);
 start();
 go('KeyE',1);assert(airspeed>65&&Math.abs(reserve-5)<1e-7);
 go('',2);assert(!boosting&&Math.abs(reserve-5.8)<1e-7);
 start();
 go('KeyE',5);assert(boosting&&!spent&&Math.abs(reserve-1)<1e-7);
 go('KeyE',1);assert(spent&&reserve===0);
 unlimitedBoost.checked=true;
 go('KeyE',12);assert(boosting&&!spent&&reserve===6);
 go('',.5);assert(!boosting&&reserve===6);
 unlimitedBoost.checked=false;
 go('KeyE',6);assert(spent&&reserve===0);
 go('KeyE',1);assert(!boosting&&Math.abs(reserve-.4)<1e-7);
 go('',13,2);assert(Math.abs(reserve-5.6)<1e-7);
 go('',1);assert(Math.abs(reserve-6)<1e-7&&!spent);
 start();
 // A controller tap during lockout must not queue a gesture or spend boost.
 airspeed=15;go('',dt);
 for(const pressed of [true,false,true,false]){
  gamepad([{mapping:'standard',axes:[1,-1],buttons:[0,1,2,3,4].map(i=>({pressed:pressed&&i!==3}))}]);
  fly(dt);
  assert(!queued&&!beat&&!boosting&&!superLeft&&!rollSide&&!tapSide&&!bank&&!stick);
 }
 shoulder(0);go('',2.6);
 assert(stalled&&!stallLocked()&&!beat&&!rollWait&&!superWait&&reserve===6);
 // Held controls resume only after the full lockout.
 for(const input of ['KeyW','Space','KeyE','thermal']){
  start();airspeed=15;
  go('',dt);assert(stalled);
  keys={[input]:true,KeyD:true};
  for(let i=1;i<Math.round(2.5/dt);i++){
   if(input==='thermal')rise=26;
   fly(dt);assert(stalled);
   assert(!bank&&!stick&&!beat&&!boosting&&!diveTime&&reserve===6);
  }
  // In freefall even a strong thermal may no longer give enough net climb.
  if(input==='thermal')assert(climbRate()<23);
  assert(!stallLocked());
  fly(dt);assert(bank>0);
  if(input==='thermal')assert(stalled);
  else{
   go(input,2);
   assert(!stalled,input);
  }
 }
 start();
 assert.equal(go('',5).stall,0);
 assert(horizontal()>stallSpeed&&horizontal()<17&&pos.y>990);
 go('',1);assert(stalled&&horizontal()<13);
 go('',4);assert(stalled&&horizontal()<2&&airspeed*sin(path)<-27);
 go('Space',4);assert(!stalled&&path>0);
 start();go('',9);go('KeyW',2);assert(!stalled&&airspeed>35);
 start();
 assert.equal(go('',30,2).stall,0);
 assert(Math.abs(pos.y-1000)<12);
 assert(-pos.z>875&&-pos.z<915);
 start();
 const powered=go('Space',15);
 assert(pos.y>1040&&pos.y<1052&&powered.peak<40);
 assert(-pos.z>515&&-pos.z<545);
 assert(go('',15).stall>0);
 start();
 // Pitch after one second from level flight, at cruise and boost speeds.
 for(const [speed,input,degrees] of [[22,-1,-52.8],[120,-1,-48.8],
   [180,-1,-48.7],[120,-.593,-32.2],[120,1,28.5],[180,1,26.6]]){
  start();airspeed=speed;
  for(let i=0;i<Math.round(1/dt);i++)advanceFlight(dt,0,input);
  assert(Math.abs(pitch*180/PI-degrees)<.5);
  if(input===-1)assert(path<-.6);
 }
 start();go('KeyE',6);go('KeyW',1.35);
 assert(path<-.7&&streamline>0);
 start();
 const dive=go('KeyW',15);
 assert(dive.peak>85&&dive.peak<103);
 // Releasing the stick preserves the glide. Pulling back redirects speed
 // progressively faster, measured one second after the same dive.
 for(const [input,expected] of [[0,33.97],[.5,37.16],[1,40.44]]){
  start();go('KeyW',3);
  for(let i=0;i<Math.round(1/dt);i++)advanceFlight(dt,0,input);
  assert(Math.abs(horizontal()-expected)<.15);
 }
 start();
 // Exercise raw stick travel through the dead zone and pitch mapping.
 pad={axes:[0,-.6]};
 go('',3);assert.equal(streamline,0);
 start();pad.axes[1]=-.65;
 go('',1.28);assert.equal(streamline,0);
 go('',.04);assert(streamline>0);
 go('',1);assert(streamline>.98);
 pad.axes[1]=0;go('',1);assert(streamline<.01);
 pad=null;
 start();
 go('KeyW',1.28);assert.equal(streamline,0);
 go('KeyW',.04);assert(streamline>0);
 go('KeyW',1.68);
 assert(airspeed>40&&path<-1&&streamline>.98);
 const y=pos.y,entry=airspeed;
 const pull=go('KeyS',3.4);
 assert(streamline<.01);
 assert(y-pull.low>34&&y-pull.low<38&&pos.y>pull.low+9&&path>.6);
 assert(airspeed<27&&pos.y+airspeed**2/19.62<y+entry**2/19.62);
 start();
 go('KeyS',2);assert(stalled);
 go('KeyW',2);assert(!stalled&&airspeed>16&&path< -1);
 go('KeyW',1);assert(airspeed>23);
 start();
 go('KeyS',2);assert(stallLocked());
 go('Space',2.5-stallTime);assert(!beat&&stalled);
 go('Space',4);assert(!stalled&&path>0);
 start();
 const pressX=pressed=>gamepad([{mapping:'standard',axes:[0,0],buttons:[false,false,pressed].map(pressed=>({pressed}))}]);
 pressX(true);pressX(false);
 const beforeBurst=horizontal();
 boost(dt,true);
 assert(Math.abs(horizontal()-beforeBurst-160*dt)<1e-8&&reserve===6);
 go('',1);assert(boosting&&superLeft>0);
 pressX(true);
 go('',1-dt);assert(boosting&&Math.abs(superLeft-.5)<1e-7&&superWait===0);
 go('',.5);assert(superLeft===0&&Math.abs(superWait-20)<1e-7);
 const beforeChime=chimes;
 unlimitedBoost.checked=true;
 for(let i=0;i<Math.round(19/dt);i++)boost(dt,false);
 pressX(false);pressX(true);
 assert(!boosting&&!superLeft&&Math.abs(superWait-1)<1e-7);
 assert(chimes===beforeChime&&rechargedAt===null);
 for(let i=0;i<Math.round(1/dt);i++)boost(dt,false);
 assert(chimes===beforeChime+1&&rechargedAt!==null);
 boost(dt,false);assert.equal(chimes,beforeChime+1);
 pressX(true);assert(!superWait&&!superLeft);
 pressX(false);pressX(true);assert.equal(superLeft,2.5);
 assert.equal(rechargedAt,null);
 pressX(false);unlimitedBoost.checked=false;
 start();
 go('KeyD',2);assert(yaw>.5&&pos.y<999);
 const heading=yaw;
 go('',2);assert(yaw>heading&&Math.abs(bank)<.01);
 start();go('KeyD',5);assert(stalled);
 start();
 const [x,z]=currents[0][0];
 // Glide into the core and slow below stall speed, then leave the lift.
 pos.set(x,125,z+55);
 assert.equal(go('',5.6).stall,0);
 assert(horizontal()<stallSpeed&&climbRate()>23);
 pos.x=x+radius;
 go('',.5);assert(climbRate()<23&&stalled);
 // The threshold uses net climb, including sink relative to the air.
 for(const [lift,expected] of [[25,true],[25.1,false]]){
  start();airspeed=15;path=Math.asin(-2/airspeed);rise=lift;
  advanceFlight(dt,0,0);assert.equal(stalled,expected);
 }
 start();
 pos.set(x,125,z+radius);
 assert.equal(updraft(),0);
 go('',.5);assert(rise>0&&rise<2);
 go('Space',5);assert(rise>24&&pos.y>200);
 pos.x=x+radius;
 go('',1);assert(rise>14&&rise<18);
 go('',3);assert(rise<1);
 start();pos.y=124;
 go('',50);assert(crash);
 console.log('Passed at',1/dt,'Hz. Pull-out drop', (y-pull.low).toFixed(1),'m, dive peak',dive.peak.toFixed(1),'m/s');
}
`)




