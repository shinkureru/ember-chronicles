import {CURRENT_RELEASE} from './releaseContract';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import MissionTransition,{TRANSITION_DURATION} from '../src/features/chapter/MissionTransition';
import {createTimeoutRegistry} from '../src/hooks/timeoutRegistry';
import {makeInitialState} from '../src/game/state/initial';
import {gameReducer} from '../src/game/engine/resolve';
import {MARKET_VISUAL_TEST_OFFERS} from '../src/features/market/marketVisualTestOffers';

const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
beforeEach(()=>vi.useFakeTimers());
afterEach(()=>{vi.clearAllTimers();vi.useRealTimers();vi.unstubAllGlobals()});

describe('v0.8.56 — real combat & market lifecycle ownership',()=>{
 it('registry runs independent combat timers once, removes fired handles, and cancels pending after route exit',()=>{
  const registry=createTimeoutRegistry();
  const events:string[]=[];
  registry.schedule(()=>{
   events.push('projectile');
   registry.schedule(()=>events.push('damage-feedback'),2650);
  },510);
  const canceled=registry.schedule(()=>events.push('outdated-action'),1500);
  expect(registry.size).toBe(2);
  registry.cancel(canceled);
  expect(registry.size).toBe(1);
  vi.advanceTimersByTime(510);
  expect(events).toEqual(['projectile']);
  expect(registry.size).toBe(1);
  registry.cancelAll(); // Simulates unmount or a brand new attempt.
  vi.advanceTimersByTime(3000);
  expect(events).toEqual(['projectile']);
  expect(registry.size).toBe(0);
  registry.cancelAll(); // Idempotent React StrictMode cleanup.
 });
 it('registry keeps new stage timers isolated and handles same-tick cancellation',()=>{
  const registry=createTimeoutRegistry();
  const results:string[]=[];
  registry.schedule(()=>{
   results.push('first');
   registry.cancelAll();
  },0);
  registry.schedule(()=>results.push('stale'),0);
  vi.runAllTimers();
  expect(results).toEqual(['first']);
  expect(registry.size).toBe(0);
  registry.schedule(()=>results.push('next-stage'),0);
  vi.runAllTimers();
  expect(results).toEqual(['first','next-stage']);
 });
 it('retains all original scene and combat counters, with cancellable visual-only tasks',()=>{
  const chapter=read('src/features/chapter/ChapterPage.tsx');
  const hook=read('src/hooks/useScheduledTimeouts.ts');
  expect(chapter).toContain('useScheduledTimeouts()');
  expect(chapter).toContain('queueVisual(()=>');
  expect(chapter).toContain('cancelVisuals()');
  expect(chapter).toContain('executingRef.current=true');
  expect(chapter).toContain('if(executingRef.current||executing||s.enemyCounter)return');
  expect(chapter).not.toContain('flightTimer.current=window.setTimeout');
  expect(chapter).not.toContain('afterTimer.current=window.setTimeout');
  expect(chapter).toContain("dispatch({type:'CHOOSE',choiceId:choice.id,skillId:chosenSkill})");
  expect(chapter).toContain('DAMAGE_FEEDBACK_MS.enemyFallHold');
  expect(hook).toContain('useEffect(()=>cancelAll,[cancelAll])');
  expect(read('src/hooks/timeoutRegistry.ts')).toContain('active.delete(handle)');
  expect(read('src/app/GameContext.tsx')).toContain("ENEMY_COUNTER_HIT");
 });
 it('makes cinematic skip and automatic completion mutually exclusive, preserving manual defeat',()=>{
  const src=read('src/features/chapter/MissionTransition.tsx');
  expect(TRANSITION_DURATION).toMatchObject({entry:2500,enemy:3400,victory:3800,defeat:null,retreat:3000});
  expect(src).toContain('if(finished.current)return');
  expect(src).toContain('finished.current=true');
  expect(src).toContain('onClick={finishOnce}');
  expect(src).toContain('if(duration===null||!visible)return');
  expect(src).toContain('cancelAll()');
  expect(src).not.toContain('window.setTimeout(');
  const victory=renderToStaticMarkup(createElement(MissionTransition,
   {kind:'victory',enemyName:'守衛',onFinish:()=>{}}));
  const defeat=renderToStaticMarkup(createElement(MissionTransition,
   {kind:'defeat',enemyName:'守衛',onFinish:()=>{}}));
  expect(victory).toContain('任務完成');
  expect(defeat).toContain('結束戰敗');
 });
 it('pauses narrative timers and vendor animations when hidden and bounds thought timers to 2 slots',()=>{
  const taunt=read('src/features/chapter/EnemyTaunt.tsx');
  const thought=read('src/features/chapter/ThoughtWhisper.tsx');
  const idle=read('src/features/market/MarketIdleSpeech.tsx');
  const scene=read('src/features/market/BlackMarketSceneArt.tsx');
  for(const source of [taunt,thought,idle])expect(source).toContain('usePageVisible()');
  expect(taunt).toContain('if(!active||!pageVisible)return');
  expect(taunt).toContain('clearTimeout(timeout)');
  expect(thought).toContain('if(paused||!pageVisible||state.mode');
  expect(thought).toContain('let revealTimer:');
  expect(thought).toContain('let hideTimer:');
  expect(thought).not.toContain('timers.push(');
  expect(idle).toContain('if(!visible)return');
  expect(idle).toContain('clearInterval(timer)');
  expect(scene).toContain('useVisualEffectsEnabled()');
  expect(scene).toContain('if(!effectsEnabled||imageUrls.length<2)return');
  expect(scene).toContain('window.clearInterval(timer)');
  expect(scene).not.toContain("document.addEventListener('visibilitychange',sync)");
 });
 it('traps actual market trade dialog Tab/Escape, restores focus, while allowing preview-only selection',()=>{
  const modal=read('src/hooks/useModalFocus.ts');
  for(const keyword of ['useManagedAnimationFrame','document.activeElement',
   "event.key==='Escape'","event.key!=='Tab'",
   'resolveModalTabWrap(items.length,currentIndex,event.shiftKey)','dialog.addEventListener','previous.focus']){
   if(keyword==='dialog.addEventListener')expect(modal).not.toContain(keyword);
   else expect(modal).toContain(keyword);
  }
  expect(modal).toContain("document.addEventListener('keydown',keydown,true)");
  expect(modal).toContain("document.removeEventListener('keydown',keydown,true)");
  const market=read('src/features/market/BlackMarketPage.tsx');
  expect(market).toContain('useModalFocus<HTMLElement>(dialogOpen,closeSelected)');
  expect(market).toContain('<section ref={dialogRef} tabIndex={-1}');
  expect(market).toContain('selected&&mode&&!selected.previewRarity');
  expect(market).toContain('<GoldRaritySparks rarity={offer.previewRarity}/>');
  expect(MARKET_VISUAL_TEST_OFFERS).toHaveLength(2);
  expect(MARKET_VISUAL_TEST_OFFERS.every(x=>!x.canTrade)).toBe(true);
 });
 it('keeps async market artwork decode recoverable and canceled when a merchant changes',()=>{
  const loader=read('src/features/market/useMarketSceneLoad.ts');
  for(const keyword of ['let active=true,settled=false','window.setTimeout(fail,15_000)',
   "img.decode().then(completeOne)","setSnapshot({key,status:'error'})",
   'active=false','img.onload=null;img.onerror=null','window.clearTimeout(timeout)'])
    expect(loader).toContain(keyword);
  const s=makeInitialState('journalist');
  expect(s.economy.coins).toBe(9999);
  expect(s.chapterProgress.unlocked).toBe(1);
  expect(gameReducer(s,{type:'SELECT_STAGE',stageId:2})).toBe(s);
  expect(read('src/game/state/storage.ts')).toContain('ember-chronicles-prototype-v1');
 });
 it('retains 0.8.55 town visual fixes and release consistency',()=>{
  expect(read('src/styles/main.scss').trimEnd()).toMatch(/@import "v0855-lifecycle-performance-glow";$/);
  const overview=read('src/features/town/TownOverviewPage.tsx');
  expect(overview).toContain('preloadTownImage(townAsset(image))');
  expect(overview).toContain('preload(district.image)');
  expect(JSON.parse(read('package.json')).version).toBe(CURRENT_RELEASE);
  expect(JSON.parse(read('package-lock.json')).packages[''].version).toBe(CURRENT_RELEASE);
 });
});
