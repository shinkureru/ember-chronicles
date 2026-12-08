import { useEffect, useState } from 'react';
import {useVisualEffectsEnabled} from '../../hooks/usePageLifecycle';
import { playCue } from '../../audio/sound';
import ActionObjectArt from './ActionObjectArt';
import { ITEMS } from '../../game/data/items';
import { DAMAGE_FEEDBACK_MS } from './combatFeedbackTiming';
import type { GameState } from '../../game/types';

/** A new attack id spawns one visual throw toward the player's camera.
 * The reducer has already resolved hit/miss and armor mitigation; animation never rolls RNG. */
export default function EnemyCounterProjectile({strike,committed}:{strike:NonNullable<GameState['enemyStrike']>;committed:boolean}){
 const [show,setShow]=useState(true);
 const effects=useVisualEffectsEnabled();
 useEffect(()=>{
  setShow(true);
  playCue('warning');
  // Actual impact/evade audio follows the committed counter phase, not this visual timer.
  const close=window.setTimeout(()=>setShow(false),DAMAGE_FEEDBACK_MS.incoming);
  return()=>{window.clearTimeout(close)};
 },[strike.id,strike.hit]);
 if(!show)return null;
 return <div key={strike.id} className={`enemy-counter ${strike.hit?'enemy-counter--hit':'enemy-counter--miss'}`}
  role="status" aria-live="polite" aria-label={committed?(strike.hit?`造成 ${strike.damage} 點傷害`:'沒有擊中'):`敵人丟出${ITEMS[strike.itemId]?.name??'物品'}`}>
  {effects&&<div className="enemy-counter__speedlines" aria-hidden="true"/>}
  {effects&&<div className="enemy-counter__object"><ActionObjectArt kind={strike.itemId} className="enemy-counter__svg"/></div>}
  {effects&&committed&&strike.hit&&<div className="enemy-counter__impact" aria-hidden="true"/>}
  {committed&&<span className="enemy-counter__text" data-combat-result={strike.hit?'hit':'evade'}>{strike.hit?`遭受攻擊 −${strike.damage}`:'閃避成功'}</span>}
 </div>;
}
