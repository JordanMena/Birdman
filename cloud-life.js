// The same landing positions feed the cloud generator and the hop animation.
const sheepClouds=[
 [[-368,373,-238],[-215,392,-268],[-318,413,-390]],
 [[-979,550,-684],[-806,528,-635],[-887,492,-487]],
 [[-846,339,297],[-639,371,266],[-756,357,150]],
 [[-245,553,887],[-120,519,1026],[-75,541,846]],
 [[559,703,679],[725,727,616],[556,736,512]],
 [[408,487,-970],[582,523,-1012],[502,498,-843]]
];
let cloudLife;
function createCloudLife(){
 const root=new T.Group(),milk=0xfffbec,ink=0x37304c,blush=0xff94af;
 const origin=V(),temp=V(),frame=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4();
 const batches=[];
 function batch(count,geo=finish().geometry,material=mat){
  const mesh=new T.InstancedMesh(geo,material,count);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
  root.add(mesh);batches.push(mesh);return mesh
 }
 function place(mesh,m){mesh.setMatrixAt(mesh.count++,m)}
 function nearby(p){
  const dx=wrap(p.x-pos.x),dz=wrap(p.z-pos.z);
  origin.set(pos.x+dx,p.y,pos.z+dz);
  return dx*dx+(p.y-pos.y)**2+dz*dz
 }
 function child(mesh,x,y,z,ry,rz,sx=1){
  part.position.set(x,y,z);part.rotation.set(0,ry,rz);part.scale.set(sx,1,1);part.updateMatrix();
  place(mesh,matrix.multiplyMatrices(frame.matrix,part.matrix))
 }
 const puff=(...args)=>solid('rock',...args);
 // Woolly bodies, charcoal faces and brass bells. Local +X points forward.
 puff(0,0,0,11,8,7,milk);
 for(let i=0;i<9;i++){
  const a=i*2*PI/9;
  puff(8*cos(a),2,5*sin(a),4.7,5.8,4.2,milk);
  puff(6*cos(a),5.6,3.5*sin(a),4.2,4.1,4.3,milk)
 }
 puff(-11,3,0,3.5,3.4,3.2,milk);
 puff(10,2,0,5.5,6.4,5.6,ink);
 puff(13.5,.2,0,3.5,3.2,4.2,0x56405a);
 for(const s of [-1,1]){
  puff(10,5,s*6,2.4,1.9,4.1,ink);
  puff(11.6,3,s*4.6,1.52,1.85,.99,0xffffff);
  puff(12.1,3,s*5.1,1,1.22,.73,ink);
  puff(12.4,3.55,s*5.74,.35,.39,.28,0xffffff);
  puff(14,.3,s*3.68,1.13,.66,.43,blush);
  puff(10,7.14,s*2.6,3.4,2.8,3.3,milk)
 }
 puff(10,8,0,3.8,3.15,3.1,milk);
 puff(10,-4.6,0,2,2,2,0xffbc27);
 const sheep=batch(18);
 puff(0,-3.1,0,1.48,4,1.45,ink);
 puff(0,-6,0,1.64,1.62,1.58,0x231937);
 const legs=batch(72),nearest=V();
 function countSheep(t){
  let best=Infinity;
  for(const [j,clouds] of sheepClouds.entries())for(let i=0;i<3;i++){
   const hop=t/(2.65+j*.086)+j*.61+i*1.04,step=Math.floor(hop);
   const a=clouds[step%3],b=clouds[(step+1)%3],c=clouds[(step+2)%3];
   const f=hop-step,u=min(1,f/.82),lift=4*u*(1-u),scale=[1,.84,.72][i];
   const y=a[1]+(b[1]-a[1])*u+lift*(62+7*i)+7*sin(t*.24)+scale*12;
   temp.set(a[0]+(b[0]-a[0])*u,y,a[2]+(b[2]-a[2])*u);
   const d=nearby(temp);
   if(d<best){nearest.copy(origin);best=d}
   if(d>1100*1100)continue;
   const heading=Math.atan2(a[2]-b[2],b[0]-a[0]),next=Math.atan2(b[2]-c[2],c[0]-b[0]);
   const turn=Math.atan2(sin(next-heading),cos(next-heading))*smooth((f-.82)/.18);
   const flip=(step+i+j)%8===3?2*PI*smooth((u-.12)/.76):0;
   frame.position.copy(origin);frame.rotation.set(0,heading+turn,.42*sin(2*PI*u)-flip,'YXZ');
   frame.scale.setScalar(scale);frame.updateMatrix();place(sheep,frame.matrix);
   for(const s of [-1,1])for(const k of [-1,1])
    child(legs,5.6*s,-4.4,3.15*k,0,s*(.08+.94*lift)+.13*k*sin(2*PI*u))
  }
  if(playing)creatureSound(nearest,flightAudio.sheep)
 }
 const pairs=[[-191,509,-410],[293,466,-375],[-552,618,-771],[256,665,-953],
  [-807,365,-296],[948,654,-846],[571,369,-79],[268,530,196],[-373,421,139],
  [-835,551,540],[-694,601,689],[-423,467,875],[196,369,972],[858,577,728]];
 function triangle(a,b,c,dye){
  const tint=C(dye);for(const p of [a,b,c])point(p.x,p.y,p.z,tint)
 }
 const hearts=[0xff305f,0xff70b1,0xad71fc].map(color=>{
  function at(i,r,z){
   const a=i*PI/16;
   return V(7*r*sin(a)**3,r*.45*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)),z)
  }
  for(const s of [-1,1])for(let i=0;i<32;i++){
   const a=at(i,1,0),b=at(i+1,1,0),c=at(i,.74,s*2.4),d=at(i+1,.74,s*2.4);
   triangle(a,b,c,color);triangle(c,b,d,color);triangle(c,d,V(0,0,s*3.7),color)
  }
  for(const s of [-1,1]){
   puff(2*s,.1,3.26,.58,1.03,.51,ink);
   puff(2*s,.52,3.71,.19,.26,.17,0xffffff);
   puff(3*s,-1.25,2.92,.86,.4,.39,0xffbfb3)
  }
  puff(0,-1.37,3.36,.64,.39,.32,ink);
  return batch(12)
 });
 for(let k=0;k<3;k++)puff(3.2-k*.45,2.7-k*2.39,0,5.1-k*.72,1.35,1.4,milk,.68-k*.23);
 const wings=batch(pairs.length*4);
 function flyHearts(t){
  for(const [i,[x,y,z]] of pairs.entries())for(const s of [-1,1]){
   const a=t*(.31+i%3*.045)+i*1.9;
   const r=62+16*s+6*sin(t+i);
   temp.set(x+r*cos(a),y+26*sin(2*a)+s*9*cos(t*1.6+i),z+r*sin(a));
   if(nearby(temp)>850*850)continue;
   frame.position.copy(origin);frame.scale.setScalar(s>0?1.13:.92);
   frame.rotation.set(.1*cos(a),-a,.18*sin(t*2+i),'YXZ');
   frame.updateMatrix();place(hearts[(i+(s>0?1:0))%3],frame.matrix);
   for(const k of [-1,1])child(wings,k*5.5,.3,0,k*.86*sin(t*10+i+s*.23),0,k)
  }
 }
 // Bend the tail and all its little bows together.
 const kites=[[-405,708,349],[182,616,-388],[967,560,267],[-966,734,-896],[140,784,1010],[520,692,-676]];
 const dyes=[0xff3662,0xffb516,0x16cfcd,0x7454f7,0xff763c];
 const sail=mat.clone();sail.onBeforeCompile=shader=>{
  haze(shader);shader.uniforms.clock=cloudClock;
  shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float t=max(0.,-position.y-24.);
   float a=t*.108-clock*3.1+instanceMatrix[3].y*.065;
   transformed.x+=t*(.35+.15*sin(a));
   transformed.z+=t*(.26+.14*cos(a*.83));
  `)
 };
 const diamonds=[];
 for(let i=0;i<3;i++){
  const rim=[V(0,16,0),V(16,0,0),V(0,-24,0),V(-16,0,0)];
  for(let j=0;j<4;j++)triangle(rim[j],rim[(j+1)%4],V(0,0,4),dyes[(i*2+j)%5]);
  solid('box',0,-4,-.3,1.14,40,1.1,milk);
  solid('box',0,0,-.3,32,1.14,1.1,milk);
  for(let j=0;j<36;j++){
   const y=-24-j*3,a=V(-.78,y,0),b=V(.78,y,0),c=V(-.78,y-3,0),d=V(.78,y-3,0);
   triangle(a,b,c,milk);triangle(c,b,d,milk);
   if(j%5===3)for(const s of [-1,1])
    triangle(V(0,y,0),V(s*5.5,y+3,0),V(s*5.5,y-3,0),dyes[(i+Math.floor(j/5))%5])
  }
  diamonds.push(batch(kites.length,finish().geometry,sail))
 }
 function flyKites(t){
  for(const [i,[x,y,z]] of kites.entries())for(let j=0;j<3;j++){
   const a=t*.42+i*2+j*.89;
   temp.set(x+(j-1)*67+34*cos(a),y+48*sin(a)+32*(j%2),z+44*cos(a*.7)+j*19);
   if(nearby(temp)>1250*1250)continue;
   frame.position.copy(origin);frame.rotation.set(-.24+.14*sin(a),.7*sin(a*.6),.44*cos(a),'YXZ');
   frame.scale.setScalar(j===1?1.14:.88);frame.updateMatrix();place(diamonds[j],frame.matrix)
  }
 }
 const clusters=[[0,466,-332],[-532,392,-588],[-727,665,-1024],[-1020,317,-258],
  [-675,524,38],[-939,617,750],[-245,385,593],[62,690,686],[397,465,346],
  [759,305,69],[1129,658,-408],[453,527,-688],[167,324,-923],[877,463,949],
  [1104,356,694],[-155,553,138]];
 const bubbles=[];
 for(const [i,[x,y,z]] of clusters.entries())for(let j=0;j<5;j++){
  const a=j*2.4+i,r=j===0?0:44+8*j;
  bubbles.push({x:x+r*cos(a),y:y+(j===0?0:(j%2?1:-1)*j*22),z:z+r*sin(a),
   position:V(),phase:i*4+j*3.51,radius:j===0?24:10+3*j,popUntil:0})
 }
 const film=createSoapBubbles(bubbles,cloudClock,(b,t)=>{
  const phase=b.phase+t*.24;
  b.position.set(b.x+15*sin(phase),b.y+31*sin(phase*.83),b.z+13*cos(phase));
  b.r=b.radius*(b.popUntil?smooth((t-b.popUntil)/1.4):1)
 });
 root.add(film);
 root.touch=film.touch;root.reset=film.reset;
 root.update=()=>{
  const t=cloudClock.value;
  for(const mesh of batches)mesh.count=0;
  countSheep(t);flyHearts(t);flyKites(t);
  for(const mesh of batches)mesh.instanceMatrix.needsUpdate=true;
  film.update()
 };
 root.bubbles=bubbles;root.glitter=film.glitter;root.nearest=nearest;
 return root
}

// Cloud Nine and Sunny Side Up share the film, contact burst and glitter.
// Each map supplies its own motion and the time until a popped bubble returns.
function createSoapBubbles(bubbles,clock,move){
 const root=new T.Group(),origin=V(),matrix=new T.Matrix4();
 function nearby(p){
  const dx=wrap(p.x-pos.x),dz=wrap(p.z-pos.z);
  origin.set(pos.x+dx,p.y,pos.z+dz);
  return dx*dx+(p.y-pos.y)**2+dz*dz
 }
 const soap=new T.InstancedMesh(new T.SphereGeometry(1,28,18),new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{sight:uniforms.sight,clock},
  vertexShader:`
   varying vec3 n,eye;
   void main(){
    vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
    n=normalMatrix*normal;eye=-p.xyz;gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   uniform vec2 sight;uniform float clock;varying vec3 n,eye;
   void main(){
    vec3 v=normalize(n);
    float f=1.-max(0.,dot(v,normalize(eye)));
    vec3 film=.66+.34*cos(vec3(.1,2.2,4.3)+f*9.+v.y*4.+clock*.72);
    float gloss=pow(max(0.,dot(v,normalize(vec3(-.45,.62,.69)))),84.)
      +.7*pow(max(0.,dot(v,normalize(vec3(-.12,.81,.57)))),360.);
    gl_FragColor=vec4(film+gloss+.24*smoothstep(.59,.88,f),
     (.11+.8*f*f+gloss)*(1.-smoothstep(620.,1020.,length(eye))));
   }`
 }),bubbles.length);
 soap.instanceMatrix.setUsage(T.DynamicDrawUsage);soap.frustumCulled=false;root.add(soap);
 soap.renderOrder=2;
 let moonBubbles=[],lastDrift;
 function drift(t){
  lastDrift=t;
  for(const b of bubbles)move(b,t)
 }
 // A burst stays at its contact point even while the bubble drifts away.
 const bursts=Array.from({length:12},()=>({time:-10,position:V()}));
 let cursor=0;
 function pop(b,r,t){
  if(r<1||b.popUntil>t)return;
  const d=nearby(b.position);
  if(d>(r+1.6)**2)return;
  const burst=bursts[cursor++%bursts.length];
  burst.time=t;burst.position.copy(b.position);burst.r=r;
  // Moon bubbles return on their next exhalation, never midway up the arc.
  b.popUntil=b.radius?b.returnAt??t+30:t+12*(1-b.userData.rise);
  if(b.radius)b.r=0;
  flightAudio.bubblePop(((origin.x-pos.x)*cos(yaw)+(origin.z-pos.z)*sin(yaw))/max(1,Math.sqrt(d)))
 }
 root.touch=()=>{
  const t=clock.value;
  if(lastDrift!==t)drift(t);
  for(const b of bubbles)pop(b,b.r,t);
  for(const b of moonBubbles)pop(b,b.scale.x,t)
 };
 const g=new T.BufferGeometry(),count=180*bursts.length;
 const dots=new T.BufferAttribute(new Float32Array(count*3),3),life=new T.BufferAttribute(new Float32Array(count),1);
 g.setAttribute('position',dots);g.setAttribute('life',life);
 const glitter=new T.Points(g,new T.ShaderMaterial({
  transparent:true,depthWrite:false,vertexShader:`
   attribute float life;varying float shine,seed;
   void main(){
    seed=float(gl_VertexID);vec4 p=modelViewMatrix*vec4(position,1.);
    shine=(1.-smoothstep(.14,1.,life))*(.68+.32*cos(life*21.+seed));
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp((mod(seed,5.)==0.?1080.:450.)/max(1.,-p.z),2.,56.);
   }`,fragmentShader:`
   varying float shine,seed;
   void main(){
    vec2 p=abs(gl_PointCoord-.5);float r=length(p);
    float star=exp(-85.*r*r)+exp(-min(p.x,p.y)*38.-4.*r);
    vec3 tint=.74+.26*cos(vec3(0.,2.,4.)+seed*11.);
    gl_FragColor=vec4(tint+.43*star,star*shine*(1.-smoothstep(.38,.5,r)));
   }`
 }));
 glitter.frustumCulled=false;glitter.renderOrder=3;root.add(glitter);
 function sparkle(t){
  let k=0;
  for(const b of bursts){
   const a=(t-b.time)/1.45;
   if(a<0||a>=1)continue;
   nearby(b.position);
   for(let j=0;j<180;j++){
    const y=(j+.5)/90-1,r=b.r*(.95+a*(.9+.47*cos(j*21))),h=r*Math.sqrt(1-y*y);
    dots.setXYZ(k,origin.x+h*sin(2.4*j),origin.y+r*y-12*a*a,origin.z+h*cos(2.4*j));
    life.setX(k++,a)
   }
  }
  g.setDrawRange(0,k);if(k)dots.needsUpdate=life.needsUpdate=true
 }
 root.reset=moon=>{
  moonBubbles=moon;
  for(const b of moon)b.popUntil=0;
  for(const b of bubbles)b.popUntil=0;
  for(const b of bursts)b.time=-10;
  drift(0)
 };
 root.update=()=>{
  const t=clock.value;
  soap.count=0;
  if(lastDrift!==t)drift(t);
  for(const b of bubbles)if(b.r>0&&nearby(b.position)<1020**2)
   soap.setMatrixAt(soap.count++,matrix.makeScale(b.r,b.r,b.r).setPosition(origin));
  soap.instanceMatrix.needsUpdate=true;
  sparkle(t)
 };
 root.bubbles=bubbles;root.glitter=glitter;
 return root
}
