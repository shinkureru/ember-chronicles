/* Image decoding is asynchronous and shared between hover, focus and click.
 * Cache is bounded to the three existing district images. No polling/rAF. */
const cache=new Map<string,Promise<void>>();
export function preloadTownImage(url:string):Promise<void>{
 if(typeof Image==='undefined')return Promise.resolve();
 const cached=cache.get(url);
 if(cached)return cached;
 const task=new Promise<void>(resolve=>{
  const image=new Image();
  image.decoding='async';
  let settled=false;
  const finish=()=>{
   if(settled)return;
   settled=true;
   image.onload=null;
   image.onerror=null;
   resolve();
  };
  image.onload=()=>{
   if(typeof image.decode==='function')void image.decode().then(finish,finish);
   else finish();
  };
  image.onerror=finish; // Keep original Link as fallback even on asset errors.
  image.src=url;
  if(image.complete&&image.naturalWidth>0){
   if(typeof image.decode==='function')void image.decode().then(finish,finish);
   else finish();
  }
 });
 cache.set(url,task);
 // Fixed three image URLs; keep decoded source warm for the whole SPA session.
 return task;
}
