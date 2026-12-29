// Coordinates are in the repeating 2400 m tile. Each site reserves a circle
// for its approach and a level foundation (negative height for open water).
// Stem locations and approximate ground-to-cap heights in metres.
const giants=[[-178,-365,286,0xe34249],[241,-584,262,0x9753bf],[-771,113,253,0xf3932a],
 [808,215,292,0xd64674],[913,-447,272,0xf37847],
 [-156,700,269,0xb052a1],[384,488,281,0xf4a431],[-888,-550,259,0xd94b50],[664,-1013,255,0x7864cc]];
const astralHeights=[345,482,422,375,510];
const jadeSpan={x:822,z:194,half:280,bank:19,clearance:212};
const jadeCastle={x:320,z:875,y:84,radius:262};
function jadeWaterway(x,z){
 const dx=Math.abs(wrap(x-jadeSpan.x)),dz=wrap(z-jadeSpan.z);
 return Math.hypot(max(0,dx-jadeSpan.half),dz)
}
function landmarks(){
 if(level===4)return [[0,-365,140,-12],[-235,-510,145,164],[655,115,184,-10],[-650,610,185,-12],[320,875,135,84]];
 if(level===5)return [[-178,-365,130,26],[540,-140,170,33],[-605,530,155,28],[440,920,175,32],[-530,-810,145,44]];
 return [[0,-370,142,-14],[-245,-545,145,-10],[645,100,160,-10],[-635,610,170,-15],[275,860,175,-12]]
}
function prepareLandscape(){
 const sites=landmarks(),hills=[];
 for(let i=0;i<155;i++){
  const x=random()*size-1200,z=random()*size-1200;
  if(Math.abs(x)<155&&z<130&&z>-870||sites.some(([a,b,r])=>Math.hypot(a-x,b-z)<r+100))continue;
  const r=75+random()*116;
  hills.push([x,z,r,r*(.6+.56*random()),level===4?55+random()*230:20+random()*85])
 }
 // Keep the original hill sampling sequence so moving the bridge doesn't
 // reroll every mountain on the map. Reserve its new channel after sampling.
 if(level===4){
  sites[2]=[jadeSpan.x,jadeSpan.z,jadeSpan.clearance,-12];
  sites[4]=[jadeCastle.x,jadeCastle.z,jadeCastle.radius,jadeCastle.y]
 }
 if(level===5)sites[2]=[hollowVillage.x,hollowVillage.z,264,hollowVillage.y];
 return {sites,hills}
}
let landscape;
function landscapeHeight(x,z,n){
 const u=x*PI/1200,v=z*PI/1200;
 let y=-22;
 if(level===5){
  // Broad moss banks parted by a pair of meandering streams.
  y=31+14*sin(3*u+sin(4*v))+10*cos(4*v-u)-61*exp(-15*sin(u+.43*sin(2*v))**2)
 }else for(const [a,b,w,d,h] of landscape.hills){
  const dx=wrap(x-a)/w,dz=wrap(z-b)/d,r=dx*dx+dz*dz;
  if(r<1)y=max(y,-22+(h+22)*(level===4?smooth((1-r)*1.14):1-r))
 }
 y+=n*(level===4?1.45:.64);
 for(const [a,b,r,h] of landscape.sites){
  if(level===4&&a===jadeCastle.x&&b===jadeCastle.z){
   const dx=wrap(x-a),dz=wrap(z-b),d=Math.hypot(dx,dz);
   // Lower neighboring karsts into a channel, including across the tile seam.
   y+=(min(y,-18)-y)*smooth((458-d)/80);
   const angle=Math.atan2(dz,dx);
   const shore=r+10*sin(5*angle)+7*cos(8*angle);
   // Keep a full grid cell of level ground outside the corner eaves.
   y=max(y,min(h,h*(shore-d)/(shore-212)));
   continue
  }
  const bridge=level===4&&a===jadeSpan.x&&b===jadeSpan.z;
  const distance=bridge?jadeWaterway(x,z):Math.hypot(wrap(x-a),wrap(z-b));
  const t=smooth((1.36-distance/r)/.57);
  y+=(h-y)*t
 }
 if(level===4){
  const dx=Math.abs(wrap(x-jadeSpan.x))-jadeSpan.half,dz=wrap(z-jadeSpan.z);
  const shore=Math.hypot(dx,dz*1.14)+3*sin(dx*.12)*cos(dz*.15);
  y=max(y,min(jadeSpan.bank,(78-shore)*.85))
 }
 return y
}
function landscapeSites(){
 if(level===4)jade();
 if(level===5)hollow();
 if(level===6)astral();
 for(let j=0;j<1850;j++){
  const x=random()*size-1200,z=random()*size-1200,y=terrain(x,z);
  if(level===5&&giants.some(([a,b])=>Math.hypot(x-a,z-b)<68))continue;
  if(level===5&&Math.abs(x-snailLog.x)<345&&Math.abs(z-snailLog.z)<111)continue;
  if(y<3||level===4&&jadeWaterway(x,z)<110||Math.abs(x)<92&&z<95&&z>-740||
    landscape.sites.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)||
    currents[level].some(([a,b])=>Math.hypot(wrap(x-a),wrap(z-b))<85))continue;
  const h=6+random()*21;
  if(level===4){
   if(jadeFalls.some(([u,v,, ,width])=>Math.hypot(x-u,z-v)<width+20))continue;
   if(Math.abs(terrain(x+9,z)-y)>11)continue;
   for(let k=-1;k<=1;k++){
    const top=y+h*(1-.28*k*k);
    solid('tube',x+k*3,(top+y-12)/2,z,1,top-y+12,1,0x50783f);
    solid('rock',x+k*4,top,z,5,7,4,k?0x428655:0x9cb94c,k*-.23)
   }
  }else if(level===5){
   if(j%6===0)mushroom(x,y-2,z,h*2.5,j%4?0xe87046:0x9662bc);
   else{
    solid('rock',x,y,z,h*.42,h*.34,h*.4,j%2?0x59975a:0x8ba841);
    for(let s of [-1,1])solid('rock',x+s*3,y+h*.36,z,2,h*.29,2,j%3?0xffcc58:0xf9a6ac,-s*.4)
   }
  }else crystals(x,y,z,h*1.5)
 }
}
// Small windborne decorations share one slow rise and fall per tile.
function drifters(){
 for(const [index,[a,b,r,h]] of landscape.sites.entries())for(let i=0;i<65;i++){
  const t=random()*2*PI,d=r*random(),x=a+d*cos(t),z=b+d*sin(t),y=(level===6?astralHeights[index]-80:max(0,h)+15)+random()*147;
  if(level===4){
   const castle=a===jadeCastle.x,orbit=194+d*.32;
   const lanternX=castle?a+orbit*cos(t):x;
   const lanternZ=castle?b+orbit*sin(t):a===jadeSpan.x&&Math.abs(z-b)<42?b+(z<b?-1:1)*(42+Math.abs(z-b)):z;
   solid('tower',lanternX,y,lanternZ,1.65,3.7,1.65,i%3?0xff8350:0xffcc63);
   solid('tube',lanternX,y-1.9,lanternZ,1,.56,1,0x753639)
  }else if(level===5){
   for(let s of [-1,1])solid('rock',x+s*1.3,y,z,1.7,.38,1.3,i%2?0xffdf60:0x74e4f2,s*.66)
  }else{
   solid('rock',x,y,z,.9,3,.9,0xfff2be);
   solid('rock',x,y,z,2.2,.64,.64,0xfff5de)
  }
 }
 const m=finish();m.name='drifters';return m
}

function jade(){
 const red=0xc33529,ink=0x233848,gilt=0xffba4d,plaster=0xffebba;
 // Two shrine gates lead into the narrow passage below the pagoda.
 for(const z of [-365,-690]){
  const h=z===-365?195:158;
  for(const s of [-1,1]){
   solid('tube',s*73,h/2-2,z,6,h+8,6,red);
   solid('tube',s*73,10,z,8,22,8,ink);
   solid('box',s*73,h-21,z,14,15,14,gilt);
   solid('box',s*106,h+8,z,38,8,19,ink,s*.19)
  }
  solid('box',0,h-21,z,202,7,8,red);
  solid('box',0,h,z,199,10,15,red);
  solid('box',0,h+6,z,183,6,20,ink);
  solid('box',0,h-10,z,14,20,10,gilt)
 }
 function pagoda(x,y,z,n){
  for(let i=0;i<n;i++){
   const r=38-3*i,b=y+24*i;
   solid('box',x,b+10,z,r*1.38,21,r*1.38,plaster);
   for(let s of [-1,1])for(let k=-2;k<=2;k++){
    solid('box',x+r*k*.34,b+10,z+s*r*.7,3,21,3,red);
    solid('box',x+s*r*.7,b+10,z+r*k*.34,3,21,3,red)
   }
   solid('box',x,b+18,z,r*2,3,r*2,red);
   solid('box',x,b+21,z,r*2.15,4,r*2.15,ink);
   for(let s of [-1,1])solid('box',x+s*r,b+23,z,r*.39,4,r*2.16,ink,s*.35)
  }
  solid('cone',x,y+n*24+8,z,30,23,30,ink);
  solid('tower',x,y+n*24+28,z,2,29,2,gilt);
  solid('rock',x,y+n*24+33,z,6,6,6,gilt)
 }
 pagoda(-235,164,-510,5);
 lanternBridge();
 // Lotus pool and the island fortress.
 for(let i=0;i<39;i++){
  const a=i*2.4,r=22*Math.sqrt(i),x=-650+r*sin(a),z=610+r*cos(a);
  solid('tube',x,1,z,15,2,14,0x549754);
  if(i%4===0)for(let j=0;j<8;j++){
   const t=j*PI/4;
   solid('rock',x+7*cos(t),7,z-7*sin(t),4,10,4,j%2?0xff82a7:0xffc7ca,-.83,t)
  }
 }
 islandCastle()
}

function islandCastle(){
 const {x:cx,y:base,z:cz}=jadeCastle;
 const red=0xc73929,wood=0x802528,gold=0xffbb40,ivory=0xffebc5,ink=0x203748;
 const stone=0x687784,cap=0x9ba4a2,tiles=0x18626b;
 const part=(type,x,y,z,...args)=>solid(type,cx+x,base+y,cz+z,...args);
 const box=(x,y,z,w,h,d,c,angle=0)=>part('box',x,y,z,w,h,d,c,angle);
 // Nested rectangular rings make a curved hip roof. The corners sweep
 // upward near the eaves while the upper rings steepen into the ridge.
 function roof(x,y,z,w,d,h){
  function edge(side,i,t,dy){
   const u=i/4-1;
   const a=w-(w-d*.12)*t,b=d*(1-.96*t);
   const lift=h*(t*t+.31*(1-t)**3*u**4);
   const dx=[u*a,a,-u*a,-a][side],dz=[-b,u*b,b,-u*b][side];
   return [cx+x+dx,base+y+lift+dy,cz+z+dz]
  }
  function band(t,v,lo,hi,color){
   const tint=C(color);
   for(let s=0;s<4;s++)for(let i=0;i<8;i++){
    const a=edge(s,i,t,lo),b=edge(s,i,v,hi),c=edge(s,i+1,v,hi),d=edge(s,i+1,t,lo);
    for(const p of [a,b,c,a,c,d])point(...p,tint)
   }
  }
  band(0,0,-3,-1,wood);band(0,0,-1,0,gold);
  for(let j=0;j<5;j++){
   const t=j/5,v=(j+1)/5;
   band(t,v,0,0,j===0?ink:tiles);
   // Match the stepped collision envelope to the narrowing roof.
   const bottom=j?h*t*t:-3,top=h*v*v;
   obstacles.push({type:'box',x:cx+x,y:base+y+(bottom+top)/2,z:cz+z,
    w:w-(w-d*.12)*t,h:(top-bottom)/2,d:d*(1-.96*t),rz:0,ry:0})
  }
  box(x,y-3,z,w*1.8,2,d*1.8,wood);
  box(x,y+h,z,d*.32,2.8,d*.13,ink);
  for(const s of [-1,1])for(const k of [-1,1])
   part('rock',x+s*w,y+h*.31,z+k*d,1.8,2.4,1.8,gold)
 }
 function hall(x,y,z,w,d,h){
  box(x,y+h/2,z,w*2,h,d*2,ivory);
  box(x,y+1,z,w*2+6,3,d*2+6,wood);
  box(x,y+h-2,z,w*2+8,4,d*2+8,red);
  for(const s of [-1,1]){
   // Dark recessed windows divided by vermilion columns on all four faces.
   box(x,y+h*.54,z+s*d,w*1.86,h*.46,1,ink);
   box(x+s*w,y+h*.54,z,1,h*.46,d*1.86,ink);
   for(let i=-3;i<=3;i++){
    box(x+w*i/3,y+h/2,z+s*d,2,h,2,red);
    box(x+s*w,y+h/2,z+d*i/3,2,h,2,red)
   }
   box(x,y+h*.3,z+s*(d+1),2*w,1,1,gold);
   box(x+s*(w+1),y+h*.3,z,1,1,2*d,gold)
  }
 }
 function lantern(x,y,z){
  part('rock',x,y,z,3.1,4.7,3.1,0xff4626);
  for(const s of [-1,1])part('tube',x,y+s*4,z,2,1.5,2,gold);
  part('tube',x,y-6,z,.6,4,.6,red)
 }
 // The gatehouses and the keep all straddle the same clear flight line.
 function portal(z,w,d){
  for(const s of [-1,1]){
   box(s*(w+22)/2,21,z,w-22,42,d,stone);
   box(s*23,21,z,4,42,d+2,red);
   for(const k of [-1,1]){
    box(s*26,36,z+k*d/2,16,5,4,red,s*.75);
    lantern(s*30,32,z+k*(d/2+4))
   }
  }
  box(0,44,z,w*2,10,d,stone);
  box(0,49,z,w*2+4,3,d+4,cap);
  for(const s of [-1,1]){
   box(0,40,z+s*d/2,54,5,4,red);
   box(0,43,z+s*(d/2+2),15,9,2,ink);
   box(0,43,z+s*(d/2+3),5,5,1,gold,PI/4)
  }
 }
 box(0,.2,0,34,.7,348,0xe3bd8d);
 portal(0,60,92);
 for(let i=0;i<5;i++){
  const y=50+i*35,w=53-i*8,d=40-i*5;
  hall(0,y,0,w,d,23);
  roof(0,y+25,0,w+15,d+14,17);
  for(const s of [-1,1]){
   box(0,y+5,s*(d+5),2*w+12,2,2,red);
   for(let j=-4;j<=4;j++)box(j*w/4,y+3,s*(d+5),1,7,1,red)
  }
 }
 part('tower',0,244,0,3,28,3,gold);
 for(let i=0;i<4;i++)part('tube',0,235+5*i,0,6-i,1.8,6-i,gold);
 part('rock',0,259,0,3.5,5,3.5,gold);
 for(const s of [-1,1]){
  portal(s*102,37,28);
  hall(0,50,s*102,31,13,16);
  roof(0,68,s*102,43,23,15);
  box(s*126,10,0,15,21,202,stone);
  box(s*126,26,0,11,12,200,ivory);
  box(s*126,33,0,18,3,202,ink);
  for(const k of [-1,1]){
   box(76*k,10,102*s,78,21,15,stone);
   box(76*k,26,102*s,78,12,11,ivory);
   box(76*k,33,102*s,78,3,18,ink);
   const x=126*k,z=102*s;
   box(x,12,z,44,25,44,stone);
   box(x,25,z,46,3,46,cap);
   for(let j=0;j<2;j++){
    const w=19-j*5,y=26+j*27;
    hall(x,y,z,w,w,17);
    roof(x,y+19,z,w+10,w+10,13)
   }
   part('tower',x,89,z,2,11,2,gold);
   // Garden courts and lantern-lined paths on both sides of the gates.
   box(67*k,.3,71*s,106,.7,12,0xe3bd8d);
   tree(cx+91*k,base,cz+41*s,17,false,true);
   tree(cx+105*k,base,cz+13*s,13,true);
   tree(cx+76*k,base,cz+139*s,18,false,true);
   tree(cx+110*k,base,cz+140*s,12,true);
   for(const offset of [59,84,135,164]){
    part('tube',21*k,6,s*offset,1,13,1,ink);
    lantern(21*k,15,s*offset);
    part('cone',21*k,21,s*offset,5,4,5,ink)
   }
  }
 }
 for(let i=0;i<36;i++){
  const a=i*PI/18,x=188*cos(a),z=188*sin(a);
  if(Math.abs(x)>39&&Math.abs(z)<94)tree(cx+x,base,cz+z,11+4*cos(i*4),i%3!==0,i%3===0)
 }
}

function lanternBridge(){
 const {x:cx,z:cz,half,bank}=jadeSpan;
 const red=0xdc3726,oxblood=0x94202a,gold=0xffb735,roof=0x175763,ink=0x223648;
 const stone=0x788985,wood=0xca7350,cream=0xffeac1;
 const part=(type,x,y,z,...rest)=>solid(type,cx+x,y,cz+z,...rest);
 function beam(x,y,u,v,z,h,d,color){
  part('box',(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+.55,h,d,color,Math.atan2(v-y,u-x))
 }
 function lantern(x,y,z){
  part('rock',x,y,z,3.6,5,3.6,0xff5125);
  for(const s of [-1,1])part('tube',x,y+4*s,z,2.6,1.3,2.6,gold);
  part('tube',x,y-6,z,.65,4,.65,oxblood)
 }
 // A level bay under each pavilion separates the crown from the approaches.
 function deck(x){
  const d=Math.abs(x);
  return d<140?114-34*(d/140)**2:d<=160?80:80-(80-bank)*(d-160)/(half-160)
 }
 const arch=x=>94-84*(x/140)**2;
 for(let x=-half;x<=half;x+=20){
  const y=deck(x),u=x+20,v=deck(u);
  if(x<half){
   beam(x,y-4,u,v-4,0,8,40,red);
   beam(x,y,u,v,0,1.2,36,wood);
   beam(x,y-8,u,v-8,0,2,41,oxblood)
  }
  for(const s of [-1,1]){
   const z=18*s;
   part('box',x,y+5,z,2.6,13,2.6,red);
   part('rock',x,y+12,z,2.1,2.2,2.1,gold);
   if(x===half)continue;
   beam(x,y-2,u,v-2,20*s,1.5,1.4,gold);
   beam(x,y+.65,u,v+.65,14*s,.35,1.1,cream);
   for(const h of [4,10])beam(x,y+h,u,v+h,z,1.8,2.3,red);
   if(x>=-140&&x<140){
    const b=arch(x),c=arch(u);
    beam(x,b,u,c,z,10,6,red);
    beam(x,b,u,c,21*s,1.8,1.3,gold);
    part('box',x,(y+b-8)/2,z,4,y-b-8,4,oxblood);
    if(x< -60)beam(x,b+4,u,v-8,z,3,3,red);
    if(x>=60)beam(x,y-8,u,c+4,z,3,3,red)
   }
   if(x%40===0&&Math.abs(x)!==160){
    part('tube',x,y+15,z,1,12,1,ink);
    lantern(x,y+22,z);
    part('cone',x,y+28,z,5,4,5,roof)
   }
  }
 }
 for(const s of [-1,1]){
  const x=s*150;
  // Granite shoes, trestles and transverse ties frame the open arch.
  for(const p of [150,200,240]){
   const h=deck(p)-6;
   part('box',s*p,3,0,p===150?32:16,12,48,stone);
   for(const k of [-1,1]){
    part('tube',s*p,h/2,k*16,p===150?7:4,h,p===150?7:4,oxblood);
    part('tube',s*p,11,k*16,p===150?9:6,6,p===150?9:6,ink)
   }
   part('box',s*p,h-5,0,13,5,47,red)
  }
  for(const k of [-1,1]){
   beam(150*s,17,200*s,50,16*k,5,5,red);
   beam(200*s,12,240*s,31,16*k,4,4,red)
  }
  // Open-sided gates, with flared double eaves and pendant lanterns.
  for(const i of [-1,1])for(const k of [-1,1]){
   const a=x+i*13,b=k*20;
   part('tube',a,100,b,2.5,48,2.5,red);
   for(const y of [84,115,121])part('tube',a,y,b,3.3,2.5,3.3,gold);
   part('box',a,119,b,10,4,10,oxblood);
   lantern(x+i*23,113,k*28)
  }
  for(const k of [-1,1]){
   part('box',x,117,k*20,39,4,4,red);
   part('box',x,115,k*22,12,8,2,ink);
   part('box',x,115,k*23,5,5,1,gold,PI/4)
  }
  for(let tier=0;tier<2;tier++){
   const y=123+18*tier,r=26-6*tier;
   part('box',x,y-1,0,2*r,3,2*r+10,red);
   part('box',x,y+1,0,2*r+2,1.6,2*r+12,gold);
   for(let j=0;j<5;j++){
    const w=r-3*j;
    part('box',x,y+3+j*2,0,w*2,2.5,w*2+10,j?roof:ink)
   }
   for(const k of [-1,1]){
    part('box',x+k*r,y+5,0,15,3,2*r+13,roof,k*.38);
    for(const i of [-1,1])part('rock',x+k*(r+6),y+9,i*(r+5),2,2,2,gold)
   }
   if(!tier)part('box',x,y+14,0,26,8,33,cream)
  }
  part('tower',x,158,0,3,14,3,gold);
  part('rock',x,165,0,3.4,3.4,3.4,gold);
  // Framed garden landings, leaving the middle of the path clear.
  const end=half*s;
  part('box',end+s*15,bank,0,34,1,35,0xe2b888);
  for(const k of [-1,1]){
   tree(cx+end+17*s,bank,cz+k*26,k===s?18:15,false,true);
   tree(cx+end-14*s,bank,cz+k*32,13,true);
   part('tube',end+s*27,bank+7,k*14,1.4,14,1.4,ink);
   lantern(end+s*27,bank+16,k*14)
  }
 }
}

function mushroom(x,y,z,h,c){
 const r=h*.38,b=y+h*.77;
 solid('tower',x,y+h*.38,z,h*.14,h*.8,h*.14,0xffe2a9);
 solid('rock',x,b-h*.04,z,r,h*.085,r,0xffcb89);
 solid('rock',x,b+h*.041,z,r*1.08,h*.195,r*1.08,c);
 for(let k=0;k<9;k++){
  const t=k*PI*2/9;
  solid('rock',x+r*.74*cos(t),b+h*.153,z-r*.74*sin(t),r*.146,r*.087,r*.14,0xfff5d9,-.46,t)
 }
 solid('rock',x,b+h*.224,z,r*.24,r*.054,r*.24,0xfff5d9);
}
function hollow(){
 for(const [x,z,h,c] of giants)if(x!==-178)mushroom(x,terrain(x,z)-3,z,h,c);
 mushroomVillage();
 fallenLog();
 // Fern arches growing in pairs over a slalom lane.
 for(let k=-1;k<=1;k++)for(let s of [-1,1]){
  const x=440+30*k,z=920+k*84;
  for(let j=0;j<=9;j++){
   const a=j*PI/18;
   solid('rock',x+s*71*cos(a),32+103*sin(a),z,6,14,6,0x33825b,s*a);
   if(j%2===0)for(let side of [-1,1])
    solid('rock',x+s*86*cos(a),32+118*sin(a),z+side*9,8,24,6,j%4?0x95c53e:0x57af55,-s*(1.2-a),side*.6)
  }
 }
 // Dandelion grove with seeds caught above the crowns.
 for(let k=0;k<7;k++){
  const x=-530+90*cos(k*2.4),z=-810+90*sin(k*2.4),y=157+62*sin(3*k);
  solid('tube',x,(44+y)/2,z,3,y-44,3,0x698d37);
  solid('rock',x,y,z,14,14,14,0xffab23);
  for(let j=0;j<48;j++){
   const v=1-(j+.5)/24,r=33*Math.sqrt(1-v*v);
   solid('rock',x+r*cos(j*2.4),y+33*v,z+r*sin(j*2.4),8,9,8,0xfff6de)
  }
 }
}

function crystals(x,y,z,h){
 for(let k=-1;k<=1;k++){
  const r=h*(k?.118:.165),b=h*(k?.47:.8);
  solid('tube',x+k*h*.21,y+b*.43,z,r,b*1.14,r,k?0x718de7:0x5dc7e3);
  solid('cone',x+k*h*.21,y+b+r,z,r,2*r,r,0xb1ffff)
 }
}
function astral(){
 const brass=0xf7ae4c,ivory=0xffedc2,blue=0x333062;
 function isle(x,y,z,r){
  solid('cone',x,y-r*.42,z,r,r*.84,r,0x51447e,PI);
  solid('tube',x,y,z,r,6,r,brass);
  solid('tower',x,y+6,z,r,9,r,0xc289d8);
  for(let i=0;i<6;i++)crystals(x+r*.81*sin(i*PI/3),y+2,z+r*.81*cos(i*PI/3),r*.33)
 }
 function orbit(x,y,z,r,angle,tilt){
  for(let i=0;i<48;i++){
   const t=i*PI/24,u=r*cos(t);
   solid('tube',x+u*cos(angle),y+r*sin(t),z-u*sin(angle),2.4,r*.135,2.4,i%6?brass:ivory,t,angle)
  }
  const u=r*cos(tilt);
  solid('rock',x+u*cos(angle),y+r*sin(tilt),z-u*sin(angle),13,13,13,0xff8c73)
 }
 // An open orbital portal and a miniature solar system on a high plinth.
 const [gate,sun,moon,fleet,crown]=astralHeights;
 orbit(0,gate,-370,90,0,.48);
 orbit(0,gate,-370,73,0,3.8);
 isle(-245,sun-100,-545,79);
 solid('rock',-245,sun,-545,38,38,38,0xffbf54);
 for(let i=-1;i<=1;i++)orbit(-245,sun,-545,72+12*i,i*.91,2*i);
 // Floating crescent with a suspended star.
 for(let j=-18;j<=18;j++){
  const t=j*.126,r=3+24*cos(j*PI/36);
  solid('rock',645-92*cos(t),moon+92*sin(t),100,r,r+6,r,ivory,-t)
 }
 for(let k=0;k<4;k++)solid('rock',666,moon,100,7,k%2?23:38,7,brass,k*PI/4);
 // A procession of skyships.
 for(let k=-1;k<=1;k++){
  const x=-635+k*112,z=610+k*64,y=fleet-54*k;
  solid('rock',x,y,z,51,14,21,blue);
  solid('box',x,y+7,z,84,4,33,brass);
  solid('tube',x,y+47,z,2,87,2,brass);
  for(let i=0;i<4;i++){
   solid('rock',x,y+23+i*17,z,45-i*7,11,12,i%2?0xf68ca6:ivory);
   solid('box',x,y+14+i*17,z,86-i*13,2,3,blue)
  }
  for(let j=-3;j<=3;j++){
   solid('tube',x+j*10,y+8,z+16,2.4,6,2.4,brass,PI/2,PI/2);
   solid('tube',x+j*10,y+8,z-16,2.4,6,2.4,brass,PI/2,PI/2)
  }
  solid('box',x+13,y+88,z,27,9,2,0x53cacf)
 }
 // Stepping stones ascending into a crystal crown.
 for(let i=0;i<8;i++){
  const x=275+136*cos(i*.75),z=860+136*sin(i*.75);
  isle(x,crown-216+26*i,z,38);
  crystals(x,crown-206+26*i,z,42)
 }
 isle(275,crown,860,71);
 crystals(275,crown+10,860,111);
 floatingRocks()
}

// Each formation has its own horizontal footprint and vertical stretch.
// Leave the portal axis open, with lower shelves and high overhangs on either side.
const skyReefs=[
 // x, elevation, z, east-west radius, north-south radius, vertical scale
 // The last column selects a broad shelf, a spire, a boulder or a tapered island.
 [345,315,-390,170,111,115,0],[-284,313,-163,94,123,146,1],
 [-580,397,-797,196,126,205,2],[-766,321,-261,180,211,138,0],
 [855,491,-432,107,132,261,1],[1051,302,-1051,175,159,151,3],
 [-236,314,-1080,71,94,89,2],[383,439,83,113,181,176,3],
 [707,323,421,185,140,158,2],[669,386,1025,85,112,178,1],
 [-62,395,626,173,109,93,0],[-300,503,329,86,72,107,3],
 [-952,365,528,108,142,189,1],[-623,304,1040,170,100,155,2],
 [-650,460,142,117,149,124,0],[74,246,181,68,73,76,3]
];
// Each profile gives height and relative radius from the keel to the summit.
const reefProfiles=[
 [[-1,0],[-.69,.65],[-.24,.97],[0,1],[.07,.99],[.17,.83],[.23,0]],
 [[-1,0],[-.42,.48],[-.12,.89],[0,1],[.10,.87],[.54,.42],[.93,0]],
 [[-1,0],[-.86,.58],[-.41,1],[0,.91],[.06,.9],[.52,.7],[.71,0]],
 [[-1,0],[-.66,.39],[-.29,.78],[0,1],[.09,.95],[.29,.66],[.43,0]]
];
const reefSides=13;
function reefOutline(index){
 const {PI,sin,cos}=Math;
 return Array.from({length:reefSides},(_,j)=>{
  const a=j*2*PI/reefSides,r=.88+.13*sin(3*a+index*4)+.105*cos(5*a-index);
  return [cos(a)*r,sin(a)*r]
 })
}
const reefOutlines=skyReefs.map((_,i)=>reefOutline(i));
function hitsFloatingRock(px,py,pz){
 for(const tunnel of tunnels)if(inTunnelWall(tunnel,px,py,pz))return true;
 for(const [i,[x,y,z,w,d,h,kind]] of skyReefs.entries()){
  const reefProfile=reefProfiles[kind];
  const v=(py-y)/h;
  if(v< -1||v>reefProfile[6][0])continue;
  const u=wrap(px-x)/w,b=wrap(pz-z)/d;
  if(u*u+b*b>1.26)continue;
  const j=Math.floor((Math.atan2(b,u)/(2*PI)+1)*reefSides)%reefSides;
  const [ax,az]=reefOutlines[i][j],[bx,bz]=reefOutlines[i][(j+1)%reefSides];
  const radius=(u*(bz-az)+b*(ax-bx))/(ax*bz-az*bx);
  for(let k=1;k<reefProfile.length;k++){
   const [top,r]=reefProfile[k];
   if(v>top)continue;
   const [base,s]=reefProfile[k-1];
   if(radius<=s+(r-s)*(v-base)/(top-base)+.004)return true;
   break
  }
 }
 return false
}
function floatingRocks(){
 for(const tunnel of tunnels)drawTunnel(tunnel);
 const colors=[0x38305b,0x47336d,0x59418a,0xf4accd,0x956bc5,0xb582db];
 for(const [i,[x,y,z,w,d,h,kind]] of skyReefs.entries()){
  const reefProfile=reefProfiles[kind];
  const rings=reefProfile.map(([v,r])=>reefOutlines[i].map(([a,b])=>[x+w*r*a,y+h*v,z+d*r*b]));
  for(let k=0;k<rings.length-1;k++)for(let j=0;j<reefSides;j++){
   const next=(j+1)%reefSides,a=rings[k][j],b=rings[k][next],c=rings[k+1][j],e=rings[k+1][next];
   const tint=C(colors[k]).multiplyScalar(.91+.13*sin(31*j+17*k+i));
   if(k>0)for(const p of [a,c,b])point(...p,tint);
   if(k<rings.length-2)for(const p of [b,c,e])point(...p,tint)
  }
  // Place crystal clusters on the sloping tops and shards beneath the keels.
  for(let j=0;j<reefSides;j+=kind===1?5:kind===0?2:3){
   const [a,,b]=rings[5][j];
   crystals(a,rings[5][j][1]-2,b,31+17*cos(i*7+j*3))
  }
  crystals(x,rings[6][0][1]-2,z,51+24*sin(i*4));
  for(let j=0;j<reefSides;j+=3){
   const [a,,b]=rings[2][j],length=32+17*sin(i+j*3);
   solid('cone',x+(a-x)*.92,rings[2][j][1]-length*.42,z+(b-z)*.92,10,length,10,0x818cdf,PI)
  }
 }
}

// Cross sections perpendicular to flight. The outer rim and the passage
// each keep a fixed polygon, scaled along the length of the tunnel.
const tunnels=[
 {x:0,y:345,z:-790,alongX:false,w:222,h:170,depth:145,r:70,trim:0x73f4fb},
 {x:1016,y:465,z:749,alongX:true,w:183,h:222,depth:173,r:61,trim:0xffbd68}
];
const boreSides=20;
// Distance along axis, outer scale, bore scale. Flare both mouths.
const boreSections=[[-1,.66,1.24],[-.93,.78,1.1],[-.9,.8,1.06],[-.55,.96,1],
 [-.52,.97,1],[0,1,1],[.52,.91,1],[.55,.9,1],[.9,.8,1.06],[.93,.78,1.1],[1,.65,1.24]];
for(const t of tunnels){
 t.outline=Array.from({length:boreSides},(_,i)=>{
  const a=i*2*Math.PI/boreSides,c=Math.cos(a),s=Math.sin(a);
  const f=.93+.11*Math.sin(3*a+(t.alongX?2:0))+.07*Math.cos(7*a);
  return {outer:[t.w*c*f,t.h*s*f],inner:[t.r*c,t.r*s*.92]}
 })
}
function inTunnelWall(t,px,py,pz){
 const dx=wrap(px-t.x),dz=wrap(pz-t.z),v=py-t.y;
 const u=t.alongX?dz:dx,a=(t.alongX?dx:dz)/t.depth;
 if(Math.abs(a)>1||Math.abs(u)>t.w*1.12||Math.abs(v)>t.h*1.12)return false;
 const i=Math.floor((Math.atan2(v/t.h,u/t.w)/(2*PI)+1)*boreSides)%boreSides;
 const j=Math.floor((Math.atan2(v/.92,u)/(2*PI)+1)*boreSides)%boreSides;
 function fraction(index,key){
  const [ax,ay]=t.outline[index][key],[bx,by]=t.outline[(index+1)%boreSides][key];
  return (u*(by-ay)+v*(ax-bx))/(ax*by-ay*bx)
 }
 const k=boreSections.findIndex(([s],n)=>n>0&&s>=a);
 const [a0,w0,r0]=boreSections[k-1],[a1,w1,r1]=boreSections[k],f=(a-a0)/(a1-a0);
 return fraction(i,'outer')<=w0+f*(w1-w0)+.003&&fraction(j,'inner')>=r0+f*(r1-r0)-.008
}
function drawTunnel(t){
 function at(u,v,a){
  return [t.x+(t.alongX?a:u),t.y+v,t.z+(t.alongX?u:a)]
 }
 function band(first,last,color){
  for(let i=0;i<boreSides;i++){
   const n=(i+1)%boreSides,c=C(color(i)).multiplyScalar(.95+.13*sin(i*13));
   for(const p of [first[i],first[n],last[i],last[i],first[n],last[n]])point(...p,c)
  }
 }
 const rings=boreSections.map(([a,w,r])=>{
  const section=(key,scale)=>t.outline.map(p=>at(p[key][0]*scale,p[key][1]*scale,a*t.depth));
  return {outer:section('outer',w),inner:section('inner',r)}
 });
 for(let k=1;k<rings.length;k++){
  const prev=rings[k-1],next=rings[k],stripe=[2,4,7,9].includes(k);
  band(prev.outer,next.outer,i=>i<10?(i<3||i>7?0x7957ac:0xb884d5):0x493578);
  band(prev.inner,next.inner,()=>stripe?t.trim:k===1||k===10?0x986ad0:0x483476)
 }
 for(const face of [rings[0],rings[rings.length-1]]){
  const rim=face.inner.map(([x,y,z])=>[t.x+(x-t.x)*(t.alongX?1:1.065),t.y+(y-t.y)*1.065,t.z+(z-t.z)*(t.alongX?1.065:1)]);
  band(face.inner,rim,()=>t.trim);
  band(rim,face.outer,i=>i<10?0x9360b6:0x634694)
 }
 for(const k of [3,5,7])for(const i of [3,5,7]){
  const [x,y,z]=rings[k].outer[i];
  crystals(x,y-5,z,39+18*cos(i*7+k))
 }
}
