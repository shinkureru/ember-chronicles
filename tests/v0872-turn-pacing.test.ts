import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {DAMAGE_FEEDBACK_MS} from '../src/features/chapter/combatFeedbackTiming';
import {COUNTER_PHASE_MS} from '../src/app/GameContext';
const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
describe('v0.8.72 combat turn pacing',()=>{
 it('keeps existing real phases and readable lethal holds, releasing only the redundant live enemy hold',()=>{
  expect(COUNTER_PHASE_MS).toEqual({waiting:500,windup:650,throwing:480,hit:650});
  expect(DAMAGE_FEEDBACK_MS).toEqual({incoming:2750,outgoing:2400,lethalHitPause:2850,enemyFallHold:2650});
  const chapter=read('src/features/chapter/ChapterPage.tsx');
  const effect=chapter.slice(chapter.indexOf('// Once the attack is committed'),chapter.indexOf('// Preserve the on-screen damage number'));
  expect(effect).toContain("if(!combatHold||s.mode!=='adventure'||s.sceneId!=='confrontation'||s.enemy.health<=0)return;");
  expect(effect).toContain('cancelVisuals()');
  expect(effect).toContain('setCombatHold(false);setExecuting(false);executingRef.current=false;');
  expect(chapter).toContain('},DAMAGE_FEEDBACK_MS.enemyFallHold)');
 });
 it('retains commit and bag locks throughout counter and lets the normal choice preview use the released busy flag',()=>{
  const chapter=read('src/features/chapter/ChapterPage.tsx'),decision=read('src/features/chapter/ActionDecision.tsx');
  expect(chapter).toContain('disabled={executing||!!s.enemyCounter}');
  expect(chapter).toContain("if(executingRef.current||s.enemyCounter)return;setShowBag(true)");
  expect(decision).toContain('const commitLocked=busy||!!state.enemyCounter');
  expect(decision).toContain('disabled={unavailable||busy}');
  expect(decision).toContain('disabled={commitLocked||preview?.attackAvailable===false}');
 });
 it('measures actual preview/lock/unlock during both production battle samples without removing the old assertions',()=>{
  const s=read('scripts/perf/combat-journey.mjs');
  for(const token of ['pace.previewAt<pace.counterDoneAt','pace.lockedDuringCounter','pace.bagLockedDuringCounter','!pace.earlyUnlock','pace.readyAt-pace.counterDoneAt<=100','settledOnce:true','impact sequence','counter result','bag did not unlock'])expect(s).toContain(token);
 });
});
