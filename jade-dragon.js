// A single animated mesh is shared by the repeating landscape tiles.
// Build along local +X, with the nose in front and the tail trailing behind.
function jadeDragon(){
 const jade=0x09977d,deep=0x085462,mint=0x4be2ac,ink=0x182037;
 const gold=0xffb321,amber=0xe67519,ivory=0xffedb1,scarlet=0xc32723,fire=0xff5921;
 const oval=(...args)=>solid('rock',...args);
 // Tapered sweeps for the branching antlers, curls, tufts and talons.
 function tuft(color,points,steps=7){
  const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>V(x,y,z)));
  const frames=curve.computeFrenetFrames(steps,false),tint=C(color);
  let last;
  for(let i=0;i<=steps;i++){
   const t=i/steps,u=t*(points.length-1),k=min(points.length-2,Math.floor(u));
   const r=points[k][3]*(1-u+k)+points[k+1][3]*(u-k);
   const p=curve.getPointAt(t),ring=[];
   for(let j=0;j<7;j++){
    const a=j*2*PI/7;
    ring.push(p.clone().addScaledVector(frames.normals[i],r*cos(a)).addScaledVector(frames.binormals[i],r*sin(a)))
   }
   if(last)for(let j=0;j<7;j++){
    const n=(j+1)%7;
    for(const v of [last[j],last[n],ring[n],last[j],ring[n],ring[j]])point(v.x,v.y,v.z,tint)
   }
   last=ring
  }
 }
 // Scalloped scale rows, a narrow gold lateral stripe and segmented belly.
 const radius=d=>(16+2*sin(d*.022))*(1-.95*smooth((d-315)/209));
 const scale=(d,j)=>{
  const a=j*PI/10,r=radius(d);
  return [-d,r*cos(a),r*sin(a)]
 };
 for(let i=0;i<65;i++){
  const d=i*8;
  for(let j=0;j<20;j++){
   const a=scale(d,j),b=scale(d+8,j),c=scale(d+8,j+1),e=scale(d,j+1);
   const m=scale(d+5,j+.5),side=Math.min(j,19-j);
   m[1]*=1.11;m[2]*=1.11;
   const hue=side>=7?(i%3?ivory:0xffcd64):side===6?gold:
    side<2?deep:[jade,0x17b790,0x0e837f,mint][(i+side*3)%4];
   const tint=C(hue);
   for(const p of [a,b,m,b,c,m,c,e,m,e,a,m])point(...p,tint)
  }
  if(i%2===0){
   const r=radius(d);
   tuft(i%4?fire:gold,[[-d,r*.75,0,r*.39],[-d-6,r*1.43,0,r*.26],[-d-18,r*1.72,0,0]],4)
  }
 }
 for(let i=-2;i<=2;i++){
  tuft(i%2?gold:fire,[[-465,0,0,5],[-498,7*i,3*i,8],[-525,9*i,-2*i,6],[-565+8*Math.abs(i),15*i,2*i,0]])
 }
 // Paired fore and hind legs. Each paw turns forward into three ivory claws.
 for(const d of [99,351])for(const s of [-1,1]){
  const x=-d;
  tuft(jade,[[x,0,s*8,9],[x-12,-12,s*22,8],[x-8,-26,s*25,5],[x+7,-32,s*28,4]]);
  tuft(fire,[[x-8,-14,s*23,5],[x-21,-11,s*25,4],[x-35,-16,s*27,0]],4);
  oval(x+7,-32,s*28,8,5,7,gold);
  for(const k of [-1,0,1])tuft(ivory,[[x+9,-32,s*28+k*3,2.6],[x+17,-34,s*28+k*6,2],[x+19,-40,s*28+k*7,0]],4)
 }
 const headStart=verts.length;
 // A fiery ruff frames the brow and sweeps back along the neck.
 for(let i=0;i<15;i++){
  const a=i*2*PI/15,y=cos(a),z=sin(a);
  tuft(i%2?scarlet:fire,[[-4,14*y,14*z,10],[-17,27*y,26*z,10],
   [-32,30*y+5,29*z,7],[-51-9*cos(4*a),35*y+11,32*z,0]]);
  tuft(gold,[[-2,18*y,18*z,6],[-15,29*y,28*z,5],[-33,35*y+4,34*z,0]],5)
 }
 oval(3,3,0,26,23,23,jade);
 oval(20,-12,0,25,8,15,ivory,-.08);
 oval(24,-8,0,23,5,14,0x711e29,-.03);
 oval(24,0,0,24,9,15,mint,.05);
 oval(39,3,0,12,9,16,deep);
 for(const s of [-1,1]){
  // Forked antlers and pointed ears.
  tuft(gold,[[-4,16,s*11,5],[-10,31,s*15,4],[-29,42,s*19,3],[-45,46,s*23,2],[-57,57,s*26,0]]);
  tuft(ivory,[[-17,35,s*16,3],[-20,47,s*15,2],[-18,57,s*17,0]],5);
  tuft(ivory,[[-37,44,s*21,2.6],[-43,55,s*22,1.8],[-40,62,s*24,0]],5);
  tuft(jade,[[-4,9,s*15,8],[-14,17,s*29,6],[-27,24,s*37,0]]);
  oval(13,8,s*16,11,10,8,deep);
  oval(16,8,s*17,9,8,7,ivory);
  oval(19,8,s*20,5,6,4,amber);
  oval(20,8,s*21,3.6,5,3.6,ink);
  oval(22,10,s*23,1.55,1.55,1.55,0xffffff);
  tuft(gold,[[23,14,s*12,3],[12,18,s*18,5],[2,21,s*22,4],[-9,29,s*25,0]]);
  oval(44,9,s*7,4.3,2.7,3.6,ink,.25);
  for(const x of [21,35])tuft(ivory,[[x,-3,s*12,2.7],[x+.5,-8,s*12,2],[x-2,-13,s*12,0]],4);
  tuft(gold,[[16,-8,s*14,4],[4,-12,s*23,4],[-17,-6,s*30,0]]);
  tuft(fire,[[19,-15,s*6,5],[10,-25,s*10,6],[-9,-29,s*12,4],[-26,-40,s*15,0]])
 }
 tuft(gold,[[26,-15,0,6],[19,-26,0,5],[2,-34,0,4],[-10,-45,0,0]]);
 const whiskerStart=verts.length;
 for(const s of [-1,1])tuft(0xffce57,[[37,1,s*12,2.5],[52,-2,s*28,2.2],
  [49,-13,s*43,2],[23,-22,s*48,1.7],[-7,-14,s*55,1.35],[-35,-4,s*60,1],[-59,-15,s*64,0]],26);

 const mesh=finish(),geometry=mesh.geometry,position=geometry.attributes.position;
 mesh.name='jadeDragon';
 position.setUsage(T.DynamicDrawUsage);
 const rest=position.array.slice(),out=position.array;
 // Arc-length travel keeps the dragon moving at a steady pace. The extra
 // lateral and vertical waves run from the neck down to the tip of the tail.
 const path=new T.CatmullRomCurve3([
  [-64,299,-486],[224,271,-356],[514,354,-274],[792,236,-107],
  [879,264,160],[711,226,418],[349,307,528],[31,368,779],
  [-364,351,828],[-676,190,586],[-817,369,230],[-752,335,-198],
  [-528,378,-434],[-290,408,-319]
 ].map(p=>V(...p)),true);
 path.arcLengthDivisions=1600;
 const length=path.getLength();
 mesh.period=length/37;
 const frames=Array.from({length:74},()=>({p:V(),up:V(),side:V(),front:V()}));
 const up=V(0,1,0),ahead=V();
 // The mesh origin stays at the tile centre. Use the animated jaw for
 // direction, with progressively softer resonance along the spine.
 mesh.callPosition=V();
 mesh.callDistance=()=>{
  let distance=Infinity;
  for(let i=0;i<frames.length;i+=2){
   const p=i?frames[i].p:mesh.callPosition;
   const d=Math.hypot(wrap(p.x-pos.x),p.y-pos.y,wrap(p.z-pos.z));
   distance=min(distance,d+i*3.1)
  }
  return distance
 };
 geometry.boundingSphere=new T.Sphere(V(),410);
 mesh.swim=t=>{
  const travel=t*37;
  for(let i=0;i<frames.length;i++){
   const {p}=frames[i],d=i*8,phase=d/68-travel/length*40*PI;
   path.getPointAt(((travel-d)%length+length)%length/length,p);
   path.getPointAt(((travel-d+4)%length+length)%length/length,ahead);
   ahead.sub(p).cross(up).normalize();
   p.addScaledVector(ahead,32*cos(phase));
   p.y+=37*sin(phase)
  }
  for(let i=0;i<frames.length-1;i++){
   const f=frames[i];
   f.front.subVectors(frames[max(0,i-1)].p,frames[i+1].p).normalize();
   f.side.crossVectors(f.front,up).normalize();
   f.up.crossVectors(f.side,f.front)
  }
  for(let i=0;i<rest.length;i+=3){
   const x=rest[i],z=rest[i+2],head=i>=headStart;
   const y=rest[i+1]+(i>=whiskerStart?sin(2.4*t+z*.054)*max(0,Math.abs(z)-18)*.16:0);
   const u=head?0:max(0,-x/8),j=Math.floor(u),a=frames[j],b=frames[j+1],f=u-j;
   const vx=a.p.x+a.up.x*y+a.side.x*z,vy=a.p.y+a.up.y*y+a.side.y*z,vz=a.p.z+a.up.z*y+a.side.z*z;
   out[i]=head?vx+a.front.x*x:vx+(b.p.x+b.up.x*y+b.side.x*z-vx)*f;
   out[i+1]=head?vy+a.front.y*x:vy+(b.p.y+b.up.y*y+b.side.y*z-vy)*f;
   out[i+2]=head?vz+a.front.z*x:vz+(b.p.z+b.up.z*y+b.side.z*z-vz)*f
  }
  mesh.callPosition.copy(frames[0].p).addScaledVector(frames[0].front,28).addScaledVector(frames[0].up,-8);
  geometry.boundingSphere.center.copy(frames[34].p);
  position.needsUpdate=true
 };
 mesh.swim(0);
 return mesh
}
