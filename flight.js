'use strict';
const T=THREE, $=id=>document.getElementById(id), scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.25,5600);

const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
document.body.prepend(renderer.domElement);
let quality=1;
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(2100000/(innerWidth*innerHeight)))*quality);
 renderer.setSize(innerWidth,innerHeight);
}
onresize=resize;resize();
const {sin,cos,exp,PI,max,min}=Math, V=(...a)=>new T.Vector3(...a), C=x=>new T.Color(x);
const worlds=[
 ['Clover Sound',0x2379bc,0xfff5d6,0x249eaf,0x84ded0,0x93bc51,0x39795b,0xffdc95,0x987963,0xfff9ed],
 ['Amber Reach',0x755f9e,0xffc780,0x796684,0xfba77c,0xe88b45,0xa14946,0xffc274,0xc66042,0xffccac],
 ['Frostpine Lake',0x425b9b,0xffd9da,0x376b96,0x8ebccc,0xeef7ff,0x87a0c6,0xe9f3ff,0x7783a0,0xfff5fa],
 ['Lamplight City',0x040c29,0x49416b,0x101833,0x263253]
];
let level=0,seed,land,tiles=[],playing=false,started=false,first=false,age=0;
function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const uniforms={region:{value:0},night:{value:0},topColor:{value:C()},horizon:{value:C()},sea:{value:C()},shoal:{value:C()},sun:{value:V()},offset:{value:new T.Vector2()},time:{value:0}};
// Match the sea and harbor lights to the horizontal fog used on land.
uniforms.sight={value:new T.Vector2()};
const vertex='varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
function surface(geometry,body){
 const m=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:vertex,fragmentShader:`
 varying vec3 p;uniform vec3 topColor,horizon,sea,shoal,sun;uniform float night,time,region;uniform vec2 offset,sight;
 void main(){vec3 d=normalize(p-cameraPosition);float dist=length(p-cameraPosition);vec3 col;
 ${body}
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}));
 scene.add(m);return m;
}
const sky=surface(new T.SphereGeometry(5100,48,32),`
 float a=distance(sun,d);
 col=mix(horizon,topColor,1.-exp(-max(0.,d.y)*5.));
 if(region==2.){
  float u=atan(d.x,-d.z);
  for(int i=0;i<2;i++){
   float q=u+float(i)*1.8+time*.024;
   float h=d.y-.19-.09*sin(3.*q)-.037*sin(7.*q)-.09*float(i);
   float veil=smoothstep(-.015,.028,h)*exp(-max(0.,h)*8.)*(.7+.17*sin(19.*q)+.09*sin(81.*q));
   col+=mix(vec3(.035,.68,.51),vec3(.46,.19,.64),smoothstep(.01,.19,h))*veil;
  }
 }
 if(night>.5){
 vec2 st=d.xz/(1.+max(0.,d.y))*220.;
 float r=fract(sin(dot(floor(st),vec2(17.17,47.31)))*1358.17);
 col+=smoothstep(.982,1.,r)*exp(-45.*dot(fract(st)-.5,fract(st)-.5))*smoothstep(.01,.25,d.y);
 col+=vec3(.76,.83,1.)*(.22*exp(-a*15.)+1.2*(1.-smoothstep(.034,.036,a)));
 }else col+=vec3(1.,.68,.32)*(.55*exp(-a*6.)+1.4*(1.-smoothstep(.048,.05,a)));`);
const water=surface(new T.PlaneGeometry(9000,9000),`
 vec2 v=p.xz+offset;
 float f=sin(v.y*.064+sin(v.x*.05))+sin(v.x*.024+v.y*.02+time*.25);
 col=mix(sea,shoal,.26+.13*f);
 float s=sin(v.y*2.+time*1.7+sin(v.x*.8+time))+sin(v.x*.46+v.y*.6+time)+sin(v.y*3.6-time);
 float light=pow(max(0.,dot(reflect(d,vec3(0,1,0)),sun)),35.);
 float footprint=length(fwidth(v));
 float sparkle=smoothstep(2.37-light,2.72-light,s)*(1.-smoothstep(.25,1.6,footprint));
 col+=vec3(1.,.88,.62)*(light*.47+sparkle*(.49+light)*exp(-dist*.002));
 if(region==1.){
  float ripple=sin(v.y*.32+sin(v.x*.13+time*.52)+time*.82);
  col=mix(vec3(.027,.138,.19),vec3(.14,.41,.39),.42+.15*f);
  col+=vec3(1.,.54,.21)*(light*(.71+.19*ripple*(1.-smoothstep(1.,6.,footprint)))+.26*sparkle);
 }
 if(night>.5){

 float glint=pow(max(0.,dot(reflect(d,vec3(0,1,0)),sun)),180.);
 col=vec3(.006,.023,.065)+vec3(.012,.039,.061)*(.5+.24*f);
 col+=vec3(.42,.62,.93)*glint*(.34+smoothstep(.1,2.7,s));
 float streak=sin(p.x*.18+sin(p.z*.5)*.8+time*.45)+sin(p.x*.065);
 col+=vec3(1.,.34,.035)*smoothstep(.5,1.9,streak)*exp(-abs(p.z-305.)*.011)*exp(-abs(p.x)*.005)*smoothstep(-.8,2.4,s);
 }
 col=mix(col,horizon,smoothstep(sight.x,sight.y,length(p.xz-cameraPosition.xz))); `);
water.rotation.x=-PI/2;
const ambient=new T.HemisphereLight(0xfffaff,0xd1daf4,1.84);scene.add(ambient);
const sunlight=new T.DirectionalLight(0xffedce,2.06);sunlight.position.set(-.5,1,.45);scene.add(sunlight);
const mat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
// Fade by horizontal range so the world stays visible during high dives.
function haze(shader){
 shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`
 vec3 delta=(vec4(vViewPosition,0.)*viewMatrix).xyz;
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear,fogFar,length(delta.xz)));`)
}
mat.onBeforeCompile=haze;
const mist=mat.clone();
mist.transparent=true;mist.depthWrite=false;
mist.onBeforeCompile=shader=>{
 haze(shader);
 shader.fragmentShader=shader.fragmentShader.replace('#include <dithering_fragment>',
 'gl_FragColor.a*=smoothstep(50.,160.,length(delta.xz));')
};
const windows=mat.clone();
windows.onBeforeCompile=shader=>{
 haze(shader);
 shader.vertexShader='varying vec3 block; varying vec3 side;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nblock=position;side=normal;');
 shader.fragmentShader='varying vec3 block; varying vec3 side;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
 if(abs(side.y)<.1 && block.y>3.){
 vec2 uv=vec2(abs(side.x)>.5?block.z:block.x,block.y)/vec2(3.2,4.);
 float r=fract(sin(dot(floor(uv),vec2(33.7,18.5))+floor(dot(block,side)))*457.11);
 vec2 q=abs(fract(uv)-.5);
 float w=max(q.x*1.45,q.y*1.95);
 float aa=min(.6,length(fwidth(uv))*.39);
 float pane=1.-smoothstep(.43-aa,.49+aa,w);
 totalEmissiveRadiance+=mix(vec3(1.,.39,.075),vec3(1.,.78,.44),r)*step(.58,r)*(pane*.93+.13*exp(-w*w*4.));
 }
 `);
};
let highCount=0,verts=[],colors=[],obstacles=[],ground=[],recording=false;

function island(x,z){
 let a=Math.atan2(z,x),r=Math.hypot(x/470,z/365)+.049*sin(5*a)+.028*cos(9*a)+.018*sin(x*.056+z*.024);
 let ridge=exp(-((x+302)**2+(z+115)**2)/10900)*87+exp(-((x-244)**2+(z+209)**2)/9200)*64;
 const coast=min(8+ridge*1.35*min(1,max(0,(r-.55)*6)),(1-r)*258);
 const west=1-Math.hypot((x+503)/562,(z+211)/537);
 const north=1-Math.hypot((x+20)/601,(z+449)/500);
 const east=1-Math.hypot((x-456)/503,(z+266)/409);
 return max(coast,min(8,328*max(west,north,east)+7*sin(x*.043)*cos(z*.032)))
}
function tree(x,y,z,r,pine){
 let trunk=level===2?0x584439:0x674537;
 solid('box',x,y+r*.21,z,r*.18,r*1.04,r*.18,trunk);
 if(pine){
 for(let k=0;k<3;k++){
 let w=r*(.64-.125*k);
 solid('cone',x,y+r*(.87+k*.41),z,w,r*1.29,w,[0x18544b,0x277464,0x489178][k]);
 if(level===2)solid('cone',x,y+r*(1.03+k*.41),z,w*.83,r*1.08,w,0xeff9ff)
 }
 }else{
 let shade=level===3?[0x167455,0x34955c,0x75b650]:sin(x+z)>-.7?[0x428441,0x75ad42,0xb1cd4e]:[0xd97d70,0xffb49e,0xffd1b1];
 solid('rock',x,y+r,z,r*.82,r*.82,r*.76,shade[0]);
 solid('rock',x+r*.35,y+r*1.38,z,r*.61,r*.61,r*.66,shade[1]);
 solid('rock',x-r*.28,y+r*1.5,z,r*.56,r*.55,r*.59,shade[2])
 }
}

function cottage(x,y,z,roof){
 let wood=0x653e2f;
 solid('box',x,y-1,z,12,17,11,level===2?0xbb7046:0xffefbe);
 for(let side of [-1,1]){
 solid('box',x+side*3.5,y+9,z,9,1.25,14,roof,-side*.49);
 if(level===2)solid('box',x+side*3.5,y+9.8,z,9,.8,14,0xfdfaff,-side*.49);
 for(let end of [-1,1]){
 solid('box',x+side*3.7,y+4.5,z+end*5.6,2.2,2.5,.35,level?0xffcf67:0x26556a);
 solid('box',x+side*3.7,y+3.1,z+end*5.8,2.8,.35,.8,wood)
 }
 }
 solid('box',x,y+8,z,6,3.6,11,wood);
 solid('box',x,y+2.7,z+5.5,2.6,5.4,.4,wood);
 solid('box',x+3,y+11,z-3,1.8,5,1.8,0x984731)
}
const cable=x=>108+23*(x/188)**2;
let mills=[];
function windmill(x,y,z){
 solid('tower',x,y+10,z,10,46,10,0xffedc2);
 solid('cone',x,y+39,z,10,13,10,0xb6492f);
 solid('tube',x,y+19,z,11,1,11,0x6e402a);
 solid('box',x,y+5,z+9,4,11,1,0x643429);
 for(let i of [-1,1])solid('box',x+i*4,y+14,z+7,2,4,2,0x304655);
 mills.push([x,y+30,z+10])
}
function observatory(x,y,z){
 solid('tube',x,y-1,z,21,42,21,0xfbf1d3);
 solid('tube',x,y+15,z,22,3,22,0x334775);
 solid('rock',x,y+20,z,23,23,23,0x78acc8);
 solid('box',x,y+31,z+11,9,12,16,0x203854);
 solid('tube',x,y+39,z+22,4,24,4,0xfefcff,.93,PI/2);
 solid('tube',x,y+46,z+31,4.9,3,4.9,0x27395d,.93,PI/2);
 for(let i=0;i<16;i++){
 let a=i*PI/8;
 solid('box',x+21*sin(a),y+9,z+21*cos(a),3.6,5,1,0xffae49,0,a)
 }
}
function spire(x,y,z){
 for(let i=0;i<5;i++){
 let w=62-i*9;
 solid('box',x,y+6*i-6,z,w,17,w,0xc26839);
 solid('box',x,y+6*i+3,z,w+1,1.4,w+1,0xffb259)
 }
 for(let a of [-8,8])for(let b of [-8,8])solid('box',x+a,y+35,z+b,4,17,4,0xf3a766);
 solid('box',x,y+45,z,24,4,24,0xffbe70);
 solid('cone',x,y+55,z,12,17,12,0x388584)
}
function flatSite(x,y,z,r,limit){
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  if(Math.abs(terrain(x+r*cos(a),z+r*sin(a))-y)>limit)return false
 }
 return true
}
// Cut-paper pennants suspended between two anchor points.
function bunting(x,y,z,width,sag,n){
 const palette=[0xff6650,0xffe482,0x27b6b5,0xfff6df];
 const dip=t=>y-4*sag*t*(1-t);
 for(let i=0;i<n;i++){
  const a=x+width*i/n,b=a+width/n,h=dip(i/n),k=dip((i+1)/n);
  const c=C(palette[i%4]);
  point(a,h,z,c);point(b,k,z,c);point((a+b)/2,(h+k)/2-width/n*1.25,z+.9,c)
 }
}
// Paint stripes directly into a faceted hull so they stay flush at every angle.
function envelope(x,y,z,length,r,paint){
 const ring=(u,a)=>[x+length*sin(u),y+r*cos(u)*cos(a),z+r*cos(u)*sin(a)];
 for(let i=0;i<24;i++){
  const u=(i-12)*PI/24,v=u+PI/24,c=C(paint(i));
  for(let j=0;j<12;j++){
   const a=j*PI/6,b=a+PI/6;
   const p=ring(u,a),q=ring(v,a),s=ring(u,b),t=ring(v,b);
   for(const vertex of [p,s,q,s,t,q])point(...vertex,c)
  }
 }
 obstacles.push({type:'rock',x,y,z,w:length,h:r,d:r,rz:0})
}
const carp=[
 [-105,151,-181,7,0xe84636],[-83,135,-190,5,0x1c9ba8],[166,161,-362,9,0xf9a837],
 [597,232,506,13,0xde435d],[662,208,516,8,0x1386af],[-695,254,-361,12,0x36bdb0]
];
const silk=new T.ShaderMaterial({
 uniforms:{time:uniforms.time},side:T.DoubleSide,vertexColors:true,
 vertexShader:`
  uniform float time;
  varying vec3 dye;
  void main(){
   vec3 p=position;
   float t=uv.x,phase=t*7.-time*3.+uv.y;
   p.y+=t*(2.7*sin(phase)-3.);
   p.z+=t*2.2*cos(phase*.86);
   dye=color*(.88+.12*cos(phase));
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
 fragmentShader:`
  varying vec3 dye;
  void main(){
   gl_FragColor=vec4(dye,1.);
   #include <colorspace_fragment>
  }`
});
function streamers(){
 const xyz=[],rgb=[],uv=[],indices=[];
 for(const [x,y,z,r,color] of carp)for(const side of [-1,1]){
  const tint=C(side===1?color:0xffdb7e);
  for(let i=0;i<=20;i++){
   const t=i/20,n=xyz.length/3;
   if(i<20)indices.push(n,n+1,n+2,n+1,n+2,n+3);
   for(const edge of [-1,1]){
    xyz.push(x-(3.6+4*t)*r,y+r*(side*.77+edge*.095*(1-.8*t)),z);
    rgb.push(tint.r,tint.g,tint.b);uv.push(t,side+x)
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(indices);return new T.Mesh(g,silk)
}
function festival(){
 // Carp windsocks above the sound, with split tails and painted eyes.
 for(const [x,y,z,r,color] of carp){
  envelope(x,y,z,3*r,r,i=>[7,9,11,20].includes(i)?0xffefae:color);
  for(const side of [-1,1]){
   solid('rock',x+1.65*r,y+.19*r,z+side*.78*r,.39*r,.39*r,.12*r,0xfff5cb);
   solid('rock',x+1.73*r,y+.2*r,z+side*.88*r,.22*r,.22*r,.07*r,0x20354b);
   solid('rock',x-3.1*r,y+side*.48*r,z,1.21*r,.42*r,.32*r,color,-side*.49);
   solid('rock',x+.58*r,y-.46*r,z+side*.87*r,.88*r,.27*r,.48*r,0xffbd44,.47)
  }
 }
 for(const [x,z] of [[-56,-293],[185,335],[-724,242],[593,687]]){
  const y=max(terrain(x,z),terrain(x+104,z))+27;
  for(const a of [x,x+104]){
   solid('tube',a,y/2,z,.56,y+4,.56,0x815338);
   solid('rock',a,y+2,z,1.65,1.6,1.65,0xffba37)
  }
  bunting(x,y,z,104,9,21)
 }
}
function caravan(){
 // Turquoise and brass airships following the canyon.
 for(const [x,y,z,r] of [[-55,132,-246,1],[182,209,-597,.8],[-520,215,460,1.3],[409,275,-376,1.5]]){
  const hull=0x168b94,brass=0xffbf52;
  envelope(x,y,z,44*r,15*r,i=>[5,9,14,18].includes(i)?brass:[11,12].includes(i)?0xfff2c6:hull);
  for(const sign of [-1,1]){
   solid('box',x-36*r,y+sign*9*r,z,16*r,10*r,2*r,brass,-sign*.42);
   solid('box',x+sign*8*r,y-16*r,z,.6*r,9*r,.6*r,0x523247)
  }
  solid('box',x,y-21*r,z,24*r,6*r,8*r,0x783840);
  solid('box',x,y-18*r,z,26*r,1.4*r,9*r,brass);
  for(let k=-2;k<=2;k++)solid('box',x+4*k*r,y-20*r,z,2*r,2*r,8.3*r,0xffdd83)
 }
}
const farms=[[-714,728],[750,-832]];
const farmDistance=(x,z)=>min(...farms.map(([a,b])=>max(Math.abs(x-a)/298,Math.abs(z-b)/206)));
function farmland(){
 for(const [x,z] of farms){
  const tulips=x<0;
  const petals=tulips?[0xef3949,0xffae28,0xfff285,0xff6688,0xac64ca,0xfffaf0]:[0xe9ba45,0x80af45,0x629555,0xffda68];
  // Alternating planted rows, headlands and a lane down to the barns.
  for(let field=0;field<6;field++){
   const a=x-185+(field%3)*185,b=z+(field<3?-89:89);
   if(field===5)continue;
   solid('box',a,28,b,170,.42,146,0x967038);
   for(let j=0;j<24;j++){
    const u=a-80+j*7;
    solid('box',u,28.65,b,6,1.15,144,0x599137);
    const color=petals[(field+Math.floor(j/4))%petals.length];
    solid('box',u,29.38,b,5.8,.65,143,color);
    if(tulips)for(let k=0;k<64;k++){
     const px=u+4.6*(random()-.5),pz=b-70+k*2.2,py=30+random()*.72;
     const petal=C(color).lerp(C(0xffefce),random()*.42);
     for(const sign of [-1,1]){
      point(px,29.62,pz,petal);point(px-.88,py,pz+sign*.56,petal);point(px+.88,py,pz-sign*.56,petal)
     }
    }
   }
  }
  solid('box',x,28,z,565,.34,20,0xf3cc85);
  for(const dx of [-93,93])solid('box',x+dx,28,z,11,.37,338,0xf3cc85);
  for(const dx of [146,222]){
   solid('box',x+dx,39,z+76,43,22,63,0xb73433);
   for(const s of [-1,1]){
    solid('box',x+dx+11*s,55,z+76,27,3,70,0x334967,-s*.5);
    solid('box',x+dx,37,z+76+s*32,19,18,1,0xffedc5);
    solid('box',x+dx,36,z+76+s*33,15,16,1,0x833634)
   }
   solid('box',x+dx,52,z+76,22,9,63,0xb73433);
   solid('tube',x+dx,47,z+135,13,38,13,0xffdfac);
   solid('rock',x+dx,66,z+135,13,10,13,0x728aa5)
  }
  for(let j=-4;j<=4;j++){
   tree(x+j*58,28,z+181,10,false);
   tree(x+j*58,28,z-181,9,false)
  }
  windmill(x+271,28,z+38);
  bunting(x+146,55,z+109,76,8,18)
 }
}
const canyonX=z=>737+123*sin(z*.006)+54*sin(z*.011);
function stoneBridges(){
 for(const z of [-682,244]){
  const x=canyonX(z);
  for(const sign of [-1,1]){
   for(let i=0;i<5;i++){
    const u=x+sign*(119-i*6);
    solid('rock',u,47+i*22,z,36,22,40,i%2?0xc76742:0xa64d35)
   }
   solid('rock',x+sign*58,146,z,57,21,35,0xdf8045)
  }
  solid('rock',x,155,z,85,17,33,0xc15d36);
  solid('rock',x+9,169,z,76,9,32,0xf6ac62)
 }
}
function canyonHeight(x,z,h,n){
 const d=Math.abs(x-canyonX(z));
 const blend=smooth((1090-Math.abs(z))/180)*smooth((340-d)/156);
 const channel=63+13*cos(z*.012)+7*sin(z*.023);
 const wall=228+37*cos(.017*z)+23*sin(.013*x)+n*2;
 const rim=wall*smooth((d-channel)/91);
 const steps=Math.round(rim/19)*19-17+n*.28;
 return h+(steps-h)*blend
}
// A stadium-shaped rail bed. Use the same arc length for track, cars and collisions.
const halfRail=530,railR=534,straight=2*halfRail,bendLength=PI*railR;
const lap=2*(straight+bendLength);
function railAt(s){
 s=((s%lap)+lap)%lap;
 const sign=s<lap/2?1:-1;
 if(sign<0)s-=lap/2;
 const a=max(0,s-straight)/railR;
 return {x:sign*(min(s,straight)-halfRail+railR*sin(a)),z:-sign*railR*cos(a),angle:a+(sign<0?PI:0)}
}
const trackGap=(x,z)=>Math.abs(Math.hypot(max(0,Math.abs(x)-halfRail),z)-railR);
function railway(){
 const steps=320;
 for(let i=0;i<steps;i++){
  const {x,z,angle}=railAt(i*lap/steps);
  if(Math.abs(x-28)>240||z>-530){
   solid('box',x,96,z,lap/steps+.45,8,19,0x526080,0,-angle);
   if(i%3===0)solid('tower',x,44,z,7,102,7,0x637188)
  }
  solid('box',x,100.4,z,lap/steps+.4,1,20,0xf3faff,0,-angle);
  for(const side of [-1,1]){
   solid('box',x-4*side*sin(angle),101.3,z+4*side*cos(angle),lap/steps+.5,1,1.3,0x343247,0,-angle)
  }
 }
}
function trainCars(){
 for(let i=0;i<6;i++){
  solid('box',0,6,0,25,10,10,0xd83b30);
  solid('box',0,11,0,25,1.7,11,0x273953);
  for(let k=-2;k<=2;k++)solid('box',k*4.5,7,0,3.3,4,10.2,0xffdc71);
  if(!i){
   solid('box',-7,10,0,11,12,11,0xa22a27);
   solid('tube',8,12,0,2.6,12,2.6,0x273953);
   solid('tube',8,17,0,3.4,2,3.4,0xf5b347)
  }
  const car=finish();car.name='train';car.userData.index=i;land.add(car)
 }
}
function pineWoods(){
 // Simple layered silhouettes keep the distant woods cheap to draw.
 for(const [x,z] of [[-640,785],[-674,-170],[367,814],[785,-751],[-468,-889]]){
  for(let i=0;i<640;i++){
   const u=x+420*(random()-.5),v=z+318*(random()-.5),h=terrain(u,v);
   if(h<6||h>173||trackGap(u,v)<25||!flatSite(u,h,v,4,5))continue;
   const r=5+random()*7;
   const stamp=(base,w,top,color)=>{
    for(let k=0;k<4;k++){
     const c=C(color);
     point(u+w*cos(k*PI/2),base,v+w*sin(k*PI/2),c);
     point(u,top,v,c);
     point(u+w*cos((k+1)*PI/2),base,v+w*sin((k+1)*PI/2),c)
    }
   };
   for(let tier=0;tier<3;tier++){
    const y=h+r*(tier*.72-.2),w=r*(1-tier*.17);
    stamp(y,w,y+r*1.52,0x175458);
    stamp(y+r*.28,w*.88,y+r*1.6,0xe1f4ff)
   }
   obstacles.push({type:'cone',x:u,y:h+r*1.5,z:v,w:r,h:r*1.5,d:r,rz:0})
  }
 }
}
function outskirts(lights){
 // West field, with an unobstructed approach from the sea.
 const x=-760,z=-242;
 solid('box',x,8.3,z,70,.6,684,0x34374d);
 for(const s of [-1,1]){
  solid('box',x+31*s,8.8,z,.9,.18,677,0xfff5d9);
  for(let j=-16;j<=16;j++)lights.push(x+34*s,10,z+20*j);
  for(let j=-3;j<=3;j++)solid('box',x+j*6,8.8,z+310*s,3,.18,29,0xfff3d7)
 }
 for(let k=-11;k<=11;k++)solid('box',x,8.8,z+25*k,2,.2,14,0xfff5da);
 solid('box',x+122,8.25,z,165,.5,354,0x54566a);
 for(let k=-1;k<=1;k++){
  solid('box',x+165,24,z+k*106,72,32,84,0xa39791);
  solid('box',x+128,21,z+k*106,3,26,64,0x42456a);
  solid('box',x+165,41,z+k*106,78,4,90,0x50668a);
  for(let j=-2;j<=2;j++)lights.push(x+125,35,z+k*106+j*15)
  const b=x+79,c=z+k*106;
  solid('rock',b,14,c,5,5,24,0xfff5cf);
  solid('box',b,15,c,50,2,9,0xe44f3e);
  solid('box',b,20,c-18,2,14,8,0xe44f3e);
  solid('box',b,15,c-18,19,2,5,0xffedbf)
 }
 solid('tower',x+112,44,6,13,77,13,0xd9ae90);
 solid('tube',x+112,82,6,20,16,20,0x407793);
 solid('cone',x+112,95,6,24,13,24,0xdd5751);
 for(let j=0;j<12;j++)lights.push(x+112+20*cos(j*PI/6),84,6+20*sin(j*PI/6));
 // Northern waterfront and a chain of glowing domes in the east.
 for(const [a,b] of [[-248,-603],[44,-674],[550,-386],[718,-242]]){
  for(let k=-2;k<=2;k++){
   const u=a+48*k,v=b+26*cos(k),y=terrain(u,v);
   if(y<6)continue;
   const h=24+18*cos(k*1.9);
   solid('tube',u,y+h/2,v,18,h,18,0x795585);
   solid('rock',u,y+h,v,19,17,19,0x41a5aa);
   for(let j=0;j<10;j++)lights.push(u+19*cos(j*PI/5),y+h,v+19*sin(j*PI/5))
  }
 }
 for(let i=0;i<1050;i++){
  const u=random()*1820-940,v=random()*930-820,y=terrain(u,v);
  if(y<6||u< -500||Math.hypot(u,v)<395||v>0)continue;
  if(Math.abs(v+641)<95||u>395&&Math.abs(v+314)<175)continue;
  tree(u,y,v,6+random()*11,i%2===0)
 }
 for(let i=0;i<3;i++){
  const u=265+i*70,v=-558-i*54;
  solid('tower',u,47,v,9,89,9,0xd36055);
  solid('tube',u,92,v,18,7,18,0xffd286);
  solid('cone',u,110,v,15,32,15,0x236a94);lights.push(u,126,v)
 }
}
function viaduct(cx,z,y,count){
 const ice=level===2,stone=ice?0x5c637d:0xbb5638,trim=ice?0xf4fdff:0xffba60;
 for(let i=0;i<=count;i++){
  const x=cx+(i-count*.5)*96;
  solid('box',x,y*.5-3,z,14,y+8,19,stone);
  solid('box',x,y-43,z,18,4,22,trim);
  if(!ice&&i%2===0){
   solid('tower',x,y+12,z,12,26,12,0xe99252);
   solid('cone',x,y+34,z,14,20,14,0x208d90)
  }
  if(i===count)continue;
  for(let k=0;k<12;k++){
   const a=PI*(k+.5)/12;
   solid('box',x+48+45*cos(a),y-51+45*sin(a),z,12.9,10,17,stone,a-PI/2);
   solid('box',x+48+40*cos(a),y-51+40*sin(a),z,10.9,2,18,trim,a-PI/2)
  }
 }
 solid('box',cx,y-3,z,count*96+18,8,20,stone);
 solid('box',cx,y+2,z,count*96+20,2,22,trim);
}
function winter(){
 viaduct(28,-534,97,5);
 railway();pineWoods();
 // Shelf ice gathers along the water's edge, leaving a clear middle channel.
 for(let i=0;i<760;i++){
  let x=random()*2300-1150,z=random()*2300-1150;
  if(terrain(x,z)||!flatSite(x,0,z,12,0)||flatSite(x,0,z,49,0))continue;
  const r=5+random()*13;
  solid('rock',x,-1,z,r,3,r*.74,0x8dd4ec);
  solid('rock',x,1,z,r*.9,1.6,r*.66,0xe6fbff);
  if(i%3===0)for(let k=-1;k<=1;k++){
   let h=r*(k?1.22:2.52);
   solid('cone',x+k*r*.4,h*.5,z,r*.32,h,r*.32,k?0x80cbe6:0xaff7ff,-k*.29)
  }
 }
 for(let i=0;i<145;i++){
  let x=random()*2260-1130,z=random()*2260-1130;
  if(terrain(x,z)<8)continue;
  for(let j=0;j<10;j++){
   const a=x+random()*65,b=z+random()*60,h=terrain(a,b);
   if(h>6&&h<127&&flatSite(a,h,b,5,5)&&Math.hypot(a-100,b+132)>50)tree(a,h,b,5+random()*8,true)
  }
 }
}
function harbor(lights){
 // A suspension bridge joins the headland to the lantern island.
 const z=218;
 solid('rock',661,-13,z,94,41,85,0x355477);
 solid('rock',661,13,z,73,19,69,0x328376);
 for(const x of [368,527]){
  for(const side of [-1,1]){
   solid('box',x,55,z+side*14,8,116,8,0xce5146);
   lights.push(x,114,z+side*14);
  }
  for(const h of [85,106])solid('box',x,h,z,8,6,32,0xe86b50)
 }
 solid('box',440,43,z,410,6,25,0x5f5776);
 solid('box',186,25,z,106,6,25,0x5f5776,.35);
 solid('box',657,37,z,32,6,25,0x5f5776,-.38);
 for(const x of [235,637])solid('box',x,20,z,12,43,25,0x983b42);
 for(const side of [-1,1])for(let i=0;i<=64;i++){
  const x=238+i*6.3;
  const h=x<368?48+(x-238)*.48:x>527?110-(x-527)*.54:58+52*((x-447.5)/79.5)**2;
  const b=z+side*13;
  solid('box',x,(h+44)/2,b,.19,h-44,.19,0xffad65);
  lights.push(x,h,b,x,46,b)
 }
 for(let i=0;i<5;i++){
  const y=47+i*23,r=36-i*4;
  solid('tube',661,y,z,r*.59,23,r*.59,0xdc6240);
  solid('cone',661,y+16,z,r,16,r,0x168196);
  for(let j=0;j<16;j++)lights.push(661+r*cos(j*PI/8),y+9,z+r*sin(j*PI/8))
 }
 solid('tube',661,170,z,1,46,1,0xffc369);lights.push(661,193,z);
 // Tiny striped tents along the Ferris wheel promenade.
 for(let i=0;i<8;i++){
  const x=-83+i*17;
  solid('box',x,11,248,14,11,12,0xf99765);
  solid('cone',x,23,248,12,15,12,i%2?0x219fc7:0xee425f);
  for(let k=-1;k<=1;k++)lights.push(x+k*5,16,255)
 }
}
function lanterns(){
 const pos=[];
 for(let j=0;j<135;j++){
  const t=j/135;
  pos.push(338*sin(t*8)+random()*85-43,random()*182,166+185*cos(t*9)+random()*72)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 return new T.Points(g,new T.ShaderMaterial({
  uniforms:{time:uniforms.time},transparent:true,depthWrite:false,
  vertexShader:`
   uniform float time;
   varying float alpha;
   void main(){
    vec3 p=position;
    p.y=mod(p.y+time*1.7,197.);
    p.x+=9.*sin(time*.37+p.z);
    alpha=smoothstep(0.,27.,p.y)*(1.-smoothstep(154.,197.,p.y));
    p.y+=24.;
    vec4 mv=modelViewMatrix*vec4(p,1.);
    alpha*=1.-smoothstep(840.,1780.,length(mv.xyz));
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(8800./max(1.,-mv.z),2.,145.);
   }`,
  fragmentShader:`
   varying float alpha;
   void main(){
    vec2 q=gl_PointCoord-.5;
    float core=1.-smoothstep(.08,.12,max(abs(q.x),abs(q.y)*.69));
    gl_FragColor=vec4(mix(vec3(1.,.25,.055),vec3(1.,.91,.49),core),alpha*(core+.53*exp(-dot(q,q)*22.)));
   }`
 }))
}
function city(){
 let lights=[];
 // A small downtown with setbacks, spires, terraces and round waterfront hotels.
 for(let i=-3;i<3;i++)for(let j=-2;j<2;j++){
 let x=i*86+43,z=j*86+43;
 if(Math.hypot(x/263,z/191)>1)continue;
 let center=Math.hypot(x-20,z+41);
 let h=18+random()*25+exp(-center*center/13200)*(70+random()*55);
 let w=27+random()*15;
 let style=(i+3+2*(j+2))%4;
 let tint=[0x8f6e79,0x587496,0x415883,0x836184][style];
 if(i===0&&j===-1){h=169;style=2}
 let type=style===1?'tube':'box';
 if(style===1)w*=.54;
 solid(type,x,8+h/2,z,w,h,w,tint);
 for(let k=0;k<=h;k+=style===1?12:24)solid(type,x,8+k,z,w+1,.84,w+1,0xc69e86);
 solid(type,x,8+h,z,w+1,2,w+1,0xffcc99);
 if(style===2||h>85){
 for(let n=0;n<3;n++)solid(type,x,h+14+12*n,z,w*(.8-n*.2),12,w*(.8-n*.2),tint);
 solid('tube',x,h+56,z,.85,26,.85,0xeec88d);
 lights.push(x,h+69,z)
 }else if(style===3)solid('cone',x,h+16,z,26,16,26,0x4b607a);
 else solid(type,x,h+11,z,w*.55,6,w*.55,0x577080);
 if(h<70)for(let side of [-1,1]){
 let a=x+side*26,b=z+27*side;
 solid('box',a,16,b,17,16,17,0xb28a72);
 solid('box',a,24,b,18,1,18,0xcda487)
 }
 }
 let mesh=finish();mesh.material=windows;
 // A low, irregular coast with wooded headlands.
 let grid=ground=[];
 for(let i=-1200;i<=1200;i+=12){
 let row=[];grid.push(row);
 for(let j=-1200;j<=1200;j+=12)row.push([i,island(i,j),j])
 }
 function face(a,b,c){
 let y=(a[1]+b[1]+c[1])/3;
 if(max(a[1],b[1],c[1])<0)return;
 let tint=C(y<4?0xe8bc7b:y>42?0x308266:0x56ad5b).multiplyScalar(.85+.14*sin(a[0]*.048)*cos(a[2]*.05));
 for(let p of [a,b,c])point(...p,tint)
 }
 for(let i=0;i<200;i++)for(let j=0;j<200;j++){
 let a=grid[i][j],b=grid[i][j+1],c=grid[i+1][j],d=grid[i+1][j+1];
 face(a,b,c);face(c,b,d)
 }
 for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
 let x=i*86,z=j*86;
 for(let dir of [0,1]){
 if(dir?j===2:i===3)continue;
 solid('box',x+(dir?0:43),8.07,z+(dir?43:0),dir?13:87,.14,dir?87:13,0x574952);
 for(let k=10;k<86;k+=21){
 let a=x+(dir?6:k),b=z+(dir?k:6);
 solid('box',a,11,b,.17,6,.17,0x273041);
 lights.push(a,14,b);
 }
 }}
 for(let i=0;i<1200;i++){
 let x=random()*980-490,z=random()*780-390,y=terrain(x,z);
 if(y<6||Math.abs(x)<278&&Math.abs(z)<192||Math.abs(x+149)<67&&z>190||
    (x>120&&Math.abs(z-218)<18)||(x>-100&&x<56&&Math.abs(z-248)<13))continue;
 tree(x,y,z,4+random()*8,i%4===0)
 }
 // Ferris wheel and pier
 let X=-149,Z=264,Y=62;
 solid('box',X,7,Z,105,5,36,0x865751);
 for(let sign of [-1,1])solid('box',X+sign*11,35,Z,3,61,4,0xffd49c,sign*.39);
 for(let j=0;j<48;j++){
 let a=j*PI/24,b=a+PI/48;
 let x=X+45*cos(a),y=Y+45*sin(a);
 lights.push(x,y,Z+2);
 solid('box',X+45*cos(b),Y+45*sin(b),Z,6.2,.8,.7,0xffbf70,b+PI/2);
 if(j%4===0){
 solid('box',X+22*cos(a),Y+22*sin(a),Z,45,.46,.5,0xffdcac,a);
 solid('box',x,y-2,Z,5,5,6,j%8?0xff9b51:0xbefeff)
 }}
 // Lit harbour wall and moored boats
 for(let j=0;j<4;j++){
 let x=54+j*32;
 solid('box',x,3,335,5,4,112,0x976d56);
 for(let k=0;k<5;k++)lights.push(x,6,311+19*k);
 solid('rock',x+9,1,385,5,3,12,0xffedd7);
 solid('box',x+9,12,385,.45,23,.45,0xffdfbe)
 }
 harbor(lights);outskirts(lights);
 mesh.add(finish(),lanterns());
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lights,3));
 mesh.add(new T.Points(g,new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{sight:uniforms.sight},
 vertexShader:`varying float fade;uniform vec2 sight;void main(){
 vec4 w=modelMatrix*vec4(position,1.);
 vec4 mv=viewMatrix*w;
 fade=1.-smoothstep(sight.x,sight.y,length(w.xz-cameraPosition.xz));
 gl_Position=projectionMatrix*mv;gl_PointSize=clamp(9200./max(1.,-mv.z),2.,150.);}`,
 fragmentShader:`varying float fade;void main(){
 float r=length(gl_PointCoord-.5);
 gl_FragColor=vec4(vec3(1.,.48,.09)*(.69*exp(-r*8.)+1.85*exp(-r*r*305.)),fade);}`
 })));
 return mesh
}
function point(x,y,z,c){verts.push(x,y,z);colors.push(c.r,c.g,c.b)}
function finish(){
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 verts=[];colors=[];return new T.Mesh(g,mat)
}
const shapes={};
function solid(type,x,y,z,w,h,d,color,rz=0,ry=0){
 if(recording&&w>.2&&color!==worlds[level][9]){
 let factor=type==='box'?.5:1;
 obstacles.push({x,z,y,w:w*factor,h:type==='rock'?h:h*.5,d:d*factor,type,rz});
 }
 if(!shapes[type]){
 let g=type==='rock'?new T.DodecahedronGeometry(1):type==='box'?new T.BoxGeometry():new T.CylinderGeometry(type==='cone'?0:type==='tower'?.68:1,1,1,10);
 shapes[type]=g.index?g.toNonIndexed():g;
 }
 let a=shapes[type].attributes.position.array,c=C(color);
 for(let i=0;i<a.length;i+=3){
 let u=a[i]*w,v=a[i+1]*h,b=a[i+2]*d,r=u*cos(rz)-v*sin(rz);
 point(x+r*cos(ry)+b*sin(ry),y+u*sin(rz)+v*cos(rz),z+b*cos(ry)-r*sin(ry),c)
 }
}
const size=2400,wrap=x=>level===3?x:x-size*Math.round(x/size);
let hills=[];
function terrain(x,z){
 if(level===3&&(Math.abs(x)>=1200||Math.abs(z)>=1200))return 0;
 let u=(wrap(x)+1200)/12,v=(wrap(z)+1200)/12;
 let i=Math.min(199,Math.floor(u)),j=Math.min(199,Math.floor(v));
 u-=i;v-=j;
 const a=ground[i][j][1],b=ground[i+1][j][1],c=ground[i][j+1][1],d=ground[i+1][j+1][1];
 return max(0,u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v))
}
function height(x,z){
 let h=0;
 for(let [a,b,r,k,t] of hills){
 let u=wrap(x-a)/r,v=wrap(z-b)/t;
 h=max(h,k*exp(-u*u-v*v))
 }
 const w=PI*2/size;
 let n=sin(x*w*17+sin(z*w*12))*cos(z*w*14)*4+sin((x+z)*w*6)*7+cos(x*w*36-z*w*21)*1.8;
 // A wide plateau on either side of the river gives the cactus gardens room.
 if(level===1){
  for(const [a,b] of [[-117,-128],[175,-273],[-470,490],[680,-475]]){
   const d=Math.hypot(x-a,(z-b)*1.36);
   h=max(h,51*smooth((88-d)/32))
  }
  return canyonHeight(x,z,Math.round(h/17)*17+n*.36-25,n)
 }
 if(level===0)return 28+(h+n-53)*smooth((farmDistance(x,z)-1)/.38);
 if(level===2){
  const r=Math.hypot(x-534,(z-63)*1.12);
  const peak=664-1.52*r+min(1,r/100)*(3*n+33*cos(7*Math.atan2(z-63,x-534)));
  const y=max(h+n-25,peak);
  return min(y,56+max(0,trackGap(x,z)-22)*1.5)
 }
 return h+n-25
}
// Static terrain and scenery are batched together. Give each section its
// own bounds and index list, sharing the original vertex buffers across tiles.
function sectionLand(mesh){
 const root=new T.Group(),attrs=mesh.geometry.attributes,p=attrs.position.array;
 const cells=Array.from({length:36},()=>({indices:[],bounds:new T.Box3(),high:0}));
 const cell=n=>max(0,min(5,Math.floor((n+size/2)/400)));
 const corner=V();
 for(let i=0;i<p.length;i+=9){
  const c=cells[cell(p[i])*6+cell(p[i+2])];
  for(let j=i;j<i+9;j+=3)c.bounds.expandByPoint(corner.fromArray(p,j));
  c.indices.push(i/3,i/3+1,i/3+2);
  if(i<highCount*3)c.high+=3
 }
 for(const c of cells){
  if(!c.indices.length)continue;
  const g=new T.BufferGeometry();
  for(const key in attrs)g.setAttribute(key,attrs[key]);
  g.setIndex(c.indices);g.userData.high=c.high;
  g.boundingBox=c.bounds;g.boundingSphere=c.bounds.getBoundingSphere(new T.Sphere());
  const section=new T.Mesh(g,mesh.material);
  section.name='section';root.add(section)
 }
 return root
}
function build(i){
 level=(i+4)%4;seed=55+level;started=false;first=false;
 if(land){tiles.forEach(t=>scene.remove(t));land.traverse(m=>{m.geometry?.dispose();if(m.isPoints)m.material.dispose()})}
 let [name,blue,haze,ocean,light,grass,forest,sand,rock,cloud]=worlds[level];
 $('number').textContent='0'+(level+1)+' / 04';$('place').textContent=name;
 for(let [key,val] of Object.entries({topColor:blue,horizon:haze,sea:ocean,shoal:light}))uniforms[key].value.set(val);
 uniforms.sun.value.set(.49,level===1?.15:.265,-1).normalize();
 scene.fog=new T.Fog(haze,level===3?760:420,level===3?2200:1640);
 obstacles=[];mills=[];recording=true;
 uniforms.night.value=level===3?1:0;
 uniforms.region.value=level;
 if(level===2)uniforms.topColor.value.set(0x294777);
 ambient.intensity=level===3?.88:1.84;sunlight.intensity=level===3?.69:2.06;
 if(level===3)land=city();
 else{
 hills=[[112,-158,89,74,102],[-195,-290,139,106,110],[45,-575,220,155,159],[310,-490,170,205,147],[-340,-637,170,230,160],[-145,90,105,76,94]];
 for(let j=0;j<54;j++){
 let x=random()*size-1200,z=random()*size-1200;
 if(Math.abs(x)<450&&z<250&&z>-700)continue;
 hills.push([x,z,90+random()*170,72+random()*190,90+random()*155])
 }
 if(level===2){
 hills.splice(1,2,[-330,-355,120,185,235],[40,-860,310,285,158]);
 hills=hills.map(([x,z,r,k,t])=>[x,z,r,k*1.29,t]);
 }else if(level===1){
 hills.splice(2,1,[-92,-604,96,190,225],[166,-425,68,146,134]);
 }else{
 hills[2]=[45,-575,208,113,146];hills[3][3]=156;
 }
 const grid=ground=[],step=12;
 for(let x=-1200;x<=1200;x+=step){
 let row=[];grid.push(row);
 for(let z=-1200;z<=1200;z+=step){
 let a=x,b=z;
 row.push([a,height(a,b),b])
 }}
 function face(a,b,c){
 let h=(a[1]+b[1]+c[1])/3;
 if(max(a[1],b[1],c[1])<0)return;
 let steep=max(a[1],b[1],c[1])-min(a[1],b[1],c[1])>13;
 let tint=steep?C(rock):h<5?C(sand):h>155&&level!==1?C(0xfffaff):C(grass).lerp(C(forest),.24+.17*sin(a[0]*.04)+.14*cos(a[2]*.05)+random()*.13);
 if(level===1){
  for(const p of [a,b,c]){
   const layer=Math.round((p[1]+25)/17);
   const stone=[0xae5344,0xd77446,0xb85c42,0xe48a51,0xb4573f][layer%5];
   point(...p,C(steep?stone:layer<=2?0xffc573:0xf6a55c))
  }
  return
 }
 if(level===2&&steep)tint.lerp(C(0x9fc6ec),.24+.2*cos(h*.063));
 if(level===2&&h>310+23*sin(a[0]*.056)+16*cos(a[2]*.08))tint.lerp(C(0xfffaff),.89);
 if(level===0&&h>8&&h<67&&!steep){
  const [x,,z]=a;
  const field=sin(x*.026+sin(z*.034))+cos(z*.037);
  if(field>.95)tint.lerp(C([0xffcf39,0xff8c54,0xf87288,0xffeb83][Math.floor((x+z*.28+1800)/22)%4]),.81)
 }
 for(let p of [a,b,c])point(...p,tint)
 }
 grid.slice(1).forEach((row,i)=>{for(let j=0;j<row.length-1;j++){
 let a=grid[i][j],b=grid[i][j+1],c=row[j],d=row[j+1];face(a,b,c);face(c,b,d)
 }});
 highCount=verts.length/3;
 if(level===2){
 // A paired cableway crossing the lake with a sagging span.
 for(let sign of [-1,1]){
 let x=sign*188,z=-254;
 solid('tower',x,41,z,5,180,5,0x465877);
 solid('box',x,131,z,8,4,24,0x264265);
 solid('box',x,135,z,10,3,26,0xfaf5ff);
 for(let j=-20;j<20;j++){
 let a=188*j/20,b=188*(j+1)/20,ya=cable(a),yb=cable(b);
 solid('box',(a+b)/2,(ya+yb)/2,z+sign*8,Math.hypot(b-a,yb-ya)+.08,.53,.55,0x3b465d,Math.atan2(yb-ya,b-a))
 }
 }
 }
 for(let j=0;j<(level===1?4700:1950);j++){
 let x=random()*size-1200,z=random()*size-1200,y=terrain(x,z),r=3+random()*7;
 if(y<4||y>145||Math.hypot(x-100,z+132)<28)continue;
 if(level===0&&farmDistance(x,z)<1.03)continue;
 if(level===1){
 if(y<104&&flatSite(x,y,z,6,2)&&Math.hypot(x+181,z+277)>47&&Math.abs(z+408)>18){
 solid('tube',x,y+r*.55,z,r*.145,r*1.88,r*.145,0x357659);
 for(let side of [-1,1]){
 solid('box',x+side*r*.24,y+r*.49,z,r*.53,r*.19,r*.19,0x347453);
 solid('tube',x+side*r*.48,y+r*.72,z,r*.108,r*(side===1?.81:.58),r*.108,0x519164)
 }
 if(j%2===0)solid('rock',x,y+r*1.51,z,r*.18,r*.14,r*.18,0xff5772);
 }else if(j%4===1&&flatSite(x,y,z,5,6))solid('rock',x,y,z,r,r*.7,r,rock);continue}
 if(flatSite(x,y,z,4,5))tree(x,y,z,r,level===2||y>62||j%3===0)
 }
 const cloudStart=verts.length;
 for(let j=0;j<64;j++){
 let x=random()*2200-1100,z=random()*2200-1100,y=280+random()*190;
 for(let k=0;k<6;k++)solid('rock',x+32*k,y+random()*12,z+random()*42,61,12+sin(k*PI/5)*(16+random()*36),46,cloud)
 }
 const terrainVerts=verts.splice(0,cloudStart),terrainColors=colors.splice(0,cloudStart);
 const clouds=finish();clouds.material=mist;
 verts=terrainVerts;colors=terrainColors;
 for(let [x,z] of [[100,-132],[-181,-277],[45,-575],[390,440],[-735,372],[826,-612]]){
 if(level===1&&Math.abs(x-canyonX(z))<176||level===0&&farmDistance(x,z)<1.1)continue;
 let y=terrain(x,z);
 if(y<5)continue;
 if(level===1){
 if(x===-181||x===390){spire(x,y,z);continue}
 for(let k=-1;k<=1;k+=2)solid('tower',x+k*29,y+28,z,17,89,16,rock,k*.21);
 solid('rock',x,y+70,z,39,11,13,grass);
 solid('rock',x,y+65,z,41,7,14,rock);
 for(let side of [-1,1])for(let k=0;k<3;k++)
 solid('tower',x+side*(31-k*5),y+8+k*21,z,20-k*2,7,18-k,0xf4a258,side*.21);
 continue
 }
 let red=level?0x265074:0xe04632,white=0xfff6de;
 if(level===2){if(x===100)observatory(x,y,z);else cottage(x,y,z,red)}
 else if(x<0||x===45)windmill(x,y,z);
 else{
 solid('tower',x,y+11,z,8,47,8,white);
 solid('tube',x,y+24,z,6.7,8,6.7,red);
 solid('tube',x,y+35,z,8,2,8,0x283b4a);
 solid('tube',x,y+39,z,5,6,5,0xffcd59);
 solid('cone',x,y+45,z,8,7,8,red);
 for(let n=0;n<10;n++){
 let a=n*PI/5;
 solid('box',x+5*sin(a),y+39,z+5*cos(a),.5,7,.5,0x233c52);
 solid('box',x+7*sin(a),y+37,z+7*cos(a),.32,3,.32,0x233c52)
 }
 for(let n=0;n<3;n++)solid('box',x,y+6+n*6,z+7.45-n*.43,1.8,3,.6,0x183d5a);
 }
 for(let k=0;k<5;k++){
 let a=x-(level===2?34:26)-k*17,b=z-12+18*sin(k*2),h=terrain(a,b);
 if(h<5||Math.abs(terrain(a-6,b)-terrain(a+6,b))>10)continue;
 cottage(a,h,b,red)
 }}
 for(let j=0;j<105;j++){
 let x=j?random()*2200-1100:-37,z=j?random()*2200-1100:-152;
 if(terrain(x,z)>0||level!==0)continue;
 solid('rock',x,0,z,7,2,2.6,0x75443b);
 solid('box',x,8,z,.36,16,.36,0x603634);
 for(let side of [-1,1]){
 let c=C(side===1?0xfffcdf:0xffa566);
 point(x,3,z,c);point(x+side*6,3,z,c);point(x,side===1?17:13,z,c)
 }}
 for(let [x,y,z,r] of [[-45,116,-234,14],[21,143,-337,10],[332,195,306,18],[-460,220,420,19]]){
 if(level!==0)continue;
 let fabric=x>0?0x308e9b:0xe95837;
 solid('rock',x,y,z,r,r*1.15,r,fabric);
 solid('tube',x,y,z,r*.975,r*.39,r*.975,0xffbf49);
 solid('cone',x,y-r*1.05,z,r*.73,r*.89,r*.73,fabric,PI);
 for(let side of [-1,1]){
 solid('box',x+side*.14*r,y-1.37*r,z,.23,.33*r,.23,0x52362a);
 solid('tube',x,y+side*r*.39,z,r*.975,r*.07,r*.975,0xffefce)
 }
 solid('box',x,y-r*1.59,z,r*.32,r*.33,r*.32,0x674130)
 }
 if(level===0){festival();farmland()}
 if(level===1){caravan();stoneBridges();viaduct(36,-408,104,5);viaduct(-698,490,137,5)}
 if(level===2)winter();
 land=sectionLand(finish());land.add(clouds);
 if(level===0)land.add(streamers());
 recording=false;
 if(level===2){
 trainCars();
 for(let sign of [-1,1]){
 solid('box',0,-4,0,.95,9,.95,0x263854);
 solid('box',0,-14,0,16,13,10,0xdd3b27);
 solid('box',0,-11,0,16.4,6,10.4,0x284e68);
 for(let x of [-6,0,6])solid('box',x,-11,0,.66,7,10.6,0xffdfad);
 solid('box',0,-7,0,17,1.6,11,0xfff7df);
 let cabin=finish();cabin.name='cabin';cabin.position.z=-254+sign*8;land.add(cabin)
 }}
 for(let coords of mills){
 for(let j=0;j<4;j++){
 let a=PI*.5*j;
 solid('box',11*cos(a),11*sin(a),0,23,.9,.9,0x5d3425,a);
 solid('box',15*cos(a)-2*sin(a),15*sin(a)+2*cos(a),0,15,3.8,.55,0xfff1c8,a);
 solid('box',21*cos(a)-2*sin(a),21*sin(a)+2*cos(a),0,2,3.8,.64,0xcf593c,a)
 }
 solid('rock',0,0,0,2.5,2.5,2.5,0x8f4225);
 let rotor=finish();rotor.name='mill';rotor.position.set(...coords);land.add(rotor)
 }
 }
 recording=false;tiles=[];
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
 if(level===3&&(a||b))continue;let m=land.clone();m.position.set(a*size,0,b*size);tiles.push(m);scene.add(m)
 }
 reset();menu()
}
// A sparse, camera-centered volume of snow. Wrap only at its faded edges.
const snowDots=[];
for(let i=1;i<=920;i++)snowDots.push(82*sin(i*79),82*cos(i*37),82*sin(i*17));
const snowGeometry=new T.BufferGeometry();
snowGeometry.setAttribute('position',new T.Float32BufferAttribute(snowDots,3));
const snowfall=new T.Points(snowGeometry,new T.ShaderMaterial({
 uniforms:{time:uniforms.time,offset:uniforms.offset},transparent:true,depthWrite:false,
 vertexShader:`
 uniform float time;
 uniform vec2 offset;
 varying float alpha;
 void main(){
  vec3 p=position+vec3(1.7*sin(time+position.z),-time*2.8,time*.52);
  vec3 delta=mod(p-vec3(offset.x,0.,offset.y)-cameraPosition+63.,126.)-63.;
  alpha=.73*smoothstep(3.,14.,length(delta))*(1.-smoothstep(29.,62.,length(delta)));
  gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+delta,1.);
  gl_PointSize=clamp(69./length(delta),1.,6.);
 }`,
 fragmentShader:`
 varying float alpha;
 void main(){gl_FragColor=vec4(.94,.98,1.,alpha*(1.-smoothstep(.14,.5,length(gl_PointCoord-.5))));}`
}));
snowfall.frustumCulled=false;scene.add(snowfall);
const pilot=new T.Group();scene.add(pilot);
solid('rock',0,0,.2,.39,.33,.94,0x233651);
solid('rock',0,.3,-.56,.36,.37,.36,0xed7732);
solid('tube',0,.23,-.56,.37,.13,.37,0x542d27);
solid('rock',0,.18,-.24,.48,.19,.41,0xda3221);
for(let s of [-1,1])solid('rock',s*.19,-.06,1,.15,.17,.74,0x432939);
pilot.add(finish());
const wings=[-1,1].map(s=>{
 for(let j=0;j<11;j++){
 let u=j/10;
 solid('rock',s*(.43+3.27*u),.13+u*u*.29,.24+u*.25,.45,.104,1.12-.46*u, j>7?0xffc05a: j%2?0xffedc6:0xfff9e8,0,s*u*.55)
 }
 solid('rock',s*1.62,.19,-.36,1.72,.17,.35,0xfff6d9,s*.065,-s*.13);
 let m=finish();pilot.add(m);return m
});
solid('box',0,0,1,.26,.055,2,0xea3722);
const scarf=finish();scarf.position.set(0,.3,-.2);pilot.add(scarf);
// Banking gulls over the open water.
const flock=new T.Group();scene.add(flock);
for(let j=0;j<9;j++){
 for(let k of [-1,1]){
 let a=C(0xfff8df),b=C(0x345269);
 point(0,0,-.52,a);point(k*1.44,.55,.14,a);point(0,0,.52,a);
 point(k*1.44,.55,.14,b);point(k*2.41,.24,.57,b);point(k*1.04,.33,.28,b)
 }
 let gull=finish();flock.add(gull)
}
let diveTime=0,streamline=0,rise=0;
const boostSeconds=3,rechargeSeconds=15;
let reserve=boostSeconds,boosting=false,spent=false,glow=0;
let cameraPitch=0,path=0,airspeed=22,fall=0,load=1,stick=0,stalled=false,crash=0;
let pos=V(),yaw,pitch,bank,beat,flyTime=0,keys={},pad=null,previous=[],queued=false;
function reset(){
 reserve=boostSeconds;boosting=spent=false;glow=0;
 diveTime=streamline=rise=0;
 uniforms.offset.value.set(0,0);pos.set(0,level===3?144:level===2?135:124,level===3?677:0);yaw=pitch=bank=beat=0;
 airspeed=22;load=1;cameraPitch=path=fall=stick=crash=0;stalled=queued=false;camera.fov=60;camera.updateProjectionMatrix()
}
try{ $('instruments').checked=localStorage.getItem('driftwing.instruments')!=='off' }catch{}
$('instruments').onchange=()=>{try{localStorage.setItem('driftwing.instruments',$('instruments').checked?'on':'off')}catch{}};
function help(){
 $('padSound').hidden=!pad;
 $('padToggle').hidden=!pad;
 $('controls').innerHTML=pad?'Left stick &nbsp; Bank & pitch <b>A</b> Flap <b>B</b> Hold to boost <b>X</b> Brake<br><b>View</b> Restart <b>Y</b> Camera <b>Menu</b> Pause <b>LB / RB</b> Landscape':'Arrows or WASD &nbsp; Bank & pitch <b>Space</b> Flap <b>E</b> Hold to boost<br>Shift &nbsp; Brake <b>R</b> Restart <b>C</b> Camera <b>Esc</b> Pause';
 $('hint').textContent=pad?'Push forward to dive · Pull back to climb · Tap A to flap · Hold to recover':'↑ Dive　 ↓ Pull up　 ← → Bank　 Tap Space to flap · Hold to recover';
}
function menu(){
 flightAudio.setPlaying(false);
 playing=false;keys={};queued=false;$('menu').hidden=false;$('pause').hidden=true;$('hint').style.opacity=0;
 $('mode').textContent=started?'Flight paused':'Free flight';
 $('go').innerHTML=(started?'Resume':'Take flight')+'<span>↗</span>';help()
}
function play(){
 if(playing)return;
 flightAudio.setPlaying(true);
 flyTime=started?10:0;playing=started=true;$('menu').hidden=true;$('pause').hidden=false;$('hint').style.opacity=flyTime?0:1;
 document.activeElement.blur()
}
$('go').onclick=play;$('pause').onclick=menu;$('prev').onclick=()=>build(level-1);$('next').onclick=()=>build(level+1);
onblur=()=>{if(playing)menu()};
onkeydown=e=>{
 if((e.target===$('instruments')||e.target===$('sound'))&&e.code==='Space')return;
 if(['Space','ArrowDown','ArrowUp','ArrowRight','ArrowLeft'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 keys[e.code]=true;
 if(!playing){
 if(['ArrowRight','KeyD'].includes(e.code))build(level+1);
 if(['ArrowLeft','KeyA'].includes(e.code))build(level-1);
 if(e.code==='Space'||(e.code==='Enter'&&document.activeElement===document.body)||(started&&e.code==='Escape'))play();
 return
 }
 if(e.code==='Escape')menu();
 if(e.code==='KeyC')first=!first;
 if(e.code==='KeyR'){reset();keys={}}
 if(e.code==='Space')queued=true;
};
onkeyup=e=>keys[e.code]=false;
const down=(a,b)=>+(!!keys[a]||!!keys[b]);
function gamepad(){
 let old=!!pad;pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p&&p.mapping==='standard');
 if(old!==!!pad)help();
 const buttons=pad?pad.buttons.map(b=>b.pressed):[],tap=i=>buttons[i]&&!previous[i];
 if(playing){
 if(tap(9))menu();else if(tap(3))first=!first;
 if(tap(0))queued=true; if(tap(8))reset()
 }else if(tap(1))$('sound').click();
 else if(tap(2))$('instruments').click();
 else if(tap(0)||tap(9))play();
 else if(tap(4)||tap(14))build(level-1);else if(tap(5)||tap(15))build(level+1);
 previous=buttons
}
const axis=i=>{let v=pad?.axes[i]||0;return Math.sign(v)*max(0,Math.abs(v)-.14)/.86};
const approach=(a,b,n)=>a+(b-a)*(1-exp(-n));

function hit(){
 if(pos.y<=terrain(pos.x,pos.z)+.55)return true;
 if(level===2)for(let c of tiles[4].children){
 if(c.name==='train'&&pos.y>101&&pos.y<120){
  const x=wrap(pos.x-c.position.x),z=wrap(pos.z-c.position.z),a=c.rotation.y;
  if(Math.abs(x*cos(a)-z*sin(a))<13&&Math.abs(x*sin(a)+z*cos(a))<5.4)return true
 }
 if(c.name==='cabin'&&Math.abs(wrap(pos.x-c.position.x))<8.4&&Math.abs(wrap(pos.z-c.position.z))<5.7&&Math.abs(pos.y-c.position.y+14)<7)return true
 }
 for(let o of obstacles){
 let y=pos.y-o.y;
 if(o.type==='box'&&o.rz){
 let z=wrap(pos.z-o.z);
 if(Math.abs(z)>o.d+.4)continue;
 let x=wrap(pos.x-o.x);
 if(Math.abs(x*cos(o.rz)+y*sin(o.rz))<o.w+.4&&Math.abs(y*cos(o.rz)-x*sin(o.rz))<o.h+.4)return true;
 continue
 }
 if(Math.abs(y)>o.h+.45)continue;
 let x=wrap(pos.x-o.x),z=wrap(pos.z-o.z);
 if(o.type==='box'){
 if(Math.abs(x)<o.w+.4&&Math.abs(z)<o.d+.4)return true
 }else{
 let t=(y/o.h+1)*.5;
 let r=o.type==='cone'?(o.rz===PI?t:1-t):o.type==='tower'?1-.32*t:o.type==='rock'?Math.sqrt(max(0,1-(y/o.h)**2))*.95:1;
 if(((x+sin(o.rz)*y)/(o.w*r+.4))**2+(z/(o.d*r+.4))**2<1)return true
 }
 }
 return false
}
const beatLength=.86, downstroke=.36;
const clamp=(x,lo,hi)=>max(lo,min(hi,x));
const stallSpeed=15.5;
const horizontal=()=>airspeed*cos(path);
// Stagger the thermals across the repeating maps, including the seams.
// Local offsets keep their cores away from ridges and bridge decks.
const currents=[
 [[82,-233],[322,487],[542,1187],[782,-413],[1062,247],[-1078,1027],[-958,-693],[-638,87],[-398,747],[-158,-933]],
 [[-88,-208],[212,492],[412,-1168],[712,-448],[868,355],[1092,992],[-968,-668],[-808,32],[-568,752],[-328,-948]],
 [[87,-229],[307,451],[487,1191],[867,-529],[1107,231],[-1003,951],[-873,-689],[-653,11],[-393,751],[-173,-1029]],
 [[105,402],[-690,-188],[0,-755],[618,-165]]
];
const radius=120;
function smooth(t){
 t=clamp(t,0,1);
 return t*t*(3-2*t)
}
function updraft(){
 let strength=0;
 for(const [x,z] of currents[level]){
  const distance=Math.hypot(wrap(pos.x-x),wrap(pos.z-z));
  strength=max(strength,smooth((radius-distance)/76))
 }
 return strength*smooth((520-pos.y)/160)
}

// Airspeed and path are relative to the surrounding air. Integrate
// vertical wind separately so it can't fake forward speed in a stall.
function advanceFlight(dt,turn,pull,brake){
 const g=9.81, v=airspeed, pressure=v*v;
 stick=approach(stick,pull,dt*4.8);
 bank=approach(bank,turn*.94,dt*3);
 diveTime=pull<-.72&&!brake&&!keys.Space&&!previous[0]&&!queued&&!beat?diveTime+dt:0;
 streamline=approach(streamline,diveTime>=1.9&&path<-.85?1:0,dt*5);

 if(!beat&&(keys.Space||previous[0]||queued)){beat=beatLength;queued=false;flightAudio.flap()}
 const phase=(beatLength-beat+dt*.5)/downstroke;
 const stroke=phase<1?sin(PI*phase):0;
 beat=max(0,beat-dt);

 // A deliberate dive keeps flow along the wings even with little ground speed.
 const forward=horizontal(), vertical=v*sin(path);
 const diving=stick<-.42||(path<-.55&&v>18&&!stalled);
 if(diving||forward>stallSpeed+1.5)stalled=false;
 else if(forward<stallSpeed)stalled=true;
 fall=approach(fall,stalled?1:0,dt*5);
 if(stalled){
  // Separated flow: falling faster no longer restores wing lift.
  const vx=forward+dt*(42*stroke-(.48+(brake?.7:0))*forward);
  const vy=vertical+dt*(36*stroke-g-.009*vertical*Math.abs(vertical));
  airspeed=Math.hypot(vx,vy);
  path=Math.atan2(vy,vx);
  pitch=approach(pitch,-.22+.49*stick,dt*4);
  load=approach(load,0,dt*6);
  pos.y+=(vertical+vy)*.5*dt;
  return (forward+vx)*.5*dt
 }
 // Shallow trim keeps the glide from replacing all the speed lost to drag.
 const trim=clamp((v-22)*.045,-.082,.09);
 // Bank into a slightly shallower dive so the turn covers ground.
 const bankLoss=1-cos(bank);
 const target=trim+Math.abs(stick)*((stick<0?-1.31+.46*bankLoss:.92)-trim);
 const curvature=clamp((target-path)*1.65,-.94,1.05);
 const demand=(g*cos(path)+v*curvature)/(1-.72*bankLoss);
 // Allow a loaded pull-out to support both the turn and the climb.
 const capacity=min(33+24*bankLoss*max(0,stick),pressure*.046);
 const normal=clamp(demand,-9,capacity);

 // Fold the wings in a dive. Loaded turns and pull-outs cost more
 // than straight flight, and the air brake gets stronger with speed.
 const tuck=max(0,-stick);
 const drag=pressure*(.0042-.0019*tuck-.001*streamline+(brake?.017:0))
           +1.6*normal*normal/max(100,pressure)+fall*2.5+3.2*bankLoss;
 const thrust=stroke*clamp(20+(22-v)*1.6,0,34);
 const force=normal+stroke*7*(1-tuck);
 const bend=(force*cos(bank)-g*cos(path))/v;
 const midPath=path+bend*dt*.5;
 const diveGain=3.6*streamline*max(0,-sin(midPath));
 airspeed=max(1,v+(thrust+diveGain-drag-g*sin(midPath))*dt);
 path=clamp(path+bend*dt,-1.48,1.25);
 // Asymmetric wing steering survives unloading the wings on entry.
 // Limit lateral acceleration in the tuck so faster dives carve wider arcs.
 const steering=min(pressure*.04,(19-5*streamline)*smooth(tuck/.75));
 const lateral=max(force,steering)*sin(bank);
 yaw+=dt*clamp(lateral/max(9,v*cos(midPath)),-1.25,1.25);

 // The rider leans into a maneuver before the trajectory catches up.
 pitch=approach(pitch,path+clamp((target-path)*.42,-.38,.4),dt*7);
 load=approach(load,force/g,dt*6);
 const distance=(v+airspeed)*.5*dt;
 pos.y+=distance*sin(midPath);
 if(pos.y>2480&&path>0)path*=exp(-dt*(pos.y-2480)*.018);
 return distance*cos(midPath)
}
const facing=()=>pitch-.14*fall;
function boost(dt,held){
 if(!held)spent=false;
 boosting=!!held&&!spent&&reserve>0;
 if(!boosting){
  reserve=min(boostSeconds,reserve+dt*boostSeconds/rechargeSeconds);
  return
 }
 // Apply the impulse on the rider's longitudinal axis. Roll leaves that
 // axis unchanged, and the velocity can still lag well behind the nose.
 const burn=min(dt,reserve),impulse=32*burn;
 const vx=horizontal()+impulse*cos(facing());
 const vy=airspeed*sin(path)+impulse*sin(facing());
 path=Math.atan2(vy,vx);
 airspeed=Math.hypot(vx,vy);
 reserve-=burn;
 if(reserve<1e-8){reserve=0;spent=true}
}
function fly(dt){
 if(crash){
 crash-=dt;
 if(crash<=0){reset();keys={};flyTime=8}
 return
 }
 flyTime+=dt;if(flyTime>6)$('hint').style.opacity=0;
 let turn=axis(0)||down('ArrowRight','KeyD')-down('ArrowLeft','KeyA');
 let pull=axis(1)||down('ArrowDown','KeyS')-down('ArrowUp','KeyW');
 let brake=down('ShiftLeft','ShiftRight')||previous[2];
 const wind=updraft(),prior=rise;
 boost(dt,keys.KeyE||previous[1]);
 const travel=advanceFlight(dt,turn,pull,brake);
 // A bounded acceleration toward the local wind speed carries through exits.
 rise+=clamp((26*wind-rise)*1.55,-9,12)*dt;
 pos.y+=(prior+rise)*.5*dt;
 let x=pos.x+sin(yaw)*travel,z=pos.z-cos(yaw)*travel;
 pos.x=wrap(x);pos.z=wrap(z);
 uniforms.offset.value.x+=x-pos.x;uniforms.offset.value.y+=z-pos.z;

 if(hit()){
 crash=1.65;beat=0;queued=boosting=false;$('hint').style.opacity=0
 }
}
// Tapered, independently drifting wisps trace the rising air. One shared
// geometry and material for all landscapes, with no per-frame particle churn.
const wisps=new T.BufferGeometry(),samples=[],indices=[];
for(let j=0;j<46;j++){
 for(let k=0;k<=16;k++){
  const n=samples.length/3;
  samples.push(k/16,-1,j,k/16,1,j);
  if(k<16)indices.push(n,n+1,n+2,n+2,n+1,n+3)
 }
}
wisps.setAttribute('position',new T.Float32BufferAttribute(samples,3));
wisps.setIndex(indices);
const breeze=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
 uniforms:{time:uniforms.time,tint:{value:C()}},
 vertexShader:`
 uniform float time;
 varying float alpha;
 void main(){
  float t=position.x, id=position.z;
  float seed=fract(id*.618034+modelMatrix[3].x*.001);
  float h=fract(id*.413+time*(.034+.014*seed));
  float a=id*2.4+h*3.6+t*(.42+.32*seed);
  float r=21.+seed*74.+4.*sin(a*2.);
  float y=h*520.+t*(13.+13.*seed)+position.y*1.65*sin(t*3.14159);
  vec4 mv=modelViewMatrix*vec4(r*cos(a),y,r*sin(a),1.);
  alpha=.63*(1.-smoothstep(340.,510.,y))*smoothstep(0.,30.,y)
       *(1.-smoothstep(450.,1000.,length(mv.xyz)))*smoothstep(6.,48.,length(mv.xyz));
  gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`
 uniform vec3 tint;
 varying float alpha;
 void main(){gl_FragColor=vec4(tint,alpha);
 #include <colorspace_fragment>
 }`
});
const plumes=currents[0].map(()=>{
 const mesh=new T.Mesh(wisps,breeze);
 mesh.frustumCulled=false;scene.add(mesh);return mesh
});
// Twin streams of starlight. A shared curve carries the ribbons and sparks
// from the animated wingtips, or past the edge of the first-person view.
const lightWake=new T.Group();scene.add(lightWake);
const wakeParams={time:uniforms.time,power:{value:0},inside:{value:false},
 tips:{value:[V(),V()]},aspect:{value:1}};
function wakeLayer(sparks){
 const data=[],triangles=[];
 for(let side=0;side<2;side++)for(let band=0;band<3;band++){
  for(let j=0;j<=48;j++){
   const n=data.length/3,id=side*3+band;
   if(sparks){data.push(j/49,id,0);continue}
   data.push(j/48,id,-1,j/48,id,1);
   if(j<48)triangles.push(n,n+1,n+2,n+2,n+1,n+3)
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(data,3));
 if(!sparks)geo.setIndex(triangles);
 const material=new T.ShaderMaterial({
  uniforms:wakeParams,defines:sparks?{SPARK:1}:{},transparent:true,depthWrite:false,
  side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
  uniform float time,power,aspect;
  uniform bool inside;
  uniform vec3 tips[2];
  varying vec4 ink;
  varying float edge;
  void main(){
   int side=int(position.y/3.);
   float s=side==0?-1.:1., band=mod(position.y,3.);
   float seed=fract(sin(dot(position.xy,vec2(81.7,53.3)))*736.3);
   float t=position.x;
   #ifdef SPARK
    t=fract(t+time*(.85+seed*.57));
   #endif
   float phase=band*2.094+8.*t-time*6.;
   vec3 p=tips[side]+vec3(s*(1.35*t+.43*t*cos(phase)),t*(.62*sin(phase)-.42),9.*t);
   if(inside)p=vec3(s*aspect*(5.6+.8*cos(phase)),1.6*sin(phase)-.75,-14.+12.*t);
   vec4 mv=modelViewMatrix*vec4(p,1.);
   vec3 hue=band<.5?vec3(1.,.76,.26):band<1.5?vec3(.32,1.,.94):vec3(1.,.56,.82);
   edge=position.z;
   ink=vec4(hue,power*(1.-smoothstep(.46,1.,t))*smoothstep(0.,.06,t));
   #ifdef SPARK
    mv.xy+=vec2(sin(seed*93.),cos(seed*61.))*(.14+t*1.35)*seed;
    gl_PointSize=clamp((26.+165.*pow(seed,5.))/max(2.,-mv.z),2.,38.);
    ink.a*=.6+.4*sin(seed*123.+time*11.);
   #else
    mv.y+=edge*(.06+.115*(1.-t))*(inside?.36:1.);
   #endif
   gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader:`
  varying vec4 ink;
  varying float edge;
  void main(){
   #ifdef SPARK
    vec2 q=abs(gl_PointCoord*2.-1.);
    float star=1.-smoothstep(.0,1.,q.x+q.y+13.*q.x*q.y);
    gl_FragColor=vec4(mix(ink.rgb,vec3(1.),star),ink.a*(star*2.+.33*exp(-4.*dot(q,q))));
   #else
    float d=abs(edge);
    gl_FragColor=vec4(mix(ink.rgb,vec3(1.),.82*exp(-45.*d*d)),ink.a*(.24*exp(-3.*d*d)+.78*exp(-30.*d*d)));
   #endif
  }`
 });
 const mesh=sparks?new T.Points(geo,material):new T.Mesh(geo,material);
 mesh.frustumCulled=false;lightWake.add(mesh)
}
wakeLayer(false);wakeLayer(true);
function updateWake(dt,fp){
 glow=approach(glow,boosting&&playing?1:0,dt*(boosting?19:9));
 lightWake.visible=playing&&!crash&&glow>.005;
 if(!lightWake.visible)return;
 const anchor=fp?camera:pilot;
 lightWake.position.copy(anchor.position);
 lightWake.quaternion.copy(anchor.quaternion);
 wakeParams.power.value=glow;
 wakeParams.inside.value=fp;
 wakeParams.aspect.value=camera.aspect;
 wings.forEach((wing,i)=>wakeParams.tips.value[i].set(i?3.55:-3.55,.4,.68)
  .multiply(wing.scale).applyQuaternion(wing.quaternion))
}
function view(deltaView=1/60){
 snowfall.visible=level===2;
 breeze.uniforms.tint.value.set([0xe6ffff,0xffedb8,0xc0faff,0xffd999][level]);
 plumes.forEach((mesh,i)=>{
  const center=currents[level][i];
  mesh.visible=!!center;
  if(center)mesh.position.set(pos.x+wrap(center[0]-pos.x),0,pos.z+wrap(center[1]-pos.z))
 });
 let bob=sin(age*1.6),angle=beat?-.86*sin((beatLength-beat)*PI*2/beatLength):.03*bob;
 let tumble=crash?1.65-crash:0,fp=first&&!crash;
 let warning=stalled&&!crash;
 const buffet=stalled?1:clamp((stallSpeed+2-horizontal())/2,0,1)*clamp(1+path*2,0,1);
 $('hud').hidden=!playing||!!crash||!$('instruments').checked;
 if(!$('hud').hidden){
  $('forward').textContent=horizontal().toFixed(1);
  $('forward').style.color=warning?'#ff997c':buffet?'#ffdc85':'';
  const climb=Math.round((airspeed*sin(path)+rise)*10)/10;
  $('vertical').textContent=(climb>0?'+':'')+climb.toFixed(1);
  $('elevation').textContent=Math.round(pos.y)
 }

 const flex=.065*(load-1)+.52*fall+.055*buffet*sin(age*19);
 const attitude=facing();
 if(level===3&&Math.hypot(pos.x,pos.z)>1490&&playing&&!warning){
 $('hint').textContent=pad?'Press View to return to the island':'Press R to return to the island';$('hint').style.opacity=1
 }else if($('hint').textContent.includes('return to')){help();$('hint').style.opacity=0}
 if(warning&&playing){$('hint').textContent=pad?'Stall · Push forward or hold A':'Stall · Dive or hold Space';$('hint').style.opacity=1}
 else if($('hint').textContent.startsWith('Stall')){help();$('hint').style.opacity=0}
 pilot.visible=!fp;pilot.position.copy(pos);pilot.position.y+=bob*.07+sin(min(PI,tumble*2.1))*3.2;
 pilot.rotation.set(attitude-tumble*4,-yaw,-bank+tumble*6.4+.065*buffet*sin(age*10),'YXZ');
 wings.forEach((m,i)=>{
  const side=i?1:-1;
  m.rotation.set(0,-side*1.32*streamline,side*(crash?.83*sin(tumble*9):(angle+flex)*(1-streamline)-.14*streamline),'YXZ');
  m.scale.set(1-.34*streamline,1,1-.46*streamline)
 });
 scarf.rotation.set(-.14-.88*fall+.065*sin(age*7),.21*sin(age*4)*(1-streamline),0);
 // Follow the path through a pull-out so the ground keeps approaching
 // after the nose rises. Dampen the small oscillations from each stroke.
 const framing=crash?-.24:.56*Math.atan2(airspeed*sin(path)+rise,horizontal())+.44*attitude;
 cameraPitch=approach(cameraPitch,framing,deltaView*5.5);
 let tilt=cameraPitch;
 let distance=fp?0:10.6*cos(tilt)+tumble*5;
 camera.position.copy(pos);camera.position.x-=sin(yaw)*distance;camera.position.z+=cos(yaw)*distance;
 camera.position.y+=fp?.37:3.5-10.6*sin(tilt)+tumble*2;
 camera.position.y=max(camera.position.y,terrain(camera.position.x,camera.position.z)+.6);
 let look=fp?attitude-.04-.22*fall:Math.atan2(pos.y-camera.position.y,distance)+.17;
 camera.rotation.set(look,-yaw,-bank*(fp?.36:.14),'YXZ');
 // Ease the field of view open as a dive builds, then settle during the climb.
 updateWake(deltaView,fp);
 let fov=approach(camera.fov,60+max(0,airspeed-26)*.37+glow*4,deltaView*3);
 if(Math.abs(camera.fov-fov)>.0001){camera.fov=fov;camera.updateProjectionMatrix()}
 $('veil').style.opacity=crash?max(0,1-crash/.48):0;
 flock.visible=level===0||level===2;
 if(flock.visible)flock.children.forEach((g,j)=>{
 let a=age*.117+j*.096;
 g.position.set(68*sin(a)-27,95+8*sin(a*2)+j%3*3,-155+53*cos(a)-j*5);
 g.rotation.set(.02,-PI/2+a,-.24+.18*sin(age*1.2+j),'YXZ')
 });
 sky.position.copy(camera.position);water.position.set(pos.x,0,pos.z);
 // Stay inside the outer edge of the 3x3 tiles, even over a corner.
 const extra=max(0,camera.position.y-420);
 scene.fog.far=level===3?2200+min(1180,extra):min(2260,1640+extra);
 uniforms.sight.value.set(scene.fog.near,scene.fog.far);
 tiles.forEach(t=>{
 let dx=max(0,Math.abs(t.position.x-camera.position.x)-1200);
 let dz=max(0,Math.abs(t.position.z-camera.position.z)-1200);
 for(let c of t.children){
 if(c.name==='section'){
  const bounds=c.geometry.boundingBox;
  const x=camera.position.x-t.position.x,z=camera.position.z-t.position.z;
  const gapX=max(0,bounds.min.x-x,x-bounds.max.x);
  const gapZ=max(0,bounds.min.z-z,z-bounds.max.z);
  c.visible=gapX*gapX+gapZ*gapZ<scene.fog.far**2;
  c.geometry.setDrawRange(0,pos.y>850?c.geometry.userData.high:Infinity);
  continue
 }
 c.visible=level===3||pos.y<=850;
 if(c.name==='mill')c.rotation.z=-age*.51;
 if(c.name==='train'){
  const rail=railAt(halfRail+36+age*23-c.userData.index*27);
  c.position.set(rail.x,102,rail.z);c.rotation.y=-rail.angle
 }
 if(c.name==='cabin'){
 let x=173*sin(age*.092+.62)*Math.sign(c.position.z+254);
 c.position.set(x,cable(x),c.position.z)
 }
 }
 t.visible=Math.hypot(dx,dz)<scene.fog.far+88;
 
 });
 uniforms.time.value=age
}
build(0);
let last=performance.now(),frames=0,elapsed=0;
function loop(now){
 let delta=(now-last)/1000,dt=min(.065,delta);last=now;age+=dt;
 gamepad();
 if(playing){
  const n=Math.ceil(dt*100);
  for(let k=0;k<n;k++)fly(dt/n);
  flightAudio.update(airspeed,rise,boosting,crash)
 }
 view(dt);renderer.render(scene,camera);
 if(playing&&delta<.25){
 elapsed+=delta;frames++;
 if(elapsed>3){
 if(frames/elapsed<39&&quality>.62){quality*=.79;resize()}
 frames=elapsed=0
 }}
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop);


