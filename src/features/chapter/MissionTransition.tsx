import { useCallback, useEffect, useRef } from 'react';
import {useScheduledTimeouts} from '../../hooks/useScheduledTimeouts';
import {usePageVisible} from '../../hooks/usePageLifecycle';
import EnemyPresence from './EnemyPresence';
export type MissionTransitionKind='entry'|'enemy'|'victory'|'defeat'|'retreat';
/** No timeout for defeat. The player must explicitly press the exit button. */
export const TRANSITION_DURATION:Record<MissionTransitionKind,number|null>={entry:2500,enemy:3400,victory:3800,defeat:null,retreat:3000};
export default function MissionTransition({
 kind,enemyName,onFinish,summary,stageId=1
}:{
 kind:MissionTransitionKind;enemyName:string;onFinish:()=>void;summary?:string|null;stageId?:1|2;
}){
 const finishRef=useRef(onFinish);
 const finished=useRef(false);
 const visible=usePageVisible();
 const {schedule,cancel,cancelAll}=useScheduledTimeouts();
 useEffect(()=>{finishRef.current=onFinish},[onFinish]);
 useEffect(()=>{finished.current=false;cancelAll()},[kind,stageId,cancelAll]);
 const finishOnce=useCallback(()=>{
  if(finished.current)return; // Skip button and automatic finish cannot double-dispatch.
  finished.current=true;
  cancelAll();
  finishRef.current();
 },[cancelAll]);
 useEffect(()=>{
  const duration=TRANSITION_DURATION[kind];
  if(duration===null||!visible)return; // Defeat remains a manual exit.
  const timer=schedule(finishOnce,duration);
  return()=>cancel(timer);
 },[kind,stageId,visible,schedule,cancel,finishOnce]);
 const completed=kind==='victory'||kind==='defeat'||kind==='retreat';
 return <div className={`mission-cinematic mission-cinematic--${kind} ${completed?'mission-cinematic--ending':''}`}
  role="status" aria-live="polite" aria-label={
   kind==='entry'?'進入任務':kind==='enemy'?enemyName+'出現':kind==='victory'?'任務完成':kind==='defeat'?'任務戰敗':'已撤退'}>
  <div className="mission-cinematic__grain" aria-hidden="true"/>
  {kind==='entry'?<div className="mission-cinematic__entry">
    <span>CHAPTER 01 / MISSION {String(stageId).padStart(2,'0')}</span>
    <strong>{stageId===2?'後巷的目擊者':'失蹤的倉庫員工'}</strong>
    <p>{stageId===2?'南區 · 暗巷與破舊電話亭':'南區 · 舊物流站'}</p>
    <i/>
    <small>{stageId===2?'「這條巷子藏著不肯開口的人。」':'「我還是來了……」'}</small>
   </div>:kind==='enemy'?<div className="mission-cinematic__enemy">
    <div className="mission-cinematic__enemy-background" aria-hidden="true">
     <EnemyPresence health={100} maxHealth={100} name={enemyName} variant={stageId===2?'alley':'warehouse'}/>
    </div>
    <div className="mission-cinematic__enemy-foreground">
     <span className="mission-cinematic__warning">ENCOUNTER / HOSTILE CONTACT</span>
     <span className="mission-cinematic__enemy-label">敵人現身</span>
     <strong>{enemyName}</strong>
     <p>{stageId===2?'「那天你什麼也沒看見，最好永遠記住這句話。」':'「我守的東西，誰也別想從這裡帶出去。」'}</p>
     <small>{stageId===2?'座右銘：活下去的人，最懂得什麼該忘記。':'座右銘：守住秘密，才能守住自己的命。'}</small>
    </div>
   </div>:<div className="mission-cinematic__ending">
    <span>{kind==='victory'?'MISSION CLEAR':kind==='defeat'?'MISSION FAILED':'MISSION WITHDRAWN'}</span>
    <strong>{kind==='victory'?'任務完成':kind==='defeat'?'這次我失敗了':'選擇撤退'}</strong>
    <i aria-hidden="true"/>
    <p>{summary??(kind==='victory'?'終於可以離開這裡了。':'我至少還記得這次發生的事。')}</p>
    <small>{kind==='victory'?'戰利品將自動整理至倉庫。':kind==='defeat'?'本次新線索已記錄，物品不會遺失。':'撤退代價與現有情報已保存。'}</small>
   </div>}
  <button type="button" className="mission-cinematic__skip" onClick={finishOnce}>{kind==='defeat'?'結束戰敗 · 返回地圖':completed?'立即返回地圖':'略過'} <span>›</span></button>
 </div>;
}
