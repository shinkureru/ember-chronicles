// Real production routes, CSS animations, geometry, rapid double click and motion preference.
const assert=(ok,msg)=>{if(!ok)throw Error('TOWN INK: '+msg)};
export async function townInkJourney(cdp,ready,waitFor){
 const result=[];
 const goto=async path=>{await cdp.eval('location.hash='+JSON.stringify('#'+path));await ready(cdp,path==='/town'?'.town-ink-overview':'.town-ink-district',28000)};
 const nav=async(selector,expected,reduce=false)=>{
  const q=JSON.stringify(selector);
  const start=await cdp.eval(`(()=>{const el=document.querySelector(${q});if(!el)throw Error('missing link');const t=performance.now();el.click();el.click();return t})()`);
  await waitFor(()=>cdp.eval('location.hash==='+JSON.stringify('#'+expected)),10000,'ink destination');
  await ready(cdp,expected==='/town'?'.town-ink-overview':'.town-ink-district');
  const arrival=await cdp.eval(`(()=>{const veil=document.querySelector('.town-ink-veil');const css=getComputedStyle(veil);
   return {elapsed:performance.now()-${start},animation:css.animationName,duration:css.animationDuration,veilCount:document.querySelectorAll('.town-ink-veil').length,
    legacy:!!document.querySelector('.city-overview-reveal,.city-overview-return-curtain,.city-district-return-curtain')};})()`);
  assert(arrival.veilCount===1&&!arrival.legacy,'old overlay retained');
  assert(reduce?arrival.animation==='none':arrival.animation==='v0869-ink-in','arrival animation '+JSON.stringify(arrival));
  assert(arrival.elapsed<1200,'navigation too slow '+arrival.elapsed);
  await waitFor(()=>cdp.eval('Number(getComputedStyle(document.querySelector(".town-ink-veil")).opacity)<.02'),5000,'veil cleared');
  return arrival;
 };
 try{
  await goto('/town');
  for(const [width,height,mobile,id] of [[320,568,true,'outer-ring'],[360,640,true,'steam-street'],[390,844,true,'old-core'],[430,932,true,'outer-ring'],[844,390,false,'steam-street'],[1366,900,false,'old-core']]){
   await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,mobile,deviceScaleFactor:mobile?3:1});
   const entered=await nav('[data-town-district="'+id+'"]','/town/'+id);
   const geo=await cdp.eval(`(()=>{const f=document.querySelector('.game-frame').getBoundingClientRect(),scene=document.querySelector('.city-district-scene').getBoundingClientRect(),header=document.querySelector('.city-district-heading').getBoundingClientRect();
   return {frame:Math.round(f.width),overflow:document.documentElement.scrollWidth>innerWidth+1,within:scene.width>0&&scene.height>0&&header.left>=f.left-2&&header.right<=f.right+2,hotspots:document.querySelectorAll('[data-town-facility]').length}})()`);
   assert(!geo.overflow&&geo.within&&geo.hotspots>0&&(width<700||geo.frame===390),'geometry '+JSON.stringify(geo));
   const returned=await nav('.city-district-back','/town');
   const record={width,height,id,entered,returned,...geo};result.push(record);console.log('TOWN INK '+JSON.stringify(record));
  }
  await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const reducedIn=await nav('[data-town-district="outer-ring"]','/town/outer-ring',true);
  const reducedOut=await nav('.city-district-back','/town',true);
  return {viewports:result,reducedIn,reducedOut};
 }finally{
  await cdp.send('Emulation.setEmulatedMedia',{features:[]});
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:3});
 }
}
