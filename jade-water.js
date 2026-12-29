// Anchorage, heading and scale. Keep the temple axis and bridge arch open.
const junkMoorings=[
 [183,-462,.12,.86],[-510,475,-.83,1],[655,349,.24,.92],
 [-901,81,-.72,.78],[-258,-843,2.82,.94]
];
const junkBob=i=>.54*sin(age*1.22+i*4);
const junkRoll=i=>.033*sin(age*.95+i*2);
function positionJunk(mesh){
 const i=mesh.userData.index,[x,z,yaw]=junkMoorings[i];
 mesh.position.set(x,junkBob(i),z);
 mesh.rotation.set(junkRoll(i),yaw,0,'YXZ')
}
function hitsJunk(){
 for(const mesh of land.children){
  if(mesh.name!=='junk')continue;
  const i=mesh.userData.index,[x,z,yaw,scale]=junkMoorings[i];
  const dx=wrap(pos.x-x),dz=wrap(pos.z-z);
  if(Math.abs(dx)>65||Math.abs(dz)>65)continue;
  const a=junkRoll(i),b=dx*sin(yaw)+dz*cos(yaw),h=pos.y-junkBob(i);
  if(hitsParts(mesh.userData.parts,(dx*cos(yaw)-dz*sin(yaw))/scale,
   (h*cos(a)+b*sin(a))/scale,(b*cos(a)-h*sin(a))/scale))return true
 }
 return false
}
function junkFleet(){
 const oak=0x78402b,ink=0x302337,trim=0xffb548,teak=0xb66536;
 const parts=[];
 function panel(a,b,c,d,color){
  const tint=C(color);
  for(const p of [a,b,c,a,c,d])point(...p,tint)
 }
 function block(x,y,z,w,h,d){
  parts.push({type:'box',x,y,z,w:w/2,h:h/2,d:d/2,rz:0,ry:0})
 }
 // A high square stern, broad beam and narrow upturned bow.
 const ribs=[[-45,10,9],[-35,13,5],[-22,14,1],[5,14,0],[25,11,2],[40,6,6],[49,.5,12]];
 const planks=[[-13,.46,ink],[-5,.73,oak],[0,.84,teak],[3,.92,oak],[6,.96,trim],[7,1,0x9d3423],[9,1,trim],[10,1,oak]];
 for(let i=1;i<ribs.length;i++){
  const [x,w,y]=ribs[i-1],[u,r,v]=ribs[i];
  for(const s of [-1,1]){
   for(let j=1;j<planks.length;j++){
    const [h,k,c]=planks[j-1],[a,b]=planks[j];
    panel([x,y+h,s*w*k],[u,v+h,s*r*k],[u,v+a,s*r*b],[x,y+a,s*w*b],c)
   }
   for(const f of [0,.5])solid('box',x+(u-x)*f,y+(v-y)*f+11.5,s*(w+(r-w)*f),.7,4,.7,oak);
   panel([x,y+13,s*w],[u,v+13,s*r],[u,v+14,s*r],[x,y+14,s*w],oak)
  }
  panel([x,y+10,-w],[x,y+10,w],[u,v+10,r],[u,v+10,-r],0xce8a4b);
  const height=12+(v+y)/2;
  block((x+u)/2,height/2,0,u-x,height,w+r)
 }
 for(let j=1;j<planks.length;j++){
  const [a,p,c]=planks[j-1],[b,q]=planks[j];
  panel([-45,9+a,-10*p],[-45,9+a,10*p],[-45,9+b,10*q],[-45,9+b,-10*q],c)
 }
 solid('box',-46,5,0,2.2,15,2.6,ink);
 solid('box',-48,2,0,4,12,1,oak);
 for(let j=-2;j<=2;j++)solid('box',-43,21.5,j*3.5,.5,3.7,2.5,ink);
 solid('box',-44,24,0,2,.8,22,trim);
 solid('box',-33,19,0,20,10,20,teak);
 block(-33,20,0,22,12,22);
 for(const s of [-1,1]){
  for(let i=0;i<4;i++)solid('box',-40+i*4.6,20,s*10,3.6,5,.4,ink);
  solid('box',-33,25,s*6,25,2,13,0x254555);
  solid('box',-33,26,s*12,26,1,1.5,trim);
  solid('box',-44,27,s*6,6,2,13,0x254555,-.3);
  solid('rock',-43,21,s*11,1.8,2.7,1.8,0xff4721);
  solid('tube',-43,18.4,s*11,1,.8,1,trim);
  solid('rock',36,10,s*7.7,2.2,2.2,.94,0xffe3a2);
  solid('rock',36,10,s*8.3,1.2,1.2,.7,ink)
 }
 // Batten ends fan apart toward the leech. Curved panels catch the wind.
 for(const [x,y,height,width] of [[-23,29,34,21],[6,16,60,32],[32,20,35,20]]){
  const top=y+height+9;
  solid('tube',x,(top+9)/2,0,1.1,top-9,1.1,oak);
  block(x,(top+9)/2,0,2.2,top-9,2.2);
  solid('rock',x,top,0,1.6,1.6,1.6,trim);
  panel([x,top-1,0],[x-8,top,1],[x-18,top-4,0],[x,top-6,0],0xf24623);
  const anchor=x===32?48:x+13,foot=x===32?21:12;
  solid('box',(x+anchor)/2,(foot+top-5)/2,0,Math.hypot(anchor-x,top-5-foot),.32,.32,ink,-Math.atan2(top-5-foot,anchor-x));
  function sail(t,f){
   const reach=width*(.84+.19*sin(t*PI)-.38*t*t);
   return [x+width*.13-reach*f,y+height*t+f*(3-12*t),.95+4*sin(f*PI)*sin(.5+t*2)]
  }
  for(let i=0;i<=7;i++){
   const t=i/7,a=sail(t,0),b=sail(t,1);
   if(i<7)block((a[0]+b[0])/2,a[1]+height/14+(b[1]-a[1])/2,2.6,a[0]-b[0],height/7+2,5);
   for(let j=0;j<6;j++){
    const p=sail(t,j/6),q=sail(t,(j+1)/6);
    const lo=r=>[r[0],r[1]-.83,r[2]];
    if(i<7)panel(p,q,lo(sail((i+1)/7,(j+1)/6)),lo(sail((i+1)/7,j/6)),j===5?0xa62521:i%2?0xee4327:0xd52a20);
    panel(p,q,lo(q),lo(p),ink)
   }
  }
 }
 const model=finish();model.name='junk';
 return junkMoorings.map(([,,,scale],index)=>{
  const boat=model.clone();
  boat.userData={index,parts};boat.scale.setScalar(scale);
  positionJunk(boat);return boat
 })
}

// Lip center, outward unit vector, width and horizontal throw.
const jadeFalls=[
 [-336,-252,1,0,33,85],
 [-324,480,-1,0,42,93],
 [816,534,0,-1,24,76]
];
function jadeWaterfalls(){
 const positions=[],flow=[];
 function quad(a,b,c,d){
  for(const [x,y,z,u,v,kind] of [a,b,c,a,c,d]){
   positions.push(x,y,z);flow.push(u,v,kind)
  }
 }
 for(const [x,z,dx,dz,width,reach] of jadeFalls){
  const height=terrain(x,z)+2;
  const world=(s,l,h,u,v,kind)=>[x+dx*s-dz*l,h,z+dz*s+dx*l,u,v,kind];
  // Water leaves the lip horizontally and accelerates toward the bay.
  // Feed it from a short stream that follows the actual summit triangles.
  function curtain(i,j){
   const t=j/32,f=i/18-.5;
   const l=f*width*(1+.25*max(t,0))*(j<0?1+j*.095:1);
   const s=t*reach+(j>0?sin(37*f)*t*4:0);
   const ground=terrain(x+dx*s-dz*l,z+dz*s+dx*l);
   let y=j<0?ground+1.2:height*(1-t*t)+1.4*sin(f*32);
   if(j>=0&&j<28)y=max(ground+1.1,y);
   return world(s,l,y,f,t,width===42?-.5:0)
  }
  for(let i=0;i<18;i++)for(let j=-6;j<32;j++)
   quad(curtain(i,j),curtain(i+1,j),curtain(i+1,j+1),curtain(i,j+1));
  // Shallow elliptical foam pool with a soft animated outer edge.
  function pool(i,r){
   const a=i*PI/24;
   return world(reach+38*r*cos(a),width*1.27*r*sin(a),.72,a,r,1)
  }
  for(let i=0;i<48;i++)quad(pool(i,0),pool(i+1,0),pool(i+1,1),pool(i,1));
  for(let i=0;i<76;i++){
   const a=i*2.4,s=reach+13*cos(a),l=.53*width*sin(a);
   const size=1.6+1.1*sin(i*5);
   const drop=(u,v)=>world(s,l,1,(i+1)*u,v,2+size);
   quad(drop(-1,-1),drop(1,-1),drop(1,1),drop(-1,1))
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('flow',new T.Float32BufferAttribute(flow,3));
 const material=new T.ShaderMaterial({
  uniforms:{time:uniforms.time,sight:uniforms.sight,haze:uniforms.horizon},
  side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:`
   uniform float time;
   attribute vec3 flow;
   varying vec3 f;
   varying float dist;
   void main(){
    f=flow;
    vec3 p=position;
    if(f.z>1.5){
     float seed=abs(f.x)*.618;
     float t=fract(time*(.58+.2*sin(seed))+seed);
     p.y+=t*(1.-t)*(40.+31.*sin(seed*6.));
     p.xz+=vec2(sin(seed*11.),cos(seed*11.))*t*19.;
     vec2 edge=vec2(sign(f.x),f.y);
     p+=(vec4(edge*(f.z-2.),0.,0.)*viewMatrix).xyz;
     f=vec3(edge,2.+t);
    }
    vec4 w=modelMatrix*vec4(p,1.);
    dist=length(w.xyz-cameraPosition);
    gl_Position=projectionMatrix*viewMatrix*w;
   }`,
  fragmentShader:`
   uniform float time;
   uniform vec2 sight;
   uniform vec3 haze;
   varying vec3 f;
   varying float dist;
   void main(){
    float u=f.x,v=f.y,foam=1.,alpha=.9;
    if(f.z<.5){
     float lane=floor(u*39.);
     float wave=v*24.-time*5.3+lane*13.;
     float strands=.5+.25*sin(82.*u+sin(9.*v-time*2.))+.25*cos(171.*u);
     foam=.15+.62*strands+.36*smoothstep(.2,1.,sin(wave))+.44*smoothstep(.82,1.,v);
     alpha=(.68+foam*.32)*(1.-smoothstep(.445,.5,abs(u)))*smoothstep(-.19,-.08,v);
     if(f.z<-.1)alpha*=smoothstep(.025,.11,abs(u-.14+.021*sin(8.*v-time)));
    }else if(f.z<1.5){
     float r=v+.04*sin(7.*u+time)+.024*cos(13.*u-time);
     float ripple=smoothstep(.74,1.,sin(37.*r-4.*time));
     foam=.84-.4*r+.49*ripple;
     alpha=(1.-smoothstep(.25,1.,r))*(.83+ripple*.21);
    }else alpha=(1.-smoothstep(.38,1.,length(f.xy)))*(1.-smoothstep(2.6,3.,f.z));
    vec3 col=mix(vec3(.06,.55,.66),vec3(.93,1.,1.),clamp(foam,0.,1.));
    gl_FragColor=vec4(mix(col,haze,smoothstep(sight.x,sight.y,dist)),alpha);
    #include <colorspace_fragment>
   }`
 });
 const mesh=new T.Mesh(g,material);mesh.name='waterfalls';return mesh
}
