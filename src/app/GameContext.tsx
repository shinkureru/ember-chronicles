import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type Dispatch, type PropsWithChildren } from 'react';
import { gameReducer, type GameAction } from '../game/engine/resolve';
import { loadGame, saveGame } from '../game/state/storage';
import type { GameState } from '../game/types';
import { DAMAGE_FEEDBACK_MS } from '../features/chapter/combatFeedbackTiming';
import {REALTIME_CLOCK_REFRESH_MS} from '../game/engine/taipeiClock';
import {usePageVisible} from '../hooks/usePageLifecycle';
import {isClockOnlyUpdate} from './clockOnlyUpdate';
import {GameSlicesProvider} from './GameSlices';
export {useGameNavigation,useGameScene,useGameWorld,useGameVitals,useGameActions} from './GameSlices';

// Real wall-clock refresh, without game-time acceleration.
/** Central phase timing. The reducer is the single source of truth; timers never roll damage. */
export const COUNTER_PHASE_MS={
 waiting:500, windup:650, throwing:480, hit:650
} as const;
type PauseReason='route'|'dialog';
interface GameContextValue {
 state:GameState;
 dispatch:Dispatch<GameAction>;
 pauseClock:(reason:PauseReason,paused:boolean)=>void;
}
const GameContext=createContext<GameContextValue|null>(null);
export const GameProvider=({children}:PropsWithChildren)=>{
 const [state,rawDispatch]=useReducer(gameReducer,undefined,loadGame);
 const pageVisible=usePageVisible();
 const lastObserved=useRef<GameState|null>(null);
 // Sync before user actions even if a click happens at the exact daily boundary.
 const dispatch=useCallback<Dispatch<GameAction>>((action)=>{
  if(action.type!=='WORLD_CLOCK_SYNC')rawDispatch({type:'WORLD_CLOCK_SYNC'});
  rawDispatch(action);
 },[]);
 // Dialogs cannot pause civil time. Keep the old API for unaffected components.
 const pauseClock=useCallback((_reason:PauseReason,_paused:boolean)=>{},[]);
 useEffect(()=>{
  const previous=lastObserved.current;
  // Loading always reprojects the real Taipei minute; it does not require
  // rewriting the full save every minute while nothing in gameplay changed.
  if(!previous||!isClockOnlyUpdate(previous,state))saveGame(state);
  lastObserved.current=state;
 },[state]);
 useEffect(()=>{
  if(!pageVisible)return; // No interval or DOM event handlers in background tabs.
  const refresh=()=>rawDispatch({type:'WORLD_CLOCK_SYNC'});
  refresh(); // Resynchronize immediately on visibility restore.
  const timer=window.setInterval(refresh,REALTIME_CLOCK_REFRESH_MS);
  window.addEventListener('focus',refresh);
  return()=>{window.clearInterval(timer);window.removeEventListener('focus',refresh)};
 },[pageVisible]);
 useEffect(()=>{
  if(state.mode!=='adventure'||!state.enemyCounter)return;
  const phase=state.enemyCounter.phase;
  const action:GameAction=phase==='waiting'?{type:'ENEMY_COUNTER_WINDUP'}:
   phase==='windup'?{type:'ENEMY_COUNTER_THROW'}:
   phase==='throwing'?{type:'ENEMY_COUNTER_HIT'}:{type:'ENEMY_COUNTER_FINISH'};
  // A fatal blow must finish showing the exact HP loss before the defeat cutscene.
  const hold=phase==='hit'&&state.player.health<=0?DAMAGE_FEEDBACK_MS.lethalHitPause:COUNTER_PHASE_MS[phase];
  const timer=window.setTimeout(()=>dispatch(action),hold);
  return()=>window.clearTimeout(timer);
 },[state.mode,state.enemyCounter?.id,state.enemyCounter?.phase]);
 const value=useMemo(()=>({state,dispatch,pauseClock}),[state,pauseClock]);
 return <GameContext.Provider value={value}><GameSlicesProvider state={state} dispatch={dispatch} pauseClock={pauseClock}>{children}</GameSlicesProvider></GameContext.Provider>;
};
export const useGame=()=>{
 const ctx=useContext(GameContext);
 if(!ctx)throw new Error('useGame must be used within GameProvider');
 return ctx;
};
