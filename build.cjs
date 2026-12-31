const fs=require('fs'),read=file=>fs.readFileSync(file,'utf8');
const sources={
  shoal:'music-5.2s-c184e56945a7.wav',
  otto:'music-10s-a0da7440b304.wav',
  ink:'music-10s-a0da7440b304.wav',
  "waves": "music-14s-48b03981683b.wav",
  "hawk": "music-4.6s-66824365f5d6.wav",
  "mixer": "music-5.2s-bce40e9ce3e3.wav",
  "toaster": "music-2.4s-04c83ae22a0d.wav",
  "purr": "music-7.2s-272afbaba6c4.wav",
  "squeak": "music-2.6s-1146aa28bfde.wav",
  "baa": "music-1.7s-4a551e03245c.wav",
  "pop": "music-1.6s-ff157eb803ec.wav",
  "whinny": "music-5.4s-9a62bb34e4d6.wav",
  "hoof": "music-1.2s-e2aa315967ff.wav",
  "snore": "music-6.4s-f526085eb16c.wav",
  "resonance": "music-8s-1e38a5d5510d.wav",
  "starfall": "music-8.6s-86898cea18aa.wav",
  "bee": "music-4.8s-336b3e7f5d35.wav",
  "dragon": "music-5.8s-7b6ddb2cd36f.wav",
  "butterfly": "music-7.2s-8f66898a0e21.wav",
  "frostwing": "music-4.4s-6546d638b75d.wav",
  "horn": "music-1.1s-53d6198372c3.wav",
  "plane": "music-5s-554e6db1631d.wav",
  "gull": "music-3.6s-26a83156131c.wav",
  "wind": "music-9s-407ad2309ce4.wav",
  "flap": "music-0.8s-3be678e62a35.wav",
  "wipeout": "music-1.6s-a82ad59af193.wav",
  "boost": "music-3.5s-2a76ede54fd8.wav",
  "superBoost": "music-2s-635cf71fca4a.wav",
  "recharge": "music-1.5s-5c035f02adc7.wav",
  "pause": "music-0.5s-457dfdc5a07e.wav",
  "resume": "music-0.5s-daee6b14288f.wav"
};
const clips={};
// Stagger the two canyon reflections slightly across the stereo field.
function canyonCry(data){
 const out=Buffer.from(data);
 for(let ch=0;ch<4;ch+=2){
  for(const [delay,gain] of [[.36+.013*ch,.24],[.79-.017*ch,.13],[1.28+.01*ch,.06]]){
   const offset=Math.round(delay*48000)*4;
   for(let i=offset+ch;i<out.length;i+=4)
    out.writeInt16LE(Math.round(out.readInt16LE(i)+gain*data.readInt16LE(i-offset)),i)
  }
 }
 return out
}
// Layer a softened motor over the beaters. Both use the same loop seam.
function mixerLoop(data){
 const motor=fs.readFileSync('sounds/music-4.5s-1a0fada6a8f9.wav');
 for(let ch=0;ch<4;ch+=2){
  let low=0;
  for(let i=ch;i<data.length;i+=4){
   low+=.14*(motor.readInt16LE(44+48000*4*.6+i)-low);
   data.writeInt16LE(Math.round(low+.89*data.readInt16LE(i)),i)
  }
 }
 return data
}
// Reuse the recorded impact for two lighter, faster bounces. Mix once
// while packing so the entire tumble plays as one non-looping clip.
function tumble(data){
 const mix=Buffer.alloc(1.55*48000*4);
 for(const [delay,rate,gain] of [[0,1,1],[.42,1.13,.53],[.73,1.26,.27]]){
  const start=Math.round(delay*48000);
  for(let i=0;start+i<mix.length/4;i++){
   const frame=i*rate,j=Math.floor(frame),fraction=frame-j;
   if(j+1>=data.length/4)break;
   for(let ch=0;ch<4;ch+=2){
    const src=j*4+ch,dst=(start+i)*4+ch;
    const sample=data.readInt16LE(src)*(1-fraction)+data.readInt16LE(src+4)*fraction;
    const value=mix.readInt16LE(dst)+sample*gain*Math.min(1,i/96);
    mix.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(value))),dst)
   }
  }
 }
 return mix
}
// Round off the dry wing clicks and give the glass chimes a soft stereo tail.
function butterflyLoop(data){
 const out=Buffer.alloc(data.length);
 for(let ch=0;ch<4;ch+=2){
  const delay=4*Math.round(48000*(ch?.287:.213));
  let low=0;
  for(let i=ch;i<data.length;i+=4){
   low+=.49*(data.readInt16LE(i)-low);
   const echo=i>=delay?out.readInt16LE(i-delay):0;
   out.writeInt16LE(Math.round(5500*Math.tanh(low/310)+.34*echo),i)
  }
 }
 return out
}
// Blend the call with a slower, delayed copy for a low resonant undertone.
function dragonCall(data){
 const out=Buffer.alloc(data.length),frames=data.length/4;
 for(let ch=0;ch<4;ch+=2){
  const sample=i=>data.readInt16LE(i*4+ch);
  for(let i=0;i<frames;i++){
   const t=Math.max(0,(i-7200)*.68),k=Math.floor(t);
   const low=sample(k)+(sample(k+1)-sample(k))*(t-k);
   const fade=Math.min(1,i/1600,(frames-i)/16000);
   out.writeInt16LE(Math.round((sample(i)+.66*low)*fade),i*4+ch)
  }
 }
 return out
}
for(const [key,file] of Object.entries(sources)){
 const wav=fs.readFileSync('sounds/'+file);
 // PCM16 stereo at 48 kHz. Keep the original files untouched.
 if(wav.toString('ascii',36,40)!=='data'||wav.readUInt32LE(24)!==48000||
    wav.readUInt16LE(22)!==2||wav.readUInt16LE(34)!==16)throw Error(file);
 const start={shoal:0,waves:0,hawk:0,baa:.19,pop:0,whinny:0,hoof:.087,snore:0,resonance:0,starfall:0,bee:.2,dragon:0,butterfly:0,frostwing:0,horn:0,plane:.18,gull:2.72,wind:.75,flap:.079,wipeout:.215,boost:.11,superBoost:0,recharge:0,pause:.018,resume:.02}[key];
 // Keep just the opening pair of squeaks. Loop three steady cat breaths.
 const trimmed=key==='otto'?wav.subarray(44,44+4*374400):
  key==='ink'?wav.subarray(44+4*375360,44+4*448800):
  key==='mixer'?wav.subarray(44+48000*4*.75,44+Math.round(48000*4.1)*4):
  key==='toaster'?wav.subarray(44+48000*4*.09,44+48000*4*.93):
  key==='squeak'?wav.subarray(44,44+48000*4*.88):
  key==='purr'?wav.subarray(44+48000*4*1.65,44+48000*4*6.95):wav.subarray(44+Math.round(start*48000)*4);
 // Isolate the quiet gull cry from the low background wash, fading both ends.
 if(key==='gull')for(let ch=0;ch<4;ch+=2){
  let low=0;
  for(let i=ch;i<trimmed.length;i+=4){
   const v=trimmed.readInt16LE(i);
   low+=.05*(v-low);
   const fade=Math.max(0,Math.min(1,i/19200,(96000-i)/28800));
   trimmed.writeInt16LE(Math.round((v-low)*24*fade),i)
  }
 }
 const processClip={wipeout:tumble,butterfly:butterflyLoop,dragon:dragonCall,mixer:mixerLoop,hawk:canyonCry}[key];
 const data=processClip?processClip(trimmed):trimmed;
 // Blend the last part of the recording into its beginning. Playback
 // resumes immediately after the portion already heard in the crossfade.
 const overlap={shoal:.85,otto:.68,waves:1.45,mixer:.42,purr:.55,resonance:1.65,wind:.85,boost:.32,plane:.65,butterfly:.72,bee:.42}[key]||0;
 const end=key==='boost'?Math.round(1.77*48000)*4:key==='hoof'?.24*48000*4:data.length;
 const length=Math.round(overlap*48000);
 for(let i=0;i<length;i++){
  const angle=i/(length-1)*Math.PI/2;
  for(let ch=0;ch<4;ch+=2){
   const p=end-4*(length-i)+ch;
   data.writeInt16LE(Math.round(data.readInt16LE(p)*Math.cos(angle)+data.readInt16LE(i*4+ch)*Math.sin(angle)),p)
  }
 }
 const out=Buffer.concat([wav.subarray(0,44),data.subarray(0,end)]);
 out.writeUInt32LE(out.length-8,4);out.writeUInt32LE(end,40);
 clips[key]={audio:out.toString('base64'),loopStart:overlap}
}
fs.writeFileSync('samples.js','const flightSamples='+JSON.stringify(clips)+';');
let html=read('index.html');
for(const script of ['three.min.js','samples.js','audio.js','landscapes.js','astral.js','sky-whale.js','sky-sprites.js','astral-caverns.js','clover-parade.js','jade-dragon.js','jade-lotus.js','jade-water.js','hollow.js','hollow-wildlife.js','swallowtail.js','sun-hawk.js','frostbird.js','ice-palace.js','lake-station.js','pegasus.js','cloud-life.js','cloud-dreams.js','breakfast.js','shoals.js','otto.js','reef.js','sky-kitchen.js','flight.js']){
 const license=script==='three.min.js'?'/*'+read('THREE-LICENSE.txt')+'*/\n':'';
 html=html.replace('<script src="'+script+'"></script>',()=>'<script>'+license+read(script)+'</script>')
}
fs.writeFileSync('Driftwing.html',html);
