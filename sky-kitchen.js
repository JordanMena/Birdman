// Cloud Nine's moving pieces use the same local poses for rendering and contact.
const cloudClock={value:0};
let cloudMovers=[];
function advanceCloudNine(dt){
 const t=cloudClock.value+=dt;
 dreams.update(t);
 for(const m of cloudMovers){
  if(m.hand){
   m.rotation.z=m.hand.start-t*2*PI/m.hand.period
  }else{
   const phase=m.index*1.24;
   m.position.y=475+115*sin(PI*.5*t+phase);
   const flap=.55*sin(PI*1.5*t+phase+.45);
   m.children[0].rotation.z=-flap;
   m.children[1].rotation.z=flap
  }
 }
}
function placeCloudMover(copy){
 const m=cloudMovers[copy.userData.mover];
 copy.position.copy(m.position);copy.rotation.z=m.rotation.z;
 for(let j=0;j<m.children.length;j++)copy.children[j].rotation.z=m.children[j].rotation.z
}
function hitCloudMover(){
 function localHit(m,x,y,z){
  const a=m.rotation.z;
  return hitsParts(m.parts,x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),z)
 }
 for(const m of cloudMovers){
  const z=wrap(pos.z-m.position.z);
  if(Math.abs(z)>12)continue;
  const x=wrap(pos.x-m.position.x),y=pos.y-m.position.y;
  if(localHit(m,x,y,z))return true;
  for(const wing of m.children)
   if(localHit(wing,x-wing.position.x,y-wing.position.y,z))return true
 }
 return false
}
function cloudNine(){
 const root=new T.Group(),milk=0xfffbeb,ink=0x26345e,rose=0xff5874,gold=0xffbf38;
 cloudMovers=[];cloudClock.value=0;
 // Store moving geometry in its parent's frame, outside the static obstacle grid.
 const start=obstacles.length;
 function piece(x,y,z){
  const m=finish();m.parts=obstacles.splice(start);m.position.set(x,y,z);return m
 }
 function mover(m){
  m.name='cloudMover';m.userData.mover=cloudMovers.length;
  cloudMovers.push(m);root.add(m)
 }
 for(let i=-2;i<=2;i++){
  solid('box',0,0,0,118,76,9,milk);
  for(const s of [-1,1])solid('box',s*29,16,5,72,3,2,0xe7ac79,s*.61);
  solid('tube',0,-3,6,12,5,12,rose,PI/2,PI/2);
  solid('box',41,23,-5,20,19,2,0x55c6ee);
  const letter=piece(-689+133*i,475,681+113*i);
  letter.index=i;
  for(const s of [-1,1]){
   for(let k=0;k<4;k++)solid('rock',s*(27-4*k),22-11*k,0,42-5*k,8,8,k%2?0xd9f7ff:milk,s*(.72-.12*k));
   letter.add(piece(s*56,8,0))
  }
  mover(letter)
 }
 // Leave the two hands in separate planes when they pass each other.
 const cx=308,cy=541,cz=820;
 for(const [length,period,angle,z] of [[106,8,.64,7],[78,96,2.54,-7]]){
  solid('box',length/2,0,0,length,13,12,ink);
  const hand=piece(cx,cy,cz+z);
  hand.hand={start:angle,period};mover(hand)
 }
 dreams=cloudDreams(root);
 advanceCloudNine(0);
 for(let j=0;j<60;j++){
  const t=j*PI/30;
  solid('box',cx+146*cos(t),cy+146*sin(t),cz,18,16,46,rose,t);
  solid('box',cx+135*cos(t),cy+135*sin(t),cz+20,j%5?10:26,6,7,j%5?milk:gold,t)
 }
 for(let s of [-1,1]){
  solid('rock',cx+s*102,cy+125,cz,72,36,47,gold,-s*.61);
  solid('box',cx+s*97,cy-128,cz,17,74,24,ink,s*.52)
 }
 solid('rock',cx,cy,cz,19,19,19,gold);
 root.add(finish());
 recording=false;
 root.add(cumulus(),...cloudRainbow());
 if(!cloudLife){cloudLife=createCloudLife();scene.add(cloudLife)}
 cloudLife.reset(dreams.models.filter(m=>m.name==='dreamBubble'));
 return root
}

// A single two-sided sheet avoids overlapping transparent faces at band seams.
function cloudRainbow(){
 const sight=uniforms.sight,clock=cloudClock;
 const bow=new T.Mesh(new T.PlaneGeometry(700,400),new T.ShaderMaterial({
  side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false,
  uniforms:{sight},
  vertexShader:`
   varying vec2 arc;varying float dist;
   void main(){
    arc=position.xy+vec2(0.,150.);
    vec4 p=modelViewMatrix*vec4(position,1.);
    dist=length(p.xyz);gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   uniform vec2 sight;varying vec2 arc;varying float dist;
   void main(){
    float r=length(arc),f=(r-233.)/11.;
    vec3 c=vec3(.65,.29,1.);
    c=mix(c,vec3(.31,.37,1.),smoothstep(.68,1.32,f));
    c=mix(c,vec3(.1,.83,1.),smoothstep(1.68,2.32,f));
    c=mix(c,vec3(.16,.96,.49),smoothstep(2.68,3.32,f));
    c=mix(c,vec3(1.,.95,.21),smoothstep(3.68,4.32,f));
    c=mix(c,vec3(1.,.55,.08),smoothstep(4.68,5.32,f));
    c=mix(c,vec3(1.,.22,.33),smoothstep(5.68,6.32,f));
    float alpha=.74*smoothstep(-.35,.42,f)*(1.-smoothstep(6.58,7.35,f));
    alpha+=.11*exp(-.0025*pow(abs(r-271.5),2.));
    gl_FragColor=vec4(c,alpha*smoothstep(-42.,14.,arc.y)*(1.-smoothstep(sight.x,sight.y,dist)));
   }`
 }));
 bow.position.set(0,502,-580);bow.name='rainbow';
 const points=[];
 for(let i=0;i<1100;i++){
  const a=PI*((i*.618034)%1),r=272+sin(i*51.37)*(37+29*cos(i*13.71));
  points.push(V(r*cos(a),r*sin(a),39*sin(i*1.8)))
 }
 const dust=new T.Points(new T.BufferGeometry().setFromPoints(points),new T.ShaderMaterial({
  uniforms:{sight,clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float clock;uniform vec2 sight;varying float shine,spin;
   void main(){
    float i=float(gl_VertexID);
    vec3 p=position+vec3(3.*sin(i+clock),7.*sin(i*21.+clock*.7),4.*cos(i+clock));
    vec4 mv=modelViewMatrix*vec4(p,1.);
    float d=length(mv.xyz);
    float pulse=pow(.5+.5*sin(41.*i+clock*(2.4+sin(i))),4.);
    shine=(.09+.64*pulse)*smoothstep(1.,12.,d)*(1.-smoothstep(sight.x,sight.y,d));
    spin=.3*sin(i+clock*.8);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp((mod(i,9.)==0.?15300.:6500.)*(.39+pulse)/max(d,1.),1.,74.);
   }`,
  fragmentShader:`
   varying float shine,spin;
   void main(){
    vec2 p=abs(mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*(gl_PointCoord-.5));
    float r=length(p);
    float star=1.7*exp(-130.*r*r)+exp(-min(p.x,p.y)*52.-4.*r)+.25*exp(-9.*r);
    gl_FragColor=vec4(1.,.96,.8,shine*star*(1.-smoothstep(.38,.5,r)));
   }`
 }));
 dust.position.set(0,352,-580);dust.renderOrder=1;
 return [bow,dust]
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
  const start=puffs.length;
  bank(x,y,z,88+random()*143);
  // Leave the first flock's jump above the rainbow approach in open air.
  if(Math.hypot(x+502,z+246)<60&&y>400)
   for(let k=start;k<puffs.length;k++)puffs[k][0]-=260;
  // Keep the approach to the tea party open without rerolling distant banks.
  if(y>100&&y<730&&x>340&&x<1120&&z>-600&&z<600)puffs.length=start
 }
 bank(-418,546,-867,113);bank(-256,523,-841,97);
 // Three small landing clouds per flock. Keep their centres in sync with the hops.
 for(const flock of sheepClouds)for(const [x,y,z] of flock){
  puffs.push([x,y-18,z,42,18,34]);
  for(let i=0;i<6;i++)puffs.push([x+32*cos(i*PI/3),y-23,z+24*sin(i*PI/3),24,15,20])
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
 const wood=0x996747,cream=0xfff3df,white=0xfff9ea;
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
  box(i*200-1100,-6,j*200-1000,200,12,200,(i+j)%2?0xf5e8cf:0xcdac8d);
 box(0,1158,0,2420,16,2220,cream);
 for(let s of [-1,1]){
  box(0,575,s*1110,2400,1150,20,s<0?0xf3e5cb:0xf0dfbf);
  box(s*1210,575,0,20,1150,2240,0xf6e7cf);
  box(0,32,s*1091,2400,64,18,wood);
  box(s*1191,32,0,18,64,2200,wood);
  box(s*1185,1110,0,30,80,2200,white);
  box(0,1110,s*1085,2400,80,30,white)
 }
 // Painted contact shadows anchor the furniture.
 for(let i=-3;i<=2;i++)for(let j=-1;j<=1;j++){
  const w=i===-3||i===2?110:200;
  box((i+.5)*(w===110?182:200),1,100+200*j,w,1,200,(i+j)%2?0xd9c5a7:0xb19176)
 }
 box(0,2,-920,2400,2,360,0xaa896e);
 // The breakfast wall. Stagger the handmade tiles and keep the grout warm.
 const sage=0x819e88,shade=0x465f56,edge=0x9bb29a,ivory=0xfff2d9,
  oak=0xc08754,honey=0xe2ab70,brass=0xdca95d,bronze=0x916134,
  linen=0xf6e4c6,clay=0xc36c50,sea=0x456f74;
 box(0,569,-1096,2400,440,7,0xcabca5);
 for(let j=0;j<8;j++)for(let i=0;i<15+(j%2);i++){
  const half=j%2&&(i===0||i===15);
  box(half?(i?1160:-1160):160*i-1120-80*(j%2),377+55*j,-1091,
   half?77:157,52,5,[0xe9e2cf,0xf7ecd9,0xeee8d6,0xf2ead9][(i*7+j*j+i*j)%4])
 }
 // Layered countryside framed by the sash.
 dial(214,891,-1072,65,6,0xffdf90);
 for(const [x,y] of [[-201,890],[63,811],[320,932]])
  for(let i=-1;i<=1;i++)ball(x+i*44,y+12*(1-Math.abs(i)),-1066,63,i?17:32,4,ivory);
 for(let i=-2;i<=2;i++){
  const width=Math.abs(i)===2?109:225;
  ball(167*i,527,-1070,width,156+46*sin(i*4),5,0x80ac99);
  ball(167*i,507,-1062,width,111+44*cos(i*4),4,0xbac880)
 }
 for(const x of [-297,-257,-145,106,236,278,306])
  ball(x,610+19*cos(x),-1055,21,63+24*sin(x),3,0x547f69);
 // Mask the bottom of the hills behind the tiled wall below the sill.
 box(0,410,-1043,910,155,8,0xcabca5);
 for(let j=0;j<2;j++)for(let i=-3;i<=3;i++)
  box(i*130,392+j*55,-1036,127,52,6,0xeee8d6);
 recording=true;
 box(0,770,-1079,860,531,11,0xa1d7df);
 for(let x of [-428,0,428])box(x,770,-1038,24,556,38,ivory);
 for(let y of [505,751,1037])box(0,y,-1036,880,23,39,ivory);
 box(0,491,-1050,932,32,92,oak);
 box(0,502,-1048,936,14,96,honey);
 // Linen curtains gathered at the sides with a narrow woven stripe.
 for(let s of [-1,1])for(let i=0;i<5;i++){
  const x=s*(364+27*i),z=-985+8*(i%2);
  box(x,787,z,29,533,25,i%2?0xcda58a:linen);
  box(x,549,z+13,29,10,3,clay);
  if(i===0)box(x-s*7,787,z+14,6,532,3,clay)
 }
 box(0,1053,-983,995,12,12,bronze);
 for(let s of [-1,1])ball(s*495,1053,-983,16,16,16,brass);
 // Recessed panels, face frames, cornices and brass pulls.
 function cabinet(x,y,w,h,upper){
  box(x,y,-779,w-6,h-6,22,sage);
  box(x,y,-767,w-42,h-42,4,shade);
  box(x,y,-764,w-49,h-49,4,0x769480);
  box(x,y-h/2+26,-761,w-48,4,4,edge);
  const py=y+(upper?-.34:.32)*h;
  for(const s of [-1,1])dial(x+s*33,py,-753,8,26,bronze);
  solid('tube',x,py,-739,6,86,6,brass,PI/2)
 }
 box(0,19,-937,1396,38,258,shade);
 box(0,157,-943,1414,248,306,shade);
 for(const s of [-1,1])box(s*503,304,-943,406,46,306,shade);
 for(let i=-3;i<=3;i++)cabinet(202*i,Math.abs(i)<=1?119:180,202,Math.abs(i)<=1?172:294,false);
 for(let s of [-1,1]){
  box(s*840,925,-944,684,293,308,shade);
  for(let k=0;k<3;k++)cabinet(s*(612+228*k),925,228,293,true);
  box(s*840,1075,-929,698,24,336,edge);
  box(s*840,1058,-924,691,12,336,sage);
  box(s*840,775,-929,691,14,334,sage);
  box(s*840,766,-900,672,6,262,honey)
 }
 // Butcher block with a cutout for the apron sink.
 for(let s of [-1,1]){
  box(s*510,349,-922,420,44,356,oak);
  for(let i=0;i<7;i++)
   box(s*510,371,-1073+i*51,420,6,51,[honey,0xd89e66,0xe7b579,0xdda66e][i%4]);
  box(s*510,360,-742,420,17,8,0xeab77f);
  box(s*510,334,-746,420,7,8,bronze)
 }
 box(0,349,-1047,600,50,106,honey);
 box(0,296,-751,600,164,54,ivory);
 box(0,368,-749,610,22,66,linen);
 box(0,219,-750,587,18,56,0xd9cfba);
 box(0,241,-784,600,80,16,ivory);
 for(let s of [-1,1])box(s*280,330,-887,40,98,218,ivory);
 box(0,330,-982,522,98,54,ivory);
 box(0,290,-875,522,18,190,sea);
 box(0,301,-867,515,6,176,0x83bfbe);
 disc(0,306,-876,36,5,sea);disc(0,310,-876,29,4,0xb3d1c9);
 for(let i=0;i<8;i++)disc(18*cos(i*PI/4),313,-876+18*sin(i*PI/4),4,3,sea);
 for(let i=0;i<12;i++)box((i%2?1:-1)*(75+134*Math.abs(sin(i*7))),306,-875+76*cos(i*3.8),21+20*Math.abs(sin(i)),2,4,0xc2ece0);
 // Brass swan neck. Leave the arch open for a skim over the water.
 for(let j=0;j<20;j++){
  const a=(j+.5)*PI/20;
  solid('tube',105*cos(a),506+120*sin(a),-926+58*cos(a),12,21,12,brass,a,-.505)
 }
 disc(-105,444,-984,12,126,brass);
 disc(-105,396,-984,20,36,bronze);
 disc(-105,415,-984,24,11,brass);
 disc(105,480,-868,12,54,brass);
 disc(105,455,-868,17,17,bronze);disc(105,444,-868,16,7,brass);
 for(let s of [-1,1]){
  const x=s*210;
  disc(x,386,-984,26,15,bronze);disc(x,405,-984,12,30,brass);
  box(x,422,-984,71,10,12,brass);
  for(let t of [-1,1])ball(x+t*34,422,-984,9,9,9,ivory);
  disc(x,429,-984,12,8,s===1?sea:clay)
 }
 // A rail fixed to the cabinet ends, clear of the curtain folds.
 const rail=-798;
 solid('tube',0,977,rail,10,1050,10,brass,PI/2);
 for(const s of [-1,1]){
  solid('tube',s*494,977,rail,25,16,25,bronze,PI/2);
  solid('tube',s*480,977,rail,17,13,17,brass,PI/2)
 }
 function handle(x,bottom,c){
  // Looped brass hanger and oak grip with two ferrules.
  hoop(x,945,rail+15,21,7,10,brass);
  ball(x,968,rail+10,8,11,10,bronze);
  const z=rail+15;
  disc(x,(bottom+927)/2,z,16,927-bottom,c);
  for(const y of [bottom,923])disc(x,y,z,18,11,brass);
  dial(x,901,z+16,5,5,ivory)
 }
 // Rounded wire whisk. Keep a clear channel between the paired wire loops.
 handle(-319,826,oak);
 disc(-319,816,-783,20,19,bronze);
 for(const s of [-1,1])for(const q of [-1,1]){
  const wire=t=>{
   const r=87*sin(PI*t)*(.66+.68*t);
   return V(-319+s*r,812-201*t,-783+q*r*.56)
  };
  for(let i=0;i<22;i++){
   const a=wire(i/22),b=wire((i+1)/22),v=b.clone().sub(a);
   const mid=a.lerp(b,.5);
   solid('tube',mid.x,mid.y,mid.z,4,v.length()+1.8,4,0xc0c6bd,
    -Math.atan2(Math.hypot(v.x,v.z),v.y),Math.atan2(-v.z,v.x))
  }
 }
 // Copper ladle with a rolled lip.
 handle(-104,842,sea);
 disc(-104,802,-783,9,94,brass);
 ball(-104,738,-780,74,70,49,clay);
 dial(-104,738,-745,68,15,brass);
 dial(-104,738,-735,58,9,0x9b4c35);
 dial(-104,741,-729,48,5,0x783d30);
 // Slotted turner. Each slot goes all the way through.
 handle(111,837,clay);
 disc(111,806,-783,10,64,brass);
 box(111,774,-783,118,28,13,sea);
 for(let i=-2;i<=2;i++)box(111+26*i,709,-783,14,105,13,sea);
 box(111,650,-783,118,18,13,sea);
 box(111,640,-783,114,6,12,edge);
 // Carved serving spoon.
 handle(320,819,oak);
 disc(320,781,-783,13,84,honey);
 ball(320,691,-783,64,93,24,honey);
 ball(320,687,-769,50,72,14,oak);
 ball(320,681,-763,39,59,10,0xb37343);
 // Rounded enamel fascias lofted from concentric corner profiles.
 function enamel(x,y,z,w,h,r,color){
  const c=C(color);
  function rim(inset,depth){
   const ring=[];
   for(let i=0;i<4;i++)for(let k=0;k<=5;k++){
    const a=(i+k/5)*PI/2;
    ring.push([x+(i===0||i===3?1:-1)*(w/2-r)+(r-inset)*cos(a),
     y+(i<2?1:-1)*(h/2-r)+(r-inset)*sin(a),z+depth])
   }
   return ring
  }
  let back=rim(0,0);
  for(const [inset,d] of [[0,16],[4,26],[12,32],[18,34]]){
   const front=rim(inset,d);
   for(let i=0;i<front.length;i++){
    const j=(i+1)%front.length;
    for(const v of [back[i],back[j],front[j],back[i],front[j],front[i]])point(...v,c);
    if(d===34)for(const v of [[x,y,z+d],front[i],front[j]])point(...v,c)
   }
   back=front
  }
  obstacles.push({type:'box',x,y,z:z+17,w:w/2,h:h/2,d:17,rz:0,ry:0})
 }
 // Cream icebox with fluted kick grille, brass hinges and wooden grips.
 box(-951,390,-885,456,722,402,linen);
 box(-951,32,-878,418,58,403,shade);
 for(let j=0;j<4;j++)box(-951,13+10*j,-673,389,4,9,oak);
 box(-951,401,-683,421,659,7,bronze);
 for(const [y,h,py] of [[262,412,383],[612,274,558]]){
  enamel(-951,y,-684,458,h,32,ivory);
  for(const s of [-1,1]){
   box(-1176,y+s*(h/2-53),-681,14,41,29,brass);
   dial(-790,py+s*56,-631,14,43,bronze);
   disc(-790,py+s*60,-610,13,25,brass)
  }
  disc(-790,py,-610,10,99,oak)
 }
 // Sunrise badge and two souvenir prints held up by flower magnets.
 dial(-948,636,-648,41,9,brass);dial(-948,636,-642,35,6,sea);
 dial(-948,636,-638,19,4,honey);
 for(let i=0;i<3;i++)box(-948,635-8*i,-634,66-i*8,5,5,ivory);
 for(const [x,y,a] of [[-1066,346,.12],[-927,253,-.15]]){
  function print(u,v,d,w,h,color){
   box(x+u*cos(a)-v*sin(a),y+v*cos(a)+u*sin(a),-647+d,w,h,6,color,a)
  }
  print(0,0,0,126,140,white);
  print(0,7,4,107,104,a>0?0x96c5cf:0xf0b581);
  dial(x+24,y+34,-638,15,4,ivory);
  print(0,-24,9,107,41,a>0?sea:0x87758a);
  for(let i=-1;i<=1;i++)ball(x+i*27,y-3+i*27*sin(a),-634,24,i?27:42,4,a>0?sage:0xb67565);
  print(0,-35,19,107,19,a>0?0x75afb9:0x78607a);
  for(let i=0;i<6;i++)ball(x+14*cos(i*PI/3),y+59+14*sin(i*PI/3),-628,9,9,7,a>0?clay:linen);
  dial(x,y+59,-622,10,10,brass)
 }
 // Bread boards, striped stoneware and basil by the window.
 for(const [x,z,w,h,c] of [[-601,-1054,174,232,oak],[-525,-1026,121,163,honey]]){
  box(x,374+h/2,z,w,h,21,c);
  box(x,394+h,z,43,53,20,c);dial(x,407+h,z+10,9,4,bronze);
  for(const s of [-1,1])box(x+s*w*.35,374+h/2,z+11,5,h,2,bronze)
 }
 for(const [x,z,r,h] of [[-598,-876,64,125],[-470,-829,50,93]]){
  disc(x,374+h/2,z,r,h,ivory);
  for(const k of [10,20,h-12])disc(x,374+k,z,r+1,5,sea);
  disc(x,381+h,z,r+3,14,oak);disc(x,393+h,z,13,12,bronze)
 }
 solid('tower',-388,428,-963,62,108,62,clay,PI);
 disc(-388,480,-963,68,20,0xd78960);disc(-388,490,-963,56,6,bronze);
 for(let i=0;i<13;i++){
  const a=2.4*i,r=i<8?50:26,y=i<8?539:596;
  solid('tube',-388+r*.5*cos(a),(490+y)/2,-963+r*.5*sin(a),4,Math.hypot(y-490,r),4,shade,-Math.atan2(r,y-490),-a);
  ball(-388+r*cos(a),y,-963+r*sin(a),27,52,13,[0x547958,0x89aa67,0x668f58][i%3],i<8?-1:-.52,-a)
 }
 // A folded tea towel drapes over the lip.
 box(424,378,-828,175,8,198,linen);
 box(424,305,-734,175,151,9,linen);
 for(const x of [355,368,480,493]){
  box(x,383,-828,6,3,198,clay);
  box(x,305,-728,6,151,4,clay)
 }
 for(let i=0;i<17;i++)box(344+i*10,225,-734,5,14+4*sin(i),5,linen);
 // Matching range with a glazed door and a copper kettle.
 box(956,183,-922,463,360,348,shade);
 enamel(956,152,-750,445,254,25,ivory);
 enamel(956,319,-750,445,74,22,linen);
 box(956,139,-715,371,161,12,bronze);box(956,139,-707,356,148,6,0x334348);
 for(let i=0;i<3;i++)box(956,91+25*i,-703,329,4,4,0x64716e);
 for(let s of [-1,1])dial(956+s*159,244,-701,13,36,bronze);
 solid('tube',956,244,-683,11,366,11,brass,PI/2);
 for(let i=0;i<4;i++){
  const x=804+i*102;
  dial(x,319,-711,26,12,bronze);dial(x,319,-698,21,19,ivory);
  box(x,331,-687,4,12,4,shade)
 }
 box(956,366,-922,477,25,370,0x495652);
 for(let x of [846,1064])for(let z of [-835,-1005]){
  disc(x,383,z,79,10,0x252f30);disc(x,389,z,54,4,0x79827b);disc(x,392,z,43,4,shade)
 }
 hoop(915,524,-878,92,16,24,shade);
 ball(915,478,-878,122,109,112,clay);disc(915,557,-878,78,17,brass);
 ball(915,578,-878,23,20,23,shade);
 solid('tower',788,496,-878,35,112,35,clay,.91);
 // Turned wood, pottery and enamel share a faceted surface of revolution.
 // Each profile runs from bottom to top. A zero radius closes an end.
 function turn(x,y,z,profile,n=32){
  for(let k=1;k<profile.length;k++){
   const [h,r]=profile[k-1],[top,R,color]=profile[k],c=C(color);
   const ring=(i,v,w)=>[x+w*cos(2*PI*i/n),y+v,z+w*sin(2*PI*i/n)];
   for(let i=0;i<n;i++){
    const a=ring(i,h,r),b=ring(i+1,h,r),u=ring(i,top,R),v=ring(i+1,top,R);
    if(r)for(const p of [a,u,b])point(...p,c);
    if(R)for(const p of [b,u,v])point(...p,c)
   }
   if(top>h){
    const radius=(r+R)/2;
    obstacles.push({type:'tube',x,y:y+(h+top)/2,z,w:radius,h:(top-h)/2,d:radius,rz:0,ry:0})
   }
  }
 }
 // Flared enamel shades with rolled rims, opal glass and brass fittings.
 for(let i=-1;i<=1;i++){
  const x=i*578,y=890+55*i,z=70;
  disc(x,1140,z,47,20,shade);disc(x,1127,z,33,10,brass);
  disc(x,(1124+y)/2,z,5,1124-y,0x433e35);
  turn(x,y,z,[[-65,0],[-65,137,ivory],[-61,142,brass],[-54,142,brass],
   [-49,135,sage],[-32,96,sage],[-16,78,sage],[15,69,sage],[35,55,sage],
   [45,32,sage],[51,32,brass],[54,22,bronze],[77,22,brass],[83,12,bronze],[83,0,brass]]);
  turn(x,y,z,[[-109,0],[-105,26,white],[-91,49,white],[-64,62,0xfff5ce]])
 }
 // Turned legs and aprons stay close to the edges of the flight lane.
 for(const s of [-1,1]){
  box(0,271,100+s*236,902,58,32,sage);
  box(0,247,100+s*250,902,8,10,edge);
  box(s*452,271,100,32,58,472,sage);
  for(const q of [-1,1]){
   const x=s*452,z=100+q*236;
   turn(x,0,z,[[0,22],[9,24,shade],[13,24,brass],[20,19,sage],[39,28,sage],
    [62,19,sage],[162,29,sage],[177,22,sage],[195,32,edge],[212,32,sage],[221,26,shade]],16);
   box(x,255,z,68,76,68,sage)
  }
  const x=685*s;
  box(x,187,100,268,30,285,oak);
  box(x,203,100,272,13,289,honey);
  for(const q of [-1,1]){
   const z=100+q*111;
   for(const u of [x-s*96,x+s*108])
    turn(u,0,z,[[0,12],[12,14,bronze],[24,11,sage],[141,16,sage],[157,19,edge],[180,15,sage]],12);
   box(x+6*s,83,z,210,16,15,sage);
   disc(x+s*108,342,z,15,276,sage);
   disc(x+s*108,477,z,18,10,brass);
   ball(x+s*108,493,z,19,19,19,oak)
  }
  for(let j=-2;j<=2;j++){
   const z=100+37*j;
   turn(x+s*108,209,z,[[0,8],[36,7,sage],[51,11,edge],[70,7,sage],[186,6,sage],[209,10,sage],[240,8,sage]],12)
  }
  box(x+s*108,446,100,34,52,252,sage);
  box(x+s*108,473,100,39,12,265,honey)
 }
 box(0,301,100,1024,32,603,oak);
 box(0,314,100,1040,13,620,bronze);
 for(let i=0;i<8;i++){
  const z=-171.25+i*77.5;
  box(0,327,z,1040,14,77.5,[0xd8a370,0xe6b680,0xe0ac74,0xdaa574][i%4]);
  if(i)box(0,334,z-38.75,1040,1,1.6,oak)
 }
 // A woven runner with a stripe continuing over each table edge.
 box(-172,337,100,434,5,628,linen);
 for(const s of [-1,1]){
  box(-172,290,100+s*312,434,97,5,linen);
  for(let j=0;j<36;j++)box(-382+j*12,235,100+s*312,7,15+4*sin(j),5,ivory);
  for(const t of [-1,1])for(const d of [182,199])
   box(-172+t*d,290,100+s*315, d===182?5:11,97,3,sea);
  for(const d of [182,199])box(-172+s*d,341,100,d===182?5:11,3,630,sea)
 }
 // Stoneware plate and golden-edged pancakes.
 const px=-172,pz=124;
 turn(px,340,pz,[[0,0],[0,134,ivory],[7,166,ivory],[18,194,sea],[23,196,sea],
  [25,190,ivory],[23,180,ivory],[21,176,sea],[12,152,ivory],[12,0,ivory]],48);
 for(let i=0;i<6;i++){
  const r=137+4*cos(4*i);
  turn(px+5*sin(3*i),352+24*i,pz+4*cos(i),[[0,0],[0,r-9,0xbb6935],[5,r,0xe2a25a],
   [13,r+2,0xf3bf75],[20,r,0xe3a050],[24,r-9,0xc87a3a],[24,0,i%2?0xc3793c:0xd08945]],40)
 }
 const syrup=0x9e4820;
 turn(px,497,pz,[[0,0],[0,110,syrup],[6,106,syrup],[6,0,syrup]]);
 for(let i=0;i<7;i++){
  const a=i*2*PI/7,l=15+42*(.5+.5*sin(i*4));
  ball(px+106*cos(a),498,pz+106*sin(a),43,7,29,syrup,0,-a);
  ball(px+140*cos(a),498-l/2,pz+140*sin(a),10,l*.65,14,syrup,0,-a);
  ball(px+141*cos(a),498-l,pz+141*sin(a),9,11,10,syrup)
 }
 box(px,513,pz,72,21,58,0xffde81,0,.36);
 function berry(x,y,z){
  ball(x,y,z,18,17,18,0x424469);
  disc(x,y+15,z,7,3,0x282944);ball(x-7,y+11,z+8,4,3,4,0x9f9bbb)
 }
 for(let i=0;i<10;i++){
  const a=i*2.4,r=62+i%3*19;
  berry(px+r*cos(a),518,pz+r*sin(a))
 }
 // Glazed cup with a fly-through handle and a heart poured in the foam.
 const cup=323;
 hoop(cup-130,430,87,71,21,31,sea);
 turn(cup,334,87,[[0,0],[0,87,sea],[9,87,sea],[21,97,sea],[40,102,sea],
  [49,102,ivory],[55,102,sea],[62,102,ivory],[175,102,sea],[185,104,ivory],
  [196,104,ivory],[200,100,ivory],[200,92,ivory],[193,90,linen],[193,0,0x75412a]],48);
 turn(cup,527,87,[[0,0],[0,86,0xd9a16a],[1,80,0xc18452],[1,0,0xbd7846]],48);
 for(const [scale,y,color] of [[3.9,529,ivory],[3.25,530,0xc18452],[2.8,531,ivory],[2,532,0xc18452],[1.6,533,ivory]]){
  const c=C(color);
  const heart=t=>[cup+scale*16*sin(t)**3,y,87-scale*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))];
  for(let i=0;i<64;i++)for(const p of [[cup,y,87],heart(i*PI/32),heart((i+1)*PI/32)])point(...p,c)
 }
 // Brass fork and berries on the folded napkin.
 box(105,338,129,104,7,391,sage);
 for(let x of [65,145])box(x,342,129,5,2,390,linen);
 box(105,348,167,17,11,236,brass);ball(105,348,276,15,6,24,brass);
 box(105,348,43,57,11,38,brass);
 for(let i=0;i<4;i++)box(81+i*16,348,-10,7,11,74,brass);
 for(const [x,z] of [[233,300],[379,274],[415,324]])berry(x,350,z);
 for(const [x,z] of [[292,279],[341,328]]){
  turn(x,334,z,[[0,0],[0,10,clay],[9,20,0xcd5440],[34,32,0xc64436],
   [49,33,0xbe4237],[60,23,0xb73d32],[62,0,0xb73d32]],16);
  for(let i=0;i<7;i++){
   const a=i*PI*2/7;
   ball(x+15*cos(a),397,z+15*sin(a),21,5,9,sage,0,-a);
   for(const [h,r] of [[14,22],[31,30],[48,32]])ball(x+r*cos(a),334+h,z+r*sin(a),2,4,2,0xffce82)
  }
 }
 solid('tower',587,420,-909,110,92,110,sea,PI);
 disc(587,464,-909,112,12,ivory);
 for(let i=0;i<7;i++){
  const x=587+(i===6?0:63*sin(i*PI/3)),z=-909+(i===6?0:63*cos(i*PI/3)),y=i===6?528:485+7*sin(i);
  ball(x,y,z,39,41,39,[0xd36544,0xe8ae43,0x99ae54][i%3]);
  ball(x+8,y+39,z,9,19,9,shade,-.8)
 }
 pantry();
 const room=finish();
 kitchenAppliances=applianceShelf(room);
 recording=false;
 kitchenPets=addKitchenPets(room);
 kitchenSink=createKitchenSink(room);
 breakfast=breakfastParade(room);
 return room

 // Open hutches. Reserve the inner bay of each shelf as a passage.
 // Facing the clock, the left hutch is on the positive X side.
 function pothos(x){
  const z=957;
  turn(x,912,z,[[0,0],[0,83,clay],[7,90,clay],[13,90,oak],[13,67,ivory],
   [25,72,sea],[73,86,ivory],[79,88,sea],[84,89,ivory],[90,94,sea],
   [99,94,sea],[99,84,ivory],[94,81,ivory],[94,0,0x49382a]]);
  const soil=V(x,1005,z);
  function stem(a,b,r,c=0x507439){
   const v=b.clone().sub(a),p=a.clone().lerp(b,.5);
   solid('tube',p.x,p.y,p.z,r,v.length()+1,r,c,
    -Math.atan2(Math.hypot(v.x,v.z),v.y),Math.atan2(-v.z,v.x))
  }
  // Fold two lobes around a pale midrib. Irregular lime sectors follow
  // the secondary veins down each side, narrowing towards the drip tip.
  const greens=[[0x33704b,0x458e51,0x96ba55],[0x528f40,0x72a844,0xc6d563],
   [0x296049,0x377d52,0x80b75b],[0x719f3d,0x88b948,0xe1df79]];
  let index=0;
  function leaf(base,direction,size,twist){
   const id=index++,axis=direction.normalize();
   const side=V(-axis.y,axis.x,0).normalize().applyAxisAngle(axis,twist);
   const normal=side.clone().cross(axis);
   const palette=greens[id%4].map(C);
   function vertex(u,v,w){
    return base.clone().addScaledVector(axis,v*size).addScaledVector(side,u*size)
     .addScaledVector(normal,w*size)
   }
   function tri(a,b,c,color){
    for(const p of [a,b,c])point(p.x,p.y,p.z,color)
   }
   for(const s of [-1,1]){
    let prev;
    for(const [i,[v,width,slant]] of [[0,0,0],[.07,.23,-.21],[.18,.39,-.22],
      [.33,.45,-.12],[.52,.39,-.02],[.73,.24,.03],[.91,.08,.01],[1,0,0]].entries()){
     const h=.12*sin(v*PI)-.11*v*v;
     const split=.48+.23*sin(i*13.1+id*4+s);
     const row=[vertex(0,v,h),vertex(s*width*.045,v,h-.006),
      vertex(s*width*split,v+slant*split,h-width*.13),vertex(s*width,v+slant,h-width*.36)];
     if(prev)for(let j=0;j<3;j++){
      const c=j===0?2:s===1?0:1;
      const mottled=j>0&&sin(id*13+i*2+s*8+j*4)>.53;
      if(i>1)tri(prev[j],prev[j+1],row[j],palette[c]);
      if(width)tri(prev[j+1],row[j+1],row[j],palette[mottled?2:c])
     }
     prev=row
    }
   }
  }
  // A crown of upright shoots conceals the junctions at the soil.
  for(let i=0;i<13;i++){
   const a=2.4*i,r=i<8?84:47;
   const node=V(x+r*cos(a),i<8?1041:1081,z+r*sin(a));
   stem(soil,node,3);
   leaf(node,V(cos(a),-.62-.42*cos(3*a),sin(a)),80+15*sin(i),.6*sin(i*4))
  }
  function vine(points,count){
   const trained=count===undefined;
   const path=new T.CatmullRomCurve3([soil,...points.map(p=>V(...p))]);
   const length=path.getLength(),segments=Math.ceil(length/23);
   let a=soil;
   for(let j=1;j<=segments;j++){
    const b=path.getPointAt(j/segments);
    stem(a,b,5-2*j/segments);a=b
   }
   const start=trained?124/length:.19;
   if(trained)count=Math.ceil((length-124)/57);
   for(let i=0;i<count;i++){
    const u=1-(1-start)*(count-1-i)/(count-1),s=i%2?1:-1;
    const p=path.getPointAt(u),t=path.getTangentAt(u);
    const d=trained?V(-t.z*s,-.48,s*t.x).normalize():V(s,-.34,-.25).normalize();
    const node=p.clone().addScaledVector(d,23);
    stem(p,node,2.5,0x799742);
    d.y-=.45+.35*cos(i*2);d.z-=.27;
    leaf(node,d,85-27*u+11*sin(i*4),.68*sin(i*2.1))
   }
  }
  // Keep the original trailing foliage independent of the ceiling layout.
  index=2; // Start the cascades with the dark green leaf palette.
  vine([[642,1042,847],[577,948,752],[601,779,729],[543,622,715],[565,471,668]],13);
  vine([[818,1045,889],[932,988,807],[979,865,745],[930,697,752],[1006,573,732]],12);
  vine([[706,1048,826],[769,953,746],[738,821,717],[782,730,674]],8);
  // Fan out between the pendant cords. The spline passes through each
  // brass clip and sags in proportion to the distance between clips.
  function train(clips,tip){
   const points=[];
   for(const [i,[x,z]] of clips.entries()){
    if(i){
     const [a,b]=clips[i-1];
     points.push([(a+x)/2,1116-.175*Math.hypot(x-a,z-b),(b+z)/2])
    }
    points.push([x,1116,z]);
    disc(x,1133,z,3,34,brass);
    disc(x,1146,z,12,8,bronze);
    ball(x,1116,z,7,7,7,brass)
   }
   points.push(tip);
   vine(points)
  }
  train([[509,954],[36,942],[-476,846],[-905,625],[-978,110],[-897,-432]],[-981,1044,-676]);
  train([[545,781],[116,599],[-239,318],[-334,-190],[-231,-668]],[-329,1053,-872]);
  train([[713,723],[335,390],[267,-104],[391,-591]],[268,1041,-854]);
  train([[915,861],[990,413],[888,-62],[984,-521]],[898,1050,-687])
 }
 // Local appliance coordinates keep the angled toaster, its two carriages
 // and the rotating mixer paddle aligned with their collision shapes.
 function applianceShelf(room){
  const top=349,metal=0xb9c7c8,dark=0x394746,chrome=0xe1e6dd;
  box(1018,top-26,-40,364,28,1100,oak);
  box(1016,top-6,-40,368,12,1104,honey);
  box(837,top-31,-40,9,9,1100,bronze);
  for(const z of [-493,413]){
   box(1179,202,z,38,216,47,sage);
   box(1025,296,z,330,27,47,sage);
   box(1024,210,z,317,25,33,sage,-.52);
   for(const y of [122,268])solid('tube',1158,y,z,9,9,9,brass,PI/2)
  }
  room.add(finish());
  const first=obstacles.length,parts=[],local=V();
  function mount(parent,x,y,z,angle=0){
   const node=finish();
   node.position.set(x,y,z);node.rotation.y=angle;
   parent.add(node);
   parts.push({node,shapes:obstacles.splice(first)});
   return node
  }
  function hit(){
   if(pos.x<820||pos.y<top-1||Math.abs(pos.z)>600)return false;
   for(const {node,shapes} of parts){
    node.worldToLocal(local.copy(pos));
    if(hitsParts(shapes,local.x,local.y,local.z))return true
   }
   return false
  }
  // Horizontal enamel bodies with rounded corners.
  function casing(x,y,z,w,h,d,r,c){
   const rim=[],color=C(c),u=w/2-r,v=d/2-r;
   obstacles.push({type:'box',x,y,z,w:u,h:h/2,d:d/2,rz:0,ry:0},
    {type:'box',x,y,z,w:w/2,h:h/2,d:v,rz:0,ry:0});
   for(let j=0;j<4;j++){
    const a=x+(j===0||j===3?u:-u),b=z+(j<2?v:-v);
    obstacles.push({type:'tube',x:a,y,z:b,w:r,h:h/2,d:r,rz:0,ry:0});
    for(let k=0;k<=6;k++){
     const t=(j+k/6)*PI/2;
     rim.push([a+r*cos(t),b+r*sin(t)])
    }
   }
   for(let j=0;j<rim.length;j++){
    const [a,b]=rim[j],[p,q]=rim[(j+1)%rim.length];
    for(const s of [-1,1]){
     const Y=y+s*h/2;
     point(x,Y,z,color);point(a,Y,b,color);point(p,Y,q,color);
     point(a,Y,b,color);point(p,Y,q,color);
     point(s>0?a:p,y-s*h/2,s>0?b:q,color)
    }
   }
  }
  for(const s of [-1,1])for(const q of [-1,1])disc(91*s,8,71*q,15,16,dark);
  casing(0,21,0,258,15,214,32,dark);
  casing(0,34,0,264,11,218,34,brass);
  casing(0,97,0,266,115,220,35,ivory);
  casing(0,160,0,260,12,214,32,linen);
  casing(0,170,0,247,9,202,32,metal);
  for(const s of [-1,1]){
   const z=s*48;
   box(0,176,z,212,6,61,dark);
   box(0,180,z,196,4,49,0x251e1b);
   for(const q of [-1,1])box(0,181,z+q*30,202,7,5,chrome);
   box(134,97,z,6,93,10,bronze)
  }
  dial(0,97,110,38,9,sea);dial(0,97,118,27,11,brass);dial(0,97,125,21,10,ivory);
  box(5,109,132,4,14,4,bronze,-.36);
  for(let i=-3;i<=3;i++)dial(45*sin(i*.42),97+45*cos(i*.42),112,3,5,bronze);
  for(const s of [-1,1])for(let i=0;i<3;i++)box(s*76,65+i*14,111,28,5,4,oak);
  const toaster=mount(room,1016,top,-307,-.88);
  function breadLayer(width,depth,scale,color){
   const outline=[[-width,-62],[width,-62],[width,32],[width+10,44],
    [width+10,57],[width,70],[width*.6,80],[0,83],[-width*.6,80],
    [-width,70],[-width-10,57],[-width-10,44],[-width,32]];
   const c=C(color);
   for(let i=0;i<outline.length;i++){
    const [a,b]=outline[i],[u,v]=outline[(i+1)%outline.length];
    for(const s of [-1,1]){
     point(0,0,s*depth,c);point(a,b*scale,s*depth,c);point(u,v*scale,s*depth,c)
    }
    for(const [x,y,z] of [[a,b,-1],[u,v,-1],[u,v,1],[a,b,-1],[u,v,1],[a,b,1]])
     point(x,y*scale,z*depth,c)
   }
  }
  const slices=[];
  for(const s of [-1,1]){
   breadLayer(78,17,1,0xa85224);
   // Inset the crumb on both faces, with little toasted air pockets.
   breadLayer(70,18,.87,0xf1b966);
   for(const q of [-1,1])for(let j=0;j<16;j++){
    const r=2+2*(1+sin(j*5));
    dial(57*cos(j*8+s),7+50*sin(j*13),q*18,r,2,j%3?0xd99246:0xffd486)
   }
   obstacles.push({type:'box',x:0,y:7,z:0,w:78,h:69,d:18,rz:0,ry:0});
   const toast=mount(toaster,0,121,s*48);
   box(150,0,0,38,8,10,brass);box(174,0,0,24,13,42,sea);
   const lever=mount(toaster,0,57,s*48);
   slices.push({toast,lever,s})
  }
  // Tilt-head stand mixer. The stainless bowl sits on a locking foot.
  const red=0xb7543a;
  casing(0,14,0,407,28,249,57,red);
  casing(0,31,0,397,8,238,53,brass);
  casing(0,41,0,389,13,231,55,clay);
  const bowl=-68;
  turn(bowl,47,0,[[0,0],[0,76,dark],[14,76,dark],[19,68,chrome],
   [30,69,metal],[54,99,metal],[91,117,0xa0b1b8],[135,122,metal],
   [141,125,chrome],[147,125,chrome],[147,116,metal],[123,110,0x738b95],
   [111,104,linen],[111,0,0xf5d791]],36);
  // A few whipped peaks visible from the air.
  for(let i=0;i<10;i++)ball(bowl+85*sin(i*PI/5),159,85*cos(i*PI/5),19,10,19,ivory);
  turn(137,45,0,[[0,61],[17,63,red],[39,54,clay],[222,48,clay],[229,53,brass],
   [249,53,red],[255,0,red]]);
  disc(137,265,0,51,12,bronze);
  casing(6,340,0,389,89,136,59,clay);
  casing(6,387,0,383,12,132,56,red);
  casing(6,397,0,365,10,120,51,clay);
  casing(6,331,0,392,19,140,60,ivory);
  casing(6,320,0,392,6,140,60,brass);
  solid('tube',-188,343,0,37,17,37,metal,PI/2);
  solid('tube',-200,343,0,28,13,28,brass,PI/2);
  dial(135,344,69,29,15,brass);dial(135,344,80,20,10,dark);
  box(135,344,87,6,27,7,ivory,.48);
  box(55,364,70,99,9,7,bronze);
  dial(38,364,82,11,25,sea);
  disc(bowl,290,0,58,21,red);disc(bowl,274,0,40,13,brass);
  const mixer=mount(room,1020,top,269,-PI/2);
  // A slow open frame beater. The loops and their collision shapes rotate together.
  disc(0,249,0,11,44,metal);disc(0,230,0,18,14,dark);
  for(const s of [-1,1]){
   const wire=[[0,226],[s*68,218],[s*72,207],[s*57,172],[s*28,150],[0,149]];
   for(let i=1;i<wire.length;i++){
    const [x,y]=wire[i-1],[u,v]=wire[i];
    solid('tube',(x+u)/2,(y+v)/2,0,5,Math.hypot(u-x,v-y)+3,5,chrome,-Math.atan2(u-x,v-y))
   }
  }
  const paddle=mount(mixer,bowl,0,0);
  const motor=mixer.localToWorld(V(0,343,0));
  const slots=toaster.localToWorld(V(0,180,0));
  const period=9,airtime=2.4,delay=airtime/2+.24;
  let time=0;
  function update(dt){
   time+=dt;
   paddle.rotation.y=time*PI*.48;
   if(playing)creatureSound(motor,flightAudio.mixer);
   for(const [i,{toast,lever,s}] of slices.entries()){
    const phase=(time+period-2-i*delay)%period;
    if(playing&&phase<dt)creatureSound(slots,flightAudio.toaster);
    const u=min(1,phase/airtime),rise=4*u*(1-u);
    toast.position.y=121+360*rise;
    toast.rotation.z=s*.14*sin(PI*u)*sin(2*PI*u);
    lever.position.y=57+75*smooth(phase/.095)*smooth((airtime-phase)/.21)
   }
  }
  return {update,hit,paddle,slices}
 }
 function pantry(){
  const paint=[clay,sea,0xd9a248,sage,0x98594b];
  for(const s of [-1,1]){
   const x=730*s;
   for(const i of [-1,1]){
    const u=x+339*i;
    box(u,445,978,30,890,229,sage);
    box(u,450,858,38,848,14,edge);
    box(u,44,978,44,88,235,shade)
   }
   for(let j=0;j<4;j++){
    const y=[68,351,604,857][j],b=y+13;
    box(x,y,978,697,26,238,oak);
    box(x,y+5,855,698,16,14,honey);
    box(x,y-12,864,687,13,15,shade);
    if(j===3){
     box(x,884,975,742,34,265,sage);
     box(x,905,972,762,13,274,edge);
     if(s===1)pothos(x)
     continue
    }
    if(j===0){
     // Ribbed bread crock and a pair of lidded flour jars.
     for(let k=0;k<3;k++){
      const u=x+s*(239-k*141),h=[176,130,105][k],c=k===0?sea:ivory;
      turn(u,b,972,[[0,0],[0,56,c],[9,63,c],[h-25,63,c],[h-12,56,c],
       [h-10,57,brass],[h,59,oak],[h+6,49,honey],[h+6,0,honey]]);
      disc(u,b+h+13,972,13,16,bronze);
      for(const v of [16,25,h-34])turn(u,b+v,972,[[-2,64],[2,64,k===0?ivory:sea]]);
      dial(u,b+h*.53,908,23,6,k===0?linen:clay);
      dial(u,b+h*.53,903,12,5,brass)
     }
    }else if((j===1)===(s===1)){
     for(let k=0;k<3;k++){
      const u=x+s*(246-144*k),c=[0x9b4543,0xc77e32,0x694d66][k];
      turn(u,b,969,[[0,0],[0,53,c],[9,62,c],[113,62,c],[125,51,c],[141,51,c],[141,0,c]]);
      turn(u,b,969,[[43,63],[97,63,linen]]);
      dial(u,b+70,906,17,7,c);
      ball(u+9,b+86,899,13,6,5,sage,.48);
      solid('tower',u,b+137,969,68,29,68,ivory);
      disc(u,b+151,969,54,11,clay);disc(u,b+160,969,53,8,brass)
     }
    }else{
     // Nested bowls and cookbooks with foil bands on their spines.
     const u=x+208*s;
     for(let k=0;k<4;k++)turn(u,b+k*33,966,[[0,0],[0,48,ivory],[14,64,ivory],[58,91,k%2?sea:sage],
      [65,92,ivory],[65,83,ivory],[18,54,linen],[18,0,linen]]);
     for(let k=0;k<4;k++){
      const a=x+s*(75-45*k),h=143+56*Math.abs(sin(k*4+j)),c=paint[(k+j)%5];
      box(a,b+h/2,973,43,h,142,c);
      box(a,b+h-3,978,34,7,119,linen);
      for(const v of [14,22,h-16])box(a,b+v,901,42,5,5,brass);
      box(a,b+h*.62,901,25,45,5,ivory);
      dial(a,b+h*.62,897,8,4,c)
     }
    }
   }
  }
  // A brass-bezel kitchen clock and framed botanical prints.
  dial(0,735,1072,210,50,shade);dial(0,735,1041,192,16,brass);
  dial(0,735,1030,178,12,ivory);
  for(let j=0;j<60;j++){
   const t=j*PI/30;
   box(150*cos(t),735+150*sin(t),1022,j%5?9:29,j%5?4:10,7,j%5?oak:shade,t)
  }
  for(const [l,t] of [[102,.74],[132,2.7]])box(l*cos(t)/2,735+l*sin(t)/2,1011,l,14,16,shade,t);
  dial(0,735,995,17,17,brass);
  // Keep the print and rolling pin on the refrigerator wall.
  {
   const s=-1;
   box(s*1179,688,20,37,504,882,wood);
   box(s*1155,688,20,14,454,833,cream);
   for(let i=-1;i<=1;i++){
    const z=20+241*i;
    ball(s*1143,665,z,15,118,106,paint[(i+2+s)%5]);
    ball(s*1142,790,z+28,15,29,53,0x629845);
    ball(s*1129,697,z-52,6,28,14,0xffe6ad)
   }
   solid('tube',s*1110,303,20,39,583,39,honey,PI/2,PI/2);
   solid('tube',s*1110,303,20,18,792,18,sage,PI/2,PI/2);
   for(let i of [-1,1])box(s*1154,294,20+i*328,91,27,28,wood)
  }
 }
}

// Local +Z is the nose. Moving pets are scenery, so a low pass won't end a flight.
let kitchenSink,kitchenAppliances;
function createKitchenSink(room){
 const clock={value:0};
 const bubbles=Array.from({length:22},(_,i)=>({
  position:V(),phase:i*.618034%1,period:10+i%6,
  x:(i%2?-1:1)*(46+144*(.5+.5*sin(i*7.1))),
  radius:11+5*(i%5),height:283+156*(1+cos(i*2.3)),popUntil:0
 }));
 const soap=createSoapBubbles(bubbles,clock,(b,t)=>{
  const u=(b.phase+t/b.period)%1,a=2*PI*b.phase+u*7;
  // Rise past the apron before drifting out over its edge.
  const drift=max(0,u*b.height-107)/(b.height-107);
  b.position.set(b.x*(1+drift*.8)+sin(a)*32,308+u*b.height,
   -865+drift*(314+93*sin(b.x))+14*cos(a));
  b.r=t<b.popUntil?0:b.radius*smooth(u*8)*smooth((1-u)*6);
  b.returnAt=t+(1-u)*b.period
 });
 room.add(soap);
 // Stretch the bead at the spout, release it under gravity and expand two
 // rings on the water. All timing, including the sound, follows the same clock.
 const water=new T.MeshPhongMaterial({color:0x6ac4db,transparent:true,opacity:.82,shininess:85});
 const glint=new T.MeshBasicMaterial({color:0xf5ffff});
 const drop=new T.Mesh(new T.SphereGeometry(1,18,14),water);
 const highlight=new T.Mesh(new T.SphereGeometry(1,10,8),glint);
 highlight.position.set(-.34,.29,.86);highlight.scale.set(.16,.28,.1);
 drop.add(highlight);room.add(drop);
 const impact=V(105,304,-868);
 const rings=[0,1].map(()=>{
  const ring=new T.Mesh(new T.RingGeometry(.94,1,48),new T.MeshBasicMaterial({
   color:0xebffff,transparent:true,depthWrite:false,side:T.DoubleSide
  }));
  ring.rotation.x=-PI/2;ring.position.copy(impact);ring.position.y+=1;room.add(ring);
  return ring
 });
 const spray=new T.InstancedMesh(new T.SphereGeometry(1,8,6),water,9);
 spray.frustumCulled=false;room.add(spray);
 const m=new T.Matrix4(),period=3.6,release=1.76,fall=.65;
 function update(dt){
  const t=clock.value+=dt;
  soap.update();
  const phase=t%period,u=clamp((phase-release)/fall,0,1);
  const grow=smooth(phase/release),stretch=1+.53*grow*(1-smooth(u*3));
  const radius=11*grow;
  drop.visible=phase>0&&u<1;
  drop.scale.set(radius,radius*stretch,radius);
  drop.position.set(105,441-radius*stretch-126*u*u,-868);
  const elapsed=phase-release-fall;
  if(playing&&elapsed>=0&&elapsed<dt)creatureSound(impact,flightAudio.drip);
  rings.forEach((ring,i)=>{
   const p=(elapsed-i*.16)/.93;
   ring.visible=p>=0&&p<1;
   if(ring.visible){
    ring.scale.setScalar(7+67*Math.sqrt(p));
    ring.material.opacity=.9*(1-p)
   }
  });
  spray.count=0;
  for(let j=0;j<9;j++){
   const p=elapsed/(.33+.09*cos(j*4));
   if(p<0||p>=1)continue;
   const a=j*2*PI/9,r=9+45*p,k=3.6-2.4*p;
   spray.setMatrixAt(spray.count++,m.makeScale(k,k*1.4,k).setPosition(
    105+r*cos(a),305+(104+34*sin(j*7))*p*(1-p),-868+r*sin(a)))
  }
  if(spray.count)spray.instanceMatrix.needsUpdate=true
 }
 update(0);
 return {update,touch:soap.touch,soap,drop,rings}
}

let kitchenPets;
function addKitchenPets(room){
 const fur=(...a)=>solid('rock',...a),line=(...a)=>solid('box',...a);
 const ink=0x181722,pink=0xf49b95,milk=0xffefd7;
 function attach(parent,x=0,y=0,z=0,node=finish()){
  node.position.set(x,y,z);parent.add(node);return node
 }
 const group=(p,...v)=>attach(p,...v,new T.Group());
 const cat=group(room,666,210,100),black=0x242431,slate=0x323343;
 cat.rotation.y=-.58;
 fur(7,50,-21,106,57,87,black);
 fur(64,38,17,51,43,63,black);
 fur(-63,40,-9,45,44,62,black);
 const lungs=attach(cat);
 // Soft tail curves around the haunch and under the cheek.
 for(let i=0;i<20;i++){
  const a=-.18+i*.14;
  fur(94*cos(a),21+6*sin(a),83*sin(a),21,19,20,i>16?slate:black)
 }
 for(const x of [-64,-19]){
  fur(x,19,67,26,18,29,slate);
  for(const s of [-1,1])fur(x+s*7,17,90,2,6,3,ink)
 }
 attach(cat);
 fur(0,0,0,60,48,50,black);
 for(const s of [-1,1]){
  fur(s*11,-10,41,16,12,9,slate);
  for(let j=-1;j<=1;j++){
   line(s*(23+j*6),4+j*j*1.4,43-j*3,8,3.8,5,ink,s*j*.45);
   line(s*43,-12+j*5,45,49,1.2,1.4,0xb2a5a0,s*j*.14)
  }
 }
 fur(0,-5,50,7,4.5,4,pink);
 const head=attach(cat,-40,64,47);head.rotation.z=.15;
 // Pivot at the ear roots so the pink lining moves with the fur.
 function ear(s){
  solid('cone',s*7,21,0,25,57,21,black,-s*.3);
  solid('cone',s*8,23,9,15,37,14,0xae686e,-s*.3);
  return attach(head,s*32,18,-4)
 }
 ear(-1);
 const rightEar=ear(1),chest=cat.localToWorld(V(0,53,0));
 const routes=[
  [[-214,75],[-207,375],[-340,592],[-770,623],[-982,360],[-964,-280],[-694,-460],[-335,-408],[-210,-203]],
  [[241,209],[256,-136],[316,-427],[709,-514],[969,-298],[980,288],[767,560],[355,615],[209,456]]
 ];
 const mice=routes.map((points,id)=>{
  const path=new T.CatmullRomCurve3(points.map(([x,z])=>V(x,0,z)),true);
  const root=group(room,0,0,0),coat=id?0xb17a55:0x777086,peach=0xf8c2ad;
  root.scale.setScalar(id?.87:1);
  fur(0,2,0,34,1,49,0xab8868);
  attach(root);
  fur(0,0,0,36,32,49,coat);
  fur(0,-2,18,29,27,35,milk);
  const body=attach(root,0,35,0);
  fur(0,0,0,41,36,38,coat);
  for(const s of [-1,1]){
   fur(s*33,24,-6,24,25,13,coat);
   fur(s*34,25,0,18,19,10,pink);
   fur(s*11,-9,30,16,12,12,milk);
   fur(s*26,-5,27,7,4,3,pink);
   for(let j=-1;j<=1;j++)line(s*33,-10+j*5,37,38,1.25,1.5,0x554452,s*j*.16)
  }
  fur(0,-3,42,7,5,5,pink);
  const face=attach(root,0,53,32);
  for(const s of [-1,1]){
   fur(s*19,0,31,7,9,6,ink);
   fur(s*19-2,3,36,2.6,3,2,milk)
  }
  const eyes=attach(face,0,6,0);
  for(const s of [-1,1])fur(s*16,-2,0,7,8,10,peach);
  line(0,0,0,31,20,24,0xffcd57);
  for(const [x,y,r] of [[-8,4,4],[6,-3,5],[10,6,2]])fur(x,y,12,r,r,1.5,0xd78a32);
  const snack=attach(root,0,29,66);
  const feet=[-1,1].map(s=>{
   fur(-s*5,11,-6,14,17,18,coat);
   fur(0,0,3,11,8,18,peach);
   return attach(root,s*21,8,-19)
  });
  const tail=[];
  for(let i=0;i<13;i++){
   const r=4.5-i*.22;
   fur(0,0,0,r,r,5.6,pink);
   tail.push(attach(root))
  }
  const travel=path.getLength()/(id?356:321),pause=id?3.1:3.65;
  function move(t){
   // Two pauses per lap. Ease the speed at each end, keeping heading continuous.
   const span=travel/2+pause,phase=(t+id*4.8)%(2*span),u=phase%span;
   const sit=clamp(min(u,pause-u)*3,0,1),v=max(0,(u-pause)/(span-pause));
   const f=(Math.floor(phase/span)+v-.36*sin(2*PI*v)/(2*PI))/2;
   const dir=path.getTangentAt(f);
   root.position.copy(path.getPointAt(f));
   root.rotation.y=Math.atan2(dir.x,dir.z);
   const step=sin(t*25+id)*(1-sit),bite=sit*(.5+.5*sin(t*14));
   body.rotation.x=-sit*.72;body.position.y=35+sit*8+3*step*step;
   face.position.set(0,55+sit*19-5*bite+3*step*step,32-sit*16);
   face.rotation.x=.09+.24*bite;face.rotation.z=.09*sin(t*4)*sit;
   eyes.scale.y=.06+.94*clamp(Math.abs(t%3.7-1.8)*14,0,1);
   snack.position.set(0,29+sit*19+2*bite,66-15*sit);
   snack.rotation.x=-.24+sit*.26;
   feet.forEach((foot,i)=>{foot.position.z=-19+sit*15+(i?step:-step)*14;foot.position.y=8+max(0,i?step:-step)*6});
   let x=0,z=-38;
   tail.forEach((part,i)=>{
    const a=.72*sin(i*.29-t*5)*(i/13)+.34*sin(i*.32-t*2);
    part.position.set(x,7+14*Math.exp(-i*.5),z);part.rotation.y=a;
    x-=6*sin(a);z-=6*cos(a)
   })
  }
  return {root,move,span:travel/2+pause}
 });
 let time=0,nextFlick=4.8,doubleFlick=true;
 const flick=t=>t>0&&t<.32?sin(PI*Math.sqrt(t/.32))**2:0;
 function update(dt){
  time+=dt;
  const breath=time*6*PI/4.75;
  lungs.scale.y=1+.044*sin(breath);
  head.position.y=64+1.5*sin(breath-.3);
  const elapsed=time-nextFlick;
  const twitch=flick(elapsed)+(doubleFlick?.46*flick(elapsed-.34):0);
  rightEar.rotation.set(-.32*twitch,0,-.48*twitch);
  if(elapsed>.7){
   nextFlick=time+5+Math.random()*7;
   doubleFlick=Math.random()<.35
  }
  let nearest=null;
  for(const m of mice){
   m.move(time);
   const p=m.root.position;
   if(!nearest||p.distanceToSquared(pos)<nearest.distanceToSquared(pos))nearest=p
  }
  if(playing){
   creatureSound(nearest,flightAudio.squeak);
   creatureSound(chest,flightAudio.purr)
  }
 }
 return {mice,update}
}
