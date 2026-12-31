// Each school has one animated mesh. Local +X points towards the nose.
let shoals;
function reefFish(kind,count,clock){
 const idol=kind===1,tang=kind===0;
 const navy=0x090f32,gold=0xffcf18,white=0xfff9dc,blue=0x1456ff,pink=0xff3782;
 const h=idol?.75:tang?.53:.36,w=idol?.19:.255;
 const verts=[],colors=[],flex=[];
 function vertex(p,c,mask=0){
  verts.push(...p);colors.push(c.r,c.g,c.b);flex.push(mask)
 }
 function face(a,b,c,col,mask=0){
  const paint=C(col);
  vertex(a,paint,mask);vertex(b,paint,mask);vertex(c,paint,mask)
 }
 function fan(center,rim,a,b,mask=0){
  for(let i=1;i<rim.length;i++){
   vertex(center,C(a),mask);vertex(rim[i-1],C(b),mask);vertex(rim[i],C(b),mask)
  }
 }
 function paint(x,y){
  if(idol){
   if(x<-.58||x>-.32&&x<.03||x>.43&&x<.72)return navy;
   return x>.72||x>.03&&x<.34?gold:white
  }
  if(tang){
   const spot=((x+.26)/.31)**2+((y-.02)/.24)**2;
   if(spot<1)return 0x168aff;
   if(y>.25&&x<.54||x<-.04&&y>-.36||x<-.55)return navy;
   return y<-.62?0x28bfff:blue
  }
  return y>.44?0xff6830:y<-.55?0xffbe58:pink
 }
 function body(i,j){
  const a=i*PI/32,b=j*PI/14,x=cos(a),d=sin(a),y=d*cos(b);
  return [(idol?x+(.13*y-.2*y*y)*(1-x*x):x)*.88,y*h,w*d*sin(b)]
 }
 for(let i=0;i<32;i++)for(let j=0;j<28;j++){
  const a=body(i,j),b=body(i+1,j),c=body(i+1,j+1),d=body(i,j+1);
  const col=paint(idol?cos((i+.5)*PI/32):(a[0]+c[0])/1.76,(a[1]+c[1])/(2*h));
  face(a,b,c,col);face(a,c,d,col)
 }
 // Forked caudal fin and a distinct profile for each dorsal fin.
 const tail=idol?navy:tang?gold:0xff6839;
 fan([-.71,0,0],[[-.73,.125,0],[-1.4,.43,0],[-1.26,.12,0],[-1.22,0,0],[-1.26,-.12,0],[-1.4,-.43,0],[-.73,-.125,0]],tail,idol?white:tang?0xffef42:0xff3f92);
 if(idol){
  fan([0,.44,0],[[.44,.54,0],[.22,.99,0],[-.18,.84,0],[-.7,.46,0]],gold,white);
  const ribbon=(t,s)=>[.22-2.12*t,.9+.47*sin(PI*t*.9)+s*(.095-.084*t),0];
  for(let k=0;k<20;k++){
   const t=k/20,q=(k+1)/20;
   face(ribbon(t,1),ribbon(t,-1),ribbon(q,1),white,2);
   face(ribbon(q,1),ribbon(t,-1),ribbon(q,-1),white,2)
  }
 }else fan([0,h*.58,0],[[.55,h*.7,0],[.18,h*1.32,0],[-.48,h*1.24,0],[-.85,h*.39,0]],tang?navy:pink,tang?0x209aff:0xff9950);
 fan([0,-h*.52,0],[[.38,-h*.66,0],[-.53,-h*1.29,0],[-.84,-.12,0]],idol?navy:tang?blue:pink,idol?gold:tang?0x41c7ff:0xff875a);
 for(const s of [-1,1]){
  if(idol)face([.67,.2,.088*s],[1.15,-.18,.03*s],[.67,-.32,.088*s],white);
  const fin=[[.23,.05,.23*s],[-.31,.02,.55*s],[-.39,-.17,.54*s],[-.13,-.25,.38*s],[.17,-.1,.23*s]];
  fan([.15,-.03,.2*s],fin,idol?white:tang?blue:0xff8345,idol?gold:tang?gold:0xffce72,1);
  for(const [x,y,z,r,col] of [[.539,.105,w*.81,.128,white],[.55,.105,w*.89,.098,navy],[.58,.144,w*.96,.032,white]]){
   const rim=[];
   for(let j=0;j<=12;j++)rim.push([x+r*cos(j*PI/6),y+r*sin(j*PI/6),s*(z-.12*r*cos(j*PI/6))]);
   fan([x,y,(z+.014)*s],rim,col,col)
  }
 }
 const geo=new T.BufferGeometry();
 for(const [name,data,n] of [['position',verts,3],['color',colors,3],['flex',flex,1]])
  geo.setAttribute(name,new T.Float32BufferAttribute(data,n));
 geo.computeVertexNormals();
 geo.setAttribute('beat',new T.InstancedBufferAttribute(Float32Array.from({length:count},(_,i)=>i*2.4),1));
 const tissue=mat.clone();
 tissue.onBeforeCompile=shader=>{
  haze(shader);
  shader.uniforms.swimTime=clock;
  shader.vertexShader='uniform float swimTime;attribute float beat;attribute float flex;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float t=swimTime*(9.+1.6*sin(beat))+beat;
   if(flex>1.5){
    float u=max(0.,.22-position.x);
    transformed.z+=u*.125*sin(t*.42-3.*u);
    transformed.y+=u*.11*cos(t*.38-2.7*u);
   }else if(flex>.5){
    transformed.y+=max(0.,abs(position.z)-.23)*.59*sin(t*1.25);
   }else transformed.z+=.36*pow(max(0.,-position.x),1.55)*sin(t+position.x*2.4);
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
   'totalEmissiveRadiance += diffuseColor.rgb * .78;')
 };
 const mesh=new T.InstancedMesh(geo,tissue,count);
 mesh.name='shoal';mesh.userData.kind=kind;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 return mesh
}

function buildShoals(root){
 const clock={value:0},up=V(0,1,0),forward=V(),side=V(),vertical=V(),ahead=V(),p=V();
 const pose=new T.Object3D(),basis=new T.Matrix4(),avoid=V(),away=V(),nearest=V();
 function school(kind,count,length,speed,spread,rows,path){
  const mesh=reefFish(kind,count,clock);
  root.add(mesh);
  const curve=new T.CatmullRomCurve3(path.map(a=>V(...a)),true);
  const circuit=curve.getLength();
  const members=[];
  for(let i=0;i<count;i++){
   const size=length*(.87+.14*cos(i*1.7));
   const angle=i*2.4,r=spread*Math.sqrt((i%rows+.6)/rows);
   const offset=(i/count-.5)*length*2.95*count/rows;
   members.push({size,offset,x:r*sin(angle),y:r*cos(angle),push:V()});
   if(kind===2)mesh.setColorAt(i,C([0xff817e,0xffb546,0xffe6f5,0xb992ff][i%4]))
  }
  return {mesh,curve,circuit,members,speed,kind}
 }
 const schools=[
  school(0,46,11,43,54,7,[
   [-181,315,-435],[-274,351,-655],[-495,385,-739],[-725,365,-555],
   [-718,324,-310],[-541,382,-202],[-367,398,-398]
  ]),
  school(1,18,13,30,35,4,[
   [635,109,245],[526,183,349],[385,281,262],[294,280,36],
   [433,254,-113],[647,303,-117],[740,204,84]
  ]),
  school(2,72,7.6,34,46,9,[
   [257,431,225],[378,403,283],[375,443,434],[259,472,488],
   [144,427,433],[138,398,316]
  ])
 ];
 function update(dt){
  clock.value+=dt;
  const time=clock.value;
  let closest=Infinity;
  for(const {mesh,curve,circuit,members,speed,kind} of schools){
   const spread=.91+.19*sin(.54*time+kind*2);
   for(let i=0;i<members.length;i++){
    const f=members[i],w=time*.91+i*2.4;
    const distance=speed*time+f.offset+3.2*sin(w*.6);
    const u=(distance/circuit+1)%1;
    curve.getPointAt(u,p);
    curve.getPointAt((u+5/circuit)%1,ahead);
    forward.subVectors(ahead,p).normalize();
    side.crossVectors(forward,up).normalize();
    vertical.crossVectors(side,forward);
    curve.getPointAt((u+28/circuit)%1,ahead);
    const bank=clamp(ahead.sub(p).dot(side)*.085,-.32,.32);
    p.addScaledVector(side,f.x*spread+2*sin(w)).addScaledVector(vertical,f.y*spread+2*cos(w));
    // Split laterally on approach and ease back to the original station.
    away.set(wrap(p.x-pos.x),p.y-pos.y,wrap(p.z-pos.z));
    const d=away.length(),pressure=clamp((86-d)/57,0,1);
    avoid.copy(side).multiplyScalar(away.dot(side)>=0?1:-1)
     .addScaledVector(vertical,.68*sin(i*4.1)).normalize().multiplyScalar(pressure*39);
    f.push.lerp(avoid,1-exp(-dt*(pressure>0?7:1.9)));
    forward.addScaledVector(avoid.sub(f.push),.017).normalize();
    p.add(f.push);
    away.add(f.push);
    if(away.lengthSq()<24*24){
     if(away.lengthSq()<.01)away.copy(side);
     p.addScaledVector(away,24/away.length()-1)
    }
    if(d<closest){closest=d;nearest.copy(p)}
    side.crossVectors(forward,up).normalize();
    vertical.crossVectors(side,forward);
    pose.position.copy(p);
    pose.quaternion.setFromRotationMatrix(basis.makeBasis(forward,vertical,side));
    pose.rotateX(bank+.08*sin(w));
    pose.scale.setScalar(f.size);pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix)
   }
   mesh.instanceMatrix.needsUpdate=true;
   mesh.computeBoundingSphere();
   mesh.boundingSphere.radius+=12
  }
  if(playing)creatureSound(nearest,flightAudio.shoal,closest)
 }
 function place(copy){
  const {mesh}=schools[copy.userData.kind];
  copy.instanceMatrix=mesh.instanceMatrix;
  copy.boundingSphere=mesh.boundingSphere
 }
 update(0);
 return {update,place}
}
