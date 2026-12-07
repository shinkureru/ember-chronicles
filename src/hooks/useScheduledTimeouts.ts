import {useCallback,useEffect,useRef} from 'react';
import {createTimeoutRegistry} from './timeoutRegistry';

/** Stable timers for an individual mounted UI. It is safe in React
 * StrictMode's effect setup/cleanup replay and never dispatches game rules. */
export function useScheduledTimeouts(){
 const registry=useRef<ReturnType<typeof createTimeoutRegistry>|null>(null);
 if(registry.current===null)registry.current=createTimeoutRegistry();
 const schedule=useCallback((callback:()=>void,ms:number)=>
  registry.current!.schedule(callback,ms),[]);
 const cancel=useCallback((id:ReturnType<typeof setTimeout>)=>
  registry.current!.cancel(id),[]);
 const cancelAll=useCallback(()=>registry.current!.cancelAll(),[]);
 useEffect(()=>cancelAll,[cancelAll]);
 return {schedule,cancel,cancelAll};
}
