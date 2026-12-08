import {Archive,ChevronRight,Fingerprint,Landmark,Layers3,Store,Swords,UserRound} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useGame} from '../../app/GameContext';
import GameUtilities from '../../components/GameUtilities';
import {PROFESSIONS} from '../../game/data/professions';
import type {ProfessionId} from '../../game/types';
import {playCue} from '../../audio/sound';

const links=[
 {to:'/town',label:'城鎮設施',hint:'補給、休息與治療',Icon:Landmark},
 {to:'/warehouse',label:'物資倉庫',hint:'背包與物資整理',Icon:Archive},
 {to:'/cards',label:'卡牌牌組',hint:'技能與攻擊牌',Icon:Layers3},
 {to:'/character',label:'人物資訊',hint:'能力與裝備',Icon:UserRound},
 {to:'/black-market',label:'黑市交易',hint:'購買與販賣',Icon:Store},
] as const;

/** Battle-first hub. The original ShelterHomePage and its assets/rules are
 * retained for a future reactivation, but not mounted or imported here. */
export default function HomePage(){
 const {state,dispatch}=useGame();
 const profession=state.profession?PROFESSIONS[state.profession]:null;
 const completed=state.chapterProgress.completed.filter(id=>id===1||id===2).length;
 return <div className="mission-hub" aria-label="遊戲主畫面" data-mission-hub="true">
  <header className="mission-hub__header">
   <div><span className="eyebrow">EMBER CHRONICLES</span><h1>餘燼紀事</h1></div>
   <GameUtilities className="game-utilities--map"/>
  </header>
  {profession?<><section className="mission-hub__hero">
    <div className="mission-hub__eyebrow"><span>CHAPTER 01 / 灰燼封鎖區</span><span>{profession.name}</span></div>
    <h2>下一次行動</h2><p>整理裝備、選擇關卡，繼續追查失蹤事件。</p>
    <div className="mission-hub__progress"><span>正式關卡進度</span><strong>{completed} / 2</strong></div>
    <Link className="mission-hub__entry" data-chapter-entry="main" to="/world-map" onClick={()=>playCue('open')}>
     <Swords size={25} aria-hidden="true"/><span><strong>第一章 · 關卡挑戰</strong><small>選擇關卡與攻擊牌</small></span><ChevronRight size={19} aria-hidden="true"/>
    </Link>
   </section>
   <nav className="mission-hub__links" aria-label="遊戲功能">
    {links.map(({to,label,hint,Icon})=><Link key={to} to={to} onClick={()=>playCue('open')}>
     <Icon size={20} aria-hidden="true"/><span><strong>{label}</strong><small>{hint}</small></span><ChevronRight size={15} aria-hidden="true"/>
    </Link>)}
   </nav></>:<section className="mission-hub__profession surface-card">
    <span className="eyebrow">CHARACTER SETUP</span><h2>我曾經是誰？</h2><p>先選擇職業，即可進入第一章關卡。</p>
    <div className="mission-hub__professions">{(Object.entries(PROFESSIONS) as [ProfessionId,typeof PROFESSIONS[ProfessionId]][]).map(([id,p])=>
     <button type="button" key={id} data-profession-id={id} onClick={()=>{playCue('confirm');dispatch({type:'SELECT_PROFESSION',profession:id})}}>
      <Fingerprint size={24} aria-hidden="true"/><span><small>{p.en}</small><strong>{p.name}</strong><em>{p.tagline}</em></span><ChevronRight size={19} aria-hidden="true"/>
     </button>)}</div>
   </section>}
 </div>;
}
