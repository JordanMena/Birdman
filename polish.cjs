const fs=require('fs');let s=fs.readFileSync('flight.js','utf8');
s=s.replace('if(level===2)observatory(x,y,z);',`if(level===2){if(x===100)observatory(x,y,z);else cottage(x,y,z,red)}`)
.replace('if(level===2)continue;\n let fabric', 'if(level===2)continue;\n let fabric')
.replace('r*.89,r*.06,r*.89','r*.975,r*.07,r*.975')
.replace('x,level===3','x,level===3')
.replace('level===3?185:level===2?154','level===3?144:level===2?135')
.replace('level===3?638','level===3?677')
.replace('hills.splice(1,2,[-330','hills.splice(1,2,[-330')
.replace('for(let j=0;j<1950;j++){',`if(level===2){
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
 for(let j=0;j<1950;j++){`)
.replace('let mills=[];', 'const cable=x=>108+23*(x/188)**2;\nlet mills=[];')
.replace('for(let coords of mills){',`if(level===2){
 for(let sign of [-1,1]){
 solid('box',0,-4,0,.95,9,.95,0x263854);
 solid('box',0,-14,0,16,13,10,0xdd3b27);
 solid('box',0,-11,0,16.4,6,10.4,0x284e68);
 for(let x of [-6,0,6])solid('box',x,-11,0,.66,7,10.6,0xffdfad);
 solid('box',0,-7,0,17,1.6,11,0xfff7df);
 let cabin=finish();cabin.name='cabin';cabin.position.z=-254+sign*8;land.add(cabin)
 }}
 for(let coords of mills){`)
.replace("for(let c of t.children)if(c.name==='mill')c.rotation.z=-age*.51;",`for(let c of t.children){
 if(c.name==='mill')c.rotation.z=-age*.51;
 if(c.name==='cabin'){
 let x=173*sin(age*.092+.62)*Math.sign(c.position.z+254);
 c.position.set(x,cable(x),c.position.z)
 }
 }`)
.replace('if(pos.y<=terrain(pos.x,pos.z)+.55)return true;',`if(pos.y<=terrain(pos.x,pos.z)+.55)return true;
 if(level===2)for(let c of tiles[4].children){
 if(c.name==='cabin'&&Math.abs(wrap(pos.x-c.position.x))<8.4&&Math.abs(wrap(pos.z-c.position.z))<5.7&&Math.abs(pos.y-c.position.y+14)<7)return true
 }`)
.replace('let y=pos.y-o.y;',`let y=pos.y-o.y;
 if(o.type==='box'&&o.rz){
 let z=wrap(pos.z-o.z);
 if(Math.abs(z)>o.d+.4)continue;
 let x=wrap(pos.x-o.x);
 if(Math.abs(x*cos(o.rz)+y*sin(o.rz))<o.w+.4&&Math.abs(y*cos(o.rz)-x*sin(o.rz))<o.h+.4)return true;
 continue
 }`)
.replace('let rate=0',`// Banking gulls over the open water.
const flock=new T.Group();scene.add(flock);
for(let j=0;j<9;j++){
 for(let k of [-1,1]){
 let a=C(0xfff8df),b=C(0x345269);
 point(0,0,-.52,a);point(k*1.44,.55,.14,a);point(0,0,.52,a);
 point(k*1.44,.55,.14,b);point(k*2.41,.24,.57,b);point(k*1.04,.33,.28,b)
 }
 let gull=finish();flock.add(gull)
}
let rate=0`)
.replace('sky.position.copy(camera.position);',`flock.visible=level===0||level===2;
 if(flock.visible)flock.children.forEach((g,j)=>{
 let a=age*.117+j*.096;
 g.position.set(68*sin(a)-27,95+8*sin(a*2)+j%3*3,-155+53*cos(a)-j*5);
 g.rotation.set(.02,-PI/2+a,-.24+.18*sin(age*1.2+j),'YXZ')
 });
 sky.position.copy(camera.position);`)
.replace('if(level===2){\n // A paired','if(level===2){\n // A paired')
.replace('let x=sign*188,z=-254;', 'let x=sign*188,z=-254;')
.replace('t.visible=Math.hypot(dx,dz)<scene.fog.far+88;',`t.visible=Math.hypot(dx,dz)<scene.fog.far+88;
 if(level!==3)t.geometry.setDrawRange(0,pos.y>850?t.geometry.userData.high:Infinity);`)
.replace('let highCount=0','let highCount=0')
.replace('level===3?1560:1080','level===3?1560:1080');
fs.writeFileSync('flight.js',s)
