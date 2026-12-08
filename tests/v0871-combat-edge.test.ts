import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import EnemyCounterProjectile from '../src/features/chapter/EnemyCounterProjectile';
import {DAMAGE_FEEDBACK_MS} from '../src/features/chapter/combatFeedbackTiming';
const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
describe('v0.8.71 combat edge acceptance',()=>{
 it('starts result expiry only when committed; lethal pause retains full feedback',()=>{
  const src=read('src/features/chapter/EnemyCounterProjectile.tsx');
  expect(src.indexOf('if(!committed)return;')).toBeLessThan(src.indexOf('window.setTimeout(()=>setShow(false),DAMAGE_FEEDBACK_MS.incoming)'));
  expect(src).toContain('[strike.id,committed]');
  expect(src).toContain('window.clearTimeout(close)');
  expect(DAMAGE_FEEDBACK_MS.lethalHitPause).toBeGreaterThan(DAMAGE_FEEDBACK_MS.incoming);
 });
 it('does not remount throwing art during committed feedback and preserves reduced motion result text',()=>{
  const src=read('src/features/chapter/EnemyCounterProjectile.tsx');
  expect(src).toContain('effects&&!committed&&');
  const html=renderToStaticMarkup(createElement(EnemyCounterProjectile,{strike:{id:2,itemId:'radio',hit:true,damage:2},committed:true}));
  expect(html).toContain('data-combat-result="hit"');
  expect(html).not.toContain('enemy-counter__object');
  expect(html).not.toContain('enemy-counter__speedlines');
 });
 it('compiles the exact browser action inside the shared performance sampler scope',()=>{
  const script=read('scripts/perf/combat-edge-journey.mjs');
  const action=script.split("const metric=await sample(cdp,'combat-edge-'+i,`")[1]?.split("`,kind==='fatal'")[0];
  expect(action).toBeTruthy();
  // Use actual line breaks, not a literal backslash+n inside generated JavaScript.
  const combined=['return (async()=>{let observer=null;',action,'observer?.disconnect()})()'].join(String.fromCharCode(10));
  expect(()=>new Function(combined)).not.toThrow();
 });
 it('clears stale enemy impact when HP increases and keeps edge fixtures out of runtime',()=>{
  expect(read('src/features/chapter/EnemyPresence.tsx')).toContain('if(damage<=0){setImpact(null);return;}');
  const smoke=read('scripts/perf/browser-smoke.mjs');
  expect(smoke).toContain('report.combatEdges=await combatEdgeJourney');
  expect(smoke).toContain("edge(1,'courier','wrench_hit',10,10,'win')");
  expect(smoke).toContain("edge(2,'journalist','pen_thrust',2,null,'fatal')");
  expect(read('scripts/perf/combat-edge-journey.mjs')).toContain('fatal result readability');
 });
});
