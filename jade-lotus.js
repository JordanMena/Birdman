// The inner channel is reserved for circling the lotus just over the water.
const lotusPool={x:-736,z:670,radius:312,pads:[]};
function lotusGarden(){
 const {x:cx,z:cz,pads}=lotusPool;
 pads.length=0;
 const gold=0xffb21e,lemon=0xffeb72;
 // Scatter large blooms first. Preserve the anchorage of the red-sailed junk.
 for(let i=0;i<1500&&pads.length<76;i++){
  const a=i*2.399963,d=160+125*(.5+.5*sin(i*19.47));
  const x=cx+d*cos(a),z=cz+d*sin(a),n=pads.length;
  const r=n<8?40+5*sin(i):n<24?26+5*sin(i):13+8*cos(i*5);
  if(d-r<141||d+r>298||junkMoorings.some(([u,v])=>Math.hypot(x-u,z-v)<r+62)||
   pads.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+r+4))continue;
  pads.push({x,z,r,angle:i*4.1})
 }
 function pad(x,z,r,angle,index){
  const [dark,light]=[[0x196d51,0x56b557],[0x33793a,0x9ccf47],[0x117965,0x51c888]][index%3];
  const rim=C(light),base=C(dark),vein=rim.clone().lerp(C(0xcfe880),.42);
  const at=(a,u)=>[x+r*u*cos(a),.72+r*(.036*u**4+.018*sin(5*a)*u**3),z+r*u*sin(a)];
  // Radial folds, a split to the centre, and a raised edge.
  for(let j=0;j<20;j++){
   const a=angle+j*.298,b=a+.298;
   const p=at(a,1),q=at(b,1);
   const center=at(a,0);
   for(const [v,c] of [[center,base],[p,rim],[q,j%2?base:rim]])point(...v,c);
   for(const v of [p,q,[p[0],-.4,p[2]],q,[q[0],-.4,q[2]],[p[0],-.4,p[2]]])point(...v,base);
   for(const v of [center,p,at(a+.025,1)])point(v[0],v[1]+.17,v[2],vein)
  }
  obstacles.push({type:'tube',x,y:.48,z,w:r,h:.55,d:r,rz:0,ry:0});
  for(let j=0;j<3;j++){
   const a=angle+1.3+j*.31,t=.68+j*.07,[u,,v]=at(a,t),s=r*(j===0?.055:.026);
   const h=.72+t*(at(a,1)[1]-.72);
   solid('rock',u,h+s*.62,v,s,s*.87,s,0x94efde);
   solid('rock',u-s*.25,h+s*1.26,v+s*.25,s*.36,s*.28,s*.36,0xf6fff4)
  }
 }
 // A petal grows out from a narrow root, cups at the edges and bends
 // back to a pointed tip. Vertex colours carry the blush across each fold.
 function bloom(x,z,r,style,main=false){
  const palette=[[0xffdf83,0xff9fbb,0xef3375],[0xffe990,0xfffdf1,0xff9da9],
   [0xffba74,0xff7795,0xd21b58],[0xfff29c,0xffe5fc,0xb589f4]][style].map(C);
  const tiers=main?[[17,1,.24],[14,.85,.45],[11,.66,.61],[9,.46,.69]]:
   [[11,1,.31],[8,.73,.56],[6,.49,.65]];
  const rows=main?9:5,cols=main?6:4;
  for(const [level,[count,reach,rise]] of tiers.entries())for(let j=0;j<count;j++){
   const a=j*2*PI/count+level*2.4,dx=cos(a),dz=sin(a);
   const length=r*reach,height=r*rise*(1+.085*sin(j*23+level));
   const width=length*4.8/count;
   let prev;
   for(let k=0;k<=rows;k++){
    const t=k/rows,l=length*(.11+.89*t),w=width*(.055+.945*sin(PI*t)**.73);
    const h=2+r*.028*level+height*(t*t*.81+.19*t);
    const strip=[];
    for(let m=0;m<=cols;m++){
     const u=m*2/cols-1,v=u*w;
     const col=palette[0].clone().lerp(palette[1],smooth(t*2.45))
      .lerp(palette[2],smooth(t*1.2+Math.abs(u)*.28-.31)).multiplyScalar(1-.16*Math.abs(u));
     if(m===cols/2)col.lerp(C(0xfff9ed),.21);
     const p=[x+l*dx-v*dz,h+w*.44*u*u,z+l*dz+v*dx,col];
     strip.push(p);
     if(k&&m)for(const pt of [prev[m-1],prev[m],p,prev[m-1],p,strip[m-1]])point(...pt)
    }
    prev=strip
   }
   // Narrow collision strips follow the changing slope along the cup.
   const segments=main?5:2;
   for(let m=0;m<segments;m++){
    const t=(m+.5)/segments,l=length*(.11+.89*t),dl=.89*length/segments;
    const dy=height*(1.62*t+.19)/segments,w=width*sin(PI*t)**.73;
    obstacles.push({type:'box',x:x+l*dx,y:2+r*.028*level+height*(.81*t*t+.19*t)+.17*w,
     z:z+l*dz,w:Math.hypot(dl,dy)/2,h:.48+.24*w,d:w,rz:Math.atan2(dy,dl),ry:-a})
   }
  }
  solid('tube',x,2+r*.14,z,r*.18,r*.3,r*.18,gold);
  solid('rock',x,2+r*.31,z,r*.192,r*.081,r*.192,lemon);
  const n=main?38:12;
  for(let j=0;j<n;j++){
   const a=j*2*PI/n,d=r*(.23+.025*cos(j*5)),h=r*(.37+.06*sin(j*4));
   const u=x+d*cos(a),v=z+d*sin(a);
   solid('tube',u,2+h*.5,v,r*.011,h,r*.011,0xff8c13);
   solid('rock',u,2+h,v,r*.029,r*.043,r*.029,j%2?lemon:gold)
  }
 }
 pad(cx,cz,95,.76,0);
 bloom(cx,cz,89,0,true);
 for(const [i,{x,z,r,angle}] of pads.entries()){
  pad(x,z,r,angle,i);
  if(i<8||i<24&&i%2===0)bloom(x,z,r*.84,1+i%3);
  else if(i<24){
   solid('tube',x,r*.38,z,1.2,r*.76,1.2,0x468e49);
   solid('rock',x,r*.93,z,r*.22,r*.39,r*.22,0xf85787);
   solid('cone',x,r*1.31,z,r*.165,r*.32,r*.165,0xffa2af)
  }
 }
}

function lotusLife(){
 const {x,z}=lotusPool;
 const fish=[];
 // Two tapering curves run from the shoulders of each fish to the water behind it.
 const wake=[];
 for(const s of [-1,1]){
  const edge=(t,w)=>[s*(2.6+12*t*t+w),0,6-25*t];
  for(let j=0;j<12;j++){
   const a=j/12,b=(j+1)/12,p=edge(a,0),q=edge(a,.55*(1-a)),r=edge(b,.55*(1-b)),v=edge(b,0);
   for(const vertex of [p,q,r,p,r,v])wake.push(...vertex)
  }
 }
 const ripple=new T.BufferGeometry();
 ripple.setAttribute('position',new T.Float32BufferAttribute(wake,3));
 const foam=new T.MeshBasicMaterial({color:0xd7fff3,side:T.DoubleSide,transparent:true,opacity:.56,depthWrite:false});
 for(let i=0;i<6;i++){
  const red=i%3?0xf54a1b:0xffad22,white=0xffefdb;
  solid('rock',0,-.6,0,3.7,3.4,9.5,white);
  solid('rock',.3,1.37,4,2.6,1.47,3,red);
  solid('rock',-.9,1.7,-2.6,2.36,1.38,2.53,i%2?red:0x362d46);
  for(const s of [-1,1]){
   solid('rock',s*2.26,.85,5.28,.59,.63,.6,0x2d1e22);
   solid('rock',s*4.2,.27,-.85,1.53,.45,3.1,red,0,-s*.7)
  }
  const koi=finish();koi.name='koi';koi.userData.index=i;
  for(const s of [-1,1])solid('rock',s*1.32,0,-2.35,1.56,.88,4.1,red,0,-s*.49);
  const tail=finish();tail.position.set(0,.32,-7);
  const trail=new T.Mesh(ripple,foam);trail.name='koiWake';
  koi.add(tail,trail);fish.push(koi)
 }
 const dust=[];
 for(let j=0;j<160;j++)dust.push(x+52*sin(j*31),24+j%74,z+52*cos(j*13));
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(dust,3));
 const sparks=new T.Points(g,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{time:uniforms.time,sight:uniforms.sight},
  vertexShader:`
   uniform float time;uniform vec2 sight;varying float alpha;
   void main(){
    float i=float(gl_VertexID),t=fract(i*.618+time*.078);
    vec3 p=position+vec3(6.*sin(i+time),45.*t,6.*cos(i-time));
    vec4 mv=modelViewMatrix*vec4(p,1.);
    float d=length(mv.xyz);
    alpha=sin(t*3.14159)*(.7+.3*sin(i+time*3.))*(1.-smoothstep(sight.x,sight.y,d));
    gl_PointSize=clamp(4500./max(d,1.),2.,64.);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   varying float alpha;
   void main(){
    vec2 p=abs(gl_PointCoord-.5);
    float r=length(p);
    gl_FragColor=vec4(1.,.69,.15,alpha*(exp(-9.*r)+1.6*exp(-190.*r*r)+exp(-58.*min(p.x,p.y)-6.*r)));
   }`
 }));
 return [...fish,sparks]
}
function swimKoi(koi){
 const i=koi.userData.index,a=age*.11+i*PI/3+.25*sin(i*4),r=116+9*sin(a*3+i);
 koi.position.set(lotusPool.x+r*sin(a),.25*sin(3*age+i),lotusPool.z+r*cos(a));
 koi.rotation.y=a+PI/2+.09*sin(5*age+i);
 koi.children[0].rotation.y=.55*sin(5*age+i-.7)
 koi.children[1].position.y=.16-koi.position.y
}
