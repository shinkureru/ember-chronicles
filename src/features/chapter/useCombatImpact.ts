import {useEffect,useRef} from 'react';
import type {GameState} from '../../game/types';
import {committedCombatCue} from './combatSound';
import {playCombatCue} from '../../audio/sound';
import {useVisualEffectsEnabled} from '../../hooks/usePageLifecycle';
import {detectImpact,impactMotion,impactSnapshot} from './impactMotion';

/** Owns only presentation. A single bounded WAAPI animation, no polling,
 * no game dispatch, no persistent state. HUD and controls are not children
 * of the animated scene. Reduced motion still receives the audio cue. */
export function useCombatImpact(s:GameState,attackCommit=0){
 const sceneRef=useRef<HTMLElement>(null);
 const previous=useRef(impactSnapshot(s));
 const previousAttack=useRef(attackCommit);
 const active=useRef<Animation|null>(null);
 const effects=useVisualEffectsEnabled();
 useEffect(()=>{
  const next=impactSnapshot(s),impact=detectImpact(previous.current,next);
  const cue=committedCombatCue(previous.current,next,previousAttack.current!==attackCommit);
  previous.current=next;previousAttack.current=attackCommit;
  if(cue)playCombatCue(cue);
  if(!impact)return;
  const node=sceneRef.current;
  active.current?.cancel();active.current=null;
  if(!node||!effects||impact.kind==='evade'||typeof node.animate!=='function')return;
  const {frames,duration}=impactMotion(impact,node.clientWidth);
  const animation=node.animate(frames,{duration,easing:'linear'});
  active.current=animation;
  void animation.finished.then(()=>{if(active.current===animation)active.current=null}).catch(()=>{});
 },[s.attempt,s.stageId,s.mode,s.sceneId,s.enemy.health,s.player.health,s.enemyCounter?.id,s.enemyCounter?.phase,s.enemyCounter?.hit,effects,attackCommit]);
 useEffect(()=>{
  if(!effects||s.mode!=='adventure'){active.current?.cancel();active.current=null}
  return()=>{active.current?.cancel();active.current=null};
 },[effects,s.attempt,s.stageId,s.mode]);
 return sceneRef;
}
