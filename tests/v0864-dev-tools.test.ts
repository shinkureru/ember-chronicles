import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createSandbox,stepSandbox,replaySandbox,sandboxActions,SANDBOX_LIMIT,SANDBOX_SCENES} from '../src/features/dev/sandbox';
import {summarizeFrames} from '../src/features/dev/useDevFrameMonitor';
import {makeInitialState} from '../src/game/state/initial';
import {diagnoseSave} from '../src/game/state/saveDiagnostics';
import type {ProfessionId} from '../src/game/types';

const config={seed:42,stage:1 as const,scene:'confrontation' as const,profession:'journalist' as const};
describe('isolated deterministic DEV tools',()=>{
 it('starts either playable stage and every scene for each profession with valid prepared gear',()=>{
  for(const stage of [1,2] as const)for(const scene of SANDBOX_SCENES)for(const profession of ['journalist','courier','infiltrator'] as ProfessionId[]){
   const s=createSandbox({...config,stage,scene,profession}).state;
   expect(s.mode).toBe('adventure');expect(s.sceneId).toBe(scene);expect(s.stageId).toBe(stage);
   expect(s.attackDeck).toHaveLength(1);expect(diagnoseSave(s)).toEqual([]);
  }
 });
 it('replays actual attack and counter phases with identical seed, state and history',()=>{
  let s=createSandbox(config);
  const choice=sandboxActions(s.state).find(a=>a.action.type==='CHOOSE'&&a.action.choiceId==='attack_pen_thrust')!;
  expect(choice).toBeDefined();
  s=stepSandbox(s,choice.action);
  expect(s.history[0]!.accepted).toBe(true);expect(s.state.rngSeed).not.toBe(config.seed);
  expect(s.state.enemyCounter).not.toBeNull();
  for(let i=0;i<4;i++){const next=sandboxActions(s.state)[0]!;expect(next.action.type).toMatch(/^ENEMY_COUNTER/);s=stepSandbox(s,next.action)}
  expect(s.state.enemyCounter).toBeNull();expect(replaySandbox(s)).toEqual(s);
 });
 it('never modifies a live state, previous sandbox snapshot or config',()=>{
  const live=makeInitialState('journalist'),before=structuredClone(live),s=createSandbox(config),old=structuredClone(s);
  const next=stepSandbox(s,{type:'CHOOSE',choiceId:'invalid',skillId:null});
  expect(next.history[0]!.accepted).toBe(false);expect(next.state).toBe(s.state);
  expect(s).toEqual(old);expect(live).toEqual(before);expect(replaySandbox(next)).toEqual(next);
 });
 it('rejects invalid seed and limits history to 100 actions',()=>{
  for(const seed of [-1,NaN,4294967296,1.5])expect(()=>createSandbox({...config,seed})).toThrow();
  let s=createSandbox(config);
  for(let i=0;i<SANDBOX_LIMIT;i++)s=stepSandbox(s,{type:'CHOOSE',choiceId:'invalid',skillId:null});
  expect(stepSandbox(s,{type:'RETREAT'})).toBe(s);
 });
 it('reports frame statistics and unsupported Long Task distinctly',()=>{
  expect(summarizeFrames([],[])).toBeNull();
  expect(summarizeFrames([10,20,30,40],null)).toEqual({fps:40,p95Ms:40,maxMs:40,longTasks:null,maxLongTaskMs:null,frames:4});
  expect(summarizeFrames([10,10],[55,80])).toEqual({fps:100,p95Ms:10,maxMs:10,longTasks:2,maxLongTaskMs:80,frames:2});
 });
 it('keeps DEV lazy gated, storage-free sandbox and lifecycle cleanup',()=>{
  const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
  const app=read('src/app/App.tsx'),page=read('src/features/dev/DevPage.tsx'),sandbox=read('src/features/dev/sandbox.ts'),monitor=read('src/features/dev/useDevFrameMonitor.ts');
  expect(app).toContain("import.meta.env.DEV?lazy(()=>import('../features/dev/DevPage')):null");
  expect(page).not.toMatch(/dispatch\(|localStorage|saveGame|resetPrototypeAndReload/);
  expect(sandbox).not.toMatch(/localStorage|saveGame|loadGame|GameContext/);
  expect(monitor).toContain('cancelAnimationFrame(id)');expect(monitor).toContain('observer?.disconnect()');
  expect(read('scripts/perf/browser-smoke.mjs')).toContain('DEV tools leaked into production');
 });
});
