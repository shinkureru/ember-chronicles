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
  const metric=await sample(cdp,'iphone-combat-stage-'+stage,`
   const execute=document.querySelector('.choice-inspect__text-button--execute');
   execute.click();execute.click();
   await new Promise(resolve=>requestAnimationFrame(resolve));
   if(!document.querySelector('.chapter-bag-access')?.disabled||!execute.disabled)throw Error('Combat flight controls not locked');
  `,3900);
  const after=await waitFor(async()=>{const s=await read(cdp);return !s.enemyCounter&&s.log.length>state.log.length?s:null},10000,'counter settlement');
  for(const field of ['player','enemy','hand','drawPile','discardPile','rngSeed','log','conditions','enemyCounter','mode','sceneId','bag'])
   assert(same(after[field],expected[field]),'stage '+stage+' mismatch '+field);
  assert(await cdp.eval('!document.querySelector(".chapter-bag-access")?.disabled'),'bag did not unlock');
  const result={stage,enemyHPBefore:state.enemy.health,enemyHPAfter:after.enemy.health,playerHPBefore:state.player.health,playerHPAfter:after.player.health,resourceBefore:state.player.resource,resourceAfter:after.player.resource,staminaBefore:state.player.stamina,staminaAfter:after.player.stamina,skill:'pressure',settledOnce:true,metric};
  results.push(result);console.log('COMBAT JOURNEY '+JSON.stringify(result));
 }
 return results;
}
