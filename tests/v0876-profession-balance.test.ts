import {readFileSync} from 'node:fs';
import {describe,it,expect} from 'vitest';
import {createSandbox} from '../src/features/dev/sandbox';
import {ATTACK_CARDS,STARTER_ATTACK_CARDS,attackStatus} from '../src/game/data/attacks';
import {CARDS} from '../src/game/data/cards';
import {makeInitialState} from '../src/game/state/initial';
import {gameReducer} from '../src/game/engine/resolve';
import {calculateActionPreview,getVisibleActions,isSkillCompatible,retreatPreview} from '../src/game/engine/rules';
import type {GameState,ProfessionId} from '../src/game/types';

const professions=['journalist','courier','infiltrator'] as const;
const weapon={journalist:'pen_thrust',courier:'wrench_hit',infiltrator:'hook_snap'} as const;
const phases=['ENEMY_COUNTER_WINDUP','ENEMY_COUNTER_THROW','ENEMY_COUNTER_HIT','ENEMY_COUNTER_FINISH'] as const;
const samples=128,limit=20;
type Policy='weapon-only'|'available-skill';
const seedAt=(i:number)=>Math.imul(i+1,0x9e3779b9)>>>0;
function trial(profession:ProfessionId,stage:1|2,seed:number,policy:Policy){
 let s=createSandbox({profession,stage,seed,scene:'confrontation'}).state;
 const initial=s;
 let turns=0,hits=0,counters=0,counterHits=0,skills=0,damageTaken=0,firstChance=0;
 while(s.mode==='adventure'&&s.sceneId==='confrontation'&&turns<limit){
  const choice=getVisibleActions(s).find(c=>c.attackCardId===weapon[profession]);
  if(!choice||s.enemyCounter)throw Error('Invalid ready state');
  let skillId:string|null=null;
  const base=calculateActionPreview(s,choice,null);
  if(policy==='available-skill'){
   // Real hand only; never inject a skill or replenish resources.
   const available=s.hand.filter(id=>isSkillCompatible(choice,CARDS[id])&&s.player.resource>=CARDS[id]!.resourceCost)
    .map(id=>({id,preview:calculateActionPreview(s,choice,id)}))
    .filter(x=>x.preview.chance>base.chance||x.preview.staminaCost<base.staminaCost)
    .sort((a,b)=>b.preview.chance-a.preview.chance||a.preview.staminaCost-b.preview.staminaCost||a.preview.resourceCost-b.preview.resourceCost||a.id.localeCompare(b.id));
   skillId=available[0]?.id??null;
  }
  const preview=calculateActionPreview(s,choice,skillId);
  if(!turns)firstChance=preview.chance;
  const before=s,action={type:'CHOOSE' as const,choiceId:choice.id,skillId};
  s=gameReducer(s,action);turns++;if(skillId)skills++;
  if(s===before||s.player.stamina!==preview.projectedStamina||s.player.resource!==before.player.resource-preview.resourceCost||s.player.hunger!==preview.projectedHunger)throw Error('Preview/commit mismatch');
  const dealt=before.enemy.health-s.enemy.health;
  if(dealt!==0&&dealt!==Math.min(before.enemy.health,preview.damage??0))throw Error('Damage mismatch');
  if(dealt>0)hits++;
  if(s.enemy.health===0){
   if(s.sceneId!=='loot'||s.enemyCounter||!s.flags.includes('won_by_combat'))throw Error('Invalid victory transition');
   break;
  }
  if(!s.enemyCounter)throw Error('Missing counter');
  counters++;if(s.enemyCounter.hit)counterHits++;
  if(gameReducer(s,action)!==s)throw Error('Counter lock bypass');
  const hp=s.player.health,expected=Math.max(0,hp-s.enemyCounter.damage);
  for(const type of phases){
   const prior=s;s=gameReducer(s,{type});
   if(s===prior)throw Error('Counter phase rejected: '+type);
   if((type==='ENEMY_COUNTER_WINDUP'||type==='ENEMY_COUNTER_THROW')&&s.player.health!==hp)throw Error('Early HP commit');
   if(type==='ENEMY_COUNTER_HIT'&&s.player.health!==expected)throw Error('Counter HP mismatch');
  }
  damageTaken+=hp-expected;
  if(s.enemyCounter)throw Error('Counter did not finish');
 }
 const result=s.enemy.health===0?'win':s.outcome==='defeat'?'defeat':'capped';
 return {result,turns,hits,counters,counterHits,skills,damageTaken,firstChance,remainingStamina:s.player.stamina,initialHP:initial.player.health,remainingHP:s.player.health};
}
describe('v0.8.76 profession combat balance audit (no gameplay changes)',()=>{
 it('audits actual starter ownership, gear and first-draw support, and exposes retreat differentiation',()=>{
  const rows=professions.map(profession=>{
   const initial=makeInitialState(profession);
   let prepared=initial;
   const cards=STARTER_ATTACK_CARDS[profession].map(id=>{
    prepared=gameReducer(prepared,{type:'PREPARE_ATTACK_CARD',cardId:id});
    const status=attackStatus(prepared,id);
    expect(status.owned).toBe(true);
    return {id,available:status.inBag,damage:ATTACK_CARDS[id]!.damage};
   });
   const s=createSandbox({profession,stage:1,seed:42,scene:'confrontation'}).state;
   const attack=getVisibleActions(s).find(c=>c.attackCardId===weapon[profession])!;
   const compatible=s.hand.filter(id=>isSkillCompatible(attack,CARDS[id]));
   expect(cards.find(c=>c.id===weapon[profession])?.available).toBe(true);
   expect(initial.attackDeck).toEqual([]);
   return {profession,cards,firstHand:s.hand,compatible,retreat:retreatPreview(s).chance};
  });
  console.log('PROFESSION STARTER AUDIT '+JSON.stringify(rows));
  expect(rows).toHaveLength(3);
 });
 for(const profession of professions)for(const stage of [1,2] as const){
  it(profession+' stage '+stage+' fixed-seed comparison',()=>{
   for(const policy of ['weapon-only','available-skill'] as const){
    const results=Array.from({length:samples},(_,i)=>trial(profession,stage,seedAt(i),policy));
    const count=(kind:string)=>results.filter(r=>r.result===kind).length;
    const mean=(key:'turns'|'hits'|'counters'|'counterHits'|'skills'|'damageTaken'|'firstChance'|'remainingStamina')=>Number((results.reduce((sum,r)=>sum+r[key],0)/samples).toFixed(3));
    const report={profession,stage,policy,samples,wins:count('win'),defeats:count('defeat'),capped:count('capped'),meanTurns:mean('turns'),meanHits:mean('hits'),meanCounters:mean('counters'),meanCounterHits:mean('counterHits'),meanSkills:mean('skills'),meanDamageTaken:mean('damageTaken'),meanFirstChance:mean('firstChance'),meanRemainingStamina:mean('remainingStamina')};
    console.log('PROFESSION BALANCE '+JSON.stringify(report));
    expect(report.wins+report.defeats+report.capped).toBe(samples);
    expect(report.capped).toBe(0);
    expect(results.every(r=>r.turns>=1&&r.turns<=limit&&r.initialHP===10)).toBe(true);
    expect(trial(profession,stage,seedAt(0),policy)).toEqual(results[0]);
   }
  },20000);
 }
 it('keeps a missing weapon unavailable and rejects the same action without consuming resources',()=>{
  for(const profession of professions){
   const s=createSandbox({profession,stage:1,seed:42,scene:'confrontation'}).state;
   const missing:GameState={...s,bag:{...s.bag}};
   delete missing.bag[ATTACK_CARDS[weapon[profession]]!.requiredItemId];
   const choice=getVisibleActions(missing).find(c=>c.attackCardId===weapon[profession])!;
   expect(calculateActionPreview(missing,choice,null).attackAvailable).toBe(false);
   expect(gameReducer(missing,{type:'CHOOSE',choiceId:choice.id,skillId:null})).toBe(missing);
  }
 });
 it('requires a settled bloom and the selected weapon detail before measuring execute geometry',()=>{
  const script=readFileSync(new URL('../scripts/perf/combat-edge-journey.mjs',import.meta.url),'utf8');
  const target=script.indexOf('stable trusted attack target');
  const input=script.indexOf("type:'mousePressed'");
  const detail=script.indexOf('selected attack detail');
  const geometry=script.indexOf('const geometry=');
  expect(target).toBeGreaterThan(0);
  expect(input).toBeGreaterThan(target);
  expect(detail).toBeGreaterThan(input);
  expect(geometry).toBeGreaterThan(detail);
  expect(script).toContain('a.animationName==="choice-bloom-v11"');
  expect(script).toContain('title?.textContent===');
  expect(script).toContain('Selected attack detail disappeared before geometry');
 });

});
