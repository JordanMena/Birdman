// Amber Reach's solar guardian. The beak points down local -Z.
let sunHawk,hawkTime=0;
function createSunHawk(){
 const root=new T.Group(),bird=new T.Group(),wings=[],fan=[];
 root.add(bird);
 const ebony=0x281d29,umber=0x52302a,chestnut=0x934529,copper=0xc56831,
  tawny=0xe49b50,cream=0xffe4aa,ivory=0xfff1d5,gold=0xffbf34,light=0xffef88,
  jade=0x22dcc8,teal=0x074b58,red=0xd53518,flame=0xff641d;
 const puff=(...p)=>solid('rock',...p);
 function mesh(parent,x=0,y=0,z=0){
  const part=finish();part.position.set(x,y,z);parent.add(part);return part
 }
 // Ridged vanes with a bronzed upper surface and a paler, barred underside.
 function plume(x,y,z,X,Y,Z,width,colors,arch=.55,under=colors){
  const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);
  let prev;
  for(const [j,[t,w]] of [[0,.28],[.25,.8],[.58,1],[.77,.89],[.88,.7],[.95,.48],[1,0]].entries()){
   const a=x+dx*t,b=y+(Y-y)*t+arch*sin(PI*t),c=z+dz*t,r=width*w;
   const row=[[a,b+r*.29,c],[a+dz*r/len,b,c-dx*r/len],[a,b-r*.23,c],[a-dz*r/len,b,c+dx*r/len]];
   if(prev)for(let k=0;k<4;k++){
    const next=(k+1)%4,palette=k===0||k===3?colors:under;
    const tint=C(palette[min(j-1,palette.length-1)]).multiplyScalar(k%2?.81:1.08);
    for(const p of [prev[k],row[k],row[next],prev[k],row[next],prev[next]])point(...p,tint)
   }
   prev=row
  }
 }
 puff(0,0,0,5.3,5,10.8,umber);
 puff(0,-1.35,-1.8,5.1,4.37,8.7,cream);
 puff(0,1.2,.5,5.24,4.1,9,chestnut);
 puff(0,1.3,-6,4.2,4.6,5.6,cream);
 for(const s of [-1,1]){
  for(let i=0;i<5;i++){
   plume(s*.23,4.86,1.7*i-5,s*(5.2-.38*i),2.56,1.7*i+1,1.6,
    [umber,chestnut,copper,i%2?gold:tawny]);
   puff(s*(2.9-.22*i),-4.35,-3+i*1.55,.74,.55,1.35,i%2?umber:chestnut,s*.4)
  }
  // Tucked talons.
  puff(s*2.1,-2.6,5.4,1.94,1.9,3.2,tawny);
  for(let j=-1;j<=1;j++){
   puff(s*2.2+j*.66,-3.3,7,.46,.6,1.8,gold);
   puff(s*2.2+j*.66,-3.24,8.45,.33,.39,.74,ebony)
  }
 }
 mesh(bird);
 // Dark moustache, fierce amber eyes and a gilded brow.
 puff(0,0,0,3.8,3.7,4.3,chestnut);
 puff(0,-1.14,-.3,3.44,2.9,3.92,ivory);
 puff(0,1.64,.37,3.54,2.39,3.88,umber);
 for(const s of [-1,1]){
  puff(s*2.68,.26,-1.53,1.48,1.41,3.01,ebony,0,-s*.32);
  const eyeAngle=Math.atan2(-.81,-s*.59);
  puff(s*2.87,.12,-2.62,1.37,1.26,1.57,ebony);
  solid('tube',s*3.54,.16,-3.55,.94,.35,.94,gold,PI/2,eyeAngle);
  solid('tube',s*3.66,.16,-3.72,.61,.22,.61,ebony,PI/2,eyeAngle);
  puff(s*3.77,.42,-3.85,.17,.18,.18,ivory);
  puff(s*2.96,1.04,-3.22,2.12,.6,1.16,tawny,s*.34,-s*.33);
  plume(s*1.3,1.16,-3.6,s*4.72,2.55,2.84,.9,[gold,tawny,copper,umber],.08);
  plume(s*2.8,-.75,-2.2,s*4.34,-2.48,3.1,1.03,[umber,chestnut,cream],-.1);
  plume(s*2,2.01,.1,s*3.19,2.2,5.5,1.14,[umber,copper,gold]);
  puff(s*1.03,.01,-4.11,.29,.22,.51,umber)
 }
 puff(0,2.37,-2.85,.82,1.04,.62,gold);
 puff(0,2.38,-3.23,.52,.74,.37,jade);
 // Taper the bill forward, then curl the dark tip over the lower mandible.
 function bill(rows){
  let prev;
  for(const [z,y,w,h,color] of rows){
   const row=[];
   for(let i=0;i<10;i++)row.push([w*cos(i*PI/5),y+h*sin(i*PI/5),z]);
   if(prev)for(let i=0;i<10;i++){
    const j=(i+1)%10;
    for(const p of [prev[i],prev[j],row[j],prev[i],row[j],row[i]])point(...p,C(color))
   }
   prev=row
  }
 }
 bill([[-2.5,-.5,2.1,1.7],[-4.3,-.53,1.72,1.45,gold],[-5.62,-.92,1.19,1.1,0xef8a21],
  [-6.43,-1.54,.78,.72,ebony],[-6.51,-2.17,.44,.52,ebony],[-6.2,-2.92,0,0,ebony]]);
 const head=mesh(bird,0,2.26,-8.78);
 puff(0,0,-1.49,1.33,.62,2.04,ebony);
 puff(0,-.33,-1.26,1.29,.5,1.9,0xe98020);
 const jaw=mesh(head,0,-1.93,-2.21);
 // An open solar crown, echoing the stones of the sun sanctuary.
 const crown=new T.Group();bird.add(crown);crown.position.set(0,3.22,-5.2);
 for(let i=0;i<32;i++){
  const a=i*PI/32;
  solid('box',8.15*cos(a),8.15*sin(a),0,.42,.9,.51,gold,a);
  if(i%4===0)continue;
  if(i%2===0)puff(8.99*cos(a),8.99*sin(a),0,.85,.28,.34,light,a)
 }
 for(let i=1;i<8;i++){
  const a=i*PI/8,r=i===4?3.6:2.15;
  puff(9.55*cos(a),9.55*sin(a),0,r,.95,.54,gold,a);
  puff(9.55*cos(a),9.55*sin(a),-.33,r*.6,.54,.46,i%2?teal:jade,a)
 }
 mesh(crown);
 // Broad shoulders, overlapping secondaries and separated primary fingers.
 for(const s of [-1,1]){
  puff(s*10,1,-2.8,11.7,1.56,4.3,umber,s*.016,s*.07);
  for(let j=0;j<9;j++){
   const x=.8+1.96*j;
   plume(s*x,.75,-4.8,s*(x+3.75),-.55,10.7-.33*j,2.02,
    [umber,chestnut,umber,ebony,tawny,ebony],.8,[cream,ivory,tawny,umber,cream,ebony]);
   plume(s*x,1.4,-5.6,s*(x+4.5),1.02,6.58-.25*j,2,
    [chestnut,copper,tawny,cream,gold],1.29);
   plume(s*x,1.82,-5.85,s*(x+4.9),2.12,1.4-.17*j,1.73,
    [umber,chestnut,j%3?copper:gold,umber],1.16)
  }
  const arm=mesh(bird);
  for(let j=0;j<9;j++){
   const u=j/8,X=23.2-15*u*u,Z=-3+23*u-4*u*u;
   plume(-s*2,.54,-1+u*6,s*X,3.6-4.1*u,Z,1.96,
    [chestnut,umber,ebony,ebony,j%2?gold:tawny,ebony],1.16,
    [cream,tawny,umber,ebony,gold,ebony]);
   plume(-s*3,1,-2+u*6,s*X*.73,3.03-2.38*u,Z*.78,2.16,
    [umber,copper,tawny,cream,umber],1.32);
   plume(-s*2,1.25,-2+u*4,s*X*.48,2.59-u,Z*.57,1.89,
    [chestnut,umber,j%2?gold:copper],1.19)
  }
  wings.push({s,arm,hand:mesh(arm,s*17.5,.52,-4.1)})
 }
 // A red-tailed hawk's short, broad fan with a dark subterminal band.
 for(let j=-5;j<=5;j++){
  const a=j*.126,r=16-.08*Math.abs(j);
  plume(0,0,0,r*sin(a),-.85,r*cos(a),1.95,
   [chestnut,j%2?red:0xf22c15,red,ebony,flame,light],.38);
  plume(0,.36,0,.85*r*sin(a),-.2,.85*r*cos(a),.26,[red,0xff8732,gold],.39);
  fan.push(mesh(bird,0,.37-.06*Math.abs(j),5.48))
 }
 // From the twin cities into the eastern river, under the stone arch,
 // across the gate and oasis, then over the mesas on the return climb.
 const route=new T.CatmullRomCurve3([
  [-93,171,-202],[80,143,-119],[324,214,-95],[548,335,-222],
  [710,319,-139],[canyonX(24),209,24],[canyonX(138),108,138],
  [canyonX(244),74,244],[canyonX(357),114,357],[canyonX(465),236,465],
  [690,342,593],[441,304,745],[180,280,903],[-54,225,770],
  [-366,265,540],[-688,132,449],[-904,205,227],[-886,291,-109],
  [-738,246,-367],[-492,243,-644],[-221,267,-597],[-164,207,-374]
 ].map(p=>V(...p)),true);
 route.arcLengthDivisions=1600;
 const period=route.getLength()/38,up=V(0,1,0),axis=V(0,0,1);
 const prev=V(),next=V(),matrix=new T.Matrix4(),roll=new T.Quaternion();
 const sample=(t,p)=>route.getPointAt((t/period%1+1)%1,p);
 function pose(t,p,q){
  sample(t,p);sample(t-.71,prev);sample(t+.71,next);
  matrix.lookAt(prev,next,up);q.setFromRotationMatrix(matrix);
  const turn=(p.x-prev.x)*(next.z-p.z)-(p.z-prev.z)*(next.x-p.x);
  const bank=clamp(-turn*.0031,-.9,.9);
  q.multiply(roll.setFromAxisAngle(axis,bank));
  p.y+=1.14*sin(t*2.1);
  return bank
 }
 const drive=t=>smooth(.12+.98*cos(t*.89));
 const lift=t=>.105+.048*sin(1.5*t)+.52*drive(t)*sin(t*4.32);
 const wrist=t=>.05+.35*drive(t)*sin(t*4.32-1.1);
 const trail=solarWake(root,pose,lift,wrist);
 const gaze=V(),back=new T.Quaternion();
 let cryTime=-10;
 root.bird=bird;root.period=period;
 root.cry=(distance,pan)=>{
  if(flightAudio.hawk(distance,pan))cryTime=hawkTime
 };
 root.animate=t=>{
  const bank=pose(t,bird.position,bird.quaternion),p=bird.position;
  root.position.set(pos.x+wrap(p.x-pos.x)-p.x,0,pos.z+wrap(p.z-pos.z)-p.z);
  for(const {arm,hand,s} of wings){
   arm.rotation.z=s*lift(t);hand.rotation.z=s*wrist(t)
  }
  for(let i=0;i<fan.length;i++){
   const feather=fan[i];
   feather.rotation.x=.09+.1*sin(t*1.64-i*.07);
   feather.rotation.y=(i-5)*(.058*Math.abs(bank)-.023+.012*sin(t*1.8));
   feather.rotation.z=-bank*.3
  }
  const u=t-cryTime;
  const call=smooth((u-.15)/.26)*smooth((2.14-u)/.32);
  gaze.subVectors(pos,root.position).sub(p).applyQuaternion(back.copy(bird.quaternion).invert());
  const near=smooth((186-gaze.length())/116);
  head.rotation.set(.07*sin(t*1.57)+call*.34+near*clamp(gaze.y*.007,-.32,.24),
   -.12*sin(t*.93)-near*clamp(Math.atan2(gaze.x,Math.abs(gaze.z)),-.81,.81),-.56*bank,'YXZ');
  jaw.rotation.x=-call*(.48+.09*sin(t*10));
  crown.rotation.z=-.23*bank;
  crown.scale.setScalar(1+.025*sin(t*2)+call*.13);
  trail(t,call)
 };
 return root
}

// Sample the actual articulated wingtips so the sparks continue along
// the old flight path as the hawk turns. No history survives a restart.
function solarWake(root,pose,lift,wrist){
 const steps=60,n=steps*3,path=Array.from({length:n},()=>V());
 const geo=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(n*4*3),3);
 const life=new T.BufferAttribute(new Float32Array(n*4),1);
 geo.setAttribute('position',positions);geo.setAttribute('life',life);
 const clock={value:0},pulse={value:0};
 const sparks=new T.Points(geo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{clock,pulse,sight:uniforms.sight},
  vertexShader:`
   attribute float life;
   uniform float clock,pulse;
   uniform vec2 sight;
   varying float fade,seed,angle;
   void main(){
    seed=float(gl_VertexID);
    vec4 mv=modelViewMatrix*vec4(position,1.);
    float dist=length(mv.xyz);
    fade=.64*(1.-smoothstep(.04,1.,life))*(1.-smoothstep(sight.x,sight.y,dist))*
     (.74+.26*cos(seed*3.+clock*8.))*(1.+pulse*.6)*smoothstep(1.,7.,dist);
    angle=clock+seed*3.;
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp((mod(seed,13.)<1.?3500.:1420.)/max(dist,1.),1.,114.);
   }`,
  fragmentShader:`
   varying float fade,seed,angle;
   void main(){
    vec2 p=gl_PointCoord-.5;
    float r=length(p);
    vec2 q=abs(mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p);
    float rays=exp(-47.*min(q.x,q.y)-5.*r);
    vec3 tint=mod(seed,3.)<1.?vec3(1.,.22,.035):vec3(1.,.67,.16);
    gl_FragColor=vec4(tint+vec3(.4,.45,.65)*rays,fade*(1.-smoothstep(.35,.5,r))*
     (1.45*exp(-145.*r*r)+rays+.36*exp(-17.*r*r)));
   }`
 }));
 sparks.frustumCulled=false;root.add(sparks);
 const axis=V(0,0,1),q=new T.Quaternion(),center=V(),v=V(),p=V();
 return (t,call)=>{
  clock.value=t;pulse.value=call;
  for(let i=0;i<steps;i++){
   const time=t-i*.05;
   pose(time,center,q);
   for(const s of [-1,0,1]){
    const a=path[i*3+s+1];
    if(s)a.set(s*23.2,3.6,-3).applyAxisAngle(axis,s*wrist(time))
     .add(v.set(s*17.5,.52,-4.1)).applyAxisAngle(axis,s*lift(time));
    else a.set(0,-2.2,21);
    a.applyQuaternion(q).add(center)
   }
  }
  for(let j=0;j<positions.count;j++){
   const age=((t/2.95+j*.618034)%1+1)%1,u=age*(steps-1),k=min(steps-2,Math.floor(u)),i=k*3+j%3;
   p.lerpVectors(path[i],path[i+3],u-k);
   const r=(j%3===1?6:2.9)*(.18+age);
   positions.setXYZ(j,p.x+r*cos(j*9),p.y+r*sin(j*7)-age*age*8,p.z+r*cos(j*13));
   life.setX(j,age)
  }
  positions.needsUpdate=life.needsUpdate=true
 }
}
