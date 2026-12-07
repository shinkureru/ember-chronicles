import {ITEMS} from '../data/items';
import {CARDS} from '../data/cards';
import {ATTACK_CARDS} from '../data/attacks';
import {PROFESSIONS} from '../data/professions';
import {ATTRIBUTE_LABELS} from '../data/attributes';
import {hasKey,isNumber,isRecord,type DataIssue} from '../data/validationPrimitives';

/** Read-only diagnostic for CURRENT/migrated saves, not a migration or repair.
 * Never called in the automatic save path; never deletes, replaces or logs player contents. */
export function diagnoseSave(value:unknown):DataIssue[]{
 const issues:DataIssue[]=[];
 const fail=(path:string,message:string)=>issues.push({path,message});
 const obj=(v:unknown,path:string):Record<string,unknown>=>{
  if(isRecord(v))return v;fail(path,'Expected object');return {};
 };
 const num=(v:unknown,path:string,min=0,max=Infinity,integer=false)=>{
  if(!isNumber(v,min,max)||(integer&&!Number.isInteger(v)))fail(path,'Invalid numeric value');
 };
 const list=(v:unknown,path:string,table?:object)=>{
  if(!Array.isArray(v)){fail(path,'Expected array');return}
  for(let i=0;i<v.length;i++)if(typeof v[i]!=='string'||(table&&!hasKey(table,v[i])))fail(path+'.'+i,'Unknown or invalid ID');
 };
 const counts=(v:unknown,path:string,table?:object)=>{
  for(const [key,n] of Object.entries(obj(v,path))){
   if(table&&!hasKey(table,key))fail(path+'.'+key,'Unknown item ID');
   num(n,path+'.'+key,0,Infinity,true);
  }
 };
 const s=obj(value,'save');
 if(s.version!==1)fail('version','Unsupported version');
 if(s.hpRulesVersion!==2)fail('hpRulesVersion','Health migration marker not current');
 if(s.growthRulesVersion!==2)fail('growthRulesVersion','Growth migration marker not current');
 if(!['home','adventure','result'].includes(String(s.mode)))fail('mode','Invalid mode');
 if(s.profession!==null&&(typeof s.profession!=='string'||!hasKey(PROFESSIONS,s.profession)))fail('profession','Unknown profession');
 if(s.stageId!==1&&s.stageId!==2)fail('stageId','Unknown playable stage');
 if(!['gate','survey','inside','confrontation','loot'].includes(String(s.sceneId)))fail('sceneId','Unknown scene');
 const onboarding=obj(s.onboarding,'onboarding');
 if(!['story','tutorial','shelter','complete'].includes(String(onboarding.phase)))fail('onboarding.phase','Invalid phase');
 if(onboarding.shelter!==null&&!['warehouse','apartment','bunker'].includes(String(onboarding.shelter)))fail('onboarding.shelter','Unknown shelter');
 const p=obj(s.player,'player'),world=obj(s.world,'world'),economy=obj(s.economy,'economy');
 num(p.maxHealth,'player.maxHealth',1);num(p.health,'player.health',0,isNumber(p.maxHealth)?p.maxHealth:Infinity);
 num(p.maxStamina,'player.maxStamina',1);num(p.stamina,'player.stamina',0,isNumber(p.maxStamina)?p.maxStamina:Infinity);
 for(const k of ['hunger','fatigue','courage'])num(p[k],'player.'+k,0,100);
 num(p.temperature,'player.temperature',-Infinity);num(p.maxResource,'player.maxResource',0);num(p.resource,'player.resource',0,isNumber(p.maxResource)?p.maxResource:Infinity);
 const attributes=obj(p.attributes,'player.attributes');
 for(const k of Object.keys(ATTRIBUTE_LABELS))num(attributes[k],'player.attributes.'+k,0,20,true);
 num(world.minute,'world.minute',0,1439,true);num(world.day,'world.day',1,Infinity,true);
 if(world.weather!=='clear'&&world.weather!=='rain')fail('world.weather','Invalid weather');
 if(world.clockBasis!=='taipei-realtime')fail('world.clockBasis','Clock migration marker not current');
 counts(s.bag,'bag',ITEMS);counts(s.warehouse,'warehouse',ITEMS);num(s.warehouseCapacity,'warehouseCapacity',1);
 for(const k of ['coins','blackMarketFavor','marketPurchases'])num(economy[k],'economy.'+k,0,k==='blackMarketFavor'?100:Infinity,true);
 counts(economy.marketStock,'economy.marketStock');
 const allCards={...CARDS,...ATTACK_CARDS},owned=obj(s.ownedCards,'ownedCards');
 for(const [id,entry] of Object.entries(owned)){if(!hasKey(allCards,id))fail('ownedCards.'+id,'Unknown card ID');
  const c=obj(entry,'ownedCards.'+id);num(c.copies,'ownedCards.'+id+'.copies',0,Infinity,true);num(c.level,'ownedCards.'+id+'.level',1,5,true);
 }
 for(const k of ['activeDeck','hand','drawPile','discardPile'])list(s[k],k,CARDS);
 list(s.attackDeck,'attackDeck',ATTACK_CARDS);list(s.protectedItems,'protectedItems',ITEMS);
 for(const k of ['flags','searchedSources','clues','log'])list(s[k],k);
 for(const [slot,id] of Object.entries(obj(s.equipment,'equipment')))if(id!==null&&(typeof id!=='string'||!hasKey(ITEMS,id)))fail('equipment.'+slot,'Unknown equipment ID');
 const enemy=obj(s.enemy,'enemy');num(enemy.maxHealth,'enemy.maxHealth',1);num(enemy.health,'enemy.health',0,isNumber(enemy.maxHealth)?enemy.maxHealth:Infinity);
 if(enemy.id!=='warehouse_guard'&&enemy.id!=='alley_watchman')fail('enemy.id','Unknown enemy ID');
 obj(s.npc,'npc');obj(s.alleyNpc,'alleyNpc');obj(s.chapterProgress,'chapterProgress');
 num(s.rngSeed,'rngSeed',0,4294967295,true);
 return issues;
}
