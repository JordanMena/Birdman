// A single spirit follows the lake circuit. Local forward is -Z.
let frostbird, frostTime=0;
function createFrostbird(){
 const root=new T.Group(),bird=new T.Group();
 root.add(bird);
 const white=0xf2ffff,cyan=0x66fff9,sky=0x4fcaff,azure=0x2472dd,
  blue=0x303cac,iris=0x9982ff,ink=0x131747,gold=0xffc859;
 const glass=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
  specular:0xa6faff,shininess:20,emissive:0x081538,flatShading:true});
 function mesh(parent,x=0,y=0,z=0){
  const m=finish();m.material=glass;parent.add(m);m.position.set(x,y,z);return m
 }
 const oval=(...args)=>solid('rock',...args);
 // A raised keel and two folded vanes catch light independently.
 function feather(x,y,z,X,Y,Z,w,base,mid,tip,arch=.18){
  const dx=X-x,dz=Z-z,d=Math.hypot(dx,dz);
  let prev;
  for(const [t,r,c] of [[0,.18,base],[.35,.9,base],[.66,1,mid],[.84,.66,tip],[1,0,tip]]){
   const u=x+dx*t,v=z+dz*t,h=y+(Y-y)*t+sin(t*PI)*arch;
   const strip=[[u,h+w*r*.32,v],[u+dz/d*w*r,h,v-dx/d*w*r],
    [u,h-w*r*.24,v],[u-dz/d*w*r,h,v+dx/d*w*r]];
   if(prev)for(let k=0;k<4;k++){
    const n=(k+1)%4,tint=C(c).multiplyScalar(k%2?.75:1.12);
    for(const p of [prev[k],strip[k],strip[n],prev[k],strip[n],prev[n]])point(...p,tint)
   }
   prev=strip
  }
 }
 oval(0,0,0,1.63,1.5,3.76,sky);
 oval(0,-.38,-.73,1.51,1.3,2.87,white);
 oval(0,.55,.55,1.54,1.15,3.1,azure);
 oval(0,.59,-2.35,1.08,1.3,1.97,white);
 for(let s of [-1,1])for(let i=0;i<4;i++)
  feather(s*.35,1.49,-1+i*.54,s*(1.64-i*.24),.89,1.68+i*.53,.46,azure,cyan,white);
 mesh(bird);
 // Pearl cheeks, a dark swept eye stripe, and a three-pronged diadem.
 oval(0,0,0,1.2,1.15,1.43,cyan);
 oval(0,-.33,-.2,1.14,.89,1.29,white);
 oval(0,.53,.08,1.03,.77,1.29,sky);
 for(const s of [-1,1]){
  oval(s*.81,.09,-.6,.47,.49,.93,blue,0,-s*.46);
  oval(s*.934,.13,-.86,.34,.39,.39,ink);
  oval(s*1.094,.14,-1,.267,.333,.316,gold);
  oval(s*1.159,.15,-1.115,.177,.238,.217,ink);
  oval(s*1.246,.282,-1.211,.083,.098,.096,white);
  feather(s*.85,.35,-.74,s*1.72,.88,1.86,.34,azure,blue,iris);
  feather(s*.7,.66,-.85,s*1.36,1.11,1.7,.22,cyan,white,cyan);
  feather(s*.61,.62,-.09,s*1.46,2.19,2.56,.44,blue,sky,cyan,.48);
  feather(s*.76,-.46,-.82,s*1.33,-.41,1.17,.45,white,white,cyan)
 }
 feather(0,.83,-.79,0,2.75,3.2,.49,azure,cyan,white,.78);
 oval(0,.93,-.91,.24,.37,.19,gold);
 feather(0,-.24,-.83,0,-.35,-2.69,.46,gold,gold,0xff9441,.08);
 feather(0,-.43,-.88,0,-.39,-2.4,.38,0xc65734,0xff9738,gold,0);
 const head=mesh(bird,0,1.04,-3.51);
 const wings=[];
 for(const s of [-1,1]){
  oval(s*3,.34,-.45,3.6,.49,1.18,sky,s*.05,s*.11);
  for(let i=0;i<8;i++){
   const x=i*.69;
   feather(s*(x+.5),.26,-1,s*(x+2.6),.02,4.95-i*.12,.76,blue,i%2?azure:iris,cyan);
   feather(s*(x+.49),.43,-1.2,s*(x+2.29),.54,3.19-i*.1,.77,azure,sky,white);
   feather(s*(x+.39),.61,-1.27,s*(x+2.22),.86,1.55-i*.1,.68,sky,cyan,white)
  }
  const arm=mesh(bird);
  for(let i=0;i<9;i++){
   const u=i/8,X=8.45-5.47*u*u,Z=-.23+7.35*u;
   feather(0,.19,u*1.89,s*X,1.41-u*1.68,Z,.77,blue,i%2?sky:iris,white,.36);
   feather(0,.39,u*1.76,s*X*.78,1.16-u*1.23,Z*.82,.72,azure,cyan,i%2?white:sky,.39);
   feather(0,.56,u*1.51,s*X*.54,1.03-u*.89,Z*.59,.56,sky,white,cyan,.4)
  }
  wings.push({s,arm,hand:mesh(arm,s*6,.1,-1)})
 }
 const tail=[];
 for(let i=-3;i<=3;i++){
  const r=Math.abs(i),len=[15,12,9,6][r],x=i*1.62;
  feather(0,0,0,x,-.65,len,1.06,blue,r%2?iris:sky,cyan,.6);
  feather(0,.16,0,x*.95,-.39,len*.95,.48,azure,cyan,white,.6);
  tail.push(mesh(bird,0,.37,1.68))
 }
 // Leave room over the cables, skim the water, then sail through the palace.
 const route=new T.CatmullRomCurve3([
  [-18,147,-72],[109,133,-143],[153,190,-291],[-96,179,-410],
  [-382,203,-305],[-456,101,-102],[-319,38,56],[-144,56,259],
  [88,92,368],[301,151,436],[435,160,620],[438,122,865],
  [426,162,1084],[192,255,1070],[112,254,755],[42,220,530],
  [-207,161,360],[-434,127,211],[-352,94,25],[-179,125,-14]
 ].map(a=>V(...a)),true);
 route.arcLengthDivisions=1500;
 const speed=31.2,period=route.getLength()/speed;
 // Keep the bank calculation on the same stretch of track at any speed.
 const lookAhead=15.6/speed;
 const up=V(0,1,0),before=V(),after=V(),matrix=new T.Matrix4();
 function sample(t,p){
  return route.getPointAt((t/period%1+1)%1,p)
 }
 function pose(t,p,q){
  sample(t,p);sample(t-lookAhead,before);sample(t+lookAhead,after);
  matrix.lookAt(before,after,up);q.setFromRotationMatrix(matrix);
  const turn=(p.x-before.x)*(after.z-p.z)-(p.z-before.z)*(after.x-p.x);
  q.multiply(roll.setFromAxisAngle(axis,clamp(-turn*.012,-.86,.86)+.08*sin(t*1.4)));
  p.y+=.68*sin(t*2.1)-.48*sin(phase(t))*effort(t)
 }
 const axis=V(0,0,1),roll=new T.Quaternion();
 const phase=t=>t*4.2,effort=t=>smooth(.5+.62*cos(t*.88));
 function stroke(t){return .12+effort(t)*.52*sin(phase(t))}
 function wrist(t){return .015+effort(t)*.39*sin(phase(t)-1.12)}
 const trail=frostTrail(root,pose,stroke,wrist);
 const gaze=V(),back=new T.Quaternion();
 root.bird=bird;root.period=period;
 root.animate=t=>{
  pose(t,bird.position,bird.quaternion);
  const p=bird.position;
  root.position.set(pos.x-wrap(pos.x-p.x)-p.x,0,pos.z-wrap(pos.z-p.z)-p.z);
  gaze.subVectors(pos,root.position).sub(p).applyQuaternion(back.copy(bird.quaternion).invert());
  const near=smooth((95-gaze.length())/63);
  head.rotation.set(.06*sin(t*2)+near*clamp(gaze.y*.018,-.4,.33),
   .18*sin(t*1.14)-near*clamp(Math.atan2(gaze.x,Math.abs(gaze.z)),-.96,.96),
   .14*sin(t*1.8)+near*.27*sin(3*t),'YXZ');
  for(const {s,arm,hand} of wings){
   arm.rotation.z=s*stroke(t);hand.rotation.z=s*wrist(t)
  }
  tail.forEach((m,i)=>{
   m.rotation.x=.12*sin(t*2.12-i*.34)+.08;
   m.rotation.y=.1*sin(t*1.32-i*.24)+.025*(i-3)*cos(t*1.5)
  });
  trail(t)
 };
 return root
}

// Reconstruct past poses at fixed intervals, independent of frame rate or pauses.
function frostTrail(root,pose,stroke,wrist){
 const steps=64,interval=.053,count=3*steps;
 const path=Array.from({length:count},()=>V());
 const ribbons=new T.BufferGeometry(),dust=new T.BufferGeometry();
 const strip=new T.BufferAttribute(new Float32Array(count*6),3);
 const dots=new T.BufferAttribute(new Float32Array(count*3*3),3);
 const life=new T.BufferAttribute(new Float32Array(count*3),1);
 const colors=[],indices=[];
 for(let i=0;i<count;i++){
  const opacity=(1-i%steps/steps)**2;
  for(let s=0;s<2;s++)colors.push(.18,.76,1,opacity*(s?.43:.13));
  const k=i*2;
  if(i%steps)indices.push(k-2,k-1,k,k,k-1,k+1)
 }
 ribbons.setIndex(indices);
 ribbons.setAttribute('position',strip);
 ribbons.setAttribute('color',new T.Float32BufferAttribute(colors,4));
 const stream=new T.Mesh(ribbons,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,
  blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
 dust.setAttribute('position',dots);dust.setAttribute('life',life);
 const clock={value:0};
 const flakes=new T.Points(dust,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{time:clock,sight:uniforms.sight},
  vertexShader:`
   attribute float life;
   uniform float time;
   uniform vec2 sight;
   varying float fade,spin,kind;
   void main(){
    float i=float(gl_VertexID);
    vec4 mv=modelViewMatrix*vec4(position,1.);
    float dist=length(mv.xyz);
    spin=i*17.+time*(.6+sin(i));
    fade=(1.-life*life)*(.72+.28*sin(i*56.+time*5.))*
      (1.-smoothstep(sight.x,sight.y,dist))*smoothstep(1.,9.,dist);
    kind=mod(i,19.)<1.?1.:0.;
    if(life==0.)kind=2.;else fade*=smoothstep(0.,.14,life);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp((kind==2.?4800.:kind==1.?1340.:640.)/max(1.,dist),2.,120.);
   }`,
  fragmentShader:`
   varying float fade,spin,kind;
   void main(){
    vec2 p=gl_PointCoord-.5;
    float r=length(p),a=atan(p.y,p.x)+spin;
    vec2 q=r*vec2(cos(a),sin(a));
    float glow=.46*exp(-7.*r);
    if(kind==1.){
     float theta=abs(mod(a+.523599,1.047198)-.523599);
     vec2 b=r*vec2(cos(theta),sin(theta));
     float twig=abs(b.y-abs(b.x-.264))+.7*max(0.,.264-b.x);
     float d=min(b.y,twig+max(0.,b.y-.102));
     glow+=1.-smoothstep(.012,.045,d);
    }else{
     glow+=exp(-55.*min(abs(q.x),abs(q.y))-4.*r)+1.6*exp(-150.*r*r);
    }
    gl_FragColor=vec4(mix(vec3(.34,.85,1.),vec3(.9,.79,1.),.5+.5*sin(spin)),
     glow*fade*(1.-smoothstep(.4,.5,r)));
   }`
 }));
 stream.frustumCulled=flakes.frustumCulled=false;
 root.add(stream,flakes);
 const tailPose=new T.Euler(),center=V(),q=new T.Quaternion(),side=V(),axis=V(0,0,1);
 return t=>{
  clock.value=t;
  for(let i=0;i<steps;i++){
   const time=t-i*interval;
   pose(time,center,q);
   for(let s=-1;s<=1;s++){
    const k=(s+1)*steps+i,p=path[k];
    if(s)p.set(s*8.45,1.41,-.23).applyAxisAngle(axis,s*wrist(time))
     .add(side.set(s*6,.1,-1)).applyAxisAngle(axis,s*stroke(time));
    else p.set(0,-.65,15).applyEuler(tailPose.set(.12*sin(time*2.12-1.02)+.08,
     .1*sin(time*1.32-.72),0)).add(side.set(0,.37,1.68));
    p.applyQuaternion(q).add(center);p.y-=i*i*.0018;
    side.set(.32+i*.012,.21,0).applyQuaternion(q);
    strip.setXYZ(k*2,p.x-side.x,p.y-side.y,p.z-side.z);
    strip.setXYZ(k*2+1,p.x+side.x,p.y+side.y,p.z+side.z)
   }
  }
  for(let j=0;j<dots.count;j++){
   const lane=j%3,age=j<3?0:(j*.618034+t/(interval*(steps-1)))%1;
   const u=age*(steps-1),k=Math.floor(u),a=lane*steps+k;
   center.lerpVectors(path[a],path[a+1],u-k);
   const r=j<3?0:(lane===1?5:1.3)+age*7;
   dots.setXYZ(j,center.x+r*sin(j*61),center.y+r*cos(j*43)-age*3,center.z+r*sin(j*15));
   life.setX(j,age)
  }
  strip.needsUpdate=dots.needsUpdate=life.needsUpdate=true
 }
}
