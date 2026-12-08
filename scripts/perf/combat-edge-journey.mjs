// Real UI combat edge cases, isolated fixture saves. No reducer calls from the browser.
const KEY='ember-chronicles-prototype-v1';
const assert=(ok,msg)=>{if(!ok)throw Error('COMBAT EDGE: '+msg)};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export async function combatEdgeJourney(cdp,fixtures,ready,waitFor,sample){
 const cases=[[320,568,true,false],[360,640,true,true],[844,390,false,false],[1366,900,false,false]];
 const results=[];
 try{
  for(let i=0;i<fixtures.length;i++){
   const {state,expected,damage,kind,card}=fixtures[i], [width,height,mobile,reduced]=cases[i];
   await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,mobile,deviceScaleFactor:mobile?3:1});
   await cdp.send('Emulation.setEmulatedMedia',{features:reduced?[{name:'prefers-reduced-motion',value:'reduce'}]:[]});
   await cdp.eval('localStorage.setItem('+JSON.stringify(KEY)+','+JSON.stringify(JSON.stringify(state))+');location.hash="#/chapter";location.reload()');
   await ready(cdp,'.chapter-live',28000);
   const click=async selector=>{
    await waitFor(()=>cdp.eval('Boolean(document.querySelector('+JSON.stringify(selector)+'))'),15000,selector);
    await cdp.eval('document.querySelector('+JSON.stringify(selector)+').click()');
   };
   if(await cdp.eval('Boolean(document.querySelector(".choice-cloud--grouped:not(.choice-cloud--expanded)"))'))await click('.choice-word[aria-label^="攻擊取向，"]');
   await click('.choice-word[aria-label^="'+(card==='wrench_hit'?'扳手重擊':'鋼筆突刺')+'，"]');
   const geometry=await cdp.eval(`(()=>{const el=document.querySelector('.choice-inspect__text-button--execute');const f=document.querySelector('.game-frame').getBoundingClientRect();el.scrollIntoView({block:'nearest'});const q=el.getBoundingClientRect();return {width:q.width,height:q.height,within:q.left>=f.left-2&&q.right<=f.right+2&&q.top>=-2&&q.bottom<=innerHeight+2,overflow:document.documentElement.scrollWidth>innerWidth+1,frame:Math.round(f.width)}})()`);
   assert(geometry.width>0&&geometry.height>0&&geometry.within&&!geometry.overflow&&(width<700||geometry.frame===390),'execute geometry '+JSON.stringify(geometry));
   const metric=await sample(cdp,'combat-edge-'+i,`
    const audit={rays:0,visibleFlight:false,damage:false,counter:null,early:false,resultVisible:false,hitTime:null,resultTime:null,defeatTime:null};
    window.__edgeAudit=audit;
    const inspect=()=>{
     const flight=document.querySelector('.combat-projectile');
     if(flight&&getComputedStyle(flight).display!=='none')audit.visibleFlight=true;
     const burst=document.querySelector('.combat-impact-burst');
     if(burst)audit.rays=Math.max(audit.rays,burst.children.length);
     if(document.querySelector('.enemy-presence__damage'))audit.damage=true;
     const result=document.querySelector('[data-combat-result]');
     if(result){audit.counter=result.dataset.combatResult;audit.resultTime??=performance.now();audit.resultVisible=getComputedStyle(result).opacity!=='0'}
     if(result&&document.querySelector('.enemy-counter__status')?.textContent.includes('敵方投擲中'))audit.early=true;
     if(document.querySelector('.mission-cinematic--defeat'))audit.defeatTime??=performance.now();
    };
    const edgeObserver=new MutationObserver(inspect);edgeObserver.observe(document.querySelector('.game-frame'),{childList:true,subtree:true});
    window.__edgeObserver=edgeObserver;
    const execute=document.querySelector('.choice-inspect__text-button--execute');execute.click();execute.click();
   `,kind==='fatal'?6200:4400);
   const audit=await cdp.eval('(()=>{window.__edgeObserver.disconnect();const a=window.__edgeAudit;delete window.__edgeObserver;delete window.__edgeAudit;return a})()');
   assert(audit.damage&&audit.rays===(reduced?0:damage>=8?8:5)&&audit.visibleFlight===!reduced&&!audit.early,'motion audit '+JSON.stringify(audit));
   const after=await waitFor(async()=>{const s=await cdp.eval('JSON.parse(localStorage.getItem('+JSON.stringify(KEY)+'))');return s?.mode===expected.mode&&s.sceneId===expected.sceneId&&!s.enemyCounter&&s.log.length>state.log.length?s:null},10000,'edge settled');
   for(const field of ['player','enemy','bag','rngSeed','log','conditions','mode','sceneId','outcome','chapterProgress'])assert(same(after[field],expected[field]),'state mismatch '+field);
   if(kind==='fatal'){
    assert(audit.counter==='hit'&&audit.defeatTime!==null&&audit.resultTime!==null&&audit.defeatTime-audit.resultTime>=2600,'fatal result readability '+JSON.stringify(audit));
    await ready(cdp,'.mission-cinematic--defeat');
    await click('.mission-cinematic__skip');await ready(cdp,'[data-mission-hub]');
   }else if(kind==='win'){assert(audit.counter===null,'enemy retaliated after lethal blow');assert(await cdp.eval('!document.querySelector(".chapter-bag-access")?.disabled'),'loot still locked')}
   else assert(audit.counter!==null,'missing counter result');
   const row={kind,card,width,height,reduced,damage,geometry,audit,metric};results.push(row);console.log('COMBAT EDGE '+JSON.stringify(row));
  }
  return results;
 }finally{
  await cdp.send('Emulation.setEmulatedMedia',{features:[]});
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:3});
 }
}
