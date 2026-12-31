// Otto's den. Model coordinates are relative to the rock beneath his mantle.
const ottoX=635,ottoZ=-1010;
let otto;
function buildOtto(root){
 const group=new T.Group(),tau=2*PI;
 group.name='otto';group.position.set(ottoX,0,ottoZ);root.add(group);
 const skin=mat.clone();
 skin.onBeforeCompile=shader=>{
  haze(shader);
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
   'totalEmissiveRadiance += diffuseColor.rgb * .62;')
 };
 const red=0xcc3522,rust=0xa42321,orange=0xff7438,cream=0xffce88,ink=0x230e26;
 const oval=(x,y,z,w,h,d,c,a=0)=>solid('rock',x,y,z,w,h,d,c,a);
 function part(){
  const m=finish();m.material=skin;group.add(m);return m
 }
 recording=false;
 // Stippled skin and raised papillae across the crown and cheeks.
 function globe(w,h,d,paint){
  const geo=new T.SphereGeometry(1,48,32),p=geo.attributes.position;
  const tones=[];
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const f=sin(13*x+4*sin(y*7))*cos(9*y+7*z)+sin(31*z+20*x)*sin(24*y)*.48;
   const s=1+.017*f;
   p.setXYZ(i,x*w*s,y*h*s,z*d*s);
   const c=C(paint).lerp(C(f>0?orange:rust),Math.abs(f)*.55);
   tones.push(c.r,c.g,c.b)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  geo.computeVertexNormals();
  const ball=new T.Mesh(geo,skin);
  for(let i=0;i<170;i++){
   const a=i*2.4,b=1-2*(i+.5)/170,r=Math.sqrt(1-b*b),x=r*sin(a),z=r*cos(a);
   if(b<-.65||b<.52&&z>.42&&h<90)continue;
   const k=1.4+3.8*(.5+.5*cos(i*31))**3;
   oval(x*w,b*h,z*d,k,k*1.24,k,i%4?0xef5429:0xff9951)
  }
  ball.add(new T.Mesh(finish().geometry,skin));
  group.add(ball);return ball
 }
 const mantle=globe(89,108,86,red);
 mantle.position.set(0,249,-31);mantle.rotation.x=-.28;
 const head=globe(105,77,86,0xe14a23);
 head.position.set(0,165,23);
 // Rounder eye lenses keep the gold irises readable in profile.
 function lens(x,y,z,w,h,d,color){
  const sphere=new T.SphereGeometry(1,24,14).toNonIndexed();
  const p=sphere.attributes.position,c=C(color);
  for(let i=0;i<p.count;i++)point(x+w*p.getX(i),y+h*p.getY(i),z+d*p.getZ(i),c)
  sphere.dispose()
 }
 const pupils=[];
 for(const side of [-1,1]){
  const x=side*56;
  lens(x,201,81,38,36,32,rust);
  lens(x,201,88,31,30,30,0x561329);
  lens(x,201,95,26,25,26,0xffb426);
  lens(x,203,100,23,21,23,0xffdf65);
  oval(x,228,84,36,11,22,0xea5625,-side*.18);
  for(let i=0;i<3;i++)oval(x+side*(i-1)*12,235,82,6,9+i*3,8,orange,-side*.3);
  for(let i=0;i<5;i++)oval(x+side*(i-2)*7,168+2*sin(i),98-(i-2)*side*2,2.6,2.1,3,cream)
 }
 part();
 for(const side of [-1,1]){
  lens(0,0,0,17,7.2,7,ink);
  oval(-9,3,5,3.3,3.3,2,0xfff9e8);
  oval(-2,2,6,1.5,1.5,1.5,0xfff9e8);
  pupils.push(part())
 }
 // From the centre out: a curious arm, a changing loop, the anchor
 // embrace, a low curl, two raised tips and two arms along the bottom.
 const routes=[
  [[18,145,65],[45,114,125],[76,93,173],[84,121,215],[70,150,242],[49,158,249],[39,147,242]],
  [[-55,146,47],[-106,103,96],[-173,80,149],[-242,106,155],[-262,176,151],[-225,238,148],[-156,244,139],[-115,189,125],[-129,136,117],[-162,121,115]],
  [[58,151,53],[118,125,92],[161,92,120],[218,75,140],[247,95,110],[219,113,80],[193,126,108],[215,142,134],[244,154,120]],
  [[-27,140,78],[-42,87,142],[-75,42,186],[-74,29,258],[-32,30,292],[11,54,277],[2,73,245],[-21,62,246]],
  [[-69,157,20],[-136,177,15],[-173,244,8],[-201,287,2],[-251,290,13],[-267,260,26],[-245,245,31],[-235,258,29]],
  [[68,159,15],[124,187,8],[164,231,16],[213,238,26],[248,212,43],[270,221,63],[274,257,66],[257,270,56]],
  [[-70,131,0],[-123,67,13],[-208,58,15],[-296,54,58],[-334,79,113],[-315,129,142],[-298,130,125]],
  [[67,133,17],[115,75,22],[169,56,59],[189,32,172],[239,19,235],[300,27,232],[325,71,198],[306,83,179]]
 ];
 const N=64,sides=14;
 const cupRadius=[.78,1,.62,.08],cupHeight=[0,.56,.71,.35];
 const arms=routes.map((path,j)=>{
  const curve=new T.CatmullRomCurve3(path.map(p=>V(...p)));
  const base=curve.getSpacedPoints(N),line=base.map(p=>p.clone()),radius=[];
  const colors=[],faces=[],geo=new T.BufferGeometry();
  // The same moving frame carries the skin and both rows of suction cups.
  function band(n,c,link){
   const start=colors.length/3;
   for(let a=0;a<n;a++){
    const b=start+a,e=start+(a+1)%n;
    const tint=typeof c==='function'?c(a):C(c);
    colors.push(tint.r,tint.g,tint.b);
    if(link)faces.push(b-n,e-n,b,b,e-n,e)
   }
  }
  for(let k=0;k<=N;k++){
   const t=k/N;
   radius.push(1+34*(1-t)**1.04);
   band(sides,a=>C(cos(a*tau/sides)>.7?0xff9257:red).lerp(C(orange),.23+.16*sin(k+a*17)+.1*cos(k*.42)),k>0)
  }
  for(let k=5;k<N-3;k+=2)for(const side of [-1,1]){
   band(8,0xbd432e,false);band(8,cream,true);band(8,0xffebc4,true);band(8,0xa63c31,true)
  }
  const attr=new T.BufferAttribute(new Float32Array(colors.length),3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',attr);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(faces);geo.boundingSphere=new T.Sphere(V(0,160,100),470);
  group.add(new T.Mesh(geo,skin));
  const tangent=V(),normal=V(),across=V(),out=V(),edge=V(),v=V();
  function animate(time,reach,open){
   for(let k=0;k<=N;k++){
    const p=line[k].copy(base[k]),t=k/N,w=time*(.83+j*.042)-t*5+j*2;
    const amp=t*t*(j===2?4:17);
    p.x+=amp*sin(w);p.y+=amp*cos(w*1.17);p.z+=amp*.9*sin(w+1);
    if(j===0)p.addScaledVector(reach,t*t);
    if(j===1){
     const fold=(1-open)*Math.max(0,(t-.43)/.57);
     p.x+=fold*67;p.y+=fold*39;p.z+=fold*24
    }
   }
   let index=0,cup=(N+1)*sides;
   normal.set(0,-.5,1).normalize();
   for(let k=0;k<=N;k++){
    const p=line[k],r=radius[k];
    tangent.subVectors(line[min(N,k+1)],line[max(0,k-1)]).normalize();
    across.crossVectors(tangent,normal).normalize();
    normal.crossVectors(across,tangent);
    for(let a=0;a<sides;a++){
     const theta=tau*a/sides;
     v.copy(p).addScaledVector(normal,r*cos(theta)).addScaledVector(across,r*sin(theta));
     attr.setXYZ(index++,v.x,v.y,v.z)
    }
    if(k<5||k>=N-3||k%2===0)continue;
    for(const side of [-1,1]){
     out.copy(normal).multiplyScalar(.92).addScaledVector(across,.392*side);
     edge.crossVectors(tangent,out);
     const size=min(5.3,r*.275);
     for(let b=0;b<4;b++)for(let a=0;a<8;a++){
      const angle=a*PI/4,rad=size*cupRadius[b];
      v.copy(p).addScaledVector(out,.94*r+size*cupHeight[b])
       .addScaledVector(edge,rad*cos(angle)).addScaledVector(tangent,rad*sin(angle));
      attr.setXYZ(cup++,v.x,v.y,v.z)
     }
    }
   }
   attr.needsUpdate=true;geo.computeVertexNormals()
  }
  return {animate,line,radius}
 });

 // A buried iron anchor, a midden of ribbed shells and luminous anemones.
 const iron=0x344360,patina=0x548985;
 solid('tube',220,90,110,12,177,12,iron);
 oval(220,157,110,64,9,10,patina);
 for(let i=0;i<18;i++){
  const a=tau*i/18;
  oval(220+20*cos(a),194+20*sin(a),110,5,6,6,iron,a)
 }
 for(const s of [-1,1]){
  oval(220+s*37,18,110,50,10,12,iron,s*.38);
  oval(220+s*75,46,110,12,26,12,patina,-s*.53);
  oval(220+s*73,62,110,22,10,13,patina,-s*.39);
  for(let i=0;i<7;i++)oval(220+s*(18+6*i),163,116,4,5,4,i%2?cream:0x9b8474)
 }
 function shell(x,y,z,r,pearl){
  for(let i=-5;i<=5;i++){
   const a=i*.26;
   solid('rock',x+r*.45*sin(a),y,z+r*.42*cos(a),r*.2,r*.19,r*.69,i%2?0xff9c7e:cream,0,a);
   if(pearl)oval(x+r*.54*sin(a),y+r*.54*cos(a),z,r*.17,r*.75,r*.15,i%2?0xbb608b:0xfdad9e,-a)
  }
  if(pearl)oval(x,y+.48*r,z+.52*r,.38*r,.38*r,.38*r,0xfff8ed)
 }
 shell(-152,7,249,48,true);shell(135,7,267,39,true);shell(304,7,86,44,true);
 for(let i=0;i<29;i++){
  const a=i*2.4,x=sin(a)*(150+5*i),z=176+118*cos(a);
  shell(x,1,z,8+i%7,false);
  if(i%5===0){
   oval(x+18,5,z,11,5,9,rust);
   for(const s of [-1,1]){
    oval(x+18+s*13,8,z+7,7,4,5,red,.5*s);
    for(let k=0;k<3;k++)oval(x+18+s*10,3,z-5+k*4,7,1,1,orange,.35*s)
   }
  }
 }
 part();
 for(const [x,y,z] of [[-107,13,176],[146,10,189],[-216,8,231],[273,6,168],[22,8,161],[-311,7,182]]){
  for(let j=0;j<26;j++){
   const a=j*2.4,r=5+j*.8,h=18+14*cos(j*7)**2,u=x+r*sin(a),v=z+r*cos(a);
   oval(u,y-7+h/2,v,3,h*.65,3,0x218c91,-.32*sin(a));
   oval(u+h*.16*sin(a),y-7+h,v,4,5,4,j%3?0x7dffde:0xe9ff9d)
  }
  oval(x,y-10,z,30,13,27,0x286777)
 }
 const lights=part();lights.material=skin.clone();
 lights.material.onBeforeCompile=shader=>{
  haze(shader);
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
   'totalEmissiveRadiance += diffuseColor.rgb * 1.65;')
 };
 recording=true;
 // Only the anchor's heavy ironwork is solid. Avoid snagging on shells.
 for(const [x,y,z,w,h,d] of [[220,85,110,12,101,12],[220,157,110,64,10,11],[220,23,110,90,24,12]]){
  obstacles.push({type:'rock',x:ottoX+x,y,z:ottoZ+z,w,h,d,ry:0,rz:0})
 }
 const puff=new T.BufferGeometry(),cloud=[];
 for(let i=0;i<310;i++)cloud.push(sin(i*45.2),cos(i*18.9),sin(i*3.8),i);
 puff.setAttribute('seed',new T.Float32BufferAttribute(cloud,4));
 puff.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(930),3));
 const mist=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{elapsed:{value:10}},
  vertexShader:`attribute vec4 seed;uniform float elapsed;varying float alpha;varying float star;
  void main(){
    float t=max(0.,elapsed-.003*seed.w);
    star=step(90.,seed.w);
    vec3 p=seed.xyz*(1.-exp(-t))*(40.+8.*t);
    p+=vec3(14.*sin(t+seed.w)*min(t,1.),t*9.,100.*(1.-exp(-2.*t)));
    vec4 v=modelViewMatrix*vec4(p,1.);
    alpha=smoothstep(0.,.38,t)*(1.-smoothstep(1.3,5.8,t))*smoothstep(0.,35.,-v.z);
    gl_Position=projectionMatrix*v;
    gl_PointSize=mix(48.+16.*t,2.+2.*sin(seed.w+t*7.),star)*520./max(1.,-v.z);
  }`,
  fragmentShader:`varying float alpha;varying float star;
  void main(){
    float f=1.-smoothstep(.03,.5,length(gl_PointCoord-.5));
    gl_FragColor=vec4(mix(vec3(.105,.028,.18),vec3(.87,.65,1.),star),alpha*f*mix(.43,.96,star));
  }`
 });
 const plume=new T.Points(puff,mist);
 plume.position.set(0,144,105);plume.frustumCulled=false;group.add(plume);
 let time=0,lastPose=0,since=30,armed=true;
 const face=V(ottoX,178,ottoZ+101),reach=V(),target=V(),look=V(),local=V();
 function relative(){
  return local.set(wrap(pos.x-ottoX),pos.y,wrap(pos.z-ottoZ))
 }
 function update(dt){
  time+=dt;since+=dt;
  const p=relative(),dist=Math.hypot(p.x,p.y-178,p.z-101);
  const near=clamp((385-dist)/220,0,1);
  look.set(clamp(p.x/135,-1,1),clamp((p.y-198)/105,-1,1),0).multiplyScalar(near);
  target.set(p.x-39,p.y-147,p.z-242).clampLength(0,78).multiplyScalar(near);
  reach.lerp(target,1-exp(-dt*1.5));
  const open=clamp(1.2+1.3*cos(.32*time),0,1);
  // Far across the reef, update the deforming meshes at a lower rate.
  if(dt===0||dist<710||time-lastPose>.10){
   for(const arm of arms)arm.animate(time,reach,open);
   lastPose=time
  }
  mantle.scale.set(1+.036*sin(time*1.6),1+.056*sin(time*1.6),1+.035*sin(time*1.6));
  pupils.forEach((eye,i)=>eye.position.set((i?56:-56)+look.x*7,202+look.y*9,121-3*look.lengthSq()));
  if(dist>210)armed=true;
  if(playing&&!crash){
   creatureSound(face,flightAudio.otto);
   if(armed&&since>16&&dist<116&&p.z>105){
    since=0;armed=false;creatureSound(face,flightAudio.ink)
   }
  }
  mist.uniforms.elapsed.value=since
 }
 const mantleIndex=group.children.indexOf(mantle),eyeIndices=pupils.map(eye=>group.children.indexOf(eye));
 function place(copy){
  copy.children[mantleIndex].scale.copy(mantle.scale);
  for(let i=0;i<2;i++)copy.children[eyeIndices[i]].position.copy(pupils[i].position);
  copy.children[copy.children.length-1].visible=since<7
 }
 function hit(){
  const p=relative();
  if(Math.abs(p.x)>410||p.y>390||p.z< -160||p.z>405)return false;
  if((p.x/105)**2+((p.y-165)/77)**2+((p.z-23)/86)**2<1)return true;
  const dy=p.y-249,dz=p.z+31,c=cos(.28),s=sin(.28);
  if((p.x/(89*mantle.scale.x))**2+((dy*c-dz*s)/(108*mantle.scale.y))**2+((dy*s+dz*c)/(86*mantle.scale.z))**2<1)return true;
  for(const side of [-1,1])if((p.x-side*56)**2+(p.y-201)**2+(p.z-88)**2<32**2)return true;
  for(const arm of arms)for(let k=0;k<N;k++){
   const a=arm.line[k],b=arm.line[k+1],r=arm.radius[k];
   const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
   const x=p.x-a.x,y=p.y-a.y,z=p.z-a.z;
   const t=clamp((x*dx+y*dy+z*dz)/max(.001,dx*dx+dy*dy+dz*dz),0,1);
   if((x-t*dx)**2+(y-t*dy)**2+(z-t*dz)**2<(r+.4)**2)return true
  }
  return false
 }
 update(0);
 return {update,place,hit}
}
