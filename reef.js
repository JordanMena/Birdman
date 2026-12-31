// Rooted gardens share a handful of silhouettes. Only the limestone is solid,
// so the pilot can brush straight through the branches and sponge mouths.
function buildReef(root){
 const tau=PI*2,rand=(a,b)=>a+(b-a)*random(),pick=a=>a[Math.floor(random()*a.length)];
 const models=[],batches=new Map(),pose=new T.Object3D();
 const tissue=mat.clone();
 tissue.onBeforeCompile=shader=>{
  haze(shader);
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
   'totalEmissiveRadiance += diffuseColor.rgb * 0.32;')
 };
 function model(){
  const m=finish();models.push(m.geometry);return models.length-1
 }
 function plant(id,x,y,z,s,yaw=rand(0,tau),lean=0){
  pose.position.set(x,y,z);pose.rotation.set(0,yaw,lean,'YXZ');
  pose.scale.set(s,s*rand(.84,1.18),s);pose.updateMatrix();
  const key=[id,Math.floor((x+1200)/600),Math.floor((z+1200)/600)].join('/');
  if(!batches.has(key))batches.set(key,{id,poses:[]});
  batches.get(key).poses.push(pose.matrix.clone())
 }
 // Connect successive contours. Varying the radii produces both fluted
 // sponge walls and the rippled, pale edges of the table corals.
 function ring(x,y,z,r,n,c,wave=0,ratio=1){
  return Array.from({length:n},(_,i)=>{
   const a=tau*i/n,b=r*(1+wave*sin(5*a+.3));
   return [x+b*cos(a),y+r*wave*cos(3*a),z+b*ratio*sin(a),c]
  })
 }
 function join(a,b){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length;
   point(...a[i]);point(...b[i]);point(...b[j]);
   point(...a[i]);point(...b[j]);point(...a[j])
  }
 }
 function antlers(base,body,tip,fan){
  const colors=[C(base),C(body),C(body).lerp(C(tip),.21),C(tip)];
  function fork(x,y,z,a,h,r,k){
   const u=x+h*sin(a),v=y+h*cos(a),w=z+rand(-1,1)*h*(fan?.12:.54);
   const end=ring(u,v,w,r*(k===2?.36:.69),5,colors[k+1]);
   join(ring(x,y-r*.35,z,r,5,colors[k]),end);
   if(k<2){
    for(const sign of [-1,1])fork(u,v,w,.68*a+sign*rand(.28,.87),h*rand(.59,.86),r*.68,k+1)
   }else{
    const bud=ring(u,v+r*.51,w,r*.59,5,colors[3]);
    join(end,bud);join(bud,ring(u,v+r*1.21,w,0,5,colors[3]))
   }
  }
  for(let i=-2;i<=2;i++)fork(0,0,0,i*.52,rand(.39,.55),.076,0);
  return model()
 }
 const pink=antlers(0x7e174a,0xff4257,0xffda97,true);
 const frost=antlers(0x16318d,0x2688e6,0x85fff3,false);
 function tubes(body,lip){
  for(let i=0;i<5;i++){
   const a=i*2.4,r=i?rand(.10,.155):.21,h=i?rand(.46,.88):1.08;
   const x=i?.42*cos(a):0,z=i?.42*sin(a):0;
   let last;
   for(const [t,b,c] of [[0,.68,0x41164b],[.67,1.08,body],[.94,.94,body],[1,1,lip],[.99,.72,lip],[.79,.6,0x411445],[.51,0,0x110d31]]){
    const next=ring(x*(.55+t*.55),h*t,z*(.55+t*.55),r*b,9,C(c),.055);
    if(last)join(last,next);last=next
   }
  }
  return model()
 }
 const lilac=tubes(0x9930c8,0xff9aff),honey=tubes(0xed581b,0xffe376);
 function plates(body,edge){
  for(let i=0;i<4;i++){
   const a=i*2.4,r=.65-i*.083,y=.17+i*.17,x=.26*cos(a),z=.26*sin(a);
   let last;
   for(const [h,b,c] of [[-.36,0,0x281340],[-.05,1,body],[.01,1,edge],[.04,.86,body],[-.04,0,body]]){
    const next=ring(x,y+h,z,r*b,18,C(c),.105,.81);
    if(last)join(last,next);last=next
   }
  }
  return model()
 }
 const jade=plates(0x03ad91,0x9effc4),rose=plates(0xe13273,0xffada1);
 for(let i=0;i<15;i++){
  const a=i*2.4,h=rand(.48,1),s=rand(.25,.73);
  let last;
  for(let j=0;j<=4;j++){
   const t=j/4,b=.08*sin(.53+2.61*t),x=s*t*cos(a)+.11*sin(6*t),z=s*t*sin(a);
   const c=C(0x064657).lerp(C(i%3?0x22e5ac:0xbeff76),t*t);
   const next=[-1,1].map(k=>[x+k*b*sin(a),t*h,z-k*b*cos(a),c]);
   if(last){
    point(...last[0]);point(...last[1]);point(...next[0]);
    point(...next[0]);point(...last[1]);point(...next[1])
   }
   last=next
  }
 }
 const grass=model(),species=[pink,frost,jade,rose,honey,lilac,grass,pink,frost];
 const stone=[0x235165,0x293757,0x193c54,0x324566],crust=[0x256668,0x235877,0x435380];
 function rock(x,y,z,r,h,d,palette=stone){
  solid('rock',x,y,z,r,h,d,pick(palette))
 }
 function garden(x,y,z,r,kind=pick(species),yaw=rand(0,tau)){
  // A shelf with one dominant colony and smaller recruits at its margins.
  rock(x,y,z,r,r*.32,r*.91,crust);
  plant(kind,x,y+r*.24,z,r*rand(.93,1.53)*(kind===pink||kind===frost?1.38:1),yaw);
  const accent=pick(species);
  for(let i=0;i<6;i++){
   const a=i*tau/6+yaw;
   plant(i%2?accent:pick([grass,jade,grass,honey]),x+r*.65*cos(a),y+r*.14,z+r*.58*sin(a),r*rand(.32,.69),-a,-.34)
  }
 }
 function pillar(x,z,r,h){
  rock(x,0,z,r*1.36,h*.56,r*1.31);
  rock(x,h*.46,z,r,h*.53,r*.93);
  rock(x,h*.8,z,r*.89,h*.24,r*.92,crust);
  garden(x,h,r*.1+z,r*.68);
  const phase=rand(0,tau);
  for(let i=0;i<8;i++){
   const a=phase+i*2.4,t=.11+i*.105,b=r*(t<.4?1.19:.89);
   const u=x+b*cos(a),v=z+b*sin(a),s=r*rand(.34,.59);
   // Embed each shelf support in the pillar, even on its tapered shoulders.
   rock(u-.16*r*cos(a),h*t-s*.55,v-.16*r*sin(a),s*1.3,s*.86,s*1.3);
   garden(u,h*t,v,s,pick(species),-a+PI/2)
  }
 }
 function arch(x,z,r,h,angle){
  const dx=cos(angle),dz=sin(angle);
  for(let k of [-1,1])pillar(x+k*dx*r,z+k*dz*r,r*.39,h*rand(.86,1.06));
  for(let i=-3;i<=3;i++){
   const t=i/4,u=x+dx*t*r,v=z+dz*t*r,y=h*(1-.24*t*t);
   rock(u,y,v,r*.41,r*.29,r*.38);
   garden(u,y+r*.21,v,r*rand(.18,.31));
   for(const sign of [-1,1]){
    const a=u+sign*dz*r*.31,b=v-sign*dx*r*.31;
    garden(a,y,b,r*.18,pick([jade,rose,pink,lilac]),-angle);
    plant(grass,a,y-r*.025,b,r*(.18+.105*sin(i*7+sign)),-angle,PI+.36*sin(3*i+sign))
   }
  }
 }
 // The high gate frames the jellyfish. Lower gates cross the other
 // channels at different headings and can be approached from either end.
 arch(0,-225,233,427,0);
 arch(635,245,204,249,.74);
 arch(-604,535,256,320,-.48);
 arch(-620,-780,196,197,1.2);
 arch(276,898,177,179,.08);
 for(const p of [
  [-266,10,109,219],[247,-15,90,153],[-370,-442,118,249],[362,-408,103,343],
  [-235,-702,85,135],[295,-732,90,163],[64,-946,142,285],[-120,-1040,79,104],
  [345,-1085,99,240],[940,-1090,109,277],[960,-587,86,147],[886,-216,109,385],
  [705,-135,86,178],[932,27,71,116],[901,640,118,295],[726,725,86,124],
  [417,432,87,138],[263,355,118,283],[58,444,91,171],[-146,404,75,92],
  [-350,168,136,317],[-538,40,89,151],[-811,-120,116,299],[-933,-348,107,173],
  [-977,265,78,128],[-893,826,88,186],[-703,959,130,356],[-469,985,80,165],
  [-127,860,94,231],[1058,1029,86,153]
 ])pillar(...p);
 // Patchy nurseries on the sand, with clear water above them.
 for(let i=0;i<108;i++){
  const x=rand(-1140,1140),z=rand(-1140,1140),r=rand(16,46);
  garden(x,0,z,r);
  for(let j=0;j<6;j++)plant(grass,x+rand(-2,2)*r,-1,z+rand(-2,2)*r,rand(9,31))
 }
 // Broken horseshoe of limestone behind the den.
 for(const side of [-1,1]){
  pillar(ottoX+side*186,ottoZ-124,84,205);
  for(let j=0;j<4;j++)garden(ottoX+side*(133+52*j),5,ottoZ+10+j*28,38)
 }
 rock(ottoX,0,ottoZ,163,97,147);
 rock(ottoX,10,ottoZ-144,190,195,86);
 root.add(finish());
 for(const {id,poses} of batches.values()){
  const mesh=new T.InstancedMesh(models[id],tissue,poses.length);
  poses.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
  mesh.name="reefColony";mesh.computeBoundingBox();
  root.add(mesh)
 }
}

// All tile copies share the same flexible meshes and one clock.
let jellySchool=[],jellyTime=0;
const jellySteps=32,jellySides=7;
function moonveilReef(){
 const root=new T.Group();
 jellyTime=0;
 recording=false;
 jellySchool=[
  [-25,426,-578,99,0xff356b,0xffdf99],
  [141,266,-480,58,0x9744ff,0xffb6ff],
  [-120,176,-352,52,0x04cdd6,0xbaffda]
 ].map(([x,y,z,r,color,light],i)=>{
  const group=new T.Group(),body=C(color),pearl=C(light);
  group.name='jelly';group.userData.index=i;
  // The crown flares into a scalloped skirt with a bright inner lining.
  let last;
  for(const [radius,height,tint,wave] of [
   [0,.81,pearl,0],[.32,.77,body.clone().lerp(pearl,.45),0],
   [.62,.64,body,0],[.84,.43,body,0],[.96,.18,body.clone().multiplyScalar(.68),0],
   [1,-.09,body,0],[1.02,-.15,pearl,.025],[.99,-.19,C(0xffffff),.035],
   [1.04,-.30,body,.077],[1.025,-.33,pearl,.077],[.8,-.23,body,.04],
   [.51,-.36,pearl,.015],[0,-.46,C(0xfff4ed),0]
  ]){
   const row=[];
   for(let j=0;j<96;j++){
    const a=j*PI/48,f=cos(12*a),d=radius*(1+.014*f);
    row.push([d*sin(a),height+wave*f,d*cos(a),tint.clone().multiplyScalar(.91+.09*f)])
   }
   if(last)for(let j=0;j<96;j++){
    const k=(j+1)%96;
    point(...last[j]);point(...row[j]);point(...row[k]);
    point(...last[j]);point(...row[k]);point(...last[k])
   }
   last=row
  }
  for(let j=0;j<12;j++){
   const a=j*PI/6;
   for(const [d,h,s] of [[.31,.766,.049],[.46,.706,.032],[.59,.65,.022],[.91,.31,.033]]){
    solid('rock',d*sin(a),h,d*cos(a),s,s,s,light)
   }
   solid('rock',.99*sin(a),-.248,.99*cos(a),.054,.064,.054,light)
  }
  for(const sign of [-1,1]){
   solid('rock',sign*.31,.114,.927,.084,.132,.078,0x14132f);
   solid('rock',sign*.31-.018,.16,.994,.024,.032,.021,0xffffff);
   solid('rock',sign*.46,-.018,.89,.08,.03,.031,light)
  }
  const bell=finish(),glow=mat.clone();
  glow.onBeforeCompile=shader=>{
   haze(shader);
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
    'totalEmissiveRadiance += diffuseColor.rgb * .93;')
  };
  bell.material=glow;
  group.add(bell);
  // A camera-facing halo, depth tested so the reef still eclipses it.
  const halo=new T.Mesh(new T.PlaneGeometry(4.6,4.6),new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{tint:{value:body},power:{value:1}},
   vertexShader:`varying vec2 p;varying float fade;
    void main(){
     p=position.xy;
     vec4 center=modelViewMatrix[3];
     float r=length(modelViewMatrix[0].xyz);
     fade=(1.-smoothstep(165.,960.,length(modelMatrix[3].xz-cameraPosition.xz)))*smoothstep(.5,1.7,-center.z/r);
     gl_Position=projectionMatrix*(center+vec4(p*r,0.,0.));
    }`,
   fragmentShader:`varying vec2 p;varying float fade;uniform vec3 tint;uniform float power;
    void main(){
     float d=length(p*vec2(1.,1.14));
     gl_FragColor=vec4(tint,power*fade*(1.-smoothstep(.55,2.29,d)));
    }`
  }));
  group.add(halo);
  const geo=new T.BufferGeometry(),index=[],colors=[];
  for(let j=0;j<8;j++)for(let k=0;k<=jellySteps;k++){
   const t=k/jellySteps;
   const c=body.clone().lerp(pearl,t**5+.42*(1-t)**6).multiplyScalar(.54+.36*cos(13*t+j)**8+.65*t**5);
   for(let n=0;n<jellySides;n++){
    const a=colors.length/3,b=a+(n===jellySides-1?1-jellySides:1);
    if(k<jellySteps)index.push(a,a+jellySides,b,b,a+jellySides,b+jellySides);
    colors.push(c.r,c.g,c.b)
   }
  }
  geo.setIndex(index);
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const vertices=new T.BufferAttribute(new Float32Array(colors.length),3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',vertices);
  geo.boundingSphere=new T.Sphere(V(0,-1.3,0),2);
  group.add(new T.Mesh(geo,glow));
  root.add(group);
  return {x,y,z,r,geo,vertices,halo,lengths:new Float32Array(8),spines:new Float32Array(8*(jellySteps+1)*3)}
 });
 recording=true;
 buildReef(root);
 otto=buildOtto(root);
 shoals=buildShoals(root);
 advanceJellies(0);
 return root
}
function advanceJellies(dt){
 jellyTime+=dt;
 jellySchool.forEach((fish,i)=>{
  const {r,geo,vertices,halo,spines}=fish;
  const phase=jellyTime*(.91+i*.13)+i*2.1,pulse=sin(phase*2);
  fish.cy=fish.y+r*(.215*sin(phase)+.032*pulse);
  fish.width=r*(1+.046*pulse);
  fish.height=r*(1-.048*pulse);
  halo.material.uniforms.power.value=.33+.065*pulse;
  let v=0,m=0;
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   fish.lengths[j]=1.79+.21*cos(j*2.4)+.05*sin(phase+j);
   for(let k=0;k<=jellySteps;k++){
    const t=k/jellySteps,w=phase*1.9-t*9+j*.73;
    const d=.74+.096*sin(w)*t+.04*cos(phase*2-5*t);
    const x=d*cos(a)+t*(.116*sin(w)+.092*sin(phase-t*4));
    const y=-.21-t*fish.lengths[j];
    const z=d*sin(a)+t*.144*cos(w*.86);
    const s=k===jellySteps?0:.061-.041*t+.031*t**18+.009*sin(19*t-phase*3);
    spines[m++]=x;spines[m++]=z;spines[m++]=s;
    for(let n=0;n<jellySides;n++){
     const angle=n*2*PI/jellySides;
     vertices.setXYZ(v++,x+s*cos(angle),y,z+s*sin(angle))
    }
   }
  }
  vertices.needsUpdate=true;
  geo.computeVertexNormals()
 })
}
function placeJelly(group){
 const f=jellySchool[group.userData.index];
 group.position.set(f.x,f.cy,f.z);
 group.scale.set(f.width,f.height,f.width)
}
function hitsJelly(){
 for(const f of jellySchool){
  const x=wrap(pos.x-f.x)/f.width,z=wrap(pos.z-f.z)/f.width,y=(pos.y-f.cy)/f.height;
  if(Math.abs(x)>1.1||Math.abs(z)>1.1||y>.82||y< -2.3)continue;
  const d=x*x+z*z;
  if(y>=-.31 ? d+(max(0,y)/.81)**2<1 : y>=-.46&&d<.36)return true;
  if(y>-.21)continue;
  const p=f.spines;
  for(let j=0;j<8;j++){
   const step=(-y-.21)*jellySteps/f.lengths[j];
   if(step>=jellySteps)continue;
   const k=Math.floor(step),m=3*(j*(jellySteps+1)+k),t=step-k;
   const u=x-p[m]-t*(p[m+3]-p[m]),v=z-p[m+1]-t*(p[m+4]-p[m+1]);
   if(u*u+v*v<(p[m+2]+.4/f.width)**2)return true
  }
 }
 return false
}
