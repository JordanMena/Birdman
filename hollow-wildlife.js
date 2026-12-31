// Small, non-colliding wildlife. Draw the nearest copy of each animal across
// map seams, sharing geometry and animation batches across the entire Hollow.
let hollowWildlife;
function createHollowWildlife(){
 const group=new T.Group(),batches=[],sides=[-1,1],ink=0x211936,ivory=0xfff4c8;
 const bugPaths=[],flyPaths=[],ponds=[];
 let state=2159;
 const random01=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
 function batch(count,material=mat){
  const m=new T.InstancedMesh(finish().geometry,material,count);
  m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  batches.push(m);group.add(m);return m
 }
 const oval=(...args)=>solid('rock',...args);
 // Use dry, relatively gentle patches clear of stems and other scenery.
 function open(x,y,z){
  return !hitsParts(nearbyParts(x,z),x,y,z)&&
   !(Math.abs(wrap(x-snailLog.x))<265&&Math.abs(wrap(z-snailLog.z))<104)
 }
 function meadow(i,j,grounded){
  for(let attempt=0;attempt<24;attempt++){
   const x=-1200+(i+.12+.76*random01())*200,z=-1200+(j+.12+.76*random01())*200;
   const phase=random01()*2*PI,r=grounded?9+random01()*7:20+random01()*16;
   let clear=true;
   for(let k=0;k<24;k++){
    const a=k*PI/12,u=wrap(x+r*sin(a)),v=wrap(z+r*.68*cos(a)),h=terrain(u,v);
    if(grounded&&(h<4||Math.abs(terrain(u+3,v)-terrain(u-3,v))>2||
      Math.abs(terrain(u,v+3)-terrain(u,v-3))>2)||!open(u,h+(grounded?2:12),v)){
     clear=false;break
    }
   }
   if(clear){
    (grounded?bugPaths:flyPaths).push({x,z,r,phase});
    return
   }
  }
 }
 for(let i=0;i<12;i++)for(let j=0;j<12;j++){
  meadow(i,j,true);meadow(i,j,false)
 }
 // Follow the two stream centrelines. Reject shoals under any pad rim.
 for(const branch of [0,1200])for(let j=0;j<12;j++){
  for(const shift of [0,34,-34,65,-65]){
   const z=-1100+200*j+shift;
   const x=wrap(branch-.43*1200/PI*sin(z*PI/600));
   const phase=random01()*2*PI,pads=[];
   for(let k=0;k<4;k++){
    const a=phase+k*PI/2,r=k===3?32:25;
    pads.push({x:x+r*sin(a),z:z+r*cos(a),a})
   }
   if(pads.some(p=>{
    for(let k=0;k<12;k++)if(terrain(p.x+16*sin(k*PI/6),p.z+16*cos(k*PI/6))>0)return true;
    return false
   }))continue;
   ponds.push({x,z,pads,offset:random01()*12,pace:2.9+random01()});
   flyPaths.push({x,z,r:32,phase});
   break
  }
 }
 // Scarlet wing covers, black spots, ivory cheeks and alternating tripods.
 oval(0,1.29,0,2.73,1.16,3.5,ink);
 oval(0,1.63,2.74,1.87,1.25,1.56,ink);
 for(const s of sides){
  oval(s*1.04,2.06,-.42,1.84,1.85,3.12,0xeb2927);
  oval(s*1.54,2.19,2.46,.48,.54,.71,ivory);
  oval(s*.74,1.98,4.03,.27,.27,.22,ivory);
  for(const [x,y,z] of [[1.1,3.68,.53],[2.37,3,-.57],[1.28,3.36,-2.02]])
   oval(s*x,y,z,.56,.38,.59,ink,-s*.54);
  solid('tube',s*.96,2.72,3.79,.105,2.25,.105,ink,-s*.43,-.55*s);
  oval(s*1.37,3.68,4.04,.24,.24,.24,ink)
 }
 oval(0,3.12,-.4,.17,.42,2.18,ink);
 const bugs=batch(bugPaths.length),legs=[];
 for(const s of sides){
  for(let i=-1;i<=1;i++){
   const sign=i===0?s:-s;
   oval(sign*2.53,.92,i*1.8,1.18,.23,.27,ink,-sign*.48,-sign*i*.49);
   oval(sign*3.42,.36,i*2.24,.53,.25,.27,ink)
  }
  legs.push(batch(bugPaths.length))
 }
 // A narrow segmented abdomen and two pairs of glassy wings.
 oval(0,0,0,1.11,1.1,2.18,0x126d82);
 for(let j=0;j<8;j++){
  const r=.6-j*.034;
  oval(0,.03*j,-2.05-j*1.03,r,r,.83,j%2?0x20e3e9:0x2153b2)
 }
 for(const s of sides){
  oval(s*.75,.17,1.86,.82,.89,.86,0x18e5b9);
  oval(s*.9,.26,2.31,.52,.58,.55,ink);
  oval(s*.92,.51,2.7,.18,.21,.17,ivory)
 }
 const flies=batch(flyPaths.length),wings=[];
 const silk=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.72,depthWrite:false,side:T.DoubleSide});
 for(const s of sides){
  for(const front of sides){
   const a=front>0?.19:-.34;
   oval(s*4.62,.18,front*.6+4.62*sin(a),4.96,.15,1.08,front>0?0xadf9ff:0x8dceff,0,-s*a);
   oval(s*4.73,.29,front*.6+4.73*sin(a),4.56,.09,.095,0xffffff,0,-s*a);
   oval(s*8.12,.24,front*.6+8.12*sin(a),.53,.17,.45,0x3c62ae)
  }
  wings.push(batch(flyPaths.length,silk))
 }
 // Notched discs with radial veins and a pink water lily on the fourth pad.
 for(let j=1;j<24;j++){
  const edge=(k,r,h)=>[r*sin(k*PI/12),h,r*cos(k*PI/12)];
  const a=edge(j,13,.51),b=edge(j+1,13,.51);
  const tint=C(j%3===0?0x71b744:0x55a839);
  for(const p of [[0,.34,0],a,b])point(...p,tint);
  hollowQuad(a,b,edge(j+1,13,-.16),edge(j,13,-.16),0x237148)
 }
 const pads=batch(ponds.length*4);
 for(let j=0;j<10;j++){
  const a=j*PI/5;
  for(const [r,h,l,angle,c] of [[3,1.35,3.7,.26,0xf36991],[2,2.44,3,.81,0xffb1ca]])
   oval(r*cos(a),h,r*sin(a),l,.93,1.64,c,angle,-a)
 }
 oval(0,3.53,0,1.8,1.44,1.8,0xffba28);
 const flowers=batch(ponds.length);
 // Local forward is +Z. Feet fold against the haunches between jumps.
 oval(0,2,-.54,3.2,2.31,3.73,0x67b725);
 oval(0,1.69,1.34,3.43,1.88,2.4,0xffe897);
 oval(0,2.94,1.83,3.86,1.9,2.56,0x86d62d);
 oval(0,2.42,4,.99,.14,.28,0x275532);
 for(const s of sides){
  oval(s*2.21,4.32,2.38,1.38,1.55,1.36,0x78ca20);
  oval(s*2.26,4.48,3.23,1.15,1.23,.74,ivory);
  oval(s*2.26,4.48,3.77,.83,.88,.43,ink);
  oval(s*2.06,4.87,4.1,.28,.28,.19,0xffffff);
  oval(s*2.92,2.83,3.14,.55,.3,.45,0xff957a);
  oval(s*2.74,1.7,-1.85,1.65,1.67,2.23,0x479b31);
  oval(s*2.2,.99,1.85,.56,1.29,.67,0x75bf28,s*.34);
  for(let j=-1;j<=1;j++)oval(s*2.65+j*.47,.18,2.7,.28,.22,.77,0xebae30,0,j*.26)
 }
 const frogs=batch(ponds.length);
 // Pivot each shin at the outside of its haunch as the legs unfold.
 oval(0,.54,1.48,1.05,.61,2.07,0x62b72d);
 for(let j=-1;j<=1;j++)oval(j*.58,.25,3.36,.36,.26,1,0xffae27,0,-.26*j);
 const feet=batch(ponds.length*2);
 const ripple=new T.MeshBasicMaterial({color:0xc9fff6,side:T.DoubleSide,transparent:true,opacity:.46,depthWrite:false});
 const ring=new T.InstancedMesh(new T.RingGeometry(.968,1,42),ripple,ponds.length);
 ring.frustumCulled=false;batches.push(ring);group.add(ring);
 const pose=new T.Object3D(),part=new T.Matrix4(),up=V(0,1,0),normal=V(),heading=new T.Quaternion();
 function put(mesh,matrix=pose.matrix){mesh.setMatrixAt(mesh.count++,matrix)}
 function place(x,y,z,yaw){
  pose.position.set(pos.x+wrap(x-pos.x),y,pos.z+wrap(z-pos.z));
  pose.rotation.set(0,yaw,0);pose.scale.setScalar(1)
 }
 function nearby(x,z,range){
  return wrap(x-pos.x)**2+wrap(z-pos.z)**2+pos.y**2<range*range
 }
 group.bugPaths=bugPaths;group.flyPaths=flyPaths;group.ponds=ponds;
 group.update=t=>{
  for(const m of batches)m.count=0;
  for(const {x,z,r,phase} of bugPaths){
   if(!nearby(x,z,365))continue;
   const a=phase+t*.24+.17*sin(t+phase),u=wrap(x+r*sin(a)),v=wrap(z+r*.68*cos(a));
   place(u,terrain(u,v),v,0);
   normal.set(terrain(u-2,v)-terrain(u+2,v),4,terrain(u,v-2)-terrain(u,v+2)).normalize();
   pose.quaternion.setFromUnitVectors(up,normal).multiply(heading.setFromAxisAngle(up,Math.atan2(cos(a),-.68*sin(a))));
   pose.scale.setScalar(.86);pose.updateMatrix();put(bugs);
   for(let j=0;j<2;j++){
    const step=9*t+phase+j*PI;
    put(legs[j],part.makeTranslation(0,.34*max(0,sin(step)),.36*cos(step)).premultiply(pose.matrix))
   }
  }
  for(const {x,z,r,phase} of flyPaths){
   if(!nearby(x,z,480))continue;
   const a=phase+.59*t+.46*sin(phase+t),u=wrap(x+r*sin(a)),v=wrap(z+r*.68*cos(a));
   place(u,terrain(u,v)+14+4*sin(2.13*t+phase),v,Math.atan2(cos(a),-.68*sin(a)));
   pose.rotation.order='YXZ';pose.rotation.z=.26*sin(a);pose.rotation.x=.11*cos(t+phase);
   pose.scale.setScalar(.68);pose.updateMatrix();put(flies);
   for(let j=0;j<2;j++)put(wings[j],part.makeRotationZ((j?1:-1)*(.18+.52*sin(57*t+phase))).premultiply(pose.matrix))
  }
  for(const pond of ponds){
   if(!nearby(pond.x,pond.z,690))continue;
   const cycle=(t+pond.offset)/pond.pace,step=Math.floor(cycle),i=(step%3+3)%3;
   const from=pond.pads[i],to=pond.pads[(i+1)%3],next=pond.pads[(i+2)%3];
   const elapsed=(cycle-step)*pond.pace,jump=min(1,elapsed/.98),arc=4*jump*(1-jump);
   for(const [j,p] of pond.pads.entries()){
    place(p.x,0,p.z,p.a);pose.updateMatrix();put(pads);if(j===3)put(flowers)
   }
   const yaw=Math.atan2(to.x-from.x,to.z-from.z),turn=Math.atan2(next.x-to.x,next.z-to.z)-yaw;
   place(from.x+(to.x-from.x)*jump,.42+arc*13,from.z+(to.z-from.z)*jump,
    yaw+Math.atan2(sin(turn),cos(turn))*smooth((elapsed-1.45)/.66));
   pose.rotation.order='YXZ';pose.rotation.x=(jump-.5)*1.7*arc;
   pose.scale.y=1+.14*arc-.22*exp(-(((elapsed-1.04)*10)**2))-.17*smooth((elapsed-pond.pace+.3)/.28);
   pose.updateMatrix();put(frogs);
   for(const s of sides){
    part.makeRotationY(s*arc*2.94).setPosition(s*3,.48*arc,-3.2);
    put(feet,part.premultiply(pose.matrix))
   }
   if(elapsed>.98&&elapsed<2.27){
    const r=12+11*(elapsed-.98);
    place(to.x,.18,to.z,0);pose.rotation.x=-PI/2;pose.scale.setScalar(r);pose.updateMatrix();put(ring)
   }
  }
  for(const m of batches)if(m.count)m.instanceMatrix.needsUpdate=true
 };
 return group
}
