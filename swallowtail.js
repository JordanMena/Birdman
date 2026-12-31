// Dewdrop Hollow's swallowtail. Wing coordinates run out from the thorax
// in X, with negative Z toward the head. Both sides share the same markings.
let swallowtail,butterflyTime=0;
function butterflyWing(rear){
 const edge=rear?
  [[.3,-1],[7,-2],[14,-1],[17,2],[16.6,5],[15,5.8],[14.4,8.4],[12.5,9],
   [11.5,11.6],[9.8,11.8],[8.6,14],[7.3,14.4],[6.3,19.6],[5.3,21.3],
   [5.1,18],[5.5,14],[3.6,13.4],[2.9,10.9],[1.6,10],[.6,6]]:
  [[.3,-1],[3,-5.4],[9,-10],[16,-13.6],[21.8,-14.6],[22.6,-12.5],
   [21.6,-9.7],[21.5,-7.2],[20,-5.5],[19.8,-3.3],[18,-2.1],[17.4,-.2],
   [15.2,.4],[13.7,2.1],[10.6,2.7],[6,2.1],[.3,1]];
 const curve=new T.CatmullRomCurve3(edge.map(([x,z])=>V(x,0,z)),true);
 const outline=curve.getPoints(edge.length*6);
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 canvas.width=canvas.height=1024;
 const start=rear?-4:-17;
 const span=28;
 g.scale(canvas.width/span,canvas.height/span);g.translate(2,-start);
 const navy='#201438',gold='#ffcf55',cream='#fff9b9';
 const gradient=g.createRadialGradient(0,0,0,0,0,rear?17:24);
 const palette=rear?['#372885','#a632ce','#ff5884','#ffaf45','#41195c']:
  ['#3633ae','#216cf7','#29eeed','#68ffce','#2752c8'];
 palette.forEach((c,i)=>gradient.addColorStop(i/4,c));
 g.beginPath();for(const p of outline)g.lineTo(p.x,p.z);
 g.closePath();g.fillStyle=gradient;g.fill();
 g.lineJoin='round';g.lineWidth=rear?2.35:2.7;g.strokeStyle=navy;g.stroke();
 function oval(x,z,w,h,a,c){
  g.fillStyle=c;g.beginPath();g.ellipse(x,z,w,h,a,0,PI*2);g.fill()
 }
 // Veins branch from a common cell. Narrow moon spots follow the scallops.
 const veins=rear?[2,4,6,8,10,11,15,17,18]:[2,3,4,6,8,10,12,13,14];
 for(const i of veins){
  const [x,z]=edge[i];
  g.beginPath();g.moveTo(.5,0);
  g.quadraticCurveTo(x*.52,z*.22+(rear?1:-1),x,z);
  g.strokeStyle=navy;g.lineWidth=.22;g.stroke()
 }
 for(const [i,p] of outline.entries()){
  if(i%4||p.x<3||p.z>14||p.x<9&&p.z<4)continue;
  const a=curve.getTangent(i/(outline.length-1));
  const x=p.x-.78*a.z,z=p.z+.78*a.x;
  oval(x,z,.37,.18,Math.atan2(a.z,a.x),i%8?gold:cream)
 }
 if(rear){
  oval(6.25,16,.46,2.65,.19,'#2bf2da');
  oval(5.54,19.64,.43,.75,.19,gold)
 }else{
  for(const [x,z,r] of [[10,-8.2,.62],[13,-9.7,.9],[16,-10.6,1.1],[18.9,-11.5,.83]]){
   oval(x,z,r*.79,r*1.32,.61,navy);oval(x,z,r*.48,r,.61,cream)
  }
 }
 const [x,z,r]=rear?[8.2,8.2,3.18]:[16.5,-5.4,2.28];
 for(const [s,c] of [[1.1,navy],[.97,gold],[.82,rear?'#23e7f4':'#ff588c'],[.62,navy]])
  oval(x,z,r*s,r*.9*s,-.63,c);
 oval(x-.48,z-.6,.56,.42,-.5,cream);
 oval(x+.64,z+.48,.22,.22,0,'white');
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const material=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.45});
 // Camber the membrane and give the outer edge a slight twist.
 const geometry=new T.PlaneGeometry(span,span,28,28);
 const p=geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)+span/2-2,z=start+span/2-p.getY(i);
  p.setXYZ(i,x,.78*sin(x*.22)+.032*x*sin(z*.29),z)
 }
 geometry.computeVertexNormals();
 return new T.Mesh(geometry,material)
}

function createSwallowtail(){
 const root=new T.Group(),body=new T.Group(),wings=[];
 root.add(body);
 const ink=0x261338,honey=0xffb62a,pool=0x56ffde;
 const oval=(...args)=>solid('rock',...args);
 oval(0,0,0,1.37,1.42,3.4,ink);
 for(let i=0;i<7;i++){
  const r=1.11-i*.1;
  oval(0,-.1-i*.075,2.3+i,r,r,1.26,ink);
  solid('tube',0,-.1-i*.075,2.68+i,r,.23,r,i%2?pool:honey,PI/2,PI/2)
 }
 for(const s of [-1,1]){
  oval(s*.69,1,-.3,.39,.44,2.22,pool);
  for(let i=0;i<3;i++){
   solid('tube',s*1.23,-1.26,i*1.24-1.8,.123,2.34,.123,ink,s*.83);
   solid('tube',s*1.99,-2.44,i*1.48-1.7,.11,1.61,.11,ink,-s*.23)
  }
 }
 body.add(finish());
 oval(0,0,0,1.56,1.51,1.46,ink);
 for(const s of [-1,1]){
  oval(s*1.09,.15,-.72,.84,1.03,.89,0x453472);
  oval(s*1.12,.14,-.97,.74,.87,.82,0x110e25);
  oval(s*1.21,.52,-1.59,.29,.32,.32,0xffffff);
  oval(s*.89,-.24,-1.6,.11,.12,.11,pool);
  for(let i=0;i<9;i++){
   const a=(i+.5)/9;
   const at=t=>V(s*(.5+t*3.7),.9+5.7*t-2*t*t,-t*4.1);
   const p=at(a),d=at(a+1/18).sub(at(a-1/18));
   solid('tube',p.x,p.y,p.z,.113,d.length()+.06,.113,ink,-Math.atan2(Math.hypot(d.x,d.z),d.y),Math.atan2(-d.z,d.x))
  }
  oval(s*4.2,4.6,-4.1,.42,.49,.63,honey)
 }
 const head=finish();head.position.set(0,.16,-3.29);body.add(head);
 for(const rear of [false,true]){
  const wing=butterflyWing(rear);
  for(const s of [-1,1]){
   const mesh=s<0?wing:wing.clone();
   mesh.scale.x=s;mesh.position.y=rear?-.19:.23;
   body.add(mesh);wings.push({mesh,rear,s})
  }
 }
 const route=new T.CatmullRomCurve3([
  [-12,134,-88],[84,157,-163],[62,202,-380],[-42,202,-558],
  [-281,234,-710],[-501,294,-690],[-700,224,-809],[-733,140,-531],
  [-530,156,-187],[-411,157,125],[-590,119,316],[-605,95,540],
  [-574,132,751],[-329,193,880],[114,184,1062],[441,140,1087],
  [526,103,979],[518,93,855],[500,94,732],[626,158,478],
  [561,121,211],[353,137,71],[194,203,-116],[328,248,-314],
  [600,260,-340],[891,176,-146],[839,127,55],[509,180,253],
  [161,128,370],[-94,104,237],[-129,114,47]
 ].map(p=>V(...p)),true);
 route.arcLengthDivisions=2200;
 const period=route.getLength()/25;
 const sample=(t,p)=>route.getPointAt((t/period%1+1)%1,p);
 const before=V(),after=V(),up=V(0,1,0),side=V(),axis=V(0,0,1);
 const matrix=new T.Matrix4(),roll=new T.Quaternion();
 const beat=t=>9*t+1.32*sin(1.75*t);
 const effort=t=>.21+.79*smooth(.6+.64*cos(t*1.42));
 const flap=(t,rear)=>.41+effort(t)*.79*sin(beat(t)-(rear?.49:0));
 function pose(t,p,q){
  sample(t,p);sample(t-.6,before);sample(t+.6,after);
  const curve=(p.x-before.x)*(after.z-p.z)-(p.z-before.z)*(after.x-p.x);
  side.subVectors(after,before).cross(up).normalize();
  p.addScaledVector(side,5*sin(1.23*t));
  p.y+=4.8*sin(1.65*t)+.62*effort(t)*cos(beat(t));
  matrix.lookAt(before,after,up);q.setFromRotationMatrix(matrix);
  q.multiply(roll.setFromAxisAngle(axis,clamp(-curve*.017,-.76,.76)+.25*sin(1.23*t)))
 }
 const pollen=pollenTrail(root,pose,flap);
 root.body=body;root.wings=wings;root.period=period;
 root.animate=t=>{
  pose(t,body.position,body.quaternion);
  const p=body.position;
  root.position.set(pos.x-wrap(pos.x-p.x)-p.x,0,pos.z-wrap(pos.z-p.z)-p.z);
  head.rotation.set(.11*sin(t*2.8),.32*sin(t*1.7),.18*cos(2*t));
  for(const {mesh,rear,s} of wings){
   mesh.rotation.set(.074*cos(beat(t)),s*.054*sin(beat(t)),s*flap(t,rear),'ZXY')
  }
  pollen(t)
 };
 return root
}

// Sample both hindwings along the recent path. The same grains stay in
// place between frames and settle gently as the butterfly moves away.
function pollenTrail(root,pose,flap){
 const steps=64,count=560,interval=.058,clock={value:0};
 const tracks=Array.from({length:steps*2},()=>V());
 const geometry=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(count*3),3);
 points.setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('position',points);
 const dust=new T.Points(geometry,new T.ShaderMaterial({
  uniforms:{time:clock,sight:uniforms.sight,duration:{value:interval*(steps-1)}},
  depthWrite:false,transparent:true,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float time,duration;uniform vec2 sight;
   varying float life,shine,star;
   void main(){
    float id=float(gl_VertexID);
    life=fract(id*.618034+time/duration);
    vec4 mv=modelViewMatrix*vec4(position,1.);
    float d=length(mv.xyz);
    shine=(.63+.37*sin(time*5.+id*13.))*(1.-smoothstep(.26,1.,life))
      *smoothstep(1.,12.,d)*(1.-smoothstep(sight.x,sight.y,d));
    star=mod(id,7.)==0.?1.:0.;
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(mix(850.,2450.,star)/max(1.,d),2.,94.);
   }`,
  fragmentShader:`
   varying float life,shine,star;
   void main(){
    vec2 a=abs(gl_PointCoord-.5);
    float r=length(a);
    float glow=exp(-9.*r)+2.*exp(-170.*r*r);
    glow+=star*exp(-64.*min(a.x,a.y)-4.*r);
    vec3 c=mix(vec3(1.,.4,.055),vec3(1.,.94,.38),star);
    gl_FragColor=vec4(c,shine*glow*(1.-smoothstep(.38,.5,r)));
   }`
 }));
 dust.frustumCulled=false;root.add(dust);
 const p=V(),q=new T.Quaternion();
 return t=>{
  clock.value=t;
  for(let k=0;k<steps;k++){
   const time=t-k*interval,a=flap(time,true);
   pose(time,p,q);
   for(let j=0;j<2;j++)tracks[k*2+j].set((j?1:-1)*9*cos(a),9*sin(a),10).applyQuaternion(q).add(p)
  }
  for(let i=0;i<count;i++){
   const cycle=i*.618034+t/((steps-1)*interval);
   const age=cycle-Math.floor(cycle),f=age*(steps-1);
   const k=Math.floor(f),j=k*2+i%2;
   p.lerpVectors(tracks[j],tracks[j+2],f-k);
   const r=3+age*12;
   points.setXYZ(i,p.x+r*cos(i*73)+7*age,p.y+sin(i*47)*r-21*age*age,p.z+r*sin(i*18))
  }
  points.needsUpdate=true
 }
}
