import {describe,it,expect,vi,afterEach} from 'vitest';
import {gameCatalog,validateGameCatalog} from '../src/game/data/validateCatalog';
import {diagnoseSave} from '../src/game/state/saveDiagnostics';
import {makeInitialState} from '../src/game/state/initial';
import {loadGame,saveGame} from '../src/game/state/storage';
import {gameReducer} from '../src/game/engine/resolve';
import {getTaipeiClock} from '../src/game/engine/taipeiClock';
import {getAlleySceneActions} from '../src/game/data/chapters/ch01-alley/scenes';
import type {GameState,SceneId} from '../src/game/types';

const KEY='ember-chronicles-prototype-v1';
function mockStorage(raw:string){
 const data=new Map([[KEY,raw],['unrelated','keep']]);
 const setItem=vi.fn((key:string,v:string)=>{data.set(key,v)});
 vi.stubGlobal('localStorage',{getItem:(key:string)=>data.get(key)??null,setItem,removeItem:(key:string)=>data.delete(key)});
 return {data,setItem};
}
const current=()=>{const s=makeInitialState('journalist');s.onboarding.shelter='warehouse';return s};
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers()});
describe('authored catalog validation',()=>{
 it('validates live catalogs, both playable encounter graphs and planned-stage boundaries',()=>{
  const c=gameCatalog();
  expect(c.encounters).toHaveLength(2);
  expect(c.stages.filter(s=>s.implementation==='planned')).toHaveLength(10);
  expect(validateGameCatalog(c)).toEqual([]);
 });
 it('reports duplicate IDs, bad reference, invalid numeric range and broken scene links with paths',()=>{
  const c=structuredClone(gameCatalog());
  c.vendors.push({...c.vendors[0]!});
  c.items.water!.weight=-1;
  c.attacks.pen_thrust!.requiredItemId='nonexistent_item';
  c.encounters[0]!.scenes.gate.actions[0]!.successScene='missing' as SceneId;
  c.loot.desk!.push('missing_loot');
  const issues=validateGameCatalog(c);
  expect(issues.map(i=>i.path)).toEqual(expect.arrayContaining(['vendors','items.water.weight','attacks.pen_thrust.requiredItemId','encounters.1.actions.gate_talk.successScene','loot.desk.'+(c.loot.desk!.length-1)]));
  expect(issues.every(i=>i.message.length>0)).toBe(true);
 });
 it('rejects orphaned exits and duplicate action IDs within a chapter, not reused scene IDs across chapters',()=>{
  const c=structuredClone(gameCatalog());
  const e=c.encounters[0]!;
  e.scenes.loot.actions=e.scenes.loot.actions.filter(a=>a.successOutcome!=='victory');
  e.scenes.gate.actions.push({...e.scenes.gate.actions[0]!});
  const issues=validateGameCatalog(c);
  expect(issues).toEqual(expect.arrayContaining([expect.objectContaining({path:'encounters.1.actions',message:expect.stringContaining('duplicate')}),expect.objectContaining({path:'encounters.1.gate',message:'No authored path to victory'})]));
 });
 it('checks all currently rotating alley variants and each visible attempt for duplicate IDs',()=>{
  const e=gameCatalog().encounters[1]!;
  const s=current();s.stageId=2;
  for(const id of Object.keys(e.scenes) as SceneId[]){
   s.sceneId=id;
   const known=new Set([...e.scenes[id].actions,...e.variants[id]].map(a=>a.id));
   for(let i=0;i<12;i++){
    s.alleyNpc!.met=i;
    const visible=getAlleySceneActions(s).map(a=>a.id);
    expect(new Set(visible).size).toBe(visible.length);
    expect(visible.every(v=>known.has(v))).toBe(true);
   }
  }
 });
});
describe('save diagnostics and actual v1 migrations',()=>{
 it('accepts valid current data and reports malformed saves without mutating or writing anything',()=>{
  const s=current();expect(diagnoseSave(s)).toEqual([]);
  const broken={...s,player:{...s.player,health:NaN},bag:{bad_item:-1},ownedCards:{unknown:{level:9,copies:-1}},world:{...s.world,minute:1440}};
  const issues=diagnoseSave(broken);
  expect(issues.map(x=>x.path)).toEqual(expect.arrayContaining(['player.health','bag.bad_item','ownedCards.unknown','ownedCards.unknown.level','world.minute']));
  expect(Number.isNaN(broken.player.health)).toBe(true);
  expect(diagnoseSave(null).length).toBeGreaterThan(0);
  expect(diagnoseSave({version:1,player:[]} ).length).toBeGreaterThan(0);
 });
 it('round-trips a committed action with unchanged economy, RNG, inventory and completed missions',()=>{
  vi.useFakeTimers();vi.setSystemTime(new Date('2026-12-07T04:00:00Z'));
  const s=current();s.player.health=3;s.bag.bandage=1;s.chapterProgress={completed:[1],unlocked:2};s.rngSeed=42;s.economy.coins=8765;
  const next=gameReducer(s,{type:'USE_ITEM',itemId:'bandage'});
  const {setItem,data}=mockStorage(JSON.stringify(s));
  expect(saveGame(next)).toBe(true);const restored=loadGame();
  expect(restored.player.health).toBe(5);expect(restored.bag.bandage).toBeUndefined();
  expect(restored.economy).toEqual(next.economy);expect(restored.rngSeed).toBe(42);expect(restored.chapterProgress).toEqual(next.chapterProgress);
  expect(diagnoseSave(restored)).toEqual([]);expect(setItem).toHaveBeenCalledTimes(1);expect(data.get('unrelated')).toBe('keep');
 });
 it('migrates old HP/stamina, hands armor, fictional clock and missing markers once, preserving currency and progress',()=>{
  vi.useFakeTimers();vi.setSystemTime(new Date('2026-12-07T04:00:00Z'));
  const s=current();delete s.hpRulesVersion;delete s.growthRulesVersion;delete s.world.clockBasis;
  s.player.health=55;s.player.maxHealth=110;s.player.stamina=44;s.player.maxStamina=88;s.player.attributes.mobility=13;
  s.world.day=3;s.world.minute=100;s.equipment.hands='gloves';delete s.equipment.arms;delete s.equipment.legs;
  s.bag.gloves=1;s.economy.coins=4321;s.chapterProgress={completed:[1],unlocked:2};s.rngSeed=77;
  const raw=JSON.stringify(s);const {setItem,data}=mockStorage(raw);
  const migrated=loadGame();
  expect(migrated.player.maxHealth).toBe(12);expect(migrated.player.health).toBe(6);
  expect(migrated.player.maxStamina).toBe(12);expect(migrated.player.stamina).toBe(6);expect(migrated.player.attributes.mobility).toBe(3);
  expect(migrated.equipment.arms).toBe('gloves');expect(migrated.equipment.hands).toBeUndefined();expect(migrated.equipment.legs).toBeNull();
  expect(migrated.world).toMatchObject(getTaipeiClock());expect(migrated.economy.coins).toBe(4321);expect(migrated.chapterProgress).toEqual(s.chapterProgress);expect(migrated.rngSeed).toBe(77);
  expect(setItem).not.toHaveBeenCalled();expect(data.get(KEY)).toBe(raw);
  expect(diagnoseSave(migrated)).toEqual([]);expect(saveGame(migrated)).toBe(true);
  const second=loadGame();expect(second).toEqual(migrated);
 });
 it('documents loader fallback for malformed JSON and unsupported version without claiming automatic recovery',()=>{
  for(const raw of ['{bad json',JSON.stringify({version:999})]){
   const {setItem,data}=mockStorage(raw);
   expect(loadGame().version).toBe(1);expect(setItem).not.toHaveBeenCalled();expect(data.get(KEY)).toBe(raw);
  }
 });
});
