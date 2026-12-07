// CI-only real browser fixture; never bundled into dist.
import {build} from 'esbuild';
export async function subscriptionSmoke(cdp){
 const source=`
 import React,{memo} from 'react';
 import {createRoot} from 'react-dom/client';
 import {flushSync} from 'react-dom';
 import {GameProvider,useGame,useGameNavigation,useGameScene,useGameWorld,useGameVitals,useGameActions} from './src/app/GameContext';
 import Hud from './src/components/Hud';
 import {makeInitialState} from './src/game/state/initial';
 // A private fixture save only, no DEV reducer and no production storage access.
 const now=Date.parse('2026-12-07T04:00:00Z');Date.now=()=>now;
 const seed=makeInitialState();seed.onboarding.phase='complete';seed.onboarding.shelter='warehouse';seed.player.health=3;seed.bag.bandage=1;
 const saves=new Map([['ember-chronicles-prototype-v1',JSON.stringify(seed)]]);
 Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:key=>saves.get(key)??null,setItem:(key,value)=>saves.set(key,value),removeItem:key=>saves.delete(key)}});
 const counts={legacy:0,nav:0,scene:0,clock:0,vitals:0,actions:0};
 let latest,dispatch;
 const Nav=memo(()=>{useGameNavigation();counts.nav++;return null});
 const Scene=memo(()=>{useGameScene();counts.scene++;return null});
 const Clock=memo(()=>{useGameWorld();counts.clock++;return null});
 const Vitals=memo(()=>{useGameVitals();counts.vitals++;return null});
 const Actions=memo(()=>{dispatch=useGameActions().dispatch;counts.actions++;return null});
 function Legacy(){latest=useGame().state;counts.legacy++;
  return React.createElement(React.Fragment,null,React.createElement(Nav),React.createElement(Scene),React.createElement(Clock),React.createElement(Vitals),React.createElement(Actions),React.createElement(Hud));
 }
 const root=createRoot(document.querySelector('#subscription-test'));
 flushSync(()=>root.render(React.createElement(GameProvider,null,React.createElement(Legacy))));
 const copy=()=>({...counts});
 const delta=(before)=>Object.fromEntries(Object.keys(counts).map(k=>[k,counts[k]-before[k]]));
 const clockText=()=>document.querySelector('.hud__time').textContent;
 const hp=()=>Number(document.querySelector('[data-hud-meter="red"] [role="progressbar"]').getAttribute('aria-valuenow'));
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const before=copy(),textBefore=clockText(),hpBefore=hp();
 flushSync(()=>dispatch({type:'WORLD_CLOCK_SYNC',nowMs:Date.now()+120000}));
 const tick=delta(before),textAfter=clockText();
 assert(tick.legacy===1&&tick.clock===1&&tick.nav===0&&tick.scene===0&&tick.vitals===0&&tick.actions===0,'clock tick render isolation '+JSON.stringify(tick));
 assert(textBefore!==textAfter&&hp()===hpBefore,'clock/HUD DOM stale');
 // Settle real civil time before measuring a non-clock action.
 flushSync(()=>dispatch({type:'WORLD_CLOCK_SYNC'}));
 const beforeHp=copy();
 flushSync(()=>dispatch({type:'USE_ITEM',itemId:'bandage'}));
 const health=delta(beforeHp);
 assert(health.legacy===1&&health.vitals===1&&health.nav===0&&health.scene===0&&health.clock===0&&health.actions===0,'health render isolation '+JSON.stringify(health));
 assert(hpBefore===3&&hp()===5&&latest.player.health===5&&!latest.bag.bandage,'HUD HP/consumption did not update');
 assert(JSON.parse(saves.get('ember-chronicles-prototype-v1')).player.health===5,'real health mutation was not saved');
 const beforeProfession=copy();
 flushSync(()=>dispatch({type:'SELECT_PROFESSION',profession:'journalist'}));
 const profession=delta(beforeProfession);
 assert(profession.nav===1&&profession.vitals===1&&profession.actions===0,'profession projection stale '+JSON.stringify(profession));
 const result={clockTick:tick,healthChange:health,professionChange:profession,hud:{clockChanged:textBefore!==textAfter,healthBefore:hpBefore,healthAfter:5}};
 flushSync(()=>root.unmount());
 window.__subscriptionResult=result;
 `;
 const output=await build({stdin:{contents:source,resolveDir:process.cwd(),sourcefile:'subscription-fixture.tsx',loader:'tsx'},bundle:true,platform:'browser',format:'iife',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"','import.meta.env.BASE_URL':'"/"','import.meta.env.DEV':'false'},write:false,logLevel:'silent'});
 await cdp.send('Page.navigate',{url:'data:text/html,<div id="subscription-test"></div>'});
 const deadline=Date.now()+10000;
 let ready=false;
 while(Date.now()<deadline){try{ready=await cdp.eval('Boolean(document.querySelector("#subscription-test"))');if(ready)break}catch{}await new Promise(r=>setTimeout(r,50))}
 if(!ready)throw Error('Subscription fixture page missing');
 await cdp.eval(output.outputFiles[0].text);
 const result=await cdp.eval('window.__subscriptionResult');
 if(!result)throw Error('Subscription fixture did not complete');
 console.log('REACT SUBSCRIPTIONS '+JSON.stringify(result));
 return result;
}
