const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:720,height:405}});
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text());process.exitCode=1}});
 p.on('pageerror',e=>{console.error(e);process.exitCode=1});
 await p.goto(require('url').pathToFileURL(process.cwd()+'/Driftwing.html').href);
 for(const id of process.argv.includes("--new")?[7,8,9]:[4,5,6,7,8,9]){
 const result=await p.evaluate(id=>{
  build(id);view();
  const issues=[];
  for(const [x,z] of currents[id]){
   for(let y=terrain(x,z)+2;y<thermalCeiling()-160;y+=3){
    pos.set(x,y,z);
    if(hit()||updraft()<.99){issues.push([x,z,y,terrain(x,z)]);break}
   }
  }
  for(let i=0;i<=200;i++){
   const q=i*12-1200;
   if(Math.abs(terrain(q,1199.999)-terrain(q,-1200))>.1||Math.abs(terrain(1199.999,q)-terrain(-1200,q))>.1)issues.push('seam')
  }
  if(id===4){
   const pool=lotusPool;
   for(const pad of pool.pads)for(let k=0;k<24;k++){
    const a=k*PI/12;
    if(terrain(pad.x+pad.r*cos(a),pad.z+pad.r*sin(a))>0)throw Error('Beached lotus pad')
   }
   for(let k=0;k<360;k++)for(const r of [102,117,132]){
    const a=k*PI/180;
    pos.set(pool.x+r*cos(a),8,pool.z+r*sin(a));
    if(hit())throw Error('Obstructed lotus channel')
   }
   const koi=tiles[4].children.filter(c=>c.name==='koi');
   if(koi.length!==6)throw Error('Missing koi');
   for(let i=0;i<60;i++){
    age=i;
    for(const fish of koi){
     swimKoi(fish);
     const d=Math.hypot(fish.position.x-pool.x,fish.position.z-pool.z);
     if(!(d>101&&d<132))throw Error('Koi outside the channel')
    }
   }
   for(const [x,z,yaw,scale] of junkMoorings){
    for(let dx=-50;dx<=50;dx+=5)for(let dz=-15;dz<=15;dz+=5){
     const u=x+scale*(dx*Math.cos(yaw)+dz*Math.sin(yaw));
     const v=z+scale*(dz*Math.cos(yaw)-dx*Math.sin(yaw));
     if(terrain(u,v)>0)throw Error('Beached junk')
    }
    pos.set(x,6,z);
    if(!hit())throw Error('Missing hull collision');
    pos.y=95;
    if(hit())throw Error('Blocked flight above junk')
   }
   for(const [x,z,dx,dz,width,reach] of jadeFalls){
    if(terrain(x,z)<190)throw Error('Missing waterfall lip');
    for(const side of [-.6,0,.6]){
     if(terrain(x+dx*reach-dz*width*side,z+dz*reach+dx*width*side)>0)
      throw Error('Waterfall misses bay')
    }
   }
   const dragon=land.getObjectByName('jadeDragon');
   const skin=dragon.geometry.attributes.position.array;
   const first=skin.slice(0,3);
   for(let t=0;t<dragon.period;t+=.5){
    dragon.swim(t);
    for(let i=0;i<skin.length;i+=213){
     const x=skin[i],y=skin[i+1],z=skin[i+2];
     if(!Number.isFinite(x+y+z)||y<terrain(x,z)+5||hitsParts(nearbyParts(x,z),x,y,z))
      throw Error('Dragon route obstructed at '+[t,x,y,z])
    }
   }
   if(first.every((v,i)=>v===skin[i]))throw Error('Dragon is stationary');
   const castle=jadeCastle;
   for(let dx=-370;dx<=370;dx+=6)for(let dz=-370;dz<=370;dz+=6){
    const r=Math.hypot(dx,dz),h=terrain(castle.x+dx,castle.z+dz);
    if(r<=195&&Math.abs(h-castle.y)>.01)throw Error('Uneven castle terrace');
    if(r>=290&&r<=370&&h>0)throw Error('Obstructed castle channel')
   }
   for(const dx of [-15,0,15])for(let dz=-290;dz<=290;dz+=2){
    pos.set(castle.x+dx,castle.y+22,castle.z+dz);
    if(hit())throw Error('Blocked castle gate')
   }
   for(const side of [-1,1]){
    reset();keys={};yaw=side>0?0:Math.PI;
    pos.set(castle.x,castle.y+22,castle.z+side*220);
    for(let step=0;step<2400&&!crash&&side*(pos.z-castle.z)>-220;step++){
     if(step%200===0)queued=true;
     fly(.01)
    }
    if(crash||side*(pos.z-castle.z)>-220)issues.push(['castle flight',side,pos.toArray()])
   }
   const {x,z,half,bank}=jadeSpan;
   for(let dx=-half-162;dx<=half+162;dx+=6)for(let dz=-162;dz<=162;dz+=6){
    const d=jadeWaterway(x+dx,z+dz);
    if(d>162)continue;
    const h=terrain(x+dx,z+dz);
    if(h>bank+.01||h>0&&Math.hypot(Math.abs(dx)-half,dz)>94)throw Error('Obstructed bridge shoreline')
   }
   for(const dx of [-70,0,70])for(let dz=-150;dz<=150;dz+=3){
    pos.set(x+dx,45,z+dz);
    if(hit())throw Error('Blocked arch')
   }
   for(const side of [-1,1]){
    pos.set(x+side*150,99,z);
    if(hit()||terrain(x+side*half,z)!==bank)throw Error('Bridge landing or gateway')
   }
  }
  for(const [x,y,z] of [[],[],[],[],[[0,84,-365]],[[440,86,920]],[[0,345,-410],[697,435,54],[-575,390,710]],[[0,465,-580],[308,484,820],[-308,677,-845],[-433,574,-772],[710,621,-338],[876,461,-240],[615,371,-112]],[[193,430,87],[0,167,100],[684,94,100],[0,474,-960]],[[0,286,-480]]][id]){
   pos.set(x,y,z);if(hit())issues.push(['passage',x,y,z])
  }
  if(id>=7){
   if(water.visible)issues.push('water');
   if(seabed.visible!==(id===9))issues.push('seabed');
   if($('number').textContent!==String(id+1).padStart(2,'0')+' / 10')issues.push('menu count');
   const checks=id===9?[[0,0,0],[-25,426,-578],[141,266,-480],[-120,176,-352]]:
    id===7?[[0,0,0],[308,541,820]]:
     [[0,1150,0],[1200,345,0],[-1200,345,0],[0,345,-1100],[0,345,1100],[0,307,100],[-170,450,120],[323,433,87]];
   for(const v of checks){pos.set(...v);if(!hit())issues.push(['collision',v])}
   if(id===7){
    const bubble=cloudLife.bubbles[0];
    pos.copy(bubble.position);cloudLife.touch();cloudLife.touch();cloudLife.update();
    if(hit()||bubble.r!==0||cloudLife.glitter.geometry.drawRange.count!==180)
     throw Error('Bubble contact should produce one harmless burst');
    advanceCloudNine(32);cloudLife.update();
    if(bubble.r!==bubble.radius||cloudLife.glitter.geometry.drawRange.count)
     throw Error('Bubble or glitter did not reset');
    const moonBubble=dreams.models.find(m=>m.name==='dreamBubble');
    pos.copy(moonBubble.position);cloudLife.touch();
    if(!(moonBubble.popUntil>cloudClock.value))throw Error('Moon bubble did not pop');
    cloudClock.value=0;advanceCloudNine(0);
    cloudLife.reset(dreams.models.filter(m=>m.name==='dreamBubble'));
    const center=V(),orientation=new T.Quaternion();
    let crossesRainbow=false;
    for(let i=0;i<1200;i++){
     const t=pegasus.period*i/1200;
     pegasus.pose(t,center,orientation);
     cloudClock.value=t;advanceCloudNine(0);
     if(Math.abs(center.z+580)<4&&center.y>352&&Math.abs(Math.hypot(center.x,center.y-352)-272)<35)crossesRainbow=true;
     for(const [x,y,z] of [[0,0,0],[34,21,0],[20,31,0],[-45,0,0],[12,-28,0],[-16,-27,0],
       [-10,10,66],[-10,10,-66],[-10,60,31],[-10,60,-31]]){
      pos.set(x,y,z).applyQuaternion(orientation).add(center);
      if(hit())throw Error('Pegasus clearance '+[i,x,y,z,...pos.toArray()])
     }
    }
    if(!crossesRainbow)throw Error('Missed rainbow');
    cloudClock.value=0;advanceCloudNine(0);
    for(let i=0;i<=90;i++)for(let r=234;r<311;r+=5){
     pos.set(r*cos(i*PI/90),352+r*sin(i*PI/90),-580);
     if(hit())throw Error('Rainbow blocked')
    }
    for(let i=0;i<=360;i++){
     if(i)advanceCloudNine(.125);
     const {moon,pot,main,lip}=dreams;
     for(const [m,x,y,solid] of [[moon,-87,0,true],[moon,20,0,false],[pot,0,0,true],
       [pot,-124,16,false],[main,0,-48,true],[main,104,-33,false]]){
      pos.set(x,y,0).applyQuaternion(m.quaternion).add(m.position);
      if(hitDreams()!==solid)throw Error('Cloud Nine contact '+[i,x,y])
     }
     if(lip.distanceTo(V(168,60,0).applyQuaternion(pot.quaternion).add(pot.position))>.01)
      throw Error('Detached tea stream');
     for(const [x,z] of currents[id]){
      for(let y=170;y<=820;y+=20){
       pos.set(x,y,z);
       if(hitDreams())throw Error('Blocked thermal '+[x,z,y])
      }
     }
     for(const m of cloudMovers){
      if(m.hand){
       const a=m.hand.start-i*.125*2*PI/m.hand.period;
       pos.copy(m.position).add(V(65*cos(a),65*sin(a),0));
       if(!hit())throw Error('Missing clock hand');
       pos.copy(m.position).add(V(-65*cos(a),-65*sin(a),0));
       if(hit())throw Error('Stale clock hand')
      }else{
       pos.copy(m.position);
       if(Math.abs(pos.y-475-115*sin(i*PI/16+m.index*1.24))>.01||!hit())throw Error('Letter path');
       for(const w of m.children){
        pos.set(Math.sign(w.position.x)*46,37,0).applyEuler(w.rotation).add(w.position).add(m.position);
        if(!hit())throw Error('Missing wing')
       }
      }
     }
    }
    cloudClock.value=0;advanceCloudNine(0)
   }
   if(id===9){
    // Otto's loop must stay navigable as the tip curls and uncurls.
    pos.set(ottoX,167,ottoZ+23);
    if(!hit())throw Error('Missing octopus');
    for(let frame=0;frame<80;frame++){
     otto.update(.25);
     for(let dz=43;dz<360;dz+=5)for(const dx of [-15,0,15]){
      pos.set(ottoX-189+dx,166,ottoZ+dz);
      if(hit())throw Error('Blocked octopus loop '+[frame,dx,dz])
     }
    }
    const schools=land.children.filter(m=>m.name==='shoal');
    if(schools.map(m=>m.count).join()!=='46,18,72')throw Error('Missing reef school');
    const fishMatrix=new T.Matrix4();
    for(const school of schools){
     school.getMatrixAt(0,fishMatrix);
     pos.setFromMatrixPosition(fishMatrix);
     if(hit())throw Error('Fish caused collision');
     shoals.update(.016);
     school.getMatrixAt(0,fishMatrix);
     if(V().setFromMatrixPosition(fishMatrix).distanceTo(pos)<23.9)throw Error('Fish did not part')
    }
    // Sample a full circuit, including the outside of each formation.
    for(let step=0;step<240;step++){
     pos.set(0,800,0);
     shoals.update(.25);
     for(const school of schools)for(let i=0;i<school.count;i++){
      school.getMatrixAt(i,fishMatrix);pos.setFromMatrixPosition(fishMatrix);
      if(hit())throw Error('Fish inside reef '+[school.userData.kind,i,step])
     }
    }
    const start=jellyTime;
    for(let frame=0;frame<80;frame++){
     advanceJellies(.1);
     for(const f of jellySchool){
      // Sample a flexing strand halfway down, then check the open centre.
      const m=3*jellySteps/2,y=f.cy-f.height*(.21+.5*f.lengths[0]);
      pos.set(f.x+f.width*f.spines[m],y,f.z+f.width*f.spines[m+1]);
      if(!hitsJelly())throw Error('Missed moving tentacle');
      pos.set(f.x,y,f.z);
      if(hitsJelly())throw Error('Blocked jelly centre')
     }
     for(let z=-455;z>=-700;z--){
      pos.set(0,286,z);
      if(hitsJelly())throw Error('Blocked jelly passage')
     }
    }
    jellyTime=start;advanceJellies(0);
    for(const [x,z,h,a] of [[0,-225,427,0],[635,245,249,.74],[-604,535,320,-.48],[-620,-780,197,1.2],[276,898,179,.08]]){
     pos.set(x,h,z);
     if(!hit())issues.push(['missing arch',x,z]);
     for(let d=-135;d<=135;d+=5)for(let u of [-32,0,32]){
      pos.set(x+d*sin(a)+u*cos(a),h*.46,z-d*cos(a)+u*sin(a));
      if(hit())throw Error('Blocked arch '+[x,z,d,u])
     }
    }
   }
   const paths=id===9?[[0,286,0,700]]:id===7?[[0,465,-335,460],[308,479,1020,410]]:
     [[193,430,340,490],[0,154,670,1080],[0,469,-700,319]];
   for(const [x,y,z,distance] of paths){
    reset();keys={};pos.set(x,y,z);
    for(let k=0;k<5500&&!crash&&z-pos.z<distance;k++){
     if(k%200===0)queued=true;
     fly(.01)
    }
    if(crash||z-pos.z<distance)issues.push(['flight path',x,y,z,pos.toArray()])
   }
   reset();pos.y=1;path=-.5;
   for(let i=0;i<70&&!crash;i++)fly(.01);
   if(!crash)issues.push('wipeout');
   if(id===8){
    // Follow every companion around a lap, including the wings and open shells.
    if(breakfast.group.length!==9)throw Error('Missing breakfast companions');
    for(let step=0;step<174;step++){
     breakfast.update(breakfast.period/174);
     for(const {root,kind} of breakfast.group){
      root.updateMatrixWorld(true);
      root.traverse(mesh=>{
       if(!mesh.geometry)return;
       const p=mesh.geometry.attributes.position;
       for(let j=0;j<p.count;j+=53){
        pos.fromBufferAttribute(p,j).applyMatrix4(mesh.matrixWorld);
        if(!Number.isFinite(pos.lengthSq())||hit())
         throw Error('Breakfast route '+kind+' obstructed at '+pos.toArray())
       }
      })
     }
    }
    const appliances=kitchenAppliances;
    const [first,second]=appliances.slices.map(s=>s.toast),rest=first.position.y;
    const angle=appliances.paddle.rotation.y;
    appliances.update(3.2);
    const peak=first.position.y;
    if(peak<=rest+300||second.position.y!==rest||appliances.paddle.rotation.y===angle)
     throw Error('Toaster peak or mixer motion');
    appliances.update(.22);
    if(first.position.y>=peak||second.position.y!==rest)throw Error('Second slice launched early');
    appliances.update(.46);
    for(const toast of [first,second]){
     toast.getWorldPosition(pos);
     if(toast.position.y<=rest+150||!hit())throw Error('Airborne toast collision')
    }
    appliances.update(5.12);
    if(first.position.y!==rest||second.position.y!==rest)throw Error('Toast did not return');
    for(const v of [[856,340,23],[1016,422,-307],[1020,692,280]]){
     pos.set(...v);if(!hit())issues.push(['appliance collision',v])
    }
    pos.set(1140,860,-13);if(hit())issues.push('old print still present');
    for(const v of [[0,977,-798],[-319,866,-783],[-104,738,-780],[111,709,-783],[320,691,-783]]){
     pos.set(...v);if(!hit())issues.push(['utensil collision',v])
    }
    for(let z=-540;z>=-950;z-=3){
     pos.set(-319,711,z);if(hit()){issues.push(['whisk opening',z]);break}
    }
    const {soap,drop,rings}=kitchenSink;
    const b=soap.bubbles.find(b=>b.r>10&&b.position.y>430&&!hitAtBubble(b));
    function hitAtBubble(b){pos.copy(b.position);return hit()}
    if(!b)throw Error('No accessible soap bubble');
    kitchenSink.touch();kitchenSink.touch();kitchenSink.update(0);
    if(b.r||!soap.glitter.geometry.drawRange.count)throw Error('Missing soap burst');
    kitchenSink.update(2.12);
    if(!drop.visible||drop.position.y>=425||drop.position.y<=304)throw Error('Missing faucet drop');
    kitchenSink.update(.36);
    if(drop.visible||!rings[0].visible)throw Error('Missing splash');
    kitchenSink.update(b.period-2.48);
    if(!b.r||soap.glitter.geometry.drawRange.count)throw Error('Soap did not regenerate');
    for(const m of kitchenPets.mice){
     for(let i=0;i<240;i++){
      m.move(i*m.span/120);
      const {x,z}=m.root.position;
      for(const [dx,dz] of [[0,0],[56,0],[-56,0],[0,56],[0,-56]]){
       pos.set(x+dx,42,z+dz);
       if(hit())throw Error('Mouse route intersects furniture at '+pos.toArray())
      }
     }
    }
    for(const s of [-1,1])for(const y of [186,469,720]){
     for(let z=820;z<1080;z+=5){
      pos.set(510*s,y,z);if(hit()){issues.push(['pantry passage',s,y,z]);break}
     }
    }
    // Approach between the trailing stems, then pass beneath the trained vines.
    for(const [x,y] of [[698,650],[860,785],[465,965]]){
     for(let z=370;z<=818;z+=4){
      pos.set(x,y,z);if(hit()){issues.push(['pothos clearance',x,y,z]);break}
     }
    }
    for(const [x,y,z] of [[730,963,957],[565,471,668],[-981,1044,-676],[-329,1053,-872],
      [268,1041,-854],[898,1050,-687],[267,1133,-104],[-937.5,1020,-161]]){
     pos.set(x,y,z);if(!hit())issues.push(['pothos anchor',x,y,z])
    }
    pos.set(-519,1014,952);if(hit())issues.push('plant on right shelf');
    for(const v of [[452,143,336],[793,365,100],[0,852,70],[323,525,87],[730,351,931]]){
     pos.set(...v);if(!hit())issues.push(['furnishing collision',v])
    }
    for(const v of [[-243,86,116],[-198,34,253],[0,320,-860],[0,476,-926]]){
     pos.set(...v);if(hit())issues.push(['kitchen clearance',v])
    }
    for(const v of [[-951,240,-663],[-105,468,-984],[0,626,-926],[0,300,-860],[0,298,-744]]){
     pos.set(...v);if(!hit())issues.push(['kitchen collision',v])
    }
    for(let z=-580;z<=755;z+=4){
     pos.set(0,145,z);if(hit()){issues.push(['under table',z]);break}
    }
   }
  }
  if(id===5){
   const {bugPaths,flyPaths,ponds}=hollowWildlife;
   for(const paths of [bugPaths,flyPaths,ponds]){
    for(const sx of [-1,1])for(const sz of [-1,1]){
     if(!paths.some(p=>p.x*sx>0&&p.z*sz>0))throw Error('Missing wildlife in quadrant')
    }
   }
   for(const {pads} of ponds)for(const pad of pads){
    for(let i=0;i<24;i++){
     const a=i*PI/12;
     if(terrain(pad.x+13*sin(a),pad.z+13*cos(a))>0)throw Error('Beached lily pad')
    }
   }
   for(const {x,z,r} of bugPaths)for(let i=0;i<60;i++){
    const a=i*PI/30;
    if(terrain(x+r*sin(a),z+r*.68*cos(a))<1)throw Error('Ladybug in water')
   }
   for(const pond of ponds){
    pos.set(pond.x,12,pond.z);
    for(const t of [-.1,0,.5,1,3,9]){
     hollowWildlife.update(t);
     for(const mesh of hollowWildlife.children){
      const matrices=mesh.instanceMatrix.array.subarray(0,mesh.count*16);
      if(!matrices.every(Number.isFinite))throw Error('Invalid wildlife pose')
     }
    }
   }
   reset();
   const butterfly=swallowtail.body;
   const sample=V();
   for(let t=0;t<swallowtail.period;t+=.14){
    swallowtail.animate(t);
    butterfly.updateMatrix();
    for(const {mesh:wing,rear} of swallowtail.wings){
     wing.updateMatrix();
     for(const [u,v] of rear?[[0,0],[8,8],[17,3],[6,21]]:[[0,0],[10,0],[22,-13],[18,-3]]){
      sample.set(u,0,v).applyMatrix4(wing.matrix).applyMatrix4(butterfly.matrix);
      pos.copy(sample);
      if(hit()&&!issues.some(a=>a[0]==='butterfly'&&t-a[1]<2))
       issues.push(['butterfly',t,pos.toArray()])
     }
    }
   }
   reset();view();
   const [ax,az,,ay]=landscape.sites[3];
   for(let dz=-225;dz<=225;dz+=4){
    for(const dx of [-30,0,30])for(const h of [32,60,80]){
     pos.set(ax+dx,ay+h,az+dz);
     if(hit())throw Error('Obstructed fern arches at '+pos.toArray())
    }
   }
   for(const side of [-1,1]){
    reset();keys={};yaw=side>0?0:Math.PI;
    pos.set(ax,ay+57,az+side*220);
    for(let i=0;i<2600&&!crash&&side*(pos.z-az)>-220;i++){
     if(i%200===0)queued=true;
     fly(.01)
    }
    if(crash||side*(pos.z-az)>-220)issues.push(['fern flight',side,pos.toArray()])
   }
   const heads=tiles[4].children.filter(m=>m.name==='dandelion');
   if(heads.length!==7)throw Error('Missing dandelions');
   for(const {x,y,z,base} of dandelions){
    for(let h=base+6;h<=y+39;h+=3){
     pos.set(x,h,z);
     if(hit())throw Error('Solid dandelion at '+[x,h,z])
    }
   }
   const [first,second]=dandelions,head=heads[0];
   const intact=head.instanceMatrix.array.slice();
   reset();keys={};pos.set(first.x,first.y,first.z+44);
   for(let i=0;i<400&&!crash;i++)fly(.01);
   view();
   if(crash||first.elapsed>=5||second.elapsed!==120||
      intact.every((n,i)=>n===head.instanceMatrix.array[i]))throw Error('Dandelion burst failed');
   brushDandelions(10);
   pos.set(second.x,second.base+35,second.z);
   brushDandelions(.01);
   if(second.elapsed!==0)throw Error('Stem did not release seeds');
   reset();
   brushDandelions(119-first.elapsed);view();
   if(first.elapsed!==119||second.elapsed>=116)throw Error('Incorrect regrowth timer');
   brushDandelions(1);view();
   if(first.elapsed!==120||!head.visible||heads[1].visible||
      !intact.every((n,i)=>n===head.instanceMatrix.array[i]))throw Error('Dandelion reset failed');
   brushDandelions(120);
   const village=hollowVillage;
   for(const side of [-1,1]){
    reset();keys={};yaw=side>0?0:Math.PI;
    pos.set(village.x, village.y+72,village.z+side*224);
    for(let k=0;k<2600&&!crash&&side*(pos.z-village.z)>-224;k++){
     if(k%200===0)queued=true;
     fly(.01)
    }
    if(crash||side*(pos.z-village.z)>-224)issues.push(['village flight',side,pos.toArray()])
   }
   const {x,y,z}=snailLog;
   for(const s of [-1,1]){
    for(let i=-200;i<=200;i+=5){
     pos.set(x+i,y,z+s*70);
     if(!hit())throw Error('Gap in log collision');
     pos.set(x+i,y,z+s*28);
     if(hit())throw Error('Blocked log passage')
    }
    reset();keys={};pos.set(x-s*330,y,z);yaw=s*PI/2;
    for(let i=0;i<3900&&!crash&&s*(pos.x-x)<330;i++){
     if(i%200===0)queued=true;
     fly(.01)
    }
    if(crash||s*(pos.x-x)<330)issues.push(['log flight',s,pos.toArray()])
   }
  }
  if(id===5)for(const [x,z] of giants){
   const ground=terrain(x,z);
   let height=0;
   for(let y=310;y>200;y--){
    pos.set(x,ground+y,z);
    if(hit()){height=y;break}
   }
   if(height<250||height>300)issues.push(['cap',x,z,height])
  }
  if(id===6){
   for(const [i,spirit] of skySprites.children.entries()){
    for(let step=0;step<600;step++){
     const p=spirit.sample(step*spirit.period/600,V());
     for(const [x,y,z] of [[0,0,0],[14,0,0],[-14,0,0],[0,14,0],[0,-14,0],[0,0,14],[0,0,-14]]){
      pos.set(p.x+x,p.y+y,p.z+z);
      if(hit()){issues.push(['sprite',i,step,...pos.toArray()]);step=600;break}
     }
    }
   }
   const center=V(),facing=new T.Quaternion();
   for(let step=0;step<1200;step++){
    const t=skyWhale.period*step/1200;
    skyWhale.pose(t,center,facing);
    for(const [x,y,z] of [[0,0,-66],[0,-18,-35],[0,-15,7],[0,0,44],
      [-65,-22,31],[65,-22,31],[-45,-15,89],[45,-15,89],[0,-20,72]]){
     pos.set(x,y,z).applyQuaternion(facing).add(center);
     if(hit())throw Error('Whale route blocked at '+[step,x,y,z,...pos.toArray()])
    }
   }
   if(landscape.sites.length!==4||astralSounds.length!==4)throw Error('Expected four geometric landmarks');
   const initial=astralParts.map(m=>m.quaternion.clone());
   for(let step=0;step<240;step++){
    advanceAstral(.5);
    for(const [i,m] of astralParts.entries()){
     if(!step&&initial[i].angleTo(m.quaternion)<.001)throw Error('Stationary assembly');
     const {a}=m.contacts[step%m.contacts.length];
     pos.copy(a).applyQuaternion(m.quaternion).add(m.position);
     if(!hitsAstral())throw Error('Missing moving contact');
     if(hitsFloatingRock(pos.x,pos.y,pos.z))throw Error('Landmark inside a reef')
    }
    for(const [x,y,z,r] of [[0,345,-410,49],[697,435,54,16]]){
     for(let j=-100;j<=100;j+=10){
      pos.set(x+r*cos(step),y+r*sin(step),z+j);
      if(hitsAstral())throw Error('Blocked central passage at '+x)
     }
    }
    pos.set(-575,390,621);
    if(!hitsAstral())throw Error('Missing crystal core');
    pos.z+=90;
    if(hitsAstral())throw Error('Blocked gap around core')
    pos.copy(astralSounds[3].center);pos.y+=12;
    if(!hitsAstral())throw Error('Missing Bloom sun');
    pos.y-=24;
    if(hitsAstral())throw Error('Blocked gap under Bloom sun')
   }
   astralTime=0;advanceAstral(0);
   for(const t of tunnels){
    for(const direction of [-1,1]){
     reset();keys={};
     const start=-direction*(t.depth+146);
     pos.set(t.x+(t.alongX?start:0),t.y,t.z+(t.alongX?0:start));
     yaw=t.alongX?direction*PI/2:direction>0?PI:0;
     let travel=0;
     for(let k=0;k<6500&&!crash&&travel<2*t.depth+290;k++){
      if(k%200===0)queued=true;
      fly(.01);
      travel=direction*wrap((t.alongX?pos.x-t.x:pos.z-t.z)-start)
     }
     if(crash||travel<2*t.depth+290)issues.push(['tunnel flight',t.x,direction,pos.toArray(),travel])
    }
    for(let a=-t.depth;a<=t.depth;a+=5){
     const s=tunnelSlice(t,a);
     for(let i=0;i<12;i++){
      const r=t.r*s.inner*.68;
      pos.copy(tunnelPoint(t,a,s.u+r*cos(i*PI/6),s.v+r*sin(i*PI/6)));
      if(hit())throw Error('Blocked bend '+[t.x,a,i])
     }
     pos.copy(tunnelPoint(t,a,s.u,s.v-t.r*s.inner*1.07));
     if(!hit())issues.push(['floor',t.x,a])
    }
   }
   for(const [x,y,z,w,d,h] of skyReefs){
    pos.set(x,y,z);
    if(!hit())issues.push(['rock',x,z]);
    pos.y=y-h-10;
    if(hit())issues.push(['underpass',x,z,pos.y,terrain(x,z)]);
    for(const [a,b] of currents[id]){
     if(Math.hypot(wrap(x-a),wrap(z-b))<Math.max(w,d)*1.06+60)issues.push(['thermal margin',x,z,a,b])
    }
   }
  }
  reset();keys={};
  for(let k=0;k<1800&&!crash;k++){if(k%200===0)queued=true;fly(.01)}
  if(crash)issues.push(['launch',pos.toArray()]);
  reset();view();
  return {name:$('place').textContent,issues,count:obstacles.length}
 },id);
 console.log(JSON.stringify(result));if(result.issues.length)process.exitCode=1;
 if(process.argv.includes('--shots'))for(let i=-1;i<(id===6?9:5);i++){
 if(id===6&&i===4)continue;
 const jpg=await p.evaluate(i=>{
  view();pilot.visible=false;
  if(level>=7&&i>=0){
   const shots=level===9?[[0,275,35,0,265,-470],[-52,65,-250,-20,413,-420],[35,65,-150,25,0,-340],[0,123,0,60,853,-220],[5,346,-251,-25,387,-578]]:
   level===7?[[0,474,12,0,480,-580],[-295,702,-408,-338,695,-845],[730,631,410,719,465,-292],[-610,567,1141,-689,475,681],[395,606,130,308,541,820]]:
   [[0,623,742,0,400,-200],[-79,122,599,-218,95,78],[107,555,-357,640,535,-924],[0,632,-535,0,456,1080],[112,429,362,188,433,73]];
   const [x,y,z,a,b,c]=shots[i];
   pos.set(x,y,z);view();pilot.visible=false;camera.position.copy(pos);camera.lookAt(a,b,c)
  }else if(i>=5){
   const t=tunnels[i===6||i===8?1:0],sign=t.alongX?-1:1;
   const d=i>=7?t.depth*.59:t.depth+445;
   const s=tunnelSlice(t,d*sign),target=tunnelSlice(t,(d-155)*sign);
   pos.copy(tunnelPoint(t,s.a,s.u,s.v));
   if(i<7)pos.copy(tunnelPoint(t,d*sign,-478,245));
   view();pilot.visible=false;
   camera.position.copy(pos);camera.lookAt(i<7?tunnelPoint(t,sign*130,0,0):tunnelPoint(t,target.a,target.u,target.v))
  }else if(i>=0){
   const [x,z,r,h]=landscape.sites[i];
   const target=level===6?astralHeights[i]:Math.max(0,h)+(level===5&&i===0?145:70);
   if(level===6)pos.set(x+60,target+52,z+401);
   else if(level===4&&i===4)pos.set(x+250,296,z+435);
   else if(level===4&&i===2)pos.set(x-288,217,z+328);
   else pos.set(x+100,target+118,z+350);
   view();pilot.visible=false;
   camera.position.copy(pos);camera.lookAt(x,target,z)
  }
  renderer.render(scene,camera);
  return renderer.domElement.toDataURL('image/jpeg',.89).split(',')[1]
 },i);
 require('fs').writeFileSync('tour'+id+'-'+i+'.jpg',Buffer.from(jpg,'base64'))
 }
 }
 await p.evaluate(()=>$('next').click());
 assert.equal(await p.locator('#place').textContent(),'Clover Sound')
 await p.evaluate(()=>$('prev').click());
 assert.equal(await p.locator('#place').textContent(),'Moonveil Reef')
 }finally{await browser.close()}
})();
