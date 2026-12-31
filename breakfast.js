// Sunny Side Up's flying breakfast. Local +Z points along the parade.
let breakfast;
function breakfastParade(room){
 const tau=2*PI,cream=0xfff2cb,ink=0x402538;
 const puff=(...a)=>solid('rock',...a);
 function add(parent,x=0,y=0,z=0,mesh=finish()){
  mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 function quad(a,b,c,d,tint){
  const color=C(tint);
  for(const p of [a,b,c,a,c,d])point(...p,color)
 }
 function wings(root,r,y){
  const pair=[];
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    puff(s*(25-5*j),13-12*j,-5*j,34-4*j,11,9,j===0?0xfffcf3:cream,s*(.56-.16*j))
   }
   pair.push(add(root,s*r,y,0))
  }
  return t=>pair.forEach((wing,i)=>wing.rotation.z=(i?1:-1)*(.19+.61*sin(t*6.4)))
 }
 function donut(root,flavour){
  const glaze=[0xf47e9e,0x79402e,0xae87e3][flavour];
  const radius=62,steps=64;
  function torus(a,b,r){
   const d=radius+r*cos(b);
   return [d*cos(a),d*sin(a),r*sin(b)]
  }
  // A scalloped glaze flows over both edges of the fried ring.
  function icing(a,v){
   const lip=.31-.91*(.5+.5*sin(9*a+.8*sin(4*a)))**4-.16*cos(13*a);
   return torus(a,lip+(PI-.26+.22*sin(7*a)-lip)*v,27)
  }
  for(let j=0;j<steps;j++){
   const a=tau*j/steps,b=tau*(j+1)/steps;
   for(let k=0;k<16;k++){
    const u=tau*k/16,v=tau*(k+1)/16;
    quad(torus(a,u,25),torus(b,u,25),torus(b,v,25),torus(a,v,25),
     Math.abs(sin((u+v)/2))<.26?0xf5bc69:0xcf7838)
   }
   for(let k=0;k<10;k++)quad(icing(a,k/10),icing(b,k/10),icing(b,(k+1)/10),icing(a,(k+1)/10),glaze);
   for(const v of [0,1]){
    const edge=icing(a,v),next=icing(b,v);
    function inset(p,t){return [p[0]-4*cos(t)*(v?-1:1),p[1]-4*sin(t)*(v?-1:1),p[2]*.85]}
    quad(edge,next,inset(next,b),inset(edge,a),glaze)
   }
  }
  const candy=[cream,0x72e1cd,0xffdb4c,0xff6892,0xfcf7ee,0x59406c];
  for(let i=0;i<47;i++){
   const a=i*2.4,q=PI/2+.76*sin(i*8.3);
   const [x,y,z]=torus(a,q,27.6);
   solid('tube',x,y,z,2.1,10,2.1,candy[i%candy.length],i*1.76)
  }
  add(root);
  return wings(root,83,2)
 }
 function egg(root){
  // Both shell rims share a zigzag cut. The cap rotates on its rear tooth.
  const steps=36;
  function shell(top){
   const origin=top?3:0,back=top?50:0;
   function sample(i,t,inset){
    const a=i*tau/steps,cut=8+(i%4===0?-11:i%2?8:-5);
    const y=cut+((top?69:-63)-cut)*t;
    const r=(51-inset)*Math.sqrt(max(0,1-((y-3)/66)**2))*(1-.0026*y);
    return [r*sin(a),y-origin,r*cos(a)+back]
   }
   for(let i=0;i<steps;i++){
    const strip=(u,v,d,color)=>quad(sample(i,u,d),sample(i+1,u,d),sample(i+1,v,d),sample(i,v,d),color);
    for(let k=0;k<9;k++){
     const u=sin(PI*k/18),v=sin(PI*(k+1)/18);
     if(!k)strip(0,.026,0,0xe4af60);
     strip(k?u:.026,v,0,0xfff6df);strip(v,u,4,0xe6b87b)
    }
    quad(sample(i,0,0),sample(i+1,0,0),sample(i+1,0,4),sample(i,0,4),0xffdfa4)
   }
   return add(root,0,origin,-back)
  }
  shell(false);const cap=shell(true);
  puff(0,0,0,34,32,33,0xffba22);
  puff(-10,19,23,7,4,4,0xffea85);
  for(const s of [-1,1]){
   puff(s*14,-5,29,5,2.5,2.6,0xff8246);
   for(let i=-1;i<=1;i++)puff(s*11+3*i,1+1.5*i*i,30,2.5,1.5,2,ink)
  }
  puff(0,-4,33,4,2,2,0xc56623);
  const yolk=add(root),flap=wings(root,44,-11);
  return t=>{
   const open=smooth((sin(2.18*t)+.55)/1.18);
   cap.rotation.x=-1.81*open;
   yolk.position.y=-14+44*open**2;
   flap(t)
  }
 }
 function bacon(root){
  // The marbling, rind and toasted ends travel on the same flexible ribbon.
  const bands=[-36,-32,-23,-17,5,15,30,36];
  const colors=[0x9e3c28,0xe66c40,0xffc987,0xb94731,0xffda98,0xd94d32,0x923020];
  function corner(j,k,y){
   const x=bands[k]+3*sin(j*.6+k*.49)+1.3*cos(j*1.7+k);
   return [x,y,-93+j*6]
  }
  for(let j=0;j<31;j++){
   for(let k=0;k<7;k++)for(const h of [-5,5])
    quad(corner(j,k,h),corner(j+1,k,h),corner(j+1,k+1,h),corner(j,k+1,h),colors[k]);
   for(const k of [0,7])
    quad(corner(j,k,-5),corner(j+1,k,-5),corner(j+1,k,5),corner(j,k,5),0x913523)
  }
  for(const j of [0,31])for(let k=0;k<7;k++)
   quad(corner(j,k,-5),corner(j,k+1,-5),corner(j,k+1,5),corner(j,k,5),0xa23525);
  const ribbon=add(root),p=ribbon.geometry.attributes.position,rest=p.array.slice();
  // A small table of offsets moves every vertex of a cross section together.
  const wave=new Float32Array(32);
  return t=>{
   for(let j=0;j<32;j++)wave[j]=15*sin(.39*j+t*5.7)+4*cos(j*.86+t*8);
   for(let i=1;i<rest.length;i+=3)p.array[i]=rest[i]+wave[(rest[i+1]+93)/6];
   p.needsUpdate=true
  }
 }
 // Keep the taller companions outside the lamps and below the pothos.
 const path=new T.CatmullRomCurve3([
  [-534,651,-482],[13,765,-474],[512,678,-427],[672,620,-226],
  [674,626,100],[598,650,378],[312,724,527],[-116,632,623],
  [-615,529,571],[-912,590,307],[-930,714,-83],[-826,675,-367]
 ].map(v=>V(...v)),true);
 const period=29,group=[];
 for(let i=0;i<9;i++){
  const root=new T.Group(),kind=i%3;
  room.add(root);
  const animate=[donut,egg,bacon][kind](root,Math.floor(i/3));
  group.push({root,animate,kind})
 }
 function location(p,t,i){
  path.getPointAt(((t/period+i/9)%1+1)%1,p);
  p.y+=32*sin(t*2.74+i*1.7)+9*sin(t*5+i)
 }
 // Luminous sugar dust follows the actual bobbing path. Tiny hot sparks
 // peel upwards from the bacon and fade before they reach the ceiling.
 const per=48,n=per*group.length,g=new T.BufferGeometry();
 const dots=new T.BufferAttribute(new Float32Array(n*3),3);
 const life=new T.BufferAttribute(new Float32Array(n),1);
 g.setAttribute('position',dots);g.setAttribute('life',life);
 const glitter=new T.Points(g,new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`
   attribute float life;
   varying float bright,seed,kind;
   void main(){
    seed=float(gl_VertexID);
    kind=mod(floor(seed/48.),3.);
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    bright=sin(3.14159*life)*(.7+.3*sin(22.*life+seed))*(1.-smoothstep(1300.,2200.,length(p.xyz)));
    gl_PointSize=clamp((mod(seed,5.)<1.?10400.:5700.)/(max(1.,-p.z)),1.,64.);
   }`,
  fragmentShader:`
   varying float bright,seed,kind;
   void main(){
    vec2 p=abs(gl_PointCoord-.5);
    float r=length(p);
    float ray=exp(-44.*min(p.x,p.y)-4.5*r);
    float alpha=exp(-80.*r*r)+ray+0.22*exp(-15.*r*r);
    vec3 tint=kind<.5?.76+.24*cos(vec3(0.,2.,4.)+seed*7.):vec3(1.,kind>1.5?.54:.87,.27);
    gl_FragColor=vec4(tint+.5*ray,bright*alpha*(1.-smoothstep(.37,.5,r)));
   }`
 }));
 glitter.frustumCulled=false;glitter.renderOrder=3;room.add(glitter);
 const forward=V(),p=V();
 let elapsed=0;
 function update(dt){
  elapsed+=dt;
  const t=elapsed;
  for(const [i,{root,animate,kind}] of group.entries()){
   location(root.position,t,i);
   path.getTangentAt((t/period+i/9)%1,forward);
   const phase=t+i*1.72;
   const turn=kind===0?.72*sin(phase*1.46):.13*sin(phase*2);
   root.rotation.set(kind===2?.12*sin(phase*3):.09*cos(phase*3),
    Math.atan2(forward.x,forward.z)+turn,
    (kind===2?.62:.19)*sin(phase*2.5),'YXZ');
   animate(phase);
   for(let j=0;j<per;j++){
    const k=i*per+j,hot=kind===2&&j%2===0;
    const a=(t/(hot?.67:1.52)+k*.618034)%1;
    if(hot){
     p.set(27*sin(k*5),12+97*a,76*cos(k*17)).applyQuaternion(root.quaternion).add(root.position)
    }else{
     location(p,t-.28-a*1.45,i);
     const r=(kind===0?60:36)*(1-a*.72);
     p.x+=r*cos(k*2.4);p.z+=r*sin(k*2.4);p.y+=r*sin(k*4)-30*a*a
    }
    dots.setXYZ(k,p.x,p.y,p.z);life.setX(k,a)
   }
  }
  dots.needsUpdate=life.needsUpdate=true
 }
 update(0);
 return {group,period,update}
}
