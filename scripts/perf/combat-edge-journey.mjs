// Real UI combat edge cases, isolated fixture saves. No reducer calls from the browser.
import {installCombatAudioProbe,collectCombatAudio,validateCombatAudio} from './combat-audio-probe.mjs';
const KEY='ember-chronicles-prototype-v1';
const assert=(ok,msg)=>{if(!ok)throw Error('COMBAT EDGE: '+msg)};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export async function combatEdgeJourney(cdp,fixtures,ready,waitFor,sample){
 const cases=[[320,568,true,false],[360,640,true,true],[844,390,false,false],[1366,900,false,false],[390,844,true,false],[430,932,true,false],[390,844,true,false],[390,844,true,false]];
 const weapons={wrench_hit:['扳手重擊','swing'],pen_thrust:['鋼筆突刺','thrust'],camera_swing:['相機甩擊','tumble'],flashlight_strike:['手電筒格擋反擊','guard'],hook_snap:['掛鉤勾擊','hook']};
 const results=[];
 const savedAudio=await cdp.eval('localStorage.getItem("ember-audio-v03")');
 fixtures=[...fixtures,fixtures[0]]; // Repeat the identical heavy fixture with effects muted.
 cases.push([390,844,true,false]);
 try{
  for(let i=0;i<fixtures.length;i++){
   const {state,expected,damage,kind,card}=fixtures[i], [width,height,mobile,reduced]=cases[i];
   await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,mobile,deviceScaleFactor:mobile?3:1});
   await cdp.send('Emulation.setEmulatedMedia',{features:reduced?[{name:'prefers-reduced-motion',value:'reduce'}]:[]});
   const [label,profile]=weapons[card];
   const muted=i===fixtures.length-1;
   const priorDocument=await cdp.eval('performance.timeOrigin');
   await cdp.eval('localStorage.setItem("ember-audio-v03",'+JSON.stringify(JSON.stringify({muted,master:.95,music:0,ambience:0,effects:1}))+');localStorage.setItem('+JSON.stringify(KEY)+','+JSON.stringify(JSON.stringify(state))+');location.hash="#/chapter";location.reload()');
   await waitFor(()=>cdp.eval('performance.timeOrigin!=='+priorDocument),28000,'new combat document');
   await ready(cdp,'.chapter-live',28000);
   await waitFor(()=>cdp.eval('document.querySelector(".chapter-kicker")?.textContent.includes('+JSON.stringify('MISSION 0'+state.stageId)+')'),15000,'fixture stage '+state.stageId);
   const loaded=await cdp.eval('JSON.parse(localStorage.getItem('+JSON.stringify(KEY)+'))');
   for(const field of ['stageId','profession','enemy','player','rngSeed','bag'])assert(same(loaded[field],state[field]),'fixture mismatch '+field);
   await installCombatAudioProbe(cdp);
   const click=async(selector,trusted=false)=>{
    await waitFor(()=>cdp.eval('(()=>{const e=document.querySelector('+JSON.stringify(selector)+');return !!e&&!e.disabled})()'),15000,selector);
    if(!trusted){await cdp.eval('document.querySelector('+JSON.stringify(selector)+').click()');return;}
    // The expanded choice field has a finite 420ms bloom. A present button is
    // not yet a stable pointer target while its ancestor is scaling.
    const rect=await waitFor(()=>cdp.eval('(()=>{const e=document.querySelector('+JSON.stringify(selector)+');if(!e||e.disabled)return null;const field=e.closest(".choice-cloud__field");if(field?.getAnimations().some(a=>a.animationName==="choice-bloom-v11"&&(a.pending||a.playState==="running")))return null;e.scrollIntoView({block:"nearest",behavior:"instant"});const q=e.getBoundingClientRect(),x=q.x+q.width/2,y=q.y+q.height/2;return q.width>0&&q.height>0&&document.elementFromPoint(x,y)?.closest('+JSON.stringify(selector)+')===e?{x,y}:null})()'),15000,'stable trusted attack target '+selector);
    await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',...rect,button:'left',buttons:1,clickCount:1});
    await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',...rect,button:'left',buttons:0,clickCount:1});
   };
   const choice='.choice-word[aria-label^="'+label+'，"]';
   const group='.choice-cloud--grouped:not(.choice-cloud--expanded) .choice-word[aria-label^="攻擊取向，"]';
   try{
    const available=await waitFor(()=>cdp.eval('(()=>{const a=document.querySelector('+JSON.stringify(choice)+'),g=document.querySelector('+JSON.stringify(group)+');return a&&!a.disabled?"choice":g&&!g.disabled?"group":null})()'),15000,'attack group or '+label);
    if(available==='group')await click(group);
    await click(choice,true);
    // Audio unlocking alone is not evidence that React selected the weapon.
    await waitFor(()=>cdp.eval('(()=>{const title=document.querySelector(".choice-inspect .action-object-panel__foreground h3"),execute=document.querySelector(".choice-inspect__text-button--execute");return title?.textContent=== '+JSON.stringify(label)+'&&!!execute&&!execute.disabled})()'),15000,'selected attack detail '+label);
    if(!muted)await waitFor(()=>cdp.eval('window.__combatAudio.contexts.some(c=>c.state==="running")'),10000,'combat audio unlocked');
   }catch(error){
    const choices=await cdp.eval('({options:Array.from(document.querySelectorAll(".choice-word"),e=>({label:e.getAttribute("aria-label"),disabled:e.disabled})),selected:document.querySelector(".choice-inspect h3")?.textContent??null,execute:!!document.querySelector(".choice-inspect__text-button--execute"),route:location.hash})');
    throw Error('Combat fixture '+card+' stage '+state.stageId+' '+error.message+' choices='+JSON.stringify(choices));
   }
   await cdp.eval('window.__combatAudio.events.length=0');
   const geometry=await cdp.eval(`(()=>{const el=document.querySelector('.choice-inspect__text-button--execute');const frame=document.querySelector('.game-frame');if(!el||!frame)throw Error('Selected attack detail disappeared before geometry');const f=frame.getBoundingClientRect();el.scrollIntoView({block:'nearest'});const q=el.getBoundingClientRect();return {width:q.width,height:q.height,within:q.left>=f.left-2&&q.right<=f.right+2&&q.top>=-2&&q.bottom<=innerHeight+2,overflow:document.documentElement.scrollWidth>innerWidth+1,frame:Math.round(f.width)}})()`);
   assert(geometry.width>0&&geometry.height>0&&geometry.within&&!geometry.overflow&&(width<700||geometry.frame===390),'execute geometry '+JSON.stringify(geometry));
   const metric=await sample(cdp,'combat-edge-'+i,`
    const audit={rays:0,visibleFlight:false,profile:null,animation:null,duration:null,poses:{},damage:false,counter:null,early:false,resultVisible:false,hitTime:null,resultTime:null,defeatTime:null};
    window.__edgeAudit=audit;
    const inspect=()=>{
     const flight=document.querySelector('.combat-projectile');
     if(flight&&getComputedStyle(flight).display!=='none'){audit.visibleFlight=true;audit.profile=flight.dataset.weaponMotion;audit.animation=getComputedStyle(flight).animationName;audit.duration=getComputedStyle(flight).animationDuration;}
     const model=document.querySelector('.scene-art [data-enemy-pose]');
     const svg=model?.querySelector('svg');
     if(model&&svg)audit.poses[model.dataset.enemyPose]=getComputedStyle(svg).animationName;
     const burst=document.querySelector('.combat-impact-burst');
     if(burst)audit.rays=Math.max(audit.rays,burst.children.length);
     if(document.querySelector('.enemy-presence__damage'))audit.damage=true;
     const result=document.querySelector('[data-combat-result]');
     if(result){audit.counter=result.dataset.combatResult;audit.resultTime??=performance.now();audit.resultVisible=getComputedStyle(result).opacity!=='0'}
     if(result&&document.querySelector('.enemy-counter__status')?.textContent.includes('敵方投擲中'))audit.early=true;
     if(document.querySelector('.mission-cinematic--defeat'))audit.defeatTime??=performance.now();
    };
    const edgeObserver=new MutationObserver(inspect);edgeObserver.observe(document.querySelector('.game-frame'),{childList:true,subtree:true,attributes:true,attributeFilter:['data-enemy-pose']});
    window.__edgeObserver=edgeObserver;
    const execute=document.querySelector('.choice-inspect__text-button--execute');execute.click();execute.click();
   `,kind==='fatal'?6200:4400);
   const audit=await cdp.eval('(()=>{window.__edgeObserver.disconnect();const a=window.__edgeAudit;delete window.__edgeObserver;delete window.__edgeAudit;return a})()');
   assert(audit.damage===(damage>0)&&audit.rays===(reduced||damage===0?0:damage>=8?8:5)&&audit.visibleFlight===!reduced&&!audit.early,'motion audit '+JSON.stringify(audit));
   if(!reduced)assert(audit.profile===profile&&audit.animation==='v0873-weapon-flight'&&audit.duration==='0.51s','weapon profile '+JSON.stringify(audit));
   const poses=kind==='win'?['fallen']: [damage===0?'evade':damage>=8?'heavy':'normal','windup','throwing','recover'];
   const animations={normal:'v0874-recoil',heavy:'v0874-heavy',evade:'v0874-evade',windup:'v0874-windup',throwing:'v0874-release',recover:'v0874-recover',fallen:'v0874-fall'};
   for(const pose of poses)assert(audit.poses[pose]===(reduced?'none':animations[pose]),'actor pose '+pose+' '+JSON.stringify(audit.poses));
   if(kind==='miss')assert(!audit.damage&&audit.rays===0&&audit.counter==='hit','miss committed feedback '+JSON.stringify(audit));
   const after=await waitFor(async()=>{const s=await cdp.eval('JSON.parse(localStorage.getItem('+JSON.stringify(KEY)+'))');return s?.mode===expected.mode&&s.sceneId===expected.sceneId&&!s.enemyCounter&&s.log.length>state.log.length?s:null},10000,'edge settled');
   for(const field of ['player','enemy','bag','rngSeed','log','conditions','mode','sceneId','outcome','chapterProgress'])assert(same(after[field],expected[field]),'state mismatch '+field);
   if(kind==='fatal'){
    assert(audit.counter==='hit'&&audit.defeatTime!==null&&audit.resultTime!==null&&audit.defeatTime-audit.resultTime>=2600,'fatal result readability '+JSON.stringify(audit));
    await ready(cdp,'.mission-cinematic--defeat');
    await click('.mission-cinematic__skip');await ready(cdp,'[data-mission-hub]');
   }else if(kind==='win'){assert(audit.counter===null,'enemy retaliated after lethal blow');assert(await cdp.eval('!document.querySelector(".chapter-bag-access")?.disabled'),'loot still locked')}
   else assert(audit.counter!==null,'missing counter result');
   const audio=await collectCombatAudio(cdp);
   validateCombatAudio(audio,{profile,damage,kind,counter:audit.counter,enemyHP:state.enemy.health,muted});
   const row={kind,card,width,height,reduced,damage,geometry,audit,metric,muted,audio};results.push(row);console.log('COMBAT EDGE '+JSON.stringify(row));
  }
  return results;
 }finally{
  await cdp.eval('(()=>{window.__combatAudio?.restore();delete window.__combatAudio;'+(savedAudio===null?'localStorage.removeItem("ember-audio-v03")':'localStorage.setItem("ember-audio-v03",'+JSON.stringify(savedAudio)+')')+'})()');
  await cdp.send('Emulation.setEmulatedMedia',{features:[]});
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:3});
 }
}
