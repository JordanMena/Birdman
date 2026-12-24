const fs=require('fs');
let s=fs.readFileSync('flight.js','utf8');
const sub=(a,b)=>{if(!s.includes(a))throw Error(a);s=s.replace(a,()=>b)};
sub(',.25,2200',',.25,5600');
sub('0xfff5fa]','0xfff5fa],\n [\'Lamplight City\',0x060d28,0x685374,0x101833,0x263253]');
sub('i+3)%3','i+4)%4');sub(' / 03',' / 04');
sub('const uniforms={','const uniforms={night:{value:0},');
sub('uniform float time;', 'uniform float night,time;');
sub('1900,32,20','5100,48,32');
sub('3000,3000','9000,9000');
sub(' col+=vec3(1.,.68',` if(night>.5){
 vec2 st=d.xz/(1.+max(0.,d.y))*220.;
 float r=fract(sin(dot(floor(st),vec2(17.17,47.31)))*1358.17);
 col+=smoothstep(.982,1.,r)*exp(-45.*dot(fract(st)-.5,fract(st)-.5))*smoothstep(.01,.25,d.y);
 col+=vec3(.76,.83,1.)*(.22*exp(-a*15.)+1.2*(1.-smoothstep(.034,.036,a)));
 }else col+=vec3(1.,.68`);
sub(' col=mix(col,horizon,smoothstep(170.,1100.,dist));',` if(night>.5){
 vec2 road=abs(mod(p.xz+50.,100.)-50.);
 float edge=min(road.x,road.y);
 vec2 lamp=abs(mod(p.xz+12.5,25.)-12.5);
 float pool=min(length(vec2(road.x-7.,lamp.y)),length(vec2(road.y-7.,lamp.x)));
 col=mix(vec3(.012,.014,.032),vec3(.034,.029,.044),smoothstep(7.,8.,edge));
 col+=vec3(1.,.37,.055)*(.28*exp(-pool*.18)+.12*exp(-edge*.25));
 col+=vec3(.6,.35,.12)*(1.-smoothstep(.07,.22,edge))*step(.52,fract((p.x+p.z)*.14));
 }
 col=mix(col,horizon,smoothstep(240.,1150.,length(v-offset-cameraPosition.xz))); `);
sub('scene.add(new T.HemisphereLight(0xfffaff,0xd1daf4,1.84));','const ambient=new T.HemisphereLight(0xfffaff,0xd1daf4,1.84);scene.add(ambient);');
sub('let verts=[],colors=[];',`// Fade by horizontal range so the world stays visible during high dives.
function haze(shader){
 shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',\`
 vec3 delta=(vec4(vViewPosition,0.)*viewMatrix).xyz;
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear,fogFar,length(delta.xz)));\`)
}
mat.onBeforeCompile=haze;
const windows=mat.clone();
windows.onBeforeCompile=shader=>{
 haze(shader);
 shader.vertexShader='varying vec3 block; varying vec3 side;\\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\nblock=position;side=normal;');
 shader.fragmentShader='varying vec3 block; varying vec3 side;\\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',\`
 if(abs(side.y)<.1 && block.y>3.){
 vec2 uv=vec2(abs(side.x)>.5?block.z:block.x,block.y)/vec2(3.2,4.);
 float r=fract(sin(dot(floor(uv),vec2(33.7,18.5))+floor(dot(block,side)))*457.11);
 vec2 q=abs(fract(uv)-.5);
 float w=max(q.x*1.45,q.y*1.95);
 float aa=min(.6,length(fwidth(uv))*.39);
 float pane=1.-smoothstep(.43-aa,.49+aa,w);
 totalEmissiveRadiance+=mix(vec3(1.,.39,.075),vec3(1.,.78,.44),r)*step(.58,r)*(pane*.93+.13*exp(-w*w*4.));
 }
 \`);
};
let verts=[],colors=[],obstacles=[],ground=[],recording=false;
function city(){
 let lights=[];
 for(let x=-1200;x<1200;x+=100)for(let z=-1200;z<1200;z+=100){
 for(let k=0;k<4;k++){
 let t=12.5+k*25;
 lights.push(x+7,5,z+t,x+t,5,z+93);
 }
 for(let a of [27,73])for(let b of [27,73]){
 let X=x+a,Z=z+b,r=Math.hypot(X-140,Z+440);
 if(random()<.13)continue;
 let h=4*Math.round(3+random()*8+exp(-r*r/63000)*random()*43+random()**9*16);
 let w=22+random()*14,d=22+random()*14;
 solid('box',X,h/2,Z,w,h,d,random()<.5?0x394363:0x51465d);
 solid('box',X,h+1,Z,w+1,2,d+1,0x766983);
 solid('box',X,h+3,Z,w*.52,4,d*.56,0x676582);
 if(h>95){solid('box',X,h+12,Z,1,18,1,0xb99bb9);lights.push(X,h+21,Z)}
 }}
 let mesh=finish();mesh.material=windows;
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lights,3));
 mesh.add(new T.Points(g,new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:\`varying float fade;void main(){
 vec4 w=modelMatrix*vec4(position,1.);
 vec4 mv=viewMatrix*w;
 fade=1.-smoothstep(200.,1070.,length(w.xz-cameraPosition.xz));
 gl_Position=projectionMatrix*mv;gl_PointSize=clamp(4400./max(1.,-mv.z),2.,150.);}\`,
 fragmentShader:\`varying float fade;void main(){
 float r=length(gl_PointCoord-.5);
 gl_FragColor=vec4(vec3(1.,.56,.13)*(.43*exp(-r*8.)+1.6*exp(-r*r*340.)),fade);}\`
 })));
 return mesh
}`);
sub(' if(!shapes[type])',` if(recording&&color!==worlds[level][9]){
 let factor=type==='box'?.5:1;
 obstacles.push({x,z,y,w:w*factor,h:type==='rock'?h:h*.5,d:d*factor,type,rz});
 }
 if(!shapes[type])`);
sub('function height(x,z){',`function terrain(x,z){
 if(level===3)return 0;
 let u=(wrap(x)+1200)/12,v=(wrap(z)+1200)/12;
 let i=Math.min(199,Math.floor(u)),j=Math.min(199,Math.floor(v));
 u-=i;v-=j;
 const a=ground[i][j][1],b=ground[i+1][j][1],c=ground[i][j+1][1],d=ground[i+1][j+1][1];
 return max(0,u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v))
}
function height(x,z){`);
sub('land.geometry.dispose()', 'land.traverse(m=>{m.geometry.dispose();if(m.isPoints)m.material.dispose()})');
sub(' hills=[[112',` obstacles=[];recording=true;
 uniforms.night.value=level===3?1:0;
 ambient.intensity=level===3?.58:1.84;sunlight.intensity=level===3?.69:2.06;
 if(level===3){land=city();scene.fog.near=310}
 else{
 hills=[[112`);
sub('const grid=[],step=12;', 'const grid=ground=[],step=12;');
sub('let a=x+(Math.abs(x)===1200?0:(random()-.5)*6),b=z+(Math.abs(z)===1200?0:(random()-.5)*6);','let a=x,b=z;');
sub('y=height(x,z),r=3','y=terrain(x,z),r=3');
sub('let y=height(x,z);','let y=terrain(x,z);');
sub('h=height(a,b);','h=terrain(a,b);');
sub('if(height(x,z)>-5)','if(terrain(x,z)>0)');
sub('land=finish();tiles=[];', 'land=finish();}\n recording=false;tiles=[];');
sub('h<5?C(sand)', 'h<5?C(sand)');
sub('>10;','>13;');
sub('let pos=V()', 'let rate=0,stalled=false,crash=0,impact=0;\nlet pos=V()');
sub('level===2?134:104','level===3?126:level===2?154:124');
sub('speed=24','speed=26;rate=crash=0;stalled=queued=false;camera.fov=60;camera.updateProjectionMatrix()');
fs.writeFileSync('flight.js',s)
