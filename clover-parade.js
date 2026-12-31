// Balloon models are built around the middle of the envelope. The recorded
// parts stay in local space so the visible fleet and its collisions move together.
let parade;
const balloonProfile=[
 [-1.36,.19],[-1.23,.215],[-1.04,.34],[-.79,.54],[-.54,.736],
 [-.31,.88],[-.2,.928],[0,.978],[.2,.995],[.31,.992],
 [.49,.956],[.65,.88],[.8,.769],[.92,.626],[1.02,.44],[1.08,.21],[1.09,0]
];
function hotAirBalloon(r,colors){
 const [dark,bright,accent]=colors,ivory=0xfff1c8,rope=0x503329,brass=0xf2ad35;
 const gores=16;
 // Each fabric panel bulges slightly between its seams. The patterned
 // waist and piping use the same vertices as the surrounding fabric.
 function cloth(i,j){
  const [y,w]=balloonProfile[i],a=j*PI/gores;
  const radius=r*w*(j%2?1.012:.98);
  return [radius*cos(a),r*y,radius*sin(a)]
 }
 for(let i=0;i<balloonProfile.length-1;i++)for(let j=0;j<2*gores;j++){
  const a=cloth(i,j),b=cloth(i,j+1),c=cloth(i+1,j+1),d=cloth(i+1,j);
  const panel=j>>1,base=panel%2?bright:dark;
  const fill=i===5||i===8||i===14?ivory:i===0||i===15?dark:i===1?accent:base;
  function face(p,q,u,color){
   const tint=C(color);
   for(const v of [p,q,u])point(...v,tint)
  }
  if(i===6||i===7){
   const diamond=panel%2?accent:ivory;
   if((i===6)===(j%2===0)){
    face(a,b,d,i===6?dark:diamond);face(b,c,d,i===6?diamond:dark)
   }else{
    face(a,b,c,i===6?dark:diamond);face(a,c,d,i===6?diamond:dark)
   }
  }else{
   face(a,b,c,fill);face(a,c,d,fill)
  }
 }
 const part=(type,x,y,z,w,h,d,c,roll=0,yaw=0)=>solid(type,x*r,y*r,z*r,w*r,h*r,d*r,c,roll,yaw);
 part('tube',0,-1.355,0,.192,.04,.192,brass);
 part('tube',0,-1.37,0,.16,.025,.16,rope);
 // Four suspension cables, a burner frame and a woven basket with corner posts.
 for(const sx of [-1,1])for(const sz of [-1,1]){
  part('tube',.147*sx,-1.56,.147*sz,.009,.445,.009,rope,.105,Math.atan2(-sz,sx));
  part('box',.16*sx,-1.87,.16*sz,.035,.29,.035,rope)
 }
 part('box',0,-1.87,0,.33,.245,.33,0xb5682e);
 for(let j=0;j<5;j++)part('box',0,-1.96+j*.047,0,.344,.023,.344,j%2?0x8a4826:0xd7934a);
 part('box',0,-1.74,0,.389,.046,.389,0x683722);
 part('box',0,-1.746,0,.395,.015,.395,brass);
 part('box',0,-1.64,0,.32,.024,.32,rope);
 part('tube',0,-1.59,0,.063,.11,.063,0x394255);
 part('cone',0,-1.452,0,.053,.19,.053,0xffb21b);
 for(const s of [-1,1]){
  part('rock',s*.19,-1.853,0,.048,.085,.052,ivory);
  part('rock',0,-1.853,s*.19,.052,.085,.048,ivory)
 }
 return finish()
}
function festivalCarp(r,color,phase){
 envelope(0,0,0,3*r,r,i=>[7,9,11,20].includes(i)?0xffefae:color);
 for(const side of [-1,1]){
  solid('rock',1.65*r,.19*r,side*.78*r,.39*r,.39*r,.12*r,0xfff5cb);
  solid('rock',1.73*r,.2*r,side*.88*r,.22*r,.22*r,.07*r,0x20354b);
  solid('rock',1.79*r,.27*r,side*.94*r,.062*r,.062*r,.037*r,0xffffff);
  solid('rock',-3.1*r,side*.48*r,0,1.21*r,.42*r,.32*r,color,-side*.49);
  solid('rock',.58*r,-.46*r,side*.87*r,.88*r,.27*r,.48*r,0xffbd44,.47)
 }
 const fish=finish();
 fish.add(streamers(r,color,phase));
 return fish
}

function balloonParade(){
 const route=new T.CatmullRomCurve3([
  [-62,164,-239],[198,231,-352],[323,244,-728],[579,205,-927],
  [915,314,-694],[974,341,-263],[729,315,47],[913,194,351],
  [747,198,728],[350,169,881],[94,167,650],[-207,226,818],
  [-610,201,931],[-931,199,598],[-722,183,302],[-380,213,124],
  [-603,219,-161],[-940,171,-386],[-765,319,-794],[-348,326,-702],
  [-389,311,-419],[-232,203,-279]
 ].map(p=>V(...p)),true);
 route.arcLengthDivisions=2000;
 const length=route.getLength(),speed=9,period=length/speed;
 const entries=[
  [22,[0xcb273c,0xf45c2a,0xffbd21]],[11,0xf9a837],[8,0x1c9ba8],
  [19,[0x156587,0x12a89b,0xffbf32]],[13,0xde435d],
  [23,[0x57318b,0xa43d98,0xffad2b]],[10,0x1386af],
  [18,[0xe25a20,0xffac18,0x1fae98]],[12,0x36bdb0],[9,0xe84636]
 ];
 const models=[],fleet=[];
 for(const [i,[r,dye]] of entries.entries()){
  const hot=Array.isArray(dye),start=obstacles.length;
  const m=hot?hotAirBalloon(r,dye):festivalCarp(r,dye,i);
  m.name='balloon';m.userData.index=i;models.push(m);
  fleet.push({r,hot,parts:obstacles.splice(start),p:V(),yaw:0})
 }
 const ahead=V(),behind=V();
 let elapsed=0;
 function advance(dt){
  elapsed+=dt;
  for(const [i,f] of fleet.entries()){
   const u=(elapsed/period+i/fleet.length)%1;
   route.getPointAt(u,f.p);
   route.getPointAt((u+.003)%1,ahead);
   route.getPointAt((u+.997)%1,behind);
   f.yaw=Math.atan2(behind.z-ahead.z,ahead.x-behind.x);
   f.p.y+=14*sin(elapsed*.166+i*2.4)+4*sin(elapsed*.31+i)
  }
 }
 function place(m){
  const f=fleet[m.userData.index];
  m.position.copy(f.p);m.rotation.y=f.yaw
 }
 function hit(){
  for(const {r,hot,p,yaw,parts} of fleet){
   const x=wrap(pos.x-p.x),z=wrap(pos.z-p.z),y=pos.y-p.y;
   if(Math.abs(y)>2.1*r||x*x+z*z>(hot?1.1:4.5)**2*r*r)continue;
   if(hot){
    const h=y/r;
    for(let i=1;i<balloonProfile.length;i++){
     const [lo,a]=balloonProfile[i-1],[hi,b]=balloonProfile[i];
     if(h<lo||h>hi)continue;
     const radius=r*(a+(b-a)*(h-lo)/(hi-lo));
     if(x*x+z*z<(radius+.4)**2)return true;
     break
    }
   }
   if(hitsParts(parts,x*cos(yaw)-z*sin(yaw),y,z*cos(yaw)+x*sin(yaw)))return true
  }
  return false
 }
 advance(0);
 return {models,fleet,advance,place,hit,period,length}
}
