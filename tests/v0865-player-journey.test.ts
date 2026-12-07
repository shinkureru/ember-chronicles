import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
describe('v0.8.65 production player journey contract',()=>{
 it('preserves previous smoke, traces, render/DEV fixtures and adds production journey before error assertion',()=>{
  const script=read('scripts/perf/browser-smoke.mjs');
  for(const token of ['marketDiagnostics(cdp,rootUrl,pageReady)','subscriptionSmoke(cdp)','devToolsSmoke(cdp)','playerJourney(cdp,rootUrl,seeds,pageReady,waitFor)','Browser runtime exceptions','repeatedGold?100:350'])expect(script).toContain(token);
  expect(script.indexOf('report.playerJourney=')).toBeLessThan(script.indexOf('if(collectedErrors.length)'));
 });
 it('keeps real UI actions and separate loot boundary fixtures, reload and isolated civil clock cleanup',()=>{
  const script=read('scripts/perf/player-journey.mjs');
  for(const token of ['warehouse-roundtrip','market-buy','consumable','town-rest','mission-1-retreat','loot-boundary','planned-stage-and-reload','Page.removeScriptToEvaluateOnNewDocument','location.reload()','fixture:true'])expect(script).toContain(token);
  expect(script).not.toMatch(/gameReducer\(|\.dispatch\(/);
 });
});
