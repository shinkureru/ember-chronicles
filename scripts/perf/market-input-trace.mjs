// CDP-only diagnostics: never bundled into the production application.
import {writeFileSync} from 'node:fs';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const gold='.market-v0853-gold',purple='.market-v0853-purple';
export const audioProbeSource=`(()=>{
 const stats=window.__perfAudio={construct:[],resume:[],decode:[],fetches:0,fetchTimes:[],documentId:performance.timeOrigin};
 const wrap=(target,key,arr)=>{const old=target?.[key];if(typeof old!=='function')return;
  target[key]=function(...args){const at=performance.now();try{return old.apply(this,args)}
   finally{arr.push(performance.now()-at)}};
 };
 const C=window.AudioContext;
 if(C){wrap(C.prototype,'resume',stats.resume);wrap(C.prototype,'decodeAudioData',stats.decode);
  window.AudioContext=new Proxy(C,{construct(target,args,newTarget){
   const at=performance.now();try{return Reflect.construct(target,args,newTarget)}
   finally{stats.construct.push(performance.now()-at)}
  }});
 }
 const oldFetch=window.fetch;window.fetch=function(input,...args){
  if(String(input).includes('/audio/')){stats.fetches++;stats.fetchTimes.push(performance.now());}
  return oldFetch.call(this,input,...args);
 };
})()`;
export function summarizeTrace(events){
 const marks=events.filter(e=>e.name==='ember-perf-input-start'||e.name==='ember-perf-input-end');
 const start=marks.find(e=>e.name==='ember-perf-input-start'),end=marks.find(e=>e.name==='ember-perf-input-end');
 if(!start||!end||end.ts<=start.ts)throw new Error('Missing trace window markers');
 const threads=events.filter(e=>e.name==='thread_name'&&e.args?.name==='CrRendererMain');
 const main=threads.some(e=>e.pid===start.pid&&e.tid===start.tid);
 if(!main)throw new Error('Trace marker is not on renderer main thread');
 const groups={script:['FunctionCall','EvaluateScript','EventDispatch','RunMicrotasks','v8.callFunction'],
  style:['UpdateLayoutTree','RecalculateStyles'],layout:['Layout'],
  paint:['Paint','PrePaint'],composite:['CompositeLayers','Layerize','Commit']};
 const sum={};
 for(const [group,names] of Object.entries(groups)){
  // Union overlapping/nested intervals; groups may overlap one another.
  const intervals=events.filter(e=>e.pid===start.pid&&e.tid===start.tid&&e.ph==='X'&&names.includes(e.name)&&e.dur>0)
   .map(e=>[Math.max(start.ts,e.ts),Math.min(end.ts,e.ts+e.dur)]).filter(([a,b])=>b>a).sort((a,b)=>a[0]-b[0]);
  let total=0,last=-Infinity;
  for(const [a,b] of intervals){total+=Math.max(0,b-Math.max(a,last));last=Math.max(last,b)}
  sum[group]=Number((total/1000).toFixed(2));
 }
 return {windowMs:Number(((end.ts-start.ts)/1000).toFixed(2)),rendererMainMs:sum,events:events.length};
}
async function click(cdp,selector){
 const rect=await cdp.eval(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});if(!el)throw Error('missing target');
 el.scrollIntoView({block:'nearest',inline:'nearest'});const r=el.getBoundingClientRect();
 return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
 if(!(await cdp.eval(`Boolean(document.elementFromPoint(${rect.x},${rect.y})?.closest(${JSON.stringify(selector)}))`)))throw Error('Market target obscured '+selector);
 await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',...rect,button:'left',buttons:1,clickCount:1});
 await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',...rect,button:'left',buttons:0,clickCount:1});
 if(!(await cdp.eval(`document.querySelector(${JSON.stringify(selector)})?.getAttribute('aria-pressed')==='true'`)))throw Error('Pointer selection failed '+selector);
}
async function traceClick(cdp,name){
 const events=[];
 let finish;
 const completed=new Promise(r=>{finish=r});
 const off=cdp.listen((data)=>{
  if(data.method==='Tracing.dataCollected')data.params.value.forEach(event=>events.push(event));
  if(data.method==='Tracing.tracingComplete')finish(data.params);
 });
 try{
  await cdp.send('Tracing.start',{categories:'devtools.timeline,blink.user_timing,v8,disabled-by-default-devtools.timeline',transferMode:'ReportEvents'});
  await cdp.eval(`(()=>{const p=window.__marketProbe={frames:[],tasks:[],last:0,id:0};
    p.observer=new PerformanceObserver(l=>p.tasks.push(...l.getEntries().map(e=>e.duration)));
    p.observer.observe({entryTypes:['longtask']});
    const tick=t=>{if(p.last)p.frames.push(t-p.last);p.last=t;p.id=requestAnimationFrame(tick)};
    p.id=requestAnimationFrame(tick);return new Promise(r=>requestAnimationFrame(()=>{performance.mark('ember-perf-input-start');r(true)}))})()`);
  const before=await cdp.eval('JSON.parse(JSON.stringify(window.__perfAudio))');
  const clickAt=await cdp.eval('performance.now()');
  await click(cdp,gold);
  await wait(850);
  const sample=await cdp.eval(`(()=>{performance.mark('ember-perf-input-end');const p=window.__marketProbe;
   cancelAnimationFrame(p.id);p.observer.disconnect();return {frames:p.frames,tasks:p.tasks,activated:navigator.userActivation.hasBeenActive,
   audio:window.__perfAudio,selected:document.querySelector('.market-v0853-gold')?.getAttribute('aria-pressed')}})()`);
  await cdp.send('Tracing.end');
  let timer;try{await Promise.race([completed,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Trace completion timeout')),15000)})])}finally{clearTimeout(timer)}
  if(!sample.activated||sample.selected!=='true'||sample.frames.length<8)throw Error('Invalid trusted-input sample '+name);
  const audio=Object.fromEntries(['construct','resume','decode'].map(k=>[k,sample.audio[k].slice(before[k].length)]));
  audio.fetches=sample.audio.fetches-before.fetches;
  audio.fetchesFirst100Ms=sample.audio.fetchTimes.slice(before.fetchTimes.length).filter(t=>t-clickAt<=100).length;
  const result={name,maxFrameMs:Number(Math.max(...sample.frames).toFixed(1)),maxLongTaskMs:Number(Math.max(0,...sample.tasks).toFixed(1)),frames:sample.frames.length,audio,...summarizeTrace(events)};
  writeFileSync('perf-market-'+name+'.json',JSON.stringify({traceEvents:events}));
  console.log('MARKET TRACE '+JSON.stringify(result));
  return result;
 }finally{off()}
}
export async function marketDiagnostics(cdp,rootUrl,ready){
 const results=[];
 for(const muted of [false,true]){
  for(let i=1;i<=2;i++){
   // Each cold sample reloads the document: no pre-existing JS audio graph.
   await cdp.eval(`localStorage.setItem('ember-audio-v03',JSON.stringify({muted:${muted}}))`);
   const previous=await cdp.eval('window.__perfAudio?.documentId');
   await cdp.send('Page.navigate',{url:rootUrl+'#/black-market'});
   await cdp.send('Page.reload',{ignoreCache:true});
   const deadline=Date.now()+28000;
   let fresh=false;
   while(Date.now()<deadline){try{fresh=await cdp.eval('Boolean(window.__perfAudio && window.__perfAudio.documentId!=='+JSON.stringify(previous)+')');if(fresh)break}catch{}await wait(100)}
   if(!fresh)throw Error('Cold document reload timed out');
   await ready(cdp,gold,28000);
   // First repetition is as soon as the catalog is ready; second is settled.
   if(i===2)await wait(300);
   if(!(await cdp.eval("document.querySelector('.market-v0853-gold')?.getAttribute('aria-pressed')==='false' && window.__perfAudio?.construct.length===0")))throw Error('Cold sample was not reset');
   const prefix=(muted?'muted':'audio')+'-'+i;
   results.push(await traceClick(cdp,prefix+'-cold'));
   await click(cdp,purple);
   results.push(await traceClick(cdp,prefix+'-warm'));
  }
 }
 await cdp.eval("localStorage.removeItem('ember-audio-v03')");
 return results;
}
