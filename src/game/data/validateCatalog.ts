import {ITEMS,LOOT_POOLS,INITIAL_NPC_GEAR} from './items';
import {CARDS,STARTER_CARDS} from './cards';
import {ATTACK_CARDS,STARTER_ATTACK_CARDS,makeInitialEnemy} from './attacks';
import {PROFESSIONS} from './professions';
import {ATTRIBUTE_LABELS} from './attributes';
import {MARKET_VENDORS} from './marketVendors';
import {MARKET_SHIFT_IDS} from './marketSchedule';
import {EQUIPMENT_SLOTS} from './equipment';
import {EQUIPMENT_EFFECTS} from './equipmentEffects';
import {TOWN_FACILITIES,TOWN_SERVICES,TOWN_QUESTS} from './town';
import {CHAPTER_ONE} from './maps/ch01';
import {SCENES} from './chapters/ch01-warehouse/scenes';
import {SCENE_VARIANTS} from './chapters/ch01-warehouse/sceneVariants';
import {ALLEY_SCENES,getAlleySceneActions} from './chapters/ch01-alley/scenes';
import {LOOT_LIMITS} from '../engine/lootLimits';
import {CLINIC_SUPPLIES,CLINIC_DAILY_QUESTS,CLINIC_TREATMENTS} from '../engine/clinic';
import {CONSUMABLE_IDS} from '../engine/consumables';
import {makeInitialState} from '../state/initial';
import type {ActionChoice,SceneDef,SceneId} from '../types';
import {type DataIssue,hasKey,isNumber} from './validationPrimitives';

/** Actual authored data, not a separately maintained duplicate schema.
 * Explicitly invoked by CI/dev tools; not imported by player UI. */
export function gameCatalog(){
 const alleyVariants=Object.fromEntries(Object.keys(ALLEY_SCENES).map(id=>{
  const sceneId=id as SceneId;
  const state=makeInitialState('journalist');state.stageId=2;state.sceneId=sceneId;
  const baseIds=new Set(ALLEY_SCENES[sceneId].actions.map(a=>a.id));
  const extras=new Map<string,ActionChoice>();
  // Current alternate selection rotates through 2–3 choices.
  for(let attempt=0;attempt<6;attempt++){
   state.alleyNpc!.met=attempt;
   for(const a of getAlleySceneActions(state))if(!baseIds.has(a.id))extras.set(a.id,a);
  }
  return [id,[...extras.values()]];
 })) as Record<SceneId,ActionChoice[]>;
 return {items:ITEMS,cards:CARDS,attacks:ATTACK_CARDS,professions:PROFESSIONS,attributes:ATTRIBUTE_LABELS,
  starters:STARTER_CARDS,attackStarters:STARTER_ATTACK_CARDS,vendors:MARKET_VENDORS,shifts:MARKET_SHIFT_IDS,
  slots:EQUIPMENT_SLOTS,effects:EQUIPMENT_EFFECTS,loot:LOOT_POOLS,lootLimits:LOOT_LIMITS,npcGear:INITIAL_NPC_GEAR,
  facilities:TOWN_FACILITIES,services:TOWN_SERVICES,quests:TOWN_QUESTS,stages:CHAPTER_ONE.stages,
  clinic:CLINIC_SUPPLIES,clinicQuests:CLINIC_DAILY_QUESTS,treatments:CLINIC_TREATMENTS,consumables:CONSUMABLE_IDS,
  encounters:[{stage:1,enemy:makeInitialEnemy(1),scenes:SCENES,variants:SCENE_VARIANTS},
   {stage:2,enemy:makeInitialEnemy(2),scenes:ALLEY_SCENES,variants:alleyVariants}]};
}
const tags=new Set(['talk','observe','sneak','run','search','fight','survival']);
const outcomes=new Set(['victory','defeat','retreat']);
const rarities=new Set(['normal','rare','chaos']);
export function validateGameCatalog(c=gameCatalog()):DataIssue[]{
 const issues:DataIssue[]=[];
 const fail=(path:string,message:string)=>issues.push({path,message});
 const ref=(path:string,id:string,table:object)=>{if(!hasKey(table,id))fail(path,'Unknown reference: '+id)};
 const num=(path:string,n:number,min=0,max=Infinity,integer=false)=>{
  if(!isNumber(n,min,max)||(integer&&!Number.isInteger(n)))fail(path,'Invalid numeric range: '+n);
 };
 const unique=(path:string,ids:readonly string[])=>{
  const seen=new Set<string>();for(const id of ids){if(!id||seen.has(id))fail(path,'Missing or duplicate ID: '+id);seen.add(id)}
 };
 const keyed=(path:string,table:Record<string,{id:string}>)=>{
  unique(path,Object.values(table).map(v=>v.id));
  for(const [key,v] of Object.entries(table))if(key!==v.id)fail(path+'.'+key,'Key/ID mismatch: '+v.id);
 };
 const refs=(path:string,ids:readonly string[],table:object)=>{unique(path,ids);ids.forEach((id,i)=>ref(path+'.'+i,id,table))};
 keyed('items',c.items);keyed('cards',c.cards);keyed('attacks',c.attacks);
 unique('allCards',[...Object.keys(c.cards),...Object.keys(c.attacks)]);
 for(const [id,v] of Object.entries(c.items)){num('items.'+id+'.weight',v.weight,Number.MIN_VALUE);if(!v.name.trim())fail('items.'+id+'.name','Empty name')}
 for(const [id,v] of Object.entries(c.cards)){
  const p='cards.'+id;if(v.profession)ref(p+'.profession',v.profession,c.professions);
  if(!v.tags.length||v.tags.some(t=>!tags.has(t)))fail(p+'.tags','Invalid action tags');
  if(!rarities.has(v.rarity))fail(p+'.rarity','Invalid rarity');
  num(p+'.chanceBonus',v.chanceBonus,0,100);num(p+'.resourceCost',v.resourceCost,0,Infinity,true);
  for(const key of ['staminaSaved','courageSaved'] as const)if(v[key]!==undefined)num(p+'.'+key,v[key]!,0);
 }
 for(const [id,v] of Object.entries(c.attacks)){
  const p='attacks.'+id;ref(p+'.requiredItemId',v.requiredItemId,c.items);
  if(v.profession)ref(p+'.profession',v.profession,c.professions);
  if(!rarities.has(v.rarity))fail(p+'.rarity','Invalid rarity');
  num(p+'.baseChance',v.baseChance,0,100);num(p+'.damage',v.damage,1);num(p+'.staminaCost',v.staminaCost);
 }
 for(const id of Object.keys(c.professions)){
  const k=id as keyof typeof c.starters;
  refs('starters.'+id,c.starters[k]??[],c.cards);refs('attackStarters.'+id,c.attackStarters[k]??[],c.attacks);
  if(!c.starters[k]?.length||!c.attackStarters[k]?.length)fail('starters.'+id,'Missing starter deck');
 }
 refs('npcGear',c.npcGear,c.items);
 const sourceTable={...c.loot,npcGear:c.npcGear};
 for(const [id,pool] of Object.entries(sourceTable)){
  if(!pool.length)fail('loot.'+id,'Empty loot pool');
  pool.forEach((item,i)=>ref('loot.'+id+'.'+i,item,c.items));
  if(!hasKey(c.lootLimits,id))fail('lootLimits.'+id,'Missing search limit');
 }
 for(const [id,n] of Object.entries(c.lootLimits)){ref('lootLimits.'+id,id,sourceTable);num('lootLimits.'+id,n,1,Infinity,true)}
 const vendors=Object.fromEntries(c.vendors.map(v=>[v.id,v]));
 unique('vendors',c.vendors.map(v=>v.id));refs('shifts',Object.values(c.shifts),vendors);
 for(const v of c.vendors){
  const p='vendors.'+v.id;refs(p+'.buyItems',v.buyItems,c.items);refs(p+'.cardIds',v.cardIds,c.cards);
  refs(p+'.sellItems',v.sellItems.map(x=>x.id),c.items);
  for(const offer of v.sellItems){num(p+'.'+offer.id+'.price',offer.price,1,Infinity,true);num(p+'.'+offer.id+'.stock',offer.stock,1,Infinity,true)}
 }
 unique('slots',c.slots.map(s=>s.id));for(const s of c.slots)refs('slots.'+s.id,s.allowed,c.items);
 for(const [id,e] of Object.entries(c.effects)){ref('effects.'+id,id,c.items);num('effects.'+id+'.defense',e.defense)}
 refs('consumables',c.consumables,c.items);
 refs('clinic',c.clinic.map(x=>x.id),c.items);refs('clinicQuests',c.clinicQuests.map(x=>x.id),c.items);
 for(const x of c.clinic){num('clinic.'+x.id+'.price',x.price,1,Infinity,true);num('clinic.'+x.id+'.limit',x.limit,1,Infinity,true)}
 for(const x of c.clinicQuests){num('clinicQuests.'+x.id+'.quantity',x.quantity,1,Infinity,true);num('clinicQuests.'+x.id+'.coins',x.coins);num('clinicQuests.'+x.id+'.favor',x.favor)}
 const facilities=Object.fromEntries(c.facilities.map(x=>[x.id,x]));
 const services=Object.fromEntries(c.services.map(x=>[x.id,x]));
 unique('facilities',c.facilities.map(x=>x.id));unique('services',c.services.map(x=>x.id));unique('quests',c.quests.map(x=>x.id));
 for(const s of c.services){ref('services.'+s.id+'.facility',s.facility,facilities);num('services.'+s.id+'.coins',s.coins);num('services.'+s.id+'.minutes',s.minutes)}
 refs('treatments',c.treatments,services);
 unique('stages',c.stages.map(s=>s.id));unique('stageSequences',c.stages.map(s=>String(s.sequence)));
 const playable=new Set(c.stages.filter(s=>s.implementation==='playable').map(s=>s.sequence));
 for(const q of c.quests){
  const p='quests.'+q.id;ref(p+'.rewardAttribute',q.rewardAttribute,c.attributes);num(p+'.rewardCoins',q.rewardCoins);
  if(q.requirement.kind==='stage'&&!playable.has(q.requirement.stage??0))fail(p+'.stage','Unknown playable stage');
  if(q.requirement.kind==='item')ref(p+'.itemId',q.requirement.itemId??'',c.items);
  if(q.requirement.kind!=='stage')num(p+'.quantity',q.requirement.quantity??1,1,Infinity,true);
 }
 unique('enemyIds',c.encounters.map(e=>e.enemy.id));
 unique('encounterStages',c.encounters.map(e=>String(e.stage)));
 if(c.encounters.length!==playable.size)fail('encounters','Playable stage/encounter count mismatch');
 for(const e of c.encounters){
  const p='encounters.'+e.stage;
  if(!playable.has(e.stage))fail(p,'Encounter is not registered as playable');
  num(p+'.enemy.maxHealth',e.enemy.maxHealth,1);num(p+'.enemy.health',e.enemy.health,0,e.enemy.maxHealth);
  keyed(p+'.scenes',e.scenes);
  const all:ActionChoice[]=[];
  const choices=(id:string)=>[...(e.scenes[id as SceneId]?.actions??[]),...(e.variants[id as SceneId]??[])];
  for(const id of Object.keys(e.variants))ref(p+'.variants.'+id,id,e.scenes);
  for(const [id,scene] of Object.entries(e.scenes)){
   if(!scene.actions.length)fail(p+'.'+id,'Empty scene');
   all.push(...choices(id));
  }
  unique(p+'.actions',all.map(a=>a.id));
  for(const a of all){
   const k=p+'.actions.'+a.id;
   num(k+'.baseChance',a.baseChance,0,100);num(k+'.staminaCost',a.staminaCost);num(k+'.minutes',a.minutes);num(k+'.courageDelta',a.courageDelta,-100,100);
   if(!a.tags.length||a.tags.some(t=>!tags.has(t)))fail(k+'.tags','Invalid action tags');
   for(const field of ['successScene','failureScene'] as const)if(a[field])ref(k+'.'+field,a[field]!,e.scenes);
   for(const field of ['successOutcome','failureOutcome'] as const)if(a[field]&&!outcomes.has(a[field]!))fail(k+'.'+field,'Invalid outcome');
   for(const field of ['lootSource','requiresNotSearched'] as const)if(a[field])ref(k+'.'+field,a[field]!,sourceTable);
   if(a.attackCardId)ref(k+'.attackCardId',a.attackCardId,c.attacks);
  }
  // Authored graph reachability, not proof of solvability under game constraints.
  const reachesVictory=(start:string)=>{
   const seen=new Set<string>(),queue=[start];
   while(queue.length){const id=queue.pop()!;if(seen.has(id))continue;seen.add(id);
    for(const a of choices(id)){if(a.successOutcome==='victory'||a.failureOutcome==='victory')return true;
     if(a.successScene)queue.push(a.successScene);if(a.failureScene)queue.push(a.failureScene)}
   }return false;
  };
  if(!hasKey(e.scenes,'gate'))fail(p+'.gate','Missing entry scene');
  for(const id of Object.keys(e.scenes))if(!reachesVictory(id))fail(p+'.'+id,'No authored path to victory');
 }
 return issues;
}
