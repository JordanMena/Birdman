// Winged stars share Starfall's clock but fly independent circuits.
let skySprites;
function createSkySprites(){
 const flock=new T.Group(),clock={value:0};
 const silk=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const routes=[
  [0x47faff,[[-82,320,-149],[62,335,-166],[176,385,-61],[90,399,57],[-74,358,35],[-153,286,-42]]],
  [0xff86ce,[[525,330,-237],[762,406,-220],[962,501,-98],[943,398,176],[705,301,276],[546,237,140],[488,212,-93]]],
  [0xffc452,[[-450,312,-365],[-596,445,-496],[-848,530,-483],[-1002,422,-219],[-884,348,39],[-583,296,-39]]],
  [0x8affae,[[-331,328,573],[-458,265,828],[-705,407,848],[-819,494,639],[-722,554,388],[-478,438,394]]],
  [0xc3a1ff,[[270,457,341],[468,489,339],[653,320,415],[528,361,611],[332,475,851],[132,546,676]]]
 ];
 for(const [index,[tint,points]] of routes.entries()){
  const spirit=new T.Group(),body=new T.Group(),wings=[];
  spirit.add(body);flock.add(spirit);
  const path=new T.CatmullRomCurve3(points.map(p=>V(...p)),true);
  const period=path.getLength()/(31+index*1.6);
  function sample(t,p){
   path.getPointAt((t/period%1+1)%1,p);
   p.y+=7*sin(2*PI*t/period*5+index)+2*sin(2*PI*t/period*12);
   return p
  }
  function mesh(){
   const m=finish();m.material=silk;body.add(m);return m
  }
  // A plump little five-pointed star with a pearl face and a short crown.
  const rim=Array.from({length:10},(_,j)=>{
   const a=j*PI/5,r=j%2?3.5:6.3;
   return V(r*sin(a),r*cos(a),0)
  });
  for(let i=0;i<10;i++){
   const a=rim[i],b=rim[(i+1)%10];
   for(const sign of [-1,1]){
    point(a.x,a.y,0,C(i%2?tint:0xffd273));
    point(b.x,b.y,0,C(i%2?0xffe098:tint));
    point(0,0,sign*3.2,C(0xffffff))
   }
  }
  solid('rock',0,.1,-1.6,3.05,3.1,2.25,0xfff6d8);
  for(const s of [-1,1]){
   solid('rock',s*1.12,.2,-3.62,.4,.76,.35,0x281958);
   solid('rock',s*1.12,.49,-3.92,.13,.17,.12,0xffffff);
   solid('rock',s*1.87,-.64,-3.21,.49,.26,.25,0xff9897)
  }
  mesh();
  for(const s of [-1,1]){
   for(const [x,y,z,w] of [[10,6,4,2.6],[8,1,6,2],[5,-2,5,1.4]]){
    const tip=V(s*x,y,z),middle=tip.clone().multiplyScalar(.51);
    const edges=[V(0,w,0),V(0,0,w*.52),V(0,-w,0),V(0,0,-w*.52)].map(p=>p.add(middle));
    for(let k=0;k<4;k++)for(const end of [V(),tip]){
     for(const p of [edges[k],edges[(k+1)%4],end])
      point(p.x,p.y,p.z,C(p===tip?0xffffff:p===end?0xffdb93:k%2?tint:0xecffff))
    }
   }
   const wing=mesh();wing.position.set(s*2.65,.9,0);wings.push(wing)
  }
  const steps=84,life=9,history=Array.from({length:steps},()=>V());
  const ribbon=new T.BufferGeometry(),vertices=new T.BufferAttribute(new Float32Array(steps*6),3);
  const uv=[],indices=[];
  for(let i=0;i<steps;i++){
   const k=i*2,u=i/(steps-1);
   uv.push(u,-1,u,1);
   if(i)indices.push(k-2,k-1,k,k-1,k,k+1)
  }
  ribbon.setAttribute('position',vertices);ribbon.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  ribbon.setIndex(indices);
  const params={clock,tint:{value:C(tint)},sight:uniforms.sight};
  const strip=new T.Mesh(ribbon,new T.ShaderMaterial({
   uniforms:params,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    varying vec2 st;varying float fade;uniform vec2 sight;
    void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     st=uv;fade=1.-smoothstep(sight.x,sight.y,length(p.xyz));
     gl_Position=projectionMatrix*p;
    }`,
   fragmentShader:`
    uniform float clock;uniform vec3 tint;varying vec2 st;varying float fade;
    void main(){
     float u=st.x,v=st.y;
     float flow=.72+.28*cos(53.*u-clock*4.);
     float wave=.46*sin(19.*u+clock*1.6);
     float silk=.25*exp(-4.*v*v)+.68*exp(-17.*abs(v-wave))+.42*exp(-21.*abs(v+wave));
     gl_FragColor=vec4(tint+.15,fade*flow*silk*(1.-smoothstep(.04,1.,u)));
    }`
  }));
  const dust=new T.BufferGeometry(),count=420;
  const dots=new T.BufferAttribute(new Float32Array(count*3),3),ages=new T.BufferAttribute(new Float32Array(count),1);
  dust.setAttribute('position',dots);dust.setAttribute('life',ages);
  const sparks=new T.Points(dust,new T.ShaderMaterial({
   uniforms:params,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    uniform float clock;uniform vec2 sight;attribute float life;
    varying float fade,kind;
    void main(){
     float i=float(gl_VertexID);
     vec4 p=modelViewMatrix*vec4(position,1.);
     float d=length(p.xyz),twinkle=.58+.42*sin(i*8.2+clock*5.);
     kind=i==0.?2.:mod(i,11.)==0.?1.:0.;
     fade=(1.-smoothstep(sight.x,sight.y,d))*(1.-life*life)*(kind==2.?1.:twinkle);
     gl_Position=projectionMatrix*p;
     gl_PointSize=clamp((kind==2.?32000.:kind==1.?5100.:1700.)/max(1.,d),1.5,220.);
    }`,
   fragmentShader:`
    uniform vec3 tint;varying float fade,kind;
    void main(){
     vec2 p=abs(gl_PointCoord-.5);
     float r=length(p);
     float f=.5*exp(-9.*r)+1.5*exp(-150.*r*r);
     if(kind==1.)f+=exp(-min(p.x,p.y)*60.-5.*r);
     if(kind==2.)f=.65*exp(-6.*r);
     gl_FragColor=vec4(tint+(kind==1.?.55:.08),fade*f*(1.-smoothstep(.38,.5,r)));
    }`
  }));
  strip.frustumCulled=sparks.frustumCulled=false;
  spirit.add(strip,sparks);
  const p=V(),side=V(),forward=V(),up=V(0,1,0),matrix=new T.Matrix4();
  spirit.sample=sample;spirit.period=period;
  spirit.animate=t=>{
   for(let i=0;i<steps;i++)sample(t-life*i/(steps-1),history[i]);
   const center=history[0];
   body.position.copy(center);
   spirit.position.set(pos.x-wrap(pos.x-center.x)-center.x,0,pos.z-wrap(pos.z-center.z)-center.z);
   matrix.lookAt(history[1],sample(t+.12,p),up);
   body.quaternion.setFromRotationMatrix(matrix);body.rotateZ(.22*sin(2*t+index));
   const flap=.56*sin(10*t+index)+.18;
   wings[0].rotation.z=-flap;wings[1].rotation.z=flap;
   for(let i=0;i<steps;i++){
    const u=i/(steps-1),a=history[i];
    forward.subVectors(history[max(0,i-1)],history[min(steps-1,i+1)]).normalize();
    side.crossVectors(forward,up).normalize().applyAxisAngle(forward,u*10+t*.55).multiplyScalar(6-4*u);
    vertices.setXYZ(i*2,a.x-side.x,a.y-side.y,a.z-side.z);
    vertices.setXYZ(i*2+1,a.x+side.x,a.y+side.y,a.z+side.z)
   }
   for(let j=0;j<count;j++){
    const age=j?(t/life+j*.618034)%1:0,f=age*(steps-1),i=Math.floor(f);
    p.lerpVectors(history[i],history[i+1],f-i);
    const r=j?3+age*8:0;
    dots.setXYZ(j,p.x+r*cos(j*31),p.y+r*sin(j*17),p.z+r*cos(j*11));ages.setX(j,age)
   }
   vertices.needsUpdate=dots.needsUpdate=ages.needsUpdate=true
  }
 }
 flock.animate=t=>{
  clock.value=t;
  for(const spirit of flock.children)spirit.animate(t)
 };
 return flock
}
