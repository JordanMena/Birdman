const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:720,height:405}});
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text());process.exitCode=1}});
 p.on('pageerror',e=>{console.error(e);process.exitCode=1});
 await p.goto(require('url').pathToFileURL(process.cwd()+'/Driftwing.html').href);
 for(const id of process.argv.includes("--new")?[7,8]:[4,5,6,7,8]){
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
  for(const [x,y,z] of [[],[],[],[],[[0,84,-365]],[[440,86,920]],[[0,345,-370],[-245,482,-425],[645,422,145],[-635,375,675],[275,470,740]],[[0,465,-580],[308,484,820]],[[193,430,87],[0,167,100],[684,94,100],[0,474,-960]]][id]){
   pos.set(x,y,z);if(hit())issues.push(['passage',x,y,z])
  }
  if(id>=7){
   if(water.visible)issues.push('water');
   const checks=id===7?[[0,0,0],[0,624,-580],[-308,677,-845],[710,621,-338],[308,541,820]]:
     [[0,1150,0],[1200,345,0],[-1200,345,0],[0,345,-1100],[0,345,1100],[0,307,100],[-170,450,120],[323,433,87]];
   for(const v of checks){pos.set(...v);if(!hit())issues.push(['collision',v])}
   const paths=id===7?[[0,465,-335,460],[308,479,1020,410]]:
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
    for(let z=-580;z<=755;z+=4){
     pos.set(0,145,z);if(hit()){issues.push(['under table',z]);break}
    }
   }
  }
  if(id===5){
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
   for(const t of tunnels){
    for(const direction of [-1,1]){
     reset();keys={};
     const start=-direction*(t.depth+146);
     pos.set(t.x+(t.alongX?start:0),t.y,t.z+(t.alongX?0:start));
     yaw=t.alongX?direction*PI/2:direction>0?PI:0;
     let travel=0;
     for(let k=0;k<3500&&!crash&&travel<2*t.depth+290;k++){
      if(k%200===0)queued=true;
      fly(.01);
      travel=direction*wrap((t.alongX?pos.x-t.x:pos.z-t.z)-start)
     }
     if(crash||travel<2*t.depth+290)issues.push(['tunnel flight',t.x,direction,pos.toArray(),travel])
    }
    for(let a=-t.depth;a<=t.depth;a+=5){
     pos.set(t.x+(t.alongX?a:0),t.y+t.r*.72,t.z+(t.alongX?0:a));
     if(hit())issues.push(['bore',t.x,a]);
     pos.y=t.y-t.r*1.19;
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
 if(process.argv.includes('--shots'))for(let i=-1;i<(id===6?8:5);i++){
 const jpg=await p.evaluate(i=>{
  view();pilot.visible=false;
  if(level>=7&&i>=0){
   const shots=level===7?[[0,474,12,0,480,-580],[-210,755,-375,-300,650,-845],[636,546,105,730,482,-267],[-610,567,1141,-689,475,681],[395,606,130,308,541,820]]:
   [[0,623,742,0,400,-200],[-79,122,599,-218,95,78],[107,555,-357,640,535,-924],[0,632,-535,0,456,1080],[112,429,362,188,433,73]];
   const [x,y,z,a,b,c]=shots[i];
   pos.set(x,y,z);view();pilot.visible=false;camera.position.copy(pos);camera.lookAt(a,b,c)
  }else if(i>=5){
   const t=tunnels[i===6?1:0],d=i===7?0:i===5?375:530;
   pos.set(t.x+(t.alongX?-d:d*.14),t.y+d*.085,t.z+(t.alongX?d*.14:d));view();pilot.visible=false;
   camera.position.copy(pos);camera.lookAt(t.x,t.y,t.z-1)
  }else if(i>=0){
   const [x,z,r,h]=landscape.sites[i];
   const target=level===6?astralHeights[i]:Math.max(0,h)+(level===5&&i===0?145:70);
   if(level===4&&i===4)pos.set(x+250,296,z+435);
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
 }finally{await browser.close()}
})();
