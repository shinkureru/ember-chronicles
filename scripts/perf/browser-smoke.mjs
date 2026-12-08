#!/usr/bin/env node
/* v0.8.58: real production-build Chromium performance smoke.
 * Runs entirely in CI with stock Chrome, Node 22 WebSocket/CDP and esbuild
 * (already a Vite dependency). No runtime instrumentation ships to players.
 * Headless software rendering is NOT iPhone GPU performance. */
import {spawn,execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdtempSync,rmSync,readdirSync,statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
import {build} from 'esbuild';
import {subscriptionSmoke} from './subscription-smoke.mjs';
import {devToolsSmoke} from './dev-tools-smoke.mjs';
import {playerJourney} from './player-journey.mjs';
import {combatJourney} from './combat-journey.mjs';
import {combatResponsive} from './combat-responsive.mjs';
import {combatEdgeJourney} from './combat-edge-journey.mjs';
import {missionHubJourney} from './mission-hub-journey.mjs';
import {townInkJourney} from './town-ink-journey.mjs';
import {audioProbeSource,marketDiagnostics} from './market-input-trace.mjs';

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitFor(check,ms=15000,label='condition'){
 const until=Date.now()+ms;
 while(Date.now()<until){
  try{const result=await check();if(result)return result}catch{/* retry */}
  await sleep(125);
 }
 throw new Error('Timeout waiting for '+label);
}
const packageName=process.env.GITHUB_REPOSITORY?.split('/')[1];
const base=process.env.GITHUB_ACTIONS==='true'&&packageName?'/'+packageName+'/':'/';
const origin='http://127.0.0.1:4173';
const rootUrl=origin+base;
const collectedErrors=[];
let preview,chrome,socket,profile;
class CDP{
 constructor(websocket){
  this.ws=websocket;this.id=0;this.pending=new Map();this.listeners=new Set();
  websocket.addEventListener('message',event=>{
   const data=JSON.parse(String(event.data));
   for(const listener of this.listeners)listener(data);
   if(data.id){
    const pending=this.pending.get(data.id);
    if(!pending)return;
    this.pending.delete(data.id);
    if(data.error)pending.reject(new Error(data.error.message));
    else pending.resolve(data.result??{});
   }else if(data.method==='Runtime.exceptionThrown'){
    const description=data.params?.exceptionDetails?.exception?.description??'unknown exception';
    collectedErrors.push(String(description).slice(0,500));
   }
  });
 }
 listen(listener){this.listeners.add(listener);return ()=>this.listeners.delete(listener)}
 send(method,params={}){
  return new Promise((resolve,reject)=>{
   const id=++this.id;
   this.pending.set(id,{resolve,reject});
   this.ws.send(JSON.stringify({id,method,params}));
  });
 }
 async eval(expression){
  const result=await this.send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(result.exceptionDetails)throw new Error(result.exceptionDetails.text+' '+(result.exceptionDetails.exception?.description??''));
  return result.result?.value;
 }
}
function findChrome(){
 if(process.env.CHROME_BIN)return process.env.CHROME_BIN;
 for(const name of ['google-chrome','google-chrome-stable','chromium','chromium-browser']){
  try{return execFileSync('which',[name],{encoding:'utf8'}).trim()}catch{/* try next */}
 }
 throw new Error('No Chrome/Chromium available: browser-performance check cannot be skipped');
}
async function seedStates(){
 const source=[
  "import {makeInitialState} from './src/game/state/initial.ts';",
  "import {gameReducer} from './src/game/engine/resolve.ts';",
  "const home=makeInitialState('journalist');",
  "home.onboarding.phase='complete';home.onboarding.shelter='warehouse';",
  "const chapter=gameReducer(home,{type:'START_ATTEMPT'});",
  "chapter.sceneId='confrontation';",
  "const combat=[1,2].map(stage=>{let s=structuredClone(home);s.chapterProgress={completed:stage===2?[1]:[],unlocked:stage};s=gameReducer(s,{type:'SELECT_STAGE',stageId:stage});s=gameReducer(s,{type:'PREPARE_ATTACK_CARD',cardId:'pen_thrust'});s=gameReducer(s,{type:'START_ATTEMPT'});s.sceneId='confrontation';s.rngSeed=stage===1?0:1;s.hand=['pressure'];s.drawPile=s.activeDeck.filter(id=>id!=='pressure');s.discardPile=[];let expected=gameReducer(s,{type:'CHOOSE',choiceId:'attack_pen_thrust',skillId:'pressure'});if(!expected.enemyCounter||expected.enemyCounter.hit!==(stage===2))throw Error('Combat fixture must cover miss and hit');for(const type of ['ENEMY_COUNTER_WINDUP','ENEMY_COUNTER_THROW','ENEMY_COUNTER_HIT','ENEMY_COUNTER_FINISH'])expected=gameReducer(expected,{type});return {state:s,expected}});",
    "const edge=(stage,profession,card,health,enemyHP,kind)=>{let s=makeInitialState(profession);if(kind==='profile'){const item=card==='camera_swing'?'camera':card==='flashlight_strike'?'flashlight':'hook';s.warehouse[item]=Math.max(1,s.warehouse[item]??0);}s.onboarding.phase='complete';s.onboarding.shelter='warehouse';s.chapterProgress={completed:stage===2?[1]:[],unlocked:stage};s=gameReducer(s,{type:'SELECT_STAGE',stageId:stage});s=gameReducer(s,{type:'PREPARE_ATTACK_CARD',cardId:card});s=gameReducer(s,{type:'START_ATTEMPT'});s.sceneId='confrontation';s.player.health=health;if(enemyHP!==null)s.enemy.health=enemyHP;s.hand=[];s.drawPile=[...s.activeDeck];s.discardPile=[];for(let seed=0;seed<256;seed++){const state={...s,rngSeed:kind==='miss'?Math.imul(seed,2654435761)>>>0:seed};let expected=gameReducer(state,{type:'CHOOSE',choiceId:'attack_'+card,skillId:null});const damage=state.enemy.health-expected.enemy.health;if(kind==='miss'?damage!==0:damage<=0)continue;if(kind==='win'&&expected.sceneId!=='loot')continue;if(kind!=='win'&&!expected.enemyCounter)continue;if(kind==='fatal'&&!expected.enemyCounter.hit)continue;for(const type of ['ENEMY_COUNTER_WINDUP','ENEMY_COUNTER_THROW','ENEMY_COUNTER_HIT','ENEMY_COUNTER_FINISH'])expected=gameReducer(expected,{type});if(kind==='fatal'&&expected.outcome!=='defeat')continue;if(kind==='heavy'&&(damage<8||expected.mode!=='adventure'))continue;if(kind==='miss'&&expected.mode!=='adventure')continue;return {state,expected,damage,kind,card}}throw Error('No edge combat fixture '+kind)};",
  "const combatEdges=[edge(1,'courier','wrench_hit',10,null,'heavy'),edge(2,'courier','wrench_hit',10,null,'heavy'),edge(1,'courier','wrench_hit',10,10,'win'),edge(2,'journalist','pen_thrust',2,null,'fatal'),edge(1,'journalist','camera_swing',10,null,'profile'),edge(1,'courier','flashlight_strike',10,null,'profile'),edge(1,'infiltrator','hook_snap',10,null,'profile'),edge(1,'journalist','pen_thrust',10,null,'miss')];",
  "export const perfSeeds={home,chapter,combat,combatEdges,fresh:makeInitialState()};",
 ].join('\n');
 const output=await build({stdin:{contents:source,resolveDir:process.cwd(),sourcefile:'perf-seed.ts',loader:'ts'},
  bundle:true,platform:'node',format:'esm',target:'node22',write:false,logLevel:'silent'});
 const moduleUrl='data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].text).toString('base64');
 return (await import(moduleUrl)).perfSeeds;
}
function buildSizes(){
 const distRoot=resolve('dist');
 const files=[];
 const visit=(dir,prefix='')=>{
  for(const entry of readdirSync(dir)){
   const file=join(dir,entry),name=prefix+entry,stat=statSync(file);
   if(stat.isDirectory())visit(file,name+'/');
   else files.push({name,bytes:stat.size});
  }
 };
 visit(distRoot);
 for(const file of files.filter(f=>f.name.endsWith('.js'))){
  const js=readFileSync(join(distRoot,file.name),'utf8');
  if(js.includes('ember-dev-sandbox-v0864')||js.includes('Invalid sandbox config')||js.includes('Unsupported sandbox action'))throw Error('DEV tools leaked into production: '+file.name);
 }
 const total=ext=>files.filter(f=>f.name.endsWith(ext)).reduce((n,f)=>n+f.bytes,0);
 const gzipBytes=ext=>files.filter(f=>f.name.endsWith(ext)).reduce(
  (n,f)=>n+gzipSync(readFileSync(join(distRoot,f.name))).length,0);
 return {javascriptBytes:total('.js'),javascriptGzipBytes:gzipBytes('.js'),
  cssBytes:total('.css'),cssGzipBytes:gzipBytes('.css'),
  imageBytes:files.filter(x=>/\.(webp|png|svg|jpg)$/.test(x.name)).reduce((n,x)=>n+x.bytes,0)};
}
async function pageReady(cdp,query,timeout=25000){
 return waitFor(()=>cdp.eval('Boolean(document.querySelector('+JSON.stringify(query)+'))'),timeout,query);
}
async function setViewport(cdp,mobile){
 await cdp.send('Emulation.setDeviceMetricsOverride',mobile?
  {width:390,height:844,deviceScaleFactor:3,mobile:true}:
  {width:1366,height:900,deviceScaleFactor:1,mobile:false});
}
async function performanceCounters(cdp){
 const response=await cdp.send('Performance.getMetrics');
 return Object.fromEntries((response.metrics??[]).map(m=>[m.name,m.value]));
}
function percentile(values,ratio){
 if(!values.length)return 0;
 const sorted=[...values].sort((a,b)=>a-b);
 return Number(sorted[Math.min(sorted.length-1,Math.ceil(sorted.length*ratio)-1)].toFixed(1));
}
/* Genuine rAF sampling and PerformanceObserver long tasks inside Chromium;
 * never estimate FPS from a Vitest/unit-test run. */
async function sample(cdp,name,action,duration=2300){
 const start=await performanceCounters(cdp);
 const js=[
  '(async()=>{',
  'const frames=[];const tasks=[];let previous=0;let alive=true;let frameId=0;',
  'let observer=null;',
  'try{observer=new PerformanceObserver(l=>{for(const e of l.getEntries())tasks.push(e.duration)});',
  "observer.observe({entryTypes:['longtask']})}catch{}",
  'const tick=t=>{if(previous)frames.push(t-previous);previous=t;if(alive)frameId=requestAnimationFrame(tick)};',
  'frameId=requestAnimationFrame(tick);',
  // Record a rendered frame before the user input; no first-click jank is omitted.
  'await new Promise(resolve=>requestAnimationFrame(resolve));',
  action+';',
  'await new Promise(resolve=>setTimeout(resolve,'+duration+'));',
  'alive=false;cancelAnimationFrame(frameId);observer?.disconnect();',
  'return {frames,tasks,route:location.hash,visible:document.visibilityState,',
  'gameWidth:Math.round(document.querySelector(".game-frame")?.getBoundingClientRect().width||0)};',
  '})()'
 ].join('\n');
 const data=await cdp.eval(js);
 const after=await performanceCounters(cdp);
 const metrics={
  name,route:data.route,durationMs:duration,viewportWidth:data.gameWidth,
  frames:data.frames.length,medianFrameMs:percentile(data.frames,.5),
  p95FrameMs:percentile(data.frames,.95),
  maxFrameMs:Number(Math.max(0,...data.frames).toFixed(1)),
  framesOver50Ms:data.frames.filter(n=>n>50).length,
  slowFrameRatio:Number((data.frames.filter(n=>n>66.7).length/Math.max(1,data.frames.length)).toFixed(3)),
  longTasks:data.tasks.length,maxLongTaskMs:Number(Math.max(0,...data.tasks).toFixed(1)),
  taskDurationMs:Number(((after.TaskDuration??0)-(start.TaskDuration??0))*1000).toFixed(1),
  layouts:Math.max(0,Math.round((after.LayoutCount??0)-(start.LayoutCount??0))),
  styleRecalculations:Math.max(0,Math.round((after.RecalcStyleCount??0)-(start.RecalcStyleCount??0))),
 };
 console.log('BROWSER PERF '+JSON.stringify(metrics));
 // Hard budget on repeated gold selection; initial WebAudio/SVG warm-up is
 // tracked separately, not allowed to conceal persistent selection jank.
 const repeatedGold=name==='iphone-market-gold-reselect';
 if(metrics.frames<8||metrics.p95FrameMs>170||metrics.slowFrameRatio>.50||
   metrics.maxFrameMs>(repeatedGold?100:350)||
   metrics.maxLongTaskMs>(repeatedGold?120:400))
  throw Object.assign(new Error('Severe browser-frame regression: '+name+' '+JSON.stringify(metrics)),{metrics});
 return metrics;
}
async function main(){
 const seeds=await seedStates();
 const bytes=buildSizes();
 console.log('PRODUCTION TRANSFER '+JSON.stringify(bytes));
 if(bytes.javascriptGzipBytes>1_500_000||bytes.cssGzipBytes>450_000)
  throw new Error('Compressed JS/CSS bundle exceeded generous initial safety budget');
 preview=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],
  {stdio:'ignore'});
 await waitFor(async()=>{const r=await fetch(rootUrl);return r.ok},15000,'Vite preview at '+rootUrl);
 profile=mkdtempSync(join(tmpdir(),'ember-perf-'));
 chrome=spawn(findChrome(),['--headless=new','--no-sandbox','--no-first-run',
  '--disable-dev-shm-usage','--disable-extensions','--remote-debugging-port=0',
  '--user-data-dir='+profile,'--window-size=1366,900','about:blank'],{stdio:'ignore'});
 const portFile=join(profile,'DevToolsActivePort');
 const port=Number((await waitFor(()=>{
  try{return readFileSync(portFile,'utf8').split('\n')[0]}catch{return null}
 },16000,'Chrome debugger port')));
 const pages=await waitFor(async()=>{
  const r=await fetch('http://127.0.0.1:'+port+'/json/list');
  const list=await r.json();
  const page=list.find(item=>item.type==='page'&&item.webSocketDebuggerUrl);
  return page?[page]:null;
 },16000,'Chrome CDP page');
 socket=new WebSocket(pages[0].webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{
  socket.addEventListener('open',resolve,{once:true});
  socket.addEventListener('error',reject,{once:true});
 });
 const cdp=new CDP(socket);
 await cdp.send('Page.enable');
 await cdp.send('Runtime.enable');
 await cdp.send('Performance.enable');
 const injected=[
  'try{',
  'if(location.origin==='+JSON.stringify(origin)+'&&!sessionStorage.getItem("ember-perf-seeded")){',
  'localStorage.setItem("ember-chronicles-prototype-v1",'+JSON.stringify(JSON.stringify(seeds.home))+');',
  'sessionStorage.setItem("ember-perf-seeded","yes");',
  '}}catch(error){console.error("Performance seed",error)}',
 ].join('\n');
 await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:injected});
 await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:audioProbeSource});
 await setViewport(cdp,true);
 await cdp.send('Page.navigate',{url:rootUrl+'#/town'});
 await pageReady(cdp,'[data-town-district="steam-street"]');
 const report={version:JSON.parse(readFileSync('package.json','utf8')).version,
  environment:'GitHub Actions headless Chromium / 390x844 DPR3 and 1366x900; software GPU',
  bundles:bytes,samples:[]};
 report.samples.push(await sample(cdp,'iphone-overview-idle','void 0',1600));
 report.samples.push(await sample(cdp,'iphone-district-open',
  'document.querySelector("[data-town-district=steam-street]").click()',3100));
 if(!(await cdp.eval('location.hash.includes("/town/steam-street")')))
  throw new Error('District animation failed to navigate');
 await pageReady(cdp,'[data-town-facility]');
 report.samples.push(await sample(cdp,'iphone-district-idle','void 0',1600));
 report.samples.push(await sample(cdp,'iphone-district-return',
  'document.querySelector(".city-district-back").click()',2000));
 if(!(await cdp.eval('location.hash.endsWith("/town")')))
  throw new Error('Town return animation failed to navigate');
 await cdp.eval('location.hash="#/black-market"');
 await pageReady(cdp,'.market-v081__catalog',28000);
 // Preserve the original hard budget even if it fails, but continue collecting
 // independent diagnostics and battle evidence on the same run.
 const budgetFailures=[];
 try{
  report.samples.push(await sample(cdp,'iphone-market-selected',
   'document.querySelector(".market-v0853-gold")?.click()',1800));
 }catch(error){
  if(error.metrics?.name!=='iphone-market-selected')throw error;
  report.samples.push(error.metrics);
  budgetFailures.push(error.message);
  report.budgetFailures=budgetFailures;
  writeFileSync('perf-report.json',JSON.stringify(report,null,2)+'\n');
  console.error('MARKET COLD BUDGET FAILED (remaining diagnostics continue): '+error.message);
 }
 // Compare the first cold selection with a second warmed real selection.
 // This separates first-use media/paint initialization from repeated jank.
 await cdp.eval('document.querySelector(".market-v0853-purple")?.click()');
 report.samples.push(await sample(cdp,'iphone-market-gold-reselect',
  'document.querySelector(".market-v0853-gold")?.click()',1800));
 report.marketDiagnostics=await marketDiagnostics(cdp,rootUrl,pageReady);
 writeFileSync('perf-report.json',JSON.stringify(report,null,2)+'\n');
 await setViewport(cdp,false);
 await cdp.eval('location.hash="#/town"');
 await pageReady(cdp,'[data-town-district]');
 report.samples.push(await sample(cdp,'desktop-locked-iphone-overview','void 0',1800));
 await cdp.eval('location.hash="#/dev"');
 await waitFor(()=>cdp.eval("document.querySelector('h2')?.textContent==='找不到這個頁面'"),10000,'production DEV route denied');
 report.productionDevRouteDenied=true;
 await cdp.eval('localStorage.setItem("ember-chronicles-prototype-v1",'+
  JSON.stringify(JSON.stringify(seeds.chapter))+');location.hash="#/chapter";location.reload()');
 await pageReady(cdp,'.chapter-live',20000);
 report.samples.push(await sample(cdp,'desktop-mission-scene','void 0',2000));
 if(report.samples.find(x=>x.name==='desktop-locked-iphone-overview')?.viewportWidth!==390)
  throw new Error('Desktop no longer uses 390px iPhone frame');
 await setViewport(cdp,true);
 await cdp.eval('localStorage.setItem("ember-chronicles-prototype-v1",'+JSON.stringify(JSON.stringify(seeds.home))+');location.hash="#/town";location.reload()');
 await pageReady(cdp,'.town-ink-overview',28000);
 report.townInk=await townInkJourney(cdp,pageReady,waitFor);
 report.playerJourney=await playerJourney(cdp,rootUrl,seeds,pageReady,waitFor);
 report.combatJourney=await combatJourney(cdp,seeds.combat,pageReady,waitFor,sample);
 report.combatResponsive=await combatResponsive(cdp);
 report.combatEdges=await combatEdgeJourney(cdp,seeds.combatEdges,pageReady,waitFor,sample);
 writeFileSync('perf-report.json',JSON.stringify(report,null,2)+'\n');
 report.missionHub=await missionHubJourney(cdp,seeds,pageReady,waitFor,sample);
 report.reactSubscriptions=await subscriptionSmoke(cdp);
 report.devTools=await devToolsSmoke(cdp);
 if(collectedErrors.length)throw new Error('Browser runtime exceptions: '+JSON.stringify(collectedErrors));
 writeFileSync('perf-report.json',JSON.stringify(report,null,2)+'\n');
 if(budgetFailures.length)throw Error(budgetFailures.join('\n'));
 console.log('BROWSER PERFORMANCE PASSED: '+report.samples.length+' real browser samples, 0 JS exceptions');
}
try{await main()}catch(error){console.error('BROWSER PERFORMANCE FAILED',error);process.exitCode=1}
finally{
 try{socket?.close()}catch{}
 try{chrome?.kill('SIGTERM')}catch{}
 try{preview?.kill('SIGTERM')}catch{}
 if(profile)try{rmSync(profile,{recursive:true,force:true})}catch{}
}
