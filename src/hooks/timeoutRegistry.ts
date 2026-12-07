/** Schedules multiple independent visual timeouts without leaking into a
 * subsequent route, attempt or screen. Business logic remains in the reducer. */
export interface TimeoutRegistry{
 schedule(callback:()=>void,ms:number):ReturnType<typeof setTimeout>;
 cancel(handle:ReturnType<typeof setTimeout>):void;
 cancelAll():void;
 readonly size:number;
}
export function createTimeoutRegistry():TimeoutRegistry{
 const active=new Set<ReturnType<typeof setTimeout>>();
 return {
  schedule(callback,ms){
   const handle=setTimeout(()=>{
    if(!active.delete(handle))return;
    callback();
   },Math.max(0,ms));
   active.add(handle);
   return handle;
  },
  cancel(handle){clearTimeout(handle);active.delete(handle)},
  cancelAll(){for(const handle of active)clearTimeout(handle);active.clear()},
  get size(){return active.size},
 };
}
