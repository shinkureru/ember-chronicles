import {describe,it,expect} from 'vitest';
import {createSandbox,SANDBOX_TIME} from '../src/features/dev/sandbox';
import {makeInitialState} from '../src/game/state/initial';
import {gameReducer,type GameAction} from '../src/game/engine/resolve';
import {bagWeight,calculateActionPreview,getVisibleActions} from '../src/game/engine/rules';
import {getEquippedDefense,mitigateCounterDamage} from '../src/game/data/equipmentEffects';
import {armorHits,equippedArmorEntries} from '../src/game/engine/armor';
import {previewConsumable} from '../src/game/engine/consumables';
import type {GameState,ProfessionId} from '../src/game/types';

const professions=['journalist','courier','infiltrator'] as const;
const weapons={journalist:'pen_thrust',courier:'wrench_hit',infiltrator:'hook_snap'} as const;
const armor=[['body','vest'],['head','cap'],['arms','arm_guard'],['legs','leg_guard']] as const;
const profiles=['bare','vest','full','full-aid'] as const;
type Profile=typeof profiles[number];
const phases=['ENEMY_COUNTER_WINDUP','ENEMY_COUNTER_THROW','ENEMY_COUNTER_HIT','ENEMY_COUNTER_FINISH'] as const;
const sampleCount=128,turnLimit=24;
const seedAt=(i:number)=>Math.imul(i+1,0x9e3779b9)>>>0;
const verify=(ok:boolean,message:string)=>{if(!ok)throw Error(message)};
function fixture(profession:ProfessionId,stage:1|2,seed:number,profile:Profile){
 let s=makeInitialState(profession);
 s.onboarding={...s.onboarding,phase:'complete',shelter:'warehouse'};
 s.chapterProgress={completed:stage===2?[1]:[],unlocked:stage};
 s.rngSeed=seed;
 s=gameReducer(s,{type:'WORLD_CLOCK_SYNC',nowMs:SANDBOX_TIME});
 s=gameReducer(s,{type:'SELECT_STAGE',stageId:stage});
 s=gameReducer(s,{type:'PREPARE_ATTACK_CARD',cardId:weapons[profession]});
 // Explicit detached ownership fixture, not a purchase/loot or a free item in live play.
 const gear=profile==='bare'?[]:profile==='vest'?armor.slice(0,1):armor;
 for(const [slot,itemId] of gear){
  s={...s,warehouse:{...s.warehouse,[itemId]:1}};
  s=gameReducer(s,{type:'EQUIP_ITEM',slot,itemId});
  verify(s.equipment[slot]===itemId&&s.bag[itemId]===1,'Equipment preparation rejected: '+itemId);
 }
 if(profile==='full-aid'){
  s={...s,warehouse:{...s.warehouse,firstaid:1}};
  s=gameReducer(s,{type:'WITHDRAW_ITEM',itemId:'firstaid'});
  verify(s.bag.firstaid===1,'Supply preparation rejected');
 }
 s=gameReducer(s,{type:'START_ATTEMPT'});
 s={...s,sceneId:'confrontation'};
 verify(s.mode==='adventure'&&bagWeight(s.bag)<=15,'Invalid battle fixture');
 return s;
}
function wearTotal(s:GameState){
 return equippedArmorEntries(s).reduce((total,e)=>total+armorHits(s,e.itemId),0);
}
function commit(s:GameState,action:GameAction){
 const next=gameReducer(s,action);
 verify(next!==s,'Rejected expected action '+action.type);
 return next;
}
function settle(s:GameState){
 const counter=s.enemyCounter;
 if(!counter)throw Error('Expected counter');
 const hp=s.player.health,wear=wearTotal(s),defense=getEquippedDefense(s);
 const npc=s.stageId===2?s.alleyNpc??s.npc:s.npc;
 const raw=(counter.itemId==='flashlight'?8:counter.itemId==='radio'||counter.itemId==='wire_piece'?6:4)+Math.floor(npc.hostility/40);
 const expected=counter.hit?mitigateCounterDamage(raw,defense):0;
 verify(counter.damage===expected,'Queued damage differs from armor rule');
 const blocked:GameAction[]=[{type:'USE_ITEM',itemId:'firstaid'},{type:'EQUIP_ITEM',slot:'body',itemId:'vest'},{type:'UNEQUIP_ITEM',slot:'body'}];
 for(const type of phases){
  for(const action of blocked)verify(gameReducer(s,action)===s,'Counter lock bypass '+type+'/'+action.type);
  s=commit(s,{type});
  if(type==='ENEMY_COUNTER_WINDUP'||type==='ENEMY_COUNTER_THROW')verify(s.player.health===hp&&wearTotal(s)===wear,'Damage or wear before hit');
  if(type==='ENEMY_COUNTER_HIT'){
   verify(s.player.health===Math.max(0,hp-expected),'Wrong committed HP');
   // No single part can accrue more than 10 hits; total cannot jump by >1.
   const delta=wearTotal(s)-wear;
   verify(delta>=0&&delta<=1,'Multiple armor impacts on one hit');
   if(!counter.hit||!equippedArmorEntries(s).length)verify(delta===0,'Wear without a protected hit');
  }
 }
 verify(!s.enemyCounter,'Counter not cleared');
 return {state:s,loss:Math.min(hp,expected),mitigated:counter.hit?raw-expected:0,hit:counter.hit};
}
function trial(profession:ProfessionId,stage:1|2,seed:number,profile:Profile){
 let s=fixture(profession,stage,seed,profile);
 let turns=0,hits=0,damageTaken=0,mitigated=0,healed=0,aidUsed=0,counterHits=0;
 const defense=getEquippedDefense(s),weight=bagWeight(s.bag);
 while(s.mode==='adventure'&&s.sceneId==='confrontation'&&turns<turnLimit){
  verify(!s.enemyCounter,'Attack during counter');
  if(profile==='full-aid'&&s.player.health<=5&&(s.bag.firstaid??0)>0){
   const preview=previewConsumable(s,'firstaid');
   if(!preview?.canUse)throw Error('Expected usable first aid');
   const before=s;s=commit(s,{type:'USE_ITEM',itemId:'firstaid'});
   verify(s.player.health===preview.player.health&&s.bag.firstaid===undefined,'Supply preview/commit mismatch');
   healed+=s.player.health-before.player.health;aidUsed++;
  }
  const choice=getVisibleActions(s).find(c=>c.attackCardId===weapons[profession]);
  if(!choice)throw Error('Missing weapon');
  const preview=calculateActionPreview(s,choice,null);
  const hp=s.enemy.health;s=commit(s,{type:'CHOOSE',choiceId:choice.id,skillId:null});turns++;
  const damage=hp-s.enemy.health;
  verify(damage===0||damage===Math.min(hp,preview.damage??0),'Attack damage mismatch');
  if(damage>0)hits++;
  if(s.enemy.health===0){verify(s.sceneId==='loot'&&!s.enemyCounter,'Lethal attack counter');break;}
  const outcome=settle(s);s=outcome.state;damageTaken+=outcome.loss;mitigated+=outcome.mitigated;
  if(outcome.hit)counterHits++;
 }
 return {result:s.enemy.health===0?'win':s.outcome==='defeat'?'defeat':'capped',turns,hits,damageTaken,mitigated,healed,aidUsed,counterHits,defense,weight,wear:wearTotal(s),remainingHP:s.player.health};
}
describe('v0.8.77 survival strategy audit',()=>{
 it('matches the previous bare fixture and verifies real equipment damage reduction and capacity',()=>{
  for(const profession of professions)for(const stage of [1,2] as const){
   const seed=seedAt(0);
   expect(fixture(profession,stage,seed,'bare')).toEqual(createSandbox({profession,stage,seed,scene:'confrontation'}).state);
   for(const profile of profiles){
    const s=fixture(profession,stage,seed,profile);
    expect(getEquippedDefense(s)).toBe(profile==='bare'?0:profile==='vest'?10:18);
    expect(s.player.health).toBe(10);expect(bagWeight(s.bag)).toBeLessThanOrEqual(15);
    expect(s.bag.firstaid??0).toBe(profile==='full-aid'?1:0);
   }
  }
  expect([4,6,8].map(raw=>mitigateCounterDamage(raw,0))).toEqual([4,6,8]);
  expect([4,6,8].map(raw=>mitigateCounterDamage(raw,10))).toEqual([3,4,6]);
  expect([4,6,8].map(raw=>mitigateCounterDamage(raw,18))).toEqual([3,4,6]);
 });
 for(const profession of professions)for(const stage of [1,2] as const){
  it(profession+' stage '+stage+' survival profiles',()=>{
   for(const profile of profiles){
    const results=Array.from({length:sampleCount},(_,i)=>trial(profession,stage,seedAt(i),profile));
    const count=(kind:string)=>results.filter(r=>r.result===kind).length;
    const mean=(key:'turns'|'hits'|'damageTaken'|'mitigated'|'healed'|'aidUsed'|'counterHits'|'wear'|'remainingHP')=>Number((results.reduce((sum,r)=>sum+r[key],0)/sampleCount).toFixed(3));
    const row={profession,stage,profile,samples:sampleCount,wins:count('win'),defeats:count('defeat'),capped:count('capped'),initialDefense:results[0]!.defense,bagKg:Number(results[0]!.weight.toFixed(2)),meanTurns:mean('turns'),meanHits:mean('hits'),meanDamageTaken:mean('damageTaken'),meanMitigated:mean('mitigated'),meanHealed:mean('healed'),meanAidUsed:mean('aidUsed'),meanCounterHits:mean('counterHits'),meanWear:mean('wear'),meanRemainingHP:mean('remainingHP')};
    console.log('COMBAT SURVIVAL '+JSON.stringify(row));
    expect(row.wins+row.defeats+row.capped).toBe(sampleCount);
    expect(row.capped).toBe(0);
    expect(results.every(r=>r.aidUsed<=1&&r.turns>=1&&r.turns<=turnLimit)).toBe(true);
    if(profile==='bare')expect(row.meanMitigated).toBe(0);
    if(profile!=='full-aid')expect(row.meanAidUsed).toBe(0);
    expect(trial(profession,stage,seedAt(0),profile)).toEqual(results[0]);
   }
  },30000);
 }
 it('consumes one real first aid only after a surviving hit has fully settled',()=>{
  let pending:GameState|undefined;
  for(let i=0;i<128;i++){
   const s=fixture('journalist',1,seedAt(i),'full-aid');
   const next=commit(s,{type:'CHOOSE',choiceId:'attack_pen_thrust',skillId:null});
   if(next.enemyCounter?.hit&&next.enemyCounter.damage>0&&next.enemyCounter.damage<10){pending=next;break;}
  }
  if(!pending)throw Error('No surviving hit fixture');
  expect(gameReducer(pending,{type:'USE_ITEM',itemId:'firstaid'})).toBe(pending);
  const s=settle(pending).state;
  expect(s.player.health).toBeLessThan(10);expect(s.bag.firstaid).toBe(1);
  const preview=previewConsumable(s,'firstaid')!;
  const healed=commit(s,{type:'USE_ITEM',itemId:'firstaid'});
  expect(healed.player.health).toBe(preview.player.health);
  expect(healed.conditions).toEqual(preview.conditions);
  expect(healed.bag.firstaid).toBeUndefined();
  expect(gameReducer(healed,{type:'USE_ITEM',itemId:'firstaid'})).toBe(healed);
 });
});
