'use strict';
const T=THREE, $=id=>document.getElementById(id), scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.25,5600);

const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
document.body.prepend(renderer.domElement);
let quality=1,frames=0,elapsed=0,cpuTime=0,fastWindows=0;
function resetTiming(){
 frames=elapsed=cpuTime=fastWindows=0
}
function adaptResolution(delta,cpu){
 if(delta<=0||delta>=.25)return;
 elapsed+=delta;frames++;cpuTime+=cpu;
 if(elapsed<2)return;
 const fps=frames/elapsed;
 let next=quality;
 // CPU submission time is a rough lower bound. Fewer pixels won't help
 // when simulation and submission already occupy most of the frame.
 if(fps<50&&cpuTime<elapsed*.8)next=Math.max(.6,quality-.08);
 fastWindows=fps>=57?fastWindows+1:0;
 if(fastWindows>=3){next=Math.min(1,quality+.04);fastWindows=0}
 frames=elapsed=cpuTime=0;
 if(next!==quality){quality=next;resize()}
}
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
 ['Frostpine Lake',0x21355c,0x405582,0x376b96,0x8ebccc,0xeef7ff,0x87a0c6,0xe9f3ff,0x7783a0,0x859ac0],
 ['Lamplight City',0x040a23,0x43365f,0x101833,0x263253],
 ['Jade Narrows',0x5099b1,0xffedd7,0x146965,0x69cdc0,0x99c763,0x286d57,0xe5ce98,0x657e75,0xfffaf2],
 ['Dewdrop Hollow',0x538aa6,0xbde0d6,0x246974,0x83daca,0x89b558,0x246546,0xc6b982,0x587064,0xfff8de],
 ['Astral Tides',0x141448,0x996c8b,0x473685,0xaa92e2,0xbc85d5,0x6754ae,0xf8bcda,0x544084,0xffdefa],
 ['Cloud Nine',0x2378db,0xa4deff,0,0],
 ['Sunny Side Up',0x54bfff,0xfff2d2,0,0],
 ['Moonveil Reef',0x104350,0x020e1c,0,0]
];
let level=0,seed,land,tiles=[],playing=false,started=false,first=false,age=0;
function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const uniforms={region:{value:0},night:{value:0},topColor:{value:C()},horizon:{value:C()},sea:{value:C()},shoal:{value:C()},sun:{value:V()},offset:{value:new T.Vector2()},time:{value:0}};
// Match the sea and harbor lights to the horizontal fog used on land.
uniforms.sight={value:new T.Vector2()};
uniforms.shore={value:null};
// The sky and lake use the same periodic aurora waves. Sample all four
// harmonics with a single filtered lookup instead of evaluating per pixel.
uniforms.aurora={value:null};
function auroraTexture(){
 const width=4096,data=new Uint8Array(width*4);
 for(let i=0;i<width;i++){
  const q=(i+.5)*2*PI/width;
  data[4*i]=Math.round(127.5*(1+sin(3*q)));
  data[4*i+1]=Math.round(127.5*(1+sin(7*q)));
  data[4*i+2]=Math.round(127.5*(1+sin(19*q)));
  data[4*i+3]=Math.round(127.5*(1+sin(81*q)))
 }
 const tex=new T.DataTexture(data,width,1);
 tex.magFilter=tex.minFilter=T.LinearFilter;
 tex.wrapS=T.RepeatWrapping;tex.needsUpdate=true;
 return tex
}
const vertex='varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
function surface(geometry,body){
 const m=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:vertex,fragmentShader:`
 varying vec3 p;uniform vec3 topColor,horizon,sea,shoal,sun;uniform float night,time,region;uniform vec2 offset,sight;uniform sampler2D shore,aurora;
 vec4 waves(float q){return texture2D(aurora,vec2(q*.159154943,.5))*2.-1.;}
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
 if(region==7.){
  col=mix(horizon,topColor,1.-exp(-abs(d.y)*2.8));
  col=mix(col,vec3(.58,.82,1.),smoothstep(.0,.9,-d.y)*.72);
 }
 if(region==2.&&d.y>.047){
  float u=atan(d.x,-d.z);
  for(int i=0;i<2;i++){
   float q=u+float(i)*1.8+time*.024;
   vec4 wave=waves(q);
   float h=d.y-.19-.09*wave.x-.037*wave.y-.09*float(i);
   float veil=smoothstep(-.015,.028,h)*exp(-max(0.,h)*8.)*(.7+.17*wave.z+.09*wave.w);
   col+=mix(vec3(.035,.68,.51),vec3(.46,.19,.64),smoothstep(.01,.19,h))*veil;
  }
 }
 if(region==6.){
  vec3 cell=d*173.;
  float star=fract(sin(dot(floor(cell),vec3(37.1,71.2,12.7)))*43758.);
  col+=smoothstep(.945,1.,star)*exp(-19.*dot(fract(cell)-.5,fract(cell)-.5))*smoothstep(.04,.35,d.y);
  col+=vec3(.25,.12,.42)*exp(-18.*abs(d.y-.42-.18*d.x+.08*sin(8.*d.z+time*.04)));
 }
 if(region==9.){
  // A pool of refracted moonlight overhead, fading into deep water.
  float elevation=max(0.,d.y);
  float wave=sin(d.x*36.+time*.48+sin(d.z*31.))+.5*sin(d.z*74.-time*.62+d.x*19.);
  float radius=length(d.xz-vec2(.06,-.22))+.009*wave;
  float rays=.5+.5*sin(d.x*43.+.34*wave+time*.21);
  col=mix(horizon,topColor,pow(elevation,3.));
  col+=vec3(.18,.57,.5)*pow(elevation,2.)*(
   .62*exp(-5.*radius)+.085*rays*exp(-2.*radius)+.08*wave*exp(-4.*radius));
  col+=vec3(.58,.94,.85)*smoothstep(.8,1.,elevation)*(1.-smoothstep(.059,.089,radius));
 }else if(night>.5||region==2.){
 vec2 st=d.xz/(1.+max(0.,d.y))*220.;
 float r=fract(sin(dot(floor(st),vec2(17.17,47.31)))*1358.17);
 col+=smoothstep(.982,1.,r)*exp(-45.*dot(fract(st)-.5,fract(st)-.5))*smoothstep(.01,.25,d.y);
 col+=vec3(.76,.83,1.)*(.22*exp(-a*15.)+1.2*(1.-smoothstep(.034,.036,a)));
 }else col+=vec3(1.,.68,.32)*(.55*exp(-a*6.)+1.4*(1.-smoothstep(.048,.05,a)));`);
// Opaque terrain writes depth first, then water, then unobstructed sky.
sky.renderOrder=2;
const water=surface(new T.PlaneGeometry(9000,9000),`
 vec2 v=p.xz+offset;
 float footprint=length(fwidth(v));
 float rangeXZ=length(p.xz-cameraPosition.xz);
 if(rangeXZ>=sight.y){col=horizon;}else{
 float f=sin(v.y*.064+sin(v.x*.05))+sin(v.x*.024+v.y*.02+time*.25);
 col=mix(sea,shoal,.26+.13*f);
 float s=footprint>=1.6&&night<.5?0.:sin(v.y*2.+time*1.7+sin(v.x*.8+time))+sin(v.x*.46+v.y*.6+time)+sin(v.y*3.6-time);
 float light=pow(max(0.,dot(reflect(d,vec3(0,1,0)),sun)),35.);
 float sparkle=smoothstep(2.37-light,2.72-light,s)*(1.-smoothstep(.25,1.6,footprint));
 if(region==0.){
  float shallows=texture2D(shore,p.xz/2400.+.5025).r;
  col=mix(sea,shoal,.16+.064*f+.58*shallows);
 }
 col+=vec3(1.,.88,.62)*(light*.47+sparkle*(.49+light)*exp(-dist*.002));
 if(region==6.){
  float swell=sin(.018*v.x+time*.14+2.*sin(v.y*.011))+sin(v.y*.025+time*.18);
  col=mix(sea,shoal,.36+.19*swell+.06*f)+vec3(.42,.28,.32)*pow(.5+.25*swell,6.);
 }
 if(region==1.){
  float ripple=sin(v.y*.32+sin(v.x*.13+time*.52)+time*.82);
  col=mix(vec3(.027,.138,.19),vec3(.14,.41,.39),.42+.15*f);
  col+=vec3(1.,.54,.21)*(light*(.71+.19*ripple*(1.-smoothstep(1.,6.,footprint)))+.26*sparkle);
 }
 if(region==2.){
  float nearShore=texture2D(shore,fract(p.xz/2400.+.5)+.0025).r;
  float ripples=footprint>=8.?0.:sin(.65*v.y+sin(.076*v.x+time)+time*.7)*(1.-smoothstep(2.,8.,footprint));
  col=mix(vec3(.024,.114,.235),vec3(.127,.55,.62),.14+.036*f+.015*ripples+.81*nearShore);
  float u=atan(d.x,-d.z)+time*.024;
  vec4 wave=waves(u);
  float band=abs(-d.y-.22-.09*wave.x-.037*wave.y+.02*ripples);
  col+=vec3(.02,.19,.17)*exp(-11.*band)*(.68+.24*wave.z);
  col+=vec3(1.,.78,.79)*(light*.43+sparkle*.53*exp(-dist*.002));
 }
 if(night>.5){

 float glint=pow(max(0.,dot(reflect(d,vec3(0,1,0)),sun)),180.);
 col=vec3(.006,.023,.065)+vec3(.012,.039,.061)*(.5+.24*f);
 col+=vec3(.42,.62,.93)*glint*(.34+smoothstep(.1,2.7,s));
 float streak=sin(p.x*.18+sin(p.z*.5)*.8+time*.45)+sin(p.x*.065);
 vec2 quay=p.xz+vec2(4.*s+5.*sin(p.z*.1+time),0.);
 float spill=exp(-abs(quay.y-360.)*.007)*(1.-smoothstep(310.,495.,abs(quay.x)));
 spill+=exp(-abs(quay.y-224.)*.009)*(1.-smoothstep(216.,333.,abs(quay.x-739.)));
 float bars=.36+.36*sin(quay.x*.21)+.23*cos(quay.x*.061+2.);
 col+=vec3(1.,.37,.06)*spill*(.12+.88*max(0.,bars))*smoothstep(-1.,2.1,s)*(.48+.25*streak);
 }
 col=mix(col,horizon,smoothstep(sight.x,sight.y,rangeXZ));}
`);
water.renderOrder=1;water.rotation.x=-PI/2;
const seabed=surface(new T.PlaneGeometry(9000,9000),`
 vec2 v=p.xz+offset;
 float grain=1.-smoothstep(.35,2.,length(fwidth(v)));
 float ripple=sin(.76*v.y+.8*sin(.095*v.x)+.65*sin(.154*v.y+.08*v.x));
 float dune=sin(.026*v.y+1.5*sin(.015*v.x))+.35*sin(.044*v.x+.013*v.y);
 float light=.86+.16*dune+.125*grain*ripple;
 col=mix(vec3(.095,.112,.091)*light,horizon,smoothstep(70.,960.,dist));
`);
seabed.rotation.x=-PI/2;seabed.renderOrder=1;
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
 vec2 uv=vec2(abs(side.x)>.5?block.z:block.x,block.y-2.)/vec2(5.5,6.);
 float r=fract(sin(dot(floor(uv),vec2(33.7,18.5))+floor(dot(block,side)+.1))*457.11);
 vec2 q=abs(fract(uv)-.5);
 float w=max(q.x*1.68,q.y*1.62);
 float aa=min(.6,length(fwidth(uv))*.39);
 float pane=1.-smoothstep(.43-aa,.49+aa,w);
 vec3 glow=mix(vec3(1.,.31,.055),vec3(1.,.73,.36),fract(r*7.));
 totalEmissiveRadiance+=glow*step(.49,r)*(pane*.65+.27*exp(-w*w*3.));
 }
 `);
};
let highCount=0,obstacles=[],ground=[],recording=false;

function island(x,z){
 const a=Math.atan2(z+195,x);
 const bay=1-Math.hypot(x/695,(z+195)/602)+.035*sin(5*a)+.024*cos(9*a);
 // Retain the original level apron and runway on the western peninsula.
 const west=1-Math.hypot((x+503)/562,(z+211)/537);
 const north=1-Math.hypot((x+20)/645,(z+475)/573);
 const east=1-Math.hypot((x-456)/555,(z+310)/445);
 const d=370*max(bay,west,north,east)+7*sin(x*.043)*cos(z*.032);
 const terrace=min(497-Math.abs(x),z+535,352-z);
 let y=min(8,max(d,terrace));
 // Carve the marina to the edge of the boardwalk, then round off the headlands.
 y=min(y,max(350-z,Math.abs(x)-336));
 const corner=Math.hypot(max(0,Math.abs(x)-414)/98,max(0,z-250)/106);
 y=min(y,8+52*(1-corner)+max(0,276-z)*2);
 // Cut back the eastern headland under the suspension bridge.
 y=min(y,8+max(475-x,210-z, z-408));
 for(const [u,v,w,h] of cityHills){
  const r=Math.hypot((x-u)/w,(z-v)/(w*.76));
  y+=(h-8)*smooth((1-r)/.53)
 }
 // Keep the promenade on a flat terrace and let the banks fall into the bay.
 const u=(x-bankX)/bankRX,v=(z-bridgeZ)/bankRZ,r=Math.hypot(u,v);
 if(r<1.2){
  const a=Math.atan2(v,u);
  y=max(y,min(parkY,166*(1-r+.034*sin(5*a)+.022*cos(9*a))))
 }
 return y
}
const cityHills=[[-262,-738,274,109],[485,-689,220,102],[751,-211,164,64],[-577,174,105,48]];
// Ranges refer to the static land buffer. The cloud pass temporarily
// sets that buffer aside, then restores it before sectionLand runs.
const detailRanges=[];
function nearDetail(start){
 detailRanges.push({start,end:verts.length,kind:'near'})
}
function tree(x,y,z,r,pine,blossom=false){
 if(level===0&&inClearing(x,z))grassShade(x,y,z,r*.92,r*.75);
 const start=verts.length;
 let trunk=level===2?0x584439:0x674537;
 solid('box',x,y+r*.21,z,r*.18,r*1.04,r*.18,trunk);
 if(pine){
 for(let k=0;k<3;k++){
 let w=r*(.64-.125*k);
 solid('cone',x,y+r*(.87+k*.41),z,w,r*1.29,w,[0x18544b,0x277464,0x489178][k]);
 if(level===2)solid('cone',x,y+r*(1.03+k*.41),z,w*.83,r*1.08,w,0xeff9ff)
 }
 }else{
 let shade=blossom?[0xd97d70,0xffb49e,0xffd1b1]:level===3?[0x167455,0x34955c,0x75b650]:
 level===0&&sin(x*.17+z*.09)>0?[0x35774e,0x589a45,0x8bbd4d]:[0x428441,0x75ad42,0xb1cd4e];
 solid('rock',x,y+r,z,r*.82,r*.82,r*.76,shade[0]);
 solid('rock',x+r*.35,y+r*1.38,z,r*.61,r*.61,r*.66,shade[1]);
 solid('rock',x-r*.28,y+r*1.5,z,r*.56,r*.55,r*.59,shade[2])
 }
 if(level===3)return; // City scenery uses a separate, unsectioned mesh.
 nearDetail(start);
 const proxy=verts.length;
 // Closed four-sided crowns keep the silhouette visible from below.
 function crown(base,width,top,color){
  const c=C(color);
  for(let k=0;k<4;k++){
   const a=k*PI/2,b=a+PI/2;
   const u=x+width*cos(a),v=z+width*sin(a),s=x+width*cos(b),t=z+width*sin(b);
   point(u,base,v,c);point(x,top,z,c);point(s,base,t,c);
   point(u,base,v,c);point(s,base,t,c);point(x,y,z,c)
  }
 }
 if(pine){
  crown(y+r*.31,r*.69,y+r*2.32,0x18544b);
  crown(y+r*.72,r*.57,y+r*2.39,level===2?0xeff9ff:0x489178)
 }else crown(y+r,r*.96,y+r*2,blossom?0xffa9c1:0x67a946);
 detailRanges.push({start:proxy,end:verts.length,kind:'far'})
}

function cottage(x,y,z,roof){
 if(level===0)grassShade(x,y,z,11,8);
 let wood=0x653e2f;
 solid('box',x,y-1,z,12,17,11,level===2?0xbb7046:0xffefbe);
 for(let side of [-1,1]){
 solid('box',x+side*3.5,y+9,z,9,1.25,14,roof,-side*.49);
 if(level===2)solid('box',x+side*3.5,y+9.8,z,9,.8,14,0xfdfaff,-side*.49);
 const trim=verts.length;
 for(let end of [-1,1]){
 solid('box',x+side*3.7,y+4.5,z+end*5.6,2.2,2.5,.35,level?0xffcf67:0x26556a);
 solid('box',x+side*3.7,y+3.1,z+end*5.8,2.8,.35,.8,wood)
 }
 nearDetail(trim);
 }
 solid('box',x,y+8,z,6,3.6,level===0?11.3:11,wood);
 solid('box',x,y+2.7,z+5.5,2.6,5.4,.4,wood);
 solid('box',x+3,y+11,z-3,1.8,5,1.8,0x984731)
}
let mills=[];
function windmill(x,y,z){
 solid('tower',x,y+10,z,10,46,10,0xffedc2);
 solid('cone',x,y+39,z,10,13,10,0xb6492f);
 solid('tube',x,y+19,z,11,1,11,0x6e402a);
 solid('box',x,y+5,z+9,4,11,1,0x643429);
 for(let i of [-1,1])solid('box',x+i*4,y+14,z+7,2,4,2,0x304655);
 mills.push([x,y+30,z+10])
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
function streamers(r,color,phase){
 const xyz=[],rgb=[],uv=[],indices=[];
 for(const side of [-1,1]){
  const tint=C(side===1?color:0xffdb7e);
  for(let i=0;i<=20;i++){
   const t=i/20,n=xyz.length/3;
   if(i<20)indices.push(n,n+1,n+2,n+1,n+2,n+3);
   for(const edge of [-1,1]){
    xyz.push(-(3.6+4*t)*r,r*(side*.77+edge*.095*(1-.8*t)),0);
    rgb.push(tint.r,tint.g,tint.b);uv.push(t,side+phase)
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
 for(const [x,z] of [[-247,-266],[-787,452],[548,735]]){
  const y=max(terrain(x,z),terrain(x+104,z))+27;
  for(const a of [x,x+104]){
   solid('tube',a,y/2,z,.56,y+4,.56,0x815338);
   solid('rock',a,y+2,z,1.65,1.6,1.65,0xffba37)
  }
  bunting(x,y,z,104,9,21)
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
   tree(x+j*58,28,z+181,10,false,tulips);
   tree(x+j*58,28,z-181+(tulips&&j===-1?6:0),9,false,tulips)
  }
  windmill(x+271,28,z+38);
  bunting(x+146,55,z+109,76,8,18)
 }
}
// Each clearing has a center, two radii and a finished elevation.
// Keep the transition outside the footprints of the buildings and paths.
const cloverSites=[
 [112,-158,55,48,16],[-195,-290,108,76,53],
 [45,-575,151,103,89],[-735,385,122,129,28],[600,670,141,112,21]
];
const siteDistance=([a,b,w,d],x,z)=>Math.hypot((x-a)/w,(z-b)/d);
// Broad tidal channels follow saddles between the original hills. The first
// and last points of the main passage meet across the repeating map.
const soundChannels=[
 [[-1200,56,275],[-928,94,248],[-691,149,186],[-381,59,268],[-52,-34,294],
  [283,-61,300],[419,88,171],[526,104,161],[839,25,205],[1200,56,275]],
 [[-935,63,210],[-935,-371,202],[-1058,-743,174],[-1130,-1063,215],[-931,-1184,202]],
 [[286,-99,206],[458,-363,172],[476,-519,131],[357,-651,157],[267,-836,224],[197,-1052,163]],
 [[-18,5,192],[99,305,158],[143,538,259],[166,775,174],[395,839,126],[610,832,146],[855,808,123]],
 [[118,494,145],[464,456,151],[788,393,226],[1110,319,211],[1200,56,206]],
 [[-1110,1014,154],[-622,1097,205],[-252,956,179],[-135,816,123],[174,773,142]]
];
const soundSpans=soundChannels.flatMap(path=>path.slice(1).map(([x,z,r],i)=>{
 const [a,b,w]=path[i],u=x-a,v=z-b;
 return {a,b,w,u,v,dw:r-w,len2:u*u+v*v}
}));
function soundHeight(x,z,h,n){
 // Leave the high ground and the old sea floor alone.
 if(h>=94||h<=-24)return h;
 let distance=2;
 for(const {a,b,w,u,v,dw,len2} of soundSpans){
  const dx=wrap(x-a),dz=wrap(z-b);
  const t=clamp((dx*u+dz*v)/len2,0,1);
  distance=min(distance,Math.hypot(dx-t*u,dz-t*v)/(w+t*dw))
 }
 const tide=smooth((1.25-distance+n*.005)/.86);
 const cut=68*tide*smooth((94-h)/58);
 return min(h,max(-24,h-cut))
}
// Port Clover. Both the streets and the waterfront follow this arc.
const portX=-540,quayZ=u=>-210+.0025*u*u;
const clipperX=-456,clipperZ=6,sealX=-752,sealZ=-4;
const portBlue=0x204161,copper=0x268b86,oak=0x93512e,gilt=0xffc14e;
function portGrade(x,z,y){
 const u=x-portX;
 if(Math.abs(u)>255||z< -420||z>66)return y;
 const d=quayZ(u)-z;
 const shore=9+17*smooth((d-50)/23)+15*smooth((d-103)/33);
 const terrace=shore*smooth((d+16)/22)-13*smooth((6-d)/22);
 const blend=smooth((241-Math.abs(u))/54)*smooth((204-d)/69)*smooth((60-z)/89);
 return y+(terrace-y)*blend
}
function portClear(x,z){
 const u=x-portX;
 return Math.abs(u)<199&&z>quayZ(u)-124&&z<66
}
function harborHouse(x,z,h,color,roof){
 const y=terrain(x,z),top=y+h;
 solid('box',x,top-(h+14)/2,z,20,h+14,19,color);
 const wall=C(color);
 for(const end of [-9.5,9.5]){
  point(x-10,top,z+end,wall);point(x+10,top,z+end,wall);point(x,top+8,z+end,wall)
 }
 for(let s of [-1,1]){
  solid('box',x+s*5.6,top+4,z,14.4,1.8,23,roof,-s*.63);
  solid('box',x+s*9.8,top*.5+y*.5,z+9.6,1,h,1,cream)
 }
 solid('box',x+6,top+8,z-4,3,10,3,0x99493c);
 solid('box',x,y+4,z+10,4.6,9,1,portBlue);
 const detail=verts.length;
 for(const s of [-1,1]){
  for(let k=0;k<Math.floor(h/8);k++){
   const b=y+6+k*9;
   solid('box',x+s*6,b,z+9.6,4.5,5.7,.6,cream);
   solid('box',x+s*6,b,z+10,3.3,4.4,.5,0x244760);
   solid('box',x+s*10,b,z-2,1,4.5,4,portBlue);
   solid('box',x+s*6,b-3,z+10.8,5.5,1,2,timber);
   for(let k=-1;k<=1;k++)solid('rock',x+s*6+k*1.6,b-2,z+11,.84,.85,.8,k?0xff5681:honey)
  }
 }
 if(h>20){
  solid('box',x,y+11,z+12,17,1,5,cream);
  for(let k=-4;k<=4;k++)solid('box',x+k*2,y+12.6,z+14,.4,3,.4,cream);
  solid('box',x,y+14,z+14,17,.5,.6,cream)
 }
 nearDetail(detail)
}
function portClock(){
 const x=portX,z=-300;
 solid('box',x,63,z,30,82,30,0xe89a54);
 for(const i of [-14,14])for(const j of [-14,14])solid('box',x+i,63,z+j,3,82,3,cream);
 for(let y of [33,70,101])solid('box',x,y,z,35,3,35,cream);
 for(let s of [-1,1]){
  for(let y of [46,58]){
   solid('box',x,y,z+15*s,6,9,1,portBlue);
   solid('box',x+15*s,y,z,1,9,6,portBlue)
  }
  for(let j of [0,1]){
   const face=(a,b,d,w,h,r,c)=>solid('rock',x+s*(j?d:a),b,z+s*(j?a:d),j?r:w,h,j?w:r,c);
   for(const [r,d,color] of [[13,16,portBlue],[11.6,17,cream]]){
    const dial=(a,b)=>point(x+s*(j?d:a),b,z+s*(j?a:d),C(color));
    for(let k=0;k<32;k++){
     dial(0,86);
     for(let i of [k,k+1])dial(r*cos(i*PI/16),86+r*sin(i*PI/16))
    }
   }
   for(let k=0;k<12;k++)face(9*sin(k*PI/6),86+9*cos(k*PI/6),17.6,.85,.85,.65,timber);
   for(let k=0;k<8;k++){
    face(k*.82,86+k*.59,18,.9,.9,.65,portBlue);
    if(k<6)face(-k*.87,86+k*.5,18,1,1,.65,portBlue)
   }
  }
 }
 solid('box',x,31,z+16,8,11,1,portBlue);
 solid('rock',x,36,z+16,4,4,1,portBlue);
 solid('tower',x,110,z,21,15,21,copper);
 for(let i of [-7,7])for(let j of [-7,7])solid('box',x+i,125,z+j,2,17,2,cream);
 solid('rock',x,124,z,6,7,6,gilt);
 solid('cone',x,146,z,15,29,15,copper);
 solid('rock',x,161,z,3,3,3,gilt);
 solid('tube',x,166,z,.55,14,.55,portBlue);
 const c=C(berry);
 point(x,173,z,c);point(x+17,170,z,c);point(x,166,z,c)
}
function portTown(){
 const colors=[0xc94539,0xffbf4a,0x40989a,0xf18966,0x6b9d56,0x6285ae,0xffdf9c];
 for(let row=0;row<2;row++)for(let k=-6;k<=6;k++){
  if(!k)continue;
  const u=k*27+(row?Math.sign(k)*4:0);
  const i=(k+6+3*row)%colors.length;
  harborHouse(portX+u,quayZ(u)-(row?89:36),[18,26,19,24][(k+6+row)%4],colors[i],[portBlue,0x9e3c32,0x414565][i%3])
 }
 portClock();
 for(let i=0;i<17;i++)solid('box',portX,8.5+i*.5,-255-i*1.8,22,3+i,1.9,0xf4cf9e);
 // The stair path ends at the inland edge of the three central paving bays.
 const landingZ=quayZ(0)-25;
 solid('box',portX,9,(-255+landingZ)/2,24,.6,landingZ+255,0xf4cf9e);
 for(let k=-6;k<=6;k++)tree(portX+26*k,terrain(portX+26*k,quayZ(26*k)-121),quayZ(26*k)-121,9+2*cos(k),false,k%3===1);
 // Butt the 8 m bays together. The wall ends at the paving underside
 // so neither the walking surface nor the seaward face has overlapping faces.
 for(let i=-23;i<=23;i++){
  const x=portX+i*8,z=quayZ(Math.abs(i)<=1?0:i*8);
  solid('box',x,-.15,z,8,13.7,14,0x836458);
  solid('box',x,8,z-9,8,2.6,32,0xe9bd82);
  if(i%3===0)solid('tube',x,5,z+7,1.1,12,1.1,oak)
 }
 for(const s of [-1,1]){
  for(let k=0;k<3;k++){
   const u=s*(25+k*16),x=portX+u,z=quayZ(u)-9;
   for(let a of [-6,6])solid('box',x+a,13,z,.6,8,.6,oak);
   for(let i=-2;i<=2;i++)solid('box',x+3*i,17,z,3,1,10,i%2?cream:[berry,copper,honey][k]);
   solid('box',x,11,z,13,3,5,oak);
   for(let j=-2;j<=2;j++)solid('rock',x+j*2.5,13,z+1,1.4,1.2,1.3,[honey,berry,0x7cab47][k])
  }
  const u=s*68;
  for(let k=0;k<4;k++){
   const a=portX+s*(85+k*23),v=quayZ(a-portX)-13;
   solid('tube',a,14,v,.55,11,.55,portBlue);
   solid('tube',a,21,v,1.6,3,1.6,windowGold);
   solid('cone',a,23,v,2.4,2,2.4,portBlue)
  }
  for(let a of [0,u])solid('tube',portX+a,16,-215,.55,19,.55,timber);
  bunting(portX+min(0,u),25,-215,68,5,17)
 }
}
function boatBasin(){
 for(const s of [-1,1]){
  for(let k=0;k<=19;k++){
   const x=portX+s*(176-92*(k/19)**1.8),z=-138+75*sin(k*PI/42);
   solid('rock',x,1,z,11,7+cos(k),11,[0x84786a,0xb59a79,0x968777][k%3])
  }
  const x=portX+s*84;
  solid('tower',x,12,-64,5,15,5,cream);
  solid('tube',x,18,-64,5,4,5,s<0?berry:copper);
  solid('rock',x,22,-64,3,4,3,honey)
 }
 for(const u of [-66,0,66,119]){
  const x=portX+u,z=quayZ(u)+6,len=u===119?44:77;
  solid('box',x,5,z+len/2,9,3,len,0xb66c40);
  for(let i=0;i<len;i+=12)for(let s of [-4,4])solid('tube',x+s,4,z+i,1,11,1,timber);
  for(const s of [-1,1])for(let k=0;k<(u===119?1:2);k++){
   const a=x+16*s,b=z+18+32*k;
   solid('rock',a,1,b,6,4,13,k?copper:s>0?berry:portBlue);
   solid('rock',a,3,b,5.7,2.4,12,cream);
   if(k){
    solid('box',a,7,b-3,8,6,8,0xe69444);
    solid('box',a,8,b+1,6,2,1,portBlue);
    solid('box',a,11,b-3,10,1,10,cream);
    solid('tube',a,14,b+5,.4,22,.4,timber)
   }else if(u!==119){
    solid('tube',a,15,b,.42,28,.42,timber);
    const c=C(s<0?cream:0xff9863);
    for(const p of [[a,28,b],[a,7,b],[a+5,7,b+10]])point(...p,c)
   }else for(let j=-1;j<=1;j++)solid('box',a,5,b+j*5,9,1,2,oak)
  }
 }
 // The shipwright's slip, with the exposed ribs of the next cutter.
 const x=portX-127,z=-149;
 solid('box',x,6,z,48,4,56,0x9a623e);
 for(let s of [-1,1])for(let k of [-1,0,1])solid('tube',x+20*s,3,z+23*k,1.5,11,1.5,timber);
 solid('box',x,10,z,4,4,50,timber);
 for(let k=-3;k<=3;k++)for(let s of [-1,1]){
  solid('box',x+s*5.5,16,z+k*6,2.2,17,2.3,0xe29a52,-s*.66)
 }
 for(let s of [-1,1])solid('box',x+10.5*s,22,z,2,2,43,timber);
 for(let k=0;k<6;k++){
  const a=x+17,b=z-20+k*7;
  solid('box',a,11,b,6,6,6,0xc68241);
  solid('box',a,14,b,6.3,.65,6.3,cream)
 }
 for(let k=0;k<=8;k++){
  const a=x-21+k*5;
  solid('box',a,16,z-24,.4,14,.4,0x68584c)
 }
 for(let k=0;k<=5;k++)solid('box',x-1,10+2.5*k,z-24,40,.36,.36,0x68584c)
}
// Loft the ship's hull through cross sections from the stern to the bowsprit.
function tallShip(){
 const x=clipperX,z=clipperZ;
 function panel(a,b,c,d,paint){
  const color=C(paint);
  for(const p of [a,b,c,a,c,d])point(...p,color)
 }
 const sections=[[-95,11,9],[-80,18,5],[-56,21,2],[-24,22,0],[23,22,0],[60,18,1],[79,12,4],[97,.4,10]];
 const planks=[[ -4,.56,0x952e25],[3,.79,0xb74331],[6,.9,0xffca5b],[8,.94,portBlue],[16,1,gilt],[17,1,0x145767],[21,1,gilt],[22,1,oak]];
 for(let i=1;i<sections.length;i++){
  const [a,w,l]=sections[i-1],[b,v,r]=sections[i];
  for(let j=1;j<planks.length;j++){
   const [lo,m,c]=planks[j-1],[hi,n]=planks[j];
   for(const s of [-1,1])panel([x+a,l+lo,z+s*w*m],[x+b,r+lo,z+s*v*m],
    [x+b,r+hi,z+s*v*n],[x+a,l+hi,z+s*w*n],c)
  }
  panel([x+a,l+22,z-w],[x+a,l+22,z+w],[x+b,r+22,z+v],[x+b,r+22,z-v],0xc88748);
  for(let s of [-1,1]){
   for(let j=0;j<4;j++){
    const t=j/4;
    solid('tube',x+a+(b-a)*t,24+l+(r-l)*t,z+s*(w+(v-w)*t),.43,4,.43,gilt)
   }
   panel([x+a,l+25,z+s*w],[x+a,l+26,z+s*w],[x+b,r+26,z+s*v],[x+b,r+25,z+s*v],gilt)
  }
  const count=Math.ceil((b-a)/7);
  for(let k=0;k<count;k++){
   const t=(k+.5)/count,deck=22+l+(r-l)*t;
   obstacles.push({type:'box',x:x+a+(b-a)*t,y:deck/2,z,w:(b-a)/count/2,h:deck/2,d:w+(v-w)*t,rz:0});
  }
 }
 solid('box',x-94,17,z,2,28,22,portBlue);
 solid('box',x-79,32,z,27,14,25,portBlue);
 solid('box',x-79,40,z,30,2,28,gilt);
 solid('box',x+101,33,z,59,2.5,2.5,timber,.32);
 for(let s of [-1,1]){
  for(let j=-6;j<=6;j++){
   const a=j*10;
   solid('rock',x+a,12+Math.abs(a)*.024,z+s*(21.4-.0009*a*a),2.8,2.7,1.2,gilt);
   solid('rock',x+a,12+Math.abs(a)*.024,z+s*(22.1-.0009*a*a),1.9,1.8,1.1,indigo)
  }
  for(let k=-2;k<=2;k++)solid('box',x-79+k*5,34,z+s*12.6,3,6,.65,windowGold)
 }
 // Sails are cut in gores. The lower edge hangs between the clews and
 // each panel bows forward in the wind. The yards turn slightly to port.
 function canvas(u,y,width,h){
  const cloth=(t,q)=>{
   const v=width*t*(1-.15*q);
   return [x+u+.27*v+1+8*sin(PI*q)*(1-.5*t*t),y+h*q-3*(1-q)*(1-t*t),z+v]
  };
  for(let i=0;i<12;i++)for(let j=0;j<6;j++){
   const t=i/6-1,q=j/6;
   panel(cloth(t,q),cloth(t+1/6,q),cloth(t+1/6,q+1/6),cloth(t,q+1/6),
    j===0?0xf6c168:i%2?0xfff4cd:0xfff9e2)
  }
  // Narrow collision strips follow the canvas without closing the mast gaps.
  for(let k=-4;k<=4;k++){
   const v=width*k/4;
   obstacles.push({type:'box',x:x+u+.27*v+4,y:y+h/2-1,z:z+v,w:5,h:h/2+1,d:width/8,rz:0})
  }
  solid('box',x+u+1,y+h,z,1.5,1.6,width*2,oak,0,Math.atan(.27));
 }
 for(const [u,top,width] of [[-55,117,27],[0,151,36],[55,130,31]]){
  solid('tower',x+u,top/2+10,z,2.1,top-20,2.1,timber);
  const h=(top-56)/3;
  for(let j=0;j<3;j++)canvas(u,36+j*(h+3),width-j*4,h);
  solid('tower',x+u,top-9,z,4.5,4,4.5,oak);
  solid('tube',x+u,top-7,z,5,1,5,gilt);
  solid('rock',x+u,top+1,z,2.4,2.4,2.4,gilt);
  // Stay and ratline ladders run back to the bulwarks of their own mast.
  for(const s of [-1,1]){
   const height=top-40;
   for(let k=-1;k<=1;k++){
    const dx=k*14,dz=18*s,w=Math.hypot(dx,dz);
    solid('box',x+u+dx/2,25+height/2,z+dz/2,.38,Math.hypot(height,w),.38,0x543929,Math.atan2(w,height),-Math.atan2(dz,dx))
   }
   for(let k=1;k<=9;k++)solid('box',x+u,26+k*3,z+s*18*(1-k*3/height),28*(1-k*3/height),.3,.3,timber)
  }
 }
 for(let i=0;i<7;i++){
  const t=i/7,b=(i+1)/7;
  const jib=(t,h)=>[x+68+54*t,39+t*7+h*51*(1-t),z+5*sin(t*PI)];
  panel(jib(t,0),jib(b,0),jib(b,1),jib(t,1),i===6?berry:cream)
  const mid=(t+b)/2,span=51*(1-mid);
  obstacles.push({type:'box',x:x+68+54*mid,y:39+mid*7+span/2,z:z+5*sin(mid*PI),w:4,h:span/2,d:1.2,rz:0})
 }
 solid('box',x+95,68,z,70,.55,.55,timber,-.68);
}
// The pennants share the ship's rig but ripple out of phase.
function shipPennants(){
 for(const [u,y,c] of [[-55,117,berry],[0,151,teal],[55,130,berry]]){
  for(let k=0;k<10;k++){
   const flag=(i,edge)=>[clipperX+u-i*2.6,y-edge*(9-i*.78)-.8,clipperZ];
   for(const p of [flag(k,0),flag(k,1),flag(k+1,0),flag(k+1,0),flag(k,1),flag(k+1,1)])point(...p,C(k===2?cream:c))
  }
 }
 const m=finish();
 m.material=flagCanvas;
 land.add(m)
}
const flagCanvas=mat.clone();
flagCanvas.onBeforeCompile=shader=>{
 haze(shader);
 shader.uniforms.clock=uniforms.time;
 shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  float dist=mod(-position.x+${clipperX.toFixed(1)}+110.,55.);
  transformed.z+=.13*dist*sin(position.x*.35+clock*3.);
  transformed.y+=.05*dist*cos(position.x*.27+clock*2.);
 `)
};
function harborSeal(){
 const x=sealX,z=sealZ;
 for(let k=0;k<8;k++){
  const a=k*PI/4;
  solid('rock',x+33*cos(a),2,z+26*sin(a),16,8+4*cos(k*3),14,k%2?0x7b716d:0x92857a)
 }
 solid('rock',x,4,z,43,14,36,0x716b6e);
 solid('rock',x,13,z,35,7,30,0x9aa95c);
 const coat=0x637f98,belly=0xc7dee3;
 solid('rock',x,34,z-4,23,27,26,coat);
 solid('rock',x,34,z+12,17,21,10,belly);
 solid('rock',x,60,z+2,24,22,22,coat);
 for(const s of [-1,1]){
  solid('rock',x+s*16,29,z+12,8,11,13,coat);
  solid('rock',x+s*10,19,z-29,9,6,17,coat,s*.4);
  solid('rock',x+s*9,63,z+21,3,4,3,indigo);
  solid('rock',x+s*9-1,64,z+23.7,1,1,.5,cream);
  solid('rock',x+s*6,56,z+22,8,5,4,belly);
  solid('rock',x+s*16,56,z+18,4,2,2,0xef9882);
  for(let k=-1;k<=1;k++)solid('box',x+s*15,55+2*k,z+24,16,.4,.4,indigo,s*k*.13)
 }
 solid('rock',x,59,z+26,4,2.7,2,indigo);
 solid('rock',x,52,z+21,4,2.6,2,0x512b37);
 solid('tube',x,77,z,15,4,15,portBlue);
 solid('rock',x,81,z,17,6,16,cream);
 solid('box',x,77,z+14,13,1.6,9,portBlue);
 solid('rock',x,79,z+15,2.2,2.2,1,gilt)
}
function sealClap(){
 const pulse=smooth(2.4*sin(age*1.2));
 return -.24+pulse*(.72+.35*cos(age*10.8))
}
function sealFlippers(){
 for(const s of [-1,1]){
  solid('rock',0,10,0,5.6,15,5,0x435e78);
  const fin=finish();fin.name='flipper';fin.userData.side=s;
  fin.position.set(sealX+s*18,27,sealZ+21);
  land.add(fin)
 }
}
const inClearing=(x,z)=>farmDistance(x,z)<1.07||cloverSites.some(s=>siteDistance(s,x,z)<1.16)||
 portClear(x,z)||(Math.abs(x-99)<42&&z>-158&&z<-50);
// Periodic fields meet across the wrapped map. The same boundaries guide
// foliage and ground color, so a stand has shade even from far above.
function woodland(x,z){
 const u=x*2*PI/size,v=z*2*PI/size;
 return smooth((sin(7*u+2*sin(4*v))+cos(9*v-3*u)+.55*sin(16*u+11*v)-.18)/1.68)
}
function meadow(x,z){
 const u=x*2*PI/size,v=z*2*PI/size;
 return smooth((sin(12*u+2*cos(8*v))+cos(16*v+6*u)-.72)/1.2)
}
function cloverGround(p){
 const [x,h,z]=p;
 const slope=Math.hypot(terrain(x+12,z)-terrain(x-12,z),terrain(x,z+12)-terrain(x,z-12))/24;
 const field=inClearing(x,z);
 const shade=field?0:woodland(x,z);
 const grass=C(0xa5c85a).lerp(C(0x76a943),.48+.21*sin(x*PI/120)+.21*cos(z*PI/75));
 if(!field){
  grass.lerp(C(0x387749),shade*.85);
  grass.lerp(C(0xeac75c),meadow(x,z)*(1-shade)*smooth((.7-slope)/.48)*.8)
 }
 grass.lerp(C(0xffdf9a),smooth((8-h)/6));
 grass.lerp(C(0xa28463),smooth((slope-.72)/.55)*smooth((h-4)/18));
 return grass.lerp(C(0xfffaf0),smooth((h-151)/18)*smooth((1.2-slope)/.45))
}
function* cloverPlanting(){
 const planted=[],saved=seed;
 seed=826;
 // Test a jittered grid, then thin the outer edges of each grove.
 for(let i=-75;i<75;i++)for(let j=-75;j<75;j++){
  if(j===-75&&i%15===0)yield;
  const x=16*i+3+10*random(),z=16*j+3+10*random(),y=terrain(x,z);
  if(y<9||y>150||inClearing(x,z))continue;
  const density=woodland(x,z);
  if(density>.28&&random()<.98*density&&flatSite(x,y,z,5,3.9)){
   const r=(5+random()*5)*(.72+.38*density);
   if(planted.some(([a,b,s])=>Math.abs(x-a)<22&&Math.hypot(x-a,z-b)<(r+s)*.93))continue;
   const pine=y>78+15*cos(z*PI/150);
   tree(x,y,z,r,pine,!pine&&sin((x-z)*PI/120)>.86);
   planted.push([x,z,r])
  }else if(density<.15&&meadow(x,z)>.52&&y<115&&flatSite(x,y,z,9,4)){
   // Tiny cups sit on the sampled surface, independent of the collision mesh.
   const petals=C(sin(x*PI/100+z*PI/200)>0?0xffc438:0xff8a60);
   for(let k=0;k<12;k++){
    const a=x+random()*14-7,b=z+random()*14-7,h=terrain(a,b);
    if(h<8||inClearing(a,b))continue;
    const c=k%4?petals:C(0xfff6ce),r=.55+random()*.6;
    for(const s of [-1,1]){
     point(a,h+.1,b,c);point(a-r,h+r,b+s*r*.65,c);point(a+r,h+r,b-s*r*.65,c)
    }
   }
  }
 }
 seed=saved
}
const cream=0xfff1cb,berry=0xd84339,teal=0x247e83,timber=0x78452c,honey=0xffb627;
// Feathered patches on level turf, below the gravel paths. Decorative only.
function grassShade(x,y,z,w,d){
 const center=C(0x406535),edge=cloverGround([x,y,z]).multiplyScalar(.95);
 for(let i=0;i<12;i++){
  point(x,y+.09,z,center);
  for(let j of [i,i+1])point(x+sin(j*PI/6)*w,y+.07,z+cos(j*PI/6)*d,edge)
 }
}
function flowerBorder(x,y,z,count){
 const leaf=C(0x578939);
 for(let i=0;i<count;i++){
  const a=x+1.25*i,b=z+.6*sin(i*2.3),h=y+1.4+.35*cos(i*4);
  const bloom=C([cream,honey,0xff8669][Math.floor(i/4)%3]);
  for(const s of [-1,1]){
   point(a,y,b,leaf);point(a-1,h-.4,b+s*.6,leaf);point(a+1,h-.4,b-s*.6,leaf);
   point(a,h-.55,b,bloom);point(a-.74,h,b+s*.5,bloom);point(a+.74,h,b-s*.5,bloom)
  }
 }
}
function cloverVillages(){
 const lane=(x,y,z,w,d)=>solid('box',x,y,z,w,.36,d,0xeac483);
 // Keeper's garden and a stepped landing on the sheltered side.
 cottage(86,16,-166,teal);
 lane(99,16,-147,34,7);
 lane(86,16,-155,4,12);
 flowerBorder(72,16,-157,9);
 flowerBorder(90,16,-157,9);
 flowerBorder(119,16,-144,13);
 for(let j=0;j<4;j++)tree(143+4*sin(j),16,-177+j*11,5+j%3,false,true);
 for(let j=0;j<4;j++)tree(75+j*12,16,-180,6,false);
 for(let j=0;j<15;j++){
  const z=-141+j*5,y=max(3,17-max(0,j-3)*1.75);
  solid('box',99,y-1.3,z,10,2.6,5.1,timber);
  if(j%2===0)for(let s of [-5,5])solid('tube',99+s,y/2,z,.68,y+4,.68,0x59332b)
 }
 solid('box',99,2,-66,55,2,9,timber);
 for(let x of [73,87,111,125])for(let z of [-70,-62])solid('tube',x,2,z,.8,7,.8,timber);
 // Two facing wings around a mill green, with striped produce stalls.
 windmill(-195,53,-320);
 lane(-195,53,-287,164,12);
 lane(-195,53,-283,12,70);
 // A stone watering trough at the end of the green.
 solid('box',-195,54,-248,16,2.2,8,0xaf9675);
 solid('box',-195,55.15,-248,14,.2,6,0x55bfc0);
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   const x=-195+s*(36+i*21);
   cottage(x,53,-308,[berry,teal,0xca6733][i]);
   lane(x,53,-298,4,10);
   flowerBorder(x-9,53,-298,5);
   flowerBorder(x+4,53,-298,5);
   tree(x,53,-252,8,false,i===1);
   for(let k of [-5,5])solid('box',x+k,56,-275,.7,6,.7,timber);
   solid('box',x,54,-275,12,2,5,timber);
   for(let k=-2;k<=2;k++){
    solid('box',x+2.5*k,59,-275,2.5,.65,8,k%2?cream:[berry,teal,honey][i]);
    solid('rock',x+k*2,55.4,-273,1.2,1,1,[honey,berry,0x82b73e][i])
   }
  }
 }
 // Cider orchard. The central lane continues to the tulip farm.
 lane(-735,28,409,12,250);
 lane(-771,28,534,84,12);
 lane(-807,28,550,11,21);
 lane(-735,28,486,52,5);
 for(let s of [-1,1]){
  for(let i=1;i<=4;i++)for(let j=-3;j<=3;j++){
   const x=-735+s*i*21,z=385+j*24;
   if(siteDistance(cloverSites[3],x,z)>.82)continue;
   grassShade(x,28,z,10,9);
   solid('tube',x,32,z,1.5,8,1.5,timber);
   solid('rock',x,39,z,9,8,9,j%2?0x559640:0x79ab39);
   for(let k=0;k<7;k++){
    const a=k*2.4+i,r=k===6?2:7;
    solid('rock',x+r*sin(a),k===6?46:40+3*sin(k*4),z+r*cos(a),1.7,1.8,1.7,k%3?berry:honey)
   }
  }
  cottage(-735+s*24,28,478,berry);
  flowerBorder(-742+s*24,28,491,13)
 }
 dairy();
 apiary()
}
function dairy(){
 // A flared skirt, ribbon hem and scalloped apron below the moving waist.
 grassShade(45,89,-575,43,37);
 solid('tower',45,109,-575,30,42,27,teal);
 solid('tube',45,92,-575,30,4,27,cream);
 solid('tube',45,129,-575,21,5,19,berry);
 solid('rock',45,109,-554,17,20,6,cream);
 for(let i=-2;i<=2;i++)solid('rock',45+i*6,98+i*i,-550,4,4,2,cream);
 for(let s of [-1,1]){
  cottage(45+s*91,89,-610,berry);
  flowerBorder(45+s*66-20,89,-532,33);
  for(let i=0;i<3;i++)tree(45+s*(53+16*i),89,-630,7+i,false,true);
  for(let i=0;i<4;i++){
   const x=45+s*[55,86,110,65][i],z=[-572,-550,-581,-523][i];
   grassShade(x,89,z,10,6);
   for(let a of [-4,4])for(let b of [-2,2])solid('box',x+a,92,z+b,1.6,6,1.6,0x443337);
   solid('rock',x,96,z,8,5,4.6,cream);
   solid('rock',x+s*2,97,z,3.6,4.5,4.9,0x443337);
   solid('rock',x-s*7,99,z,3.6,4,3.7,0x443337);
   solid('rock',x-s*10,98,z,2,2,3,0xfa9c82);
   for(let b of [-4,4])solid('rock',x-s*7,101,z+b,1.6,1,2,cream)
  }
  for(let i=0;i<=8;i++){
   const x=45+s*(26+i*10);
   solid('box',x,92,-535,1,6,1,timber);
   if(i<8)for(let y of [91,94])solid('box',x+s*5,y,-535,10,1,1,cream)
  }
 }
}
const maidSway=()=>.123*sin(age*1.3);
let maidParts=[];
function milkmaid(){
 const start=obstacles.length,skin=0xffb584,hair=0x883e24,ink=0x462332;
 const oval=(...args)=>solid('rock',...args);
 oval(0,12,0,21,18,18,teal);
 oval(0,20,12,15,9,7,cream);
 oval(0,43,-4,25,24,22,hair);
 oval(0,43,4,23,22,21,skin);
 for(let s of [-1,1]){
  oval(s*10,58,12,13,8,9,hair,-s*.32);
  oval(s*14,39,20,4,2.5,1.7,0xf77964);
  for(let k of [-1,1])solid('box',s*8+k*1.5,45,23.5,4,1.65,1.8,ink,-k*.45);
  for(let k=0;k<4;k++)oval(s*(21+k),39-6*k,6,6,5,6,hair);
  oval(s*25,19,10,6,3,4,berry);
  oval(s*23,14,0,10,11,11,cream);
  oval(s*32,8,1,15,5,6,skin,-s*.4);
  oval(s*43,4,1,6,6,6,skin);
  // Wooden buckets suspended from arched handles.
  for(let k of [-1,1])solid('box',s*43+k*5,-2,1,1.3,16,1.3,timber,k*.5);
  solid('tower',s*43,-17,1,11,18,11,timber);
  for(let y of [-23,-11])solid('tube',s*43,y,1,y===-23?10.9:8.8,2,y===-23?10.9:8.8,honey);
  solid('tube',s*43,-8,1,7,.6,7,cream)
 }
 oval(0,41,25,2.6,2,2,skin);
 oval(0,66,-2,32,4,29,0xffcd66);
 solid('tower',0,72,-2,19,13,17,0xefaa40);
 solid('tube',0,70,-2,19,4,17,berry);
 for(let k=0;k<7;k++)oval(14+5*sin(k*.898),70+5*cos(k*.898),15,3,3,2,cream);
 oval(14,70,17,4,4,2,honey);
 const body=finish();
 body.name='milkmaid';body.position.set(45,130,-575);
 oval(0,0,0,4,4.2,1.5,ink);
 const mouth=finish();mouth.position.set(0,35,23.5);body.add(mouth);
 maidParts=obstacles.splice(start);
 return body
}
function apiary(){
 // Three tall blooms frame a low pass over the hives.
 solid('box',600,21,693,12,.35,89,0xeac483);
 solid('box',600,21,670,171,.35,9,0xeac483);
 for(let s of [-1,1])for(let i=0;i<10;i++){
  const x=600+s*(20+i*8);
  solid('rock',x,22,721,6,3,4,0x538637);
  for(let j=-1;j<=1;j++)solid('rock',x+j*2.4,24.6,721+sin(i+j),1.7,1.3,1.7,[cream,honey,0xff8065][(i+j+1)%3])
 }
 for(const [x,z,h,r] of [[530,649,75,22],[594,610,112,31],[671,654,89,25]]){
  const y=21+h;
  grassShade(x,21,z,17,12);
  solid('tube',x,21+h/2,z,3,h,3,0x47843a);
  for(let s of [-1,1])solid('rock',x+s*11,y-h*.58+s*6,z,16,4,8,0x6bab34,s*.49);
  for(let i=0;i<16;i++){
   const a=PI*i/8;
   solid('rock',x+r*cos(a),y+r*sin(a),z,r*.62,r*.24,4,i%2?honey:0xffde36,a)
  }
  solid('rock',x,y,z,r*.75,r*.74,8,0x763920);
  for(let i=0;i<12;i++)solid('rock',x+r*.46*sin(i*PI/6),y+r*.46*cos(i*PI/6),z+6,2,2,2,0xc57c27)
 }
 laneOfHives();
}
// One circuit per sunflower, swooping down over the hive roofs on the return.
let beeTime=0;
const bees=[
 [530,649,96,23,26,.52],[596,610,133,20,45,-.42],[671,654,110,24,24,.47]
].map(([x,z,top,rx,rz,speed],i)=>({x,z,top,rx,rz,speed,p:V(),
 sound:(d,pan)=>flightAudio.bee(i,d,pan,bees[i].lift)}));
function buildBees(){
 beeTime=0;moveBees(0);
 for(let i=0;i<bees.length;i++){
  solid('rock',0,0,0,10,7,7,honey);
  for(const s of [-1,1]){
   solid('rock',s*3,0,0,2,7.2,7.2,0x492d2b);
   solid('rock',7,1,s*4,1.7,2,1.7,0x322133)
  }
  const body=finish();body.name='bee';body.userData.index=i;
  for(const side of [-1,1]){
   solid('rock',0,6,0,4,7,3,0xdbfaff);
   const wing=finish();wing.position.set(0,4,side*3);
   body.add(wing)
  }
  land.add(body)
 }
}
function moveBees(dt){
 beeTime+=dt;
 for(const [i,b] of bees.entries()){
  const {x,z,top,rx,rz,speed,p}=b,a=beeTime*speed+i*2.1;
  const bob=beeTime*2.5+i,drop=(top-54)/2;
  p.set(x+rx*sin(a),top-drop*(1-cos(a))+4*sin(bob),z+20+rz*(1-cos(a)));
  b.yaw=Math.atan2(-rz*sin(a)*speed,rx*cos(a)*speed);
  b.lift=(-drop*speed*sin(a)+10*cos(bob))/28;
  b.flap=.82+.56*sin(beeTime*31+i*2)
 }
}
function hitBee(){
 for(const {p,yaw} of bees){
  const x=wrap(pos.x-p.x),z=wrap(pos.z-p.z),y=pos.y-p.y;
  if(x*x+y*y+z*z>121)continue;
  if(((x*cos(yaw)-z*sin(yaw))/10.4)**2+(y*y+(x*sin(yaw)+z*cos(yaw))**2)/7.6**2<1)return true
 }
 return false
}
function laneOfHives(){
 for(let s of [-1,1])for(let i=0;i<4;i++)for(let j=0;j<2;j++){
  const x=600+s*(18+i*22),z=685+j*23;
  for(let k=0;k<3;k++)solid('box',x,23+k*4,z,12,3.8,11,k===1?cream:honey);
  solid('box',x,34,z,15,2,14,i%2?teal:berry);
  solid('box',x,24,z+5.6,7,1,1,0x422c2b)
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
 // The walls taper away into a lower river crossing the map seam.
 const reach=smooth((1090-Math.abs(z))/160);
 const center=canyonX(z),dx=wrap(x-center),d=Math.abs(dx);
 const blend=reach*smooth((340-d)/156);
 const channel=63+13*cos(z*.012)+7*sin(z*.023);
 const wall=228+37*cos(.017*z)+23*sin(.013*(center+dx))+n*2;
 const rim=wall*smooth((d-channel)/91);
 const steps=Math.round(rim/19)*19-17+n*.28;
 const river=Math.abs(x-737-(center-737)*reach);
 const floodplain=h+(-15-h)*smooth((124-river)/57)*(1-reach);
 return floodplain+(steps-floodplain)*blend
}
// Amber Reach. Reserve the same footprints for grading and cactus clearance.
const snakeX=-788,snakeZ=-880,snakeYaw=.8;
const oasis=[-690,454],sunCourt=[105,-812],catGate=[161,790];
const snakeDistance=(x,z)=>Math.hypot(x-snakeX,z-snakeZ);
// Flat summit footprints, in map units: center, half-width, half-depth,
// height above the plain, rotation. Small outliers share the larger talus fans.
const mesas=[
 // The western escarpment, between the serpent and palm lake.
 [-929,-124,157,79,152,-.33],[-1036,-30,65,54,118,.18],
 [-747,-164,40,39,134,-.24],[-702,-75,27,25,93,.16],
 [-487,-48,93,56,112,.27],[-383,-9,33,30,148,.21],
 // Twin buttes across the flats south of the bridge.
 [-233,367,87,48,165,-.27],[-63,322,25,23,119,.19],
 [-251,479,41,33,103,-.28],[335,298,66,108,128,.4],
 [236,239,26,27,95,.2],
 // Broken tableland beyond the oasis and the cat gate.
 [-1014,650,64,95,119,-.17],[-1082,796,31,26,151,.1],
 [-724,899,142,78,162,.18],[-555,929,52,55,119,.4],
 [-342,797,38,34,118,-.21],[-189,1094,129,56,96,.07],
 // Frame the sanctuary, leaving its north-south approach open.
 [-251,-918,54,90,145,.21],[-117,-1012,26,33,94,.19],
 [366,-1001,87,57,118,-.15],[460,-942,26,24,154,.08],
 [1049,1082,84,75,139,.45],[1160,-1056,37,57,103,.13]
].map(([x,z,w,d,h,a])=>({x,z,w,d,h,c:cos(a),s:sin(a)}));
function mesaRelief(x,z){
 let relief=0;
 for(const m of mesas){
  const dx=wrap(x-m.x),dz=wrap(z-m.z);
  if(Math.abs(dx)>m.w+m.d+114||Math.abs(dz)>m.w+m.d+114)continue;
  const u=dx*m.c+dz*m.s,v=dz*m.c-dx*m.s;
  // Rounded, wind-cut corners and shallow reentrants along the scarp.
  const a=Math.abs(u)-m.w,b=Math.abs(v)-m.d;
  const corner=min(29,m.w*.58,m.d*.58);
  const edge=Math.hypot(max(0,a+corner),max(0,b+corner))+min(0,max(a,b)+corner)-corner
    +5*sin(u*.054+v*.034)+3*cos(v*.092-u*.04);
  if(edge>=104)continue;
  const cap=.09*smooth((13-edge)/14);
  const cliff=.65*smooth((42-edge)/24);
  const apron=.26*smooth((104-edge)/75);
  relief=max(relief,m.h*(cap+cliff+apron))
 }
 return relief
}
function amberWash(x,z){
 const a=x*PI/1200;
 return Math.abs(wrap(z-137-53*sin(3*a)-24*sin(6*a+.8)))
}
function amberHeight(x,z,n){
 const u=Math.abs(x),v=Math.abs(z+408);
 const wash=amberWash(x,z);
 const plain=19+4*sin((x+2*z)*PI/600)+3*cos(z*PI/200)+n*.22-6*smooth((78-wash)/55);
 const relief=mesaRelief(x,z);
 let y=canyonHeight(x,z,plain+relief+(19-plain)*smooth(relief/76),n);
 const grade=(target,f)=>{y+=(target-y)*smooth(f)};
 // Cut a continuous waterway under the five spans. The streets meet
 // the deck at 107, leaving the center three arches entirely open.
 const bank=204-smooth((v-20)/95)*(42+14*sin(z*.068)+9*sin(x*.039));
 const inlet=285-57*(u/200)**2+17*sin(x*.026)+n;
 grade(-12+n*.25,min((bank+36-u)/40,(inlet-v)/max(64,inlet-121)));
 const r=Math.hypot(x-oasis[0],(z-oasis[1])*1.16);
 grade(16+n*.35,(324-r)/65);
 grade(-12,(166-r)/48);
 grade(68,min((Math.abs(x-oasis[0])-120)/24,(285-Math.abs(x-oasis[0]))/42,(100-Math.abs(z-oasis[1]))/40));
 const court=Math.hypot(x-sunCourt[0],z-sunCourt[1]);
 grade(46,(222-court)/89);
 // Narrow the terrace to the width of the processional avenue at each end.
 const gateX=Math.abs(x-catGate[0]),gateZ=Math.abs(z-catGate[1]);
 grade(36,max(min((241-gateX)/68,(207-gateZ)/76),min((134-gateX)/58,(313-gateZ)/61)));
 // A low shelf under the coils, with a broken sandstone lip.
 const d=snakeDistance(x,z);
 grade(52,(255-d+9*sin(x*.05)+7*cos(z*.06))/40);
 grade(107,min((u-bank)/(239-bank),(546-u)/56,(222-v)/66));
 return y
}
function amberReserved(x,z){
 return (Math.abs(z+408)<164&&Math.abs(x)<495)||
  Math.hypot(x-oasis[0],z-oasis[1])<290||snakeDistance(x,z)<204||
  Math.hypot(x-sunCourt[0],z-sunCourt[1])<148||
  (Math.abs(x-catGate[0])<188&&Math.abs(z-catGate[1])<146)||
  (Math.abs(x-catGate[0])<80&&Math.abs(z-catGate[1])<250)
}
// Split only cliff faces at bedding planes. Interpolating along the existing
// edges keeps the visible ledges on the exact triangles used by terrain().
const sandstoneBeds=[
 [48,0xe39453],[69,0xc96d43],[74,0xe59a5a],[99,0xbe5b3b],
 [113,0xad4e36],[143,0xc8673e],[148,0xe99753],[Infinity,0xb95335]
];
function sandstoneFace(a,b,c){
 // A slight dip in the strata carries across adjacent formations. The fourth
 // coordinate is geological height, interpolated independently of actual Y.
 let polygon=[a,b,c].map(([x,y,z])=>[x,y,z,y+7*sin(x*PI/300)+4*cos((z-x)*PI/200)]);
 const emit=(points,tint)=>{
  for(let i=2;i<points.length;i++)for(const p of [points[0],points[i-1],points[i]])point(p[0],p[1],p[2],tint)
 };
 const low=min(polygon[0][3],polygon[1][3],polygon[2][3]),high=max(polygon[0][3],polygon[1][3],polygon[2][3]);
 for(const [cut,paint] of sandstoneBeds){
  if(cut<=low)continue;
  const tint=C(paint);
  if(cut>=high){emit(polygon,tint);break}
  const under=[],over=[];
  let p=polygon[polygon.length-1];
  for(const q of polygon){
   if((p[3]-cut)*(q[3]-cut)<0){
    const t=(cut-p[3])/(q[3]-p[3]);
    const edge=[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]),p[2]+t*(q[2]-p[2]),cut];
    under.push(edge);over.push(edge)
   }
   if(q[3]<=cut)under.push(q);
   if(q[3]>=cut)over.push(q);
   p=q
  }
  emit(under,tint);polygon=over
 }
}
function amberSand(x,y,z){
 const w=PI/1200;
 const drift=sin(6*x*w+2*sin(8*z*w))+cos(11*z*w+3*sin(4*x*w));
 const sand=C(0xe99b55).lerp(C(0xffc572),.48+.21*drift);
 const wash=smooth((63-amberWash(x,z))/48);
 sand.lerp(C(0xffdc91),.78*wash);
 sand.lerp(C(0xffce82),smooth((10-y)/7));
 return sand.lerp(C(0xd87b44),smooth((y-24)/21)*.65)
}
const adobe=0xd87a47,limestone=0xffcb83,lapis=0x187984,indigo=0x29344c;
function palm(x,y,z,h){
 solid('tower',x,y+h*.45,z,h*.086,h*1.12,h*.086,0x844130);
 for(let i=0;i<7;i++){
  const a=i*PI*2/7+x;
  solid('rock',x+h*.31*cos(a),y+h*(1+.05*(i%2)),z-h*.31*sin(a),h*.46,h*.094,h*.157,i%2?0x318464:0x64ad60,-.25+.35*(i%2),a)
 }
 for(let k of [-1,1])solid('rock',x+k*h*.1,y+h*.86,z,h*.1,h*.13,h*.1,0xb65725)
}
function adobeHouse(x,y,z,floors,paint){
 const h=floors*13;
 solid('box',x,y+h/2,z,26,h,25,paint);
 solid('box',x,y+h,z,28,2,27,limestone);
 for(let s of [-1,1]){
  solid('box',x+s*13,y+h+2,z,1.5,3,26,paint);
  solid('box',x,y+4,z+s*12.6,5,8,.6,indigo);
  const trim=verts.length;
  for(let k of [-1,1]){
   for(let j=0;j<floors;j++){
    solid('box',x+k*8,y+7+13*j,z+s*12.6,3,5,.6,indigo);
    solid('box',x+s*13.1,y+7+13*j,z+k*6,.6,5,3,indigo)
   }
   solid('box',x+k*4,y+4,z+s*17,.7,9,.7,timber)
  }
  nearDetail(trim);
  solid('box',x,y+9,z+s*15,10,1,6,lapis)
 }
 if(floors===2){
  solid('tube',x,y+h+3,z,8,4,8,lapis);
  solid('rock',x,y+h+5,z,8,7,8,0x35b4ad);
  solid('tube',x,y+h+12,z,1,5,1,honey)
 }
}
function twinCities(){
 const center=-408,gold=0xffbf39,glint=0xffea91,sea=0x28b5ae,blue=0x14576b,
  brick=0xb95336,plaster=0xffdc9c,cobalt=0x313960;
 const box=(...p)=>solid('box',...p),orb=(...p)=>solid('rock',...p);
 const disc=(x,y,z,r,h,c)=>solid('tube',x,y,z,r,h,r,c);
 // Tilework on the bridge-facing panels and on the courtyard floors.
 function mosaic(x,y,z,r,accent){
  for(const [i,w] of [1,.89,.71,.55,.32,.18].entries())
   disc(x,y+i*.12,z,w*r,.15,[brick,cream,accent,gold,blue,glint][i])
 }
 // Glazed domes taper into a brass needle. Match collision radii to the courses.
 function dome(x,y,z,r,c){
  const profile=[[0,.91],[.12,1],[.41,.98],[.68,.87],[.9,.66],[1.12,.28],[1.34,0]];
  for(let j=1;j<profile.length;j++){
   const [h,a]=profile[j-1],[H,b]=profile[j];
   const ring=(i,v,d)=>[x+r*d*cos(i*PI/12),y+r*v,z+r*d*sin(i*PI/12)];
   for(let k=0;k<24;k++){
    const tint=C(j===1||j===6?gold:c).multiplyScalar(k%2?.82:1.09);
    const p=ring(k,h,a),q=ring(k+1,h,a),u=ring(k,H,b),v=ring(k+1,H,b);
    for(const vert of [p,u,q,q,u,v])point(...vert,tint)
   }
   const w=r*(a+b)/2;
   obstacles.push({type:'tube',x,y:y+r*(h+H)/2,z,w,h:r*(H-h)/2,d:w,rz:0,ry:0})
  }
  disc(x,y+1.44*r,z,r*.042,.45*r,gold);
  orb(x,y+1.65*r,z,.11*r,.14*r,.11*r,glint)
 }
 // X or Z spanning arches with an open centre and alternating voussoirs.
 function arch(x,y,z,r,depth,acrossZ=false){
  for(let i=0;i<18;i++){
   const a=(i+.5)*PI/18,u=(r+2)*cos(a),v=(r+2)*sin(a);
   box(x+(acrossZ?0:u),y+v,z-(acrossZ?u:0),5,(r+4.5)*.178,depth+(i%2)*.24,
    i%2?limestone:brick,a,acrossZ?PI/2:0);
   box(x+(acrossZ?0:u*.88),y+v*.88,z-(acrossZ?u*.88:0),1.2,r*.17,depth+.6,
    gold,a,acrossZ?PI/2:0)
  }
 }
 function tower(x,z,h,c){
  const y=107+h;
  box(x,112,z,27,10,27,brick);
  box(x,118,z,25,3,25,limestone);
  solid('tower',x,111+h/2,z,13,h,13,plaster);
  for(const d of [0,1]){
   const k=y-24*d;
   disc(x,k-3,z,11.7,4,blue);disc(x,k,z,14,3,gold);
   disc(x,k+2,z,13,2,c)
  }
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   disc(x+8*cos(a),y+10,z+8*sin(a),1.4,16,brick)
  }
  disc(x,y+11,z,5,11,glint);
  disc(x,y+18,z,12.5,3,plaster);
  dome(x,y+19,z,10,c)
 }
 // Stepped townhouses with inset arch motifs, projecting beams and striped shade.
 function house(x,z,w,d,floors,paint,accent,roof){
  const top=107+floors*15;
  box(x,(107+top)/2,z,w,top-107,d,paint);
  box(x,top,z,w+3,2,d+3,plaster);
  const trim=verts.length;
  recording=false;
  for(const s of [-1,1]){
   for(let f=0;f<floors;f++){
    const y=114+15*f;
    for(const i of [-1,0,1]){
     const door=i===0&&f===0,h=door?9:5;
     const a=x+i*w*.31,b=z+i*d*.31;
     box(a,y-(door?2:0),z+s*d/2,door?6:4,h,1,indigo);
     box(x+s*w/2,y-(door?2:0),b,1,h,door?6:4,indigo);
     box(a,y+3.4,z+s*d/2,3,3,1,indigo,PI/4);
     box(x+s*w/2,y+3.4,b,1,3,3,indigo);
     if(!door){
      box(a,y-3,z+s*d/2,6,1,2,plaster);
      box(x+s*w/2,y-3,b,2,1,6,plaster)
     }
    }
    box(x,y+6,z+s*d/2,w+1,1,1.4,plaster);
    box(x+s*w/2,y+6,z,1.4,1,d,plaster)
   }
   for(let j=-2;j<=2;j++)box(x+j*2.8,118,z+s*(d/2+3),2.8,.8,7,j%2?cream:accent);
   for(let i=-2;i<=2;i++)box(x+i*w*.19,top-2,z+s*d/2,1.3,1.3,4,timber)
  }
  recording=true;nearDetail(trim);
  for(const s of [-1,1]){
   box(x+s*(w/2-1),top+2,z,2,4,d,paint);
   box(x,top+2,z+s*(d/2-1),w-3,4,2,paint)
  }
  if(roof){
   disc(x,top+2,z,11,4,blue);
   dome(x,top+4,z,10.5,accent)
  }else{
   box(x-w*.22,top+4,z,9,7,12,paint);
   box(x-w*.22,top+8,z,10,1.5,13,limestone);
   box(x+w*.19,top+1.2,z,10,.4,14,accent)
  }
 }
 function hall(x,z,west,accent){
  // Two perpendicular vaulted passages under the great roof.
  for(let j=0;j<3;j++)box(x,108+2*j,z,96-6*j,2,96-6*j,j===1?brick:limestone);
  mosaic(x,113.1,z,19,accent);
  for(const s of [-1,1])for(const q of [-1,1]){
   const a=x+s*31,b=z+q*31;
   box(a,135,b,20,44,20,west?plaster:adobe);
   for(const h of [116,139,154])box(a,h,b,22,3,22,blue);
   for(const h of [119,142,151])box(a,h,b,21,1.5,21,gold);
   disc(a,171,b,6,12,brick);dome(a,177,b,6,accent)
  }
  for(const s of [-1,1]){
   arch(x,134,z+s*31,21,18);
   arch(x+s*31,134,z,21,18,true)
  }
  box(x,159,z,86,6,86,brick);
  box(x,163,z,90,3,90,gold);
  box(x,166,z,86,4,86,blue);
  disc(x,171,z,33,7,limestone);
  disc(x,176,z,31,4,accent);
  if(west){
   disc(x,181,z,30,7,plaster);
   for(let j=0;j<20;j++){
    const a=j*PI/10;
    box(x+29*cos(a),181,z-29*sin(a),2,6,3,blue,0,a)
   }
   dome(x,184,z,32,sea)
  }else{
   // A brass armillary above the eastern court, with a suspended solar core.
   const cy=213;
   for(const [r,angle] of [[36,0],[31,PI/2],[26,-.72]]){
    for(let j=0;j<48;j++){
     const a=j*PI/24;
     box(x+r*cos(a)*cos(angle),cy+r*sin(a),z-r*cos(a)*sin(angle),
      2.6,r*.14,2.6,j%6?gold:glint,a,angle)
    }
   }
   disc(x,cy,z,1.4,73,gold);
   orb(x,cy,z,13,13,13,gold);
   for(let j=0;j<12;j++){
    const a=j*PI/6;
    orb(x+15*cos(a),cy+15*sin(a),z,6,2.4,2.4,glint,a);
    orb(x+36*cos(a),cy+36*sin(a),z,3.4,3.4,3.4,sea)
   }
  }
 }
 function souk(x,z,c){
  for(const s of [-1,1])for(const q of [-1,1])box(x+10*s,114,z+9*q,1,14,1,timber);
  for(let i=-3;i<=3;i++){
   box(x+3.5*i,121,z,3.5,1,23,i%2?c:cream);
   for(const s of [-1,1])box(x+3.5*i,119.5,z+s*11,3.5,3,1,i%2?c:cream)
  }
  box(x,109,z,19,4,9,brick);
  for(let j=-2;j<=2;j++)orb(x+j*3.6,112,z,2.1,2,3,j%2?honey:berry)
 }
 viaduct(0,center,104,5);
 for(const side of [-1,1]){
  const west=side<0,x=side*321,accent=west?lapis:0xa93440;
  const paint=west?0xee9754:0xe6814c;
  box(side*360,107,center,239,.55,30,limestone);
  box(x,107.1,center,25,.56,288,plaster);
  mosaic(x,107.55,center,22,accent);
  for(const s of [-1,1]){
   box(side*358,107.4,center+s*13,228,.21,1.6,accent);
   box(x+11*s,107.45,center,1.3,.21,284,gold);
   // Crenellated bluff and the paired domed pylons flanking the bridge.
   box(side*242,110,center+s*84,5,8,121,brick);
   box(side*242,115,center+s*84,6,2,121,limestone);
   for(let j=0;j<12;j++)box(side*242,118,center+s*(29+10*j),6,5,5,adobe);
   const gate=side*256;
   box(gate,132,center+s*29,23,50,20,adobe);
   for(const h of [110,135,153,158])box(gate,h,center+s*29,25,3,22,h===153?blue:limestone);
   for(const k of [-1,1]){
    const a=gate+k*11.6,b=center+s*29;
    box(a,123,b,1,19,10,accent);
    box(a,124,b,1.4,14,6,blue);
    orb(a+k,124,b,1,5,3,gold);
    orb(a+k,144,b,1,6,5,plaster);
    orb(a+1.5*k,144,b,1,4,3,sea)
   }
   dome(gate,159,center+s*29,10,accent);
   tower(side*264,center+s*119,s===-1?72:54,accent);
   house(side*274,center+s*68,36,36,s===1?2:3,paint,accent,true);
   palm(side*299,107,center+s*104,24);
   palm(side*299,107,center+s*27,23);
   // Low garden walls stop short of the avenues.
   for(const [u,w] of [[275,70],[405,144]]){
    box(side*u,110,center+s*144,w,6,5,adobe);
    box(side*u,114,center+s*144,w+1,2,6,limestone);
    for(const a of [-1,1])box(side*(u+a*(w/2-3)),115,center+s*144,7,8,7,brick)
   }
   for(const a of [349,459])palm(side*a,107,center+s*23,25)
  }
  arch(side*256,144,center,19,18,true);
  // Buttressed balconies carry the old midspan turrets off the roadway.
  for(const s of [-1,1]){
   const a=side*144,b=center+s*17;
   box(a,100,b,19,10,17,brick);
   box(a,106,b,21,3,19,limestone);
   disc(a,117,b,7,20,plaster);
   disc(a,127,b,8,3,blue);
   dome(a,128,b,7.5,accent)
  }
  hall(side*410,center-80,west,accent);
  for(const u of [346,471]){
   palm(side*u,107,center-119,29);
   palm(side*u,107,center-52,22)
  }
  // A staggered souk below the residences, with a second open east-west alley.
  for(const [i,u] of [354,404,454].entries()){
   house(side*u,center+43,37,32,2+(i===(west?0:2)?1:0),i===1?plaster:paint,accent,i!==1);
   house(side*u,center+119,38,33,i===1?3:1,i===1?adobe:paint,i===1?sea:accent,i===1);
   souk(side*u,center+78,i===1?berry:lapis)
  }
  for(const u of [378,429])palm(side*u,107,center+90,20);
  for(const s of [-1,1]){
   const z=center+s*127;
   for(const k of [-1,1])disc(x+18*k,121,z,1,28,timber);
   bunting(x-18,135,z,36,4,10)
  }
 }
}
function palmLake(){
 const [x,z]=oasis;
 viaduct(x,z,65,3);
 for(let s of [-1,1]){
  solid('box',x+s*(s<0?163:178),68,z,s<0?27:58,.45,19,limestone);
  if(s<0)spire(x-207,68,z);
  else{
   solid('box',x+201,68,z,9,.5,42,limestone);
   for(let k of [-1,1])adobeHouse(x+201,68,z+35*k,k<0?2:1,adobe)
  }
  for(let k of [-1,1]){
   palm(x+s*162,68,z+k*37,24);
   for(let i=0;i<9;i++){
    const a=PI/2+k*i*.125,r=180+13*cos(i*4+s);
    const u=x+cos(a)*r,v=z+s*sin(a)*r/1.16;
    if((i===0&&k<0)||Math.abs(v-z)<100)continue;
    palm(u,terrain(u,v),v,17+7*sin(i*5+k))
   }
  }
 }
}
function guardianGate(){
 const [x,z]=catGate,y=36;
 // One continuous lane through the five lintels. Inlay echoes the collars.
 solid('box',x,y,z,52,1,480,limestone);
 for(const s of [-1,1]){
  solid('box',x+s*22,y+.5,z,2,.5,480,lapis);
  solid('box',x+s*19,y+.5,z,1,.5,480,adobe)
 }
 for(let i=-5;i<=5;i++){
  const v=z+i*44;
  solid('box',x,y+.5,v,15,.6,15,lapis,0,PI/4);
  solid('box',x,y+.8,v,10,.4,10,honey,0,PI/4);
  solid('box',x,y+1,v,6,.3,6,indigo,0,PI/4);
  for(const s of [-1,1])solid('box',x+s*14,y+.5,v,3,.6,3,adobe,0,PI/4)
 }
 for(const end of [-1,1]){
  // Lower outer gates reveal the statues progressively on approach.
  for(const d of [106,198]){
   const v=z+end*d,h=d===106?57:50;
   for(const s of [-1,1]){
    const u=x+s*36;
    solid('box',u,y+2,v,20,5,20,adobe);
    solid('tower',u,y+h/2,v,8,h,8,adobe);
    for(const b of [6,h-8,h-4])solid('tube',u,y+b,v,9,4,9,b===h-8?lapis:limestone);
    solid('box',u,y+h-1,v,19,3,18,honey)
   }
   solid('box',x,y+h+4,v,96,9,15,adobe);
   solid('box',x,y+h+10,v,100,3,18,limestone);
   solid('box',x,y+h+4,v,70,3,16,lapis);
   for(const s of [-1,1]){
    solid('rock',x,y+h+4,v+s*8,8,8,3,honey);
    solid('box',x,y+h+4,v+s*11,6,6,2,indigo,PI/4)
   }
  }
  for(const s of [-1,1]){
   const u=x+s*36,v=z+end*152;
   solid('tower',u,y+20,v,6,40,6,adobe);
   for(const b of [4,36])solid('tube',u,y+b,v,8,4,8,limestone);
   solid('box',u,y+40,v,9,5,92,adobe);
   solid('box',u,y+43,v,10,2,92,limestone);
   // Bronze offering bowls with clusters of glowing coals.
   for(const offset of [71,229]){
    const b=z+end*offset;
    solid('box',u,y+2,b,15,5,15,adobe);
    solid('tower',u,y+11,b,6,15,6,lapis);
    solid('tube',u,y+18,b,7,3,7,honey);
    solid('tower',u,y+22,b,10,6,10,indigo,PI);
    solid('tube',u,y+25,b,10,2,10,honey);
    for(let k=-1;k<=1;k++)solid('rock',u+k*4,y+27,b,3.6,k?4:7,4,k?0xff6625:0xffe783,-k*.35)
   }
  }
 }
 for(let s of [-1,1]){
  const a=x+s*78;
  solid('tower',x+s*44,y+35,z-18,10,72,10,adobe);
  for(let h of [12,60,66])solid('tube',x+s*44,y+h,z-18,11,4,11,h===60?lapis:limestone);
  // Crouching temple cats, with inlaid eyes and gold collars.
  solid('box',a,y+4,z,73,9,109,adobe);
  solid('box',a,y+9,z,76,3,112,limestone);
  solid('rock',a,y+29,z-14,33,29,42,indigo);
  solid('tower',a,y+41,z+13,26,61,24,indigo);
  solid('tube',a,y+62,z+13,24,8,23,honey);
  solid('rock',a,y+61,z+36,7,9,4,lapis);
  solid('rock',a,y+83,z+14,32,25,25,indigo);
  for(let k of [-1,1]){
   solid('rock',a+k*15,y+16,z+36,12,9,19,indigo);
   solid('tube',a+k*15,y+20,z+32,11,3,10,honey);
   solid('cone',a+k*20,y+106,z+13,12,32,11,indigo,-k*.18);
   solid('cone',a+k*20,y+105,z+19,7,22,6,adobe,-k*.18);
   solid('rock',a+k*12,y+86,z+35,8,4,3,0x51ede0,k*.17);
   solid('rock',a+k*12,y+86,z+37,1.6,4,2,indigo);
   solid('rock',a+k*5,y+77,z+36,7,5,4,0x51425a)
  }
  solid('rock',a,y+80,z+40,4,2.8,2,honey)
 }
 solid('box',x,y+72,z-18,136,11,16,adobe);
 solid('box',x,y+79,z-18,138,4,18,limestone);
 solid('rock',x,y+77,z-18,14,14,11,honey)
}
function sunSanctuary(){
 const [x,z]=sunCourt;
 for(let i=0;i<4;i++)solid('tube',x,46+i*3,z,62-i*9,4,62-i*9,i%2?limestone:adobe);
 solid('tube',x,57,z,30,2,30,lapis);
 solid('tube',x,58,z,11,1,11,honey);
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  solid('box',x+19*sin(a),58,z+19*cos(a),3,.6,11,honey,0,a)
 }
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  if(i%3===0)continue;
  const u=x+95*sin(a),v=z+95*cos(a);
  solid('tower',u,66,v,8,41,8,limestone);
  solid('tube',u,85,v,9,5,9,lapis);
  solid('cone',u,96,v,9,17,9,honey)
 }
}
const sunScale=1.4,sunAltitude=()=>280+10*sin(age*.83);
const starlight=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
let sunParts=[];
function sunSpirit(){
 const start=obstacles.length;
 const oval=(...args)=>solid('rock',...args);
 const gilt=0xffd657,fire=0xf57827,azure=0x123d58;
 // A fluted sunburst with gilded ribs and inset turquoise lozenges.
 for(let i=0;i<24;i++){
  const a=i*PI/12,x=-sin(a),y=cos(a);
  const ray=(r,z,w,h,d,color)=>solid('cone',x*r,y*r,z,w,h,d,color,a);
  if(i%2){
   ray(65,-8,10,42,8,fire);
   ray(65,0,5,28,3,gilt)
  }else{
   const tip=i===0?121:i%6?102:109;
   ray((tip+46)/2,-7,14,tip-46,13,honey);
   ray(74,3,7,tip-64,4,gilt);
   for(const s of [-1,1]){
    solid('box',x*70,y*70,-6+s*12,10,10,3,azure,a+PI/4);
    solid('box',x*70,y*70,-6+s*14,6,6,2,0x35dbbd,a+PI/4)
   }
  }
 }
 // Concentric metalwork on both faces of the disk.
 oval(0,0,-5,64,64,24,adobe);
 for(const side of [-1,1]){
  const bands=[[43,18,honey],[48,20,gilt],[51,19,azure],[58,16,lapis],[61,14,gilt],[62,8,honey],[62,0,adobe]];
  for(let j=1;j<bands.length;j++){
   const vertex=(i,k)=>{
    const [radius,z,color]=bands[k],angle=i*PI/32;
    point(radius*cos(angle),radius*sin(angle),-5+side*z,C(color))
   };
   for(let i=0;i<64;i++){
    vertex(i,j-1);vertex(i,j);vertex(i+1,j);
    vertex(i,j-1);vertex(i+1,j);vertex(i+1,j-1)
   }
  }
  for(let i=0;i<48;i++){
   const a=i*PI/24;
   oval(55*cos(a),55*sin(a),-5+side*18,2.3,2.3,2.3,i%2?honey:cream)
  }
 }
 oval(0,0,5,51,51,31,0xffbd37);
 oval(0,0,11,47,47,27,0xffcc50);
 for(const s of [-1,1]){
  oval(18*s,6,35,6.5,9,4,indigo);
  oval(18*s-1.5,9,38.5,2.3,2.3,1,cream);
  oval(19*s,20,31,9,2.5,3,indigo,-s*.23);
  oval(29*s,-6,32,8,5,3,0xf26a3b);
  // Cuffed hands held forward of the corona.
  oval(106*s,-38,23,21,11,17,honey,s*.32);
  for(let i=0;i<4;i++)oval(s*(118+3*sin(i)),-30+i,14+i*6,5,12,4,gilt,-s*.37);
  oval(94*s,-29,34,7,11,6,gilt,s*.52);
  for(const [r,y,w,h,d,color] of [[94,-45,14,6,17,gilt],[92,-50,14,9,17,lapis],[89,-56,15,5,18,gilt]])
   oval(r*s,y,21,w,h,d,color,s*.4);
  oval(92*s,-50,37,4,4,3,fire)
 }
 for(let i=-6;i<=6;i++)oval(i*2.65,-17+i*i*.21,36-i*i*.056,2.6,2,2,indigo,i*.14);
 solid('box',0,32,30,13,13,5,azure,PI/4);
 solid('box',0,32,33,9,9,3,0x25cfbe,PI/4);
 oval(-1,34,35,1.7,2,1,cream);
 const body=finish();body.name='sunSpirit';
 body.scale.setScalar(sunScale);
 body.position.set(sunCourt[0],sunAltitude(),sunCourt[1]);
 sunParts=obstacles.splice(start);
 // These floating lights are passable and turn independently of the palms.
 const wasRecording=recording;
 recording=false;
 for(let i=0;i<8;i++){
  const a=i*PI/4,r=i%2?7:10,w=i%2?3:4;
  solid('cone',-r*sin(a),r*cos(a),0,w,r*1.55,w,i%2?0xffb126:0xffed84,a)
 }
 oval(0,0,0,8,8,8,0xfffbd9);
 recording=wasRecording;
 const star=finish();star.material=starlight;
 star.position.set(112,4,25);
 const twin=star.clone();twin.position.x=-112;
 body.add(star,twin);
 return body
}
// Two turns of a continuous tapered body, rising into an S-shaped neck.
// Work in local coordinates with the face looking toward the bridge.
function sandSerpent(){
 const jade=0x167d75,teal=0x115362,gold=0xffb536,belly=0xffdf91,ink=0x282339;
 const world=p=>p.applyAxisAngle(V(0,1,0),snakeYaw).add(V(snakeX,52,snakeZ));
 const oval=(x,y,z,w,h,d,color,tilt=0)=>{
  const p=world(V(x,y,z));
  solid('rock',p.x,p.y,p.z,w,h,d,color,tilt,snakeYaw)
 };
 const path=[V(180,19,-8),V(169,15,-60),V(120,17,-118),V(53,22,-140)];
 for(let i=0;i<=48;i++){
  const a=PI+i*PI/12,r=139-i*1.44;
  // Rest the front arcs flat and climb to the next turn around the back.
  const y=28+60*smooth((i-14)/12)+60*smooth((i-38)/12);
  path.push(V(r*sin(a),y,r*cos(a)))
 }
 path.push(V(-41,160,-51),V(-49,185,-21),V(-29,219,-4),V(3,239,1),V(12,246,19));
 const curve=new T.CatmullRomCurve3(path),steps=240,sides=20;
 const frames=curve.computeFrenetFrames(steps,false);
 const rings=[];
 for(let i=0;i<=steps;i++){
  const t=i/steps,p=curve.getPointAt(t),r=(32+3*sin(t*PI))*smooth(t/.16)+2;
  const ring=[];
  for(let j=0;j<sides;j++){
   const a=j*2*PI/sides;
   const normal=frames.normals[i].clone().multiplyScalar(cos(a)).addScaledVector(frames.binormals[i],sin(a));
   ring.push(world(p.clone().addScaledVector(normal,r)))
  }
  rings.push(ring);
  const center=world(p);
  obstacles.push({type:'rock',x:center.x,y:center.y,z:center.z,w:r,h:r,d:r,rz:0,ry:0})
 }
 for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){
  const k=(j+1)%sides,a=rings[i][j],b=rings[i][k],c=rings[i+1][k],d=rings[i+1][j];
  // Gold-edged lozenges follow the turns of the spine.
  const diamond=Math.abs(i%12-5.5)+Math.abs(j%10-4.5);
  const color=C(diamond<=2?gold:diamond<=4?teal:diamond===5?belly:jade);
  for(const p of [a,b,c,a,c,d])point(p.x,p.y,p.z,color)
 }
 // Rattle, jaw and broad rounded snout.
 for(let i=0;i<5;i++)oval(180-i*1.2,20+5*i,-8+i*4,10-i,8,10-i,i%2?belly:gold);
 oval(10,233,39,57,25,51,belly);
 oval(10,242,45,56,19,52,ink);
 oval(10,259,26,69,48,58,jade);
 oval(10,257,53,59,30,51,0x39ac85);
 for(const s of [-1,1]){
  oval(10+40*s,281,56,20,23,19,belly);
  oval(10+40*s,282,61,17,20,18,ink);
  oval(6+40*s,290,76,5,6,4,cream);
  oval(10+16*s,268,99,4,5,3,teal,s*.4);
  oval(10+50*s,254,75,9,5,4,0xff9170);
  oval(10+31*s,241,89,4,3,4,ink)
 }
 for(let i=-2;i<=2;i++)oval(10,304-i*i*1.7,26+i*10,18-6*Math.abs(i),5,7,gold);
}
function serpentTongue(){
 const pink=0xee4260;
 solid('box',0,0,19,6,3,42,pink);
 for(const s of [-1,1])solid('box',s*5,0,48,4,3,22,pink,0,s*.46);
 const tongue=finish(),p=V(10,239,81).applyAxisAngle(V(0,1,0),snakeYaw);
 tongue.name='serpentTongue';
 tongue.position.set(snakeX+p.x,52+p.y,snakeZ+p.z);
 tongue.rotation.order='YXZ';tongue.rotation.y=snakeYaw;
 return tongue
}
// A continuous rim separates the lake from the sea. Level shelves carry
// the buildings, with a wider apron for blending back into the snow.
const frostSites=[
 [-122,57,132,107,22],[-460,-254,66,58,85],[240,-254,66,58,85],
 [-574,233,102,95,10],[-175,599,246,120,49],
 [-488,-864,177,137,79],[438,864,319,243,56]
];
// Isolated summit shelves, each only two terrain cells across.
const goatSites=[
 [528,60,648,2.7],[48,-852,344,-1.05],[-768,168,277,.45],
 [-24,864,254,1.6],[888,888,300,-2.45]
];
function frostReserved(x,z){
 return trackGap(x,z)<26||stationDistance(x,z)<1.14||frostSites.some(s=>siteDistance(s,x,z)<1.32)||
  (x>-470&&x<250&&Math.abs(z+254)<30)||
  (x>-530&&x<-317&&Math.abs(z-233)<98)
}
// Distance to land in terrain cells. The map repeats at the outer edge.
const shoreMaps=[];
function coastalShallows(){
 if(shoreMaps[level])return shoreMaps[level];
 const data=new Uint8Array(200*200*4);
 for(let j=0;j<200;j++)for(let i=0;i<200;i++){
  if(ground[i][j][1]<0)continue;
  for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){
   const k=4*((i+a+200)%200+200*((j+b+200)%200));
   data[k]=max(data[k],255*smooth(1-Math.hypot(a,b)/6))
  }
 }
 const tex=new T.DataTexture(data,200,200);
 tex.magFilter=tex.minFilter=T.LinearFilter;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.needsUpdate=true;
 shoreMaps[level]=tex;
 return tex
}
function lakeTerrain(x,z,h,n,peak){
 const a=Math.atan2(z+22,x+171);
 const d=Math.hypot((x+171)/569,(z+22)/694)+.06*sin(5*a)+.024*cos(9*a)+n*.002;
 const rim=smooth((1.37-d)/.22);
 let y=max(h+n-25,(35+1.7*n)*rim-9);
 y+=(min(y,-20)+n*.23-y)*smooth((1.12-d)/.22);
 // Keep the eastern massif intact above the shoreline.
 const eastern=smooth((x-193)/131);
 y=max(y,peak*eastern-18*(1-eastern));
 // A low saddle behind the viaduct opens a view of the giant's clearing.
 const saddle=Math.hypot((x+425)/186,(z+663)/116);
 y-=(y-min(y,39+n))*smooth((1.35-saddle)/.68);
 for(const site of frostSites){
  const r=site===frostSites[4]?stationDistance(x,z):siteDistance(site,x,z);
  if(r<1.55)y+=(site[4]-y)*smooth((1.55-r)/.55)
 }
 // Cut a gentle exit through the ridge across the map seam.
 const pass=Math.hypot((x-frostSites[6][0])/174,wrap(z-1200)/290);
 y-=(y-min(y,46+n))*smooth((1.32-pass)/.74);
 // Restore a rocky shoulder under the eastern goat beyond the palace terrace.
 const [gx,gz,gy]=goatSites[4];
 y=max(y,gy-1.65*Math.hypot(x-gx,z-gz));
 for(const [u,v,h] of goatSites){
  const dx=x-u,dz=z-v;
  if(Math.abs(dx)>12||Math.abs(dz)>12)continue;
  // Round off the two unused corners of the steepest summit.
  y+=(h-y)*(h>600&&dx*dz<0?.24:1)
 }
 return min(y,56+max(0,trackGap(x,z)-22)*1.5)
}
// Shared meshes pivot at the shoulder and the base of the skull.
let goatParts;
function mountainGoats(){
 const start=obstacles.length,coat=0xfff6dd,hoof=0x302b39,horn=0x473943;
 const oval=(...args)=>solid('rock',...args);
 oval(-.6,6,0,5.8,3.3,2.8,coat);
 oval(-5.9,7.3,0,1.8,.8,.85,coat,-.86);
 for(const side of [-1,1])for(const end of [-1,1]){
  const x=end*3.5-.4,z=side*1.52;
  oval(x,4.7,z,1.52,2.7,1.25,coat);
  solid('tube',x,2.1,z,.69,3.5,.69,0xd0bfaf);
  solid('box',x+.14,.53,z,1.75,1.12,1.35,hoof)
 }
 const body=finish(),trunk=obstacles.splice(start);
 oval(1.55,1.55,0,3.7,2.1,2.05,coat,.78);
 solid('tube',2.15,2.1,0,2.07,.84,2.07,berry,-.8);
 oval(3.8,.7,0,.61,.76,.61,honey);
 const neck=finish(),throat=obstacles.splice(start);
 neck.position.set(3,6.85,0);
 oval(.5,.25,0,2.2,2,1.8,coat);
 oval(2,-.2,0,1.7,1.15,1.25,0xf1dbb9,-.33);
 oval(3.16,-.73,0,.67,.55,.94,hoof);
 solid('cone',1.42,-1.73,0,.82,2.7,.67,coat,PI-.16);
 for(const s of [-1,1]){
  oval(-.42,.9,s*1.9,.68,.48,1.16,0xd4b5a0,.2,-s*.38);
  oval(1.18,.61,s*1.56,.37,.39,.25,hoof);
  oval(.04,2.2,s*.9,.58,1.45,.53,horn,.18);
  oval(-.6,3.67,s*.9,.46,1.04,.42,horn,.73);
  solid('cone',-1.8,4.3,s*.9,.37,1.95,.35,horn,1.48)
 }
 const head=finish();
 goatParts=[trunk,throat,obstacles.splice(start)];
 head.position.set(3.5,3.3,0);
 neck.add(head);body.add(neck);body.name='goat';
 return goatSites.map(([x,z,y,yaw],i)=>{
  const goat=body.clone();
  goat.position.set(x,y,z);goat.rotation.y=yaw;goat.userData.index=i;
  return goat
 })
}
function goatGraze(i){
 const t=age*(.63+.064*i)+i*2.4;
 return smooth((cos(t)+.24)/.92)*(.986+.014*cos(9*t))
}
function hitGoat(){
 for(let i=0;i<goatSites.length;i++){
  const [x,z,y,yaw]=goatSites[i],dx=wrap(pos.x-x),dz=wrap(pos.z-z);
  if(Math.abs(dx)>15||Math.abs(dz)>15||pos.y>y+17)continue;
  let u=dx*cos(yaw)-dz*sin(yaw),v=pos.y-y,w=dz*cos(yaw)+dx*sin(yaw);
  if(hitsParts(goatParts[0],u,v,w))return true;
  const bend=goatGraze(i);
  for(let part=1;part<=2;part++){
   const a=part===1?-1.7*bend:1.1*bend;
   u-=part===1?3:3.5;v-=part===1?6.85:3.3;
   [u,v]=[u*cos(a)+v*sin(a),v*cos(a)-u*sin(a)];
   if(hitsParts(goatParts[part],u,v,w))return true
  }
 }
 return false
}
const powder=0xf2faff,slate=0x354868,windowGold=0xffc157,glacier=0x79cce7;
const liftMid=-110,liftSpan=350,liftZ=-254;
const cable=x=>108+46*min(1,((x-liftMid)/(liftSpan*28/32))**2);
function skiLift(){
 // The sagging span levels off over the guide wheels at the last four segments.
 for(const s of [-1,1]){
  const x=liftMid+s*liftSpan,z=liftZ;
  for(let k=0;k<64;k++){
   const a=liftMid-liftSpan+k*liftSpan/32,b=a+liftSpan/32,u=cable(a),v=cable(b);
   solid('box',(a+b)/2,(u+v)/2,z+s*10,Math.hypot(b-a,v-u)+.12,.7,.7,0x253652,Math.atan2(v-u,b-a))
  }
  // Open boarding bays under the bullwheel, above the chalet.
  solid('box',x,106,z,43,47,52,0x99523c);
  solid('box',x,129,z,51,4,58,slate);
  for(let k of [-1,1]){
   solid('box',x-s*43.75,121,z+k*20,3,76,3,slate);
   solid('box',x-s*43.75,159,z+k*10,5,3,22,slate);
   solid('rock',x-s*43.75,156,z+k*10,3,2,3,windowGold);
   for(let i=-2;i<=2;i++)solid('box',x+8*i,115,z+k*26,5,9,1,windowGold);
   solid('box',x,94,z+k*26,9,18,2,slate);
   for(let i=-2;i<=2;i++)solid('box',x+k*21.5,115,z+i*9,1,9,6,windowGold);
   solid('box',x+k*21.5,105,z,3,2,53,timber);
   for(let i of [-1,1])solid('box',x+i*20,143,z+k*24,3,34,3,slate)
  }
  solid('tube',x,155,z,12,2,12,slate);
  solid('box',x,159,z,52,4,59,berry);
  solid('box',x,162,z,54,3,61,powder);
  for(let k of [-1,1])tree(x+s*37,85,z+k*21,10,true)
 }
}
// A winter observatory with a brass refractor, open shutter and twin transit halls.
let observatoryLights;
function starIsland(){
 const [x,z,,,y]=frostSites[0],night=0x182b51,metal=0x314f75,blue=0x24638b,
  copper=0xbf7238,gold=0xf5b854,stone=0xc6d8e6,teal=0x167884;
 observatoryLights=[];
 const box=(a,b,c,...args)=>solid('box',x+a,y+b,z+c,...args);
 const ball=(a,b,c,...args)=>solid('rock',x+a,y+b,z+c,...args);
 const lit=(type,a,b,c,...args)=>observatoryLights.push([type,x+a,y+b,z+c,...args]);
 function quad(a,b,c,d,color){
  const tint=C(color);
  for(const p of [a,b,c,a,c,d])point(x+p[0],y+p[1],z+p[2],tint)
 }
 // Circular stone courses with enough sides to sit flush with the window bays.
 function course(a,b,c,r,h,color,top=r){
  const ring=(i,v,w)=>[a+w*sin(i*PI/18),v,c+w*cos(i*PI/18)];
  for(let i=0;i<36;i++){
   const lo=ring(i,b,r),hi=ring(i,b+h,top),u=ring(i+1,b,r),v=ring(i+1,b+h,top);
   quad(lo,u,v,hi,color);
   const tint=C(color);
   for(const p of [[a,b,c],u,lo,[a,b+h,c],hi,v])point(x+p[0],y+p[1],z+p[2],tint)
  }
  const w=(r+top)/2;
  obstacles.push({type:'tube',x:x+a,y:y+b+h/2,z:z+c,w,h:h/2,d:w,rz:0,ry:0})
 }
 function gallery(a,b,r,h,n){
  course(a,b,0,r,h,stone);
  for(let j=0;j<n;j++){
   const q=j*2*PI/n,u=sin(q),v=cos(q),w=r*3.4/n;
   const sill=b+3,l=h-w/2-6;
   const wall=(radius,k,...args)=>box(a+radius*u,k,radius*v,...args,0,q);
   wall(r,sill+l/2,w+1.6,l,1.2,night);
   solid('tube',x+a+r*u,y+sill+l,z+r*v,w/2+.8,1.2,w/2+.8,night,PI/2,PI/2+q);
   lit('box',a+(r+.8)*u,sill+l/2,(r+.8)*v,w,l,.5,0xffb34b,0,q);
   lit('tube',a+(r+.8)*u,sill+l,(r+.8)*v,w/2,.5,w/2,0xffda81,PI/2,PI/2-q);
   wall(r+1.1,sill+l/2+w/4,.65,l+w/2,.55,night);
   wall(r+1.2,sill+l,w,.8,.6,night);
   wall(r+.65,sill-.7,w+2,1.2,2,powder);
   const t=q+PI/n;
   box(a+r*sin(t),b+h/2,r*cos(t),1.9,h,2,metal,0,t)
  }
 }
 for(const [b,r,h,c] of [[0,48,3,slate],[3,46,2,powder],[5,43,4,metal],[9,42,2,gold]])
  course(0,b,0,r,h,c);
 gallery(0,11,40,25,18);
 course(0,36,0,42,3,night);
 course(0,39,0,46,3,metal);
 course(0,42,0,47,1.5,powder);
 gallery(0,43.5,36,15,24);
 course(0,58.5,0,39,2,copper);
 course(0,60.5,0,41,4,night);
 course(0,64.5,0,42,1.5,gold);
 // Balcony with a snow-capped handrail.
 for(let i=0;i<48;i++){
  const a=i*PI/24,t=a+PI/48;
  box(45*sin(a),47,45*cos(a),.8,7,.8,night,0,a);
  box(44.9*sin(t),50.5,44.9*cos(t),6,.9,1.2,gold,0,t);
  if(i%4===0)ball(45*sin(a),51.4,45*cos(a),1.2,1.5,1.2,gold)
 }
 // Hemispheres split along the meridian. Brass shutter edges frame a recessed slot.
 function dome(a,b,r,open){
  const gap=open?.34:0;
  function panel(t,q,R){return [a+R*sin(t),b+R*cos(t)*sin(q),R*cos(t)*cos(q)]}
  for(const s of [-1,1])for(let j=0;j<12;j++){
   const t=s*(gap+(PI/2-gap)*j/12),u=s*(gap+(PI/2-gap)*(j+1)/12);
   for(let k=0;k<24;k++){
    const q=k*PI/24,v=(k+1)*PI/24;
    const color=open?j%2?blue:metal:j%2?teal:0x2099a7;
    quad(panel(t,q,r),panel(u,q,r),panel(u,v,r),panel(t,v,r),color);
    if(j%3===0){
     const R=r+.46,e=t+s*.031;
     quad(panel(t,q,R),panel(e,q,R),panel(e,v,R),panel(t,v,R),open&&j===0?gold:glacier)
    }
    if(j===0&&open){
     quad(panel(t,q,r),panel(t,q,r-4),panel(t,v,r-4),panel(t,v,r),copper);
     if(s===1)quad(panel(-t,q,r-4),panel(t,q,r-4),panel(t,v,r-4),panel(-t,v,r-4),night)
    }
   }
  }
  for(let i=0;i<14;i++){
   const w=r*Math.sqrt(1-((i+.5)/14)**2);
   obstacles.push({type:'tube',x:x+a,y:y+b+r*(i+.5)/14,z,w,h:r/28,d:w,rz:0,ry:0})
  }
 }
 dome(0,66,40,true);
 // Lengths measured along the optical axis, so all the collars meet the tube.
 const angle=.91;
 function barrel(start,end,r,color,glow=false){
  const t=(start+end)/2,args=['tube',0,66+t*cos(angle),t*sin(angle),r,end-start,r,color,angle,PI/2];
  if(glow)lit(...args);
  else solid('tube',x,y+args[2],z+args[3],...args.slice(4))
 }
 barrel(26,58,10.8,metal);barrel(58,96,9.3,night);
 for(const t of [39,46,56,67,79,90])barrel(t,t+2,t<58?12:10.4,gold);
 barrel(91,101,13,copper);barrel(92,94,13.6,glacier);
 barrel(99,102,14,gold);barrel(102,103,12,night);
 barrel(103,103.4,10,0x4ea9e6,true);barrel(103.4,103.6,7,0x204797,true);
 lit('rock',-3,66+104*cos(angle)+3,104*sin(angle)-2,2.2,2,2,0xbffcff);
 // Covered walks are high enough to fly through from either side of the island.
 for(const s of [-1,1]){
  const a=s*97;
  course(a,0,0,22,4,slate);course(a,4,0,21,2,powder);
  gallery(a,6,18,27,12);
  course(a,33,0,20,3,metal);course(a,36,0,21,1,gold);
  dome(a,37,18,false);
  solid('tube',x+a,y+57,z,.7,7,.7,gold);
  ball(a,61,0,2,3,2,gold);
  const mid=s*61;
  box(mid,39,0,46,5,19,metal);
  box(mid,42,0,46,1.3,21,powder);
  for(const q of [-1,1]){
   box(mid+q*19,18,0,5,37,18,slate);
   box(mid+q*19,4,0,7,8,20,stone);
   for(let j=0;j<16;j++){
    const t=(j+.5)*PI/16;
    box(mid+18*cos(t),20+18*sin(t),0,4,4,17,j%2?stone:glacier,t)
   }
   box(mid,46,q*8,42,1,1,gold);
   for(let i=-2;i<=2;i++)box(mid+i*8,44,q*8,.9,5,.9,metal)
  }
 }
 // Brass-framed doors, fanlights and a pair of compass rose plazas.
 for(const s of [-1,1]){
  box(0,18,40*s,16,18,3,night);
  for(const q of [-1,1]){
   box(q*3.3,17,41.7*s,6,15,.7,teal);
   lit('box',q*3.3,20,42.2*s,4,6,.6,windowGold);
   box(q*8,18,42*s,1.5,19,3,gold)
  }
  box(0,28,44*s,21,2,10,metal);
  box(0,29.4,44*s,22,1.1,11,powder);
  for(let i=0;i<7;i++)box(0,5-i*.75,s*(43+i*2),19,10-i*1.5,2.1,i%2?stone:powder);
  const c=s*76;
  course(0,.02,c,20,.45,slate);course(0,.47,c,18,.22,gold);course(0,.69,c,17,.18,night);
  for(let i=0;i<8;i++){
   const a=i*PI/4,l=i%2?10:16;
   for(const q of [-1,1]){
    const tint=C(q===1?glacier:powder);
    point(x,y+1,z+c,tint);
    point(x+l*sin(a),y+1,z+c+l*cos(a),tint);
    point(x+4*sin(a+q*PI/4),y+1,z+c+4*cos(a+q*PI/4),tint)
   }
  }
  for(const q of [-1,1]){
   for(const [a,b,r] of [[29,56,9],[40,71,13],[26,86,10],[82,48,10],[94,39,14],[106,30,8]])
    tree(x+s*a,y,z+q*b,r,true);
   for(const [u,v] of [[15,49],[17,61],[24,76],[76,19],[46,19]]){
    const a=s*u,b=q*v;
    solid('tube',x+a,y+6,z+b,.68,12,.68,night);
    solid('tube',x+a,y+1,z+b,1.6,2,1.6,metal);
    lit('rock',a,13,b,2,3,2,0xffd376);
    solid('cone',x+a,y+16,z+b,2.5,2.5,2.5,copper)
   }
  }
 }
}
function observatoryGlow(){
 for(const args of observatoryLights)solid(...args);
 const lights=finish();lights.material=cityGlow;
 return lights
}
function fishingCove(){
 const [x,z]=frostSites[3];
 // A U-shaped timber quay, with ice fishing huts and tied-up skiffs.
 solid('box',x,10,z,15,.6,148,0xbc927a);
 for(const s of [-1,1]){
  const v=z+s*54;
  for(let j=-2;j<=2;j++){
   const b=z+j*28;
   if(s===1&&j%2===0)continue;
   cottage(x+s*24,10,b,j%2?berry:teal)
  }
  solid('box',x+95,10,v,190,3,12,timber);
  for(let i=0;i<=9;i++){
   const a=x+10+i*19;
   for(let k of [-5,5])solid('tube',a,5,v+k,1.2,17,1.2,slate)
  }
  for(let j=0;j<3;j++){
   const a=x+[119,140,179][j],b=v-s*16;
   solid('rock',a,1,b,5,3,11,j%2?berry:teal);
   solid('rock',a,3,b,4,1.5,9,0xf9c986);
   solid('box',a,4,b,9,.8,2,timber)
  }
 }
 solid('box',x+160,10,z,11,3,103,timber);
 for(let s of [-1,1])for(let i=-2;i<=2;i++)tree(x-51,10,z+26*i+s*6,7+2*cos(i*3+s),true);
 for(let j=-2;j<=2;j++)solid('tube',x+160,6,z+20*j,1,17,1,slate);
 // A striped beacon at the mouth of the harbor.
 solid('tower',x+190,23,z-54,7,24,7,powder);
 solid('tube',x+190,25,z-54,6.5,5,6.5,berry);
 solid('tube',x+190,37,z-54,5,6,5,windowGold);
 solid('cone',x+190,44,z-54,8,8,8,berry)
}
function lakeRegatta(){
 // Two small fleets leave the center of the lake free for skimming.
 for(const [x,z,color] of [[-303,-136,berry],[-245,-99,honey],[-209,-173,teal],
  [-143,288,berry],[-31,358,honey],[42,300,teal]]){
  solid('rock',x,1,z,14,3,5,slate);
  solid('box',x,3,z,21,1,7,timber);
  solid('tube',x,17,z,.55,31,.55,slate);
  for(let s of [-1,1]){
   const top=s<0?31:26,w=s<0?13:10;
   for(let i=0;i<4;i++){
    const c=C(i%2?cream:color);
    const sail=t=>[x+s*(1+w*(1-t)),6+(top-6)*t,z];
    const edge=t=>[x+s,6+(top-6)*t,z];
    const a=i/4,b=(i+1)/4;
    for(const p of [edge(a),sail(a),sail(b),edge(a),sail(b),edge(b)])point(...p,c)
   }
  }
 }
}
// A snow giant with a knitted cap, mug of cocoa and a waving mitten.
const yetiWave=()=>-.48+.44*sin(age*2.25);
let mittenParts=[];
function yeti(){
 const [x,z,,,y]=frostSites[5];
 const puff=(a,b,c,w,h,d,color=powder,tilt=0)=>solid('rock',x+a,y+b,z+c,w,h,d,color,tilt);
 const fur=0xc0e1f3,face=0x6296b6;
 puff(0,65,0,64,72,47,fur);
 puff(0,64,17,50,60,39);
 for(let s of [-1,1]){
  puff(49*s,21,37,33,26,46);
  puff(49*s,21,76,23,17,8,face);
  for(let k=-1;k<=1;k++)puff(49*s+11*k,33,78,5,6,5,fur);
  puff(52*s,132,0,15,17,17,fur)
 }
 puff(0,135,0,61,55,49);
 puff(0,131,30,47,39,26,face);
 for(let s of [-1,1]){
  puff(19*s,138,53,6,9,5,indigo);
  puff(19*s-1,141,57,2,3,2);
  puff(30*s,124,49,8,4,4,0xf39fa0);
  // Seat the wide end on the third segment of the smile on each side.
  const tilt=.31,length=11;
  solid('cone',x+s*(15+sin(tilt)*length/2),y+118+cos(tilt)*length/2,z+52.3,
   3.8,length,3.8,cream,-s*tilt);
  for(let k=0;k<3;k++)puff(s*(40+k*5),112+k*10,32,10,17,8,powder,s*.35)
 }
 puff(0,128,56,10,6,5,indigo);
 for(let k=-4;k<=4;k++)puff(k*5,114+k*k*.45,55-k*k*.3,4,2,2,indigo,k*.15);
 puff(0,173,0,56,35,47,berry);
 solid('tube',x,y+164,z,58,12,49,0x258092);
 for(let i=0;i<22;i++)solid('box',x+57*sin(i*PI/11),y+164,z+48*cos(i*PI/11),6,6,3,cream,PI/4,i*PI/11);
 puff(0,210,0,14,14,14);
 puff(-60,79,11,28,41,25,fur,-.43);
 puff(-74,65,38,23,22,30);
 puff(-71,68,63,20,15,15,teal);
 for(let s of [-1,1])solid('tube',x-71,y+84+s*11,z+76,17,6,17,cream);
 solid('tube',x-71,y+84,z+76,16,34,16,berry);
 solid('tube',x-71,y+101,z+76,14,1,14,0x65342c);
 for(let k of [-1,1])solid('box',x-71+6*k,y+103,z+77+k*4,7,5,7,cream,.3*k);
 puff(63,90,1,41,22,24,fur,.35);
 for(let s of [-1,1])for(let k=0;k<6;k++)tree(x+s*(110+14*sin(k)),y,z-65+23*k,10+5*cos(k),true)
}
function wavingMitten(){
 const start=obstacles.length;
 solid('rock',0,22,0,20,36,20,powder);
 solid('rock',0,65,0,22,29,20,teal);
 solid('rock',-18,57,6,10,15,9,teal,.52);
 solid('tube',0,44,0,22,11,22,berry);
 solid('tube',0,45,0,22.5,4,22,cream);
 solid('box',0,66,19,13,13,3,cream,PI/4);
 const arm=finish(),[x,z,,,y]=frostSites[5];
 arm.name='mitten';arm.position.set(x+86,y+98,z);
 mittenParts=obstacles.splice(start);
 return arm
}
// A stadium-shaped rail bed. Use the same arc length for track, cars and collisions.
const halfRail=530,railR=534,straight=2*halfRail,bendLength=PI*railR;
const lap=2*(straight+bendLength);
function railAt(s,out={}){
 s=((s%lap)+lap)%lap;
 const sign=s<lap/2?1:-1;
 if(sign<0)s-=lap/2;
 const a=max(0,s-straight)/railR;
 out.x=sign*(min(s,straight)-halfRail+railR*sin(a));
 out.z=-sign*railR*cos(a);out.angle=a+(sign<0?PI:0);
 return out
}
const trackGap=(x,z)=>Math.abs(Math.hypot(max(0,Math.abs(x)-halfRail),z)-railR);
function railway(){
 const steps=320;
 for(let i=0;i<steps;i++){
  const {x,z,angle}=railAt(i*lap/steps);
  if(Math.abs(x-28)>240||z>-530){
   solid('box',x,96,z,lap/steps+.45,8,19,0x526080,0,-angle);
   if(i%3===0&&(z<0||Math.abs(x-frostSites[4][0])>220))solid('tower',x,44,z,7,102,7,0x637188)
  }
  solid('box',x,100.4,z,lap/steps+.4,1,20,0xf3faff,0,-angle);
  for(const side of [-1,1]){
   solid('box',x-4*side*sin(angle),101.3,z+4*side*cos(angle),lap/steps+.5,1,1.3,0x343247,0,-angle)
  }
 }
}
const carPositions=Array.from({length:6},()=>({}));
function trainCars(){
 for(let i=0;i<carPositions.length;i++){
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
   if(h<6||h>173||frostReserved(u,v)||!flatSite(u,h,v,4,5))continue;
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
 // Crown the wooded ridges with a domed hall and three signal towers.
 const u=-262,v=-738;
 for(let k of [-1,0,1]){
  const a=u+68*k,r=k?23:41,h=k?40:69;
  solid('tube',a,109+h/2,v,r,h,r,0x866282);
  solid('tube',a,109+h,v,r+3,6,r+3,brass);
  solid('rock',a,109+h,v,r+1,r,r+1,0x339a98);
  for(let j=0;j<20;j++){
   const t=j*PI/10;
   lights.push(a+(r+3)*cos(t),111+h,v+(r+3)*sin(t))
   const p=a+r*cos(t),q=v+r*sin(t);
   solid('tube',p,109+h*.47,q,1.6,h,1.6,0xd49b6a);
   if(j%2===0)lights.push(p,109+h*.3,q,p,109+h*.66,q)
  }
  solid('tube',a,115+h+r,v,1,21,1,brass);
  lights.push(a,125+h+r,v)
 }
 for(const a of [485,751]){
  const v=a===485?-689:-211,y=a===485?102:64;
  for(let j=-1;j<=1;j++){
   const b=a+j*48,h=j?61:107;
   solid('tower',b,y+h/2,v,13,h,13,0xc75342);
   for(let k=1;k<4;k++){
    const r=14-k;
    solid('tube',b,y+h*k/4,v,r,3,r,brass);
    for(let n=0;n<6;n++)lights.push(b+r*cos(n*PI/3),y+h*k/4,v+r*sin(n*PI/3))
   }
   solid('tube',b,y+h,v,19,8,19,0xffd286);
   solid('cone',b,y+h+22,v,20,36,20,0x236a94);
   for(let k=0;k<10;k++)lights.push(b+19*cos(k*PI/5),y+h,v+19*sin(k*PI/5));
   lights.push(b,y+h+40,v)
  }
 }
 for(let i=0;i<2200;i++){
  const x=random()*1910-945,z=random()*1370-1005,h=terrain(x,z);
  if(h<6||x< -535||Math.abs(x)<474&&z>-475||z>224||inLanternQuarter(x,z))continue;
  if(x>458&&Math.abs(z-bridgeZ)<22||x>bankX-bankRX-12&&z>bridgeZ-bankRZ-16)continue;
  if(cityHills.some(([u,v,w])=>Math.hypot(x-u,(z-v)*1.3)<w*.49))continue;
  if(flatSite(x,h,z,4,5))tree(x,h,z,5+random()*10,i%3===0)
 }
}
function viaduct(cx,z,y,count){
 const ice=level===2,stone=ice?0x5c637d:0xbb5638,trim=ice?0xf4fdff:0xffba60;
 for(let i=0;i<=count;i++){
  const x=cx+(i-count*.5)*96;
  if(!ice&&(i===0||i===count)){
   solid('box',x,y*.5,z,19,y,27,stone);
   solid('box',x,y-6,z,21,4,29,trim)
  }
  solid('box',x,y*.5-3,z,14,y+8,19,stone);
  solid('box',x,y-43,z,18,4,22,trim);
  if(!ice&&count===3&&(i===1||i===count-1)){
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
function* winter(){
 if(!uniforms.aurora.value)uniforms.aurora.value=auroraTexture();
 viaduct(28,-534,97,5);
 railway();yield;
 pineWoods();yield;
 skiLift();starIsland();fishingCove();lakeRegatta();lakeStation();yeti();
 // Shelf ice gathers along the water's edge, leaving a clear middle channel.
 for(let i=0;i<760;i++){
  let x=random()*2300-1150,z=random()*2300-1150;
  if(frostReserved(x,z)||terrain(x,z)||!flatSite(x,0,z,12,0)||flatSite(x,0,z,49,0))continue;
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
   if(h>6&&h<127&&!frostReserved(a,b)&&flatSite(a,h,b,5,5))tree(a,h,b,5+random()*8,true)
  }
 }
}
const wheelX=-243,wheelY=89,wheelZ=326,wheelR=67;
const blockPitch=112,bridgeZ=2*blockPitch;
const parkX=1020,parkY=24;
// Expand toward the bay to keep the eastern bank inside the terrain grid.
const bankX=parkX-12,bankRX=178,bankRZ=242;
const pathX=-5,pathRX=115,pathRZ=169,pathWidth=15;
const road=0x302c43,walk=0x665061,lanePaint=0xe5a978;
function suspensionBridge(lights){
 const z=bridgeZ,start=4*blockPitch+9,crest=start+180,descent=crest+216,end=descent+84;
 const west=crest+12,east=descent-24,mid=(west+east)/2;
 const street=8.27,deck=45,landing=parkY+.27;
 // Measure each section along its top face so both ramps meet the pavement exactly.
 function section(a,y,b,h){
  const angle=Math.atan2(h-y,b-a),length=Math.hypot(b-a,h-y);
  function strip(offset,width,depth,breadth,across,top,color){
   const v=top-depth/2;
   solid('box',a+offset*cos(angle)-v*sin(angle),y+offset*sin(angle)+v*cos(angle),
    z+across,width,depth,breadth,color,angle)
  }
  strip(length/2,length,6,18,0,0,road);
  for(const side of [-1,1])strip(length/2,length,6.25,5,side*11.5,.25,walk);
  const count=Math.round(length/28);
  for(let i=0;i<count;i++)strip((i+.5)*length/count,14,.15,1,0,.115,lanePaint)
 }
 section(start,street,crest,deck);
 section(crest,deck,descent,deck);
 section(descent,deck,end,landing);
 const surface=x=>x<crest?street+(deck-street)*(x-start)/(crest-start):
  x>descent?deck+(landing-deck)*(x-descent)/(end-descent):deck;
 for(const x of [start+48,start+108,descent+18]){
  const h=surface(x)-5;
  solid('box',x,h/2-2,z,12,h+4,26,0xa23941)
 }
 for(const x of [west,east]){
  for(const side of [-1,1]){
   solid('box',x,71,z+side*18,11,154,11,0xd8473b);
   lights.push(x,150,z+side*18)
  }
  for(const h of [99,136])solid('box',x,h,z,11,8,42,0xf56848)
 }
 const left=start+48,right=end-12;
 for(const side of [-1,1])for(let x=left;x<=right;x+=6){
  const base=surface(x),b=z+side*13;
  const h=x<west?144-(144-surface(left)-2)*(west-x)/(west-left):
   x>east?144-(144-surface(right)-2)*(x-east)/(right-east):77+67*((x-mid)/(east-mid))**2;
  solid('box',x,(h+base)/2,b,.19,h-base,.19,0xffad65);
  lights.push(x,h,b,x,base+1,b)
 }
 municipalPark(lights,end)
}
function municipalPark(lights,end){
 const stone=0xeab987,gravel=0xca926c,water=0x22c4cf,hedge=0x26805a;
 const part=(type,x,y,z,...args)=>solid(type,parkX+x,parkY+y,bridgeZ+z,...args);
 const glow=(x,y,z)=>lights.push(parkX+x,parkY+y,bridgeZ+z);
 function lamp(x,z){
  part('tube',x,5,z,.54,10,.54,midnight);
  part('tube',x,10,z,1.15,2.3,1.15,cream);
  part('cone',x,11.8,z,1.8,1.5,1.8,midnight);
  glow(x,10,z)
 }
 // Flush paving follows the terrain. Raised features use the normal collision mesh.
 function loop(x,z,rx,rz,w,y,color){
  const tint=C(color);
  function edge(i,s){
   const a=i*PI/40;
   point(parkX+x+(rx+s*w/2)*cos(a),parkY+y,bridgeZ+z+(rz+s*w/2)*sin(a),tint)
  }
  for(let i=0;i<80;i++){
   edge(i,-1);edge(i,1);edge(i+1,1);
   edge(i,-1);edge(i+1,1);edge(i+1,-1)
  }
 }
 loop(pathX,0,pathRX,pathRZ,pathWidth,.12,stone);
 loop(pathX,0,pathRX,pathRZ,pathWidth-3,.15,gravel);
 part('box',45,.08,0,130,.24,17,stone);
 part('box',20,.08,-53,15,.2,226,gravel);
 part('box',pathX,.06,-98,188,.22,11,gravel);
 part('box',pathX,.06,90,194,.22,11,gravel);
 // Circular drop-off with a flowering tree at its center.
 const gate=end-parkX+29;
 loop(gate,0,24,24,22,.3,stone);
 loop(gate,0,24,24,18,.44,road);
 part('tube',gate,1,0,13,2,13,hedge);
 tree(parkX+gate,parkY+2,bridgeZ,9,false,true);
 for(const s of [-1,1]){
  lamp(gate,s*37);
  for(let i=0;i<3;i++){
   const x=-37+i*20;
   tree(parkX+x,parkY,bridgeZ+s*43,9+i,false,true);
   part('box',x,1.4,s*34,19,3,6,hedge);
   for(let j=-2;j<=2;j++)part('rock',x+j*3.5,3,s*34,2.3,1.7,2.3,i%2?0xffac42:0xff557c)
  }
  for(const x of [-13,54,82]){
   lamp(x,s*11);
   part('box',x,1.8,s*18,11,1,3,0xa45843);
   part('box',x,3,s*19.5,11,3,.7,timber);
   for(const k of [-4,4])part('box',x+k,.8,s*18,1,1.6,2,midnight)
  }
 }
 // Fountain court and eight arching jets.
 part('tube',20,.16,0,31,.23,31,stone);
 part('tube',20,1,0,23,2,23,cream);
 part('tube',20,2,0,21,.6,21,water);
 for(const [y,r] of [[6,9],[12,5],[17,2]]){
  part('tower',20,y-2.5,0,2,5,2,stone);
  part('tube',20,y,0,r,1.2,r,cream);
  part('tube',20,y+.7,0,r*.92,.5,r*.92,water)
 }
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  glow(20+22*cos(a),2.6,22*sin(a));
  for(let j=0;j<=12;j++){
   const t=j/12,r=18-14*t;
   part('rock',20+r*cos(a),2.4+10*t+31*t*(1-t),r*sin(a),.65,1.4,.65,0x92faff)
  }
 }
 // Open bandstand at the north end of the lawns.
 part('tube',20,.6,-98,26,1.2,26,stone);
 part('tube',20,1.7,-98,24,1.2,24,cream);
 part('tube',20,2.6,-98,22,1,22,timber);
 for(let i=0;i<10;i++){
  const a=i*PI/5,x=20+18*cos(a),z=-98+18*sin(a);
  part('tube',x,12,z,1,18,1,cream);
  glow(x,19,z);
  for(let j=0;j<3;j++){
   const b=a+j*PI/15;
   glow(20+24*cos(b),20,-98+24*sin(b))
  }
 }
 part('tube',20,21,-98,25,2,25,brass);
 part('cone',20,28,-98,26,13,26,0x229d91);
 part('tube',20,31,-98,10,1.5,10,brass);
 part('cone',20,34,-98,11,7,11,0x20736e);
 part('rock',20,37,-98,2,2,2,brass);
 glow(20,39,-98);
 // Lily pond and a timber footbridge across its narrow waist.
 for(const s of [-1,1]){
  const z=90+15*s;
  part('tube',0,.2,z,42,.4,28,stone);
  part('tube',0,.42,z,40,.25,26,0x137d96);
  for(let i=0;i<8;i++){
   const x=27*cos(i*2.4),v=z+s*(6+9*sin(i*3.7));
   part('tube',x,.65,v,3,.24,2.5,0x72ba64);
   if(i%2)part('rock',x,1.2,v,1.4,1,1.4,0xffacb9)
  }
  part('box',0,4,90+s*5,90,.7,.7,berry);
  for(let x=-45;x<=45;x+=15){
   part('box',x,2.5,90+s*5,1,5,1,berry);
   if(x%30===0)glow(x,5,90+s*5)
  }
 }
 part('box',0,1,90,90,2,10,timber);
 // Leave the entrance and the main sightline clear through the tree belt.
 for(let i=0;i<56;i++){
  const a=i*PI/28,x=pathX+(pathRX+17)*cos(a),z=(pathRZ+18)*sin(a);
  if(Math.abs(z)<24)continue;
  const y=terrain(parkX+x,bridgeZ+z);
  tree(parkX+x,y,bridgeZ+z,9+4*cos(i*2.3),i%4===0,i%7===0);
  const u=pathX+(pathRX-11)*cos(a),v=(pathRZ-11)*sin(a);
  if(i%2===0&&Math.abs(v-90)>7&&Math.abs(v+98)>7&&Math.abs(u-20)>9)lamp(u,v)
 }
 for(const s of [-1,1])for(const x of [-1,1]){
  for(let i=0;i<5;i++)tree(parkX+x*(65+11*cos(i*2.5)),parkY,bridgeZ+s*(58+14*sin(i*2.5)),8+i*1.6,i%2===0)
 }
 for(let i=0;i<96;i++){
  const a=i*PI/48,r=.89+.045*cos(13*a);
  const x=bankX+bankRX*r*cos(a),z=bridgeZ+bankRZ*r*sin(a),y=terrain(x,z);
  if(y<4||x<parkX&&Math.abs(z-bridgeZ)<24)continue;
  solid('rock',x,y-2,z,8,6+3*sin(17*a),8,i%4?0x27745c:0x487080)
 }
}
function harbor(lights){
 suspensionBridge(lights);
 // South quay, market arcade and boardwalk.
 solid('box',0,2,351,606,15,16,0x564352);
 for(let i=-10;i<=10;i++)solid('box',i*29,3,358,4,15,5,0x915d4a);
 solid('box',-40,8,262,782,.8,18,0x905e57);
 for(let x of [-336,-224,-112,0,112,224,336]){
  solid('box',x,8,244,13,.68,30,0x905e57);
  if(x>=-112&&x<=112)solid('box',x,8,305,5,.7,73,0x865550)
 }
 for(let s of [-1,1]){
  for(let i=0;i<6;i++){
   const x=s<0?-433+i*17:351+i*18;
   tree(x,8,245,6+i%3,false);
   tree(x,8,319,6+i%3,false);
   lights.push(x,11,253,x,11,311)
  }
 }
 for(let i=-12;i<=10;i++){
  const x=i*32;
  for(let k of [-1,1]){
   solid('tube',x,15,262+k*10,.48,14,.48,midnight);
   lights.push(x,22,262+k*10)
  }
 }
 for(let i=0;i<10;i++){
  const x=-154+i*28;
  solid('box',x,15,305,22,14,18,0xd47452);
  solid('cone',x,30,305,15,17,15,i%2?0x219fc7:0xee425f);
  solid('box',x,16,315,16,7,1,0x523342);
  for(let k=-1;k<=1;k++)lights.push(x+k*7,20,316)
 }
 solid('box',wheelX,9,wheelZ,163,5,63,0x885057);
 for(let s of [-1,1])for(let k of [-1,1])
  solid('box',wheelX+s*16,49,wheelZ+k*10,4,88,4,0xffc581,s*.39);
 solid('box',0,9,349,605,3,18,0x824f4d);
 for(let x=-300;x<=300;x+=15)lights.push(x,12,357);
 for(let j=0;j<5;j++){
  const x=-66+j*65;
  solid('box',x,6,409,9,6,125,0x805044);
  for(let k=0;k<6;k++){
   solid('tube',x,5,363+k*21,1.2,14,1.2,midnight);
   lights.push(x,13,363+21*k)
  }
  for(let k of [-1,1]){
   const u=x+k*17,v=436+9*sin(j*3+k);
   solid('rock',u,2,v,8,5,20,0xffebca);
   solid('box',u,7,v,10,7,14,0x44658b);
   solid('box',u,11,v,11,1,16,cream);
   solid('tube',u,21,v,.5,34,.5,cream);
   lights.push(u,38,v,u,9,v+8)
  }
 }
}
function ferrisWheel(){
 const ring=new T.Group();ring.name='wheel';ring.position.set(wheelX,wheelY,wheelZ);
 const bulbs=[];
 for(let j=0;j<80;j++){
  const a=j*PI/40,b=a+PI/80;
  for(let k of [-1,1]){
   solid('box',wheelR*cos(b),wheelR*sin(b),k*3,5.6,1.1,1,brass,b+PI/2);
   bulbs.push(wheelR*cos(a),wheelR*sin(a),k*4)
  }
  if(j%5===0)solid('box',33*cos(a),33*sin(a),0,67,.85,1,0xffd4a7,a)
 }
 solid('tube',0,0,0,6,27,6,brass,PI/2,PI/2);
 ring.add(finish(),cityLights(bulbs));
 for(let j=0;j<16;j++){
  const a=j*PI/8;
  solid('box',0,-5,0,9,6,10,j%2?0xf98c54:0x2b99ad);
  solid('box',0,-2,0,8,3,9,cream);
  const seat=finish();seat.name='gondola';seat.position.set(wheelR*cos(a),wheelR*sin(a),0);
  ring.add(seat)
 }
 return ring
}
function lanterns(){
 const pos=[];
 for(let j=0;j<117;j++){
  const t=j/117;
  pos.push(474*sin(t*8)+random()*85-43,random()*225,283+116*cos(t*9)+random()*72)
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
    p.y=mod(p.y+time*1.7,237.);
    p.x+=9.*sin(time*.37+p.z);
    alpha=smoothstep(0.,27.,p.y)*(1.-smoothstep(190.,237.,p.y));
    p.y+=24.;
    vec4 mv=modelViewMatrix*vec4(p,1.);
    alpha*=1.-smoothstep(840.,1780.,length(mv.xyz));
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(7500./max(1.,-mv.z),2.,145.);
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
// Heights above the podiums, from the wooded ridge down to the quays.
// The lower front rows keep the crowns visible on approach. Zeros are parks.
const cityBlocks=[
 [64,94,83,121,76,96,65,53],
 [86,112,142,188,103,167,105,72],
 [52,128,213,125,289,145,85,0],
 [0,86,98,182,0,110,202,79],
 [52,130,68,0,98,135,72,58],
 [34,46,0,63,40,55,0,35]
];

const brass=0xf4b365,midnight=0x252740,verdigris=0x31878c;
const cityGlow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function downtown(lights){
 // Lit trim is a separate unshaded batch, so it stays warm on the night side.
 const trim=[];
 const line=(...args)=>trim.push(args);
 for(const [row,heights] of cityBlocks.entries())for(const [col,h] of heights.entries()){
  if(!h)continue;
  const x=(col-3.5)*blockPitch,z=(row-3.5)*blockPitch;
  const style=(col*3+row*7)%5;
  const color=[0x5b536f,0x6d4360,0x384465,0x47657a,0x925551][style];
  const crown=h===289,round=h===213||h===135||h===202||h===94;
  const form=round?'tube':'box',radius=round?.5:1;
  const tier=(base,height,width,paint,depth=width)=>{
   solid(form,x,base+height/2,z,width*radius,height,depth*radius,paint)
  };
  const belt=(y,width,paint,thickness=1.1)=>line(form,x,y,z,width*radius,thickness,width*radius,paint);
  // Shared shopfront base, with setbacks that vary by district.
  tier(8,16,76,color);
  tier(24,2,79,midnight);
  belt(21,77,0xffae60,.75);
  const w=crown?64:round?62:h>150?53:49+style*4,top=26+h;
  tier(26,h,w,color);
  for(let y=50;y<top-5;y+=30)tier(y,1.4,w+1.4,midnight);
  tier(top,3,w+3,midnight);
  belt(top+2,w+4,brass);
  if(crown||h===182){
   // Stepped lantern crowns with corner ribs and a tall beacon.
   for(let k=0;k<4;k++){
    const width=w-10-k*10,b=top+3+k*13;
    tier(b,13,width,color);
    belt(b+12,width+1,k%2?0xffd887:brass,1.7);
   }
   for(let i of [-1,1])for(let j of [-1,1]){
    const a=x+i*(w/2-1),b=z+j*(w/2-1);
    line('box',a,top-h*.36,b,2.8,h*.72,2.8,brass);
    lights.push(a,top+1,b)
   }
   solid('tower',x,top+71,z,6,33,6,verdigris);
   line('tube',x,top+96,z,1.3,32,1.3,0xffe8a5);
   lights.push(x,top+112,z)
  }else if(round){
   tier(top+3,13,w*.72,midnight);
   tier(top+16,3,w+6,verdigris);
   belt(top+19,w+5,0xffd298,1.6);
   solid('rock',x,top+19,z,w*.39,16,w*.39,verdigris);
   for(let k=0;k<12;k++)lights.push(x+w*.52*cos(k*PI/6),top+19,z+w*.52*sin(k*PI/6))
  }else if(h>100){
   tier(top+3,17,w*.72,midnight);
   belt(top+20,w*.74,0xffbe78);
   tier(top+20,9,w*.43,color);
   solid('tube',x,top+42,z,1,28,1,brass);
   lights.push(x,top+56,z)
  }else if(style%2){
   tier(top+3,7,w*.68,midnight);
   solid('cone',x,top+19,z,w*.49,21,w*.49,verdigris);
   lights.push(x,top+30,z)
  }else{
   tier(top+3,5,w*.64,midnight);
   for(let s of [-1,1])solid('box',x+s*10,top+10,z,12,5,15,0x526380)
  }
 }
 for(const [x,z,k] of quarterHomes()){
  const h=18+6*(k%4);
  solid('box',x,8+h/2,z,30,h,30,[0x765472,0x975758,0x5f6688,0x825566][k%4]);
  solid('box',x,9+h,z,32,2,32,midnight);
  solid('box',x,12+h,z,23,5,22,0x455275);
  solid('cone',x,22+h,z,17,16,17,k%2?verdigris:0x99484c);
  line('box',x,8+h,z,31,1,31,brass)
 }
 const blocks=finish();blocks.material=windows;
 for(const args of trim)solid(...args);
 const bands=finish();bands.material=cityGlow;blocks.add(bands);
 return blocks
}
// Low houses step down toward the airport, north ridge and eastern gardens.
function* quarterHomes(){
 for(let i=0;i<18;i++)yield [-408+i*48,-494,i];
 for(let i=0;i<10;i++){
  const z=-407+i*49;
  yield [-488,z,i];
  yield [490,z,i+2];
  yield [558,z,i+1]
 }
}
const inLanternQuarter=(x,z)=>(Math.abs(x)<455&&Math.abs(z+494)<40)||
 (z>-459&&z<90&&((x>455&&x<594)||(x< -455&&x>-531)));
function boulevards(lights){

 solid('box',524,8,-172,13,.5,566,road);
 solid('box',486,8,0,76,.5,16,road);
 solid('box',486,8,-448,76,.5,16,road);
 for(const [x,z,i] of quarterHomes()){
  const b=z===-494;
  const u=b?x:x+(x===558?-1:1)*19,v=b?z+19:z;
  solid('box',u,12,v,1,9,1,midnight);
  lights.push(u,17,v);
  tree(x+(b?21:0),8,z+(b?0:23),6+i%3,false)
 }
 for(let i=-4;i<=4;i++){
  const x=i*blockPitch;
  solid('box',x,8,-112,18,.5,690,road);
  for(let j=-4;j<2;j++){
   const z=(j+.5)*blockPitch;
   for(let s of [-1,1]){
    solid('box',x,8.3,z+s*25,1,.15,14,lanePaint);
    const u=x+s*10,v=z+s*24;
    solid('tube',u,14,v,.42,12,.42,midnight);
    lights.push(u,20,v);
   }
  }
 }
 for(let j=-4;j<=2;j++){
  const z=j*blockPitch;
  solid('box',0,8,z,914,.54,18,road);
  for(let i=-4;i<4;i++){
   const x=(i+.5)*blockPitch;
   for(let k of [-1,1]){
    const u=x+25*k,v=z+k*10;
    solid('tube',u,14,v,.42,12,.42,midnight);
    lights.push(u,20,v);
    solid('box',u,8.31,z,14,.15,1,lanePaint)
   }
   if(j===2)continue;
   const b=z+56;
   solid('box',x,8,b,94,.84,94,walk);
   if(cityBlocks[j+4][i+4]){
    for(let k of [-1,1])for(let s of [-1,1])tree(x+s*41,8,b+k*40,5.5,false);
    for(let k of [-1,1]){
     solid('box',x,13,b+k*38,10,10,1,midnight);
     solid('box',x,18,b+k*41,17,1.2,8,(j+i)%2?verdigris:0xb84842);
     lights.push(x,17,b+k*44)
    }
    continue
   }
   // Courtyard fountains interrupt the street grid.
   solid('box',x,8.4,b,86,.5,86,0x285755);
   for(let s of [-1,1]){
    solid('box',x,8.7,b+s*28,10,.25,30,walk);
    solid('box',x+s*28,8.7,b,30,.25,10,walk);
    for(let k of [-1,1])tree(x+s*28,9,b+k*28,11,false)
   }
   solid('tube',x,10,b,20,3,20,0xdba07b);
   solid('tube',x,12,b,17,1.2,17,0x2795ab);
   solid('tower',x,18,b,4,14,4,brass);
   for(let k=0;k<12;k++)lights.push(x+18*cos(k*PI/6),13,b+18*sin(k*PI/6))
  }
 }
}
// Three nested circuits share no intersections. Each lane follows four
// straights joined by tangent quarter circles, at constant ground speed.
function cityTraffic(){
 const group=new T.Group();group.name='traffic';
 const fleet=[],pose=new T.Object3D();
 for(let n=2;n<=4;n++)for(const dir of [-1,1]){
  const x=n*blockPitch-13,z=x-blockPitch,r=13-dir*4.5;
  const half=2*(x+z)+PI*r,count=4*n-4;
  for(let i=0;i<count;i++)fleet.push({x,z,r,dir,half,speed:10+n*2+dir,
   phase:2*half*(i+.25+.18*sin(7*i+n)+dir*.06)/count})
 }
 function batch(count,material){
  const mesh=new T.InstancedMesh(finish().geometry,material,count);
  mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.add(mesh);
  return mesh
 }
 const paints=[0xffb126,0x49bfc3,0xe55346,0xffedca,0x7397e8,0xffae48];
 const bodies=paints.map((paint,i)=>{
  const van=i===3||i===5,roof=van?4.6:3.65,cabin=van?7.4:5.6;
  solid('box',0,1.55,0,9.6,1.65,4.5,paint);
  solid('box',-.45,(roof+2.3)/2,0,cabin,roof-2.3,4,0x284564);
  solid('box',-.45,roof,0,cabin,.34,4.1,paint);
  if(i===0)solid('box',0,4.14,0,1.7,.7,1.6,0xffed81);
  for(const s of [-1,1]){
   if(i===0)for(let j=-6;j<=6;j++)
    solid('box',j*.7,1.92,s*2.27,.7,.45,.08,j%2?midnight:cream);
   solid('box',2.4,2.32,s*2.52,.78,.39,.62,paint);
   solid('box',0,1,s*2.26,8,.29,.12,midnight);
   solid('box',-.4,3,s*2,.35,roof-2,.14,paint);
   for(const k of [-1,1]){
    solid('rock',3*k,.88,s*2.1,.95,.92,.48,0x151324);
    solid('rock',3*k,.88,s*2.5,.48,.48,.14,0xa29bae)
   }
  }
  for(const k of [-1,1])solid('box',4.8*k,1.1,0,.32,.36,4.2,0xb0a4a1);
  return batch(fleet.length/paints.length,mat)
 });
 for(const s of [-1,1]){
  solid('box',4.83,1.85,s*1.5,.2,.69,1.08,0xfff4b2);
  solid('box',-4.83,1.85,s*1.5,.2,.65,1.04,0xff3322)
 }
 const lamps=batch(fleet.length,cityGlow);
 // Feather each pair of headlights across the road in one additive pass.
 const bright=C(0xa38859),dark=C(0x000000);
 for(const s of [-1,1]){
  const z=s*1.45;
  for(let i=0;i<16;i++){
   const a=i*PI/8,b=a+PI/8;
   point(6.6,.16,z,bright);
   for(const t of [a,b])point(6.6+(cos(t)>0?8:2)*cos(t),.16,z+2.5*sin(t),dark)
  }
 }
 const beams=batch(fleet.length,headlightGlow);
 group.animate=function(time){
  let nearest=Infinity,pan=0;
  for(let i=0;i<fleet.length;i++){
   const {x,z,r,dir,half,speed,phase}=fleet[i];
   let d=(phase+dir*speed*time)%(2*half);
   if(d<0)d+=2*half;
   const side=d<half?1:-1;
   if(side<0)d-=half;
   let u,v,a;
   if(d<2*x){u=d-x;v=-z-r;a=0}
   else if((d-=2*x)<PI*r/2){a=d/r;u=x+r*sin(a);v=-z-r*cos(a)}
   else if((d-=PI*r/2)<2*z){u=x+r;v=d-z;a=PI/2}
   else{a=PI/2+(d-2*z)/r;u=x+r*sin(a);v=z-r*cos(a)}
   pose.position.set(side*u,8.3,side*v-blockPitch);
   pose.rotation.y=-a+(side===dir?0:PI);
   fleet[i].u=pose.position.x;fleet[i].v=pose.position.z;
   fleet[i].angle=pose.rotation.y;
   pose.updateMatrix();
   bodies[i%bodies.length].setMatrixAt(Math.floor(i/bodies.length),pose.matrix);
   lamps.setMatrixAt(i,pose.matrix);
   beams.setMatrixAt(i,pose.matrix);
   const distance=pos.distanceTo(pose.position);
   if(distance<nearest){
    nearest=distance;
    pan=((pose.position.x-pos.x)*cos(yaw)+(pose.position.z-pos.z)*sin(yaw))/max(distance,1)
   }
  }
  for(const mesh of group.children)mesh.instanceMatrix.needsUpdate=true;
  group.nearest=nearest;group.pan=pan
 };
 group.hitsCar=function(){
  return fleet.some(({u,v,angle})=>{
   const dx=pos.x-u,dz=pos.z-v;
   return Math.abs(dx)<7&&Math.abs(dz)<7&&
    Math.abs(dx*cos(angle)-dz*sin(angle))<5.4&&Math.abs(dx*sin(angle)+dz*cos(angle))<2.8
  })
 };
 return group
}
const headlightGlow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.52});
function cityPlane(){
 const red=0xff5033,ivory=0xffedc0;
 solid('rock',0,0,0,11,2.2,2.15,ivory);
 solid('rock',4,1,0,5,2.5,2.2,0x284664);
 solid('rock',8,0,0,3.6,2.35,2.4,red);
 solid('box',2,3.45,0,5.6,.58,33,ivory);
 solid('box',-9,1,0,3.5,.48,12,red);
 solid('box',-9,2.4,0,3.4,5,.55,red,.32);
 solid('box',-9.4,3.2,0,3.5,.65,.6,ivory);
 for(const s of [-1,1]){
  solid('box',2,3.45,s*15,5.7,.65,3.2,red);
  solid('box',2,3.45,s*11,5.7,.64,1,red);
  solid('box',1,.05,s*2.02,11,.55,.24,red);
  solid('box',4,1.8,s*2.05,.36,3,.35,ivory);
  solid('box',1.3,1,s*6,10.2,.28,.28,ivory,.46,-s*PI/2);
  solid('box',3,-2.35,s*2,.43,3,.43,midnight);
  solid('rock',3,-3.9,s*2,1,.98,.5,midnight)
 }
 const plane=finish();plane.name='cityPlane';
 solid('box',0,0,0,.32,8,.65,midnight);
 for(const s of [-1,1])solid('box',0,s*3.85,0,.38,.7,.68,brass);
 solid('rock',.38,0,0,1,.81,.81,ivory);
 const prop=finish();prop.position.x=11.6;plane.add(prop);
 for(const s of [-1,1])solid('rock',2,3.5,s*16.6,.76,.54,.54,s>0?0x52ff99:0xff2412);
 solid('rock',-10,5,0,.6,.6,.6,cream);
 const nav=finish();nav.material=cityGlow;plane.add(nav);
 plane.add(cityLights([2,3.6,16.6,2,3.6,-16.6,-10,5,0]));
 return plane
}
function* city(){
 const lights=[],mesh=downtown(lights);
 yield;
 // A low, irregular coast with wooded headlands.
 let grid=ground=[];
 for(let i=-1200;i<=1200;i+=12){
 let row=[];grid.push(row);
 for(let j=-1200;j<=1200;j+=12)row.push([i,island(i,j),j]);
 if(i%300===0)yield
 }
 function face(a,b,c){
 let y=(a[1]+b[1]+c[1])/3;
 if(max(a[1],b[1],c[1])<0)return;
 const tint=C(y>42?0x255661:0x35645b).multiplyScalar(.85+.14*sin(a[0]*.048)*cos(a[2]*.05));
 for(let p of [a,b,c])point(...p,tint.clone().lerp(C(0xab8670),smooth((7-p[1])/6)))
 }
 for(let i=0;i<200;i++)for(let j=0;j<200;j++){
 let a=grid[i][j],b=grid[i][j+1],c=grid[i+1][j],d=grid[i+1][j+1];
 face(a,b,c);face(c,b,d)
 }
 yield;
 boulevards(lights);
 yield;
 harbor(lights);outskirts(lights);
 yield;
 mesh.add(finish(),lanterns(),cityLights(lights));
 recording=false;
 mesh.add(ferrisWheel(),cityPlane(),cityTraffic());
 return mesh
}
function cityLights(lights){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lights,3));
 return new T.Points(g,new T.ShaderMaterial({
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
 }))
}
// Fixed-size scratch blocks avoid growing and copying two huge JS arrays.
// A mesh owns only its finished attributes. Clouds consume just the tail.
const blockSize=3*16384,blocks=[],verts={length:0};
function point(x,y,z,c){
 const index=Math.floor(verts.length/blockSize),i=verts.length-index*blockSize;
 const block=blocks[index]??=new Float32Array(blockSize*2);
 block[i]=x;block[i+1]=y;block[i+2]=z;
 block[i+blockSize]=c.r;block[i+blockSize+1]=c.g;block[i+blockSize+2]=c.b;
 verts.length+=3
}
function finish(start=0){
 const g=new T.BufferGeometry(),positions=new Float32Array(verts.length-start),colors=new Float32Array(positions.length);
 for(let k=start;k<verts.length;){
  const index=Math.floor(k/blockSize),offset=k-index*blockSize,block=blocks[index];
  const n=min(blockSize-offset,verts.length-k);
  positions.set(block.subarray(offset,offset+n),k-start);
  colors.set(block.subarray(blockSize+offset,blockSize+offset+n),k-start);
  k+=n
 }
 verts.length=start;
 blocks.length=min(blocks.length,max(1,Math.ceil(start/blockSize)));
 g.setAttribute('position',new T.BufferAttribute(positions,3));
 g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals();
 return new T.Mesh(g,mat)
}
const shapes={};
function solid(type,x,y,z,w,h,d,color,rz=0,ry=0){
 if(recording&&w>.2&&color!==worlds[level][9]){
 let factor=type==='box'?.5:1;
 obstacles.push({x,z,y,w:w*factor,h:type==='rock'?h:h*.5,d:d*factor,type,rz,ry});
 }
 if(!shapes[type]){
 let g=type==='rock'?new T.DodecahedronGeometry(1):type==='box'?new T.BoxGeometry():new T.CylinderGeometry(type==='cone'?0:type==='tower'?.68:1,1,1,10);
 shapes[type]=g.index?g.toNonIndexed():g;
 }
 const a=shapes[type].attributes.position.array,c=C(color);
 const cz=cos(rz),sz=sin(rz),cy=cos(ry),sy=sin(ry);
 for(let i=0;i<a.length;i+=3){
 let u=a[i]*w,v=a[i+1]*h,b=a[i+2]*d,r=u*cz-v*sz;
 point(x+r*cy+b*sy,y+u*sz+v*cz,z+b*cy-r*sy,c)
 }
}
const size=2400,wrap=x=>level===3||level===8?x:x-size*Math.round(x/size);
let hills=[];
// Index static parts once. A part can overlap several cells or a map seam.
// City and kitchen do not repeat at map edges.
const cellWidth=100, cellsAcross=size/cellWidth;
const obstacleGrid=new Map(),emptyCell=[];
function obstacleKey(i,j){
 if(level!==3&&level!==8){
  i=(i%cellsAcross+cellsAcross)%cellsAcross;
  j=(j%cellsAcross+cellsAcross)%cellsAcross
 }
 return i*65536+j
}
function indexObstacles(){
 obstacleGrid.clear();
 for(const o of obstacles){
  // Enclose any rotation, including the extra taper within the vertical hit margin.
  const scale=o.type==='cone'?1+.225/o.h:o.type==='tower'?1+.072/o.h:1;
  const shear=(level===0||level===3)&&o.type!=='box'?Math.abs(sin(o.rz))*(o.h+.45):0;
  const radius=Math.hypot(o.w*scale+.4+shear,o.h+.45,o.d*scale+.4);
  for(let i=Math.floor((o.x-radius)/cellWidth);i<=Math.floor((o.x+radius)/cellWidth);i++)
   for(let j=Math.floor((o.z-radius)/cellWidth);j<=Math.floor((o.z+radius)/cellWidth);j++){
    const key=obstacleKey(i,j);
    let parts=obstacleGrid.get(key);
    if(!parts)obstacleGrid.set(key,parts=[]);
    if(parts[parts.length-1]!==o)parts.push(o)
   }
 }
}
function nearbyParts(x,z){
 return obstacleGrid.get(obstacleKey(Math.floor(x/cellWidth),Math.floor(z/cellWidth)))||emptyCell
}
function terrain(x,z){
 if(level>=7)return 0;
 if(level===3&&(Math.abs(x)>=1200||Math.abs(z)>=1200))return 0;
 let u=(wrap(x)+1200)/12,v=(wrap(z)+1200)/12;
 let i=Math.min(199,Math.floor(u)),j=Math.min(199,Math.floor(v));
 u-=i;v-=j;
 const a=ground[i][j][1],b=ground[i+1][j][1],c=ground[i][j+1][1],d=ground[i+1][j+1][1];
 return max(0,u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v))
}
function height(x,z){
 const w=PI*2/size;
 let n=sin(x*w*17+sin(z*w*12))*cos(z*w*14)*4+sin((x+z)*w*6)*7+cos(x*w*36-z*w*21)*1.8;
 if(level>=4)return landscapeHeight(x,z,n);
 if(level===1)return amberHeight(x,z,n);
 let h=0;
 for(let [a,b,r,k,t] of hills){
 let u=wrap(x-a)/r,v=wrap(z-b)/t;
 h=max(h,k*exp(-u*u-v*v))
 }
 if(level===0){
  const farm=farmDistance(x,z);
  let y=28+(soundHeight(x,z,h+n-25,n)-28)*smooth((farm-1)/.38);
  // The northern inlet turns around the southwest corner of the grain farm.
  // Narrow the outer bank there without cutting into the flat planted shelf.
  if(z>-731&&z< -467){
   const bank=357+119*clamp((z+651)/132,0,1);
   const neck=smooth((86-Math.abs(x-bank))/58)*smooth((132-Math.abs(z+599))/76);
   y-=max(0,y+14)*neck*smooth((farm-1.02)/.05)
  }
  for(const site of cloverSites){
   const d=siteDistance(site,x,z);
   if(d<1.65)y+=(site[4]-y)*smooth((1.65-d)/.65)
  }
  // Let the beach wander independently of the farm and village footprints.
  // Fade the variation out above the strand and below the shallows.
  if(y>-21&&y<16){
   const ripple=sin(9*w*x+4*w*z)+.54*cos(19*w*z-5*w*x);
   y+=(n*.82+4*ripple)*smooth((y+21)/17)*smooth((16-y)/14)
  }
  // Grade the keeper's walk down to a shallow cove under the jetty.
  const cove=smooth((81-Math.abs(x-99))/38)*smooth((z+144)/18)*smooth((-z+11)/40);
  y+=(max(-7,15-(z+126)*.39)-y)*cove;
  const link=max(Math.abs(x+772)/56,Math.abs(z-528)/36);
  y+=(28-y)*smooth((1.6-link)/.6);
  return portGrade(x,z,y)
 }
 if(level===2){
  const r=Math.hypot(x-534,(z-63)*1.12);
  const peak=664-1.52*r+min(1,r/100)*(3*n+33*cos(7*Math.atan2(z-63,x-534)));
  return lakeTerrain(x,z,h,n,peak)
 }
 return h+n-25
}
// Static terrain and scenery are batched together. Give each section its
// own bounds and index list, sharing the original vertex buffers across tiles.
function sectionLand(mesh){
 const root=new T.Group(),attrs=mesh.geometry.attributes,p=attrs.position.array;
 const cells=Array.from({length:36},()=>({near:[],far:[],common:[],bounds:new T.Box3(),high:0}));
 const cell=n=>max(0,min(5,Math.floor((n+size/2)/400)));
 const corner=V();
 let rangeIndex=0;
 for(let i=0;i<p.length;i+=9){
  if(detailRanges[rangeIndex]?.end<=i)rangeIndex++;
  const range=detailRanges[rangeIndex];
  const kind=range&&range.start<=i?range.kind:'common';
  // Keep the original and replacement tree in the same section.
  const anchor=kind==='common'?i:kind==='near'?range.start:detailRanges[rangeIndex-1].start;
  const c=cells[cell(p[anchor])*6+cell(p[anchor+2])];
  for(let j=i;j<i+9;j+=3)c.bounds.expandByPoint(corner.fromArray(p,j));
  c[kind].push(i/3,i/3+1,i/3+2);
  if(i<highCount*3)c.high+=3
 }
 for(const c of cells){
  if(!c.common.length&&!c.near.length)continue;
  const g=new T.BufferGeometry();
  for(const key in attrs)g.setAttribute(key,attrs[key]);
  // Two overlapping draw ranges share terrain and permanent scenery.
  const indices=new Uint32Array(c.far.length+c.common.length+c.near.length);
  indices.set(c.far);indices.set(c.common,c.far.length);indices.set(c.near,c.far.length+c.common.length);
  g.setIndex(new T.BufferAttribute(indices,1));
  g.userData={high:c.high,offset:c.far.length,farCount:c.far.length+c.common.length};
  g.boundingBox=c.bounds;g.boundingSphere=c.bounds.getBoundingSphere(new T.Sphere());
  const section=new T.Mesh(g,mesh.material);
  section.name='section';root.add(section)
 }
 detailRanges.length=0;
 return root
}
// Tile copies share buffers. Set the range at draw time so each copy
// can independently show its nearby or distant scenery.
function drawSection(renderer,scene,camera,g){
 const {offset,high,farCount}=g.userData;
 if(pos.y>(level===6?1300:850))g.setDrawRange(offset,high);
 else if(this.userData.distant)g.setDrawRange(0,farCount);
 else g.setDrawRange(offset,Infinity)
}
function unloadLand(){
 if(level===9){otto=null;shoals=null}
 if(!land)return;
 for(const tile of tiles){
  tile.traverse(m=>{if(m.isInstancedMesh)m.dispose()});
  scene.remove(tile)
 }
 // Tile copies and petals share buffers. Release each resource once.
 const geometries=new Set(),materials=new Set();
 land.traverse(m=>{
  if(m.geometry)geometries.add(m.geometry);
  if(m.material&&m.material!==mat&&m.material!==mist&&m.material!==windows)materials.add(m.material)
 });
 for(const g of geometries)g.dispose();
 for(const material of materials)material.dispose();
 // A single animated child retains its whole parent tree.
 if(level===7&&cloudLife)cloudLife.reset([]);
 kitchenPets=null;kitchenSink=null;kitchenAppliances=null;breakfast=null;
 astralParts=[];astralSounds=[];cloudMovers=[];dreams=null;parade=null;
 land=null;tiles=[];ground=[];landscape=null;obstacleGrid.clear()
}
// Synchronous entry point for startup and scene inspection tools.
function build(i){
 const steps=buildSteps(i);
 while(!steps.next().done){}
}
function* buildSteps(i){
 resetTiming();
 if(quality!==1){quality=1;resize()}
 unloadLand();
 level=(i+worlds.length)%worlds.length;seed=55+level;started=false;first=false;
 let [name,blue,haze,ocean,light,grass,forest,sand,rock,cloud]=worlds[level];
 $('number').textContent=String(level+1).padStart(2,'0')+' / '+worlds.length;$('place').textContent=name;
 for(let [key,val] of Object.entries({topColor:blue,horizon:haze,sea:ocean,shoal:light}))uniforms[key].value.set(val);
 uniforms.sun.value.set(.49,level===1?.15:.265,-1).normalize();
 scene.fog=new T.Fog(haze,level===3?760:420,level===3?2200:1640);
 obstacles=[];mills=[];recording=true;
 uniforms.night.value=level===3?1:0;
 uniforms.region.value=level;
 ambient.intensity=level===3?.88:1.84;sunlight.intensity=level===3?.69:2.06;
 ambient.color.set(level===5?0xd9f8ff:0xfffaff);
 ambient.groundColor.set(level===5?0xb2d4b9:0xd1daf4);
 sunlight.color.set(level===5?0xffdfab:0xffedce);
 sunlight.position.set(-.5,level===5?.73:1,.45);
 if(level===5){
  ambient.intensity=1.68;sunlight.intensity=2.48;
  scene.fog.near=295
 }
 water.visible=level<7;
 seabed.visible=level===9;
 if(level===9){
  scene.fog.near=165;
  ambient.color.set(0x99cde4);ambient.groundColor.set(0x4a6380);
  ambient.intensity=.88;sunlight.intensity=1.7;
  sunlight.color.set(0xbaffeb);sunlight.position.set(.06,1,-.22)
 }
 if(level===8)scene.fog.near=1350;
 if(level===7)land=cloudNine();
 else if(level===8)land=kitchen();
 else if(level===9)land=moonveilReef();
 else if(level===3)land=yield* city();
 else{
 if(level<3&&level!==1){
 hills=[[112,-158,89,74,102],[-195,-290,139,106,110],[45,-575,220,155,159],[310,-490,170,205,147],[-340,-637,170,230,160],[-145,90,105,76,94]];
 for(let j=0;j<54;j++){
 let x=random()*size-1200,z=random()*size-1200;
 if(Math.abs(x)<450&&z<250&&z>-700)continue;
 hills.push([x,z,90+random()*170,72+random()*190,90+random()*155])
 }
 if(level===2){
 hills.splice(1,2,[-330,-355,120,185,235],[40,-860,310,285,158]);
 hills=hills.map(([x,z,r,k,t])=>[x,z,r,k*1.29,t]);
 }else{
 hills[2]=[45,-575,208,113,146];hills[3][3]=156;
 }
 }
 if(level>=4)landscape=prepareLandscape();
 const grid=ground=[],step=12;
 for(let x=-1200;x<=1200;x+=step){
 if(x%300===0)yield;
 let row=[];grid.push(row);
 for(let z=-1200;z<=1200;z+=step){
 let a=x,b=z;
 row.push([a,height(a,b),b])
 }}
 function face(a,b,c){
 let h=(a[1]+b[1]+c[1])/3;
 if(max(a[1],b[1],c[1])<0)return;
 if(level===0){
  // Retain a little facet contrast inside the broader bands of color.
  const light=.97+.04*sin(a[0]*.38+b[2]*.57+c[0]*.22+sin(a[2]*.27)*3);
  for(const p of [a,b,c]){
   if(!p.tint)p.tint=cloverGround(p);
   point(...p,p.tint.clone().multiplyScalar(light))
  }
  return
 }
 let steep=max(a[1],b[1],c[1])-min(a[1],b[1],c[1])>13;
 let tint=steep?C(rock):h<5?C(sand):h>155&&level<3&&level!==1?C(0xfffaff):C(grass).lerp(C(forest),.24+.17*sin(a[0]*.04)+.14*cos(a[2]*.05)+random()*.13);
 if(level===5){
  for(const p of [a,b,c]){
   if(!p.tint)p.tint=hollowGround(...p);
   point(...p,p.tint)
  }
  return
 }
 if(level===1){
  const scarp=steep&&h>34&&
   Math.abs(wrap(a[0]-canyonX(a[2])))>188;
  if(scarp){sandstoneFace(a,b,c);return}
  for(const p of [a,b,c]){
   const layer=Math.round((p[1]+25)/17);
   const stone=[0xae5344,0xd77446,0xb85c42,0xe48a51,0xb4573f][layer%5];
   const color=!steep&&p[1]<48?amberSand(...p):C(steep?stone:0xf6a55c);
   point(...p,color)
  }
  return
 }
 if(level===2&&steep)tint.lerp(C(0x9fc6ec),.24+.2*cos(h*.063));
 if(level===2&&h>310+23*sin(a[0]*.056)+16*cos(a[2]*.08))tint.lerp(C(0xfffaff),.89);
 for(let p of [a,b,c])point(...p,tint)
 }
 for(let i=0;i<grid.length-1;i++){
 if(i%50===0)yield;
 const row=grid[i+1];for(let j=0;j<row.length-1;j++){
 let a=grid[i][j],b=grid[i][j+1],c=row[j],d=row[j+1];face(a,b,c);face(c,b,d)
 }}
 yield;
 highCount=verts.length/3;
 if(level===0||level===2){uniforms.shore.value=coastalShallows();yield}
 yield;
 if(level>=4)landscapeSites();
 else if(level===0)yield* cloverPlanting();
 else for(let j=0;j<(level===1?4700:1950);j++){
 let x=random()*size-1200,z=random()*size-1200,y=terrain(x,z),r=3+random()*7;
 if(y<4||y>145||Math.hypot(x-100,z+132)<28)continue;
 if(level===2&&frostReserved(x,z))continue;
 if(level===1){
 if(amberReserved(x,z))continue;
 const wash=amberWash(x,z);
 const grove=sin((x+z)*PI/100)+cos(z*PI/60)+sin((2*x-z)*PI/150);
 if(y<44&&wash>32&&grove>(wash<78?.1:1.06)&&flatSite(x,y,z,6,2)){
 solid('tube',x,y+r*.55,z,r*.145,r*1.88,r*.145,0x357659);
 for(let side of [-1,1]){
 solid('box',x+side*r*.24,y+r*.49,z,r*.53,r*.19,r*.19,0x347453);
 solid('tube',x+side*r*.48,y+r*.72,z,r*.108,r*(side===1?.81:.58),r*.108,0x519164)
 }
 if(j%2===0)solid('rock',x,y+r*1.51,z,r*.18,r*.14,r*.18,0xff5772);
 }else if(y>28&&y<81&&j%3===1&&flatSite(x,y,z,5,6))solid('rock',x,y,z,r,r*.7,r,rock);continue}
 if(!flatSite(x,y,z,4,5))continue;
 tree(x,y,z,r,level===2||y>62||j%3===0);
 }
 yield;
 const cloudStart=verts.length;
 for(let j=0;j<64;j++){
 let x=random()*2200-1100,z=random()*2200-1100,y=280+random()*190;
 if(level===1&&(snakeDistance(x+80,z)<330||Math.hypot(x+80-105,z+812)<250))y+=190;
 if(level>=4)y+=level===6?515:205;
 if(level===2&&(Math.hypot(x+250,z)<915||siteDistance(frostSites[6],x+80,z)<1.55))y+=515;
 for(let k=0;k<6;k++)solid('rock',x+32*k,y+random()*12,z+random()*42,61,12+sin(k*PI/5)*(16+random()*36),46,cloud)
 }
 const clouds=finish(cloudStart);clouds.material=mist;
 if(level===0){
 const x=112,z=-158,y=terrain(x,z),red=0xe04632,white=0xfff6de;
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
 if(level===0)for(let [x,z] of [[-37,-152],[80,-49],[114,-58],[148,-46],[214,-94],[290,-156],
  [-325,54],[-382,90],[-427,86],[-812,158],[-858,181],[379,565],[410,603],[448,580],[832,421],[876,405]]){
 if(terrain(x,z)>0)continue;
 solid('rock',x,0,z,7,2,2.6,0x75443b);
 solid('box',x,8,z,.36,16,.36,0x603634);
 for(let side of [-1,1]){
 let c=C(side===1?0xfffcdf:0xffa566);
 point(x,3,z,c);point(x+side*6,3,z,c);point(x,side===1?17:13,z,c)
 }}
 if(level===0){festival();farmland();cloverVillages();yield;portTown();boatBasin();tallShip();harborSeal()}
 if(level===1){stoneBridges();twinCities();yield;palmLake();guardianGate();sunSanctuary();sandSerpent()}
 if(level===2)yield* winter();
 yield;
 const surface=finish();
 yield;
 land=sectionLand(surface);land.add(clouds);
 yield;
 if(level===0){
  parade=balloonParade();
  land.add(...parade.models,milkmaid())
 }else parade=null;
 if(level===1)land.add(sunSpirit());
 if(level===2)land.add(...icePalace(),wavingMitten(),...mountainGoats());
 recording=false;
 if(level>=4)land.add(drifters());
 if(level===6)land.add(...buildAstral(),...cavernLights());
 if(level===5)land.add(...snailDetails(),...villageEffects(),...dandelionGrove());
 if(level===4){
  dragonTime=0;
  land.add(jadeDragon(),jadeWaterfalls(),...junkFleet(),...lotusLife())
 }
 if(level===1)land.add(serpentTongue());
 if(level===0){buildBees();shipPennants();sealFlippers()}
 if(level===2){
 land.add(...stationDetails(),observatoryGlow());
 trainCars();
 for(let sign of [-1,1]){
 solid('box',0,-4,0,.95,9,.95,0x263854);
 solid('box',0,-14,0,16,13,10,0xdd3b27);
 solid('box',0,-11,0,16.4,6,10.4,0x284e68);
 for(let x of [-6,0,6])solid('box',x,-11,0,.66,7,10.6,0xffdfad);
 solid('box',0,-7,0,18,1.6,12,powder);
 solid('box',0,-18,0,16.4,1.4,10.3,windowGold);
 let cabin=finish();cabin.name='cabin';cabin.position.z=liftZ+sign*10;land.add(cabin)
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
 yield;
 recording=false;indexObstacles();
 yield;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
 if((level===3||level===8)&&(a||b))continue;let m=level===3||level===8?land:land.clone();
 for(const c of m.children)if(c.name==='section')c.onBeforeRender=drawSection;
 m.position.set(a*size,0,b*size);tiles.push(m);scene.add(m)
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
// Billboard at the helmet center. Depth testing keeps the face and scarf clear.
const readyHalo=new T.Mesh(new T.PlaneGeometry(1.95,1.95),new T.ShaderMaterial({
 uniforms:{pulse:{value:0}},transparent:true,depthWrite:false,
 vertexShader:`varying vec2 local;
 void main(){
  local=uv*2.-1.;
  vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
  center.xy+=position.xy;
  gl_Position=projectionMatrix*center;
 }`,
 fragmentShader:`varying vec2 local;
 uniform float pulse;
 void main(){
  float r=length(local);
  float rim=exp(-65.*(r-.405)*(r-.405));
  float haze=1.-smoothstep(.34,.81+.18*pulse,r);
  vec3 blue=mix(vec3(.09,.37,1.),vec3(.52,1.,1.),rim*.83);
  gl_FragColor=vec4(blue,pulse*(.45*haze+.43*rim));
 }`
}));
readyHalo.position.set(0,.3,-.56);
readyHalo.visible=false;pilot.add(readyHalo);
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
// Center x/z, altitude, orbit radii, angular speed, starting phase, count.
const lakeGulls=[[-27,-175,95,68,53,.117,0,9]];
const soundGulls=[
 [-32,-70,95,68,48,.117,0,9],
 [-380,110,52,78,38,.139,2,7],
 [-900,-310,76,40,90,.104,4,6],
 [245,-890,62,58,84,.125,1,8],
 [310,-175,44,39,60,.165,5,5],
 [810,400,83,46,50,.152,3,6],
 [205,615,58,72,85,.112,4.5,9],
 [-680,1140,72,114,48,.096,1.5,7]
];
const gullPose=new T.Object3D();
const gulls=(()=>{
 for(let k of [-1,1]){
 let a=C(0xfff8df),b=C(0x345269);
 point(0,0,-.52,a);point(k*1.44,.55,.14,a);point(0,0,.52,a);
 point(k*1.44,.55,.14,b);point(k*2.41,.24,.57,b);point(k*1.04,.33,.28,b)
 }
 const mesh=new T.InstancedMesh(finish().geometry,mat,soundGulls.reduce((n,r)=>n+r[7],0));
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 mesh.frustumCulled=false;
 scene.add(mesh);
 return mesh
})();
function updateGulls(){
 gulls.visible=level===0||level===2;
 if(!gulls.visible)return;
 let index=0,nearest=265,pan=0;
 for(const [x,z,y,rx,rz,speed,phase,count] of level===0?soundGulls:lakeGulls){
  const cx=wrap(x-pos.x),cz=wrap(z-pos.z);
  let dx=0,dy=0,dz=0;
  for(let j=0;j<count;j++){
   const a=age*speed+phase+j*.096;
   const u=cx+rx*sin(a),v=y+8*sin(a*2)+j%3*3,w=cz+rz*cos(a)+((count-1)/2-j)*5;
   gullPose.position.set(pos.x+u,v,pos.z+w);
   gullPose.rotation.set(.02,-PI/2+a,-.24+.18*sin(age*1.2+j+phase),'YXZ');
   gullPose.updateMatrix();
   gulls.setMatrixAt(index++,gullPose.matrix);
   dx+=u;dy+=v-pos.y;dz+=w
  }
  const distance=Math.hypot(dx,dy,dz)/count;
  if(distance<nearest){
   nearest=distance;
   pan=(dx*cos(yaw)+dz*sin(yaw))/(count*max(1,distance))
  }
 }
 gulls.count=index;
 gulls.instanceMatrix.needsUpdate=true;
 if(level===0&&playing)flightAudio.gulls(crash?0:1-nearest/265,pan)
}
// Solitary thermalling vultures. Each oval follows a separate patch of dry
// ground. Center x/z, height, radii, signed angular speed and starting angle.
const vultureRoutes=[
 [-125,36,137,104,126,.109,2.2],
 [323,294,216,122,90,-.091,4],
 [-222,398,243,136,110,.084,1],
 [-871,-128,240,164,95,-.079,3],
 [-619,-552,153,95,84,.125,.4],
 [-236,-927,235,109,138,-.095,2],
 [367,-996,237,95,89,.132,1.8],
 [1085,-465,321,77,142,-.087,5],
 [1085,519,309,81,133,.097,3.5],
 [-697,903,246,157,101,-.076,5.4],
 [-1062,592,219,80,114,.105,1.1]
];
const vultures=(()=>{
 const group=new T.Group(),black=0x191724,slate=0x34303e;
 function batch(){
  const mesh=new T.InstancedMesh(finish().geometry,mat,vultureRoutes.length);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled=false;
  group.add(mesh)
 }
 solid('rock',0,0,0,.71,.62,1.85,black);
 solid('rock',0,.14,-1.44,.56,.51,.56,slate);
 solid('rock',0,.28,-1.97,.42,.43,.61,0x9e4338);
 solid('rock',0,.19,-2.53,.24,.21,.37,0xf2bf78);
 for(let j=-2;j<=2;j++)solid('rock',j*.29,0,1.97,.32,.14,1.09,black,0,j*.15);
 batch();
 for(const s of [-1,1]){
  // Broad, swept wings with separated primary feathers at each tip.
  const panel=(a,b,c,d,color)=>{
   const tint=C(color);
   for(const [x,y,z] of [a,b,c,a,c,d])point(s*x,y,z,tint)
  };
  panel([.24,0,-1],[3.5,.42,-1.32],[3.8,.21,1],[.24,0,1.35],black);
  panel([3.5,.42,-1.32],[5.3,.42,-.95],[5.5,.28,1.18],[3.8,.21,1],slate);
  for(let j=0;j<6;j++){
   const z=-1+j*.37,x=6.9-.16*(j-2)**2;
   panel([4.7,.38,z-.22],[x,.73,z*1.55],[x-.1,.7,z*1.55+.28],[4.7,.32,z+.29],black)
  }
  batch()
 }
 scene.add(group);
 return group
})();
const vulturePose=new T.Object3D(),wingPose=new T.Matrix4();
function updateVultures(){
 vultures.visible=level===1;
 if(!vultures.visible)return;
 const [body,left,right]=vultures.children;
 vultureRoutes.forEach(([x,z,y,rx,rz,speed,phase],i)=>{
  const a=age*speed+phase,dx=rx*cos(a)*speed,dz=-rz*sin(a)*speed;
  const climb=2*a+phase;
  vulturePose.position.set(pos.x+wrap(x+rx*sin(a)-pos.x),y+13*sin(climb),pos.z+wrap(z+rz*cos(a)-pos.z));
  vulturePose.rotation.set(Math.atan2(26*speed*cos(climb),Math.hypot(dx,dz)),
   Math.atan2(-dx,-dz),Math.sign(speed)*(.28+.13*sin(climb)),'YXZ');
  vulturePose.updateMatrix();
  const pose=vulturePose.matrix;
  body.setMatrixAt(i,pose);
  // Long glides interrupted by a couple of slow wingbeats.
  const flap=.08+.43*max(0,cos(age*.64+phase))**8*sin(age*7+phase);
  left.setMatrixAt(i,wingPose.makeRotationZ(-flap).premultiply(pose));
  right.setMatrixAt(i,wingPose.makeRotationZ(flap).premultiply(pose))
 });
 for(const mesh of vultures.children)mesh.instanceMatrix.needsUpdate=true
}
let diveTime=0,streamline=0,rise=0,flapTrim=0;
const rollDuration=.86,rollDistance=48,rollCooldown=1.5,doubleTapWindow=.32;
let rudderSide=0,rudderTime=0,rudderRate=0;
let rollSide=0,rollPhase=0,rollWait=0,tapSide=0,tapTime=0;
const boostSeconds=6,rechargeSeconds=15;
const boostAcceleration=64,superAcceleration=160,superDuration=2.5,superRecharge=20;
let superLeft=0,superWait=0,rechargedAt=null;
let reserve=boostSeconds,boosting=false,spent=false,glow=0;
let cameraPitch=0,path=0,airspeed=22,fall=0,load=1,stick=0,stallTime=0,stalled=false,crash=0;
let pos=V(),yaw,pitch,bank,beat,flyTime=0,keys={},pad=null,previous=[],queued=false;
function reset(){
 hawkTime=frostTime=butterflyTime=whaleTime=pegasusTime=0;
 clearRudder();
 rollSide=rollPhase=rollWait=tapSide=tapTime=0;
 reserve=boostSeconds;boosting=spent=false;glow=0;
 superLeft=superWait=0;rechargedAt=null;
 diveTime=streamline=rise=flapTrim=0;
 uniforms.offset.value.set(0,0);pos.set(0,level===9?286:level===8?579:level===7?465:level===6?345:level===3?163:level===2?135:124,level===8?755:level===3?815:0);yaw=pitch=bank=beat=0;
 airspeed=22;load=1;cameraPitch=path=fall=stick=stallTime=crash=0;stalled=queued=false;camera.fov=60;camera.updateProjectionMatrix()
}
try{ $('instruments').checked=localStorage.getItem('driftwing.instruments')!=='off' }catch{}
$('instruments').onchange=()=>{try{localStorage.setItem('driftwing.instruments',$('instruments').checked?'on':'off')}catch{}};
const unlimitedBoost=$('unlimitedBoost');
try{unlimitedBoost.checked=localStorage.getItem('driftwing.unlimitedBoost')==='on'}catch{}
unlimitedBoost.onchange=()=>{try{localStorage.setItem('driftwing.unlimitedBoost',unlimitedBoost.checked?'on':'off')}catch{}};
function help(){
 $('padBoost').hidden=!pad;
 $('padSound').hidden=!pad;
 $('padToggle').hidden=!pad;
 $('controls').innerHTML=pad?'Left stick &nbsp; Bank & pitch <b>A</b> Flap <b>B</b> Hold to boost<br><b>LB / RB</b> Tap to yaw · Hold to steer · Double-tap to roll · '+rollCooldown+' s cooldown<br><b>View</b> Restart <b>Y</b> Camera <b>Menu</b> Pause <b>LB / RB</b> Landscape in menu':'Arrows or WASD &nbsp; Bank & pitch <b>Space</b> Flap <b>E</b> Hold to boost<br><b>R</b> Restart <b>C</b> Camera <b>Esc</b> Pause';
 $('controls').innerHTML+='<br><b>'+(pad?'X':'Shift')+'</b> Super boost · '+(superAcceleration/boostAcceleration)+'× thrust for '+superDuration+' s · '+superRecharge+' s recharge';
 $('hint').textContent=pad?'Push forward to dive · Pull back to climb · Tap A to flap · Hold to recover':'↑ Dive　 ↓ Pull up　 ← → Bank　 Tap Space to flap · Hold to recover';
}
function menu(){
 clearRudder();
 flightAudio.setPlaying(false);
 playing=false;keys={};queued=false;$('menu').hidden=false;$('pause').hidden=true;$('hint').style.opacity=0;
 $('mode').textContent=started?'Flight paused':'Free flight';
 $('go').innerHTML=(started?'Resume':'Take flight')+'<span>↗</span>';help()
}
// Keep the last frame on screen while the next scene is incomplete.
// Coalesce fast taps and never render or simulate a partially built map.
let selection=null,loading=null,loadAfter=0,playAfterLoad=false;
function selectMap(direction){
 selection=((selection??level)+direction+worlds.length)%worlds.length;
 loadAfter=performance.now()+100;
 showSelection()
}
function showSelection(){
 $('number').textContent=String(selection+1).padStart(2,'0')+' / '+worlds.length;
 $('place').textContent=worlds[selection][0];
 $('mode').textContent='Loading landscape...'
}
function updateMap(){
 if(!loading){
  if(performance.now()<loadAfter)return;
  if(selection!==level)loading=buildSteps(selection)
 }
 const deadline=performance.now()+12;
 while(loading){
  if(loading.next().done)loading=null;
  else if(performance.now()>=deadline){showSelection();return}
 }
 if(selection!==level){showSelection();return}
 selection=null;
 $('mode').textContent=started?'Flight paused':'Free flight';
 if(playAfterLoad){playAfterLoad=false;play()}
}
function play(){
 if(selection!==null){playAfterLoad=true;return}
 if(playing)return;
 resetTiming();
 flightAudio.setPlaying(true);
 flyTime=started?10:0;playing=started=true;$('menu').hidden=true;$('pause').hidden=false;$('hint').style.opacity=flyTime?0:1;
 document.activeElement.blur()
}
$('go').onclick=play;$('pause').onclick=menu;$('prev').onclick=()=>selectMap(-1);$('next').onclick=()=>selectMap(1);
onblur=()=>{if(playing)menu()};
onkeydown=e=>{
 if(e.target.type==='checkbox'&&e.code==='Space')return;
 if(['Space','ArrowDown','ArrowUp','ArrowRight','ArrowLeft'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 keys[e.code]=true;
 if(!playing){
 if(['ArrowRight','KeyD'].includes(e.code))selectMap(1);
 if(['ArrowLeft','KeyA'].includes(e.code))selectMap(-1);
 if(e.code==='Space'||(e.code==='Enter'&&document.activeElement===document.body)||(started&&e.code==='Escape'))play();
 return
 }
 if(e.code==='Escape')menu();
 if(e.code==='KeyC')first=!first;
 if(e.code==='KeyR'){reset();keys={}}
 if(e.code==='Space'&&!stallLocked())queued=true;
 if(e.code==='ShiftLeft'||e.code==='ShiftRight')startSuperBoost();
};
onkeyup=e=>keys[e.code]=false;
const down=(a,b)=>+(!!keys[a]||!!keys[b]);
function gamepad(pads=navigator.getGamepads?.()||[]){
 let old=!!pad;pad=Array.from(pads).find(p=>p&&p.mapping==='standard');
 if(!pad&&old)clearRudder();
 if(old!==!!pad)help();
 const buttons=pad?pad.buttons.map(b=>b.pressed):[],tap=i=>buttons[i]&&!previous[i];
 if(playing){
 if(tap(9))menu();else if(tap(3))first=!first;
 if(playing&&!crash&&!stallLocked()&&(tap(4)||tap(5))){
  const side=buttons[4]&&buttons[5]?0:tap(4)?-1:1;
  if(side&&side===tapSide&&flyTime-tapTime<=doubleTapWindow){
   clearRudder();
   if(!rollWait){rollSide=side;rollPhase=0;rollWait=rollCooldown}
  }else{clearRudder();tapSide=side;tapTime=flyTime}
 }
 if(tap(2))startSuperBoost();
 if(tap(0)&&!stallLocked())queued=true; if(tap(8))reset()
 }else if(tap(1))$('sound').click();
 else if(tap(2))$('instruments').click();
 else if(tap(3))unlimitedBoost.click();
 else if(tap(0)||tap(9))play();
 else if(tap(4)||tap(14))selectMap(-1);else if(tap(5)||tap(15))selectMap(1);
 previous=buttons
}
const axis=i=>{let v=pad?.axes[i]||0;return Math.sign(v)*max(0,Math.abs(v)-.14)/.86};
const approach=(a,b,n)=>a+(b-a)*(1-exp(-n));

function hit(){
 if(pos.y<=terrain(pos.x,pos.z)+.55)return true;
 if(level===9&&(hitsJelly()||otto.hit()))return true;
 if(level===5&&hitsSnailLog())return true;
 if(level===4&&pos.y<105&&hitsJunk())return true;
 if(level===3&&pos.y<13&&land.getObjectByName('traffic').hitsCar())return true;
 if(level===3&&Math.abs(pos.y-225)<12){
  const plane=land.getObjectByName('cityPlane');
  const p=pos.clone().sub(plane.position).applyQuaternion(plane.quaternion.clone().invert());
  if((p.x/12)**2+(p.y/3.4)**2+(p.z/2.8)**2<1||
   Math.abs(p.x-2)<3.3&&Math.abs(p.y-3.45)<.85&&Math.abs(p.z)<17.3)return true
 }
 if(level===0&&Math.abs(wrap(pos.z-sealZ-21))<5.4){
  for(const s of [-1,1]){
   const a=s*sealClap(),x=wrap(pos.x-sealX-s*18),y=pos.y-27;
   if(((x*cos(a)+y*sin(a))/6)**2+((y*cos(a)-x*sin(a)-10)/15.4)**2+(wrap(pos.z-sealZ-21)/5.4)**2<1)return true
  }
 }
 if(level===8&&(Math.abs(pos.x)>=1199.5||Math.abs(pos.z)>=1099.5||pos.y>=1149.5))return true;
 if(level===8&&kitchenAppliances.hit())return true;
 if(level===6&&(hitsFloatingRock(pos.x,pos.y,pos.z)||hitsAstral()))return true;
 if(level===7&&(hitCloudMover()||hitDreams()))return true;
 if(level===3&&Math.abs(pos.z-wheelZ)<6){
  const x=pos.x-wheelX,y=pos.y-wheelY,r=Math.hypot(x,y);
  if(Math.abs(r-wheelR)<1.6||r<6)return true;
  const a=Math.atan2(y,x)-age*.098;
  if(r<wheelR&&Math.abs(sin(a*8))*r<7&&Math.abs(pos.z-wheelZ)<1)return true;
  const seat=Math.round(a*8/PI)*PI/8+age*.098;
  if(Math.abs(x-wheelR*cos(seat))<5&&Math.abs(y+4-wheelR*sin(seat))<4.5)return true
 }
 if(level===2){
 if(hitGoat())return true;
 const [a,b,,,h]=frostSites[5],x=wrap(pos.x-a-86),y=pos.y-h-98,z=wrap(pos.z-b);
 if(Math.abs(x)<110&&Math.abs(z)<25){
  const t=yetiWave();
  if(hitsParts(mittenParts,x*cos(t)+y*sin(t),y*cos(t)-x*sin(t),z))return true
 }
 }
 if(level===2)for(let c of tiles[4].children){
 if(c.name==='train'&&pos.y>101&&pos.y<120){
  const x=wrap(pos.x-c.position.x),z=wrap(pos.z-c.position.z),a=c.rotation.y;
  if(Math.abs(x*cos(a)-z*sin(a))<13&&Math.abs(x*sin(a)+z*cos(a))<5.4)return true
 }
 if(c.name==='cabin'&&Math.abs(wrap(pos.x-c.position.x))<8.4&&Math.abs(wrap(pos.z-c.position.z))<5.7&&Math.abs(pos.y-c.position.y+14)<7)return true
 }
 if(level===0&&(parade.hit()||hitBee()))return true;
 if(level===0&&Math.abs(wrap(pos.x-45))<75&&Math.abs(wrap(pos.z+575))<35){
  const x=wrap(pos.x-45),y=pos.y-130,a=maidSway();
  if(hitsParts(maidParts,x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),wrap(pos.z+575)))return true
 }
 if(level===1&&Math.abs(wrap(pos.x-sunCourt[0]))<132*sunScale&&Math.abs(wrap(pos.z-sunCourt[1]))<48*sunScale){
  if(hitsParts(sunParts,wrap(pos.x-sunCourt[0])/sunScale,(pos.y-sunAltitude())/sunScale,wrap(pos.z-sunCourt[1])/sunScale))return true
 }
 return hitsParts(nearbyParts(pos.x,pos.z),pos.x,pos.y,pos.z)
}
function hitsParts(parts,px,py,pz){
 for(let o of parts){
 let y=py-o.y;
 if(level!==0&&level!==3&&o.type!=='box'&&(o.ry||o.rz)){
  const dx=wrap(px-o.x),dz=wrap(pz-o.z);
  const u=dx*cos(o.ry)-dz*sin(o.ry),z=dz*cos(o.ry)+dx*sin(o.ry);
  const x=u*cos(o.rz)+y*sin(o.rz),v=y*cos(o.rz)-u*sin(o.rz);
  if(Math.abs(v)>o.h+.45)continue;
  const r=o.type==='cone'?(1-v/o.h)*.5:o.type==='rock'?Math.sqrt(max(0,1-(v/o.h)**2))*.95:1;
  if((x/(o.w*r+.4))**2+(z/(o.d*r+.4))**2<1)return true;
  continue
 }
 if(o.type==='box'&&o.rz){
 let z=wrap(pz-o.z);
 let x=wrap(px-o.x);
 if(o.ry)[x,z]=[x*cos(o.ry)-z*sin(o.ry),z*cos(o.ry)+x*sin(o.ry)];
 if(Math.abs(z)>o.d+.4)continue;
 if(Math.abs(x*cos(o.rz)+y*sin(o.rz))<o.w+.4&&Math.abs(y*cos(o.rz)-x*sin(o.rz))<o.h+.4)return true;
 continue
 }
 if(Math.abs(y)>o.h+.45)continue;
 let x=wrap(px-o.x),z=wrap(pz-o.z);
 if(level!==3&&o.ry&&(level!==0||o.type==='box'))[x,z]=[x*cos(o.ry)-z*sin(o.ry),z*cos(o.ry)+x*sin(o.ry)];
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
const stallSpeed=15.5,stallClimbSpeed=23,minStallTime=2.5;
const stallLocked=()=>stalled&&stallTime+1e-9<minStallTime;
const climbRate=()=>airspeed*sin(path)+rise;
const horizontal=()=>airspeed*cos(path);
// Stagger the thermals across the repeating maps, including the seams.
// Local offsets keep their cores away from ridges and bridge decks.
const currents=[
 [[82,-233],[322,487],[542,1187],[782,-413],[1062,247],[-1078,1027],[-958,-693],[-638,87],[-398,747],[-158,-933]],
 [[-88,-208],[212,492],[412,-1168],[712,-448],[868,355],[1092,992],[-968,-668],[-808,32],[-568,752],[-328,-948]],
 [[87,-229],[307,451],[487,1191],[867,-529],[1107,231],[-1003,951],[-873,-689],[-653,11],[-393,751],[-173,-1029]],
 [[105,402],[-690,-188],[0,-755],[618,-165]],
 [[122,-207],[-430,-410],[590,-750],[930,80],[-850,110],[370,485],[-220,840],[-1140,-880]],
 [[-121,-176],[460,-520],[-670,-190],[1010,-850],[-910,450],[50,600],[690,900],[-340,-980]],
 [[126,-196],[-440,-490],[610,-700],[945,80],[-980,150],[380,470],[-230,920],[-1010,-880]],
 [[130,-230],[560,-810],[-535,-255],[-970,-900],[1050,45],[490,380],[-260,770],[-780,300]],
 [[-540,-540],[515,-505],[-840,580],[870,565],[120,835]],
 []
];
const radius=120;
function smooth(t){
 t=clamp(t,0,1);
 return t*t*(3-2*t)
}
const thermalCeiling=()=>level===7?980:level===8?935:level===6?740:520;
function updraft(){
 let strength=0;
 for(const [x,z] of currents[level]){
  const distance=Math.hypot(wrap(pos.x-x),wrap(pos.z-z));
  strength=max(strength,smooth((radius-distance)/76))
 }
 return strength*smooth((thermalCeiling()-pos.y)/160)
}

// Airspeed and path are relative to the surrounding air. Integrate
// vertical wind separately so it can't fake forward speed in a stall.
function advanceFlight(dt,turn,pull){
 const g=9.81, v=airspeed, pressure=v*v;
 stick=approach(stick,pull,dt*4.8);
 bank=approach(bank,turn*.94,dt*3);
 // About 65% forward travel after accounting for the controller dead zone.
 diveTime=pull<=-.59&&!keys.Space&&!previous[0]&&!queued&&!beat?diveTime+dt:0;
 streamline=approach(streamline,diveTime>=1.3-1e-9&&path<-.57?1:0,dt*5);

 // A deliberate dive keeps flow along the wings even with little ground speed.
 const forward=horizontal(), vertical=v*sin(path);
 const diving=stick<-.42||(path<-.55&&v>18&&!stalled);
 const canRecover=diving||climbRate()>stallClimbSpeed||forward>stallSpeed+1.5;
 if(stalled){
  if(!stallLocked()&&canRecover)stalled=false;
 }else if(!canRecover&&forward<stallSpeed){
  stalled=true;
  stallTime=beat=diveTime=0;
  queued=false;
  clearRudder()
 }
 if(!stallLocked()&&!beat&&(keys.Space||previous[0]||queued)){beat=beatLength;queued=false;flightAudio.flap()}
 const phase=(beatLength-beat+dt*.5)/downstroke;
 const stroke=phase<1?sin(PI*phase):0;
 beat=max(0,beat-dt);
 if(stalled)stallTime+=dt;
 fall=approach(fall,stalled?1:0,dt*5);
 if(stalled){
  flapTrim=0;
  // Separated flow: falling faster no longer restores wing lift.
  const vx=forward+dt*(42*stroke-.48*forward);
  const vy=vertical+dt*(36*stroke-g-.009*vertical*Math.abs(vertical));
  airspeed=Math.hypot(vx,vy);
  path=Math.atan2(vy,vx);
  pitch=approach(pitch,-.22+.49*stick,dt*4);
  load=approach(load,0,dt*6);
  pos.y+=(vertical+vy)*.5*dt;
  return (forward+vx)*.5*dt
 }
 // Extra thrust fades on steep paths. Raise the trim speed after a beat
 // so the faster glide doesn't automatically turn into a steeper climb.
 const drive=29*smooth(1-Math.abs(path)/.7);
 const thrust=stroke*clamp(20+drive+(22-v)*1.6,0,34+drive);
 flapTrim=min(12.2,flapTrim*exp(-dt*.38)+min(thrust,stroke*drive)*dt);
 const trim=clamp((v-22-flapTrim)*.045,-.082,.09)*22/(22+flapTrim);
 // Bank into a slightly shallower dive so the turn covers ground.
 const bankLoss=1-cos(bank);
 const target=trim+Math.abs(stick)*((stick<0?-1.31+.46*bankLoss:.92)-trim);
 const curvature=clamp((target-path)*1.65,-.94,1.05);
 const demand=(g*cos(path)+v*curvature)/(1-.72*bankLoss);
 // Allow a loaded pull-out to support both the turn and the climb.
 const capacity=min(33+24*bankLoss*max(0,stick),pressure*.046);
 const normal=clamp(demand,-9,capacity);

 // Fold the wings in a dive. Loaded turns and pull-outs cost more
 // than straight flight.
 const tuck=max(0,-stick);
 // An active pull redirects descent faster and loses less speed to lift
 // drag. Both effects ease out as the flight path levels off.
 const recovery=smooth(stick)*smooth(-path/.7)*smooth((v-20)/10);
 const drag=pressure*(.0042-.0019*tuck-.001*streamline)
           +(1.6-1.5*recovery)*normal*normal/max(100,pressure)+fall*2.5+3.2*bankLoss;
 const force=normal+stroke*7*(1-tuck);
 const naturalBend=(force*cos(bank)*(1+.72*recovery)-g*cos(path))/v;
 // At high forward speed the fixed negative lift limit barely turns the
 // flight path. Help only an active push, easing off near the target pitch.
 const push=smooth((forward-40)/30)*smooth(-stick/.55)*smooth(-pull/.3);
 const bend=naturalBend+push*min(0,max(curvature,-.68)-naturalBend);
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
function startSuperBoost(){
 if(playing&&!crash&&!stallLocked()&&!superLeft&&!superWait){
  superLeft=superDuration;rechargedAt=null
 }
}
function boost(dt,held){
 // A single press commits the full burst. Recharge begins at burnout.
 const burst=min(dt,superLeft);
 if(burst){
  superLeft-=burst;
  if(superLeft<1e-8){superLeft=0;superWait=superRecharge}
 }
 if(superWait>0){
  superWait-=dt-burst;
  if(superWait<1e-8){
   superWait=0;rechargedAt=age;
   flightAudio.recharge()
  }
 }
 const unlimited=unlimitedBoost.checked;
 if(unlimited)reserve=boostSeconds;
 if(!held||unlimited)spent=false;
 // Super boost takes priority, so normal thrust never stacks or drains.
 const burn=held&&!spent?min(dt-burst,reserve):0;
 if(!burn)reserve=min(boostSeconds,reserve+dt*boostSeconds/rechargeSeconds);
 else if(!unlimited)reserve-=burn;
 if(reserve<1e-8){reserve=0;spent=true}
 boosting=superLeft>0||burn>0;
 if(!burst&&!burn)return;
 // Apply the impulse on the rider's longitudinal axis. Roll leaves that
 // axis unchanged, and the velocity can still lag well behind the nose.
 const impulse=superAcceleration*burst+boostAcceleration*burn;
 const vx=horizontal()+impulse*cos(facing());
 const vy=airspeed*sin(path)+impulse*sin(facing());
 path=Math.atan2(vy,vx);
 airspeed=Math.hypot(vx,vy);
}
function clearRudder(){
 tapSide=rudderSide=rudderTime=rudderRate=0
}
function steerRudder(dt){
 // Wait for the roll gesture to resolve before changing the heading.
 if(tapSide&&flyTime-tapTime>doubleTapWindow){
  rudderSide=tapSide;tapSide=0;rudderTime=.2
 }
 if(!rudderSide)return;
 const held=previous[rudderSide<0?4:5];
 const active=held?dt:min(dt,rudderTime);
 rudderTime=max(0,rudderTime-dt);
 // A short tap commands 3.6 degrees at 18 degrees per second. Smooth the turn and coast to a stop.
 const target=rudderSide*PI/10*(active/dt);
 rudderRate=approach(rudderRate,target,dt*16);
 if(Math.abs(rudderRate)<.0001&&!active){rudderSide=rudderRate=0;return}
 if(!stalled)yaw+=rudderRate*dt
}
function fly(dt){
 if(crash){
 crash-=dt;
 if(crash<=0){reset();keys={};flyTime=8}
 return
 }
 flyTime+=dt;if(flyTime>6)$('hint').style.opacity=0;
 const locked=stallLocked();
 const turn=locked?0:axis(0)||down('ArrowRight','KeyD')-down('ArrowLeft','KeyA');
 const pull=locked?0:axis(1)||down('ArrowDown','KeyS')-down('ArrowUp','KeyW');
 const wind=updraft(),prior=rise;
 boost(dt,!locked&&(keys.KeyE||previous[1]));
 const travel=advanceFlight(dt,turn,pull);
 steerRudder(dt);
 // A bounded acceleration toward the local wind speed carries through exits.
 rise+=clamp((26*wind-rise)*1.55,-9,12)*dt;
 pos.y+=(prior+rise)*.5*dt;
 // Integrate the roll along the rider's right axis before collision checks.
 // The small arc returns to the underlying flight path with no residual lift.
 rollWait=max(0,rollWait-dt);
 if(rollWait<1e-9)rollWait=0;
 let slide=0;
 if(rollSide){
  const before=rollPhase;
  rollPhase=min(1,before+dt/rollDuration);
  slide=rollSide*rollDistance*(smooth(rollPhase)-smooth(before));
  pos.y+=1.2*(sin(PI*rollPhase)**2-sin(PI*before)**2);
  if(rollPhase===1)rollSide=0
 }
 let x=pos.x+sin(yaw)*travel+cos(yaw)*slide,z=pos.z-cos(yaw)*travel+sin(yaw)*slide;
 pos.x=wrap(x);pos.z=wrap(z);
 uniforms.offset.value.x+=x-pos.x;uniforms.offset.value.y+=z-pos.z;

 if(level===5)brushDandelions(dt);
 if(level===7)cloudLife.touch();
 if(level===8)kitchenSink.touch();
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
 uniforms:{time:uniforms.time,tint:{value:C()},ceiling:{value:520}},
 vertexShader:`
 uniform float time,ceiling;
 varying float alpha;
 void main(){
  float t=position.x, id=position.z;
  float seed=fract(id*.618034+modelMatrix[3].x*.001);
  float h=fract(id*.413+time*(.034+.014*seed));
  float a=id*2.4+h*3.6+t*(.42+.32*seed);
  float r=21.+seed*74.+4.*sin(a*2.);
  float y=h*ceiling+t*(13.+13.*seed)+position.y*1.65*sin(t*3.14159);
  vec4 mv=modelViewMatrix*vec4(r*cos(a),y,r*sin(a),1.);
  alpha=.63*(1.-smoothstep(ceiling-180.,ceiling-10.,y))*smoothstep(0.,30.,y)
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
const wakeParams={time:uniforms.time,power:{value:0},surge:{value:0},inside:{value:false},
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
  uniform float time,power,aspect,surge;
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
   hue=mix(hue,mix(vec3(.16,.35,1.),vec3(.5,1.,1.),band*.5),surge);
   edge=position.z;
   ink=vec4(hue,power*(1.-smoothstep(.46,1.,t))*smoothstep(0.,.06,t));
   #ifdef SPARK
    mv.xy+=vec2(sin(seed*93.),cos(seed*61.))*(.14+t*1.35)*seed;
    gl_PointSize=clamp((26.+165.*pow(seed,5.))/max(2.,-mv.z),2.,38.);
    ink.a*=.6+.4*sin(seed*123.+time*11.);
   #else
    mv.y+=edge*(.06+.115*(1.-t))*(inside?.36:1.)*(1.+surge);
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
// Screen-space pressure wave and streaks stay aligned in both camera modes.
const shockwave=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{elapsed:{value:0},aspect:wakeParams.aspect,surge:wakeParams.surge},
 transparent:true,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 screen;
 void main(){screen=position.xy;gl_Position=vec4(screen,0.,1.);}`,
 fragmentShader:`varying vec2 screen;
 uniform float elapsed,aspect,surge;
 void main(){
  vec2 p=screen*vec2(aspect,1.);
  float r=length(p);
  float d=abs(r-.17-4.5*elapsed);
  float wave=(.65*exp(-55.*d)+.28*exp(-10.*d))*(1.-smoothstep(.17,.5,elapsed));
  float a=atan(p.y,p.x+.00001)*27.;
  float seed=fract(sin(floor(a)*37.13)*837.45);
  float ray=abs(fract(a)-.5);
  float tail=fract(r*.63-elapsed*(2.+seed*2.)+seed*17.);
  float streak=(1.-smoothstep(.01,.12,ray))*pow(tail,4.);
  float rim=smoothstep(.45,1.22,length(screen));
  vec3 ice=mix(vec3(.09,.37,1.),vec3(.52,1.,1.),seed);
  float alpha=wave+rim*(.15+streak*.92);
  gl_FragColor=vec4(mix(ice,vec3(1.),min(1.,wave+streak)),surge*min(.9,alpha));
 }`
}));
shockwave.frustumCulled=false;shockwave.renderOrder=1000;scene.add(shockwave);
function updateWake(dt,fp){
 const pulse=rechargedAt===null?0:1-smooth((age-rechargedAt)/1.5);
 readyHalo.visible=playing&&!fp&&!crash&&pulse>0;
 readyHalo.material.uniforms.pulse.value=pulse;
 const elapsed=superDuration-superLeft;
 shockwave.visible=playing&&!crash&&superLeft>0;
 shockwave.material.uniforms.elapsed.value=elapsed;
 wakeParams.surge.value=shockwave.visible?smooth(elapsed/.055)*smooth(superLeft/.24):0;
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
function showReading(id,value){
 const field=$(id);
 if(field.textContent!==value)field.textContent=value
}
function animateCity(){
 const traffic=land.getObjectByName('traffic'),plane=land.getObjectByName('cityPlane');
 traffic.animate(age);
 const a=age*.106;
 plane.position.set(465*sin(a),225,465*cos(a)-blockPitch);
 plane.rotation.set(-.24,a,0,'YXZ');
 plane.children[0].rotation.x=age*39;
 if(!playing)return;
 const dx=plane.position.x-pos.x,dz=plane.position.z-pos.z,d=max(1,pos.distanceTo(plane.position));
 flightAudio.city(crash?Infinity:traffic.nearest,traffic.pan,crash?Infinity:d,
  (dx*cos(yaw)+dz*sin(yaw))/d,(dz*sin(a)-dx*cos(a))/d)
}
function creatureSound(p,playSound,distance){
 const dx=wrap(p.x-pos.x),dz=wrap(p.z-pos.z);
 const d=Math.hypot(dx,p.y-pos.y,dz);
 playSound(crash?Infinity:(distance??d),(dx*cos(yaw)+dz*sin(yaw))/max(1,d))
}
let dragonTime=0;
function view(deltaView=1/60){
 if(level===1){
  if(!sunHawk){sunHawk=createSunHawk();scene.add(sunHawk)}
  if(playing)hawkTime+=deltaView;
  sunHawk.animate(started?hawkTime:sin(age*.56)*.8);
  if(playing)creatureSound(sunHawk.bird.position,sunHawk.cry)
 }
 if(sunHawk)sunHawk.visible=level===1;
 if(level===8&&kitchenPets){
  const dt=playing||!started?deltaView:0;
  kitchenPets.update(dt);kitchenSink.update(dt)
 }
 if(level===7){
  if(!pegasus){pegasus=createPegasus();scene.add(pegasus)}
  if(playing){pegasusTime+=deltaView;creatureSound(dreams.moon.position,flightAudio.snore)}
  pegasus.animate(started?pegasusTime:sin(age*.68)*.8);
  if(playing)creatureSound(pegasus.horse.position,pegasus.sound)
 }
 if(pegasus)pegasus.visible=level===7;
 if(cloudLife){
  cloudLife.visible=level===7;
  if(level===7)cloudLife.update()
 }
 if(level===0&&playing)for(const b of bees)creatureSound(b.p,b.sound);
 if(level===3)animateCity();
 if(level===4){
  if(playing)dragonTime+=deltaView;
  const dragon=land.getObjectByName('jadeDragon');
  dragon.swim(started?dragonTime+1:1+sin(age*.65));
  if(playing)creatureSound(dragon.callPosition,flightAudio.dragon,dragon.callDistance())
 }
 if(level===2){
  updateStationClock(age);
  if(!frostbird){frostbird=createFrostbird();scene.add(frostbird)}
  if(playing)frostTime+=deltaView;
  frostbird.animate(started?frostTime:sin(age*.7)*.55)
  if(playing)creatureSound(frostbird.bird.position,flightAudio.frostwing)
 }
 if(frostbird)frostbird.visible=level===2;
 if(level===6){
  if(!skyWhale){skyWhale=createSkyWhale();scene.add(skyWhale)}
  if(!skySprites){skySprites=createSkySprites();scene.add(skySprites)}
  if(playing)whaleTime+=deltaView;
  skyWhale.animate(started?whaleTime:sin(age*.42)*1.4);
  skySprites.animate(started?whaleTime:age);
  if(playing){
   creatureSound(skyWhale.body.position,flightAudio.starfall);
   for(const site of astralSounds)creatureSound(site.center,site.play)
  }
 }
 if(skyWhale)skyWhale.visible=level===6;
 if(skySprites)skySprites.visible=level===6;
 if(level===5){
  if(!hollowWildlife){hollowWildlife=createHollowWildlife();scene.add(hollowWildlife)}
  if(!swallowtail){swallowtail=createSwallowtail();scene.add(swallowtail)}
  if(playing)butterflyTime+=deltaView;
  swallowtail.animate(started?butterflyTime:.46*sin(age*1.7))
  hollowWildlife.update(started?butterflyTime:age);
  if(playing)creatureSound(swallowtail.body.position,flightAudio.butterfly)
 }
 if(swallowtail)swallowtail.visible=level===5;
 if(hollowWildlife)hollowWildlife.visible=level===5;
 snowfall.visible=level===2;
 breeze.uniforms.tint.value.set([0xe6ffff,0xffedb8,0xc0faff,0xffd999,0xe1fff7,0xfff7ac,0x9bffff,0xfff2a6,0xfffbdb,0x99cde4][level]);
 breeze.uniforms.ceiling.value=thermalCeiling();
 plumes.forEach((mesh,i)=>{
  const center=currents[level][i];
  mesh.visible=!!center;
  if(center)mesh.position.set(pos.x+wrap(center[0]-pos.x),0,pos.z+wrap(center[1]-pos.z))
 });
 let bob=sin(age*1.6),angle=beat?-.86*sin((beatLength-beat)*PI*2/beatLength):.03*bob;
 let tumble=crash?1.65-crash:0,fp=first&&!crash;
 let warning=stalled&&!crash;
 const buffet=stalled?1:climbRate()>stallClimbSpeed?0:clamp((stallSpeed+2-horizontal())/2,0,1)*clamp(1+path*2,0,1);
 $('hud').hidden=!playing||!!crash||!$('instruments').checked;
 if(!$('hud').hidden){
  showReading('forward',horizontal().toFixed(1));
  $('forward').style.color=warning?'#ff997c':buffet?'#ffdc85':'';
  const climb=Math.round(climbRate()*10)/10;
  showReading('vertical',(climb>0?'+':'')+climb.toFixed(1));
  showReading('elevation',String(Math.round(pos.y)));
  showReading('superStatus',superLeft?'Active':superWait?Math.ceil(superWait)+' s':'Ready');
 }

 const flex=.065*(load-1)+.52*fall+.055*buffet*sin(age*19);
 const attitude=facing();
 if(level===3&&Math.hypot(pos.x,pos.z)>1490&&playing&&!warning){
 $('hint').textContent=pad?'Press View to return to the island':'Press R to return to the island';$('hint').style.opacity=1
 }else if($('hint').textContent.includes('return to')){help();$('hint').style.opacity=0}
 if(warning&&playing){
  $('hint').textContent=stallLocked()?'Stall · Controls return in '+(Math.ceil((minStallTime-stallTime)*10)/10).toFixed(1)+' s':
   pad?'Stall · Push forward or hold A':'Stall · Dive or hold Space';
  $('hint').style.opacity=1
 }
 else if($('hint').textContent.startsWith('Stall')){help();$('hint').style.opacity=0}
 pilot.visible=!fp;pilot.position.copy(pos);pilot.position.y+=bob*.07+sin(min(PI,tumble*2.1))*3.2;
 const spin=rollSide*2*PI*smooth(rollPhase);
 const sweep=rollSide?sin(PI*rollPhase)**2:0;
 const fold=max(streamline,.52*sweep);
 pilot.rotation.set(attitude-tumble*4,-yaw,-bank-spin+tumble*6.4+.065*buffet*sin(age*10),'YXZ');
 wings.forEach((m,i)=>{
  const side=i?1:-1;
  m.rotation.set(0,-side*1.32*fold,side*(crash?.83*sin(tumble*9):(angle+flex)*(1-fold)-.14*fold),'YXZ');
  m.scale.set(1-.34*fold,1,1-.46*fold)
 });
 scarf.rotation.set(-.14-.88*fall+.065*sin(age*7),.21*sin(age*4)*(1-streamline),0);
 // Follow the path through a pull-out so the ground keeps approaching
 // after the nose rises. Dampen the small oscillations from each stroke.
 const framing=crash?-.24:.56*Math.atan2(airspeed*sin(path)+rise,horizontal())+.44*attitude;
 cameraPitch=approach(cameraPitch,framing,deltaView*5.5);
 let tilt=cameraPitch;
 let distance=fp?0:10.6*cos(tilt)+tumble*5;
 camera.position.copy(pos);camera.position.x-=sin(yaw)*distance;camera.position.z+=cos(yaw)*distance;
 const lag=fp?0:1.45*rollSide*sweep;
 camera.position.x-=cos(yaw)*lag;camera.position.z-=sin(yaw)*lag;
 camera.position.y+=fp?.37:3.5-10.6*sin(tilt)+tumble*2;
 camera.position.y=max(camera.position.y,terrain(camera.position.x,camera.position.z)+.6);
 let look=fp?attitude-.04-.22*fall:Math.atan2(pos.y-camera.position.y,distance)+.17;
 camera.rotation.set(look,-yaw,-bank*(fp?.36:.14)-(fp?spin:.09*rollSide*sweep),'YXZ');
 // Ease the field of view open as a dive builds, then settle during the climb.
 updateWake(deltaView,fp);
 // Keep the horizon readable even at super-boosted dive speeds.
 let fov=approach(camera.fov,min(116,60+max(0,airspeed-26)*.37+glow*4),deltaView*3);
 if(Math.abs(camera.fov-fov)>.0001){camera.fov=fov;camera.updateProjectionMatrix()}
 $('veil').style.opacity=crash?max(0,1-crash/.48):0;
 updateGulls();
 updateVultures();
 if(level===8){
  camera.position.x=clamp(camera.position.x,-1198,1198);
  camera.position.z=clamp(camera.position.z,-1098,1098);
  camera.position.y=min(camera.position.y,1148)
 }
 sky.position.copy(camera.position);water.position.set(pos.x,0,pos.z);
 if(level===9)seabed.position.set(pos.x,0,pos.z);
 // Stay inside the outer edge of the 3x3 tiles, even over a corner.
 const extra=max(0,camera.position.y-420);
 scene.fog.far=level===9?960:level===8?4800:level===3?2200+min(1180,extra):min(2260,1640+extra);
 uniforms.sight.value.set(scene.fog.near,scene.fog.far);
 // Repeated tiles share a single train simulation.
 if(level===2)for(let i=0;i<carPositions.length;i++)
  railAt(halfRail+36+age*23-i*27,carPositions[i]);
 tiles.forEach(t=>{
 let dx=max(0,Math.abs(t.position.x-camera.position.x)-1200);
 let dz=max(0,Math.abs(t.position.z-camera.position.z)-1200);
 t.visible=dx*dx+dz*dz<(scene.fog.far+88)**2;
 if(!t.visible)return;
 const x=camera.position.x-t.position.x,z=camera.position.z-t.position.z;
 for(let c of t.children){
 if(c.name==='section'||c.name==='reefColony'){
  const bounds=c.isInstancedMesh?c.boundingBox:c.geometry.boundingBox;
  const gapX=max(0,bounds.min.x-x,x-bounds.max.x);
  const gapZ=max(0,bounds.min.z-z,z-bounds.max.z);
  const range2=gapX*gapX+gapZ*gapZ;
  c.visible=range2<scene.fog.far**2;
  // Hysteresis avoids oscillation while circling near a boundary.
  c.userData.distant=range2>(c.userData.distant?800:880)**2;
  continue
 }
 c.visible=level>=7||level===3||pos.y<=(level===6?1300:850);
 if(c.name==='astral')c.quaternion.copy(astralParts[c.userData.part].quaternion);
 if(c.name==='balloon')parade.place(c);
 if(c.name==='shoal')shoals.place(c);
 if(c.name==='otto')otto.place(c);
 if(c.name==='jelly')placeJelly(c);
 if(c.name==='cumulus')c.position.y=7*sin(cloudClock.value*.24);
 if(c.name==='cloudMover')placeCloudMover(c);
 if(c.name==='dream'||c.name==='dreamBubble')placeDream(c);
 if(c.name==='dandelion')updateDandelion(c);
 if(c.name==='drifters')c.position.y=5*sin(age*.65);
 if(c.name==='snailEye')moveSnailEye(c);
 if(c.name==='junk')positionJunk(c);
 if(c.name==='koi')swimKoi(c);
 if(c.name==='mill')c.rotation.z=-age*.51;
 if(c.name==='flipper')c.rotation.z=c.userData.side*sealClap();
 if(c.name==='goat'){
  const bend=goatGraze(c.userData.index),neck=c.children[0];
  neck.rotation.z=-1.7*bend;
  neck.children[0].rotation.z=1.1*bend
 }
 if(c.name==='wheel'){
  c.rotation.z=age*.098;
  for(const seat of c.children)if(seat.name==='gondola')seat.rotation.z=-c.rotation.z
 }
 if(c.name==='sunSpirit'){
  c.position.y=sunAltitude();
  for(const star of c.children){
   const s=Math.sign(star.position.x);
   star.position.y=4+4*sin(age*1.7+s);
   star.rotation.z=age*.48*s
  }
 }
 if(c.name==='serpentTongue'){
  const flick=max(0,sin(age*1.55));
  c.scale.z=.025+flick**4*(.84+.16*sin(age*18));
  c.rotation.x=.15+.13*sin(age*19)
 }
 if(c.name==='bee'){
  const b=bees[c.userData.index];
  c.position.copy(b.p);c.rotation.set(0,b.yaw,.24*b.lift,'YXZ');
  c.children[0].rotation.x=-b.flap;c.children[1].rotation.x=b.flap
 }
 if(c.name==='milkmaid'){
  c.rotation.z=maidSway();
  c.children[0].scale.y=.68+.32*sin(age*5.2)
 }
 if(c.name==='train'){
  const rail=carPositions[c.userData.index];
  c.position.set(rail.x,102,rail.z);c.rotation.y=-rail.angle
 }
 if(c.name==='mitten')c.rotation.z=yetiWave();
 if(c.name==='cabin'){
 let x=liftMid+(liftSpan-6)*sin(age*.063+.62)*Math.sign(c.position.z-liftZ);
 c.position.set(x,cable(x),c.position.z)
 }
 }
 });
 uniforms.time.value=age
}
build(0);
let last=performance.now();
function loop(now){
 let delta=max(0,(now-last)/1000),dt=min(.065,delta);last=now;age+=dt;
 const begin=performance.now(),wasPlaying=playing;
 gamepad();
 if(selection!==null){
  updateMap();
  if(selection!==null){requestAnimationFrame(loop);return}
  dt=0;last=performance.now()
 }
 if(level===6&&(playing||!started))advanceAstral(dt);
 if(level===7&&(playing||!started))advanceCloudNine(dt);
 if(level===9&&(playing||!started)){advanceJellies(dt);otto.update(dt);shoals.update(dt)}
 if(level===8&&(playing||!started)){
  kitchenAppliances.update(dt);breakfast.update(dt)
 }
 if(level===0&&(playing||!started)){parade.advance(dt);moveBees(dt)}
 if(playing){
  const n=Math.ceil(dt*100);
  for(let k=0;k<n;k++)fly(dt/n);
  flightAudio.update(airspeed,rise,boosting,crash,superLeft?superDuration-superLeft:-1,superDuration)
 }
 view(dt);renderer.render(scene,camera);
 if(wasPlaying&&playing)adaptResolution(delta,(performance.now()-begin)/1000);
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop);


