// Pegasus faces local +X. Articulate the stride and the wingbeats independently
// so that the horse can glide between strokes without breaking its gallop.
let pegasus,pegasusTime=0;
function createPegasus(){
 const root=new T.Group(),horse=new T.Group(),torso=new T.Group(),clock={value:0};
 const scale=4;
 root.add(horse);horse.add(torso);torso.scale.setScalar(scale);
 const ivory=0xfffdf5,white=0xffffff,shade=0xc6ddff,blue=0x6395ee,ice=0x9defff,
  lilac=0xb7a2fa,gold=0xffb932,pale=0xffea9c,ink=0x232047,peach=0xffb6bd;
 const coat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,
  specular:0x525268,shininess:22,emissive:0x181624});
 const silk=coat.clone();
 silk.onBeforeCompile=shader=>{
  shader.uniforms.clock=clock;
  shader.vertexShader='uniform float clock;attribute float flow;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float wave=clock*3.8+position.x*1.04+position.z*.85;
   transformed.y+=flow*(.7*sin(wave)+.26*sin(1.6*wave));
   transformed.z+=flow*(.8*sin(.77*wave)+.48*sin(clock*2.2));
  `)
 };
 function mesh(parent,material=coat){
  const m=finish();m.material=material;parent.add(m);return m
 }
 function group(parent,x,y,z){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 function tri(a,b,c,color){
  const tint=C(color);
  for(const p of [a,b,c])point(p.x,p.y,p.z,tint)
 }
 // Loft elliptical sections. Use the local centreline to orient the rings.
 const weights=[];
 function loft(rows,dye,sides=14,flow=0){
  // Interpolate the hair before displacement to keep a smooth wave
  // through the narrow ends of the locks.
  if(flow){
   const controls=rows;
   rows=Array.from({length:25},(_,i)=>{
    const u=i*(controls.length-1)/24,j=Math.floor(u),f=u-j;
    const at=k=>controls[clamp(k,0,controls.length-1)];
    return at(j).map((b,k)=>{
     const a=at(j-1)[k],c=at(j+1)[k],d=at(j+2)[k];
     return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
    })
   })
  }
  let prev;
  for(let i=0;i<rows.length;i++){
   const [x,y,z,r,w]=rows[i],a=rows[max(i-1,0)],b=rows[min(i+1,rows.length-1)];
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
   const ring=Array.from({length:sides},(_,k)=>{
    const t=k*PI*2/sides;
    return V(x-sin(angle)*r*cos(t),y+cos(angle)*r*cos(t),z+w*sin(t))
   });
   if(prev)for(let k=0;k<sides;k++){
    const n=(k+1)%sides,c=typeof dye==='function'?dye(i,k):dye;
    tri(prev[k],ring[k],ring[n],c);tri(prev[k],ring[n],prev[n],c);
    if(flow){
     const u=flow*(i-1)/(rows.length-1),v=flow*i/(rows.length-1);
     weights.push(u,v,v,u,v,u)
    }
   }
   prev=ring
  }
 }
 const oval=(x,y,z,w,h,d,c,a=0)=>solid('rock',x,y,z,w,h,d,c,a);
 // Broad haunches, tucked flank, deep chest and arching neck.
 loft([[-5.45,.3,0,0,0],[-5,.36,0,1.45,1.25],[-4,.34,0,2.05,1.87],[-2.9,.28,0,2.14,1.96],
  [-1.4,.1,0,1.86,1.68],[.2,-.08,0,2.06,1.84],[1.8,0,0,2.27,1.94],
  [3.25,.22,0,2.32,1.85],[4.32,.32,0,1.65,1.46],[4.97,.5,0,0,0]],ivory,22);
 loft([[1.9,.22,0,1.5,1.5],[2.96,1.37,0,2.16,1.68],[3.69,2.72,0,1.85,1.46],
  [4.05,4.1,0,1.52,1.22],[4.74,5.24,0,1.33,1.09],[5.54,5.65,0,1.14,.98],[6,5.7,0,0,0]],white,20);
 // Gilded breast collar with a sapphire drop.
 for(const s of [-1,1]){
  loft([[1.9,2.03,0,.13,.13],[2.6,1.72,s*1.44,.17,.14],[3.57,.91,s*1.83,.17,.14],
   [4.38,.12,s*1.48,.18,.13],[4.82,-.48,s*.82,.17,.14],[4.92,-.71,0,.17,.14]],gold,8);
 }
 oval(4.84,-.72,0,.38,.68,.58,gold);oval(5.06,-.72,0,.25,.45,.36,blue);
 mesh(torso);
 const head=group(torso,5.02,5.36,0);
 loft([[-.84,.08,0,0,0],[-.47,.09,0,1.02,1],[.43,.15,0,1.35,1.22],[1.28,-.08,0,1.19,1.07],
  [1.93,-.67,0,.84,.79],[2.61,-1.29,0,.73,.74],[3.22,-1.69,0,.68,.81],[3.77,-2.04,0,0,0]],ivory,18);
 oval(3.09,-1.76,0,.98,.69,.92,0xd7d6ed,-.52);
 oval(2.82,-2.14,0,.78,.39,.77,0xb6bddc,-.48);
 for(const s of [-1,1]){
  oval(.58,-.43,s*.67,.97,.99,.65,white);
  loft([[-.07,.61,s*.55,.44,.32],[.01,1.48,s*.77,.42,.26],[.34,2.48,s*1.07,0,0]],white,10);
  oval(.15,1.56,s*.94,.235,.61,.11,peach,-.25);
  oval(1.33,.23,s*.994,.43,.48,.235,ink,-.28);
  oval(1.37,.2,s*1.08,.34,.384,.203,0x3a9deb,-.28);
  oval(1.45,.25,s*1.194,.23,.295,.127,ink);
  oval(1.54,.39,s*1.29,.097,.112,.066,white);
  oval(3.38,-1.67,s*.724,.235,.14,.127,ink,-.57);
  loft([[2.91,-2.05,s*.813,0,0],[3.25,-2.18,s*.719,.056,.05],[3.67,-2.19,s*.46,.03,.04]],ink,6);
  loft([[-.39,.73,s*.9,.1,.08],[.38,1.05,s*.88,.12,.09],[1.23,1.07,s*.6,.102,.09],[1.76,.96,0,.09,.09]],gold,8)
 }
 oval(1.78,.96,0,.28,.37,.36,gold);oval(1.95,1.08,0,.19,.25,.23,ice);
 loft([[.04,1.18,0,.41,.56],[.62,1.68,0,.43,.55],[1.42,1.51,.11,.31,.37],[1.93,.89,.28,0,0]],ice);
 mesh(head);
 // Flow is zero at each root, increasing independently along each lock.
 for(let i=0;i<11;i++){
  const f=i/10,x=4.96-2.8*f,y=6.4-3.98*f,s=i%2?1:-1;
  const z=s*(.34+.6*f),length=3.75+1.04*cos(i*2.6);
  loft([[x+.33,y-.3,z,.44,.5],[x-.64,y+.47,z*1.21,.61,.62],
   [x-1.48,y+.38,z*1.48,.55,.55],[x-length*.68,y-.26,z*1.67,.46,.4],
   [x-length*.89,y-.34,z*1.74,.29,.27],[x-length,y+.1,z*1.88,0,0]],
   [ice,shade,blue,white,lilac][i%5],10,.66)
 }
 for(let i=0;i<12;i++){
  const a=i*PI/6,c=cos(a),z=sin(a),l=7.7+1.36*sin(i*8);
  loft([[-4.53,1.18,.43*z,.38,.42],[-5.66,1.57+.54*c,.63*z,.62,.53],
   [-6.55,1.44+.86*c,z,.7,.59],[-7.67,.61+1.16*c,1.27*z,.69,.57],
   [-8.86,-.19+1.38*c,z*1.48,.58,.54],[-9.8,-.36+1.26*c,z*1.38,.51,.46],
   [-4.9-l*.88,-.18+1.34*c,z*1.53,.34,.36],[-4.9-l,.52+1.63*c,z*1.68,0,0]],
   [white,ice,blue,shade,lilac,pale][i%6],10,1.32)
 }
 const hair=mesh(torso,silk);
 hair.geometry.setAttribute('flow',new T.Float32BufferAttribute(weights,1));
 const legs=[];
 // Three independently posed bone segments and a pivoting pastern per leg.
 for(const fore of [true,false])for(const side of [-1,1]){
  const lengths=fore?[2.12,2.28,1.78]:[2.44,2.34,1.69];
  let joint=group(torso,fore?3.02:-3.43,.21,side*1.13);
  const bones=[];
  for(let i=0;i<3;i++){
   const l=lengths[i],r=i===0?(fore?1.04:1.35):i===1?.57:.32;
   bones.push(joint);
   loft([[0,r*.85,0,0,0],[0,0,0,r,r*.86],[0,-l*.43,0,r*.92,r*.83],[0,-l*.92,0,r*.62,r*.59],[0,-l,0,r*.48,r*.52]],ivory,12);
   oval(0,-l,0,r*.65,r*.72,r*.63,white);
   if(i===2){
    solid('tube',0,-l+.36,0,.36,.22,.36,gold);
    solid('tube',0,-l+.19,0,.326,.11,.326,ice)
   }
   mesh(joint);joint=group(joint,0,-l,0)
  }
  bones.push(joint);
  oval(.08,-.28,0,.34,.55,.34,white,.27);
  solid('tower',.21,-.7,0,.45,.51,.41,0x48477d);
  solid('tube',.21,-.94,0,.46,.12,.422,gold);
  mesh(joint);legs.push({fore,side,bones})
 }
 const wings=[];
 for(const s of [-1,1]){
  const wing=group(torso,1.76,1.19,s*1.24);
  // Each primary has a raised midrib, a curved blade and a gold dipped tip.
  function plume(x,y,z,X,Y,Z,w,dye){
   let last;
   const dx=X-x,dz=Z-z,d=Math.hypot(dx,dz);
   for(const [f,r] of [[0,.32],[.28,.91],[.6,1],[.85,.59],[.94,.32],[1,0]]){
    const b=V(x+dx*f+.42*sin(PI*f),y+(Y-y)*f+.45*sin(PI*f),s*(z+dz*f));
    const edge=V(dz/d,0,-s*dx/d).multiplyScalar(w*r);
    const ring=[b.clone().add(edge),b.clone().add(V(0,w*r*.36,0)),b.clone().sub(edge),b.clone().add(V(0,-w*r*.31,0))];
    if(last)for(let j=0;j<4;j++){
     const k=(j+1)%4,c=f>.94?gold:f>.85?pale:j===0?white:j===1?dye:shade;
     tri(last[j],ring[j],ring[k],c);tri(last[j],ring[k],last[k],c)
    }
    last=ring
   }
  }
  for(let j=0;j<12;j++){
   const f=j/11,z=.25+f*7.8;
   plume(-.42*f,.1,z,-6.9+2.9*f,.12+1.23*f,z+1.55+5.42*f,.87,j%2?shade:ivory);
   plume(.2,.45,z,-4.2+1.6*f,.58+f,z+1+3.75*f,.89,j%2?ice:shade);
   plume(.41,.72,z,-2.24+.98*f,.92+.66*f,z+.74+1.8*f,.75,ivory)
   plume(.24,-.67,z,-3.64+1.59*f,-.24+f,z+1.12+2.46*f,.78,white)
  }
  oval(0,.44,s*4.45,.88,.88,5.21,white);
  for(let j=0;j<8;j++)oval(.23,.76,s*(.4+j*1.06),.83,.56,1.3,ivory);
  mesh(wing);wings.push({wing,s})
 }
 // Joint directions measured from straight down, from reach through
 // suspension, contact, push-off and recovery. Offset the leading limbs.
 const front=[[-.05,1.18,1.1,.9],[-.22,.78,.72,.57],[-.43,.33,.08,.27],
  [-.65,-.23,-.43,.08],[-.92,-.39,-1.58,-1.04],[-.81,.33,-1.94,-1.72],
  [-.44,1.18,-1.23,-1.47],[-.11,1.43,.23,-.35]];
 const back=[ [.16,-1.09,-1.26,-.88],[.55,-1.27,-.62,-.61],[1.12,-.93,.27,.05],
  [1.23,-.35,.63,.75],[.99,-.16,.37,.49],[.67,-.42,.04,.2],
  [.3,-.78,-.47,-.16],[.02,-1.03,-1.04,-.57]];
 const route=new T.CatmullRomCurve3([
  [-24,474,-224],[206,544,-183],[374,464,44],[645,376,184],[904,539,123],
  [1030,748,-217],[753,863,-472],[449,723,-647],[118,631,-819],
  [-13,623,-580],[-208,549,-363],[-542,586,-358],[-886,556,-586],
  [-998,411,-106],[-749,484,256],[-674,760,662],[-328,752,879],
  [6,577,770],[282,340,570],[192,363,333],[-185,421,207],[-287,465,-31]
 ].map(p=>V(...p)),true);
 route.arcLengthDivisions=1800;
 const period=route.getLength()/29,up=V(0,1,0),heading=V(),right=V(),m=new T.Matrix4(),roll=new T.Quaternion();
 function sample(t,p){return route.getPointAt((t/period%1+1)%1,p)}
 const prev=V(),next=V(),axis=V(1,0,0);
 function pose(t,p,q){
  sample(t,p);sample(t-.46,prev);sample(t+.46,next);
  heading.subVectors(next,prev).normalize();right.crossVectors(heading,up).normalize();
  m.makeBasis(heading,prevAxis.crossVectors(right,heading),right);q.setFromRotationMatrix(m);
  const turn=(p.x-prev.x)*(next.z-p.z)-(p.z-prev.z)*(next.x-p.x);
  q.multiply(roll.setFromAxisAngle(axis,clamp(-turn*.012,-.42,.42)));
  p.y+=1.52*cos(t*6.4)+2.15*sin(t*3.2)
 }
 const prevAxis=V();
 const wake=pegasusWake(root,pose,clock);
 root.horse=horse;root.pose=pose;root.period=period;
 root.sound=(distance,pan)=>flightAudio.pegasus(distance,pan,root.stride);
 root.animate=t=>{
  clock.value=t;pose(t,horse.position,horse.quaternion);
  const p=horse.position;
  root.position.set(pos.x-wrap(pos.x-p.x)-p.x,0,pos.z-wrap(pos.z-p.z)-p.z);
  torso.rotation.z=.058*sin(t*6.4-.7)+.045;
  head.rotation.z=.076*sin(t*6.4+.6)+.06*cos(t*1.4);
  head.rotation.y=.13*sin(t*.87);
  root.stride=t*3.2/(2*PI);
  for(const {bones,fore,side} of legs){
   const keys=fore?front:back,phase=((root.stride+1+side*.081)%1)*8;
   const j=Math.floor(phase),f=phase-j;
   let prevAngle=0;
   for(let k=0;k<4;k++){
    const a=keys[(j+7)%8][k],b=keys[j][k],c=keys[(j+1)%8][k],d=keys[(j+2)%8][k];
    const angle=b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
    bones[k].rotation.z=angle-prevAngle;prevAngle=angle
   }
  }
  const beat=.73+.27*cos(.72*t);
  for(const {wing,s} of wings){
   wing.rotation.x=-s*(.51+.64*beat*cos(t*3.2));
   wing.rotation.y=-s*(.11+.11*sin(t*3.2))
  }
  wake(t)
 };
 return root
}

// Point sprites only. A curved quill, tapered barbs and soft edge are drawn
// in the fragment shader; feathers have no geometry in the collision world.
function pegasusWake(root,pose,clock){
 const count=960,steps=75,life=6.6,g=new T.BufferGeometry();
 const dots=new T.BufferAttribute(new Float32Array(count*3),3),ages=new T.BufferAttribute(new Float32Array(count),1);
 g.setAttribute('position',dots);g.setAttribute('life',ages);
 const dust=new T.Points(g,new T.ShaderMaterial({
  uniforms:{clock,sight:uniforms.sight},transparent:true,depthWrite:false,
  vertexShader:`
   uniform vec2 sight;uniform float clock;attribute float life;
   varying float fade,spin,kind,seed;
   void main(){
    float i=float(gl_VertexID);
    seed=i;kind=i<24.?2.:mod(i,9.)==0.?1.:0.;
    spin=sin(i*5.+clock*1.25)*.85+i*.8+life*2.;
    vec4 p=modelViewMatrix*vec4(position,1.);
    float d=length(p.xyz);
    float blink=.61+.39*sin(i*17.+clock*5.);
    fade=smoothstep(0.,.07,life)*(1.-smoothstep(.36,1.,life))*
     smoothstep(2.,14.,d)*(1.-smoothstep(sight.x,sight.y,d));
    if(kind<2.)fade*=blink;
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp((kind==2.?6200.+2100.*sin(i):kind==1.?8600.*blink:2700.*blink)/max(d,1.),1.4,112.);
   }`,
  fragmentShader:`
   varying float fade,spin,kind,seed;
   void main(){
    vec2 p=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*(gl_PointCoord-.5);
    float r=length(p);
    if(kind>1.5){
     float t=clamp((p.y+.28)*1.45,0.,1.);
     float x=p.x-.31*p.y*p.y+.036;
     float w=.128*pow(max(0.,sin(t*3.14159)),.72)*(1.15-.46*t);
     float barbs=.5+.5*sin(152.*p.y-113.*abs(x)+seed);
     float vane=(1.-smoothstep(w*.62,w+.016,abs(x)))*smoothstep(.0,.08,t)*(1.-smoothstep(.92,1.,t));
     float quill=(1.-smoothstep(.004,.017,abs(x)))*smoothstep(-.43,-.36,p.y)*(1.-smoothstep(.14,.41,p.y));
     vec3 tint=mix(vec3(.52,.8,1.),vec3(1.),.65+.29*sin(22.*x));
     gl_FragColor=vec4(mix(tint,vec3(1.,.92,.71),quill),fade*max(quill,vane*(.78+.22*barbs)));
    }else{
     float glow=exp(-45.*r*r)+.32*exp(-8.*r);
     if(kind>.5)glow+=exp(-min(abs(p.x),abs(p.y))*46.-r*4.);
     vec3 tint=mix(vec3(1.,.82,.41),vec3(1.),smoothstep(-.5,.24,cos(seed)));
     gl_FragColor=vec4(tint,fade*glow*(kind>.5?1.:.69)*(1.-smoothstep(.4,.5,r)));
    }
   }`
 }));
 dust.frustumCulled=false;root.add(dust);
 const history=Array.from({length:steps*3},()=>V()),p=V(),q=new T.Quaternion();
 return t=>{
  for(let i=0;i<steps;i++){
   const time=t-life*i/(steps-1);
   pose(time,p,q);
   const a=.51+.64*(.73+.27*cos(.72*time))*cos(time*3.2);
   for(const s of [-1,0,1]){
    const v=history[(s+1)*steps+i];
    if(s)v.set(-8,8+46*sin(a),s*(6+46*cos(a)));
    else v.set(-45,2+3*sin(time*3.8),2*sin(time*2.2));
    v.applyQuaternion(q).add(p)
   }
  }
  for(let i=0;i<count;i++){
   // Preview time swings below zero. Keep the trail within its history lane.
   const cycle=i*.618034+t/life,f=cycle-Math.floor(cycle),u=f*(steps-1),j=Math.floor(u);
   const feather=i<24,k=j+(feather?(i%2)*2:i%3)*steps,r=3+13*f;
   p.lerpVectors(history[k],history[k+1],u-j);
   dots.setXYZ(i,p.x+r*sin(i*37),p.y+r*cos(i*7)-(feather?54:18)*f*f,p.z+r*sin(i*83));
   ages.setX(i,f)
  }
  dots.needsUpdate=ages.needsUpdate=true
 }
}
