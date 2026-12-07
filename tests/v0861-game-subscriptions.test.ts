import {describe,it,expect,vi} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFileSync} from 'node:fs';
import {GameSlicesProvider,useGameNavigation,useGameScene,useGameWorld,useGameVitals,useGameActions} from '../src/app/GameSlices';
import {makeInitialState} from '../src/game/state/initial';
import {bagWeight} from '../src/game/engine/rules';
import Hud from '../src/components/Hud';
import StatBar from '../src/components/StatBar';

describe('game state read-only projections',()=>{
 it('derives live HUD, navigation and scene data from the same input without owning another state',()=>{
  const state=makeInitialState('journalist');
  state.onboarding.shelter='warehouse';
  state.player.health=4;state.player.stamina=7;
  state.mode='adventure';
  state.enemyCounter={id:1,itemId:'pen',damage:2,hit:true,phase:'hit'};
  const dispatch=vi.fn(),pauseClock=vi.fn();
  function Read(){
   const navigation=useGameNavigation(),scene=useGameScene(),world=useGameWorld(),vitals=useGameVitals(),actions=useGameActions();
   expect(navigation).toEqual({mode:state.mode,profession:state.profession,onboarding:{phase:state.onboarding.phase}});
   expect(scene).toEqual({sceneId:state.sceneId,stageId:state.stageId,damaged:true});
   expect(world).toEqual({day:state.world.day,minute:state.world.minute,weather:state.world.weather});
   expect(vitals.health).toBe(4);expect(vitals.stamina).toBe(7);
   expect(vitals.bagKg).toBe(bagWeight(state.bag));
   expect(actions.dispatch).toBe(dispatch);expect(actions.pauseClock).toBe(pauseClock);
   return createElement(Hud);
  }
  const html=renderToStaticMarkup(createElement(GameSlicesProvider,{state,dispatch,pauseClock},createElement(Read)));
  expect(html).toContain('aria-valuenow="4"');expect(html).toContain('aria-valuenow="7"');
  expect(html).toContain('hud__time');expect(html).toContain('hud__resource');
 });
 it('keeps memo boundaries on HUD and primitive meter props',()=>{
  expect(Hud.$$typeof).toBe(Symbol.for('react.memo'));
  expect(StatBar.$$typeof).toBe(Symbol.for('react.memo'));
 });
 it('retains the original reducer owner and includes actual React count verification in CI',()=>{
  const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
  expect(read('src/app/GameContext.tsx')).toContain('useReducer(gameReducer,undefined,loadGame)');
  const slices=read('src/app/GameSlices.tsx');
  expect(slices).not.toMatch(/useState\(|useReducer\(|useEffect\(/);
  expect(read('scripts/perf/browser-smoke.mjs')).toContain('report.reactSubscriptions=await subscriptionSmoke(cdp)');
  expect(read('scripts/perf/subscription-smoke.mjs')).toContain("type:'USE_ITEM',itemId:'bandage'");
 });
});
