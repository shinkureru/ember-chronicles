import type {CombatCue} from '../../audio/combatVoices';
import {detectImpact,type ImpactSnapshot} from './impactMotion';
import {WEAPON_MOTION} from './weaponMotion';

export function weaponCue(kind:string):CombatCue{
 return Object.hasOwn(WEAPON_MOTION,kind)?WEAPON_MOTION[kind as keyof typeof WEAPON_MOTION]:'thrust';
}
/** Only committed transitions: no sound on reload, clock ticks or UI preview.
 * Both player and enemy miss are distinct from a hit. */
export function committedCombatCue(before:ImpactSnapshot,after:ImpactSnapshot,newAttack:boolean):CombatCue|null{
 if(before.stage!==after.stage||before.attempt!==after.attempt||before.mode!=='adventure'||after.mode!=='adventure')return null;
 const impact=detectImpact(before,after);
 if(impact)return impact.kind==='outgoing'?(impact.damage>=8?'heavy':'hit'):impact.kind==='incoming'?'incoming':'evade';
 const changed=before.counterId!==after.counterId||before.counterPhase!==after.counterPhase;
 if(newAttack&&before.scene==='confrontation'&&after.enemyHP===before.enemyHP&&changed&&after.counterPhase==='waiting')return 'miss';
 if(changed&&after.counterPhase==='windup')return 'windup';
 if(changed&&after.counterPhase==='throwing')return 'throw';
 return null;
}
