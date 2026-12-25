// Coordinates are in the repeating 2400 m tile. Each site reserves a circle
// for its approach and a level foundation (negative height for open water).
// Stem locations and approximate ground-to-cap heights in metres.
const giants=[[-178,-365,286,0xe34249],[241,-584,262,0x9753bf],[-771,113,253,0xf3932a],
 [808,215,292,0xd64674],[913,-447,272,0xf37847],
 [-156,700,269,0xb052a1],[384,488,281,0xf4a431],[-888,-550,259,0xd94b50],[664,-1013,255,0x7864cc]];
const astralHeights=[345,482,422,375,510];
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
  const t=smooth((1.36-Math.hypot(wrap(x-a),wrap(z-b))/r)/.57);
  y+=(h-y)*t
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
  if(y<3||Math.abs(x)<92&&z<95&&z>-740||
    landscape.sites.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)||
    currents[level].some(([a,b])=>Math.hypot(wrap(x-a),wrap(z-b))<85))continue;
  const h=6+random()*21;
  if(level===4){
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
   solid('tower',x,y,z,1.65,3.7,1.65,i%3?0xff8350:0xffcc63);
   solid('tube',x,y-1.9,z,1,.56,1,0x753639)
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
 // Lantern bridge with a clear central span.
 for(const s of [-1,1]){
  const x=655+s*182;
  solid('rock',x,-6,115,51,17,47,0x677774);
  solid('tube',x,8,115,26,3,27,0x91b553);
  for(const side of [-1,1]){
   solid('tube',x,17,115+side*17,2,17,2,ink);
   solid('tower',x,27,115+side*17,4,7,4,gilt);
   solid('cone',x,33,115+side*17,6,6,6,ink)
  }
 }
 for(let k=-10;k<=10;k++){
  const x=655+16*k,y=73-.64*k*k;
  solid('box',x,y,115,21,5,26,red,-Math.atan(.08*k));
  for(let s of [-1,1]){
   solid('box',x,y+4,115+s*12,2,12,2,red);
   solid('box',x,y+8,115+s*12,21,1.6,2,red,-Math.atan(.08*k));
   solid('rock',x,y+11,115+s*12,2,2,2,gilt);
   if(Math.abs(k)>=6)solid('tube',x,y/2-1,115+s*10,3,y+3,3,ink)
  }
 }
 // Lotus pool and the three pavilions of the southern terrace.
 for(let i=0;i<39;i++){
  const a=i*2.4,r=22*Math.sqrt(i),x=-650+r*sin(a),z=610+r*cos(a);
  solid('tube',x,1,z,15,2,14,0x549754);
  if(i%4===0)for(let j=0;j<8;j++){
   const t=j*PI/4;
   solid('rock',x+7*cos(t),7,z-7*sin(t),4,10,4,j%2?0xff82a7:0xffc7ca,-.83,t)
  }
 }
 for(let k=-1;k<=1;k++)pagoda(320+k*78,84,875+38*k*k,k?1:3)
}

function mushroom(x,y,z,h,c,home=false){
 const r=h*.38,b=y+h*.77;
 solid('tower',x,y+h*.38,z,h*.14,h*.8,h*.14,0xffe2a9);
 solid('rock',x,b-h*.04,z,r,h*.085,r,0xffcb89);
 solid('rock',x,b+h*.041,z,r*1.08,h*.195,r*1.08,c);
 for(let k=0;k<9;k++){
  const t=k*PI*2/9;
  solid('rock',x+r*.74*cos(t),b+h*.153,z-r*.74*sin(t),r*.146,r*.087,r*.14,0xfff5d9,-.46,t)
 }
 solid('rock',x,b+h*.224,z,r*.24,r*.054,r*.24,0xfff5d9);
 if(home){
  solid('box',x,y+h*.15,z+h*.12,h*.126,h*.3,h*.05,0x783451);
  solid('rock',x,y+h*.16,z+h*.154,h*.014,h*.014,h*.014,0xffb934);
  for(let i=0;i<6;i++){
   const a=i*PI/3;
   solid('tube',x+h*.108*sin(a),y+h*.49,z+h*.108*cos(a),h*.052,h*.12,h*.052,0xffac35);
   solid('box',x+h*.15*sin(a),y+h*.49,z+h*.15*cos(a),h*.016,h*.14,h*.016,0x854855)
  }
 }
}
function hollow(){
 const cherry=0xe34249,plum=0x7743a8,gold=0xffab23;
 // The old toadstool and its saplings.
 for(const [x,z,h,c] of giants)mushroom(x,terrain(x,z)-3,z,h,c,x===-178);
 mushroom(-102,26,-297,61,gold,true);
 mushroom(-258,26,-315,80,plum,true);
 // A snail with a spiral shell and two stalk eyes.
 solid('rock',525,54,-140,107,27,38,0x54bba8);
 solid('rock',601,80,-140,30,51,27,0x76d6ac,-.39);
 solid('rock',498,111,-140,73,74,55,0xe48041);
 for(let s of [-1,1]){
  const z=-140+s*18;
  solid('tube',616,137,z,3,48,3,0x51aa91,-.18);
  solid('rock',620,161,z,11,12,11,0xfff9e0);
  solid('rock',627,162,z+s*4,5,7,5,0x362546);
  for(let i=0;i<50;i++){
   const a=i*.21,r=4+i*.96;
   solid('rock',498+r*cos(a),111+r*sin(a),-140+s*51*Math.sqrt(1-(r/73)**2),6,6,6,0xffcd69)
  }
 }
 // A village around a bubbling spring.
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  mushroom(-605+95*cos(a),28,530+95*sin(a),65+31*sin(3*a),[plum,cherry,gold][i%3],true)
 }
 for(let i=0;i<3;i++)solid('tube',-605,29+i*3,530,43-6*i,4,43-6*i,[0x945676,0xe7a786,0x4fd5d0][i]);
 for(let i=0;i<13;i++)solid('rock',-605+11*sin(i),42+i*4,530+9*cos(i),3,4,3,0x9efff4);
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
  solid('rock',x,y,z,14,14,14,gold);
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
