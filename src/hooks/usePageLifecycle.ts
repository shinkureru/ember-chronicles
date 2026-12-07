import {useCallback,useEffect,useLayoutEffect,useRef,useState,useSyncExternalStore} from 'react';
import type {RefObject} from 'react';

export type ElementSize={width:number;height:number};

const reduced=()=>typeof window!=='undefined'&&
 (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||
  window.matchMedia?.('(update: slow)').matches);
const snapshot=()=>typeof document==='undefined'||(document.visibilityState==='visible'&&!reduced());
const subscribe=(notify:()=>void)=>{
 if(typeof document==='undefined'||typeof window==='undefined')return ()=>{};
 const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const slow=window.matchMedia?.('(update: slow)');
 document.addEventListener('visibilitychange',notify);
 window.addEventListener('focus',notify);
 window.addEventListener('blur',notify);
 motion?.addEventListener?.('change',notify);
 slow?.addEventListener?.('change',notify);
 return ()=>{
  document.removeEventListener('visibilitychange',notify);
  window.removeEventListener('focus',notify);
  window.removeEventListener('blur',notify);
  motion?.removeEventListener?.('change',notify);
  slow?.removeEventListener?.('change',notify);
 };
};
/** A single shared external-state subscription: no interval, no render loop.
 * User/system motion preferences and tab visibility decide if cosmetics run.
 */
export const useVisualEffectsEnabled=()=>useSyncExternalStore(subscribe,snapshot,()=>false);
const subscribeVisibility=(notify:()=>void)=>{
 if(typeof document==='undefined')return ()=>{};
 document.addEventListener('visibilitychange',notify);
 return ()=>document.removeEventListener('visibilitychange',notify);
};
export const usePageVisible=()=>useSyncExternalStore(subscribeVisibility,
 ()=>typeof document==='undefined'||document.visibilityState==='visible',()=>true);

/** One pending navigation timer per mounted screen. It cancels on unmount,
 * and finishes immediately when the tab is hidden to avoid stale transitions.
 */
export function useManagedTransitionTimer(){
 const pending=useRef<{id:ReturnType<typeof setTimeout>;complete:()=>void}|null>(null);
 const cancel=useCallback(()=>{
  if(pending.current){clearTimeout(pending.current.id);pending.current=null;}
 },[]);
 const finish=useCallback(()=>{
  const current=pending.current;
  if(!current)return;
  cancel();
  current.complete();
 },[cancel]);
 const schedule=useCallback((complete:()=>void,ms:number)=>{
  cancel();
  const id=setTimeout(finish,Math.max(0,ms));
  pending.current={id,complete};
 },[cancel,finish]);
 useEffect(()=>{
  const background=()=>{if(document.visibilityState==='hidden')finish()};
  document.addEventListener('visibilitychange',background);
  return ()=>{document.removeEventListener('visibilitychange',background);cancel()};
 },[finish,cancel]);
 return {schedule,cancel,finish};
}

/** Tracks one-frame focus/layout effects and cancels queued work on unmount. */
export function useManagedAnimationFrame(){
 const frames=useRef(new Set<number>());
 const schedule=useCallback((callback:FrameRequestCallback)=>{
  const id=requestAnimationFrame(time=>{frames.current.delete(id);callback(time)});
  frames.current.add(id);
  return id;
 },[]);
 useEffect(()=>()=>{for(const id of frames.current)cancelAnimationFrame(id);frames.current.clear()},[]);
 return schedule;
}

/** Measure before paint, then react to dimension changes without polling.
 * Projects client size into the ONE coordinate system used by art and hits.
 * The callback must be stable (module-scoped or useCallback).
 */
export function useMeasuredStage<T extends HTMLElement>(
 project:(width:number,height:number)=>ElementSize|null,tolerance=.5
):{host:RefObject<T|null>;dimensions:ElementSize|null}{
 const host=useRef<T|null>(null);
 const [dimensions,setDimensions]=useState<ElementSize|null>(null);
 useLayoutEffect(()=>{
  const node=host.current;
  if(!node)return;
  const measure=()=>{
   const next=project(node.clientWidth,node.clientHeight);
   if(!next)return;
   setDimensions(old=>old&&Math.abs(old.width-next.width)<tolerance&&
    Math.abs(old.height-next.height)<tolerance?old:next);
  };
  measure();
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(measure):null;
  observer?.observe(node);
  window.addEventListener('resize',measure);
  return ()=>{observer?.disconnect();window.removeEventListener('resize',measure)};
 },[project,tolerance]);
 return {host,dimensions};
}
