import {createContext,useContext,useMemo,type Dispatch,type PropsWithChildren,type Context} from 'react';
import type {GameState} from '../game/types';
import type {GameAction} from '../game/engine/resolve';
import {bagWeight} from '../game/engine/rules';

type Navigation={mode:GameState['mode'];profession:GameState['profession'];onboarding:{phase:GameState['onboarding']['phase']}};
type Scene={sceneId:GameState['sceneId'];stageId:GameState['stageId'];damaged:boolean};
type World=Pick<GameState['world'],'day'|'minute'|'weather'>;
type Vitals=Pick<GameState['player'],'health'|'maxHealth'|'stamina'|'maxStamina'|'courage'|'hunger'|'fatigue'|'temperature'|'resource'|'maxResource'>&{profession:GameState['profession'];bagKg:number};
type Actions={dispatch:Dispatch<GameAction>;pauseClock:(reason:'route'|'dialog',paused:boolean)=>void};
const NavigationContext=createContext<Navigation|null>(null);
const SceneContext=createContext<Scene|null>(null);
const WorldContext=createContext<World|null>(null);
const VitalsContext=createContext<Vitals|null>(null);
const ActionsContext=createContext<Actions|null>(null);
function useRequired<T>(context:Context<T|null>):T{
 const value=useContext(context);
 if(value===null)throw Error('Game slice must be used within GameProvider');
 return value;
}
export const useGameNavigation=()=>useRequired(NavigationContext);
export const useGameScene=()=>useRequired(SceneContext);
export const useGameWorld=()=>useRequired(WorldContext);
export const useGameVitals=()=>useRequired(VitalsContext);
export const useGameActions=()=>useRequired(ActionsContext);

/** Read-only projections of the existing reducer state; never a second store.
 * Primitive dependencies preserve identities even when the reducer clones the
 * full state for a non-clock action. No effect-driven state mirroring. */
export function GameSlicesProvider({state,dispatch,pauseClock,children}:PropsWithChildren<{state:GameState}&Actions>){
 const {mode,profession,onboarding:{phase},sceneId,stageId,world:{day,minute,weather}}=state;
 const damaged=state.enemyCounter?.phase==='hit'&&state.enemyCounter.hit;
 const {health,maxHealth,stamina,maxStamina,courage,hunger,fatigue,temperature,resource,maxResource}=state.player;
 const bagKg=useMemo(()=>bagWeight(state.bag),[state.bag]);
 const navigation=useMemo(()=>({mode,profession,onboarding:{phase}}),[mode,profession,phase]);
 const scene=useMemo(()=>({sceneId,stageId,damaged}),[sceneId,stageId,damaged]);
 const world=useMemo(()=>({day,minute,weather}),[day,minute,weather]);
 const vitals=useMemo(()=>({health,maxHealth,stamina,maxStamina,courage,hunger,fatigue,temperature,resource,maxResource,profession,bagKg}),
  [health,maxHealth,stamina,maxStamina,courage,hunger,fatigue,temperature,resource,maxResource,profession,bagKg]);
 const actions=useMemo(()=>({dispatch,pauseClock}),[dispatch,pauseClock]);
 return <ActionsContext.Provider value={actions}><NavigationContext.Provider value={navigation}>
  <SceneContext.Provider value={scene}><WorldContext.Provider value={world}><VitalsContext.Provider value={vitals}>
   {children}
  </VitalsContext.Provider></WorldContext.Provider></SceneContext.Provider>
 </NavigationContext.Provider></ActionsContext.Provider>;
}
