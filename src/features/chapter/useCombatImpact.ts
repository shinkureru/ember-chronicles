import {useEffect,useRef} from 'react';
import type {GameState} from '../../game/types';
import {playCue} from '../../audio/sound';
import {useVisualEffectsEnabled} from '../../hooks/usePageLifecycle';
import {detectImpact,impactMotion,impactSnapshot} from './impactMotion';

/** Owns only presentation. A single bounded WAAPI animation, no polling,
 * no game dispatch, no persistent state. HUD and controls are not children
 * of the animated scene. Reduced motion still receives the audio cue. */
export function useCombatImpact(s:GameState){
 const sceneRef=useRef<HTMLElement>(null);
 const previous=useRef(impactSnapshot(s));
 const active=useRef<Animation|null>(null);
 const effects=useVisualEffectsEnabled();
 useEffect(()=>{
  const next=impactSnapshot(s),impact=detectImpact(previous.current,next);
  previous.current=next;
  if(!impact)return;
  const node=sceneRef.current;
  if(document.visibilityState==='visible')playCue(impact.kind==='evade'?'sneakStep':impact.kind==='incoming'?'injury':'impact');
  active.current?.cancel();active.current=null;
  if(!node||!effects||impact.kind==='evade'||typeof node.animate!=='function')return;
  const {frames,duration}=impactMotion(impact,node.clientWidth);
  const animation=node.animate(frames,{duration,easing:'linear'});
  active.current=animation;
  void animation.finished.then(()=>{if(active.current===animation)active.current=null}).catch(()=>{});
 },[s.attempt,s.stageId,s.mode,s.sceneId,s.enemy.health,s.player.health,s.enemyCounter?.id,s.enemyCounter?.phase,s.enemyCounter?.hit,effects]);
 useEffect(()=>{
  if(!effects||s.mode!=='adventure'){active.current?.cancel();active.current=null}
  return()=>{active.current?.cancel();active.current=null};
 },[effects,s.attempt,s.stageId,s.mode]);
 return sceneRef;
}
