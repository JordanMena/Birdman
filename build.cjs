const fs=require('fs'),read=file=>fs.readFileSync(file,'utf8');
const sources={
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
for(const [key,file] of Object.entries(sources)){
 const wav=fs.readFileSync('sounds/'+file);
 // PCM16 stereo at 48 kHz. Keep the original files untouched.
 if(wav.toString('ascii',36,40)!=='data'||wav.readUInt32LE(24)!==48000||
    wav.readUInt16LE(22)!==2||wav.readUInt16LE(34)!==16)throw Error(file);
 const start={horn:0,plane:.18,gull:2.72,wind:.75,flap:.079,wipeout:.215,boost:.11,superBoost:0,recharge:0,pause:.018,resume:.02}[key];
 const trimmed=wav.subarray(44+Math.round(start*48000)*4);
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
 const data=key==='wipeout'?tumble(trimmed):trimmed;
 // Blend the last part of the recording into its beginning. Playback
 // resumes immediately after the portion already heard in the crossfade.
 const overlap={wind:.85,boost:.32,plane:.65}[key]||0;
 const end=key==='boost'?Math.round(1.77*48000)*4:data.length;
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
for(const script of ['three.min.js','samples.js','audio.js','landscapes.js','jade-dragon.js','jade-water.js','hollow.js','sky-kitchen.js','flight.js']){
 const license=script==='three.min.js'?'/*'+read('THREE-LICENSE.txt')+'*/\n':'';
 html=html.replace('<script src="'+script+'"></script>',()=>'<script>'+license+read(script)+'</script>')
}
fs.writeFileSync('Driftwing.html',html);
