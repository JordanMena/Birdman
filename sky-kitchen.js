// Both maps have a flat collision boundary at zero. Only the kitchen draws it.
function cloudNine(){
 const root=new T.Group(),milk=0xfffbeb,ink=0x26345e,rose=0xff5874,gold=0xffbf38;
 // A rainbow spanning two banks of cloud, with space to fly below the bow.
 const spectrum=[0x9962d7,0x546ce1,0x43c9f5,0x53dc97,0xffdf45,0xff9635,0xff5265];
 for(let i=0;i<7;i++)for(let j=0;j<44;j++){
  const a=(j+.5)*PI/44,r=239+i*11;
  solid('box',r*cos(a),352+r*sin(a),-580,11.3,r*.073,18,spectrum[i],a)
 }
 for(let side of [-1,1])for(let j=0;j<6;j++){
  const x=side*(208+j*23),y=236+25*sin(j*6.8+side);
  solid('rock',x,y,-580,6,10,6,0x67cfff);
  solid('cone',x,y+10,-580,5,13,5,0x67cfff)
 }
 // A mother and calf cruising above the rainbow.
 function whale(x,y,z,r){
  const blue=0x3973bf;
  function part(a,b,c,w,h,d,color,angle=0){
   solid('rock',x+a*r,y+b*r,z+c*r,w*r,h*r,d*r,color,angle)
  }
  part(0,0,0,144,76,78,blue);
  part(-14,-26,0,125,54,73,0xc3f8ff);
  part(120,4,0,88,36,38,blue,.28);
  for(let side of [-1,1]){
   part(202,35,side*30,40,12,49,blue,.32);
   part(-70,4,side*64,11,12,9,ink);
   part(-73,8,side*71,3,3,3,milk);
   part(-64,-14,side*64,13,6,7,0xff98aa);
   part(28,-32,side*77,43,16,36,blue,-.65);
   for(let k=0;k<10;k++)part(-26+side*k*6,65+26*k-2.7*k*k,0,5,8,5,0x64deff)
  }
 }
 whale(-308,677,-845,1);whale(-433,574,-772,.46);
 // Drifting jellyfish. Their long curling tentacles form a loose slalom.
 for(const [x,y,z,r,c] of [[710,621,-338,99,rose],[876,461,-240,58,0xb275e7],[615,371,-112,52,0x25ccd4]]){
  solid('rock',x,y,z,r,r*.79,r,c);
  solid('tube',x,y-r*.19,z,r*.97,r*.18,r*.97,0xffd1e9);
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   for(let k=0;k<11;k++){
    const t=k*.69+j;
    solid('rock',x+r*(.76*cos(a)+.13*sin(t)),y-r*(.32+.19*k),z+r*.76*sin(a),r*.053,r*.145,r*.053,j%2?c:0xffb7cf,.43*cos(t))
   }
  }
  for(let s of [-1,1])solid('rock',x+s*r*.31,y+r*.13,z+r*.87,r*.076,r*.123,r*.06,ink)
 }
 // A flying postal service, with wax seals and individual feather tips.
 for(let i=-2;i<=2;i++){
  const x=-689+133*i,y=475+115*sin(i*1.24),z=681+113*i;
  solid('box',x,y,z,118,76,9,milk);
  for(let s of [-1,1]){
   solid('box',x+s*29,y+16,z+5,72,3,2,0xe7ac79,s*.61);
   for(let k=0;k<4;k++)solid('rock',x+s*(83-4*k),y+30-11*k,z,42-5*k,8,8,k%2?0xd9f7ff:milk,s*(.72-.12*k))
  }
  solid('tube',x,y-3,z+6,12,5,12,rose,PI/2,PI/2);
  solid('box',x+41,y+23,z-5,20,19,2,0x55c6ee)
 }
 // The giant alarm clock has an open face. Thread the gaps between the hands.
 const cx=308,cy=541,cz=820;
 for(let j=0;j<60;j++){
  const t=j*PI/30;
  solid('box',cx+146*cos(t),cy+146*sin(t),cz,18,16,46,rose,t);
  solid('box',cx+135*cos(t),cy+135*sin(t),cz+20,j%5?10:26,6,7,j%5?milk:gold,t)
 }
 for(let s of [-1,1]){
  solid('rock',cx+s*102,cy+125,cz,72,36,47,gold,-s*.61);
  solid('box',cx+s*97,cy-128,cz,17,74,24,ink,s*.52)
 }
 for(const [a,l] of [[.64,106],[2.6,78]])
  solid('box',cx+l*.5*cos(a),cy+l*.5*sin(a),cz,l,13,12,ink,a);
 solid('rock',cx,cy,cz,19,19,19,gold);
 root.add(finish());
 recording=false;
 root.add(cumulus());
 return root
}

// One instanced mesh per tile. Soft lighting across the rounded lobes keeps
// the clouds distinct from the faceted landmarks. No cloud is a collider.
let cloudMaterial;
function cumulus(){
 const puffs=[];
 function bank(x,y,z,r){
  for(let k=0;k<13;k++){
   const a=k*2.4,d=k===0?0:r*(.32+.67*random()),w=r*(.4+random()*.35);
   puffs.push([x+d*cos(a),y+random()*r*.18,z+.67*d*sin(a),w,w*.69,w*.85])
  }
  puffs.push([x,y+r*.39,z,r*.78,r*.7,r*.68])
 }
 for(let side of [-1,1])bank(side*278,315,-580,102);
 for(let j=0;j<70;j++){
  const x=random()*2400-1200,z=random()*2400-1200,y=j<31?random()*120-180:160+random()*815;
  if(y>100&&(Math.abs(x)<490&&z<210&&z>-1090||
    [[710,-280],[-689,681],[308,820]].some(([a,b])=>Math.hypot(x-a,z-b)<345)))continue;
  bank(x,y,z,88+random()*143)
 }
 if(!cloudMaterial)cloudMaterial=new T.ShaderMaterial({
  transparent:true,
  uniforms:{horizon:uniforms.horizon,topColor:uniforms.topColor},
  vertexShader:`
   varying vec3 n; varying vec3 ray;
   void main(){
    vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
    n=normal;ray=p.xyz-cameraPosition;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   uniform vec3 horizon,topColor; varying vec3 n; varying vec3 ray;
   void main(){
    vec3 normal=normalize(n);
    float l=dot(normal,normalize(vec3(.52,1.,-.35)));
    float edge=pow(1.-abs(dot(normal,normalize(ray))),3.);
    vec3 color=mix(vec3(.46,.68,.94),vec3(1.,.998,.96),smoothstep(-.83,.44,l));
    color=mix(color,vec3(1.),.46*edge);
    float distanceToEye=length(ray);
    float elevation=normalize(ray).y;
    vec3 skyColor=mix(horizon,topColor,1.-exp(-abs(elevation)*2.8));
    skyColor=mix(skyColor,vec3(.58,.82,1.),smoothstep(.0,.9,-elevation)*.72);
    color=mix(color,skyColor,smoothstep(660.,1910.,distanceToEye));
    if(distanceToEye<24.||distanceToEye>1910.)discard;
    gl_FragColor=vec4(color,smoothstep(24.,142.,distanceToEye));
    #include <colorspace_fragment>
   }`
 });
 const mesh=new T.InstancedMesh(new T.SphereGeometry(1,16,10),cloudMaterial,puffs.length);
 const m=new T.Matrix4();
 puffs.forEach(([x,y,z,w,h,d],i)=>mesh.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z)));
 mesh.name='cumulus';mesh.renderOrder=-1;return mesh
}

function kitchen(){
 const teal=0x21aba9,mint=0x72dad0,lagoon=0x236873,wood=0xbf6443,
  maple=0xffc077,cream=0xfff3cf,red=0xf34c49,lemon=0xffc637,ink=0x303254,
  steel=0x99afc3,pink=0xff8296,leaf=0x75b550,white=0xfff9ea;
 const box=(...a)=>solid('box',...a),ball=(...a)=>solid('rock',...a);
 const disc=(x,y,z,r,h,c)=>solid('tube',x,y,z,r,h,r,c);
 const dial=(x,y,z,r,h,c)=>solid('tube',x,y,z,r,h,r,c,PI/2,PI/2);
 function hoop(x,y,z,r,width,depth,c){
  for(let j=0;j<40;j++){
   const t=j*PI/20;
   box(x+r*cos(t),y+r*sin(t),z,width,(r+width/2)*.16,depth,c,t)
  }
 }
 // The room shell uses continuous collision planes, even between tiles.
 recording=false;
 for(let i=0;i<12;i++)for(let j=0;j<11;j++)
  box(i*200-1100,-6,j*200-1000,200,12,200,(i+j)%2?0xffeed1:0xe39975);
 box(0,1158,0,2420,16,2220,cream);
 for(let s of [-1,1]){
  box(0,575,s*1110,2400,1150,20,s<0?0xffdb8c:0xffcf79);
  box(s*1210,575,0,20,1150,2240,0xffe2aa);
  box(0,32,s*1091,2400,64,18,wood);
  box(s*1191,32,0,18,64,2200,wood);
  box(s*1185,1110,0,30,80,2200,white);
  box(0,1110,s*1085,2400,80,30,white)
 }
 // Painted contact shadows anchor the furniture.
 for(let i=-3;i<=2;i++)for(let j=-1;j<=1;j++){
  const w=i===-3||i===2?110:200;
  box((i+.5)*(w===110?182:200),1,100+200*j,w,1,200,(i+j)%2?0xd59e72:0xc87c59)
 }
 box(0,2,-920,2400,2,360,0xb8634b);
 for(let i=0;i<24;i++)for(let j=0;j<4;j++)
  box(i*100-1150,410+100*j,-1097,96,96,5,(i+j)%2?0xfff2cf:0xffe5bc);
 recording=true;
 // Sunlit window with a garden beyond the crossbars.
 box(0,771,-1085,846,530,17,0x79d8fa);
 for(let i=-3;i<=3;i++)ball(i*112,558+20*cos(i*3),-1076,118,72,13,i%2?0x76be52:0xaada58);
 dial(234,911,-1073,65,9,0xffed76);
 for(let x of [-428,0,428])box(x,770,-1053,26,556,38,white);
 for(let y of [505,770,1037])box(0,y,-1052,880,25,38,white);
 box(0,491,-1013,932,32,161,maple);
 for(let s of [-1,1])for(let i=0;i<5;i++){
  const x=s*(362+29*i);
  box(x,794,-1025,30,510,30,i%2?red:pink);
  ball(x,542,-1025,17,19,16,i%2?red:pink)
 }
 // Cabinet doors, inset panels and brass pulls.
 function cabinet(x,y,w,h){
  box(x,y,-944,w,h,306,lagoon);
  box(x,y,-786,w-9,h-10,24,teal);
  box(x,y,-771,w-42,h-44,9,mint);
  box(x,y+h*.31,-748,w*.46,13,18,lemon);
  for(let s of [-1,1])box(x+s*w*.18,y+h*.31,-758,10,13,19,wood)
 }
 for(let i=0;i<7;i++)cabinet(-604+202*i,165,202,330);
 box(0,350,-925,1440,45,366,white);
 box(0,338,-739,1440,10,10,maple);
 for(let s of [-1,1])for(let k=0;k<3;k++)cabinet(s*(601+229*k),925,229,293);
 // Deep blue sink and a curved tap.
 box(0,374,-880,501,5,209,steel);
 box(0,377,-880,462,4,176,lagoon);
 box(0,380,-880,431,3,151,0x4bbbd5);
 for(let j=0;j<21;j++){
  const a=j*PI/20;
  box(92*cos(a),496+92*sin(a),-960,22,21,23,steel,a)
 }
 disc(-92,435,-960,13,132,steel);disc(92,474,-960,15,48,steel);
 for(let s of [-1,1]){
  disc(s*181,394,-962,27,47,steel);disc(s*181,421,-962,24,10,s===1?teal:red)
 }
 // Cherry refrigerator with postcard magnets.
 box(-951,379,-879,462,751,420,red);
 for(let [y,h] of [[247,457],[618,260]]){
  box(-951,y,-663,455,h,36,0xff6656);
  box(-790,y+20,-617,23,h*.53,28,cream);
  for(let s of [-1,1])box(-790,y+20+s*h*.23,-638,23,16,40,steel)
 }
 for(let i=0;i<6;i++){
  const x=-1076+(i%2)*135,y=156+Math.floor(i/2)*174+33*sin(i*3);
  box(x,y,-640,99,105,10,white,i%2?.12:-.14);
  box(x,y,-632,76,66,7,[mint,lemon,pink][i%3]);
  dial(x,y+45,-620,16,16,i%2?teal:lemon)
 }
 // Oven with a kettle, burner rings and chunky dials.
 box(956,180,-922,463,360,348,ink);box(956,174,-744,432,320,28,red);
 box(956,138,-724,360,182,15,ink);box(956,148,-715,319,130,6,0x514867);
 box(956,242,-688,380,22,26,cream);
 for(let i=0;i<4;i++)dial(804+i*102,304,-722,24,32,cream);
 box(956,366,-922,477,25,370,steel);
 for(let x of [846,1064])for(let z of [-835,-1005]){
  disc(x,383,z,79,10,ink);disc(x,389,z,54,4,red);disc(x,392,z,43,4,ink)
 }
 hoop(915,524,-878,92,16,24,ink);
 ball(915,478,-878,122,109,112,lemon);disc(915,557,-878,78,17,wood);
 ball(915,578,-878,23,20,23,ink);
 solid('tower',788,496,-878,35,112,35,lemon,.91);
 // Three pendant lamps, well above the breakfast flight lane.
 for(let i=-1;i<=1;i++){
  const x=i*578,y=890+55*i,z=70;
  disc(x,(1150+y)/2,z,6,1150-y,ink);
  disc(x,y+48,z,29,62,ink);
  solid('cone',x,y,z,133,129,133,[teal,red,lemon][i+1]);
  disc(x,y-63,z,133,10,cream);ball(x,y-70,z,51,46,51,white)
 }
 // Dining table and ladder-back chairs. The underside is open.
 for(let s of [-1,1]){
  for(let q of [-1,1]){
   box(s*452,147,100+q*236,52,294,52,wood);
   box(s*452,30,100+q*236,56,53,56,teal)
  }
  const x=685*s;
  box(x,190,100,268,38,285,red);
  for(let q of [-1,1]){
   box(x-s*96,94,100+q*111,26,188,26,wood);
   box(x+s*108,230,100+q*111,26,460,26,red)
  }
  for(let y of [309,403,466])box(x+s*108,y,100,32,31,253,red)
 }
 box(0,291,100,1010,42,590,wood);box(0,318,100,1040,31,620,maple);
 for(let i=-2;i<=2;i++)box(0,334,100+i*112,1039,1,3,0xdf9057);
 box(-168,336,100,450,4,570,0x49c8c1);
 for(let s of [-1,1])box(-168+202*s,339,100,14,3,570,cream);
 // Blueberry pancakes with butter and syrup.
 disc(-172,346,124,193,14,white);disc(-172,354,124,174,5,0xffce66);
 for(let i=0;i<6;i++){
  const x=-172+6*sin(3*i),z=124+6*cos(i);
  disc(x,369+i*23,z,140,22,i%2?0xf8ab4a:0xf09a3e);
  disc(x,378+i*23,z,138,6,0xc56c2d)
 }
 disc(-172,498,124,106,8,0xaa4922);
 for(let i=0;i<7;i++){
  const a=i*2*PI/7;
  ball(-172+103*cos(a),496,124+103*sin(a),41,8,41,0xaa4922);
  ball(-172+139*cos(a),480,124+139*sin(a),13,22+i*3,13,0xaa4922)
 }
 box(-172,512,124,76,22,64,0xffe761,0,.36);
 for(let i=0;i<9;i++){
  const a=i*2.4;ball(-172+85*cos(a),511,124+85*sin(a),17,16,17,0x474291)
 }
 // A coffee mug with a handle large enough to pass through.
 const cup=323;
 hoop(cup-130,430,87,71,21,31,red);
 disc(cup,433,87,102,198,red);disc(cup,529,87,104,12,cream);
 disc(cup,536,87,92,6,0x612d26);
 for(let i=0;i<10;i++){
  const a=i*PI/5;ball(cup+99*cos(a),433,87+99*sin(a),13,14,13,cream)
 }
 // Utensils, a tiny spill of cereal rings, and a fruit bowl by the sink.
 box(35,343,177,20,13,257,steel);box(35,344,55,62,14,42,steel);
 for(let i=-1;i<=1;i++)box(35+i*25,343,3,10,12,90,steel);
 for(let j=0;j<8;j++){
  const x=128+j*42,z=294+33*sin(4*j);
  disc(x,343,z,16,15,[red,lemon,teal,pink][j%4]);disc(x,351,z,6,2,maple)
 }
 solid('tower',490,423,-882,100,92,100,teal,PI);
 for(let i=0;i<6;i++){
  const x=490+47*sin(i*2.4),z=-882+46*cos(i*2.4),y=492+18*sin(i);
  ball(x,y,z,44,45,44,i%2?red:lemon);
  ball(x+8,y+44,z,9,22,9,leaf,-.8)
 }
 // A picnic beneath the table. Leave the center lane clear.
 const fur=0x89849a;
 ball(-263,54,30,65,57,96,fur);
 ball(-243,86,116,67,57,64,0xb4aabc);
 for(const s of [-1,1]){
  dial(-243+s*50,134,112,35,18,fur);
  dial(-243+s*50,134,124,26,7,pink);
  ball(-243+s*23,95,169,8,11,8,ink);
  ball(-243+s*26,99,175,3,3,3,white);
  ball(-243+s*48,18,94,23,14,31,pink);
  for(let i=-1;i<=1;i++)box(-243+s*45,73+i*8,174,54,2,2,cream,s*i*.23)
 }
 ball(-243,75,179,11,8,8,pink);
 for(let i=0;i<22;i++)ball(-263-67*sin(i*.14),11, -47-i*7,7,6,8,pink);
 box(-198,34,253,128,68,94,lemon);
 for(let [x,y,r] of [[-227,47,12],[-170,29,15],[-203,16,7]])dial(x,y,301,r,3,0xcd7025);
 for(let i=0;i<5;i++)ball(-170+36*cos(3*i),7,332+i*21,9,9,7,lemon);
 pantry(box,ball,disc,dial,hoop);
 return finish()
}

function pantry(box,ball,disc,dial,hoop){
 const paint=[0xff5c61,0x31bcb4,0xffba35,0x9576dc,0x9bcc55],wood=0xb5663e,cream=0xfff4d1;
 // Open shelves on the wall behind the pilot. Tall cereal cartons and tins
 // occupy only part of each level so the spaces between shelves are flyable.
 for(let s of [-1,1]){
  const x=730*s;
  for(let i of [-1,1])box(x+339*i,475,978,26,950,229,wood);
  for(let j=0;j<4;j++){
   const y=68+283*j;
   box(x,y,978,697,26,238,wood);
   if(j===3)continue;
   for(let k=0;k<4;k++){
    const a=x+s*(263-96*k),h=116+64*sin(3*k+j*4),c=paint[(j*3+k)%5];
    if(j===1){
     disc(a,y+78,967,44,130,c);
     disc(a,y+144,967,47,17,cream);
     disc(a,y+83,967,45,44,cream)
    }else{
     box(a,y+13+h/2,967,86,h,131,c);
     box(a,y+h*.61,899,67,h*.43,8,cream);
     dial(a,y+h*.61,892,17,8,c)
    }
   }
  }
 }
 // Bright kitchen clock and a pair of wall-mounted rolling pins.
 dial(0,735,1072,210,50,0xe84240);dial(0,735,1041,182,16,cream);
 for(let j=0;j<12;j++){
  const t=j*PI/6;
  box(150*cos(t),735+150*sin(t),1029,32,11,12,0x234657,t)
 }
 for(const [l,t] of [[102,.74],[132,2.7]])box(l*cos(t)/2,735+l*sin(t)/2,1011,l,16,18,0x234657,t);
 dial(0,735,995,17,17,0xe84240);
 for(let s of [-1,1]){
  box(s*1179,688,20,37,504,882,wood);
  box(s*1155,688,20,14,454,833,cream);
  // A breakfast print on each side wall.
  for(let i=-1;i<=1;i++){
   const z=20+241*i;
   ball(s*1143,665,z,15,118,106,paint[(i+2+s)%5]);
   ball(s*1142,790,z+28,15,29,53,0x629845);
   ball(s*1129,697,z-52,6,28,14,0xffe6ad)
  }
  solid('tube',s*1110,303,20,39,583,39,0xf8b469,PI/2,PI/2);
  solid('tube',s*1110,303,20,18,792,18,0xe65142,PI/2,PI/2);
  for(let i of [-1,1])box(s*1154,294,20+i*328,91,27,28,wood)
 }
}
