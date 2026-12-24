const fs=require('fs');let s=fs.readFileSync('flight.js','utf8');
s=s.replace('function city(){',`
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
function city(){`)
.replace('return min(8+ridge','return min(8+ridge*1.35')
.replace('(1-r)*113','(1-r)*258')
.replace('let h=18+random()', 'let h=18+random()')
.replace('level===3?154:level===2','level===3?185:level===2')
.replace('let tilt=crash?-.24:pitch;', 'let tilt=crash?-.24:pitch;')
.replace('distance)+.17;', 'distance)+.17;')
.replace('obstacles=[];recording=true;', 'obstacles=[];mills=[];recording=true;')
.replace('for(let j=0;j<3600;j++)','for(let j=0;j<1950;j++)')
.replace(`if(level===1){solid('rock',x,y,z,r,r*1.5,r,rock);continue}
 solid('cone',x,y+r*.61,z,r*.53,r*2,r*.53,random()<.5?0x216454:0x388160);
 if(level===2)solid('cone',x,y+r,z,r*.43,r*1.45,r*.43,grass)`,`if(level===1){
 if(j%4===0){
 solid('tube',x,y+r*.55,z,r*.145,r*1.88,r*.145,0x357659);
 for(let side of [-1,1]){
 solid('box',x+side*r*.24,y+r*.49,z,r*.53,r*.19,r*.19,0x347453);
 solid('tube',x+side*r*.48,y+r*.72,z,r*.108,r*(side===1?.81:.58),r*.108,0x519164)
 }
 }else solid('rock',x,y,z,r,r*.7,r,rock);continue}
 tree(x,y,z,r,level===2||y>62||j%3===0)`)
.replace('for(let k=0;k<6;k++)solid(\'rock\',x+39*k,y+random()*21,z+random()*42,65,17+random()*30,46,cloud)',`for(let k=0;k<6;k++)solid('rock',x+32*k,y+random()*12,z+random()*42,61,12+sin(k*PI/5)*(16+random()*36),46,cloud)`)
.replace('for(let [x,z] of [[100,-132],[-200,-277]', 'for(let [x,z] of [[100,-132],[-181,-277],[45,-575]')
.replace('if(level===1){\n for(let k=-1;',`if(level===1){
 if(x===-181||x===390){spire(x,y,z);continue}
 for(let k=-1;`)
.replace('solid(\'rock\',x,y+70,z,39,11,13,grass);continue',`solid('rock',x,y+70,z,39,11,13,grass);
 solid('rock',x,y+65,z,41,7,14,rock);
 for(let side of [-1,1])for(let k=0;k<3;k++)
 solid('tower',x+side*(31-k*5),y+8+k*21,z,20-k*2,7,18-k,0xf4a258,side*.21);
 continue`)
.replace(`solid('tower',x,y+11,z,8,47,8,white);`,`if(level===2)observatory(x,y,z);
 else if(x<0||x===45)windmill(x,y,z);
 else{
 solid('tower',x,y+11,z,8,47,8,white);`)
.replace(`solid('cone',x,y+45,z,8,7,8,red);`,`solid('cone',x,y+45,z,8,7,8,red);
 for(let n=0;n<10;n++){
 let a=n*PI/5;
 solid('box',x+5*sin(a),y+39,z+5*cos(a),.5,7,.5,0x233c52);
 solid('box',x+7*sin(a),y+37,z+7*cos(a),.32,3,.32,0x233c52)
 }
 for(let n=0;n<3;n++)solid('box',x,y+6+n*6,z+7.45-n*.43,1.8,3,.6,0x183d5a);
 }`)
.replace(`solid('box',a,h-1,b,11,16,12,white);solid('cone',a,h+10,b,10,7,10,red)`,`cottage(a,h,b,red)`)
.replace('let a=x-26-k*14','let a=x-(level===2?34:26)-k*17')
.replace('if(terrain(x,z)>0)continue;', 'if(terrain(x,z)>0||level===1)continue;')
.replace('solid(\'rock\',x,y,z,r,r*1.15,r,0xe95837);',`if(level===2)continue;
 let fabric=x>0?0x308e9b:0xe95837;
 solid('rock',x,y,z,r,r*1.15,r,fabric);`)
.replace('r*.73,0xe95837,PI);',`r*.73,fabric,PI);
 for(let side of [-1,1]){
 solid('box',x+side*.14*r,y-1.37*r,z,.23,.33*r,.23,0x52362a);
 solid('tube',x,y+side*r*.39,z,r*.89,r*.06,r*.89,0xffefce)
 }`)
.replace('land=finish();}',`land=finish();
 recording=false;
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
 }`)
.replace('t.visible=Math.hypot',`for(let c of t.children)if(c.name==='mill')c.rotation.z=-age*.51;
 t.visible=Math.hypot`)
.replace('if(e.code===\'KeyC\')first=!first;',`if(e.code==='KeyC')first=!first;
 if(e.code==='KeyR'){reset();keys={}}`)
.replace('if(tap(0))queued=true','if(tap(0))queued=true; if(tap(8))reset()')
.replace('<b>Y</b> Camera','<b>View</b> Restart <b>Y</b> Camera').replace('Shift &nbsp; Brake','Shift &nbsp; Brake <b>R</b> Restart')
.replace('let warning=stalled&&!crash;',`let warning=stalled&&!crash;
 if(level===3&&Math.hypot(pos.x,pos.z)>1060&&playing&&!warning){
 $('hint').textContent=pad?'Press View to return to the island':'Press R to return to the island';$('hint').style.opacity=1
 }else if($('hint').textContent.includes('return to')){help();$('hint').style.opacity=0}`);
fs.writeFileSync('flight.js',s)
