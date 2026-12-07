import {CURRENT_RELEASE} from './releaseContract';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter,Route,Routes} from 'react-router-dom';
import {GameProvider} from '../src/app/GameContext';
import TownOverviewPage from '../src/features/town/TownOverviewPage';
import TownDistrictPage from '../src/features/town/TownDistrictPage';
import GoldRaritySparks from '../src/components/ui/GoldRaritySparks';
import {TOWN_OVERVIEW_TRANSITION_MS,getTownOverviewShiftRows} from '../src/features/town/townOverviewTransition';
import {preloadTownImage} from '../src/features/town/preloadTownImage';
import {fitPortraitStage} from '../src/components/ui/portraitStageFit';
import {coverTownStage} from '../src/features/town/townStageCover';
import {TOWN_DISTRICTS} from '../src/features/town/townDistricts';
import {TOWN_DISTRICT_HOTSPOTS} from '../src/features/town/townDistrictHotspots';
import {makeInitialState} from '../src/game/state/initial';
import {gameReducer} from '../src/game/engine/resolve';

const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const render=(child:ReturnType<typeof createElement>)=>renderToStaticMarkup(createElement(GameProvider,null,
 createElement(MemoryRouter,{initialEntries:['/town']},child)));
const extractKeyframe=(css:string,name:string)=>{
 const marker='@keyframes '+name+'{';
 const begin=css.indexOf(marker);
 if(begin<0)return '';
 const start=begin+marker.length;
 let depth=1;
 for(let i=start;i<css.length;i++){
  if(css[i]==='{')depth++;
  if(css[i]==='}'&&--depth===0)return css.slice(start,i);
 }
 return '';
};
afterEach(()=>vi.unstubAllGlobals());

describe('v0.8.55 — lifecycle-correct town navigation, smooth visuals and rarity blooms',()=>{
 it('keeps three selectable districts, decoded-art gating and direction-aware navigation',()=>{
  const html=render(createElement(TownOverviewPage));
  expect((html.match(/data-town-district="/g)??[])).toHaveLength(3);
  expect((html.match(/class="city-overview-zone__composite"/g)??[])).toHaveLength(3);
  expect(html).toContain('data-town-overview-version="0.8.55"');
  expect(html).toContain('aria-busy="false"');
  expect(read('src/features/town/TownOverviewPage.tsx')).toContain('data-preparing-district={preparing??undefined}');
  expect(TOWN_OVERVIEW_TRANSITION_MS).toBe(690);
  expect([0,1,2].map(i=>getTownOverviewShiftRows(1,i))).toEqual([-2.1,0,2.1]);
  const src=read('src/features/town/TownOverviewPage.tsx');
  expect(src).toContain('preloadTownImage(townAsset(district.image)).then(');
  expect(src).toContain('mountedToken.current');
  expect(src).toContain('schedule(()=>navigate(destination),TOWN_OVERVIEW_TRANSITION_MS)');
  expect(src).toContain('useVisualEffectsEnabled');
  expect(src).not.toContain('timer.current=setTimeout');
 });
 it('deduplicates actual WebP loading and decodes image before transition even on repeated hover',async()=>{
  let created=0,decoded=0;
  class StubImage{
   onload:(()=>void)|null=null;
   onerror:(()=>void)|null=null;
   decoding='';
   complete=false;
   naturalWidth=768;
   constructor(){created++}
   set src(_next:string){queueMicrotask(()=>{this.complete=true;this.onload?.()})}
   decode(){decoded++;return Promise.resolve()}
  }
  vi.stubGlobal('Image',StubImage);
  const url='assets/town/v0855-cache-smoke.webp';
  const [a,b]=await Promise.all([preloadTownImage(url),preloadTownImage(url)]);
  expect(a).toBeUndefined();expect(b).toBeUndefined();
  expect(created).toBe(1);
  expect(decoded).toBe(1);
 });
 it('centralizes all visual lifecycle subscribers, timers, frame cleanup and measurements',()=>{
  const src=read('src/hooks/usePageLifecycle.ts');
  for(const token of [
   'useSyncExternalStore','useLayoutEffect','useRef','useCallback',
   'visibilitychange','prefers-reduced-motion','update: slow',
   'useManagedTransitionTimer','useManagedAnimationFrame','useMeasuredStage',
   'clearTimeout','cancelAnimationFrame','observer?.disconnect()',
   "window.removeEventListener('resize',measure)",
  ])expect(src).toContain(token);
  expect(src).not.toContain('setInterval(');
  expect(read('src/features/shelter/ShelterHomePage.tsx')).toContain('useMeasuredStage<HTMLDivElement>(projectShelterStage,.1)');
  expect(read('src/features/town/TownDistrictPage.tsx')).toContain('useMeasuredStage<HTMLDivElement>(projectDistrictStage)');
  const provider=read('src/app/GameContext.tsx');
  expect(provider).toContain('usePageVisible()');
  expect(provider).toContain('if(!pageVisible)return');
  expect(provider).toContain('window.clearInterval(timer)');
  expect(provider).not.toContain("document.addEventListener('visibilitychange',onVisibility)");
  expect(provider).toContain("if(action.type!=='WORLD_CLOCK_SYNC')");
 });
 it('retains true shared cover-fit art and seven original building hotspots',()=>{
  for(const [w,h] of [[320,568],[390,844],[430,932],[768,1376],[1920,1080]]){
   const fit=fitPortraitStage(w,h)!;
   const projected=coverTownStage(fit,w,h)!;
   expect(projected.width).toBeGreaterThanOrEqual(w-1e-7);
   expect(projected.height).toBeGreaterThanOrEqual(h-1e-7);
   expect(projected.width/projected.height).toBeCloseTo(768/1376);
  }
  expect(TOWN_DISTRICTS.flatMap(d=>d.facilities)).toHaveLength(7);
  expect(TOWN_DISTRICT_HOTSPOTS['outer-ring'].map(h=>h.facility)).toEqual(['inn']);
  expect(TOWN_DISTRICT_HOTSPOTS['steam-street'].map(h=>h.facility)).toEqual(['laundry','canteen']);
  expect(TOWN_DISTRICT_HOTSPOTS['old-core'].map(h=>h.facility)).toEqual(['workshop','clinic','tavern','training']);
  const districtSrc=read('src/features/town/TownDistrictPage.tsx');
  expect(districtSrc).toContain('schedule(navigateBack,430)');
  const html=renderToStaticMarkup(createElement(GameProvider,null,
   createElement(MemoryRouter,{initialEntries:['/town/old-core']},
    createElement(Routes,null,createElement(Route,{path:'/town/:districtId',element:createElement(TownDistrictPage)})))));
  expect(html).toContain('data-fullbleed-district="true"');
  expect((html.match(/data-town-facility="/g)??[])).toHaveLength(4);
 });
 it('uses only opacity and translation/scale during full-bleed transitions',()=>{
  const css=read('src/styles/_v0855-lifecycle-performance-glow.scss');
  const names=['v0855-district-reveal','v0855-district-softlight',
   'v0852-return-left','v0852-return-right',
   'v0852-open-panel-left','v0852-open-panel-right','v0852-open-panel'];
  for(const name of names){
   const rules=extractKeyframe(css,name);
   expect(rules.length).toBeGreaterThan(40);
   for(const expensive of ['filter:','clip-path:','backdrop-filter:','background-position:','box-shadow:'])
    expect(rules).not.toContain(expensive);
  }
  expect(css).toContain('backdrop-filter:none!important');
  expect(css).toContain('animation-play-state:paused');
  expect(css).toContain('.city-district-return-curtain__half');
  expect(css).toContain('transition:transform 430ms');
  expect(css).toContain('object-fit:cover');
  expect(css).toContain('prefers-reduced-motion:reduce');
 });
 it('replaces concentric gold/purple rings with softly staggered tinted blooms',()=>{
  const gold=renderToStaticMarkup(createElement(GoldRaritySparks,{rarity:'gold'}));
  const purple=renderToStaticMarkup(createElement(GoldRaritySparks,{rarity:'purple'}));
  for(const html of [gold,purple]){
   expect((html.match(/class="market-gold-bloom"/g)??[])).toHaveLength(5);
   expect(html).not.toContain('market-gold-ripple');
   expect(html).toContain('--bloom-delay:');
   expect(html).toContain('--bloom-dx:');
  }
  expect((gold.match(/class="market-gold-spark market-gold-spark--/g)??[])).toHaveLength(8);
  expect(purple).not.toContain('class="market-gold-spark market-gold-spark--');
  const market=read('src/features/market/BlackMarketPage.tsx');
  expect(market).toContain('<GoldRaritySparks rarity={offer.previewRarity}/>');
  const css=read('src/styles/_v0855-lifecycle-performance-glow.scss');
  expect(css).toContain('market-rarity-effects--purple .market-gold-bloom');
  expect(css).toContain('v0855-gold-bloom');
  expect(css).toContain('market-gold-ripple{display:none!important');
  expect(css).toContain('.urban-slot__rim::after');
  expect(css).toContain('animation:none!important;opacity:0!important');
  expect(css).toContain('market-gold-sparks.is-visual-paused');
 });
 it('does not touch prices, battles, original art, save version or active quests',()=>{
  const s=makeInitialState('journalist');
  expect(s.economy.coins).toBe(9999);
  expect(s.chapterProgress.unlocked).toBe(1);
  const blocked=gameReducer(s,{type:'SELECT_STAGE',stageId:2});
  expect(blocked).toBe(s);
  expect(read('src/game/state/storage.ts')).toContain('ember-chronicles-prototype-v1');
  expect(read('tests/v0846-urban-final-integration.test.ts')).toContain('city-overview.webp');
  expect(read('tests/v0849-hud-liquid-particles.test.ts')).toContain('108eb1e5f1c3f45f');
  expect(read('src/styles/main.scss').trimEnd()).toMatch(/@import "v0855-lifecycle-performance-glow";$/);
  expect(JSON.parse(read('package.json')).version).toBe(CURRENT_RELEASE);
  expect(JSON.parse(read('package-lock.json')).packages[''].version).toBe(CURRENT_RELEASE);
 });
});
