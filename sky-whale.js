// Local forward is -Z. The skin, inlaid stars and fins share the same
// travelling wave, so the highlights stay attached through each tail beat.
let skyWhale,whaleTime=0;
function createSkyWhale(){
 const root=new T.Group(),body=new T.Group(),clock={value:0};
 root.add(body);
 const night=0x18154c,blue=0x263791,plum=0x533caa,lagoon=0x168ac6,
  cyan=0x62faff,gold=0xffca50,pearl=0xfff4dd,ice=0xbdeaff,ink=0x090e31;
 const skin=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
  flatShading:true,shininess:13,specular:0x52448c,emissive:0x090624});
 const shine=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 for(const mat of [skin,shine])mat.onBeforeCompile=shader=>{
  shader.uniforms.swim=clock;
  shader.vertexShader='uniform float swim;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float f=clamp((position.z+10.)/96.,0.,1.);
   float beat=swim*1.13-position.z*.031;
   transformed.y+=f*f*22.*sin(beat);
   transformed.x+=f*f*4.*sin(beat*.54);
   if(position.z<48.){
    float fin=max(0.,abs(position.x)-19.);
    transformed.y+=fin*(.31*sin(swim*.83-fin*.024)+.08*sin(swim+position.x*.04));
   }
  `)
 };
 function mesh(mat){
  const m=finish();m.material=mat;m.frustumCulled=false;body.add(m)
 }
 function quad(a,b,c,d,col){
  const tint=C(col);
  for(const v of [a,b,c,a,c,d])point(v.x,v.y,v.z,tint)
 }
 function line(a,b,w,color){
  const n=b.clone().sub(a).normalize(),u=V().crossVectors(n,Math.abs(n.y)<.9?V(0,1,0):V(1,0,0)).normalize();
  const v=V().crossVectors(n,u),offset=i=>u.clone().multiplyScalar(w*cos(i*PI/2)).addScaledVector(v,w*sin(i*PI/2));
  for(let i=0;i<4;i++){
   const p=offset(i),q=offset(i+1);
   quad(a.clone().add(p),b.clone().add(p),b.clone().add(q),a.clone().add(q),color)
  }
 }
 // Longitudinal stations: depth, half beam, centre height, upper and lower radii.
 const stations=[[-66,0,.5,0,0],[-64,9,.4,5,3],[-60,15,0,9,7],[-53,19,0,13,11],
  [-44,21,0,16,14],[-33,22,0,18,16],[-20,22,0,19,17],[-5,20,0,18,16],
  [9,17,0,16,13],[22,13,0,13,10],[35,9,-.5,9,7],[49,5.8,-1,6,5],[60,4,-1,4,4],
  [68,5,-1,3,3],[73,3,-1,2,2],[76,0,-1,0,0]];
 function surface(z,a,s=1,offset=0){
  const j=max(1,stations.findIndex(row=>row[0]>=z)),p=stations[j-1],q=stations[j];
  const f=(z-p[0])/(q[0]-p[0]),at=i=>p[i]+(q[i]-p[i])*f;
  return V(s*(at(1)+offset)*cos(a),at(2)+(at(sin(a)>0?3:4)+offset)*sin(a),z)
 }
 for(const s of [-1,1]){
  for(let j=1;j<stations.length;j++)for(let i=-12;i<12;i++){
   const a=i*PI/24,b=(i+1)*PI/24,z=stations[j-1][0],w=stations[j][0];
   const tint=i< -1?(i===-2?ice:i%2&&j<10?0x96caee:pearl):
    i===-1?lagoon:i<2?blue:i<6?night:i<9?0x202065:0x32277a;
   quad(surface(z,a,s),surface(w,a,s),surface(w,b,s),surface(z,b,s),tint)
  }
  // A curved smile, amber irises and pearl catchlights.
  let prev;
  for(let i=0;i<=32;i++){
   const f=i/32,z=-66+29*f,p=surface(z,-.135+.16*(1-f)**4+.16*f**6,s,.22);
   if(prev)line(prev,p,.46,ink);prev=p
  }
  const eye=surface(-33,.106,s);
  for(const [d,r,c] of [[0,3.05,ink],[.66,2.63,gold],[1.2,2.06,ink]])
   solid('rock',eye.x+s*d,eye.y,eye.z,1.6,r,r*1.1,c);
  solid('rock',eye.x+s*2.61,eye.y+.83,eye.z-.7,.42,.67,.67,pearl)
 }
 // Cross sections across the pectorals and notched flukes. Each blade
 // carries a turquoise leading edge and a pale trailing margin.
 const fins=[[13,-22,0,-5,4],[20,-21,-3,1,4],[29,-16,-8,7,3.3],
  [40,-7,-12,14,2.8],[50,4,-14,21,2],[59,17,-13,27,1.3],[66,31,-9,31,0]];
 const tail=[[0,59,-1,75,2.4],[6,62,-1,79,3],[14,63,0,80,3],
  [23,66,1,81,2.6],[32,72,3,83,2],[39,79,6,86,1],[45,89,9,89,0]];
 function blade(row,s,t,top){
  const [x,z,y,end,h]=row;
  return V(s*x,y+top*h*sin(t*PI),z+(end-z)*t)
 }
 for(const s of [-1,1])for(const rows of [fins,tail])for(const side of [-1,1]){
  for(let i=1;i<rows.length;i++)for(let k=0;k<8;k++){
   const at=(j,u)=>blade(rows[j],s,u/8,side);
   const dye=k===0?cyan:k===7?gold:i===rows.length-1?ice:
    side<0?ice:[lagoon,lagoon,blue,night,plum,blue,lagoon][k];
   quad(at(i-1,k),at(i,k),at(i,k+1),at(i-1,k+1),dye)
  }
 }
 for(const s of [-1,1]){
  const crest=[V(0,12,12),V(0,18,22),V(0,20,30),V(0,13,27),V(0,8,34)];
  for(let i=1;i<crest.length;i++)quad(V(s*3,9,22),crest[i-1],crest[i],V(s*3,9,22),i===2?cyan:blue)
 }
 mesh(skin);
 // Gold constellation paths and tiny four-point stars follow the curved hide.
 function star(p,u,v,r,c){
  const ray=j=>p.clone().addScaledVector(u,r*(j%2?.25:1)*cos(j*PI/4))
   .addScaledVector(v,r*(j%2?.25:1.25)*sin(j*PI/4));
  for(let j=0;j<8;j+=2)quad(p,ray(j),ray(j+1),ray(j+2),c)
 }
 for(const s of [-1,1]){
  function mark(z,a,r,c){
   const p=surface(z,a,s,.49),u=surface(z+.05,a,s).sub(surface(z-.05,a,s)).normalize();
   const v=surface(z,a+.01,s).sub(surface(z,a-.01,s)).normalize();
   star(p,u,v,r,c);return p
  }
  for(let j=0;j<123;j++){
   const z=-58+((j*.61803)%1)*110,a=.22+1.33*(.5+.5*sin(47*j+s));
   mark(z,a,.18+.36*(.5+.5*cos(71*j)),j%4?ice:gold)
  }
  let last;
  for(const [z,a,r] of [[-56,.34,1],[-44,.64,1.5],[-31,.52,1],[-20,.85,2.5],[-7,.52,1.3],[1,.77,1.8],[13,.5,1],[22,.89,1.6],[33,.68,1],[42,.42,.8],[52,.61,.6]]){
   if(last){
    let p=surface(...last,s,.32);
    for(let j=1;j<=6;j++){
     const q=surface(last[0]+(z-last[0])*j/6,last[1]+(a-last[1])*j/6,s,.32);
     line(p,q,.117,gold);p=q
    }
   }
   mark(z,a,r,gold);last=[z,a]
  }
  for(const rows of [fins,tail])for(let j=1;j<6;j++){
   const p=blade(rows[j],s,.45,1);p.y+=.33;
   star(p,V(s,.1,0),V(0,0,1),j===3?2.1:1,pearl)
  }
  for(let i=0;i<18;i++){
   const a=PI*i/17;
   mark(-49+5*cos(a),1.57-.34*sin(a),.56,gold)
  }
 }
 star(surface(-49,PI/2,1,.77),V(1,0,0),V(0,.37,1),3.4,pearl);
 mesh(shine);
 const route=new T.CatmullRomCurve3([
  [-34,402,-227],[238,505,-174],[431,696,8],[702,676,224],[565,614,450],
  [304,584,628],[66,610,825],[-240,686,795],[-534,640,661],[-778,598,427],
  [-904,602,78],[-925,565,-255],[-691,662,-605],[-453,652,-674],
  [-375,624,-385],[-278,585,-152],[-156,456,-175]
 ].map(p=>V(...p)),true);
 route.arcLengthDivisions=1600;
 const period=route.getLength()/23,up=V(0,1,0),prev=V(),next=V(),m=new T.Matrix4(),roll=new T.Quaternion(),axis=V(0,0,1);
 function pose(t,p,q){
  const sample=(dt,v)=>route.getPointAt(((t+dt)/period%1+1)%1,v);
  sample(0,p);sample(-1,prev);sample(1,next);
  m.lookAt(prev,next,up);q.setFromRotationMatrix(m);
  const turn=(p.x-prev.x)*(next.z-p.z)-(p.z-prev.z)*(next.x-p.x);
  q.multiply(roll.setFromAxisAngle(axis,clamp(-turn*.004,-.38,.38)+.09*sin(t*.54)));
  p.y+=3*sin(t*1.13)
 }
 const trail=whaleWake(root,pose,clock);
 root.body=body;root.period=period;root.pose=pose;
 root.animate=t=>{
  clock.value=t;
  pose(t,body.position,body.quaternion);
  const p=body.position;
  root.position.set(pos.x-wrap(pos.x-p.x)-p.x,0,pos.z-wrap(pos.z-p.z)-p.z);
  trail(t)
 };
 return root
}

// Sample historical fluke poses so the wake stays in space through turns.
function whaleWake(root,pose,clock){
 const steps=96,life=11,lanes=[-1,0,1],count=2100;
 const history=Array.from({length:steps*3},()=>V());
 const g=new T.BufferGeometry(),position=new T.BufferAttribute(new Float32Array(count*3),3);
 const ages=new T.BufferAttribute(new Float32Array(count),1);
 g.setAttribute('position',position);g.setAttribute('age',ages);
 const sparks=new T.Points(g,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{clock,sight:uniforms.sight},
  vertexShader:`
   uniform float clock; uniform vec2 sight;
   attribute float age;varying float fade,kind,spin;
   void main(){
    float i=float(gl_VertexID);
    vec4 p=modelViewMatrix*vec4(position,1.);
    float d=length(p.xyz);
    float pulse=.5+.5*sin(clock*4.+i*11.);
    kind=mod(i,13.)<1.?1.:0.;
    fade=(.25+.75*pulse)*(1.-smoothstep(.25,1.,age))*
     (1.-smoothstep(sight.x,sight.y,d))*smoothstep(1.,12.,d);
    spin=i+clock*.3;
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp((kind>.5?7100.:2100.)*(.57+.43*pulse)/max(1.,d),1.6,65.);
   }`,
  fragmentShader:`
   varying float fade,kind,spin;
   void main(){
    vec2 p=gl_PointCoord-.5;
    float r=length(p);
    vec2 q=abs(mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*p);
    float glow=.42*exp(-8.*r)+1.5*exp(-100.*r*r);
    if(kind>.5)glow+=exp(-min(q.x,q.y)*55.-r*4.);
    vec3 c=kind>.5?vec3(1.,.76,.32):mix(vec3(.26,.88,1.),vec3(.93,.46,1.),.5+.5*sin(spin));
    gl_FragColor=vec4(c,fade*glow*(1.-smoothstep(.38,.5,r))*(.54+.27*kind));
   }`
 }));
 sparks.frustumCulled=false;root.add(sparks);
 const anchor=V(),q=new T.Quaternion(),p=V();
 return t=>{
  for(let i=0;i<steps;i++){
   const time=t-life*i/(steps-1);
   pose(time,anchor,q);
   for(const s of lanes){
    const z=s?89:75,f=Math.min(1,(z+10)/96),beat=time*1.13-z*.031;
    history[steps*(s+1)+i].set(s*45+4*f*f*sin(beat*.54),(s?9:-1)+22*f*f*sin(beat),z)
      .applyQuaternion(q).add(anchor)
   }
  }
  for(let i=0;i<count;i++){
   // Preview time swings below zero. Keep the trail within its history lane.
   const cycle=i*.618034+t/life,a=cycle-Math.floor(cycle),u=a*(steps-1),j=Math.floor(u),k=i%3*steps+j;
   p.lerpVectors(history[k],history[k+1],u-j);
   const r=(i%3===1?10:2.6)+32*a*a;
   position.setXYZ(i,p.x+r*sin(i*17),p.y+r*sin(i*31)-a*a*23,p.z+r*cos(i*57));
   ages.setX(i,a)
  }
  position.needsUpdate=ages.needsUpdate=true
 }
}
