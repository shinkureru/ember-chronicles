import type { CSSProperties } from 'react';
import ActionObjectArt from './ActionObjectArt';
import {weaponMotion} from './weaponMotion';
export interface AttackFlight {kind:string;x:number;y:number;targetX:number;targetY:number;id:number;}
export default function AttackProjectile({flight}:{flight:AttackFlight}){
 const angle=Math.atan2(flight.targetY-flight.y,flight.targetX-flight.x)*180/Math.PI;
 const motion=weaponMotion(flight.kind,flight.targetX-flight.x,flight.targetY-flight.y);
 const frameStyles=Object.fromEntries(motion.frames.flatMap((p,i)=>[
  ['--wm-x'+i,p.x+'px'],['--wm-y'+i,p.y+'px'],['--wm-r'+i,p.rotation+'deg'],['--wm-s'+i,String(p.scale)],
 ]));
 const style={
  ...frameStyles,
  '--attack-angle':`${angle}deg`,
  left:`${flight.x}px`,top:`${flight.y}px`,
  '--attack-dx':`${flight.targetX-flight.x}px`,'--attack-dy':`${flight.targetY-flight.y}px`,
 } as CSSProperties;
 return <div className="combat-projectile" data-weapon-motion={motion.profile} key={flight.id} style={style} aria-hidden="true">
  <span className="combat-projectile__trail" aria-hidden="true"/>
  <ActionObjectArt kind={flight.kind} className="combat-projectile__object"/>
 </div>;
}
