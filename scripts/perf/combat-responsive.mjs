// Layout checks in the real production mission, after deterministic combat.
// Headless viewport emulation; not a physical Safari/Android device.
export async function combatResponsive(cdp){
 const results=[];
 try{
  for(const [width,height,mobile] of [[320,568,true],[360,640,true],[390,844,true],[430,932,true],[844,390,false],[1366,900,false]]){
   await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,mobile,deviceScaleFactor:mobile?3:1});
   const result=await cdp.eval(`(async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const frame=document.querySelector('.game-frame'),scene=document.querySelector('.scene-art'),bag=document.querySelector('.chapter-bag-access'),actions=document.querySelector('.choice-stage');
    if(!frame||!scene||!bag||!actions)throw Error('missing mission layout');
    const f=frame.getBoundingClientRect(),rects=[scene,bag,actions].map(n=>n.getBoundingClientRect());
    return {viewport:innerWidth,frame:Math.round(f.width),horizontalOverflow:document.documentElement.scrollWidth>innerWidth+1,
      within:rects.every(q=>q.width>0&&q.height>0&&q.left>=f.left-2&&q.right<=f.right+2)};
   })()`);
   if(result.horizontalOverflow||!result.within||(width>=700&&result.frame!==390))throw Error('Combat responsive layout '+width+'x'+height+' '+JSON.stringify(result));
   results.push({width,height,mobile,...result});console.log('COMBAT RESPONSIVE '+JSON.stringify(results.at(-1)));
  }
  await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const reduced=await cdp.eval("matchMedia('(prefers-reduced-motion: reduce)').matches");
  if(!reduced)throw Error('Reduced motion emulation failed');
  return {viewports:results,reducedMotionPreference:reduced};
 }finally{
  await cdp.send('Emulation.setEmulatedMedia',{features:[]});
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:3});
 }
}
