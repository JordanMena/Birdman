const fs=require('fs'),read=file=>fs.readFileSync(file,'utf8');
const sources={
  "wind": "music-9s-407ad2309ce4.wav",
  "flap": "music-0.8s-3be678e62a35.wav",
  "boost": "music-3.5s-2a76ede54fd8.wav",
  "superBoost": "music-2s-635cf71fca4a.wav",
  "pause": "music-0.5s-457dfdc5a07e.wav",
  "resume": "music-0.5s-daee6b14288f.wav"
};
const clips={};
for(const [key,file] of Object.entries(sources)){
 const wav=fs.readFileSync('sounds/'+file);
 // PCM16 stereo at 48 kHz. Keep the original files untouched.
 if(wav.toString('ascii',36,40)!=='data'||wav.readUInt32LE(24)!==48000||
    wav.readUInt16LE(22)!==2||wav.readUInt16LE(34)!==16)throw Error(file);
 const start={wind:.75,flap:.079,boost:.11,superBoost:0,pause:.018,resume:.02}[key];
 const data=wav.subarray(44+Math.round(start*48000)*4);
 // Blend the last part of the recording into its beginning. Playback
 // resumes immediately after the portion already heard in the crossfade.
 const overlap={wind:.85,boost:.32}[key]||0;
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
for(const script of ['three.min.js','samples.js','audio.js','landscapes.js','sky-kitchen.js','flight.js']){
 const license=script==='three.min.js'?'/*'+read('THREE-LICENSE.txt')+'*/\n':'';
 html=html.replace('<script src="'+script+'"></script>',()=>'<script>'+license+read(script)+'</script>')
}
fs.writeFileSync('Driftwing.html',html);
