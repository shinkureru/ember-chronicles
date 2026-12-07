import {makeInitialState} from '../../game/state/initial';
import {gameReducer,type GameAction} from '../../game/engine/resolve';
import {getVisibleActions} from '../../game/engine/rules';
import type {GameState,ProfessionId,SceneId} from '../../game/types';

export const SANDBOX_LIMIT=100;
export const SANDBOX_TIME=Date.parse('2026-12-07T04:00:00Z');
export const SANDBOX_SCENES:readonly SceneId[]=['gate','survey','inside','confrontation','loot'];
export interface SandboxConfig {seed:number;stage:1|2;scene:SceneId;profession:ProfessionId}
export type SandboxAction=Extract<GameAction,{type:'CHOOSE'|'RETREAT'|'ENEMY_COUNTER_WINDUP'|'ENEMY_COUNTER_THROW'|'ENEMY_COUNTER_HIT'|'ENEMY_COUNTER_FINISH'}>;
export interface SandboxEntry {action:SandboxAction;accepted:boolean;seedBefore:number;seedAfter:number;event:string|null}
export interface Sandbox {config:SandboxConfig;state:GameState;history:SandboxEntry[]}
const attack={journalist:'pen_thrust',courier:'wrench_hit',infiltrator:'hook_snap'} as const;
/** A detached, disposable fixture, not a second live GameState or a save.
 * Scene jump and unlock are explicit fixture setup, never an actual player action. */
export function createSandbox(config:SandboxConfig):Sandbox{
 if(!Number.isInteger(config.seed)||config.seed<0||config.seed>4294967295||
  ![1,2].includes(config.stage)||!SANDBOX_SCENES.includes(config.scene)||!Object.hasOwn(attack,config.profession))throw Error('Invalid sandbox config');
 let s=makeInitialState(config.profession);
 s.onboarding={...s.onboarding,phase:'complete',shelter:'warehouse'};
 s.chapterProgress={completed:config.stage===2?[1]:[],unlocked:config.stage};
 s.rngSeed=config.seed;
 s=gameReducer(s,{type:'WORLD_CLOCK_SYNC',nowMs:SANDBOX_TIME});
 s=gameReducer(s,{type:'SELECT_STAGE',stageId:config.stage});
 s=gameReducer(s,{type:'PREPARE_ATTACK_CARD',cardId:attack[config.profession]});
 s=gameReducer(s,{type:'START_ATTEMPT'});
 s={...s,sceneId:config.scene};
 return {config:{...config},state:s,history:[]};
}
const phases={waiting:'ENEMY_COUNTER_WINDUP',windup:'ENEMY_COUNTER_THROW',throwing:'ENEMY_COUNTER_HIT',hit:'ENEMY_COUNTER_FINISH'} as const;
export function sandboxActions(s:GameState):{label:string;action:SandboxAction}[]{
 if(s.mode!=='adventure')return [];
 if(s.enemyCounter)return [{label:'推進反擊：'+s.enemyCounter.phase,action:{type:phases[s.enemyCounter.phase]}}];
 return [...getVisibleActions(s).map(c=>({label:c.title,action:{type:'CHOOSE' as const,choiceId:c.id,skillId:null}})),{label:'嘗試撤退',action:{type:'RETREAT'}}];
}
/** Keep replay bounded; all accepted/rejected actions use the real reducer. */
export function stepSandbox(session:Sandbox,action:SandboxAction):Sandbox{
 if(session.history.length>=SANDBOX_LIMIT)return session;
 if(!['CHOOSE','RETREAT','ENEMY_COUNTER_WINDUP','ENEMY_COUNTER_THROW','ENEMY_COUNTER_HIT','ENEMY_COUNTER_FINISH'].includes(action.type))throw Error('Unsupported sandbox action');
 const next=gameReducer(session.state,action);
 const entry:SandboxEntry={action:{...action},accepted:next!==session.state,seedBefore:session.state.rngSeed,seedAfter:next.rngSeed,event:next!==session.state?next.lastEvent:null};
 return {...session,state:next,history:[...session.history,entry]};
}
export function replaySandbox(session:Sandbox):Sandbox{
 return session.history.reduce((current,e)=>stepSandbox(current,e.action),createSandbox(session.config));
}
