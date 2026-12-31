// Playback only. All effects come from the recordings packed by build.cjs.
const flightAudio=(()=>{
 const toggle=document.getElementById('sound');
 const enable=document.getElementById('enableSound');
 const showUnlock=()=>{enable.hidden=!(active&&toggle.checked&&ctx?.state==='suspended')};
 try{toggle.checked=localStorage.getItem('driftwing.sound')!=='off'}catch{}
 let ctx,master,flight,ambience,sparkle,ready,active=false,sequence=0;
 let gullPan,nextCall=0,reply=false;
 const stopCalls=[];
 let hoofPan,lastStride=null;
 let butterflyPan,flutter;
 const buzzing=[];
 const resonances=[];
 let engine,planePan,hornPan,nextHorn=0;
 const buffers={};
 const ease=(param,value,seconds)=>param.setTargetAtTime(value,ctx.currentTime,seconds);
 function voice(key,volume,rate=1,bus=flight,offset=0){
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=buffers[key];
  source.playbackRate.value=rate;
  source.loop=flightSamples[key].loopStart>0;
  source.loopStart=flightSamples[key].loopStart;
  gain.gain.value=volume;
  source.connect(gain).connect(bus);
  source.start(0,offset);
  return {source,gain:gain.gain}
 }
 function selectAmbience(){
  const key=level===9?'waves':'wind';
  if(ambience?.key===key)return;
  if(ambience)ambience.source.stop();
  ambience={key,...voice(key,0,key==='waves'?1:.85)}
 }
 function unlock(){
  if(!toggle.checked||!window.AudioContext)return;
  if(!ctx){
   ctx=new AudioContext();
   ctx.onstatechange=showUnlock;
   master=ctx.createGain();master.connect(ctx.destination);
   flight=ctx.createGain();flight.gain.value=0;flight.connect(master);
   gullPan=ctx.createStereoPanner();gullPan.connect(flight);
   hoofPan=ctx.createStereoPanner();hoofPan.connect(flight);
   butterflyPan=ctx.createStereoPanner();butterflyPan.connect(flight);
   planePan=ctx.createStereoPanner();planePan.connect(flight);
   hornPan=ctx.createStereoPanner();hornPan.connect(flight);
   ready=Promise.all(Object.entries(flightSamples).map(async ([key,clip])=>{
    const bytes=Uint8Array.from(atob(clip.audio),c=>c.charCodeAt(0));
    buffers[key]=await ctx.decodeAudioData(bytes.buffer)
   })).then(()=>{
    selectAmbience();
    return true
   }).catch(error=>{console.warn('Sound effects unavailable',error);return false})
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }
 // Gamepad input alone does not unlock audio in every browser.
 for(const event of ['pointerdown','keydown','touchend'])addEventListener(event,()=>{
  if(active||ctx)unlock()
 },{capture:true});
 enable.onclick=unlock;
 toggle.onchange=()=>{
  try{localStorage.setItem('driftwing.sound',toggle.checked?'on':'off')}catch{}
  if(toggle.checked)unlock();
  if(master)ease(master.gain,toggle.checked?1:0,.015)
 };
 function stopSparkle(){
  if(!sparkle)return;
  ease(sparkle.gain,0,.085);
  sparkle.source.stop(ctx.currentTime+.48);
  sparkle=null
 }
 let burstVoice,wipeoutVoice,wasCrashed=false;
 function stopWipeout(){
  if(!wipeoutVoice)return;
  ease(wipeoutVoice.gain,0,.01);
  wipeoutVoice.source.stop(ctx.currentTime+.05);
  wipeoutVoice=null
 }
 function stopBurst(){
  if(!burstVoice)return;
  ease(burstVoice.gain,0,.015);
  burstVoice.source.stop(ctx.currentTime+.08);
  burstVoice=null
 }
 function setPlaying(on){
  if(active===on)return;
  active=on;
  const id=++sequence;
  if(on){
   unlock();
   if(ambience)selectAmbience()
  }
  showUnlock();
  if(!ctx)return;
  ease(flight.gain,on?1:0,on?.055:.018);
  if(!on){
   stopSparkle();stopBurst();stopWipeout();reply=false;nextCall=0;
   for(const stop of stopCalls)stop();
   lastStride=null;
   if(flutter){flutter.source.stop(ctx.currentTime+.12);flutter=null}
   for(const bee of buzzing)if(bee)bee.source.stop(ctx.currentTime+.12);
   buzzing.length=0;
   for(const tone of resonances)if(tone)tone.source.stop(ctx.currentTime+.12);
   resonances.length=0;
   if(engine){engine.source.stop(ctx.currentTime+.12);engine=null}
   nextHorn=0
  }
  ready.then(ok=>{
   if(ok&&id===sequence&&toggle.checked&&ctx.state==='running')
    voice(on?'resume':'pause',on?.39:.27,1,master)
  })
 }
 function flap(){
  if(!active||!toggle.checked||!ready)return;
  const id=sequence;
  ready.then(ok=>{
   if(ok&&id===sequence&&ctx.state==='running')voice('flap',.44,.9+Math.random()*.13)
  })
 }
 function update(speed,rise,boost,crashed,burstTime,burstDuration){
  // The crash countdown stays positive throughout the animation.
  // Remember its edge even while muted or paused to avoid late impacts.
  const impact=crashed&&!wasCrashed;
  wasCrashed=!!crashed;
  if(!crashed||!toggle.checked)stopWipeout();
  if(!ambience||!active)return;
  if(crashed||burstTime<0||!toggle.checked)stopBurst();
  if(!toggle.checked)return;
  if(impact&&ctx.state==='running')wipeoutVoice=voice('wipeout',.68);
  if(ambience.key==='waves'){
   // Keep the gentle swell at its natural pace, even during dives.
   ease(ambience.gain,crashed?0:12,.25)
  }else{
   const rush=Math.min(1,Math.max(0,speed/90));
   const lift=Math.min(1,rise/26);
   ease(ambience.gain,crashed?0:.1+1.58*rush+.32*lift,.18);
   ease(ambience.source.playbackRate,.67+.89*rush+.12*lift,.24)
  }
  if(burstTime>=0&&!crashed){
   stopSparkle();
   if(!burstVoice){
    const rate=buffers.superBoost.duration/burstDuration;
    burstVoice=voice('superBoost',.78,rate,flight,burstTime<.1?0:burstTime*rate)
   }
  }else if(boost&&!crashed){
   if(!sparkle){
    sparkle=voice('boost',0);
    ease(sparkle.gain,.86,.025)
   }
  }else stopSparkle()
 }
 // One shared cooldown keeps neighboring flocks from calling over one another.
 function gulls(proximity,pan){
  if(!active||!ambience||ctx.state!=='running')return;
  if(!toggle.checked||proximity<=0){reply=false;return}
  if(!reply&&proximity<.22)return;
  if(ctx.currentTime<nextCall)return;
  gullPan.pan.value=.68*pan;
  const volume=proximity*proximity*(3-2*proximity);
  voice('gull',volume*(reply?.068:.105),.84+Math.random()*.3,gullPan);
  reply=!reply&&Math.random()<.45;
  nextCall=ctx.currentTime+(reply?.65+Math.random()*.6:4+Math.random()*5)
 }
 // Keep the voice, panning and cooldown independent for overlapping calls.
 function creatureCall(key,range,fade,volume,rate,interval){
  let callPan,creatureVoice,nextCreature=0;
  stopCalls.push(()=>{
   if(creatureVoice){creatureVoice.source.stop(ctx.currentTime+.1);creatureVoice=null}
   nextCreature=0
  });
  return (distance,pan)=>{
   if(!active||!ambience||ctx.state!=='running')return;
   const now=ctx.currentTime;
   let began=false;
   if(distance<range&&toggle.checked&&now>=nextCreature){
    if(!callPan){callPan=ctx.createStereoPanner();callPan.connect(flight)}
    callPan.pan.value=.8*pan;
    const call=voice(key,0,rate+Math.random()*.08,callPan);
    creatureVoice=call;
    began=true;
    call.source.onended=()=>{if(creatureVoice===call)creatureVoice=null};
    nextCreature=now+interval+Math.random()*6
   }
   if(!creatureVoice)return;
   const near=toggle.checked?Math.max(0,1-distance/fade):0;
   ease(creatureVoice.gain,volume*near*near*(3-2*near),.065);
   ease(callPan.pan,.8*pan,.095)
   return began
  }
 }
 const frostwing=creatureCall('frostwing',185,265,.54,.96,10);
 const hawk=creatureCall('hawk',485,685,.39,.78,11);
 const dragon=creatureCall('dragon',340,510,.44,.8,15);
 const sheep=creatureCall('baa',156,232,.32,.93,4);
 const squeak=creatureCall('squeak',310,435,.27,.89,3);
 function localLoop(key,range,gain,rate=1){
  let loop;
  function fadeOut(){
   if(!loop)return;
   ease(loop.gain,0,.09);
   loop.source.stop(ctx.currentTime+.5);
   loop=null
  }
  stopCalls.push(fadeOut);
  return (distance,pan)=>{
   if(!active||!ambience||ctx.state!=='running')return;
   const near=toggle.checked?Math.min(1,Math.max(0,(range-distance)/(range-80))):0;
   if(!near)return fadeOut();
   if(!loop){
    const stereo=ctx.createStereoPanner();stereo.connect(flight);
    stereo.pan.value=.7*pan;
    loop={...voice(key,0,rate,stereo),stereo};
    loop.source.onended=()=>stereo.disconnect()
   }
   ease(loop.gain,gain*near*near*(3-2*near),.14);
   ease(loop.stereo.pan,.7*pan,.1)
  }
 }
 const shoal=localLoop('shoal',175,3.8,.84);
 const otto=localLoop('otto',430,2.5,.85);
 function ink(distance,pan){
  if(!active||!toggle.checked||!ambience||ctx.state!=='running'||distance>230)return;
  const stereo=ctx.createStereoPanner();stereo.connect(flight);
  stereo.pan.value=.65*pan;
  const jet=voice('ink',.68,.84,stereo);
  jet.source.onended=()=>stereo.disconnect()
 }
 const purr=localLoop('purr',360,.68);
 const mixer=localLoop('mixer',630,.78,.92);
 function toaster(distance,pan){
  if(!active||!toggle.checked||!ambience||ctx.state!=='running'||distance>=900)return;
  const stereo=ctx.createStereoPanner();stereo.connect(flight);
  stereo.pan.value=.75*pan;
  const snap=voice('toaster',.72*(1-distance/900),.96+.08*Math.random(),stereo);
  snap.source.onended=()=>stereo.disconnect()
 }
 function drip(distance,pan){
  if(distance<440)bubblePop(pan,.15*(1-distance/440)**2,.66)
 }
 function bubblePop(pan,gain=.24,rate=.88+.26*Math.random()){
  if(!active||!toggle.checked||!ambience||ctx.state!=='running')return;
  const stereo=ctx.createStereoPanner();stereo.connect(flight);
  stereo.pan.value=.6*pan;
  const pop=voice('pop',gain,rate,stereo);
  pop.source.onended=()=>stereo.disconnect()
 }
 const snore=creatureCall('snore',270,390,.27,1.07,7);
 const starfall=creatureCall('starfall',320,490,.43,.86,17);
 const whinny=creatureCall('whinny',235,355,.35,.88,13);
 // Contact phases in the leg animation, with heavier hind hoofbeats.
 const footfalls=[[.169,1.04,.155],[.331,.97,.13],[.506,.84,.19],[.668,.9,.16]];
 function pegasus(distance,pan,stride){
  whinny(distance,pan);
  const before=lastStride;
  lastStride=stride;
  if(!active||!toggle.checked||!ambience||ctx.state!=='running'||distance>=270)return;
  ease(hoofPan.pan,.8*pan,.06);
  if(before===null||stride<=before||stride-before>.14)return;
  const near=1-distance/270;
  for(const [phase,rate,gain] of footfalls){
   if(Math.floor(stride-phase)>Math.floor(before-phase))
    voice('hoof',gain*near*near*(3-2*near),rate+Math.random()*.045,hoofPan)
  }
 }
 // Gentle glass harmonics, strongest on the inner approach to each site.
 function landmark(i,distance,pan){
  if(!active||!ambience||ctx.state!=='running')return;
  const near=toggle.checked?Math.min(1,Math.max(0,(355-distance)/275)):0;
  let tone=resonances[i];
  if(!near&&tone){
   ease(tone.gain,0,.11);
   tone.source.stop(ctx.currentTime+.7);
   resonances[i]=null;
   return
  }
  if(!near)return;
  if(!tone){
   const stereo=ctx.createStereoPanner();stereo.connect(flight);
   stereo.pan.value=.64*pan;
   tone=resonances[i]={...voice('resonance',0,[.84,1.12,.66,1][i],stereo,i*1.3),stereo}
  }
  ease(tone.gain,.145*near*near*(3-2*near),.24);
  ease(tone.stereo.pan,.64*pan,.18)
 }
 function butterfly(distance,pan){
  if(!active||!ambience||ctx.state!=='running')return;
  const near=toggle.checked?Math.max(0,1-distance/225):0;
  if(!flutter){
   if(!near)return;
   butterflyPan.pan.value=.78*pan;
   flutter=voice('butterfly',0,.84,butterflyPan)
  }
  ease(flutter.gain,.55*near*near*(3-2*near),.13);
  ease(butterflyPan.pan,.78*pan,.12)
 }
 function bee(i,distance,pan,lift){
  if(!active||!ambience||ctx.state!=='running')return;
  const near=toggle.checked?Math.max(0,1-distance/115):0;
  let b=buzzing[i];
  if(!b){
   if(!near)return;
   const stereo=ctx.createStereoPanner();stereo.connect(flight);
   stereo.pan.value=.85*pan;
   b=buzzing[i]={...voice('bee',0,1,stereo,i*1.31),stereo}
  }
  ease(b.gain,.19*near*near,.065);
  ease(b.stereo.pan,.85*pan,.085);
  ease(b.source.playbackRate,1.04+i*.095+.065*lift,.09)
 }
 function city(carDistance,carPan,planeDistance,pan,approach){
  if(!active||!ambience||ctx.state!=='running')return;
  if(!toggle.checked){
   if(engine)engine.gain.value=0;
   return
  }
  if(!engine)engine=voice('plane',0,1,planePan);
  const near=Math.max(0,1-planeDistance/850);
  ease(engine.gain,1.25*near*near,.18);
  ease(engine.source.playbackRate,1+.075*approach*near,.15);
  ease(planePan.pan,.82*pan,.1);
  if(!nextHorn)nextHorn=ctx.currentTime+2+Math.random()*3;
  if(carDistance<290&&ctx.currentTime>=nextHorn){
   hornPan.pan.value=.77*carPan;
   voice('horn',1.6*(1-carDistance/290),.85+Math.random()*.27,hornPan);
   nextHorn=ctx.currentTime+6+Math.random()*9
  }
 }
 function recharge(){
  if(active&&toggle.checked&&ambience&&ctx.state==='running')voice('recharge',.28)
 }
 return {setPlaying,shoal,otto,ink,flap,update,recharge,gulls,city,frostwing,hawk,butterfly,dragon,starfall,snore,pegasus,landmark,bee,sheep,bubblePop,squeak,purr,drip,mixer,toaster}
})();
