import {useEffect,useState} from 'react';
import {usePageVisible} from '../../hooks/usePageLifecycle';
export interface FrameSample {fps:number;p95Ms:number;maxMs:number;longTasks:number|null;maxLongTaskMs:number|null;frames:number}
export function summarizeFrames(frames:readonly number[],tasks:readonly number[]|null):FrameSample|null{
 if(!frames.length)return null;
 const sorted=[...frames].sort((a,b)=>a-b),total=frames.reduce((a,b)=>a+b,0);
 if(total<=0)return null;
 return {fps:Math.round(frames.length*1000/total),p95Ms:Math.round(sorted[Math.ceil(sorted.length*.95)-1]!*10)/10,maxMs:Math.round(sorted.at(-1)!*10)/10,
  longTasks:tasks?.length??null,maxLongTaskMs:tasks===null?null:Math.round(Math.max(0,...tasks)*10)/10,frames:frames.length};
}
/** Opt-in, visible-tab only, bounded 1s windows. Cleanup on off/hide/unmount. */
export function useDevFrameMonitor(enabled:boolean){
 const visible=usePageVisible();
 const [sample,setSample]=useState<FrameSample|null>(null);
 useEffect(()=>{
  setSample(null);
  if(!enabled||!visible)return;
  let active=true,id=0,previous:number|null=null,elapsed=0;
  let frames:number[]=[],tasks:number[]|null=null;
  let observer:PerformanceObserver|null=null;
  try{
   if(typeof PerformanceObserver!=='undefined'&&PerformanceObserver.supportedEntryTypes?.includes('longtask')){
    tasks=[];observer=new PerformanceObserver(list=>{if(active&&tasks)for(const e of list.getEntries())if(tasks.length<240)tasks.push(e.duration)});
    observer.observe({entryTypes:['longtask']});
   }
  }catch{observer?.disconnect();observer=null;tasks=null}
  const tick=(t:number)=>{
   if(!active)return;
   if(previous!==null){const delta=t-previous;elapsed+=delta;if(delta>0&&frames.length<240)frames.push(delta)}
   previous=t;
   if(elapsed>=1000){setSample(summarizeFrames(frames,tasks));frames=[];if(tasks)tasks=[];elapsed=0}
   id=requestAnimationFrame(tick);
  };
  id=requestAnimationFrame(tick);
  return()=>{active=false;cancelAnimationFrame(id);observer?.disconnect()};
 },[enabled,visible]);
 return enabled&&visible?sample:null;
}
