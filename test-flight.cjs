const T=require('three'),assert=require('node:assert/strict');
const s=require('fs').readFileSync('flight.js','utf8');
const part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b));
const camera={updateProjectionMatrix(){}},uniforms={offset:{value:{set(){}}}};
const wrap=x=>x,$=()=>({style:{}});
const flightAudio={flap(){}};
eval(part('const {sin','const uniforms')+part('let diveTime=','function help')+
 part('const down','function hit')+part('const beatLength','// Tapered')+`
function hit(){return pos.y<=.55}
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
  for(let i=0;i<Math.round(2/dt);i++)advanceFlight(dt,side*.5,-.5,0);
  assert(side*yaw>.2&&side*yaw<.8&&path<-.3);
 }
 start();
 pitch=.6;path=-.4;
 const initialX=horizontal(),initialY=airspeed*sin(path);
 boost(dt,true);
 assert(Math.abs(horizontal()-initialX-32*dt*cos(pitch))<1e-8);
 assert(Math.abs(airspeed*sin(path)-initialY-32*dt*sin(pitch))<1e-8);
 start();
 go('KeyE',1);assert(airspeed>42&&Math.abs(reserve-2)<1e-7);
 go('',2);assert(!boosting&&Math.abs(reserve-2.4)<1e-7);
 start();
 go('KeyE',3);assert(spent&&reserve===0);
 go('KeyE',1);assert(!boosting&&Math.abs(reserve-.2)<1e-7);
 go('',14,2);assert(Math.abs(reserve-3)<1e-7&&!spent);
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
 start();
 const powered=go('Space',15);
 assert(pos.y>1040&&powered.peak<30);
 start();
 const dive=go('KeyW',15);
 assert(dive.peak>85&&dive.peak<103);
 start();
 go('KeyW',1.8);assert.equal(streamline,0);
 go('KeyW',1.2);
 assert(airspeed>40&&path<-1&&streamline>.98);
 const y=pos.y,entry=airspeed;
 const pull=go('KeyS',3.4);
 assert(streamline<.01);
 assert(y-pull.low>30&&y-pull.low<50&&pos.y>pull.low+9&&path>.6);
 assert(airspeed<27&&pos.y+airspeed**2/19.62<y+entry**2/19.62);
 start();
 go('KeyS',2);assert(stalled);
 go('KeyW',2);assert(!stalled&&airspeed>16&&path< -1);
 go('KeyW',1);assert(airspeed>23);
 start();
 go('KeyS',2);go('Space',4);assert(!stalled&&path>0);
 start();
 go('ShiftLeft',2);assert(airspeed<15);
 start();
 go('KeyD',2);assert(yaw>.5&&pos.y<999);
 const heading=yaw;
 go('',2);assert(yaw>heading&&Math.abs(bank)<.01);
 start();go('KeyD',5);assert(stalled);
 start();
 const [x,z]=currents[0][0];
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




