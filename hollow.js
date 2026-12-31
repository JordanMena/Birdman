const snailLog={x:540,y:99,z:-140,half:222,sides:48};
const hollowVillage={x:-605,y:28,z:530};
let villageSparks=[],villageGlass=[];

function hollowQuad(a,b,c,d,color){
 const paint=C(color);
 for(const p of [a,b,c,a,c,d])point(...p,paint)
}

// The wild giants and the cottages grow from the same stem and cap.
function giantMushroom(x,y,z,h,paint){
 const R=h*.38,stem=h*.16,cream=0xffefca;
 const radial=(a,r,b)=>[x+r*sin(a),y+b,z+r*cos(a)];
 const cap=(a,t)=>radial(a,R*sin(t),h*(.687+.313*cos(t))+.025*h*sin(5*a)*sin(t)**4);
 // Fluted underside, softly scalloped rim and spotted dome.
 solid('tower',x,y+.34*h,z,stem,.7*h,stem,0xffdfae);
 solid('tube',x,y+.033*h,z,stem*1.07,.08*h,stem*1.07,0xe5b078);
 for(let i=0;i<30;i++){
  const a=i*PI/15,b=(i+1)*PI/15;
  const rim=t=>radial(t,R*.98,h*(.65+.025*sin(5*t)));
  hollowQuad(radial(a,stem*.66,h*.58),rim(a),rim(b),radial(b,stem*.66,h*.58),i%2?0xd49763:0xffc780);
  hollowQuad(rim(a),cap(a,PI/2),cap(b,PI/2),rim(b),cream);
  for(let j=0;j<8;j++){
   const p=j*PI/16,q=(j+1)*PI/16;
   hollowQuad(cap(a,p),cap(a,q),cap(b,q),cap(b,p),paint)
  }
 }
 for(let i=0;i<5;i++){
  const r=R*Math.sqrt(1-(i/5)**2);
  obstacles.push({type:'tube',x,y:y+(.638+.073*(i+.5))*h,z,w:r,d:r,h:h*.0365,rz:0,ry:0})
 }
 for(let i=0;i<15;i++){
  const a=i*2.4,t=.32+Math.sqrt(i/15)*.96;
  const [u,v,w]=cap(a,t);
  const r=h*(.042+.017*cos(i*5));
  solid('rock',u,v,w,r,r*.51,r,cream,-t, a-PI/2)
 }
 return R
}

function mushroomVillage(){
 const {x:cx,y:ground,z:cz}=hollowVillage;
 const oak=0x754129,cedar=0xb86835,rope=0x663a2b,leaf=0x237752;
 const cherry=0xde3647,plum=0x9850be,honey=0xf39325,rose=0xe04f86;
 villageSparks=[];villageGlass=[];
 const light=(x,y,z,size,kind=0)=>villageSparks.push([x,y,z,size,kind]);
 // Beams run from one arbitrary point to another, including sloping bridges.
 function beam(a,b,h,d,color){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  solid('box',(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,
   Math.hypot(dx,dy,dz)+.12,h,d,color,Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(-dz,dx))
 }
 function lamp(x,y,z,r){
  solid('tube',x,y+r*1.24,z,r*.72,.48*r,r*.72,oak);
  solid('cone',x,y+1.9*r,z,1.45*r,1.2*r,1.45*r,leaf);
  villageGlass.push(['rock',x,y,z,r,1.4*r,r,0xffc04a]);
  light(x,y,z,r*6)
 }
 function home(x,y,z,h,paint,face){
  const unit=h/100,R=giantMushroom(x,y,z,h,paint),porch=26*unit;
  const radial=(a,r,b)=>[x+r*sin(a),y+b,z+r*cos(a)];
  const wall=(a,u,b,d)=>[x+d*sin(a)+u*cos(a),y+b,z+d*cos(a)-u*sin(a)];
  // Terracotta chimney, with a cap above the smoke vent.
  const chimney=radial(face+2.15,R*.58,h*.94);
  for(const [b,r,c] of [[0,4,0x9c4840],[10,5,oak],[12,4,0xe58b58]]){
   solid('tube',chimney[0],chimney[1]+b*unit,chimney[2],r*unit,(b?2:22)*unit,r*unit,c)
  }
  for(let i=0;i<4;i++)light(chimney[0],chimney[1]+14*unit,chimney[2],h*.1,1);
  // An arched, plank-built door and a flight of three steps.
  const board=(a,u,b,d,w,l,depth,c)=>solid('box',...wall(a,u*unit,b*unit,d*unit),
   w*unit,l*unit,depth*unit,c,0,a);
  for(let i=-5;i<=5;i++){
   const h=15+Math.sqrt(36-i*i);
   board(face,i*1.48,h/2+1,15,1.53,h,3.6,oak);
   if(Math.abs(i)<5)board(face,i*1.48,h/2+.4,16.9,1.4,h-2.5,.75,i%2?cedar:0x9f542f)
  }
  solid('rock',...wall(face,4*unit,10*unit,18*unit),unit,unit,unit,0xffc344);
  for(let i=0;i<3;i++)board(face,0,i*.5,21-i*2,17-i,4+i,4,0xc89768);
  // Glowing circular panes, recessed frames and crossbars.
  for(let k=0;k<6;k++){
   const a=face+k*PI/3;
   const frame=(t,r,d)=>wall(a,unit*r*sin(t),unit*(48+r*cos(t)),unit*d);
   for(let j=0;j<20;j++){
    const u=j*PI/10,v=u+PI/10;
    hollowQuad(frame(u,6.8,9),frame(u,6.8,15),frame(v,6.8,15),frame(v,6.8,9),oak);
    hollowQuad(frame(u,6.8,15),frame(u,5.35,15),frame(v,5.35,15),frame(v,6.8,15),cedar)
   }
   solid('tube',...radial(a,12.5*unit,h*.48),6*unit,4*unit,6*unit,oak,-PI/2,a-PI/2);
   villageGlass.push(['tube',...radial(a,14.7*unit,h*.48),5.72*unit,.38*unit,5.72*unit,0xffcf69,-PI/2,a-PI/2]);
   board(a,0,48,15.1,.7,11,.6,oak);board(a,0,48,15.1,11,.7,.6,oak);
   light(...radial(a,16*unit,h*.48),h*.153);
   if(k===3){
    board(a,0,39,14.7,9,8,1.2,oak);
    solid('rock',...wall(a,3*unit,40*unit,15.6*unit),.72*unit,.72*unit,.72*unit,0xffc344)
   }
   if(k!==0&&k!==3){
    board(a,0,19,14.4,6,9,2,oak);
    villageGlass.push(['box',...radial(a,15.6*unit,h*.19),4*unit,7*unit,.6*unit,0xffc451,0,a]);
    board(a,0,19,16,5,.8,.8,oak)
    board(a,0,14,16.5,8,2,3,cedar);
    for(let i=-1;i<=1;i++)solid('rock',...wall(a,i*2.4*unit,15.7*unit,17.6*unit),
     1.34*unit,1.15*unit,1.25*unit,i?0xfc5778:0xffb835)
   }
  }
  // Wide timber balcony with rail openings at each bridge landing.
  solid('tube',x,y+h*.335,z,porch,h*.026,porch,oak);
  solid('tube',x,y+h*.35,z,porch,h*.012,porch,cedar);
  lamp(...radial(face+ .64,18*unit,23*unit),1.9*unit);
  return {x,y:y+.356*h,z,r:porch,unit,open:[]}
 }
 function railing(p){
  const at=(a,h)=>[p.x+p.r*.95*sin(a),p.y+h*p.unit,p.z+p.r*.95*cos(a)];
  for(let i=0;i<20;i++){
   const a=i*PI/10,b=a+PI/10;
   if(p.open.some(t=>cos((a+b)/2-t)>cos(.16+6/p.r)))continue;
   beam(at(a,0),at(a,6),1.15*p.unit,1.15*p.unit,oak);
   beam(at(a,5.6),at(b,5.6),p.unit,p.unit,cedar);
   if(i%5===0)lamp(...at(a,7),1.25*p.unit)
  }
 }
 function bridge(a,b){
  const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),angle=Math.atan2(dx,dz);
  a.open.push(angle);b.open.push(angle+PI);
  const at=(t,w,h)=>{
   const l=a.r*.87+(d-.87*(a.r+b.r))*t;
   return [a.x+(l*dx+w*dz)/d,a.y+(b.y-a.y)*t-7*sin(t*PI)+h,a.z+(l*dz-w*dx)/d]
  };
  for(let i=0;i<18;i++){
   const t=i/18,u=(i+1)/18;
   beam(at(t,0,-.7),at(u,0,-.7),1.4,11,i%3?cedar:oak);
   for(const s of [-1,1]){
    const w=s*5;
    beam(at(t,w,6),at(u,w,6),.83,.83,rope);
    if(i%3===0)beam(at(t,w,-1),at(t,w,6),.95,.95,oak);
    if(i%6===3)lamp(...at(t,w,7.6),1.35)
   }
  }
  // A strand of golden lights along the outer rail, clear of the walkway.
  const w=a.x<cx?-5:5;
  for(const t of [0,1])beam(at(t,w,0),at(t,w,16),1.1,1.1,oak);
  for(let i=0;i<10;i++){
   const p=at(i/10,w,16),q=at((i+1)/10,w,16);
   beam(p,q,.36,.36,rope);
   if(i%2){
    villageGlass.push(['rock',p[0],p[1]-1,p[2],1.2,1.5,1.2,0xffdb70]);
    light(p[0],p[1]-1,p[2],9)
   }
  }
 }
 // The old toadstool at launch and its two smaller neighbours.
 for(const [x,z,h,c,a] of [[-178,-365,286,cherry,.22],[-102,-297,61,honey,.26],[-258,-315,80,plum,.45]])
  railing(home(x,26,z,h,c,a));
 const cottages=[];
 for(const s of [-1,1]){
  const row=[];
  for(const [dx,dz,h,c] of [[83,-131,s<0?148:119,s<0?cherry:plum],[151,-48,104,s<0?honey:cherry],
    [146,58,s<0?95:116,s<0?plum:rose],[81,133,82,s<0?rose:honey]]){
   const x=s*dx;
   row.push(home(cx+x,ground,cz+dz,h,c,Math.atan2(-x,-dz)));
   cottages.push([x,dz])
  }
  for(let i=1;i<row.length;i++)bridge(row[i-1],row[i]);
  row.forEach(railing)
 }
 springGarden(cottages,light,lamp)
}

function springGarden(cottages,light,lamp){
 const {x,y,z}=hollowVillage;
 const p=(a,r,h)=>[x+r*cos(a),y+h,z+r*sin(a)];
 function trail(at,count,width,h){
  const edges=[];
  for(let i=0;i<=count;i++){
   const t=i/count,[u,v]=at(t),[a,b]=at(t+.001),d=Math.hypot(a-u,b-v);
   edges.push([-1,1].map(s=>[x+u+s*width*(b-v)/d,y+h,z+v-s*width*(a-u)/d]))
  }
  for(let i=0;i<count;i++){
   const [a,b]=edges[i],[c,d]=edges[i+1];
   hollowQuad(a,b,d,c,0xe0b278)
  }
 }
 trail(t=>[70*cos(t*PI*2),70*sin(t*PI*2)],72,7,.32);
 for(const [u,v] of cottages){
  const d=Math.hypot(u,v);
  const path=t=>{
   const l=69+(d-69)*t,k=10*sin(t*PI)**2*Math.sign(u*v);
   return [(u*l-v*k)/d,(v*l+u*k)/d]
  };
  trail(path,22,5,.27);
  const [a,b]=path(.43);
  solid('tube',x+a-8*v/d,y+5,z+b+8*u/d,.68,10,.68,0x79422b);
  lamp(x+a-8*v/d,y+11,z+b+8*u/d,1.8);
  for(let i=0;i<7;i++){
   const [m,n]=path(.1+i*.075),r=2.5+cos(4*i);
   solid('rock',x+m+9*v/d,y+1,z+n-9*u/d,4,r,4,0x39844c);
   solid('rock',x+m+9*v/d,y+r+1,z+n-9*u/d,2,1.8,2,[0xff9e23,0xff6fa4,0xffedc9][i%3])
  }
 }
 // The staggered stone bank contains a turquoise pool with a luminous bloom.
 solid('tube',x,y+1,z,53,2,53,0x466f67);
 solid('tube',x,y+2,z,49,2,49,0x24bdb6);
 for(let i=0;i<36;i++){
  const a=i*PI/18;
  solid('rock',...p(a,51,2),6,3.6+sin(i*2),6,i%3?0x799181:0xa4b493);
  if(i%3===1){
   solid('tube',...p(a,39,3.2),6,.6,6,0x398e64);
   solid('rock',...p(a,39,4.4),2.7,2.5,2.7,0xff94b5)
  }
 }
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  solid('rock',...p(a,16,6),15,3,8,0x1b896f,0,-a);
  solid('rock',...p(a,14,11),14,4.5,6,i%2?0xfd6fa7:0xff92ab,.48,-a);
  solid('rock',...p(a+.26,9,16),12,4,5,0xffc2d0,.97,-a-.26);
  light(...p(a,12,21),11,0)
 }
 villageGlass.push(['rock',x,y+18,z,8,6,8,0xffda58]);
 light(x,y+23,z,46);
 for(let i=0;i<110;i++){
  const a=i*2.4;
  light(...p(a,2+i%5,22),1.3+i%3,2);
  light(...p(a,43+i%78,7+20*(1+sin(i*53))),2+i%3,3)
 }
}

function villageEffects(){
 for(const args of villageGlass)solid(...args);
 const glass=finish();glass.material=cityGlow;
 const xyz=[],data=[];
 villageSparks.forEach(([x,y,z,r,kind],i)=>{
  xyz.push(x,y,z);data.push(r,kind,i*2.39996)
 });
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('spark',new T.Float32BufferAttribute(data,3));
 const effects=new T.Points(g,new T.ShaderMaterial({
  uniforms:{time:uniforms.time,sight:uniforms.sight},transparent:true,depthWrite:false,
  vertexShader:`uniform float time;uniform vec2 sight;attribute vec3 spark;
   varying float fade,kind;
   void main(){
    vec3 p=position;float r=spark.x,seed=spark.z;
    kind=spark.y;fade=1.;
    if(kind==1.){
     float t=fract(.19*time+seed);
     p+=r*vec3(.9*t*t+.27*sin(5.*t+seed),3.7*t,.32*sin(seed+t));
     r*=1.+t;fade=.34*sin(3.14159*t);
    }else if(kind==2.){
     float t=fract(.48*time+seed);
     p.xz+=vec2(sin(seed),cos(seed))*t*24.;
     p.y+=t*((122.+21.*sin(seed))*(1.-t)-20.);
     fade=smoothstep(0.,.08,t)*(1.-smoothstep(.89,1.,t));
    }else if(kind==3.){
     p+=vec3(5.*sin(seed+time),6.*sin(seed+.8*time),4.*cos(seed+time));
     fade=.53+.47*sin(time*2.+seed);
    }
    vec4 w=modelMatrix*vec4(p,1.);
    fade*=1.-smoothstep(sight.x,sight.y,length(w.xyz-cameraPosition));
    vec4 mv=viewMatrix*w;
    gl_PointSize=clamp(740.*r/max(1.,-mv.z),1.,165.);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying float fade,kind;
   void main(){
    vec2 uv=gl_PointCoord-.5;
    float r=length(uv);
    vec3 color=vec3(1.,.71,.21);
    float alpha=.46*exp(-16.*r*r)+.37*exp(-150.*r*r);
    if(kind==1.){color=vec3(.99,.97,.9);alpha=1.-smoothstep(.12,.5,r);}
    if(kind==2.){
     color=mix(vec3(.37,.96,1.),vec3(1.),1.-smoothstep(.05,.16,length(uv+.11)));
     alpha=1.-smoothstep(.3,.49,r);
    }
    if(kind==3.){color=vec3(1.,.97,.5);alpha=exp(-10.*r*r);}
    gl_FragColor=vec4(color,alpha*fade);
   }`
 }));
 return [glass,effects]
}

function hollowGround(x,h,z){
 // Periodic patches of light and cool pockets of shade under the giant caps.
 const a=x*PI/1200,b=z*PI/1200;
 const light=.5+.24*sin(9*a+2*sin(8*b))+.17*cos(14*b-7*a)+.09*cos(29*a+13*b);
 const c=C(worlds[5][6]).lerp(C(worlds[5][5]),light);
 c.lerp(C(0xb1cb60),.54*smooth((light-.57)/.39));
 c.lerp(C(0x367257),.44*smooth((20-h)/14));
 let shade=0;
 for(const [u,v,r] of giants){
  const d=Math.hypot(wrap(x-u-r*.23),wrap(z-v+r*.19));
  shade=max(shade,.48*smooth(1-d/(r*.64)))
 }
 const dx=max(0,Math.abs(x-snailLog.x-18)-snailLog.half);
 shade=max(shade,.64*smooth(1-Math.hypot(dx,z-snailLog.z+25)/150));
 const village=Math.hypot(x-hollowVillage.x,z-hollowVillage.z);
 if(village<204)shade=max(shade,.29*smooth(1-Math.abs(village-150)/57));
 const [fx,fz]=landscape.sites[3];
 if(Math.abs(z-fz)<215)for(const s of [-1,1]){
  const edge=Math.hypot((x-fx-92*s)/66,(z-fz)/195);
  shade=max(shade,.35*smooth(1-edge))
 }
 return c.lerp(C(worlds[5][7]),smooth((9-h)/6)).multiplyScalar(1-shade)
}

// Sample the same splintered end profiles for both the mesh and the tunnel.
function logEnd(i,side){
 const a=i*2*PI/snailLog.sides;
 return side*(snailLog.half+9*sin(7*a+side)+5*cos(13*a-2*side)+13*cos(3*a+side))
}
function barkRadius(x,a){
 const knots=sin(9*a+x*.027)*3+cos(15*a-x*.012)*2.4+sin(4*a+x*.018)*3;
 return 93+knots*smooth(Math.abs(sin(a))*2.8)
}
function eyeLean(side){
 return -.22+.12*sin(age*.83+side*.56)+.04*sin(age*1.7)
}
function eyeSpread(side){
 return side*(.19+.07*cos(age*.73+side))
}
function hitsSnailLog(){
 const x=wrap(pos.x-snailLog.x),y=pos.y-snailLog.y,z=wrap(pos.z-snailLog.z);
 if(Math.abs(x)>254||Math.abs(z)>112)return false;
 const r=Math.hypot(y,z);
 if(r<103&&r>53){
  const a=Math.atan2(z,y),u=a*snailLog.sides/(2*PI),i=Math.floor(u),f=u-i;
  const rim=s=>logEnd(i,s)*(1-f)+logEnd(i+1,s)*f;
  if(x>=rim(-1)-.5&&x<=rim(1)+.5&&r<barkRadius(x,a)+1)return true
 }
 if(y<154||y>244)return false;
 for(const s of [-1,1]){
  const a=eyeLean(s),b=eyeSpread(s);
  const p=V(x-98,y-166,z-14*s).applyEuler(new T.Euler(-b,0,-a,'XZY'));
  if(Math.hypot(p.x,p.y-48,p.z)<13.3||
   p.y>0&&p.y<48&&Math.hypot(p.x,p.z)<4.4)return true
 }
 return false
}

function fallenLog(){
 const {x:cx,y:cy,z:cz,sides}=snailLog;
 const part=(type,x,y,z,...args)=>solid(type,cx+x,cy+y,cz+z,...args);
 function panel(a,b,c,d,color){
  const tint=C(color);
  for(const p of [a,b,c,a,c,d])point(cx+p[0],cy+p[1],cz+p[2],tint)
 }
 function ring(i,t,depth){
  const a=i*2*PI/sides;
  const x=logEnd(i,-1)*(1-t)+logEnd(i,1)*t;
  const r=54+(barkRadius(x,a)-54)*depth;
  return [x,r*cos(a),r*sin(a)]
 }
 const browns=[0x583529,0x815037,0x70422e,0x9b6041,0x643928];
 for(let i=0;i<sides;i++){
  const a=(i+.5)*2*PI/sides;
  for(let j=0;j<24;j++){
   const t=j/24,u=(j+1)/24;
   const moss=cos(a)+.17*sin(4*a+j*.65)+.13*sin(i*4.52-j*.41);
   const bark=moss>.76?(moss>.97?0x8ebd48:0x598934):browns[(i*7+Math.floor(j/7+i*.37))%5];
   panel(ring(i,t,1),ring(i+1,t,1),ring(i+1,u,1),ring(i,u,1),bark);
   const inner=C(browns[(i+Math.floor(j/9))%5]).multiplyScalar(.42+.56*Math.abs(t*2-1));
   panel(ring(i,t,0),ring(i,u,0),ring(i+1,u,0),ring(i+1,t,0),inner)
  }
  for(const end of [0,1]){
   const colors=[0x663821,0xd89655,0xb16a3b,0xe7aa66,0xca864c,0xe7ab6b,0x78432c];
   for(let k=0;k<7;k++){
    const t=k/7,u=(k+1)/7;
    panel(ring(i,end,t),ring(i+1,end,t),ring(i+1,end,u),ring(i,end,u),
     i%11===3&&k>2?0x593624:colors[k])
   }
  }
 }
 // Broken limbs, exposed pale wood, and loose scales of bark.
 for(const [x,s,length] of [[-157,1,68],[149,-1,80],[189,1,34],[-105,-1,48]]){
  const a=-.64*s,b=-1.22;
  const limb=(d,r,h,c)=>part('tube',x-d*sin(a)*cos(b),62+d*cos(a),s*56+d*sin(a)*sin(b),r,h,r,c,a,b);
  limb(length/2,16,length,0x673a28);
  limb(length,13,2,0xdf9b56);
  limb(length+1,8,2,0xa56738)
 }
 for(let i=0;i<140;i++){
  const x=196*sin(17*i),a=cos(i*1.13)*1.84;
  if(Math.abs(a)<.38)continue;
  const r=barkRadius(x,a)-1,moss=cos(a)>.64;
  part('rock',x,r*cos(a),r*sin(a),12+8*cos(i),moss?6:4,7,moss?0x75a83f:browns[i%5],.08*sin(i))
  if(moss&&i%3===0)for(let k=-1;k<=1;k++){
   part('rock',x+5*k,r*cos(a)+6,r*sin(a),3.2,5+2*cos(i+k),3,k?0x62942f:0xabc949,k*.38)
  }
 }
 // Layered bracket fungi, with the pale pore surface below the coloured cap.
 function bracket(x,y,z,r,side,inside){
  const palette=inside?[0xffd479,0xec8b45,0xb54e33]:[0xffe3a0,0xe88436,0xad4725];
  for(let k=0;k<3;k++){
   const w=r*(1-.18*k);
   part('rock',x,y+r*.115*k,z-side*r*.1*k,w,r*.17,w*.79,palette[k])
  }
 }
 for(const s of [-1,1]){
  for(const [x,y,r] of [[-191,17,23],[-171,-2,18],[-196,-18,15],[-81,26,14],[45,36,21],[67,18,15],[144,-7,25],[171,-23,16]]){
   const a=y+6*sin(x*s);
   bracket(x*s,a,s*Math.sqrt(93**2-a*a),r,s,false)
   bracket(x*s-r*.6,a+10,s*Math.sqrt(93**2-(a+10)**2),r*.53,s,false)
  }
  for(const [x,y,r] of [[-195,-6,17],[-171,-20,11],[-99,18,13],[19,-16,15],[115,6,16],[143,-5,11],[194,19,13]]){
   bracket(x*s,y,s*Math.sqrt(54**2-y*y),r,-s,true)
   bracket(x*s+r*.8,y-6,s*Math.sqrt(54**2-(y-6)**2),r*.56,-s,true)
  }
 }
 snailBody(part,panel)
}

function snailBody(part,panel){
 const {x:cx,y:cy,z:cz}=snailLog;
 // The foot flattens against the bark, tapering into a long trailing point.
 const foot=[[-122,94,2,1],[-108,97,13,5],[-80,102,26,11],[-30,108,36,18],
  [22,109,36,20],[58,111,33,22],[79,118,29,28],[97,126,22,29],[111,138,8,13]];
 const footEdge=([x,y,w,h],i)=>{
  const a=i*PI/10;
  return [x,y+cos(a)*h,w*sin(a)]
 };
 for(let j=1;j<foot.length;j++){
  const a=foot[j-1],b=foot[j];
  for(let i=0;i<20;i++){
   const stripe=min(i,19-i);
   panel(footEdge(a,i),footEdge(a,i+1),footEdge(b,i+1),footEdge(b,i),
    stripe>=6?0xbce68f:stripe===5?0x5bc597:0x259f8b)
  }
  obstacles.push({type:'box',x:cx+(a[0]+b[0])/2,y:cy+(a[1]+b[1])/2,z:cz,
   w:(b[0]-a[0])/2,h:(a[3]+b[3])/2,d:(a[2]+b[2])/2,rz:0,ry:0})
 }
 part('rock',85,137,0,29,37,27,0x37b59a,-.38);
 part('rock',99,154,0,32,26,31,0x67d3a3);
 for(const s of [-1,1]){
  part('rock',116,150,s*21,7,4,4,0xff9c7b);
  part('tube',126,145,s*12,2.3,22,2.3,0x38ae8c,-1.86);
  part('rock',137,142,s*12,3,3,3,0x6ed8ae);
  for(let i=0;i<8;i++)part('rock',-75+19*i,110+3*sin(i*4),s*(i===0?25:i>6?31:34),4,3,2,0x95e9a9)
 }
 for(let i=-5;i<=5;i++)part('rock',126-.18*i*i,146+.14*i*i,i*2,1.8,1.3,1.8,0x23505a);
 // Two mirrored whorls on an amber shell. A shallow helical groove gives
 // the cream spiral a rounded lip visible even from a grazing angle.
 for(const s of [-1,1]){
  let previous;
  for(let j=0;j<=56;j++){
   const b=j*PI/112,r=sin(b),ring=[];
   for(let i=0;i<=80;i++){
    const a=i*PI/40,phase=16*r-a;
    const ridge=cos(phase),fade=smooth(r*9);
    const h=1+.044*ridge*fade*smooth((1-r)*9);
    const color=C(0x913421).lerp(C(0xf47a32),.51+.34*sin(phase)+.09*sin(6*a+r*7));
    color.lerp(C(0xffaa41),fade*smooth((ridge-.61)/.21));
    color.lerp(C(0xffdf87),fade*smooth((ridge-.83)/.15));
    ring.push([cx-12+80*r*cos(a)*h,cy+186+76*r*sin(a)*h,cz+58*cos(b)*h*s,color]);
    if(i&&previous)for(const p of [previous[i-1],previous[i],ring[i],previous[i-1],ring[i],ring[i-1]])point(...p)
   }
   previous=ring
  }
 }
 obstacles.push({type:'rock',x:cx-12,y:cy+186,z:cz,w:84,h:80,d:61,rz:0,ry:0})
}

function moveSnailEye(mesh){
 const s=mesh.userData.side;
 mesh.rotation.set(eyeSpread(s),0,eyeLean(s),'ZXY');
 const blink=smooth((cos(age*1.13)-.993)/.007);
 mesh.children[0].scale.y=1-.93*blink
}

function snailDetails(){
 const {x,y,z}=snailLog,details=[];
 for(const s of [-1,1]){
  solid('tower',0,23,0,4.8,47,4.8,0x269681);
  const eye=finish();eye.name='snailEye';eye.userData.side=s;
  eye.position.set(x+98,y+166,z+s*14);
  solid('rock',0,0,0,13,14,13,0xfff7dc);
  solid('rock',8,1,s*6,8,10,8,0x214757);
  solid('rock',10,1,s*8,6.8,8,6.8,0x221e39);
  solid('rock',14,5,s*10,2.7,2.7,2.7,0xffffff);
  const pupil=finish();pupil.position.y=48;eye.add(pupil);
  moveSnailEye(eye);details.push(eye)
 }
 // Iridescent highlights run down the damp track behind the snail.
 const path=[],uv=[];
 for(let i=0;i<=44;i++){
  const t=i/44,l=-205+131*t;
  for(const side of [-1,1]){
   const q=side*(9+6*t+1.7*sin(19*t))+4*sin(t*7);
   path.push(x+l,y+Math.sqrt(93**2-q*q)+.95,z+q);
   uv.push(t,side)
  }
 }
 const g=new T.BufferGeometry(),indices=[];
 for(let i=0;i<88;i+=2)indices.push(i,i+1,i+2,i+1,i+3,i+2);
 g.setAttribute('position',new T.Float32BufferAttribute(path,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);
 const trail=new T.Mesh(g,new T.ShaderMaterial({
  uniforms:{time:uniforms.time,sight:uniforms.sight},side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:`uniform vec2 sight;varying vec2 v;varying float fade;
   void main(){
    v=uv;vec4 p=modelMatrix*vec4(position,1.);
    fade=1.-smoothstep(sight.x,sight.y,length(p.xyz-cameraPosition));
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`uniform float time;varying vec2 v;varying float fade;
   void main(){
    float shine=pow(.5+.5*sin(25.*v.x+3.*v.y+time*1.9),9.);
    float edge=smoothstep(.73,.94,abs(v.y));
    gl_FragColor=vec4(mix(vec3(.18,.81,.66),vec3(1.,.98,.74),shine+edge*.32),
     fade*(.42+.3*shine+.2*edge)*smoothstep(0.,.12,v.x));
    #include <colorspace_fragment>
   }`
 }));
 trail.name='snailTrail';details.push(trail);
 return details
}
// Each plant owns one timer shared across the repeating landscape tiles.
const dandelions=[],seedLifetime=24,dandelionReset=120;
let seedPose,seedAxis,seedFacing,leafContact;
function dandelionGrove(){
 seedPose=new T.Object3D();seedAxis=V(0,1,0);seedFacing=V();leafContact=V();
 dandelions.length=0;
 const [cx,cz]=landscape.sites[4];
 const heights=[236,304,214,277,185,264,335];
 const heads=[];
 // A single parachute, pointing along local +Y. The golden fruit hangs below
 // the white tufts, which fan out from a fine central stalk.
 solid('rock',0,-19,0,1.15,4,1.15,0xc38332);
 solid('tube',0,-9,0,.34,18,.34,0xffedb0);
 solid('rock',0,.75,0,4.9,2.2,4.9,0xfffbea);
 for(let j=0;j<12;j++){
  const a=j*PI/6,r=j%2?7.6:6.6;
  const tip=t=>[r*sin(t),3.6+sin(j*7),r*cos(t)];
  const tint=C(j%3?0xfffcec:0xffedc3);
  for(const p of [[0,0,0],tip(a-.092),tip(a+.092),[0,1.6,0],tip(a),[0,-.55,0]])point(...p,tint)
 }
 const tuft=finish().geometry;
 for(const [k,y] of heights.entries()){
  const a=k*2*PI/7,x=cx+90*cos(a),z=cz+90*sin(a),base=terrain(x,z);
  const plant={x,y,z,base,leaves:[],elapsed:dandelionReset,touching:false};
  dandelions.push(plant);
  solid('tower',x,(base+y)/2-1,z,4.3,y-base+2,4.3,0x82a83a);
  solid('rock',x,y,z,12,11,12,0xffc74f);
  for(let j=0;j<9;j++){
   const angle=a+j*2*PI/9;
   solid('rock',x+7*sin(angle),y-7,z+7*cos(angle),3,9,3,0x729d30,-.68,angle-PI/2);
   dandelionLeaf(plant,angle,27+9*cos(j*2.3+k),11+7*sin(j*4.1+k),j)
  }
  const head=new T.InstancedMesh(tuft,mat,96);
  head.position.set(x,y,z);head.name='dandelion';head.userData.index=k;
  head.instanceMatrix.setUsage(T.DynamicDrawUsage);
  updateDandelion(head);
  heads.push(head)
 }
 return [finish(),...heads]
}
function dandelionLeaf(plant,a,length,lift,index){
 const {x,z,base}=plant;
 // Backward-pointing lobes on both sides of a folded central vein.
 function at(t,w){
  const u=x+length*t*sin(a)+w*cos(a),v=z+length*t*cos(a)-w*sin(a);
  return [u,max(base,terrain(u,v))+.4+lift*t+5*sin(PI*t)-Math.abs(w)*.25,v]
 }
 for(const s of [-1,1]){
  const green=C((s>0)!==(index%2===0)?0x60a633:0x88bf32);
  let previous=at(0,0),mid=previous;
  for(const [t,w] of [[.18,.06],[.19,.18],[.38,.08],[.34,.24],[.59,.09],[.56,.21],[.76,.09],[.74,.16],[1,0]]){
   const edge=at(t,w*length*s),next=at(t+w*.44,0);
   for(const tri of [[mid,previous,edge],[mid,edge,next]]){
    if(tri[0]===tri[1])continue;
    plant.leaves.push(new T.Triangle(...tri.map(p=>V(...p))));
    for(const p of tri)point(...p,green)
   }
   previous=edge;mid=next
  }
 }
}
function brushDandelions(dt){
 for(const plant of dandelions){
  const {x,y,z,base}=plant,dx=pos.x-x,dz=pos.z-z,r2=dx*dx+dz*dz;
  plant.elapsed=min(dandelionReset,plant.elapsed+dt);
  const contact=r2+(pos.y-y)**2<42**2||
   (r2<6**2&&pos.y>=base&&pos.y<y)||
   (r2<40**2&&pos.y<base+28&&plant.leaves.some(tri=>
    tri.closestPointToPoint(pos,leafContact).distanceToSquared(pos)<2.5**2));
  if(contact&&!plant.touching&&plant.elapsed===dandelionReset)plant.elapsed=0;
  plant.touching=contact
 }
}
function updateDandelion(head){
 const {index}=head.userData,t=dandelions[index].elapsed;
 // Render the dispersed seeds only until they fade. The crown fills back
 // in during the last few seconds of the cooldown.
 const drifting=t<seedLifetime;
 head.visible=drifting||t>dandelionReset-4;
 if(!head.visible||head.userData.frame===t)return;
 head.userData.frame=t;
 const open=drifting?1:smooth((t-dandelionReset+4)/4);
 const turn=drifting?smooth(t/2):0;
 for(let i=0;i<head.count;i++){
  const v=1-2*(i+.5)/head.count,r=Math.sqrt(1-v*v),a=i*2.399963+index;
  const u=r*cos(a),w=r*sin(a),n=sin(i*43+index),phase=i*17+index;
  const distance=11+open*(23+2*n);
  seedPose.position.set(u,v,w).multiplyScalar(distance);
  seedFacing.set(u,v,w);
  let scale=open;
  if(drifting){
   const burst=(1-exp(-2.4*t))*(31+14*n);
   const sway=sin(phase+t*1.7),breeze=1-exp(-t);
   seedPose.position.addScaledVector(seedFacing,burst);
   seedPose.position.x+=t*(5+2*sin(phase))+breeze*6*sway;
   seedPose.position.y+=t*(3+2*cos(phase))-t*t*.095+breeze*4*sin(a+t);
   seedPose.position.z+=t*(1.7+2*n)+breeze*5*cos(a+t*.7);
   seedFacing.lerp(leafContact.set(.22*sway,1,.25*cos(a+t)),turn).normalize();
   scale=1-.32*turn-.68*smooth((t-15-3*n)/(9-3*n))
  }
  seedPose.quaternion.setFromUnitVectors(seedAxis,seedFacing);
  seedPose.scale.setScalar(scale);
  seedPose.updateMatrix();head.setMatrixAt(i,seedPose.matrix)
 }
 head.instanceMatrix.needsUpdate=true;
 head.boundingSphere=new T.Sphere(V(),drifting?46+48*(1-exp(-2.4*t))+t*10:46)
}

// Three pairs of giant fern fronds meet above a clear flight lane.
function fernArches(){
 const [cx,cz,,floor]=landscape.sites[3],sides=[-1,1];
 function stalk(a,b,r,color){
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
  solid('tube',(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,a.distanceTo(b)+.5,r,
   color,Math.atan2(-Math.hypot(dx,dz),dy),Math.atan2(-dz,dx))
 }
 // A folded leaf blade with a raised central vein.
 function blade(p,dir,across,width,color){
  const at=(t,w,h)=>p.clone().addScaledVector(dir,t).addScaledVector(across,w*width)
   .addScaledVector(up,h*width).toArray();
  let last;
  for(const [t,w,h] of [[0,.04,0],[.24,.91,.4],[.59,1,.63],[.82,.6,.55],[1,0,.16]]){
   const row=[at(t,-w,h),at(t,0,h+.27*w),at(t,w,h)];
   if(last)for(let i=0;i<2;i++)hollowQuad(last[i],last[i+1],row[i+1],row[i],color[i]);
   last=row
  }
 }
 const up=V(0,1,0);
 const greens=[[0x176e50,0x23905a],[0x26974e,0x5fba42],[0x78bd34,0xacd941]];
 for(let k=-1;k<=1;k++){
  const x=cx+14*k,z=cz+98*k,h=k===0?146:115+6*k;
  for(const s of sides){
   const at=a=>V(x+s*77*cos(a),floor+h*sin(a),z+8*s*sin(2*a));
   for(let j=0;j<20;j++){
    const a=j*PI/40,b=(j+1)*PI/40;
    stalk(at(a),at(b),5.5-j*.13,j<13?0x19764a:0x529f36);
    if(j<2)continue;
    const tangent=at(b).sub(at(a)).normalize(),out=V(s*cos(a),sin(a),0);
    const length=17+22*sin(PI*j/21);
    for(const side of sides){
     const p=at(a+.025*side),dir=out.clone().multiplyScalar(length*.66)
      .addScaledVector(tangent,length*.57);
     dir.z+=side*length*.73;
     const across=V().crossVectors(dir,out).normalize();
     blade(p,dir,across,length*.144,greens[Math.floor(j/7)]);
    }
   }
  }
 }
 // Pale chevrons follow the creases of three heart-shaped leaflets.
 function clover(x,z,h,r,angle){
  const y=terrain(x,z),hub=V(x+7*cos(angle),y+h,z+7*sin(angle));
  stalk(V(x,y-2,z),hub,1.3+r*.04,0x54932b);
  for(let j=0;j<3;j++){
   const a=angle+j*PI*2/3,dir=V(cos(a),.27+.23*sin(a*3+2*j),sin(a));
   const edge=V(-sin(a),0,cos(a));
   const at=(t,w)=>hub.clone().addScaledVector(dir,t*r).addScaledVector(edge,w*r)
    .addScaledVector(up,r*(.27*Math.abs(w)+.1*sin(PI*t))).toArray();
   for(const side of sides){
    let last;
    for(const [t,u,w] of [[0,0,0],[.24,.22,.29],[.6,.41,.44],[.69,.51,.47],
      [.8,.72,.46],[.87,.92,.37],[.91,1,.19],[.91,.91,0]]){
     const row=[at(t,0),at(u,w*side)];
     if(last)hollowQuad(last[0],last[1],row[1],row[0],
      t===.69?0xbadf72:side<0?0x378e40:0x5cb840);
     last=row
    }
   }
  }
 }
 for(const s of sides){
  for(const [i,[d,v,h,r]] of [[115,-112,57,35],[126,-47,113,42],[104,-17,44,28],
   [129,29,76,38],[113,94,99,41],[82,135,45,27],[66,-144,32,24]].entries()){
   clover(cx+s*d,cz+s*v,h,r,i*2.4+s)
  }
  for(const [i,v] of [-144,-126,-57,-41,39,55,131,148].entries()){
   const x=cx+s*(i%2?67:98),z=cz+v,y=terrain(x,z);
   for(let j=0;j<7;j++){
    const a=j*2.4+i;
    blade(V(x,y,z),V(21*cos(a),12+8*sin(a*3),21*sin(a)),V(-sin(a),0,cos(a)),5,greens[j%2])
   }
   // Each flower is a ball of tiny pink florets with pale tips.
   const h=30+19*(1+sin(i*4+s)),r=8+i%4;
   stalk(V(x,y-1,z),V(x,y+h,z),1.4,0x539335);
   solid('rock',x,y+h,z,r,r,r,0xd74579);
   for(let j=0;j<27;j++){
    const t=j*2.4,v=(j+.5)/15-.8,d=r*Math.sqrt(1-v*v);
    solid('rock',x+d*cos(t),y+h+r*v,z+d*sin(t),r*.29,r*.48,r*.29,
     v>.65?0xffe5d5:v>0?0xff98b2:0xe7598b,-Math.acos(v),-t)
   }
  }
  // Low flowering cushions soften the transition from the tall stems to the moss.
  for(let i=0;i<32;i++){
   const x=cx+s*(79+28*sin(i*7+s)),z=cz-148+i*9.5,y=terrain(x,z);
   solid('rock',x,y,z,9,5,8,i%2?0x35833c:0x65a234);
   for(let j=-1;j<=1;j++)solid('rock',x+j*4,y+5,z+3*sin(i+j),2.3,2.5,2.3,
    i%3?0xffcc41:0xfff4cc)
  }
 }
}
