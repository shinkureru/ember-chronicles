import type {CSSProperties} from 'react';
/** Small deterministic decorative burst. No RNG, frame loop, timers or game state. */
export const impactRays=(damage:number)=>Array.from({length:damage>=8?8:5},(_,i)=>{
 const angle=(-145+i*(damage>=8?290/7:290/4))*Math.PI/180;
 const radius=damage>=8?38:25;
 return {x:Math.round(Math.cos(angle)*radius),y:Math.round(Math.sin(angle)*radius),angle:angle*180/Math.PI};
});
export default function ImpactBurst({damage}:{damage:number}){
 return <span className="combat-impact-burst" data-impact-weight={damage>=8?'heavy':'normal'} aria-hidden="true">
  {impactRays(damage).map((ray,i)=><i key={i} style={{'--ray-x':ray.x+'px','--ray-y':ray.y+'px','--ray-angle':ray.angle+'deg'} as CSSProperties}/>)}
 </span>;
}
