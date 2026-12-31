// Each rigid assembly shares one local frame for its mesh and contact segments.
// Repeated tiles copy only the pose, including when crossing a map seam.
let astralParts=[],astralSounds=[],astralTime=0;
const astralClock={value:0};
function advanceAstral(dt){
 astralTime+=dt;
 astralClock.value=astralTime;
 for(const part of astralParts)part.pose(part.rotation,astralTime)
}
function hitsAstral(){
 for(const part of astralParts){
  const p=part.position;
  const q=astralContact.set(wrap(pos.x-p.x),pos.y-p.y,wrap(pos.z-p.z));
  if(q.lengthSq()>200*200)continue;
  q.applyQuaternion(astralInverse.copy(part.quaternion).invert());
  if(part.petal&&insidePetal(q,part.petal))return true;
  for(const {a,axis,length,r2} of part.contacts){
   const v=astralOffset.subVectors(q,a);
   if(v.addScaledVector(axis,-min(length,max(0,v.dot(axis)))).lengthSq()<r2)return true
  }
 }
 return false
}
// Interpolate the width and folded centre ridge of the moving blade.
function insidePetal(p,rows){
 if(p.x<rows[0].x||p.x>rows[rows.length-1].x)return false;
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  if(p.x>b.x)continue;
  const f=(p.x-a.x)/(b.x-a.x),width=a.w+(b.w-a.w)*f;
  if(Math.abs(p.z)>width+.45)return false;
  const ridge=(width-Math.abs(p.z))*.29;
  return Math.abs(p.y-a.y-(b.y-a.y)*f)<ridge+.65
 }
 return false
}
let astralContact,astralOffset,astralInverse;
function buildAstral(){
 astralContact=V();astralOffset=V();astralInverse=new T.Quaternion();
 astralParts=[];astralTime=0;
 astralSounds=landscape.sites.map(([x,z],i)=>({
  center:V(x,astralHeights[i],z),play:(d,pan)=>flightAudio.landmark(i,d,pan)
 }));
 const gold=0xffb329,pale=0xffee9e,bronze=0xbd561c,ink=0x352567,
       mint=0x60fff6,ice=0xd2ffff,pink=0xff518d;
 let contacts=[],lights=[];
 function contact(a,b,r){
  const axis=b.clone().sub(a),length=axis.length();
  contacts.push({a,axis:axis.normalize(),length,r2:(r+.4)**2})
 }
 function assemble(site,pose){
  const m=finish(),[x,z]=landscape.sites[site];
  m.position.set(x,astralHeights[site],z);m.name='astral';
  m.userData.part=astralParts.length;
  m.pose=pose;m.contacts=contacts;contacts=[];
  if(lights.length)m.add(astralGlow(lights));
  lights=[];astralParts.push(m)
 }
 function facet(a,b,c,color){
  const tint=C(color);
  for(const p of [a,b,c])point(p.x,p.y,p.z,tint)
 }
 // Faceted double-ended crystals, mounted along any axis.
 function gem(p,axis,h,r,color,tip,halo=0){
  const n=axis.clone().normalize(),u=normal(n),v=V().crossVectors(n,u);
  const top=p.clone().addScaledVector(n,h),base=p.clone().addScaledVector(n,-h);
  const edge=a=>p.clone().addScaledVector(u,r*cos(a)).addScaledVector(v,r*sin(a));
  for(let j=0;j<6;j++){
   const a=edge(j*PI/3),b=edge((j+1)*PI/3);
   facet(a,b,top,j%3?color:tip);facet(b,a,base,j%2?color:tip)
  }
  contact(p.clone().addScaledVector(n,r-h),p.clone().addScaledVector(n,h-r),r*.84);
  if(halo)lights.push([p,tip,halo])
 }
 function normal(n){
  return V().crossVectors(n,Math.abs(n.z)<.94?V(0,0,1):V(0,1,0)).normalize()
 }
 function rod(a,b,r,color,cap=false){
  const n=b.clone().sub(a).normalize(),u=normal(n),v=V().crossVectors(n,u);
  const offset=t=>u.clone().multiplyScalar(r*cos(t)).addScaledVector(v,r*sin(t));
  for(let j=0;j<8;j++){
   const o=offset(j*PI/4),s=offset((j+1)*PI/4);
   const l=a.clone().add(o),k=b.clone().add(s);
   facet(l,a.clone().add(s),k,color);facet(l,k,b.clone().add(o),color)
   if(cap)facet(b,b.clone().add(o),k,pale)
  }
  contact(a,b,r)
 }
 const polar=(r,t,z=0)=>V(r*cos(t),r*sin(t),z);
 // The astrolabe. Three independent dials, with a clear sightline down the bore.
 for(let k=0;k<3;k++){
  const r=[151,120,89][k],count=[24,16,12][k],accent=[mint,pink,mint][k];
  for(let j=0;j<96;j++){
   const t=j*PI/48,a=t+PI/48;
   rod(polar(r,t),polar(r,a),k===1?4:5.3,gold);
   rod(polar(r-7,t),polar(r-7,a),1.25,pale)
  }
  for(let j=0;j<count;j++){
   const t=j*2*PI/count,n=polar(1,t),major=j%3===0;
   const h=major?14:8;
   gem(polar(r,t),n,h,major?9:6,bronze,pale);
   for(const side of [-1,1])gem(polar(r,t,side*7),n,h*.72,major?6:4,accent,ice,major?41:0);
   if(!k&&major)gem(polar(r+21,t),n,16,6,gold,pale);
   for(let d=1;d<4;d++){
    const angle=t+d*PI/(2*count);
    rod(polar(r+3,angle),polar(r+(d===2?12:8),angle),1.55,pale,true)
   }
  }
  assemble(0,(rot,t)=>rot.set([.12,.65,-.48][k]*sin(t*.29+k),
   [.14,-.46,.58][k]*cos(t*.23+k),t*[.085,-.155,.22][k]+k*.6))
 }
 // Trefoil. The two angular frequencies trace a (2,3) torus knot.
 // The radial and binormal vectors form a closed frame for the gold inlay.
 function knot(t){
  const a=2*t,b=3*t,r=112+55*cos(b);
  const p=polar(r,a,55*sin(b)),u=polar(cos(b),a,sin(b));
  const tangent=polar(2*r,a+PI/2).add(polar(-165*sin(b),a,165*cos(b))).normalize();
  return {p,u,v:V().crossVectors(tangent,u),tangent}
 }
 function rim(f,j){
  const a=j*PI/6;
  return f.p.clone().addScaledVector(f.u,14*cos(a)).addScaledVector(f.v,14*sin(a))
 }
 for(let j=0;j<288;j++){
  const t=j*PI/144,f=knot(t),g=knot(t+PI/144);
  contact(f.p,g.p,14);
  const color=C(0x3463e2).lerp(C(0x39f0df),.5+.5*sin(3*t+.6));
  for(let i=0;i<12;i++){
   const a=rim(f,i),b=rim(f,i+1),c=rim(g,i),d=rim(g,i+1);
   const dye=j%24===0?pale:i%3===0?gold:color;
   facet(a,b,c,dye);facet(c,b,d,dye)
  }
  if(j%24===0)gem(f.p,f.tangent,23,18,bronze,gold,45);
  // Three pulses follow the continuous strand through its crossings.
  for(const side of [-1,1])lights.push([f.p.clone().addScaledVector(f.v,14*side),ice,64,t])
 }
 assemble(1,(rot,t)=>rot.set(.23*sin(.32*t),-.2*cos(.24*t),t*.14+.44));
 // Icosahedron: twelve golden-ratio vertices, with edges between nearest neighbours.
 const phi=(1+Math.sqrt(5))/2,nodes=[];
 for(const a of [-1,1])for(const b of [-phi,phi])
  nodes.push(V(0,a,b),V(a,b,0),V(b,0,a));
 for(const n of nodes)n.normalize().multiplyScalar(148);
 for(const [i,p] of nodes.entries()){
  gem(p,p,25,15,0xb54af0,0xffbcff,75);
  for(const q of nodes.slice(0,i)){
   if(p.distanceTo(q)>160)continue;
   const mid=p.clone().lerp(q,.5),axis=q.clone().sub(p);
   rod(p,q,3.6,gold);
   gem(mid,axis,15,6,bronze,pale);
   for(const a of [.12,.88])gem(p.clone().lerp(q,a),axis,11,6,gold,pale)
  }
 }
 assemble(2,(rot,t)=>rot.set(.32+.19*sin(t*.25),t*.14,.23+t*.058));
 for(const axis of [V(1,0,0),V(0,1,0),V(0,0,1)])gem(V(),axis,69,13,gold,pale);
 gem(V(),V(0,1,0),43,33,pink,0xffdae8,180);
 for(const p of nodes)gem(p.clone().multiplyScalar(.31),p,18,5,pink,pale,28);
 assemble(2,(rot,t)=>rot.set(t*.26,-t*.35,t*.12));
 // Celestial Bloom. Successive Fibonacci whorls unfold from a common cup.
 const goldenAngle=PI*(3-Math.sqrt(5));
 const layers=[
  [13,177,25,.03,0x441b9e,0xac74ff,0xffc4fa],
  [8,144,29,.36,0x0e518f,0x28ece6,0xbeffff],
  [5,112,28,.71,0x9b2178,0xff599a,0xffdfbc]
 ];
 for(const [layer,[count,length,width,tilt,base,mid,tip]] of layers.entries()){
  const rows=[];
  for(let k=0;k<=10;k++){
   const f=k/10,x=6+(length-6)*f,w=width*sin(PI*f)**.84*(.58+.79*f);
   const y=length*(.18*f**3-.085*sin(PI*f));
   rows.push({x,y,w});
   if(!k)continue;
   const a=rows[k-1],b=rows[k];
   for(const side of [-1,1]){
    const l=V(a.x,a.y,side*a.w),r=V(b.x,b.y,side*b.w);
    rod(l,r,1.05,gold);
    for(const face of [-1,1]){
     const u=V(a.x,a.y+face*.29*a.w,0),v=V(b.x,b.y+face*.29*b.w,0);
     const dye=C(base).lerp(C(mid),smooth(f*1.45)).lerp(C(tip),smooth((f-.62)*2.5));
     facet(l,r,u,dye);facet(r,v,u,dye.multiplyScalar(side===face?.74:1.24));
     if(side===1)rod(u,v,.48,pale)
    }
   }
  }
  const end=rows[10];
  gem(V(end.x,end.y,0),V(1,.74,0),7,3.8,mid,tip,46);
  const pose=j=>(rot,t)=>{
   const open=.5+.5*cos(2*PI*t/60-layer*.38);
   rot.set(0,j*2*PI/count+layer*goldenAngle+t*.026,tilt+.46*(1-open),'YXZ')
  };
  assemble(3,pose(0));
  const petal=astralParts[astralParts.length-1];
  petal.position.y+=-58+layer*6;petal.petal=rows;
  for(let j=1;j<count;j++){
   const copy=petal.clone();
   copy.userData.part=astralParts.length;
   copy.pose=pose(j);copy.contacts=petal.contacts;copy.petal=rows;
   astralParts.push(copy)
  }
 }
 // Seed head and pendant beneath the petals.
 gem(V(0,-67,0),V(0,1,0),29,24,0x7033cd,0xff94eb,86);
 gem(V(0,-101,0),V(0,1,0),20,8,gold,pale,60);
 for(let i=0;i<89;i++){
  const a=i*goldenAngle,r=3.65*Math.sqrt(i);
  const p=V(r*cos(a),-38+.011*r*r,r*sin(a));
  gem(p,V(.33*cos(a),1,.33*sin(a)),4.6,2.4,gold,pale,14)
 }
 assemble(3,(rot,t)=>rot.set(0,t*.14,0));
 solid('rock',0,12,0,21,21,21,0xffca3b);
 contact(V(0,12,0),V(0,12,0),20);
 lights.push([V(0,12,0),0xffce49,185]);
 for(let i=0;i<34;i++){
  const a=i*goldenAngle,y=1-2*(i+.5)/34,r=Math.sqrt(1-y*y);
  const n=V(r*cos(a),y,r*sin(a));
  gem(n.clone().multiplyScalar(22).add(V(0,12,0)),n,i%3?5:9,2.5,gold,pale,22)
 }
 assemble(3,(rot,t)=>rot.set(0,-t*.21,0));
 const sun=astralParts[astralParts.length-1];
 sun.add(bloomPollen());
 advanceAstral(0);
 return astralParts
}

function bloomPollen(){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(720*3),3));
 const dust=new T.Points(g,new T.ShaderMaterial({
  uniforms:{clock:astralClock,sight:uniforms.sight},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float clock;uniform vec2 sight;varying float fade;
   void main(){
    float i=float(gl_VertexID),u=fract(i*.618034+clock*.069);
    float a=mod(i,5.)*1.256637+u*8.+.09*sin(i*41.);
    float r=28.+u*u*56.+5.*sin(i*13.);
    vec3 p=vec3(r*cos(a),12.+u*165.,r*sin(a));
    if(i<160.)p=vec3(38.*cos(a),12.+10.*sin(a*2.+clock),38.*sin(a));
    vec4 v=modelViewMatrix*vec4(p,1.);
    float d=length(v.xyz);
    fade=(1.-smoothstep(sight.x,sight.y,d))*(.65+.35*sin(i+clock*3.));
    if(i>=160.)fade*=sin(3.14159*u);
    gl_Position=projectionMatrix*v;gl_PointSize=clamp(4400./max(1.,d),2.,45.);
   }`,
  fragmentShader:`
   varying float fade;
   void main(){
    vec2 p=abs(gl_PointCoord-.5);float r=length(p);
    float glow=exp(-110.*r*r)+.64*exp(-min(p.x,p.y)*36.-r*4.);
    gl_FragColor=vec4(1.,.78,.29,glow*fade);
   }`
 }));
 dust.frustumCulled=false;
 return dust
}

// Soft, depth-tested light around the crystal settings.
function astralGlow(lights){
 const g=new T.BufferGeometry().setFromPoints(lights.map(([p])=>p));
 g.setAttribute('color',new T.Float32BufferAttribute(lights.flatMap(([,c])=>C(c).toArray()),3));
 g.setAttribute('diameter',new T.Float32BufferAttribute(lights.map(l=>l[2]),1));
 g.setAttribute('phase',new T.Float32BufferAttribute(lights.map(l=>l[3]??-1),1));
 return new T.Points(g,new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  uniforms:{sight:uniforms.sight,clock:astralClock},
  vertexShader:`
   attribute float diameter,phase;attribute vec3 color;varying vec3 tint;uniform vec2 sight;
   uniform float clock;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    tint=color*(1.-smoothstep(sight.x,sight.y,length(p.xyz)));
    gl_Position=projectionMatrix*p;
    float pulse=phase<0.?1.:pow(max(0.,cos(3.*phase-clock*1.25)),24.);
    tint*=pulse;
    gl_PointSize=clamp(650.*diameter*pulse/max(1.,-p.z),1.,320.);
   }`,
  fragmentShader:`
   varying vec3 tint;
   void main(){
    float r=length(gl_PointCoord-.5)*2.;
    gl_FragColor=vec4(tint,.66*pow(max(0.,1.-r),2.6));
   }`
 }))
}
