import {useEffect} from 'react';
import {useNavigate} from 'react-router-dom';
import {useGame} from '../../app/GameContext';

/** Complete the dormant setup phase through the original reducer action.
 * No replacement GameState, no inventory reset, no overwrite of valid
 * historical shelter selections. Old in-mission saves resume their mission. */
export default function SuspendedShelterGate(){
 const {state,dispatch}=useGame(),navigate=useNavigate();
 const {phase,shelter}=state.onboarding;
 const mode=state.mode;
 useEffect(()=>{
  if(phase!=='shelter')return;
  dispatch({type:'ONBOARDING_SELECT_SHELTER',shelterId:shelter??'warehouse'});
  if(mode==='home')navigate('/',{replace:true});
 },[phase,shelter,mode,dispatch,navigate]);
 return <section className="surface-card" role="status" aria-live="polite">正在準備遊戲…</section>;
}
