// Production UI attacks with deterministic CI-only encounter fixtures.
const KEY='ember-chronicles-prototype-v1';
const assert=(ok,msg)=>{if(!ok)throw Error('COMBAT JOURNEY: '+msg)};
const read=cdp=>cdp.eval('JSON.parse(localStorage.getItem('+JSON.stringify(KEY)+'))');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export async function combatJourney(cdp,fixtures,ready,waitFor,sample){
 const results=[];
 const click=async selector=>{
  const q=JSON.stringify(selector);
  await waitFor(()=>cdp.eval('(()=>{const e=document.querySelector('+q+');return !!e&&!e.disabled})()'),15000,selector);
  await cdp.eval('document.querySelector('+q+').click()');
 };
 for(const {state,expected} of fixtures){
  const stage=state.stageId;
  await cdp.eval('localStorage.setItem('+JSON.stringify(KEY)+','+JSON.stringify(JSON.stringify(state))+');location.hash="#/chapter";location.reload()');
  await ready(cdp,'.chapter-live',28000);
  await waitFor(()=>cdp.eval('document.querySelector(".chapter-kicker")?.textContent.includes('+JSON.stringify('MISSION 0'+stage)+')'),15000,'stage '+stage);
  if(await cdp.eval('Boolean(document.querySelector(".choice-cloud--grouped:not(.choice-cloud--expanded)"))'))await click('.choice-word[aria-label^="攻擊取向，"]');
  await click('.choice-word[aria-label^="鋼筆突刺，"]');
  await click('.choice-inspect__skill');
  await ready(cdp,'.skill-scatter__track');
  await click('.skill-tile[title^="借助已知訊息"]');
  await click('.game-sheet__confirm');
  await waitFor(()=>cdp.eval('!document.querySelector(".game-sheet--ritual")'),10000,'skill panel closed');
  assert(await cdp.eval('document.querySelector(".choice-inspect__skill")?.textContent.includes("輿論施壓")'),'skill not attached');
  const before=await read(cdp);
  assert(before.rngSeed===state.rngSeed&&before.player.resource===state.player.resource,'preview mutated game');
  await cdp.eval(`(()=>{
    const audit={trail:false,burst:0,damage:false,throwing:false,earlyResult:false,result:null,accent:false,pace:{counterAt:null,previewAt:null,lockedDuringCounter:false,bagLockedDuringCounter:true,earlyUnlock:false,counterDoneAt:null,readyAt:null}};
    const observe=()=>{
     const status=document.querySelector('.enemy-counter__status');
     const throwing=status?.textContent.includes('敵方投擲中');
     const pace=audit.pace;
     if(status){
      pace.counterAt??=performance.now();
      if(!document.querySelector('.chapter-bag-access')?.disabled)pace.bagLockedDuringCounter=false;
      const next=document.querySelector('.choice-word[aria-label^="鋼筆突刺，"]');
      const group=document.querySelector('.choice-cloud--grouped:not(.choice-cloud--expanded) .choice-word[aria-label^="攻擊取向，"]');
      if(pace.previewAt===null&&next&&!next.disabled){pace.previewAt=performance.now();next.click()}
      else if(pace.previewAt===null&&group&&!group.disabled)group.click();
      const execute=document.querySelector('.choice-inspect__text-button--execute');
      if(pace.previewAt!==null&&execute){
       if(execute.disabled)pace.lockedDuringCounter=true;
       else pace.earlyUnlock=true;
      }
     }else if(pace.counterAt!==null){
      pace.counterDoneAt??=performance.now();
      const execute=document.querySelector('.choice-inspect__text-button--execute');
      if(execute&&!execute.disabled&&!document.querySelector('.chapter-bag-access')?.disabled)pace.readyAt??=performance.now();
     }
     const trail=document.querySelector('.combat-projectile__trail');
     if(trail)audit.trail=true;
     const burst=document.querySelector('.combat-impact-burst');
     if(burst)audit.burst=Math.max(audit.burst,burst.children.length);
     if(document.querySelector('.enemy-presence__damage'))audit.damage=true;
     const overlay=document.querySelector('.enemy-counter');
     const result=overlay?.querySelector('[data-combat-result]');
     const accent=overlay?.querySelector('.enemy-counter__impact');
     if(overlay&&throwing){
      audit.throwing=true;
      if(result||accent)audit.earlyResult=true;
     }
     if(result)audit.result=result.dataset.combatResult;
     if(accent)audit.accent=true;
    };
    const observer=new MutationObserver(()=>queueMicrotask(observe));
    observer.observe(document.querySelector('.chapter-live'),{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
    window.__combatPolish={audit,observer};
   })()`);
  const metric=await sample(cdp,'iphone-combat-stage-'+stage,`
   const execute=document.querySelector('.choice-inspect__text-button--execute');
   execute.click();execute.click();
   await new Promise(resolve=>requestAnimationFrame(resolve));
   if(!document.querySelector('.chapter-bag-access')?.disabled||!execute.disabled)throw Error('Combat flight controls not locked');
  `,3900);
  const polish=await cdp.eval('(()=>{const p=window.__combatPolish;p.observer.disconnect();delete window.__combatPolish;return p.audit})()');
  assert(polish.trail&&polish.burst===5&&polish.damage&&polish.throwing&&!polish.earlyResult,'impact sequence '+JSON.stringify(polish));
  assert(polish.result===(stage===1?'evade':'hit')&&polish.accent===(stage===2),'counter result '+JSON.stringify(polish));
  const pace=polish.pace;
  assert(pace.previewAt!==null&&pace.counterAt!==null&&pace.counterDoneAt!==null&&pace.readyAt!==null&&pace.previewAt<pace.counterDoneAt&&pace.lockedDuringCounter&&pace.bagLockedDuringCounter&&!pace.earlyUnlock,'counter preview/lock '+JSON.stringify(pace));
  assert(pace.readyAt-pace.counterDoneAt<=100,'extra visual lock after counter '+JSON.stringify(pace));
  pace.postCounterWaitMs=Number((pace.readyAt-pace.counterDoneAt).toFixed(1));
  const after=await waitFor(async()=>{const s=await read(cdp);return !s.enemyCounter&&s.log.length>state.log.length?s:null},10000,'counter settlement');
  for(const field of ['player','enemy','hand','drawPile','discardPile','rngSeed','log','conditions','enemyCounter','mode','sceneId','bag'])
   assert(same(after[field],expected[field]),'stage '+stage+' mismatch '+field);
  assert(await cdp.eval('!document.querySelector(".chapter-bag-access")?.disabled'),'bag did not unlock');
  const result={stage,enemyHPBefore:state.enemy.health,enemyHPAfter:after.enemy.health,playerHPBefore:state.player.health,playerHPAfter:after.player.health,resourceBefore:state.player.resource,resourceAfter:after.player.resource,staminaBefore:state.player.stamina,staminaAfter:after.player.stamina,skill:'pressure',settledOnce:true,polish,metric};
  results.push(result);console.log('COMBAT JOURNEY '+JSON.stringify(result));
 }
 return results;
}
