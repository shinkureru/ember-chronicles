import {describe,it,expect,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {gameReducer} from '../src/game/engine/resolve';
import {makeInitialState} from '../src/game/state/initial';
import {restoreOnboarding} from '../src/game/engine/onboarding';
import {loadGame,saveGame} from '../src/game/state/storage';
const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
describe('v0.8.68 suspended shelter compatibility',()=>{
 it('uses existing reducer action to advance old setup without changing any other state',()=>{
  for(const mode of ['home','adventure','result'] as const){
   const before=makeInitialState('journalist');before.mode=mode;before.onboarding=restoreOnboarding(null);
   before.shelterOwned=['bed','radio'];before.economy.coins=4321;before.player.health=3;
   const after=gameReducer(before,{type:'ONBOARDING_SELECT_SHELTER',shelterId:'warehouse'});
   expect(after).toEqual({...before,onboarding:{...before.onboarding,phase:'complete',shelter:'warehouse'}});
   expect(gameReducer(after,{type:'ONBOARDING_SELECT_SHELTER',shelterId:'warehouse'})).toBe(after);
  }
 });
 it('retains existing shelter and furnishings after persisted reload',()=>{
  const s=makeInitialState('courier');s.onboarding.shelter='bunker';s.shelterOwned=['bed','radio'];s.economy.coins=1234;
  let raw=JSON.stringify(s);
  vi.stubGlobal('localStorage',{getItem:()=>raw,setItem:(_key:string,value:string)=>{raw=value}});
  try{expect(saveGame(s)).toBe(true);const next=loadGame();expect(next.onboarding).toEqual(s.onboarding);expect(next.shelterOwned).toEqual(s.shelterOwned);expect(next.shelterBuildOrder).toEqual(s.shelterBuildOrder);expect(next.economy).toEqual(s.economy)}finally{vi.unstubAllGlobals()}
 });
 it('mounts only compatibility gate and battle hub; old shelter implementation remains dormant',()=>{
  const app=read('src/app/App.tsx'),home=read('src/features/chapter/HomePage.tsx'),gate=read('src/features/onboarding/SuspendedShelterGate.tsx');
  expect(app.indexOf("if(state.onboarding.phase==='shelter')")).toBeLessThan(app.indexOf("if(state.onboarding.phase!=='complete')"));
  expect(gate).toContain("shelterId:shelter??'warehouse'");expect(gate).toContain("if(mode==='home')navigate");
  expect(home).not.toMatch(/import .*ShelterHomePage|<ShelterHomePage|SHELTER_DEMO_/);
  for(const to of ['/world-map','/town','/warehouse','/cards','/character','/black-market'])expect(home).toContain(to);
  expect(home).toContain('SELECT_PROFESSION');expect(read('src/features/shelter/ShelterHomePage.tsx')).toContain('<ShelterBuildDemoPanel/>');
 });
});
