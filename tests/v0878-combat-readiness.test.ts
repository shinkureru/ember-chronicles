import {describe,it,expect} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFileSync} from 'node:fs';
import {makeInitialState} from '../src/game/state/initial';
import {gameReducer} from '../src/game/engine/resolve';
import {getCombatReadiness} from '../src/game/engine/combatReadiness';
import {getEquippedDefense,mitigateCounterDamage} from '../src/game/data/equipmentEffects';
import {ATTACK_CARDS,createAttackChoice} from '../src/game/data/attacks';
import {calculateActionPreview,scaledStaminaCost} from '../src/game/engine/rules';
import CombatReadinessSummary from '../src/features/preparation/CombatReadinessSummary';
const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
describe('v0.8.78 combat readiness',()=>{
 it('reads equipped, worn and upgraded armor, never unequipped warehouse or bag items',()=>{
  const s=makeInitialState('journalist');
  s.bag.vest=1;s.warehouse.arm_guard=1;
  expect(getCombatReadiness(s).defense).toBe(0);
  const equipped=gameReducer(s,{type:'EQUIP_ITEM',slot:'body',itemId:'vest'});
  expect(getCombatReadiness(equipped).hits.map(h=>h.damage)).toEqual([3,4,6]);
  equipped.town!.armorHits={vest:10};
  equipped.town!.upgrades.vest=2;
  const p=getCombatReadiness(equipped);
  expect(p.defense).toBe(getEquippedDefense(equipped));
  expect(p.hits.map(h=>h.damage)).toEqual([4,6,8].map(raw=>mitigateCounterDamage(raw,p.defense)));
 });
 it('projects the next attempt repair bonus exactly, then excludes it when expired',()=>{
  let s=makeInitialState('journalist');s.bag.vest=1;
  s=gameReducer(s,{type:'EQUIP_ITEM',slot:'body',itemId:'vest'});
  s.town!.perfectRepairs={vest:{bonus:1,expiresAfterAttempt:s.attempt+1}};
  expect(getCombatReadiness(s).defense).toBe(11);
  const next=gameReducer(s,{type:'START_ATTEMPT'});
  expect(getCombatReadiness(next).defense).toBe(getEquippedDefense(next));
  expect(getCombatReadiness(next).defense).toBe(11);
  s.attempt++;
  expect(getCombatReadiness(s).defense).toBe(10);
 });
 it('counts only carried HP-restoring supplies even at full HP, and never mutates state',()=>{
  const s=makeInitialState('journalist');
  s.bag.firstaid=2;s.bag.bandage=1;s.bag.antidote_injector=1;s.warehouse.sterile_bandage=2;
  const before=structuredClone(s);
  const p=getCombatReadiness(s);
  expect(p.healingCount).toBe(3);
  expect(p.healing).toEqual([{id:'firstaid',qty:2,gain:5},{id:'bandage',qty:1,gain:2}]);
  expect(p.risk).toBe(false);expect(s).toEqual(before);
  s.player.health=4;expect(getCombatReadiness(s).risk).toBe(true);
 });
 it('uses the same scaled stamina as the actual no-skill action preview for every card',()=>{
  const s=makeInitialState('journalist');
  for(const [id,card] of Object.entries(ATTACK_CARDS)){
   s.ownedCards[id]={level:1,copies:0};
   const choice=createAttackChoice(s,id)!;
   expect(scaledStaminaCost(card.staminaCost)).toBe(calculateActionPreview(s,choice,null).staminaCost);
   expect(scaledStaminaCost(card.staminaCost)).toBe(1);
  }
 });
 it('renders a read-only shared summary and retains existing real route interactions',()=>{
  const s=makeInitialState('journalist');s.player.health=3;
  const html=renderToStaticMarkup(createElement(CombatReadinessSummary,{state:s}));
  for(const token of ['戰鬥生存預覽','4→4 · 6→6 · 8→8','背包回血用品','示例非下次傷害預測','combat-readiness-v0878__risk'])expect(html).toContain(token);
  expect(html).not.toContain('<button');
  for(const path of ['src/features/preparation/PreparationPage.tsx','src/features/chapter/FieldBagDialog.tsx'])expect(read(path)).toContain('<CombatReadinessSummary state={s}/>');
  expect(read('src/features/preparation/PreparationPage.tsx')).toContain('scaledStaminaCost(card.staminaCost)');
  const journey=read('scripts/perf/player-journey.mjs');
  for(const token of ['unarmored readiness projection','scaled attack stamina display','field bag defense projection','field bag healing readiness'])expect(journey).toContain(token);
 });
});
