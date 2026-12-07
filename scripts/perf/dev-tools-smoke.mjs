// Browser-only isolated test harness; never ships with player assets.
import {build} from 'esbuild';
export async function devToolsSmoke(cdp){
 const source=`
 import React from 'react';
 import {createRoot} from 'react-dom/client';
 import {flushSync} from 'react-dom';
 import {GameProvider} from './src/app/GameContext';
 import DevPage from './src/features/dev/DevPage';
 import {makeInitialState} from './src/game/state/initial';
 const now=Date.parse('2026-12-07T04:00:00Z');Date.now=()=>now;
 const seed=makeInitialState('journalist');seed.onboarding.shelter='warehouse';
 const key='ember-chronicles-prototype-v1',saves=new Map([[key,JSON.stringify(seed)]]);
 let writes=0;
 Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>saves.get(k)??null,setItem:(k,v)=>{writes++;saves.set(k,v)},removeItem:k=>saves.delete(k)}});
 const root=createRoot(document.querySelector('#dev-fixture'));
 flushSync(()=>root.render(React.createElement(GameProvider,null,React.createElement(DevPage))));
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const click=q=>{const el=document.querySelector(q);assert(el,'missing '+q);flushSync(()=>el.click())};
 window.runDevFixture=async()=>{
  const before=saves.get(key),count=writes;
  click('[data-dev-catalog]');click('[data-dev-save]');
  assert(document.querySelectorAll('[role=status]').length>=2,'diagnostic failed');
  click('[data-dev-start]');
  click('[data-dev-step=CHOOSE]');
  click('[data-dev-replay]');
  assert(document.querySelector('[data-dev-replay-result]').textContent==='重播一致','replay mismatch');
  assert(saves.get(key)===before&&writes===count,'sandbox changed live save');
  click('[data-dev-monitor]');
  await new Promise(r=>setTimeout(r,1300));
  const metrics=document.querySelector('[data-dev-metrics]')?.textContent;
  assert(metrics?.includes('FPS'),'no visible monitoring sample');
  click('[data-dev-monitor]');
  assert(!document.querySelector('[data-dev-metrics]'),'monitor still showing after off');
  flushSync(()=>root.unmount());
  return {diagnostics:true,replay:true,saveUnchanged:true,monitor:metrics,monitorStopped:true};
 };
 `;
 const output=await build({stdin:{contents:source,resolveDir:process.cwd(),sourcefile:'dev-tools-fixture.tsx',loader:'tsx'},bundle:true,platform:'browser',format:'iife',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"','import.meta.env.BASE_URL':'"/"','import.meta.env.DEV':'true'},write:false,logLevel:'silent'});
 await cdp.send('Page.navigate',{url:'data:text/html,<div id="dev-fixture"></div>'});
 const deadline=Date.now()+10000;let ready=false;
 while(Date.now()<deadline){try{ready=await cdp.eval('Boolean(document.querySelector("#dev-fixture"))');if(ready)break}catch{}await new Promise(r=>setTimeout(r,50))}
 if(!ready)throw Error('DEV fixture page missing');
 await cdp.eval(output.outputFiles[0].text);
 const result=await cdp.eval('window.runDevFixture()');
 console.log('DEV TOOL FIXTURE '+JSON.stringify(result));
 return result;
}
