/** Presentation-only poses. No prediction of the reducer's hit roll. */
export type EnemyPhase='waiting'|'windup'|'throwing'|'hit'|null;
export type EnemyReaction='normal'|'heavy'|'evade';
export type EnemyPose=EnemyReaction|'idle'|'windup'|'throwing'|'recover'|'fallen';
export const ENEMY_REACTION_MS:Record<EnemyReaction,number>={normal:300,heavy:420,evade:320};
export function enemyReaction(beforeHP:number,health:number,newAttack:boolean,phase:EnemyPhase):EnemyReaction|null{
 if(health<=0||health>beforeHP)return null;
 const damage=beforeHP-health;
 if(damage>0)return damage>=8?'heavy':'normal';
 // A committed weapon attempt with unchanged HP and a new counter is a miss,
 // not a player evade, failed negotiation, or merely a projectile in flight.
 return newAttack&&phase==='waiting'?'evade':null;
}
export function enemyPose(health:number,phase:EnemyPhase,reaction:EnemyReaction|null):EnemyPose{
 if(health<=0)return 'fallen';
 if(phase==='windup'||phase==='throwing')return phase;
 if(phase==='hit')return 'recover';
 return reaction??'idle';
}
