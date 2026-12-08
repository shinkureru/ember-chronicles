import {useEffect,useRef,useState,type MouseEvent} from 'react';
import {useManagedTransitionTimer,useVisualEffectsEnabled} from '../../hooks/usePageLifecycle';
import {preloadTownImage} from './preloadTownImage';
import {useLocation} from 'react-router-dom';
import {ChevronRight,Home,MapPinned,Route} from 'lucide-react';
import {Link,useNavigate} from 'react-router-dom';
import {useGame} from '../../app/GameContext';
import {worldClock} from '../../game/engine/rules';
import {taipeiDate} from '../../game/engine/taipeiClock';
import {CITY_OVERVIEW_IMAGE,TOWN_DISTRICTS,townAsset,type TownDistrict,type TownDistrictId} from './townDistricts';
import {TOWN_INK_EXIT_MS} from './townInkTransition';

/** Keep the original atlas stationary. A single ink veil bridges routes. */
export default function TownOverviewPage(){
 const {state}=useGame();
 const navigate=useNavigate();
 const location=useLocation();
 const fromDistrict=(location.state as {fromDistrict?:TownDistrictId}|null)?.fromDistrict;
 const arrivingFromDistrict=!!fromDistrict&&TOWN_DISTRICTS.some(d=>d.id===fromDistrict);
 const [selected,setSelected]=useState<TownDistrictId|null>(null);
 const requested=useRef(false);
 const effectsEnabled=useVisualEffectsEnabled();
 const {schedule,finish}=useManagedTransitionTimer();
 useEffect(()=>{if(!effectsEnabled)finish()},[effectsEnabled,finish]);
 const preload=(image:string)=>{void preloadTownImage(townAsset(image))};
 const openDistrict=(event:MouseEvent<HTMLAnchorElement>,district:TownDistrict)=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  if(requested.current){event.preventDefault();return}
  if(!effectsEnabled)return;
  event.preventDefault();
  requested.current=true;
  setSelected(district.id);
  // Start decode but never add a cosmetic wait for a slow or missing image.
  preload(district.image);
  schedule(()=>navigate('/town/'+district.id,{state:{townInkArrival:true}}),TOWN_INK_EXIT_MS);
 };
 return <div className={'city-overview-page city-overview-page--v0847 city-overview-page--v0852 viewport-page'+' town-ink-overview'+(effectsEnabled?'':' is-visual-paused')}
  aria-label="城鎮設施總覽" data-town-overview-version="0.8.69" data-ink-phase={selected?'exit':'arrival'} data-ink-direction={arrivingFromDistrict?'back':'forward'}>
  <header className="city-overview-heading">
   <div><span className="eyebrow">EMBER CHRONICLES / CITY DISTRICTS</span><h1>城鎮設施</h1></div>
   <Link to="/" className="city-overview-home" aria-label="返回主畫面"><Home size={16}/><span>主畫面</span></Link>
  </header>
  <div className="city-overview-subhead">
   <span><MapPinned size={13}/> 選擇街區</span>
   <span>台北 {taipeiDate(state.world.day)} · {worldClock(state.world.minute)}</span>
  </div>
  <section className="city-overview-art" aria-label="城鎮三個區域入口"
   aria-busy={selected!==null} data-selected-district={selected??undefined}>
   {TOWN_DISTRICTS.map((d,index)=>
    <Link key={d.id} to={'/town/'+d.id}
      className={'city-overview-zone city-overview-zone--'+d.lighting+(selected===d.id?' is-ink-selected':'')}
      aria-label={'前往'+d.title+'：'+d.facilityNames.join('、')} data-town-district={d.id}
      onClick={event=>openDistrict(event,d)} onPointerEnter={()=>preload(d.image)} onFocus={()=>preload(d.image)}
      style={{top:(index*100/3)+'%'}}>
     <span className="city-overview-zone__composite" aria-hidden="true"
      style={{backgroundImage:'url("'+townAsset(CITY_OVERVIEW_IMAGE)+'")',
       backgroundPosition:'center '+(index*50)+'%'}}/>
     <span className={'city-overview-zone__lights city-overview-zone__lights--'+d.lighting} aria-hidden="true"/>
     <span className="city-overview-zone__blur" aria-hidden="true"/>
     <div className="city-overview-glass">
      <span className="city-overview-glass__number">{d.number} / {d.english}</span>
      <strong>{d.title}</strong>
      <span className="city-overview-glass__action">進入街區 <ChevronRight size={14} aria-hidden="true"/></span>
     </div>
    </Link>
   )}
   <span className="town-ink-veil" aria-hidden="true"/>
  </section>
  <footer className="city-overview-footer">
   <span><Route size={13} aria-hidden="true"/> 三個街區 · 八處既有設施</span>
   <Link to="/town/classic">暫用舊版設施功能 <ChevronRight size={13}/></Link>
  </footer>
 </div>;
}
