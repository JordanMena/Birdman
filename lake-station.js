// The platforms follow the straight southern rail; the concourse faces the lake.
function stationDistance(x,z){
 const [a,b,w,d]=frostSites[4];
 return Math.max(Math.abs(x-a)/w,Math.abs(z-b)/d)
}
let stationTrim,stationGlass;
let stationDial,stationBoard,stationCanopy,clockMinute=-1;

function stationTexture(w,h){
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map})
}
function updateStationClock(time){
 const minute=608+Math.floor(time/3);
 if(!stationDial||minute===clockMinute)return;
 clockMinute=minute;
 const map=stationDial.map,g=map.image.getContext('2d');
 g.save();g.translate(256,256);
 g.fillStyle='#ffedbc';g.fillRect(-256,-256,512,512);
 g.fillStyle='#1b3043';g.textAlign='center';g.textBaseline='middle';g.font='bold 50px Georgia';
 for(let i=0;i<60;i++){
  const a=i*Math.PI/30;
  g.save();g.rotate(a);g.fillRect(-3,-244,6,i%5?10:19);g.restore();
  if(i%5===0)g.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],187*sin(a),-187*cos(a))
 }
 for(const [period,length,width] of [[720,123,24],[60,170,14]]){
  g.save();g.rotate(minute*2*PI/period);
  g.beginPath();g.moveTo(0,-length);g.lineTo(width/2,-length*.65);
  g.lineTo(width*.36,26);g.lineTo(-width*.36,26);g.lineTo(-width/2,-length*.65);g.fill();g.restore()
 }
 g.beginPath();g.arc(0,0,14,0,2*PI);g.fillStyle='#b96925';g.fill();
 g.restore();map.needsUpdate=true
}
function stationDetails(){
 const [x]=frostSites[4],z=railR;
 if(!stationBoard){
  stationDial=stationTexture(512,512);
  stationBoard=stationTexture(1024,128);
  const g=stationBoard.map.image.getContext('2d');
  g.fillStyle='#143946';g.fillRect(0,0,1024,128);
  g.strokeStyle='#edbd6d';g.lineWidth=6;g.strokeRect(5,5,1014,118);
  g.font='bold 82px Georgia';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#ffe5a3';g.fillText('F R O S T P I N E   L A K E',512,68,922);
  stationCanopy=new T.MeshPhongMaterial({color:0x69c9de,transparent:true,opacity:.32,
   specular:0xcdfaff,shininess:56,depthWrite:false,side:T.DoubleSide})
 }
 updateStationClock(age);
 const details=[];
 for(let i=0;i<4;i++){
  const a=i*PI/2;
  const dial=new T.Mesh(new T.CircleGeometry(24,48),stationDial);
  dial.position.set(x+34*sin(a),248,z+88+34*cos(a));dial.rotation.y=a;
  details.push(dial)
 }
 for(const [v,h,width,a] of [[-41,147,100,PI],[139,99,76,0],[39,151,78,PI]]){
  const sign=new T.Mesh(new T.PlaneGeometry(width,width/8),stationBoard);
  sign.position.set(x,h,z+v);sign.rotation.y=a;details.push(sign)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(stationGlass,3));g.computeVertexNormals();
 for(const args of stationTrim)solid(...args);
 const trim=finish();trim.material=cityGlow;
 return [...details,new T.Mesh(g,stationCanopy),trim]
}
function lakeStation(){
 const [x]=frostSites[4],z=railR;
 const brick=0x9e4440,stone=0x68788e,ivory=0xffe1ae,iron=0x193848;
 const copper=0x19727a,deep=0x124f61,gilt=0xf8ad49,shadow=0x352c43;
 stationTrim=[];stationGlass=[];
 const part=(type,u,y,v,...args)=>solid(type,x+u,y,z+v,...args);
 const box=(u,y,v,w,h,d,color,rz=0,ry=0)=>part('box',u,y,v,w,h,d,color,rz,ry);
 const lit=(u,y,v,w,h,d,c=0xffc266)=>stationTrim.push(['box',x+u,y,z+v,w,h,d,c]);
 function lamp(u,y,v){
  part('tube',u,y+6,v,.7,12,.7,iron);
  part('tube',u,y+1.5,v,1.5,3,1.5,slate);
  lit(u,y+14,v,3.2,5,3.2,0xffe59b);
  part('cone',u,y+18,v,3.4,3.6,3.4,copper);
  part('rock',u,y+20,v,.88,1.6,.88,gilt)
 }
 // Recessed amber fanlights. The same opening can face the square or tracks.
 function windowBay(u,y,v,s,w,h){
  const r=w/2,top=y+h-r;
  box(u,(y+top)/2,v,w+2,top-y+2,2,shadow);
  part('tube',u,top,v,r+1,2,r+1,shadow,PI/2,PI/2);
  lit(u,(y+top)/2,v+1.1*s,w,top-y,.6);
  stationTrim.push(['tube',x+u,top,z+v+1.1*s,r,.6,r,0xffd17c,PI/2,PI/2]);
  box(u,y+h/2,v+1.6*s,1,h,.65,iron);
  for(const b of [top,(top+y)/2])box(u,b,v+s*1.6,w,.94,.65,iron);
  box(u,y-1,v+s*1.8,w+4,1.8,3,powder)
 }
 function spire(u,b,v,r,h){
  part('tube',u,b,v,r,4,r,iron);
  part('tube',u,b+2,v,r+1,2,r+1,powder);
  part('cone',u,b+h*.26,v,r,h*.5,r,copper);
  part('tube',u,b+h*.29,v,r*.48,3,r*.48,gilt);
  part('tower',u,b+h*.4,v,r*.41,h*.23,r*.41,deep);
  part('cone',u,b+h*.69,v,r*.41,h*.47,r*.41,copper);
  part('tube',u,b+h*.9,v,1,h*.27,1,gilt);
  part('rock',u,b+h,v,3.4,4,3.4,gilt)
 }
 // Snow-capped pitched roofs with contrasting ridges and fascia boards.
 function roof(u,b,v,w,d,rise){
  for(const s of [-1,1]){
   const angle=s*Math.atan2(rise,d/2),length=Math.hypot(d/2,rise);
   box(u,b+rise/2,v+s*d/4,length+2,5,w,deep,angle,PI/2);
   box(u,b+rise/2+3,v+s*d/4,length+3,2.3,w+1,powder,angle,PI/2);
   box(u,b,v+s*d/2,w,4,3,copper)
  }
  box(u,b+rise+4,v,w+2,3,4,copper)
 }
 // Arched masonry supports replace the plain railway piers at the station.
 for(let i=-5;i<=5;i++){
  const u=i*43;
  box(u,38,2,12,109,80,stone);
  box(u,68,-39,15,4,5,ivory);
  if(i===5)continue;
  for(let j=0;j<10;j++){
   const a=(j+.5)*PI/10;
   box(u+21.5+18*cos(a),69+18*sin(a),2,6.6,6,80,stone,a-PI/2);
   box(u+21.5+18*cos(a),69+18*sin(a),-39,6.6,4,3,ivory,a-PI/2)
  }
 }
 box(0,89,3,444,10,82,stone);
 box(0,96,-38,445,5,4,slate);
 // Lanterns and recessed shopfronts below the lake platform.
 box(0,49,-56,445,2,35,powder);
 box(0,50,-53,440,.6,15,0x92a5bf);
 for(let i=-5;i<5;i++){
  const u=(i+.5)*43;
  box(u,64,-21,32,33,6,brick);
  windowBay(u,53,-24,-1,18,24);
  lamp(u,50,-66);
  box(u,54,-73,43,.9,1,iron);
  for(const offset of [-21.5,0])box(u+offset,52,-73,1.3,6,1.3,iron)
 }
 for(const s of [-1,1]){
  box(0,97,s*26,444,10,32,stone);
  box(0,102,s*26,445,1,32,powder);
  box(0,102.6,s*12,443,.35,1.4,gilt);
  for(let i=-8;i<=8;i++){
   const u=i*24;
   if(Math.abs(i)>=7)lamp(u,102,s*31);
   else if(i%2){
    box(u,105,s*25,13,1.5,4,0x965336);
    box(u,108,s*27,13,6,1,0x864631);
    for(const k of [-4,4])box(u+k,103.5,s*25,1,3,3,iron)
   }
  }
 }
 // The glass barrel vault leaves an uninterrupted flight lane above the train.
 const vault=(i,u)=>{
  const a=i*PI/16;
  return [x+u,149+39*sin(a),z+38*cos(a)]
 };
 for(let j=0;j<16;j++){
  const a=vault(j,-168),b=vault(j+1,-168),c=vault(j+1,168),d=vault(j,168);
  for(const p of [a,b,c,a,c,d])stationGlass.push(...p);
  obstacles.push({type:'box',x,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,w:4.2,h:.65,d:168,
   rz:Math.atan2(b[1]-a[1],a[2]-b[2]),ry:PI/2});
  box(0,a[1],a[2]-z,338,1.2,1.2,deep)
 }
 for(let i=-6;i<=6;i++){
  const u=i*28;
  for(const s of [-1,1]){
   box(u,125,s*38,3.2,48,3.2,iron);
   box(u,107,s*38,5,10,5,slate);
   box(u,146,s*38,6,5,6,gilt);
   for(const k of [-1,1])box(u+k*5,142,s*38,15,1.8,2,iron,k*.8);
   if(i%2===0){
    box(u,149,s*34.5,2,2,9,iron);
    part('tube',u,143,s*31,.5,14,.5,iron);
    lit(u,134,s*31,4,6,4,0xffe498);
    part('cone',u,138,s*31,4,3,4,iron)
   }
  }
  for(let j=0;j<16;j++){
   const a=vault(j,u),b=vault(j+1,u);
   const angle=Math.atan2(b[1]-a[1],a[2]-b[2]);
   box(u,(a[1]+b[1])/2,(a[2]+b[2])/2-z,8.6,3,3,iron,angle,PI/2);
   if(j>=4&&j<12)box(u,(a[1]+b[1])/2+2,(a[2]+b[2])/2-z,9,1.4,4,powder,angle,PI/2)
  }
 }
 for(const s of [-1,1]){
  box(0,149,s*38,340,4,5,iron);
  box(0,152,s*38,342,2,6,powder)
 }
 box(0,189,0,343,4,6,copper);
 box(0,192,0,344,2,7,powder);
 // Two gallery wings and matching end pavilions.
 for(const s of [-1,1]){
  const u=s*104;
  box(u,108,87,126,126,70,brick);
  for(const h of [53,99,144,169])box(u,h,87,127,5,75,ivory);
  roof(u,172,87,132,82,25);
  for(const k of [-1,1]){
   const v=87+35*k;
   for(let i=-2;i<=2;i++){
    const a=u+23*i;
    for(const b of [63,109])windowBay(a,b,v,k,12,29);
    lit(a,157,v+k,10,12,1.5);
    box(a,157,v+2*k,1,13,1,iron);
    box(a+11.5,112,v+1.5*k,3,112,4,ivory);
    if(i%2===0){
     box(a,186,87+k*25,16,17,17,brick);
     windowBay(a,181,87+k*34,k,8,12);
     for(const side of [-1,1])box(a+side*5,196,87+k*26,14,3,22,powder,-side*.64)
    }
   }
  }
  const end=s*193;
  box(end,117,87,64,145,84,brick);
  for(const b of [56,99,149,188])box(end,b,87,68,5,88,ivory);
  for(const k of [-1,1]){
   for(const a of [-18,0,18]){
    for(const b of [65,109,156])windowBay(end+a,b,87+42*k,k,10,b===109?33:24)
   }
   for(const j of [-1,1]){
    box(end+j*29,121,87+k*40,6.4,132,6,ivory);
    spire(end+j*29,192,87+k*40,8,29)
   }
   for(const b of [78,124,168])for(const offset of [-24,0,24]){
    lit(end+k*32,b,87+offset,1.5,18,11);
    box(end+k*33,b,87+offset,1,19,1,iron)
   }
  }
  box(end,193,87,73,6,92,iron);
  box(end,197,87,74,3,94,powder);
  spire(end,199,87,35,62)
 }
 // Great hall, central clock lantern and copper steeple.
 box(0,126,88,90,160,94,brick);
 for(const b of [53,99,148,201])box(0,b,88,96,6,100,ivory);
 for(const s of [-1,1]){
  for(const k of [-1,1]){
   box(k*40,130,88+s*46,7,146,7,ivory);
   spire(k*40,208,88+s*46,10,46)
  }
  for(const u of [-24,0,24]){
   windowBay(u,107,88+47*s,s,16,37);
   windowBay(u,155,88+47*s,s,16,39);
   windowBay(u,59,88+47*s,s,17,32);
   const v=88+47*s,y=s===1?59:102.5;
   box(u,y+10,v+2*s,17,21,1.4,iron);
   for(const k of [-1,1]){
    const a=u+k*4;
    box(a,y+10,v+3*s,7.6,20,.8,0x804129);
    lit(a,y+13,v+3.5*s,5.8,11,.4,0xffdd88);
    box(a,y+13,v+4*s,.6,12,.6,iron);
    box(a,y+14,v+4*s,6,.65,.6,iron);
    box(a,y+4,v+3.6*s,5,4,.4,0x532434);
    box(u+k,y+8,v+4.3*s,.6,3,.6,gilt)
   }
  }
 }
 box(0,206,88,98,6,100,iron);
 box(0,210,88,100,3,102,powder);
 box(0,246,88,66,72,66,deep);
 for(let i=0;i<4;i++){
  const a=i*PI/2;
  part('tube',33*sin(a),248,88+33*cos(a),27,1.6,27,gilt,-PI/2,a-PI/2)
 }
 for(const s of [-1,1])for(const k of [-1,1]){
  box(s*31,248,88+k*31,5,70,5,gilt);
  spire(s*30,290,88+k*30,7,30)
 }
 for(const b of [217,279,287])box(0,b,88,74,4,74,b===279?gilt:powder);
 box(0,283,88,78,5,78,iron);
 spire(0,290,88,38,94);
 // Grand stairs, carriage court and promenade.
 box(0,102,47,331,1,11,powder);
 box(0,93,145,83,4,22,deep);
 box(0,96,145,84,2,22,powder);
 for(const u of [-36,-12,12,36]){
  part('tube',u,74,152,1.8,37,1.8,iron);
  part('tube',u,60,152,3,10,3,stone);
  part('tube',u,90,152,3,3,3,gilt)
 }
 box(0,49,160,408,2,60,0x8996ac);
 for(let i=0;i<9;i++)box(0,50+i*.48,164-i*3,84-i*2,1+i,4,ivory);
 for(const s of [-1,1])for(let i=0;i<5;i++){
  lamp(s*(49+i*36),50,171);
  tree(x+s*(65+i*33),50,z+184,11+i%2*4,true)
 }
}
