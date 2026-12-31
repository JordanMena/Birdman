// Cloud Nine uses one clock and one set of poses for all repeating tiles.
let dreams;
function placeDream(copy){
 const m=dreams.models[copy.userData.dream];
 if(m.name==='dreamBubble')copy.visible=!(m.popUntil>cloudClock.value);
 copy.position.copy(m.position);copy.quaternion.copy(m.quaternion);copy.scale.copy(m.scale)
}
function hitDreams(){
 const {local:p,inverse,models}=dreams;
 for(const m of models){
  if(!m.contact)continue;
  p.set(wrap(pos.x-m.position.x),pos.y-m.position.y,wrap(pos.z-m.position.z));
  if(p.lengthSq()>m.range*m.range)continue;
  p.applyQuaternion(inverse.copy(m.quaternion).invert()).divideScalar(m.scale.x);
  if(m.contact(p))return true
 }
 return false
}
function cloudDreams(root){
 const models=[],motions=[],local=V(),inverse=new T.Quaternion();
 const honey=0xffaf24,sun=0xffda48,lemon=0xffeb80,cream=0xfff4cc,white=0xfffafa,
  pink=0xff667e,blue=0x3446aa,sky=0x739aff,ink=0x3c234a,jade=0x1aafb5,tea=0xcc5425;
 // Keep solids out of the static grid. Rigid assemblies own their contacts.
 const wasRecording=recording;recording=false;
 function add(m,pose,contact,range=250){
  m.name='dream';m.userData.dream=models.length;
  m.contact=contact;m.range=range;
  models.push(m);motions.push(pose);root.add(m);return m
 }
 function tri(a,b,c,dye){
  const tint=C(dye);
  for(const p of [a,b,c])point(p.x,p.y,p.z,tint)
 }
 function quad(a,b,c,d,dye){tri(a,b,c,dye);tri(a,c,d,dye)}
 function star(x,y,z,r,color){
  const rim=i=>V(x+r*(i%2?.48:1)*sin(i*PI/5),y+r*(i%2?.48:1)*cos(i*PI/5),z);
  for(let j=0;j<10;j++)for(const s of [-1,1])
   tri(rim(j),rim(j+1),V(x,y,z+s*r*.34),j%2?color:lemon)
 }
 // Swept sections in the XY plane, with a separate depth for the cap.
 function sweep(rows,dye,sides=16){
  let last;
  for(let i=0;i<rows.length;i++){
   const [x,y,r,z=0,depth=r]=rows[i],a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+1)];
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0])+PI/2;
   const ring=Array.from({length:sides},(_,j)=>{
    const t=j*2*PI/sides;
    return V(x+r*cos(t)*cos(angle),y+r*cos(t)*sin(angle),z+depth*sin(t))
   });
   if(last)for(let j=0;j<sides;j++){
    const k=(j+1)%sides;
    quad(last[j],last[k],ring[k],ring[j],typeof dye==='function'?dye(i,j):dye)
   }
   last=ring
  }
 }
 function inSweep(p,rows){
  for(let i=1;i<rows.length;i++){
   const [x,y,r,z=0,d=r]=rows[i-1],[X,Y,R,,D=R]=rows[i],u=X-x,v=Y-y;
   const t=clamp(((p.x-x)*u+(p.y-y)*v)/(u*u+v*v),0,1);
   if(((p.x-x-t*u)**2+(p.y-y-t*v)**2)/(r+(R-r)*t+.4)**2+((p.z-z)/(d+(D-d)*t+.4))**2<1)return true
  }
  return false
 }
 // Two intersecting circles form a thick crescent with a rounded bevel.
 const end=2.12,dx=94,tipX=-144*cos(end),tipY=144*sin(end);
 const inner=Math.hypot(dx-tipX,tipY),arc=Math.atan2(tipY,dx-tipX);
 let last;
 for(let i=0;i<=56;i++){
  const f=i/28-1,a=end*f,b=arc*f;
  const outer=V(-144*cos(a),144*sin(a),0),inside=V(dx-inner*cos(b),inner*sin(b),0);
  const w=39*min(1,(1-Math.abs(f))*2.55);
  const edge=[[0,0],[.034,.64],[.13,1],[.87,1],[.966,.64],[1,0],[.966,-.64],[.87,-1],[.13,-1],[.034,-.64]]
    .map(([u,v])=>outer.clone().lerp(inside,u).setZ(w*v));
  if(last)for(let j=0;j<edge.length;j++){
   const k=(j+1)%edge.length;
   quad(last[j],edge[j],edge[k],last[k],[honey,sun,lemon,sun,honey,honey,sun,lemon,sun,honey][j])
  }
  last=edge
 }
 // Closed lashes and a sleepy smile on either approach.
 for(const side of [-1,1]){
  for(const s of [-1,1]){
   const x=-87+s*22;
   sweep([[x-11,6,1,side*40],[x-6,2,2.4,side*40],[x,1,2.6,side*40],[x+6,2,2.4,side*40],[x+11,6,1,side*40]],ink,8);
   for(let j=0;j<2;j++)solid('rock',x+s*(8+j*4),1+j*2,side*40,1.2,4,1.5,ink,s*.73);
   solid('rock',x+s*6,-11,side*39,10,5,2,0xff8b6b)
  }
  sweep([[-98,-15,.8,side*40],[-93,-20,1.7,side*40],[-87,-21,1.8,side*40],[-81,-20,1.7,side*40],[-76,-15,.8,side*40]],ink,8)
 }
 const hat=[[-89,81,55,0,50],[-91,107,59,0,54],[-99,133,52,0,46],[-118,156,41,0,37],
  [-146,168,29],[-172,165,22],[-191,150,15],[-199,125,7],[-200,112,0]];
 sweep(hat,(i,j)=>j%4===0?0x536ee2:blue,24);
 solid('rock',-200,110,0,19,20,19,cream);
 for(let i=0;i<24;i++){
  const a=i*PI/12;
  solid('rock',-90+57*cos(a),90+8*cos(a),52*sin(a),14,14,14,white)
 }
 for(const s of [-1,1])for(const [x,y,z,r] of [[-92,125,50,10],[-121,146,39,8],[-63,118,42,6],[-148,171,29,6],[-174,152,19,5],[-123,112,45,5]])
  star(x,y,z*s,r,sun);
 const moon=add(finish(),(m,t)=>{
  m.position.set(-308,685+7*sin(t*.84),-845);
  m.rotation.z=.09*sin(t*.83)
 },p=>{
  if(inSweep(p,hat)||p.distanceToSquared(pom)<400)return true;
  const f=Math.abs(Math.atan2(p.y,-p.x))/end;
  return Math.abs(p.z)<40*min(1,(1-f)*2.55)&&Math.hypot(p.x,p.y)<144.5&&Math.hypot(p.x-dx,p.y)>inner-.5
 });
 const pom=V(-200,110,0);
 for(let j=0;j<7;j++){
  star(0,0,0,9+j%3*4,sun);
  add(finish(),(m,t)=>{
   const a=j*2*PI/7+t*.23;
   m.position.copy(moon.position).add(V(61+80*cos(a),162*sin(a),63*cos(a)));
   m.rotation.set(0,.48*sin(a*2),a*2)
  })
 }
 const soap=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{sight:uniforms.sight},
  vertexShader:`
   varying vec3 n,eye;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    n=normalMatrix*normal;eye=-p.xyz;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 n,eye;uniform vec2 sight;
   void main(){
    vec3 v=normalize(n);
    float edge=1.-max(0.,dot(v,normalize(eye)));
    float shine=pow(max(0.,dot(v,normalize(vec3(-.4,.55,.74)))),85.);
    vec3 color=mix(vec3(.55,1.,1.),vec3(1.,.65,.98),.5+.5*sin(7.*v.y+edge*5.));
    gl_FragColor=vec4(color+shine,(.08+.83*edge*edge+shine)*(1.-smoothstep(sight.x,sight.y,length(eye))));
   }`
 });
 const sphere=new T.SphereGeometry(1,24,16);
 for(let i=0;i<6;i++){
  const bubble=add(new T.Mesh(sphere,soap),(m,t)=>{
   const a=(t/12+i/6)%1;
   m.userData.rise=a;
   m.position.set(-87,-20,43).applyQuaternion(moon.quaternion).add(moon.position);
   m.position.x+=a*(172+27*sin(i*4+t*.69));m.position.y+=a*a*225;
   m.position.z+=a*(36+19*sin(i+t));
   m.scale.setScalar(.01+(12+i%3*6)*sin(a*PI)**.6)
  });
  bubble.name='dreamBubble'
 }
 // Porcelain vessels. Each profile defines both the pottery and its contact surface.
 function porcelain(rows){
  let prev;
  for(const [y,r,c] of rows){
   const ring=Array.from({length:40},(_,i)=>V(r*cos(i*PI/20),y,r*sin(i*PI/20)));
   if(prev)for(let i=0;i<40;i++){
    const j=(i+1)%40;
    quad(prev[i],prev[j],ring[j],ring[i],c)
   }
   prev=ring
  }
 }
 function inPot(p,rows){
  const d=Math.hypot(p.x,p.z);
  for(let j=1;j<rows.length;j++){
   const [y,r]=rows[j-1],[Y,R]=rows[j];
   if(p.y<y-.4||p.y>Y+.4)continue;
   if(d<r+(R-r)*clamp((p.y-y)/(Y-y||1),0,1)+.45)return true
  }
  return false
 }
 function flowers(r,y,n,scale){
  for(let j=0;j<n;j++){
   const a=2*PI*j/n;
   for(let k=0;k<6;k++){
    const b=k*PI/3,angle=a+scale*7*cos(b)/r;
    solid('rock',r*cos(angle),y+scale*7*sin(b),r*sin(angle),scale*5,scale*5,scale*5,j%2?pink:0x4672c9)
   }
   solid('rock',(r+2)*cos(a),y,(r+2)*sin(a),4*scale,4*scale,4*scale,honey)
  }
 }
 const potProfile=[[-78,0],[-78,46,honey],[-71,48,honey],[-68,43,jade],[-54,67,white],
  [-44,76,jade],[-41,79,honey],[-18,90,white],[5,92,white],[23,88,white],[45,73,white],
  [49,69,honey],[56,61,jade],[61,64,honey],[66,65,honey],[76,46,jade],[83,21,0x46d4ce],
  [84,12,honey],[95,16,honey],[105,10,sun],[109,0,honey]];
 const grip=[[-61,43,10],[-95,66,11],[-132,69,12],[-159,46,11],[-167,12,10],
  [-156,-24,10],[-123,-48,10],[-69,-46,12]];
 const spout=[[54,-24,33],[93,-20,28],[118,-4,21],[129,27,16],[143,50,13],[162,59,17],[168,60,20]];
 porcelain(potProfile);flowers(91,0,14,1.25);
 sweep(grip,i=>i===1||i===7?honey:jade);
 sweep(spout,i=>i===6?honey:i===5?jade:white,24);
 solid('rock',168,60,0,3,20,20,tea,.15);
 const pot=add(finish(),(m,t)=>{
  m.position.set(622,622+6*sin(.78*t),-292);
  m.rotation.z=-.62+.32*cos(t*.47)
 },p=>inPot(p,potProfile)||inSweep(p,grip)||inSweep(p,spout));
 const saucer=[[-104,0],[-104,56,honey],[-99,67,cream],[-93,113,white],[-86,130,jade],
  [-82,131,honey],[-81,122,cream],[-86,105,white],[-92,43,white]];
 const cupHandle=[[74,-11,7],[105,-4,8],[127,-13,8],[134,-30,8],[126,-49,8],[104,-65,7],[54,-68,7]];
 function cup(color,scale,pose){
  const bowl=[[-95,0],[-95,48,honey],[-89,47,honey],[-84,39,color],[-76,53,white],
   [-57,70,white],[-43,77,white],[-17,84,white],[-12,85,color],[-5,85,color],
   [-3,86,honey],[1,86,honey],[1,79,honey],[-6,78,white],[-6,0,tea]];
  porcelain(saucer);porcelain(bowl);
  flowers(79,-33,15,.84);
  sweep(cupHandle,i=>i===1||i===7?honey:color);
  const m=add(finish(),pose,p=>inPot(p,saucer)||inPot(p,bowl)||inSweep(p,cupHandle),181*scale);
  m.scale.setScalar(scale);
  return m
 }
 const main=cup(jade,1,m=>m.position.set(849,373,-292));
 for(let i=0;i<3;i++)cup([pink,blue,0xba61c5][i],.39,(m,t)=>{
  const a=i*2*PI/3+t*.145;
  m.position.set(744+284*cos(a),459+47*sin(2*a+.4),-292+246*sin(a));
  m.rotation.set(0,-a,.09*sin(2*a),'YXZ')
 });
 for(let i=0;i<12;i++){
  const sugar=i%2===0;
  if(sugar)solid('box',0,0,0,21,21,21,cream);
  else{
   solid('tube',0,0,0,23,8,23,0xd38339);
   for(let j=0;j<12;j++){
    const a=j*PI/6;
    solid('rock',21*cos(a),0,21*sin(a),5,4.2,5,0xf1a54d);
    for(const s of [-1,1])solid('rock',13*cos(a),s*4,13*sin(a),2,1.2,2,0x6f342a)
   }
   solid('tube',0,0,0,8,10,8,0xda354e)
  }
  add(finish(),(m,t)=>{
   const a=i*PI/6-t*.093;
   m.position.set(740+282*cos(a),sugar?248+24*sin(a*3):578+22*cos(a*2),-292+228*sin(a));
   m.rotation.set(.93+t*.29+i,t*.38+i,.32*t)
  },p=>sugar?max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<11:Math.abs(p.y)<5.4&&Math.hypot(p.x,p.z)<26,30)
 }
 // A shared ribbon of amber liquid follows the rotating spout. Its centre
 // falls along a parabola so it lands inside the cup at either tilt limit.
 const sample=V(),lip=V(),target=V(),steps=40;
 const pour=new T.BufferGeometry(),v=new T.BufferAttribute(new Float32Array((steps+1)*12*3),3),indices=[],paint=[];
 for(let j=0;j<=steps;j++)for(let i=0;i<12;i++){
  const a=j*12+i,b=j*12+(i+1)%12;
  if(j)indices.push(a-12,b-12,a,a,b-12,b);
  paint.push(...C(i===2||i===7?0xffdc6c:i%3?0xff8b20:0xe96916).toArray())
 }
 pour.setAttribute('position',v);pour.setAttribute('color',new T.Float32BufferAttribute(paint,3));pour.setIndex(indices);
 const stream=new T.Mesh(pour,mat);
 stream.frustumCulled=false;root.add(stream);
 function flow(p,f){
  p.lerpVectors(lip,target,f);p.y=lip.y+(target.y-lip.y)*f*f;
  return p
 }
 function pourTea(t){
  lip.set(168,60,0).applyQuaternion(pot.quaternion).add(pot.position);
  target.copy(main.position);target.y-=9;
  for(let j=0;j<=steps;j++){
   const f=j/steps,p=flow(sample,f),r=9+4*(1-f)+1.4*sin(35*f-t*7);
   const slope=Math.atan2(2*f*(target.y-lip.y),target.x-lip.x);
   for(let i=0;i<12;i++){
    const a=i*PI/6;
    v.setXYZ(j*12+i,p.x-r*sin(slope)*cos(a),p.y+r*cos(slope)*cos(a),p.z+r*sin(a))
   }
  }
  v.needsUpdate=true;pour.computeVertexNormals()
 }
 const dots=new T.BufferGeometry(),particles=new T.BufferAttribute(new Float32Array(540*3),3);
 dots.setAttribute('position',particles);
 const sparks=new T.Points(dots,new T.ShaderMaterial({
  uniforms:{clock:cloudClock,sight:uniforms.sight},transparent:true,depthWrite:false,
  vertexShader:`
   varying float mist,alpha;uniform float clock;uniform vec2 sight;
   void main(){
    float i=float(gl_VertexID);
    mist=step(200.,i);
    vec4 p=modelViewMatrix*vec4(position,1.);
    float d=length(p.xyz);
    float rise=fract(i*.618034+clock*.21);
    alpha=(1.-smoothstep(sight.x,sight.y,d))*mix(.6+.4*sin(clock*5.+i),.16*sin(3.14159*rise),mist);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(mix(7200.,13500.+rise*7000.,mist)/max(1.,d),1.,144.);
   }`,
  fragmentShader:`
   varying float mist,alpha;
   void main(){
    vec2 p=abs(gl_PointCoord-.5);
    float r=length(p);
    float glow=exp(-105.*r*r)+exp(-min(p.x,p.y)*47.-4.*r);
    gl_FragColor=vec4(1.,1.,.93,alpha*mix(glow,exp(-19.*r*r),mist)*(1.-smoothstep(.4,.5,r)));
   }`
 }));
 sparks.frustumCulled=false;root.add(sparks);
 function sparkle(t){
  for(let i=0;i<particles.count;i++){
   if(i<200){
    const p=flow(sample,(i*.618034+t*.68)%1);
    particles.setXYZ(i,p.x+17*cos(31*i),p.y+11*sin(i),p.z+17*sin(31*i))
   }else{
    const a=(i*.618034+t*.21)%1,side=i%2?1:-1;
    particles.setXYZ(i,target.x+side*(40+13*sin(9*a+t)+6*cos(i)),target.y+155*a,target.z+16*sin(i*13)+12*cos(8*a+t))
   }
  }
  particles.needsUpdate=true
 }
 recording=wasRecording;
 return {models,moon,pot,main,lip,local,inverse,update(t){
  for(let i=0;i<models.length;i++)motions[i](models[i],t);
  pourTea(t);sparkle(t)
 }}
}
