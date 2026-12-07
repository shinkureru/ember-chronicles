import {CURRENT_RELEASE} from './releaseContract';
import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter,Route,Routes} from 'react-router-dom';
import {GameProvider} from '../src/app/GameContext';
import {makeInitialState} from '../src/game/state/initial';
import {gameReducer} from '../src/game/engine/resolve';
import {isClockOnlyUpdate} from '../src/app/clockOnlyUpdate';
import SceneArtwork from '../src/features/chapter/SceneArtwork';
import AlleySceneArtwork from '../src/features/chapter/AlleySceneArtwork';
import EnemyPresence from '../src/features/chapter/EnemyPresence';
import MarketPortrait from '../src/features/market/MarketPortrait';
import MarketIdleSpeech from '../src/features/market/MarketIdleSpeech';
import BlackMarketSceneArt from '../src/features/market/BlackMarketSceneArt';
import {MARKET_VENDORS} from '../src/game/data/marketVendors';
import TownDistrictPage from '../src/features/town/TownDistrictPage';

const read=(path:string)=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

describe('v0.8.58 — immutable clock save guard, stable visual rendering and browser performance CI',()=>{
 it('skips only a pure real-Taipei minute tick, not the original game save or real economy/health/weather mutations',()=>{
  const initial=makeInitialState('journalist');
  const tick=gameReducer(initial,{type:'WORLD_CLOCK_SYNC',nowMs:Date.parse('2026-10-07T00:01:00Z')});
  expect(tick).not.toBe(initial);
  expect(isClockOnlyUpdate(initial,tick)).toBe(true);
  expect(isClockOnlyUpdate(tick,tick)).toBe(false);
  expect(isClockOnlyUpdate(initial,initial)).toBe(false);
  expect(isClockOnlyUpdate(initial,{...tick,player:{...tick.player,health:7}})).toBe(false);
  expect(isClockOnlyUpdate(initial,{...tick,economy:{...tick.economy,coins:1234}})).toBe(false);
  expect(isClockOnlyUpdate(initial,{...tick,world:{...tick.world,weather:'rain'}})).toBe(false);
  expect(isClockOnlyUpdate(initial,{...tick,world:{...tick.world,clockBasis:undefined}})).toBe(false);
  expect(isClockOnlyUpdate(initial,{...tick,flags:[...tick.flags,'mission']})).toBe(false);
  const ctx=read('src/app/GameContext.tsx');
  expect(ctx).toContain('isClockOnlyUpdate(previous,state)');
  expect(ctx).toContain('if(!previous||!isClockOnlyUpdate(previous,state))saveGame(state)');
  expect(ctx).toContain('lastObserved.current=state');
  expect(ctx).toContain('window.setInterval(refresh,REALTIME_CLOCK_REFRESH_MS)');
  expect(read('src/game/state/storage.ts')).toContain('localStorage.setItem(KEY,JSON.stringify(s))');
 });
 it('memoizes the actual static art, portraits and merchant loops without freezing their own state',()=>{
  for(const component of [SceneArtwork,AlleySceneArtwork,MarketPortrait,MarketIdleSpeech,BlackMarketSceneArt]){
   expect(component.$$typeof).toBe(Symbol.for('react.memo'));
  }
  const stage=renderToStaticMarkup(createElement(SceneArtwork,{scene:'confrontation'}));
  expect(stage).toContain('scene-v11--confrontation');
  const alley=renderToStaticMarkup(createElement(AlleySceneArtwork,{scene:'loot'}));
  expect(alley).toContain('alley-scene--loot');
  const enemy=renderToStaticMarkup(createElement(EnemyPresence,{health:10,maxHealth:10,name:'守衛'}));
  expect(enemy).toContain('data-combat-target="true"');
  const profile=renderToStaticMarkup(createElement(MarketPortrait,{face:2,name:'商人'}));
  expect(profile).toContain('market-portrait--2');
  const speech=renderToStaticMarkup(createElement(MarketIdleSpeech,{vendor:MARKET_VENDORS[0]!}));
  expect(speech).toContain('market-v0825__speech-text');
  const imageVendor=MARKET_VENDORS.find(v=>v.visual.sceneAssets.length>0)!;
  const marketArt=renderToStaticMarkup(createElement(BlackMarketSceneArt,{vendor:imageVendor}));
  expect(marketArt).toContain('market-v0829__frame');
  expect(read('src/features/market/BlackMarketSceneArt.tsx')).toContain('setActive(old=>(old+1)%imageUrls.length)');
  const market=read('src/features/market/BlackMarketPage.tsx');
  expect(market).toContain('const MarketOfferButton=memo(function MarketOfferButton');
  expect(market).toContain('<MarketOfferButton offer={offer} mode={mode} selected={selectedId===offer.id} onSelect={selectOffer}/>');
  expect(market).toContain("const selectOffer=useCallback((id:string)=>{setSelectedId(id);playCue('select')},[])");
  expect(market).toContain('onClick={()=>onSelect(offer.id)}');
 });
 it('keeps the original seven town hotspots and light effects but memoizes image/light geometry independently',()=>{
  const scene=read('src/features/town/TownDistrictPage.tsx');
  expect(scene).toContain('const DistrictBackdrop=memo(function DistrictBackdrop');
  expect(scene).toContain('<DistrictBackdrop id={district.id} image={district.image} title={district.title}/>');
  expect(scene).toContain('TOWN_DISTRICT_LIGHTS[id].map');
  expect(scene).toContain('getTownDistrictHotspots(district.id)');
  expect(scene).not.toContain("document.addEventListener('keydown',trapFocus,true)");
  expect(scene).not.toContain("window.requestAnimationFrame(()=>{\n   const dialogs");
  expect(scene).toContain('const closeDialog=useCallback(()=>setActive(null),[])');
  const markup=renderToStaticMarkup(createElement(GameProvider,null,
   createElement(MemoryRouter,{initialEntries:['/town/old-core']},
    createElement(Routes,null,createElement(Route,{path:'/town/:districtId',element:createElement(TownDistrictPage)})))));
  expect(markup).toContain('city-district-scene__lights');
  expect(markup).toContain('data-fullbleed-district="true"');
  expect((markup.match(/data-town-facility="/g)??[])).toHaveLength(4);
 });
 it('runs a mandatory real-browser production smoke with RAF cadence, long tasks and frame budgets',()=>{
  const script=read('scripts/perf/browser-smoke.mjs');
  const workflow=read('.github/workflows/validate-pr.yml');
  const packageJson=JSON.parse(read('package.json'));
  expect(packageJson.scripts['perf:smoke']).toBe('node scripts/perf/browser-smoke.mjs');
  expect(workflow.indexOf('run: npm test')).toBeLessThan(workflow.indexOf('run: npm run perf:smoke'));
  expect(workflow).toContain('actions/upload-artifact@v4');
  expect(workflow).toContain('perf-report.json');
  for(const key of ['requestAnimationFrame(tick)','PerformanceObserver','longtask',
   'p95FrameMs','slowFrameRatio','maxLongTaskMs','Performance.getMetrics',
   'iphone-district-open','iphone-district-return','iphone-market-selected',
   'iphone-market-gold-reselect','repeatedGold?100:350',
   'desktop-locked-iphone-overview','desktop-mission-scene',
   'deviceScaleFactor:3','deviceScaleFactor:1',
   'javascriptGzipBytes','cssGzipBytes','Browser runtime exceptions']){
   expect(script).toContain(key);
  }
  expect(script).toContain('Math.round(document.querySelector(".game-frame")');
  expect(script).toContain('Severe browser-frame regression');
  expect(packageJson.version).toBe(CURRENT_RELEASE);
  expect(JSON.parse(read('package-lock.json')).packages[''].version).toBe(CURRENT_RELEASE);
 });
});
