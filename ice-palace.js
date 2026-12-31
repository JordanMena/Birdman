// The royal passage runs north-south under the lantern tower.
function icePalace(){
 const [x,z,,,y]=frostSites[6],sides=[-1,1],lights=[],stars=[];
 const frost=0xe3faff,blue=0x4b8cd8,indigo=0x4959ae,ice=0x86dafa,
  violet=0x9288ea,gold=0xffce78,mint=0x71fff3,pearl=0xfff5c7;
 function part(type,u,h,v,w,t,d,c,a=0,b=0){
  const args=[type,x+u,y+h,z+v,w,t,d,c,a,b];
  if(c===mint||c===pearl)lights.push(args);
  else solid(...args)
 }
 function disk(u,h,v,r,t,c){
  part('tube',u,h,v,r,t,r,c)
 }
 function flake(h,v,r,vertical){
  function branch(a,l,b,len,width){
   const u=l*sin(a)+len*.5*sin(b),p=l*cos(a)+len*.5*cos(b);
   if(vertical)part('box',u,h+p,v,width,len,2,pearl,-b);
   else part('box',u,h,v+p,width,.55,len,mint,0,b)
  }
  for(let i=0;i<6;i++){
   const a=i*PI/3;
   branch(a,0,a,r,r*.063);
   for(const s of sides){
    branch(a,r*.56,a+s*.82,r*.34,r*.052);
    branch(a,r*.28,a+s*PI/3,r*.28,r*.044)
   }
  }
 }
 // Lancets sit flush against the flat faces of each decagonal drum.
 function lancet(u,h,v,a,w,t,c){
  function tile(offset,width,height,color,roll=0,depth=0){
   part('box',u+depth*sin(a),h+offset,v+depth*cos(a),width,height,1.6,color,roll,a)
  }
  for(const [k,color,d] of [[1,indigo,0],[.72,c,1]]){
   // Recess the sill of each layer so the pane and frame never share a face.
   tile(d*.2,k*w,t-d*1.2,color,0,d);
   tile(t/2,k*w*.707,k*w*.707,color,PI/4,d)
  }
  tile(.4,w*.09,t-2.4,ice,0,2);
  tile(t*.19,w*.75,w*.09,ice,0,2)
 }
 function spire(u,base,v,r,height,c){
  const k=height/r;
  part('cone',u,base+height*.5,v,r,height,r,c);
  for(let j=0;j<10;j++){
   const a=j*PI/5;
   part('cone',u+r*.5*sin(a),base+height*.5,v+r*.5*cos(a),r*.055,Math.hypot(r,height),r*.055,
    j%2?frost:ice,Math.atan(1/k),a-PI/2)
  }
  disk(u,base+height*.73,v,r*.305,2,gold);
  part('rock',u,base+height,v,r*.105,r*.23,r*.105,pearl);
  stars.push(x+u,y+base+height,z+v)
 }
 function turret(u,v,base,r,t,roof,c){
  const top=base+t;
  disk(u,base+t/2,v,r,t,c);
  for(const [h,w,d,col] of [[base+4,1.12,10,indigo],[base+10.5,1.1,4,frost],
   [top-r*1.64,1.04,3,ice],[top-7,1.11,8,indigo],[top-4,1.13,3,gold],[top,1.16,6,frost]]){
   disk(u,h,v,r*w,d,col)
  }
  for(let j=0;j<10;j++){
   const a=j*PI/5,b=a+PI/10;
   part('box',u+r*sin(a),base+t*.5,v+r*cos(a),r*.095,t-2,r*.09,ice,0,a);
   // The central medallions take the place of the windows behind them.
   if(roof||Math.abs(sin(b))>=.5)
    lancet(u+r*.95*sin(b),top-r*.94,v+r*.95*cos(b),b,r*.36,r*.89,j%2?pearl:mint);
   if(t>r*3.2)lancet(u+r*.95*sin(b),base+t*.29,v+r*.95*cos(b),b,r*.26,t*.29,mint);
   part('cone',u+r*sin(a),top+r*.39,v+r*cos(a),r*.146,r*.84,r*.146,j%2?ice:frost)
  }
  if(roof)spire(u,top,v,r*.99,roof,c===blue?violet:blue)
 }
 // Stepped terraces and paired frozen pools with inlaid snowflakes.
 for(let i=0;i<4;i++)part('box',0,1+i*2,0,516-i*10,2.1,172-i*10,i%2?frost:blue);
 for(const s of sides){
  for(const [r,h,c] of [[104,2,indigo],[100,3,frost],[96,4,blue],[91,5,ice]]){
   const thickness=h===2?2.5:1.5;
   disk(0,h-thickness/2,119*s,r,thickness,c)
  }
  flake(5.25,119*s,77,false);
  for(let j=0;j<4;j++)part('box',0,5.5+j*.6,s*(81-j*3),105,1.4,3.4,frost);
  for(const q of sides){
   turret(s*119,q*113,0,29,90,61,violet);
   part('box',s*119,40,q*73,34,71,80,blue);
   part('box',s*119,77,q*73,40,5,82,frost);
   for(let i=0;i<4;i++){
    const u=s*(163+23*i),v=q*(93-i*4),h=[67,42,84,53][i];
    part('tower',u,h*.35,v,13,h*.74,13,i%2?ice:violet,-s*.21);
    part('cone',u+s*h*.13,h*.87,v,9,h*.38,9,i%2?frost:mint,-s*.21)
   }
   for(let i=0;i<4;i++){
    const a=.42+i*.27,u=s*104*sin(a),v=q*(119+104*cos(a));
    disk(u,6,v,5,12,blue);disk(u,12,v,6,2,frost);
    part('rock',u,20,v,4,9,4,pearl)
   }
  }
  // Galleries descend from the keep to the outer watchtowers.
  turret(s*235,0,8,32,134,84,blue);
  turret(s*101,0,8,46,206,113,blue);
  part('box',s*172,65,0,110,114,70,violet);
  for(const [h,w,c] of [[19,78,indigo],[25,78,frost],[116,77,indigo],[123,83,frost]])
   part('box',s*172,h,0,107,6,w,c);
  for(let i=0;i<4;i++){
   const u=s*(149+i*15);
   for(const q of sides)lancet(u,73,35*q,q>0?0:PI,12,58,mint);
   part('cone',u,138,0,10,31,30,ice)
  }
  for(const q of sides)turret(s*173,q*39,8,19,141,63,violet)
 }
 // A mirrored blue runner connects the two frozen courts.
 part('box',0,8.2,0,94,.6,140,blue);
 part('box',0,8.6,0,82,.6,138,indigo);
 for(const s of sides)part('box',s*38,9,0,2,.5,136,mint);
 flake(9.1,0,34,false);
 // A full-depth vaulted arch with three concentric bands of cut ice.
 part('box',0,154,0,157,42,98,blue);
 for(let j=0;j<24;j++){
  const a=(j+.5)*PI/24;
  for(const [r,w,d,c] of [[68,15,99,indigo],[60,3,103,mint],[74,4,106,frost],[78,3,104,gold]]){
   part('box',r*cos(a),74+r*sin(a),0,r*.137,w,d,c,a-PI/2)
  }
  const bottom=74+70*sin(a);
  part('box',70*cos(a),(bottom+165)/2,0,10,165-bottom,96,blue)
 }
 for(const s of sides){
  part('box',s*72,43,0,24,70,98,indigo);
  for(const [u,c] of [[60,mint],[74,frost],[78,gold]])part('box',s*u,41,0,3,66,104,c);
  for(let i=-2;i<=2;i++)part('box',s*59,42,i*22,3,68,4,ice);
  for(let i=-3;i<=3;i++)part('cone',i*10,129-i*i*.85,s*47,4,13+3*cos(i*2),4,ice,PI)
 }
 turret(0,0,174,68,105,0,indigo);
 turret(0,0,279,45,78,95,violet);
 for(const s of sides)for(const q of sides)turret(s*46,q*41,172,17,121,62,blue);
 for(const q of sides){
  diskFace(q);
 }
 function diskFace(q){
  for(const [r,d,c] of [[42,76,gold],[39,79,indigo],[35,81,blue]]){
   part('tube',0,211,(d-7)*q,r,14,r,c,PI/2,PI/2)
  }
  flake(211,81.5*q,32,true)
 }
 const walls=finish();
 for(const args of lights)solid(...args);
 const lit=finish();lit.material=cityGlow;
 return [walls,lit,palaceSparkles(stars)]
}

// Soft starbursts on the finials and drifting flecks of northern light.
function palaceSparkles(stars){
 const [x,z,,,y]=frostSites[6],count=stars.length/3;
 for(let i=0;i<280;i++){
  const a=i*2.4,r=93+138*(.5+.5*sin(i*13));
  stars.push(x+r*cos(a),y+15+(i*79%301)*(1-r/450),z+r*sin(a)*.81)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(stars,3));
 return new T.Points(g,new T.ShaderMaterial({
  uniforms:{time:uniforms.time,sight:uniforms.sight},
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float time;
   uniform vec2 sight;
   varying float opacity;
   void main(){
    vec3 p=position;
    float i=float(gl_VertexID);
    bool gem=i<${count}.;
    if(!gem)p+=vec3(8.*sin(i+time*.4),12.*sin(i*.7+time*.6),7.*cos(i+time*.4));
    vec4 mv=modelViewMatrix*vec4(p,1.);
    float dist=length(mv.xyz);
    opacity=(.6+.4*sin(i*9.+time*1.7))*(1.-smoothstep(sight.x,sight.y,dist));
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp((gem?32000.:5400.)/max(1.,dist),2.,135.);
   }`,
  fragmentShader:`
   varying float opacity;
   void main(){
    vec2 a=abs(gl_PointCoord-.5);
    float r=length(a);
    float glow=exp(-8.*r)+exp(-90.*min(a.x,a.y)-5.*r);
    gl_FragColor=vec4(.57,.94,1.,opacity*glow);
   }`
 }))
}
