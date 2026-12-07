/* Maintain up to three original decoded district images during the SPA
 * lifetime. Hover/focus/tap share a single request; never duplicate decode
 * on repeated hover. No RAF, interval, or external asset URLs. */
type Entry={image:HTMLImageElement;ready:Promise<void>};
const cache=new Map<string,Entry>();
const MAX_CACHED_TOWN_IMAGES=3;
const IMAGE_READY_TIMEOUT_MS=1800;

export function preloadTownImage(url:string):Promise<void>{
 if(typeof Image==='undefined')return Promise.resolve();
 const cached=cache.get(url);
 if(cached)return cached.ready;
 const image=new Image();
 image.decoding='async';
 let finishTimer:ReturnType<typeof setTimeout>|null=null;
 const ready=new Promise<void>(resolve=>{
  let settled=false;
  const finish=()=>{
   if(settled)return;
   settled=true;
   if(finishTimer!==null)clearTimeout(finishTimer);
   image.onload=null;
   image.onerror=null;
   resolve(); // A missing image should not trap the user on the overview.
  };
  image.onload=()=>{
   if(typeof image.decode==='function')void image.decode().then(finish,finish);
   else finish();
  };
  image.onerror=finish;
  finishTimer=setTimeout(finish,IMAGE_READY_TIMEOUT_MS);
  image.src=url;
  if(image.complete&&image.naturalWidth>0){
   if(typeof image.decode==='function')void image.decode().then(finish,finish);
   else finish();
  }
 });
 // Retain the Image object so the browser can reuse its decoded bitmap.
 if(cache.size>=MAX_CACHED_TOWN_IMAGES){
  const oldest=cache.keys().next().value;
  if(oldest!==undefined)cache.delete(oldest);
 }
 cache.set(url,{image,ready});
 return ready;
}
