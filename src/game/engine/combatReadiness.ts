import {getEquippedDefense,mitigateCounterDamage} from '../data/equipmentEffects';
import {CONSUMABLE_IDS,previewConsumable} from './consumables';
import type {GameState} from '../types';

/** Read-only examples, not a forecast of the next RNG roll. At home, project
 * the next attempt's one-mission repair bonus through the existing defense rule. */
export function getCombatReadiness(s:GameState){
 const projected:GameState=s.mode==='home'?{...s,mode:'adventure',attempt:s.attempt+1}:s;
 const defense=getEquippedDefense(projected);
 const hits=[4,6,8].map(raw=>({raw,damage:mitigateCounterDamage(raw,defense)}));
 // A hypothetical zero-HP preview identifies healing items even at full HP.
 // This is never dispatched; only the shared consumable rule decides effects.
 const injured:GameState={...s,player:{...s.player,health:0}};
 const healing=CONSUMABLE_IDS.flatMap(id=>{
  const qty=s.bag[id]??0;
  const gain=qty>0?(previewConsumable(injured,id)?.player.health??0):0;
  return gain>0?[{id,qty,gain}]:[];
 });
 return {defense,hits,healing,healingCount:healing.reduce((sum,item)=>sum+item.qty,0),
  risk:hits.some(h=>h.damage>=s.player.health)};
}
