const fs=require('fs');
let s=fs.readFileSync('flight.js','utf8');
function section(from,to,replacement){
 let a=s.indexOf(from),b=s.indexOf(to,a);if(a<0||b<0)throw Error(from);s=s.slice(0,a)+replacement+s.slice(b)
}
section(' vec2 road=', ' col=mix(col,horizon',`
 float glint=pow(max(0.,dot(reflect(d,vec3(0,1,0)),sun)),180.);
 col=vec3(.006,.023,.065)+vec3(.012,.039,.061)*(.5+.24*f);
 col+=vec3(.42,.62,.93)*glint*(.34+smoothstep(.1,2.7,s));
 float streak=sin(p.x*.18+sin(p.z*.5)*.8+time*.45)+sin(p.x*.065);
 col+=vec3(1.,.34,.035)*smoothstep(.5,1.9,streak)*exp(-abs(p.z-305.)*.011)*exp(-abs(p.x)*.005)*smoothstep(-.8,2.4,s);
 }
`);
section('function city(){',' let g=new T.BufferGeometry();g.setAttribute',`
function island(x,z){
 let a=Math.atan2(z,x),r=Math.hypot(x/470,z/365)+.049*sin(5*a)+.028*cos(9*a)+.018*sin(x*.056+z*.024);
 let ridge=exp(-((x+302)**2+(z+115)**2)/10900)*87+exp(-((x-244)**2+(z+209)**2)/9200)*64;
 return min(8+ridge*min(1,max(0,(r-.55)*6)),(1-r)*113)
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
 for(let i=-600;i<=600;i+=6){
 let row=[];grid.push(row);
 for(let j=-600;j<=600;j+=6)row.push([i,island(i,j),j])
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
 if(y<6||Math.abs(x)<278&&Math.abs(z)<192||Math.abs(x+149)<67&&z>190)continue;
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
 mesh.add(finish());
`);
s=s.replace(' if(level===3)return 0;',' if(level===3&&(Math.abs(x)>=600||Math.abs(z)>=600))return 0;')
.replace('let u=(wrap(x)+1200)/12,v=(wrap(z)+1200)/12;', 'let u=level===3?100+x/6:(wrap(x)+1200)/12,v=level===3?100+z/6:(wrap(z)+1200)/12;')
.replace('const size=2400,wrap=x=>x-size','const size=2400,wrap=x=>level===3?x:x-size')
.replace('let m=land.clone();','if(level===3&&(a||b))continue;let m=land.clone();')
.replace('level===3?126:level===2?154:124,0','level===3?154:level===2?154:124,level===3?638:0')
.replace('scene.fog.near=310','scene.fog.near=505')
.replace('0x685374','0x49416b')
.replace('if(t.visible)t.geometry.setDrawRange(0,pos.y>810&&level===3?t.geometry.userData.high:Infinity)','')
.replace('speed=26','speed=22').replace('authority-.062','authority-.144').replace('.00117*speed*speed','.00305*speed*speed').replace('force*36','force*24').replace('speed/52','speed/42').replace('force*48','force*61')
.replace('let target=stalled','let target=stalled')
.replace('0x060d28','0x040c29')
.replace('level===3?.58','level===3?.88')
.replace('6200./max','9200./max')
.replace('scene.fog.far=1080','scene.fog.far=(level===3?1560:1080)')
.replace('240.,1080.+','mix(240.,505.,night),1080.+night*480.+')
.replace('200.,1070.+','505.,1560.+');
fs.writeFileSync('flight.js',s);
