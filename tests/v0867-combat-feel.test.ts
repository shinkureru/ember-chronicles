import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {detectImpact,impactMotion,impactSnapshot} from '../src/features/chapter/impactMotion';
import {createSandbox,stepSandbox} from '../src/features/dev/sandbox';
import {makeInitialState} from '../src/game/state/initial';
const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
describe('v0.8.67 committed combat motion',()=>{
 it('detects a real enemy HP change, then exactly one incoming or evade result on each encounter',()=>{
  for(const stage of [1,2] as const){
   let sandbox=createSandbox({seed:stage===1?0:1,stage,scene:'confrontation',profession:'journalist'});
   const before=impactSnapshot(sandbox.state);
   sandbox=stepSandbox(sandbox,{type:'CHOOSE',choiceId:'attack_pen_thrust',skillId:null});
   expect(detectImpact(before,impactSnapshot(sandbox.state))).toEqual({kind:'outgoing',damage:7});
   for(const type of ['ENEMY_COUNTER_WINDUP','ENEMY_COUNTER_THROW','ENEMY_COUNTER_HIT','ENEMY_COUNTER_FINISH'] as const){
    const prev=impactSnapshot(sandbox.state);
    sandbox=stepSandbox(sandbox,{type});
    const next=impactSnapshot(sandbox.state),effect=detectImpact(prev,next);
    if(type==='ENEMY_COUNTER_HIT'){
     expect(effect?.kind).toBe(sandbox.state.enemyCounter?.hit?'incoming':'evade');
     expect(effect?.damage).toBe(Math.max(0,prev.playerHP-next.playerHP));
    }else expect(effect).toBeNull();
    expect(detectImpact(next,next)).toBeNull();
   }
  }
 });
 it('does not shake on reload, different attempt, clock update, or uncommitted damage',()=>{
  const s=makeInitialState('journalist');s.mode='adventure';s.sceneId='confrontation';
  const prev=impactSnapshot(s);
  expect(detectImpact(prev,{...prev,attempt:prev.attempt+1,enemyHP:1})).toBeNull();
  expect(detectImpact(prev,{...prev,mode:'result',playerHP:0})).toBeNull();
  expect(detectImpact(prev,{...prev,counterId:1,counterPhase:'throwing',counterHit:true})).toBeNull();
  expect(detectImpact(prev,prev)).toBeNull();
 });
 it('bounds directional visual recoil and holds at most 70ms, with responsive amplitude',()=>{
  for(const width of [320,360,390,430]){
   const light=impactMotion({kind:'outgoing',damage:7},width),heavy=impactMotion({kind:'incoming',damage:8},width);
   expect(light.amplitude).toBeLessThanOrEqual(3);expect(heavy.amplitude).toBeLessThanOrEqual(6);
   expect(light.holdMs).toBe(40);expect(heavy.holdMs).toBe(70);
   expect(light.frames[1]?.transform).toContain('translate3d(');
   expect(heavy.frames[1]?.transform).toContain('translate3d(-');
   expect(heavy.frames.at(-1)?.transform).toBe('none');
  }
 });
 it('owns presentation only, respects motion preference and scopes animation to scene',()=>{
  const hook=read('src/features/chapter/useCombatImpact.ts'),chapter=read('src/features/chapter/ChapterPage.tsx');
  expect(hook).toContain('useVisualEffectsEnabled()');expect(hook).toContain('active.current?.cancel()');
  expect(hook).not.toMatch(/dispatch\(|setInterval\(|requestAnimationFrame\(/);
  expect(chapter).toContain('<section ref={sceneImpactRef} className={`scene-art');
  expect(read('scripts/perf/browser-smoke.mjs')).toContain('report.combatResponsive=await combatResponsive(cdp)');
 });
});
