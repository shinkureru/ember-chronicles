import {memo} from 'react';
import { Clock3, Heart, Footprints, Thermometer, Moon, Utensils } from 'lucide-react';
import { useGameWorld,useGameVitals } from '../app/GameContext';
import { worldClock,worldPhase } from '../game/engine/rules';
import { PROFESSIONS } from '../game/data/professions';
import {taipeiDate} from '../game/engine/taipeiClock';
import StatBar from './StatBar';
import ProfessionResourceIcon from './ProfessionResourceIcon';
const HudClock=memo(function HudClock(){
 const world=useGameWorld();
 return <div className="hud__top"><div className="hud__time"><Clock3 size={14}/><strong>台北 {taipeiDate(world.day)}</strong> · {worldPhase(world.minute)} {worldClock(world.minute)}</div><div className="hud__weather"><Moon size={14}/> {world.weather==='clear'?'晴朗':'下雨'}</div></div>;
});
const HudVitals=memo(function HudVitals(){
 const p=useGameVitals();
 return <>
  <div className="hud__bars"><StatBar value={p.health} max={p.maxHealth} label="生命 HP" color="red" urban liquid/><StatBar value={p.stamina} max={p.maxStamina} label="體力" color="mint" urban liquid/></div>
  <div className="hud__chips">
   <span><Heart size={13}/>膽量 {p.courage}</span>
   <span><Utensils size={13}/>飢餓 {p.hunger}</span>
   <span><Moon size={13}/>疲勞 {p.fatigue}</span>
   <span><Thermometer size={13}/>{p.temperature.toFixed(1)}°</span>
   <span><Footprints size={13}/>{p.bagKg.toFixed(1)} kg</span>
   {p.profession&&<span className="hud__resource"><ProfessionResourceIcon profession={p.profession} size={13}/>{PROFESSIONS[p.profession].resourceName} {p.resource}/{p.maxResource}</span>}
  </div>
 </>;
});
export default memo(function Hud(){
 return <section className="hud hud--urban-v0845 hud--v0849-fluid hud--v0853-real-meter" aria-label="玩家狀態"><HudClock/><HudVitals/></section>;
});
