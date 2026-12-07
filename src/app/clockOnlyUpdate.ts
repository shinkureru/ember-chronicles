import type {GameState} from '../game/types';

/** The world clock is reprojected on every load; only this narrow,
 * immutable world-minute update can skip synchronous JSON serialization.
 * All gameplay, economic, weather, date-policy and save schema edits persist.
 */
export function isClockOnlyUpdate(previous:GameState,next:GameState):boolean{
 if(previous===next||previous.world===next.world)return false;
 const a=previous.world,b=next.world;
 if(a.weather!==b.weather||a.clockBasis!==b.clockBasis)return false;
 const keys=Object.keys(previous) as (keyof GameState)[];
 if(keys.length!==Object.keys(next).length)return false;
 return keys.every(key=>key==='world'||previous[key]===next[key]);
}
