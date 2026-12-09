// Production-page functional audit in the existing isolated CI Chrome profile.
// Only fixture setup writes localStorage; all tested gameplay changes are through UI.
const SAVE='ember-chronicles-prototype-v1';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const assert=(ok,message)=>{if(!ok)throw Error('PLAYER JOURNEY: '+message)};
const read=cdp=>cdp.eval('JSON.parse(localStorage.getItem('+JSON.stringify(SAVE)+'))');
export async function playerJourney(cdp,rootUrl,seeds,ready,waitFor){
 const checks=[];
 const check=(name,details={})=>{checks.push({name,...details});console.log('PLAYER JOURNEY '+JSON.stringify(checks.at(-1)))};
 const saved=async(fn,label)=>waitFor(async()=>{const s=await read(cdp);return fn(s)?s:null},10000,label);
 const click=async selector=>{
  await waitFor(()=>cdp.eval('(()=>{const el=document.querySelector('+JSON.stringify(selector)+');return !!el&&!el.disabled})()'),15000,selector);
  await cdp.eval('document.querySelector('+JSON.stringify(selector)+').click()');
 };
 const button=async(text,scope='')=>{
  const expr='Array.from(document.querySelectorAll('+JSON.stringify(scope?scope+' button':'button')+')).find(el=>el.textContent.trim().includes('+JSON.stringify(text)+')&&!el.disabled)';
  await waitFor(()=>cdp.eval('Boolean('+expr+')'),15000,text);
  await cdp.eval('('+expr+').click()');
 };
 const route=async(path,selector)=>{
  await cdp.eval('location.hash='+JSON.stringify('#'+path));
  await ready(cdp,selector,28000);
  assert(await cdp.eval('location.hash')==='#'+path,'wrong route '+path);
 };
 const reload=async(path,state,selector)=>{
  await cdp.eval('localStorage.setItem('+JSON.stringify(SAVE)+','+JSON.stringify(JSON.stringify(state))+');location.hash='+JSON.stringify('#'+path)+';location.reload()');
  await ready(cdp,selector,28000);
  await saved(s=>s.mode===state.mode&&s.stageId===state.stageId,'fixture loaded');
 };
 const close=async selector=>{await click(selector);await waitFor(()=>cdp.eval('!document.querySelector('+JSON.stringify(selector)+')'),10000,'dialog close')};
 // Keep real timers and rAF; shift only civil time for reproducible noon market/rest rules.
 const clock=await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{const real=Date.now.bind(Date);const offset=Date.parse('2026-12-07T04:00:00Z')-real();Date.now=()=>real()+offset})()`});
 try{
  const home=structuredClone(seeds.home);
  home.player.health=5;home.player.stamina=5;home.chapterProgress={completed:[],unlocked:1};
  await reload('/warehouse',home,'.warehouse-viewport');
  const initial=await read(cdp);
  await click('button[aria-label="將乾糧餅乾存入倉庫"]');
  await saved(s=>s.bag.biscuit===1&&s.warehouse.biscuit===1,'deposit');
  await button('據點倉庫','.view-tabs');
  await click('button[aria-label="將乾糧餅乾領到背包"]');
  const withdrawn=await saved(s=>s.bag.biscuit===2&&!s.warehouse.biscuit,'withdraw');
  assert(withdrawn.economy.coins===initial.economy.coins,'warehouse changed coins');
  check('warehouse-roundtrip',{bag:withdrawn.bag.biscuit,warehouse:withdrawn.warehouse.biscuit??0});
  await route('/black-market','.market-v081__catalog');
  await click('.market-v12__offer[aria-label^="繃帶，"]');
  await ready(cdp,'.market-v10__detail');
  await click('.market-v10__trade');
  const bought=await saved(s=>s.economy.marketStock['medic:bandage']===1,'buy bandage');
  assert(bought.economy.coins===withdrawn.economy.coins-90&&bought.bag.bandage===1&&bought.economy.marketPurchases===withdrawn.economy.marketPurchases+1,'market wallet/stock mismatch');
  check('market-buy',{coins:bought.economy.coins,bandage:bought.bag.bandage,stock:bought.economy.marketStock['medic:bandage']});
  await route('/warehouse','.warehouse-viewport');
  await click('button[aria-label="查看繃帶詳細資料"]');
  await button('使用物品','.warehouse-v11__detail');
  const healed=await saved(s=>s.player.health===7&&!s.bag.bandage,'use bandage');
  check('consumable',{hpBefore:bought.player.health,hpAfter:healed.player.health});
  await route('/town/outer-ring','[data-town-facility="inn"]');
  await click('[data-town-facility="inn"]');
  await ready(cdp,'.inn-rest-dialog');
  await button('確認休息','.inn-rest-dialog');
  const rested=await saved(s=>s.town.restsToday===1,'paid rest');
  assert(rested.economy.coins===healed.economy.coins-15&&rested.player.stamina===rested.player.maxStamina,'rest payment or recovery mismatch');
  await click('.rest-cinematic__skip');
  await waitFor(()=>cdp.eval('!document.querySelector(".rest-cinematic")'),10000,'rest cinematic ended');
  check('town-rest',{coins:rested.economy.coins,stamina:rested.player.stamina,restsToday:rested.town.restsToday});
  for(const [path,selector] of [['/cards','.cards-v0820__heading'],['/character','.character-page__header'],['/settings','.settings-page'],['/town/classic','h1'],['/world-map','.world-map-page']]){
   await route(path,selector);check('route-'+path);
  }
  assert(await cdp.eval('document.querySelector(".map-point[aria-label^=\\"第 2 關，\\"]").disabled'),'stage 2 not locked');
  const enter=async stage=>{
   await click('.map-point[aria-label^="第 '+stage+' 關，"]');
   await ready(cdp,'.preparation-page');
   await saved(s=>s.stageId===stage,'stage selection');
   const s=await read(cdp);
   await ready(cdp,'[data-combat-readiness]');
   assert(await cdp.eval('document.querySelector("[data-combat-readiness]").textContent.includes("4→4 · 6→6 · 8→8")'),'unarmored readiness projection');
   assert(await cdp.eval('document.querySelector(\'button[aria-label*="鋼筆突刺，"]\').textContent.includes("體力 -1")'),'scaled attack stamina display');
   if(!s.attackDeck.includes('pen_thrust'))await click('button[aria-label^="加入鋼筆突刺，"]');
   await saved(s=>s.attackDeck.includes('pen_thrust'),'prepare attack');
   await click('.preparation-footer__actions .primary-button');
   await ready(cdp,'.chapter-live');
   const started=await saved(s=>s.mode==='adventure'&&s.stageId===stage&&s.sceneId==='gate','mission start');
   assert(started.bag.pen>=1,'prepared weapon absent');
   await click('.mission-cinematic__skip');
   await waitFor(()=>cdp.eval('!document.querySelector(".mission-cinematic")'),10000,'entry cinematic ended');
   check('mission-'+stage+'-entry',{attempt:started.attempt,enemy:started.enemy.id});
   await cdp.eval('location.hash="#/warehouse"');
   await waitFor(()=>cdp.eval('location.hash==="#/chapter"&&!!document.querySelector(".chapter-live")'),10000,'mission navigation lock');
   check('mission-'+stage+'-navigation-lock');
   await click('.chapter-bag-access');
   await ready(cdp,'.field-bag-dialog');
   assert(await cdp.eval('document.querySelector(".field-bag-dialog [data-combat-readiness]")?.textContent.includes("4→4 · 6→6 · 8→8")'),'field bag defense projection');
   assert(await cdp.eval('document.querySelector(".field-bag-dialog [data-combat-readiness]")?.textContent.includes("背包回血用品")'),'field bag healing readiness');
   await close('button[aria-label="關閉隨身背包"]');
   await click('button[aria-label="閱讀完整劇情"]');
   await ready(cdp,'.game-story-modal');
   await close('button[aria-label="關閉劇情詳情"]');
   const choice=stage===1?'觀察周圍':'沿牆尋找痕跡';
   const group=await cdp.eval('Boolean(document.querySelector(".choice-cloud--grouped:not(.choice-cloud--expanded)"))');
   if(group)await click('.choice-word[aria-label^="觀察分析，"]');
   await click('.choice-word[aria-label^="'+choice+'，"]');
   await click('.choice-inspect__text-button--execute');
   const next=await waitFor(async()=>{
    if(await cdp.eval('Boolean(document.querySelector(".skill-confirm-dialog"))'))await button('仍然直接使用','.skill-confirm-dialog');
    const s=await read(cdp);return s.sceneId==='survey'?s:null;
   },15000,'guaranteed observation');
   check('mission-'+stage+'-observation',{scene:next.sceneId,hunger:next.player.hunger});
   return next;
  };
  const first=await enter(1);
  await click('.choice-stage__retreat');await ready(cdp,'.modal-panel');
  await button('留下來','.modal-panel');
  assert((await read(cdp)).mode==='adventure','cancel retreat ended mission');
  await click('.choice-stage__retreat');await button('承擔代價，撤退','.modal-panel');
  const result=await saved(s=>s.mode==='result','retreat settlement');
  assert(['retreat','defeat'].includes(result.outcome),'wrong retreat outcome');
  await click('.mission-cinematic__skip');
  await saved(s=>s.mode==='home','return hub');
  check('mission-1-retreat',{outcome:result.outcome});
  // Explicit boundary fixture: do not pretend the preceding retreat was a victory.
  // Exercise the actual loot confirmation and unlock transition independently.
  const loot={...structuredClone(first),sceneId:'loot'};
  await reload('/chapter',loot,'.chapter-live');
  const finishLoot=async stage=>{
   const group=await cdp.eval('Boolean(document.querySelector(".choice-cloud--grouped:not(.choice-cloud--expanded)"))');
   if(group)await click('.choice-word[aria-label^="移動與潛行，"]');
   await click('.choice-word[aria-label^="'+(stage===1?'結束搜查':'帶著證物離開')+'，"]');
   await ready(cdp,'.mission-exit-dialog');
   await button('確定結束','.mission-exit-dialog');
   const won=await saved(s=>s.mode==='result'&&s.outcome==='victory','victory');
   assert(won.chapterProgress.completed.includes(stage)&&won.chapterProgress.unlocked>=stage+1,'unlock not saved');
   await click('.mission-cinematic__skip');
   await saved(s=>s.mode==='home','victory return');
   check('mission-'+stage+'-loot-boundary',{completed:won.chapterProgress.completed,unlocked:won.chapterProgress.unlocked,fixture:true});
  };
  await finishLoot(1);
  await route('/world-map','.world-map-page');
  const second=await enter(2);
  await reload('/chapter',{...structuredClone(second),sceneId:'loot'},'.chapter-live');
  await finishLoot(2);
  await route('/world-map','.world-map-page');
  await click('.map-point[aria-label^="第 3 關，"]');
  await ready(cdp,'.map-stage-hint');
  assert(await cdp.eval('location.hash')==='#/world-map','planned stage became playable');
  const before=await read(cdp);
  await cdp.eval('location.reload()');
  await ready(cdp,'.world-map-page',28000);
  const after=await saved(s=>s.mode==='home'&&s.chapterProgress.unlocked===3,'reload progress');
  for(const field of ['chapterProgress','economy','bag','warehouse','rngSeed'])assert(same(before[field],after[field]),'reload changed '+field);
  check('planned-stage-and-reload',{completed:after.chapterProgress.completed,unlocked:after.chapterProgress.unlocked,coins:after.economy.coins});
  return checks;
 }finally{await cdp.send('Page.removeScriptToEvaluateOnNewDocument',{identifier:clock.identifier})}
}
