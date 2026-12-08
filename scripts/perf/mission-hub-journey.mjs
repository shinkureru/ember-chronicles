// Isolated production new-player and legacy save acceptance; no real user saves.
const KEY='ember-chronicles-prototype-v1';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const check=(ok,msg)=>{if(!ok)throw Error('MISSION HUB: '+msg)};
const read=cdp=>cdp.eval('JSON.parse(localStorage.getItem('+JSON.stringify(KEY)+'))');
export async function missionHubJourney(cdp,seeds,ready,waitFor,sample){
 const result={viewports:[],fresh:false,legacyHome:false,legacyMission:false};
 const save=async(predicate,label)=>waitFor(async()=>{const s=await read(cdp);return s&&predicate(s)?s:null},10000,label);
 const load=async(state,path,selector)=>{
  await cdp.eval('localStorage.setItem('+JSON.stringify(KEY)+','+JSON.stringify(JSON.stringify(state))+');location.hash='+JSON.stringify('#'+path)+';location.reload()');
  await ready(cdp,selector,28000);
 };
 const click=async(selector)=>{
  await waitFor(()=>cdp.eval('Boolean(document.querySelector('+JSON.stringify(selector)+'))'),10000,selector);
  await cdp.eval('document.querySelector('+JSON.stringify(selector)+').click()');
 };
 const noShelter=()=>cdp.eval('!document.querySelector(".shelter-home-page,.onboarding-shelter-list,.shelter-drawer,[data-furniture-marker],[data-shelter-id]")');
 await load(seeds.fresh,'/','.onboarding-page--story');
 await click('.onboarding-skip');
 await ready(cdp,'.onboarding-page--tutorial');
 for(let i=0;i<3;i++){
  await click('.onboarding-next');
  if(i<2)await save(s=>s.onboarding.tutorialStep===i+1,'tutorial next');
 }
 await ready(cdp,'[data-profession-id="journalist"]');
 check(await noShelter(),'fresh player saw shelter');
 await save(s=>s.onboarding.phase==='complete'&&s.onboarding.shelter==='warehouse','compat default');
 await click('[data-profession-id="journalist"]');
 await ready(cdp,'[data-chapter-entry="main"]');
 const fresh=await save(s=>s.profession==='journalist','profession selected');
 check(fresh.economy.coins===9999,'starter coins changed');
 result.fresh=true;
 await click('[data-chapter-entry="main"]');
 await ready(cdp,'.world-map-page');
 await click('.city-map-back-shelter');
 await ready(cdp,'[data-mission-hub]');
 const old=structuredClone(seeds.home);
 old.onboarding.shelter='bunker';old.shelterOwned=['bed','radio'];old.economy.coins=4321;
 await load(old,'/','[data-mission-hub]');
 const restored=await save(s=>s.onboarding.shelter==='bunker','legacy shelter retained');
 for(const key of ['economy','bag','warehouse','shelterOwned','shelterBuildOrder','chapterProgress'])check(same(restored[key],old[key]),'legacy home changed '+key);
 check(await noShelter(),'legacy home mounted shelter');
 result.legacyHome=true;
 for(const [width,height,mobile] of [[320,568,true],[360,640,true],[390,844,true],[430,932,true],[844,390,false],[1366,900,false]]){
  await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,mobile,deviceScaleFactor:mobile?3:1});
  const m=await cdp.eval(`(async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const f=document.querySelector('.game-frame').getBoundingClientRect(),hub=document.querySelector('[data-mission-hub]');
   const links=[...hub.querySelectorAll('.mission-hub__entry,.mission-hub__links a')];
   const fits=links.length===6&&links.every(el=>{const q=el.getBoundingClientRect();return q.width>0&&q.height>=44&&q.left>=f.left-2&&q.right<=f.right+2});
   const last=links.at(-1);last.scrollIntoView({block:'nearest'});const a=last.getBoundingClientRect(),b=hub.getBoundingClientRect();
   const canReach=a.bottom<=b.bottom+2&&a.top>=b.top-2;
   hub.scrollTop=0;
   return {frame:Math.round(f.width),fits,canReach,overflow:document.documentElement.scrollWidth>innerWidth+1};
  })()`);
  check(m.fits&&m.canReach&&!m.overflow&&(width<700||m.frame===390),'responsive '+width+'x'+height+' '+JSON.stringify(m));
  result.viewports.push({width,height,...m});console.log('MISSION HUB RESPONSIVE '+JSON.stringify(result.viewports.at(-1)));
 }
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:3});
 result.metric=await sample(cdp,'iphone-mission-hub-idle','void 0',1600);
 const pending=structuredClone(seeds.combat[0].state);delete pending.onboarding;
 pending.shelterOwned=['bed','radio'];pending.economy.coins=5432;
 await load(pending,'/','.chapter-live');
 const resumed=await save(s=>s.onboarding.phase==='complete'&&s.mode==='adventure','legacy mission resumes');
 for(const key of ['player','enemy','economy','bag','warehouse','rngSeed','chapterProgress','shelterOwned','shelterBuildOrder'])check(same(resumed[key],pending[key]),'legacy mission changed '+key);
 check(await noShelter(),'legacy mission mounted shelter');
 result.legacyMission=true;
 console.log('MISSION HUB JOURNEY '+JSON.stringify(result));
 return result;
}
