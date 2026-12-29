// Playback only. All effects come from the recordings packed by build.cjs.
const flightAudio=(()=>{
 const toggle=document.getElementById('sound');
 const enable=document.getElementById('enableSound');
 const showUnlock=()=>{enable.hidden=!(active&&toggle.checked&&ctx?.state==='suspended')};
 try{toggle.checked=localStorage.getItem('driftwing.sound')!=='off'}catch{}
 let ctx,master,flight,wind,sparkle,ready,active=false,sequence=0;
 let gullPan,nextCall=0,reply=false;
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
 function unlock(){
  if(!toggle.checked||!window.AudioContext)return;
  if(!ctx){
   ctx=new AudioContext();
   ctx.onstatechange=showUnlock;
   master=ctx.createGain();master.connect(ctx.destination);
   flight=ctx.createGain();flight.gain.value=0;flight.connect(master);
   gullPan=ctx.createStereoPanner();gullPan.connect(flight);
   planePan=ctx.createStereoPanner();planePan.connect(flight);
   hornPan=ctx.createStereoPanner();hornPan.connect(flight);
   ready=Promise.all(Object.entries(flightSamples).map(async ([key,clip])=>{
    const bytes=Uint8Array.from(atob(clip.audio),c=>c.charCodeAt(0));
    buffers[key]=await ctx.decodeAudioData(bytes.buffer)
   })).then(()=>{
    wind=voice('wind',0,.85);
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
  if(on)unlock();
  showUnlock();
  if(!ctx)return;
  ease(flight.gain,on?1:0,on?.055:.018);
  if(!on){
   stopSparkle();stopBurst();stopWipeout();reply=false;nextCall=0;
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
  if(!wind||!active)return;
  if(crashed||burstTime<0||!toggle.checked)stopBurst();
  if(!toggle.checked)return;
  if(impact&&ctx.state==='running')wipeoutVoice=voice('wipeout',.68);
  const rush=Math.min(1,Math.max(0,speed/90));
  const lift=Math.min(1,rise/26);
  ease(wind.gain,crashed?0:.1+1.58*rush+.32*lift,.18);
  ease(wind.source.playbackRate,.67+.89*rush+.12*lift,.24);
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
  if(!active||!wind||ctx.state!=='running')return;
  if(!toggle.checked||proximity<=0){reply=false;return}
  if(!reply&&proximity<.22)return;
  if(ctx.currentTime<nextCall)return;
  gullPan.pan.value=.68*pan;
  const volume=proximity*proximity*(3-2*proximity);
  voice('gull',volume*(reply?.068:.105),.84+Math.random()*.3,gullPan);
  reply=!reply&&Math.random()<.45;
  nextCall=ctx.currentTime+(reply?.65+Math.random()*.6:4+Math.random()*5)
 }
 function city(carDistance,carPan,planeDistance,pan,approach){
  if(!active||!wind||ctx.state!=='running')return;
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
  if(active&&toggle.checked&&wind&&ctx.state==='running')voice('recharge',.28)
 }
 return {setPlaying,flap,update,recharge,gulls,city}
})();
