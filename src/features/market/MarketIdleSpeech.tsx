import {memo,useEffect,useState} from 'react';
import {usePageVisible} from '../../hooks/usePageLifecycle';
import type {MarketVendor} from '../../game/data/marketVendors';
import {getMarketIdleLine,MARKET_IDLE_INTERVAL_MS} from './marketIdleLines';

/** Key this component by vendor.id: changing shifts remounts its own timer.
 * Hidden tabs pause rotation, so stale background intervals don't accumulate.
 */
function MarketIdleSpeech({vendor}:{vendor:MarketVendor}){
 const [index,setIndex]=useState(0);
 const visible=usePageVisible();
 useEffect(()=>{
  if(!visible)return;
  const timer=setInterval(()=>setIndex(previous=>(previous+1)%10),MARKET_IDLE_INTERVAL_MS);
  return ()=>clearInterval(timer);
 },[vendor.id,visible]);
 return <span className="market-v0825__speech-text" key={index}>{getMarketIdleLine(vendor,index)}</span>;
}
export default memo(MarketIdleSpeech);
