import {CURRENT_RELEASE} from './releaseContract';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';
import {GameProvider} from '../src/app/GameContext';
import ShelterHomePage from '../src/features/shelter/ShelterHomePage';
import ChapterMapPage from '../src/features/world-map/ChapterMapPage';
import {CHAPTER_ONE} from '../src/game/data/maps/ch01';
import {makeInitialState} from '../src/game/state/initial';
import {gameReducer} from '../src/game/engine/resolve';
import {saveGame,loadGame} from '../src/game/state/storage';

const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const mount=(s:ReturnType<typeof makeInitialState>)=>{
 const memory=new Map<string,string>();
 vi.stubGlobal('localStorage',{getItem:(key:string)=>memory.get(key)??null,
   setItem:(key:string,value:string)=>{memory.set(key,value)},
   removeItem:(key:string)=>memory.delete(key)});
 expect(saveGame(s)).toBe(true);
 return renderToStaticMarkup(createElement(GameProvider,null,
  createElement(MemoryRouter,null,createElement(ShelterHomePage))));
};
afterEach(()=>vi.unstubAllGlobals());

describe('v0.8.54 - restored chapter gameplay access, no bypass',()=>{
 it('shows direct first-chapter CTA after onboarding and profession selection in production web',()=>{
  const s=makeInitialState('journalist');
  s.onboarding.phase='complete';s.onboarding.shelter='warehouse';
  const html=mount(s);
  expect(html).toContain('data-chapter-entry="main"');
  expect(html).toContain('第一章 · 關卡挑戰');
  expect(html).toContain('href="/world-map"');
  expect(html).toContain('第 1～2 關可遊玩');
  const src=read('src/features/shelter/ShelterHomePage.tsx');
  expect(src).not.toContain('import.meta.env.DEV&&state.profession');
  expect(src).toContain('to="/world-map"');
  expect(read('src/app/App.tsx')).toContain('path="/world-map"');
  expect(read('src/components/Frame.tsx')).toContain('desktop-world');
 });
 it('prompts the player to choose a profession before accessing missions; front-loads the choice in drawer',()=>{
  const s=makeInitialState();
  s.onboarding.phase='complete';s.onboarding.shelter='warehouse';
  const html=mount(s);
  expect(html).toContain('data-chapter-entry="needs-profession"');
  expect(html).toContain('先選擇職業');
  expect(html).not.toContain('data-chapter-entry="main"');
  const source=read('src/features/shelter/ShelterHomePage.tsx');
  expect(source).toContain('<ProfessionSetup onSelected={()=>setToolsOpen(false)}/>');
  expect(source).toContain("dispatch({type:'SELECT_PROFESSION',profession:id});onSelected()");
  expect(source.indexOf('<ProfessionSetup onSelected')).toBeLessThan(source.indexOf('{showWarehouse&&<ShelterAttentionPanel'));
  let chosen=gameReducer(s,{type:'SELECT_PROFESSION',profession:'courier'});
  expect(chosen.profession).toBe('courier');
  expect(chosen.onboarding.shelter).toBe('warehouse');
 });
 it('preserves the real two playable episodes, twelve map nodes and genuine progression locks',()=>{
  expect(CHAPTER_ONE.stages).toHaveLength(12);
  expect(CHAPTER_ONE.stages.filter(s=>s.implementation==='playable').map(s=>s.sequence)).toEqual([1,2]);
  const state=makeInitialState('journalist');
  expect(state.chapterProgress.unlocked).toBe(1);
  const locked=gameReducer(state,{type:'SELECT_STAGE',stageId:2});
  expect(locked).toBe(state);
  const selected=gameReducer(state,{type:'SELECT_STAGE',stageId:1});
  expect(selected.stageId).toBe(1);
  let victorious=makeInitialState('journalist');
  victorious.mode='adventure';victorious.sceneId='loot';victorious.attempt=1;
  victorious=gameReducer(victorious,{type:'CHOOSE',choiceId:'loot_exit',skillId:null});
  expect(victorious.chapterProgress.completed).toContain(1);
  expect(victorious.chapterProgress.unlocked).toBe(2);
  const back=gameReducer(victorious,{type:'RETURN_HUB'});
  const next=gameReducer(back,{type:'SELECT_STAGE',stageId:2});
  expect(next.stageId).toBe(2);
  expect(next.mode).toBe('home');
  expect(read('src/features/world-map/ChapterMapPage.tsx')).toContain("navigate('/preparation')");
  expect(read('src/features/preparation/PreparationPage.tsx')).toContain("dispatch({type:'START_ATTEMPT'})");
 });
 it('repairs round-trip navigation: map, preparation, mission, home again',()=>{
  const preparation=read('src/features/preparation/PreparationPage.tsx');
  expect(preparation).toContain('to="/world-map" aria-label="返回關卡地圖"');
  expect(preparation).toContain("navigate('/chapter')");
  expect(read('src/features/chapter/ChapterPage.tsx')).toContain("dispatch({type:'RETURN_HUB'})");
  const map=read('src/features/world-map/ChapterMapPage.tsx');
  expect(map).toContain('className="city-map-back-shelter"');
  expect(map).toContain('aria-label="返回主畫面"');
  const s=makeInitialState('courier');s.onboarding.phase='complete';s.onboarding.shelter='warehouse';
  const oldStore=new Map<string,string>();
  vi.stubGlobal('localStorage',{getItem:(k:string)=>oldStore.get(k)??null,setItem:(k:string,v:string)=>oldStore.set(k,v)});
  saveGame(s);
  const markup=renderToStaticMarkup(createElement(GameProvider,null,
    createElement(MemoryRouter,null,createElement(ChapterMapPage))));
  expect(markup).toContain('返回主畫面');
  expect(markup).toContain('失蹤的倉庫員工');
  expect(markup).toContain('後巷的目擊者');
 });
 it('keeps stage data, market cash, shelf imagery and all game storage intact',()=>{
  const s=makeInitialState('journalist');
  expect(s.economy.coins).toBe(9999);
  const data=read('src/game/data/maps/ch01.ts');
  expect(data).toContain("implementation:'planned'");
  const css=read('src/styles/_v0854-restore-chapters.scss');
  expect(css).toContain('.shelter-chapter-entry');
  expect(css).toContain('min-height:53px');
  expect(css).toContain('@container iphone-viewport');
  expect(css).toContain('@media(prefers-reduced-motion:reduce)');
  expect(read('src/styles/main.scss').trimEnd()).toMatch(/@import "v0855-lifecycle-performance-glow";$/);
  expect(read('src/game/state/storage.ts')).toContain('ember-chronicles-prototype-v1');
  expect(JSON.parse(read('package.json')).version).toBe(CURRENT_RELEASE);
  expect(JSON.parse(read('package-lock.json')).packages[''].version).toBe(CURRENT_RELEASE);
 });
});
