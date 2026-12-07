import type {GameState} from '../game/types';

/** The world clock is reprojected on every load; only this narrow,
 * immutable world-minute update can skip synchronous JSON serialization.
 * All gameplay, economic, weather, date-policy and save schema edits persist.
 */
export function isClockOnlyUpdate(previous:GameState,next:GameState):boolean{
 if(previous===next||previous.world===next.world)return false;
 const a=previous.world,b=next.world;
 const worldKeys=Object.keys(a) as (keyof GameState['world'])[];
 // Future world fields must not silently become unsaved when the schema grows.
 if(worldKeys.length!==Object.keys(b).length||
   worldKeys.some(key=>key!=='day'&&key!=='minute'&&a[key]!==b[key]))return false;
 const keys=Object.keys(previous) as (keyof GameState)[];
 if(keys.length!==Object.keys(next).length)return false;
 return keys.every(key=>key==='world'||previous[key]===next[key]);
}
