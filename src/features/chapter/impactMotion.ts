import type {GameState} from '../../game/types';

export type ImpactKind='outgoing'|'incoming'|'evade';
export interface Impact {kind:ImpactKind;damage:number}
export interface ImpactSnapshot {attempt:number;stage:number;mode:GameState['mode'];scene:GameState['sceneId'];enemyHP:number;playerHP:number;counterId:number|null;counterPhase:string|null;counterHit:boolean}
export const impactSnapshot=(s:GameState):ImpactSnapshot=>({attempt:s.attempt,stage:s.stageId??1,mode:s.mode,scene:s.sceneId,
 enemyHP:s.enemy.health,playerHP:s.player.health,counterId:s.enemyCounter?.id??null,
 counterPhase:s.enemyCounter?.phase??null,counterHit:s.enemyCounter?.hit??false});

/** Detect committed combat results only, never roll RNG or infer damage from an animation. */
export function detectImpact(before:ImpactSnapshot,after:ImpactSnapshot):Impact|null{
 if(before.attempt!==after.attempt||before.stage!==after.stage||before.mode!=='adventure'||after.mode!=='adventure')return null;
 if(before.scene==='confrontation'&&before.enemyHP>after.enemyHP)return {kind:'outgoing',damage:before.enemyHP-after.enemyHP};
 if(after.counterPhase==='hit'&&(before.counterPhase!=='hit'||before.counterId!==after.counterId)){
  return {kind:after.counterHit?'incoming':'evade',damage:Math.max(0,before.playerHP-after.playerHP)};
 }
 return null;
}
/** A short visual hold followed by a directional decay. No simulation pause.
 * Values are initial tuning, proportional to the actual scene width. */
export function impactMotion(impact:Impact,width:number){
 const heavy=impact.damage>=8;
 const amplitude=Math.max(1,Math.min(heavy?6:3,width*(heavy?.016:.008)));
 const x=(impact.kind==='incoming'?-1:1)*amplitude;
 const holdMs=heavy?70:40,duration=heavy?220:180;
 const translate=(dx:number,dy:number)=>'translate3d('+dx.toFixed(2)+'px,'+dy.toFixed(2)+'px,0)';
 const frames:Keyframe[]=[{transform:'none',offset:0},{transform:translate(x,-amplitude*.35),offset:.06},
  {transform:translate(x,-amplitude*.35),offset:holdMs/duration},
  {transform:translate(-x*.44,amplitude*.15),offset:.58},{transform:translate(x*.15,0),offset:.79},{transform:'none',offset:1}];
 return {amplitude,holdMs,duration,frames};
}
