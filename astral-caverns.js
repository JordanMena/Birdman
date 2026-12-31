// Facet colours from base to tip. The same mineral can form a needle,
// a squat prism, a fan or a hanging cluster depending on its host.
const minerals=[
 [0x194989,0x239ac1,0x58f3f0,0xd0ffff],
 [0x542185,0x8a43dc,0xe699ff,0xffefff],
 [0x922e75,0xdf4985,0xff94ad,0xffeed3],
 [0x313195,0x4664ee,0x80bcff,0xd4fdff],
 [0x994e40,0xe59844,0xffdc77,0xfff8d8],
 [0x126881,0x22b997,0x89ffe3,0xe3ffff]
];
function shard(root,axis,h,r,palette,sides=6){
 const n=axis.clone().normalize(),u=V().crossVectors(n,Math.abs(n.z)>.93?V(1,0,0):V(0,0,1)).normalize();
 const v=V().crossVectors(n,u),body=h*(sides===4?.56:.74);
 const base=root.clone().addScaledVector(n,-h*.16),shoulder=root.clone().addScaledVector(n,body);
 const tip=root.clone().addScaledVector(n,h);
 const corners=Array.from({length:sides},(_,i)=>{
  const a=i*PI*2/sides;
  return u.clone().multiplyScalar(r*cos(a)).addScaledVector(v,r*sin(a))
 });
 const colors=palette.map(c=>C(c));
 function vertex(p,i){point(p.x,p.y,p.z,colors[i])}
 for(let i=0;i<sides;i++){
  const a=corners[i],b=corners[(i+1)%sides],shade=i%3;
  const p=base.clone().addScaledVector(a,.8),q=base.clone().addScaledVector(b,.8);
  const s=shoulder.clone().add(a),t=shoulder.clone().add(b);
  vertex(p,0);vertex(q,0);vertex(t,shade===0?1:2);
  vertex(p,0);vertex(t,shade===0?1:2);vertex(s,shade===2?2:1);
  vertex(s,shade===0?1:2);vertex(t,2);vertex(tip,3)
  vertex(base,0);vertex(q,0);vertex(p,0)
 }
 // Align the two collision solids with the tilted prism and its point.
 if(recording){
  const ry=Math.atan2(-n.z,n.x),rz=-Math.acos(clamp(n.y,-1,1));
  for(const [type,start,end] of [['tube',base,shoulder],['cone',shoulder,tip]]){
   const {x,y,z}=start.clone().lerp(end,.5);
   obstacles.push({type,x,y,z,w:r*.94,d:r*.94,h:start.distanceTo(end)/2,ry,rz})
  }
 }
}
function crystals(x,y,z,h,sign=1,palette){
 const seed=Math.abs(Math.floor(x*39+z*61+y*13));
 const style=seed%4,count=[3,5,2,4][style];
 const dye=palette??(Math.floor(seed/7)%minerals.length);
 for(let i=0;i<count;i++){
  const a=seed+i*2.4,lean=i?(.28+.48*Math.abs(sin(a))):.09;
  const axis=V(lean*cos(a),sign,lean*sin(a));
  const length=h*(i?.38+.34*Math.abs(cos(a*5)):1);
  const width=length*[.16,.105,.235,.14][style];
  const root=V(x,y,z).addScaledVector(V(cos(a),0,sin(a)),i?h*.11:0);
  shard(root,axis,length,width,minerals[i===2?(dye+3)%6:dye],style===3?4:6)
 }
}

// Both formations span a tile seam. Their cross sections stay perpendicular
// to the map axis, so a single slice gives the exact wall at any flight depth.
const tunnels=[
 {x:0,y:345,z:-955,alongX:false,w:263,h:224,depth:370,r:101,bend:66,lift:19,
  trim:0x64fff8,accent:0x8065ff,minerals:[0,3,5]},
 {x:1030,y:458,z:757,alongX:true,w:247,h:264,depth:371,r:106,bend:-72,lift:26,
  trim:0xffcd64,accent:0xff459c,minerals:[4,2,1]}
];
const boreSides=32,boreSteps=48;
for(const t of tunnels){
 const {sin,cos,PI}=Math;
 t.outline=Array.from({length:boreSides},(_,i)=>{
  const a=2*PI*i/boreSides,c=cos(a),s=sin(a);
  const f=1+.065*sin(3*a+(t.alongX?2:0))+.055*cos(7*a)+.04*sin(11*a);
  const g=1+.037*cos(7*a)+.025*sin(5*a);
  return {outer:[t.w*c*f,t.h*s*f],inner:[t.r*c*g,t.r*s*.94*g]}
 });
 t.sections=Array.from({length:boreSteps+1},(_,k)=>{
  const a=2*k/boreSteps-1,b=PI*a,flare=Math.abs(a)**10;
  const u=t.bend*sin(b)*(1+cos(b))*.78,v=t.lift*sin(2*b)*(1+cos(b))*.6;
  return {a:a*t.depth,u,v,ou:u*.34,ov:v*.48,
   outer:1-.32*Math.abs(a)**6+.043*sin(k*1.9)*sin(PI*k/boreSteps)+.03*sin(3*b),
   inner:1+.24*flare+.05*cos(3*b)+.023*sin(k*1.7)}
 })
}
function tunnelSlice(t,a){
 const f=clamp((a/t.depth+1)*boreSteps/2,0,boreSteps),k=min(boreSteps-1,Math.floor(f));
 const p=t.sections[k],q=t.sections[k+1];
 const mix=key=>p[key]+(q[key]-p[key])*(f-k);
 return {a,u:mix('u'),v:mix('v'),ou:mix('ou'),ov:mix('ov'),inner:mix('inner'),outer:mix('outer')}
}
function tunnelPoint(t,a,u,v){
 return V(t.x+(t.alongX?a:u),t.y+v,t.z+(t.alongX?u:a))
}
function tunnelVertex(t,s,i,key,scale=1){
 const [x,y]=t.outline[i%boreSides][key],inner=key==='inner';
 return tunnelPoint(t,s.a,(inner?s.u:s.ou)+x*s[key]*scale,(inner?s.v:s.ov)+y*s[key]*scale)
}
function inTunnelWall(t,px,py,pz){
 const dx=wrap(px-t.x),dz=wrap(pz-t.z),v=py-t.y;
 const u=t.alongX?dz:dx,a=t.alongX?dx:dz;
 if(Math.abs(a)>t.depth||Math.abs(u)>t.w*1.4||Math.abs(v)>t.h*1.4)return false;
 const s=tunnelSlice(t,a);
 function fraction(x,y,w,h,key){
  const i=Math.floor((Math.atan2(y/h,x/w)/(2*PI)+1)*boreSides)%boreSides;
  const [ax,ay]=t.outline[i][key],[bx,by]=t.outline[(i+1)%boreSides][key];
  return (x*(by-ay)+y*(ax-bx))/(ax*by-ay*bx)
 }
 return fraction(u-s.ou,v-s.ov,t.w,t.h,'outer')<=s.outer+.003&&
  fraction(u-s.u,v-s.v,t.r,t.r*.94,'inner')>=s.inner-.006
}
function drawTunnel(t){
 const rings=t.sections.map(s=>{
  const loop=(key,scale)=>t.outline.map((_,i)=>tunnelVertex(t,s,i,key,scale));
  return {outer:loop('outer'),inner:loop('inner'),rim:loop('inner',1.045)}
 });
 const wall=t.alongX?[0x361b50,0x642856,0x813665,0x442450]:[0x171c52,0x233584,0x185784,0x382960];
 function band(first,last,color){
  for(let i=0;i<boreSides;i++){
   const n=(i+1)%boreSides,c=C(color(i)).multiplyScalar(.94+.14*sin(i*13));
   for(const p of [first[i],first[n],last[i],last[i],first[n],last[n]])point(p.x,p.y,p.z,c)
  }
 }
 for(let k=1;k<rings.length;k++){
  const prev=rings[k-1],next=rings[k];
  band(prev.outer,next.outer,i=>{
   const top=i<16,vein=sin(.44*k+i*.93)+.33*cos(k*.39-i*.7);
   if(vein>1.16)return top?0xeaabde:0x875fc5;
   return top?(i>3&&i<12?0x9062bb:0x6c4a9c):vein<-.55?0x28214e:0x493372
  });
  band(prev.inner,next.inner,i=>wall[Math.floor(2+1.95*sin(i*1.26-k*.46+sin(k*.53)))])
 }
 for(const face of [rings[0],rings[boreSteps]]){
  band(face.inner,face.rim,()=>t.trim);
  band(face.rim,face.outer,i=>i<16?0x9360b6:0x634694);
  const out=face===rings[0]?-1:1;
  for(let j=0;j<boreSides;j+=2){
   const p=face.rim[j].clone().lerp(face.outer[j],.51);
   const n=face.outer[j].clone().sub(face.rim[j]).normalize().multiplyScalar(.46);
   if(t.alongX)n.x=out;else n.z=out;
   const h=j%8===0?37:j%4===0?24:14;
   shard(p,n,h,h*.26,minerals[t.minerals[j%3]],4)
  }
 }
 // Mineral seams run along the flanks, with fans growing out of the faults.
 for(const side of [-1,1]){
  let prev;
  for(let k=0;k<=boreSteps;k++){
   const s=t.sections[k],j=side===1?30:17;
   const edge=offset=>tunnelVertex(t,s,j, 'outer',1.006)
    .lerp(tunnelVertex(t,s,j+1,'outer',1.006),.42+.23*sin(k*.56)+offset);
   const seam=[edge(0),edge(.16)];
   if(prev)for(const p of [prev[0],prev[1],seam[0],seam[0],prev[1],seam[1]])
    point(p.x,p.y,p.z,C(t.trim));
   prev=seam;
   if(k%8!==4)continue;
   for(let i=-1;i<=1;i++){
    const axis=t.alongX?V(i*.68,-.53,side):V(side,-.53,i*.68);
    shard(seam[0],axis,i?35:54,i?6:10,minerals[t.minerals[i+1]])
   }
  }
 }
 for(let k=1;k<boreSteps;k+=2){
  for(let j=0;j<3;j++){
   const i=4+(k*7+j*3)%9,p=rings[k].outer[i];
   const h=43+87*(.5+.5*sin(k*2.1+i*7))**2;
   crystals(p.x,p.y-7,p.z,h,1,t.minerals[(j+k)%3])
  }
  const p=rings[k].outer[20+(k*3)%9];
  crystals(p.x,p.y+6,p.z,45+27*cos(k*4),-1,t.minerals[k%3])
 }
 // Low, inward-facing geodes frame the edges of the passage.
 for(let k=1;k<boreSteps;k++){
  for(let j=0;j<3;j++){
   const i=(k*11+j*10)%boreSides,p=rings[k].inner[i],s=t.sections[k];
   const n=tunnelPoint(t,s.a,s.u,s.v).sub(p).normalize();
   const axis=n.clone().multiplyScalar(.55).add(t.alongX?V(j%2?1:-1,0,0):V(0,0,j%2?1:-1));
   const h=13+12*Math.abs(sin(k*5+j*3));
   shard(p,axis,h,h*.23,minerals[t.minerals[(k+j)%3]])
  }
 }
}

// Use a continuous angular coordinate around the wall. Repeating the first
// vertex at the seam keeps both helical light paths and wave fronts unbroken.
function cavernLights(){
 const effects=[];
 for(const t of tunnels){
  const xyz=[],uv=[],indices=[],dust=[],seeds=[];
  for(const [k,s] of t.sections.entries()){
   for(let j=0;j<=boreSides;j++){
    const p=tunnelVertex(t,s,j,'inner',.992);
    xyz.push(p.x,p.y,p.z);uv.push(j/boreSides,k/boreSteps);
    if(k&&j){
     const i=k*(boreSides+1)+j;
     indices.push(i-boreSides-2,i-boreSides-1,i-1,i-1,i-boreSides-1,i)
    }
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);
  const params={clock:astralClock,aura:{value:C(t.trim)},flare:{value:C(t.accent)},spin:{value:t.alongX?-1:1}};
  const surface=new T.Mesh(g,new T.ShaderMaterial({
   uniforms:params,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    varying vec2 st;varying float fade;
    void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     st=uv;fade=1.-smoothstep(460.,1120.,length(p.xyz));
     gl_Position=projectionMatrix*p;
    }`,
   fragmentShader:`
    varying vec2 st;varying float fade;
    uniform float clock,spin;uniform vec3 aura,flare;
    void main(){
     float t=clock*.55,angle=st.x*6.283185,depth=st.y*6.283185;
     float w=angle*6.+spin*depth*2.+.68*sin(3.*depth+t)+.18*sin(3.*angle-t);
     float lane=abs(sin(w*.5));
     float pulse=.5+.5*cos(4.*depth-t*2.+angle*2.);
     float wave=abs(sin(depth*3.-t+.22*sin(angle*4.+t)));
     vec3 c=mix(aura,flare,.5+.5*sin(angle*3.+depth*2.-t));
     vec3 light=c*(.76*exp(-lane*27.)+.32*exp(-lane*3.2))*(.48+pulse);
     light+=mix(flare,aura,pulse)*(.54*exp(-wave*25.)+.23*exp(-wave*4.));
     gl_FragColor=vec4(light,fade);
    }`
  }));
  surface.name='cavernLight';effects.push(surface);
  for(let j=0;j<980;j++){
   const u=(j*.618033989)%1,a=(u*2-1)*t.depth,s=tunnelSlice(t,a);
   const theta=j*7.31,r=t.r*s.inner*(.55+.38*Math.abs(sin(j*21.43)));
   const p=tunnelPoint(t,a,s.u+r*cos(theta),s.v+r*.94*sin(theta));
   dust.push(p.x,p.y,p.z);seeds.push(j*2.25)
  }
  const motes=new T.BufferGeometry();
  motes.setAttribute('position',new T.Float32BufferAttribute(dust,3));
  motes.setAttribute('seed',new T.Float32BufferAttribute(seeds,1));
  const sparks=new T.Points(motes,new T.ShaderMaterial({
   uniforms:params,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    uniform float clock;attribute float seed;varying float shine,mixColor;
    void main(){
     float t=clock+seed;
     vec3 p=position+vec3(2.*cos(t),4.*sin(t*.71),2.*sin(t));
     vec4 q=modelViewMatrix*vec4(p,1.);
     float d=length(q.xyz);
     shine=(.55+.45*sin(2.*t))*smoothstep(3.,20.,d)*(1.-smoothstep(190.,530.,d));
     mixColor=.5+.5*cos(seed);
     gl_Position=projectionMatrix*q;gl_PointSize=clamp((1500.+1300.*shine)/max(1.,-q.z),1.,48.);
    }`,
   fragmentShader:`
    uniform vec3 aura,flare;varying float shine,mixColor;
    void main(){
     vec2 p=abs(gl_PointCoord-.5)*2.;
     float r=length(p);
     float star=exp(-7.*r)+.62*exp(-20.*min(p.x,p.y)-3.*r);
     gl_FragColor=vec4(mix(aura,flare,mixColor)+.35,shine*star);
    }`
  }));
  effects.push(sparks)
 }
 return effects
}
