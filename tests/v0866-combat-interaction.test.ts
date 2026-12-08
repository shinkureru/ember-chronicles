import {describe,it,expect} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {makeInitialState} from '../src/game/state/initial';
import {gameReducer} from '../src/game/engine/resolve';
import {getVisibleActions,calculateActionPreview} from '../src/game/engine/rules';
import ActionDecision from '../src/features/chapter/ActionDecision';
import type {GameState,ActionChoice} from '../src/game/types';

function fixture(stage:1|2){
 let s=makeInitialState('journalist');
 s.onboarding.shelter='warehouse';s.chapterProgress={completed:stage===2?[1]:[],unlocked:stage};
 s=gameReducer(s,{type:'SELECT_STAGE',stageId:stage});
 s=gameReducer(s,{type:'PREPARE_ATTACK_CARD',cardId:'pen_thrust'});
 s=gameReducer(s,{type:'START_ATTEMPT'});
 s.sceneId='confrontation';s.rngSeed=stage===1?0:1;s.hand=['pressure'];s.drawPile=s.activeDeck.filter(id=>id!=='pressure');s.discardPile=[];
 return s;
}
const attack=(s:GameState)=>getVisibleActions(s).find(a=>a.id==='attack_pen_thrust')!;
const render=(s:GameState,selected:ActionChoice|null,busy=false)=>renderToStaticMarkup(createElement(ActionDecision,{actions:getVisibleActions(s),state:s,selected,skillId:null,skillCount:0,busy,onSelect:()=>{},onBack:()=>{},onShowSkills:()=>{},onExecute:()=>{},onRetreat:()=>{}}));
const buttonTag=(html:string,token:string)=>html.match(/<button[^>]*>/g)?.find(t=>t.includes(token))??'';
describe('v0.8.66 battle interaction contract',()=>{
 for(const stage of [1,2] as const){
  it('stage '+stage+': keeps preview available but blocks commits throughout counter phases',()=>{
   let s=fixture(stage);
   const a=attack(s);
   expect(buttonTag(render(s,a),'--execute')).not.toContain('disabled');
   const preview=calculateActionPreview(s,a,'pressure');
   const after=gameReducer(s,{type:'CHOOSE',choiceId:a.id,skillId:'pressure'});
   expect(after.player.stamina).toBe(preview.projectedStamina);
   expect(after.player.resource).toBe(s.player.resource-preview.resourceCost);
   expect(after.enemy.health).toBe(s.enemy.health-preview.damage!);
   expect(after.enemyCounter?.phase).toBe('waiting');
   expect(after.enemyCounter?.hit).toBe(stage===2);
   expect(after.discardPile).toContain('pressure');
   s=after;
   for(const type of ['ENEMY_COUNTER_WINDUP','ENEMY_COUNTER_THROW','ENEMY_COUNTER_HIT','ENEMY_COUNTER_FINISH'] as const){
    expect(buttonTag(render(s,a),'--execute')).toContain('disabled');
    expect(buttonTag(render(s,null),'choice-stage__retreat')).toContain('disabled');
    expect(buttonTag(render(s,a),'choice-inspect__skill')).not.toContain('disabled');
    const choices=render(s,null).match(/<button[^>]*>/g)?.filter(t=>t.includes('class="choice-word '))??[];
    expect(choices.some(t=>!t.includes('disabled'))).toBe(true);
    expect(gameReducer(s,{type:'CHOOSE',choiceId:a.id,skillId:null})).toBe(s);
    expect(gameReducer(s,{type:'RETREAT'})).toBe(s);
    expect(gameReducer(s,{type:'USE_ITEM',itemId:'biscuit'})).toBe(s);
    s=gameReducer(s,{type});
   }
   expect(s.enemyCounter).toBeNull();
   expect(s.mode).toBe('adventure');
   if(stage===2)expect(s.player.health).toBeLessThan(after.player.health);
   else expect(s.player.health).toBe(after.player.health);
   expect(buttonTag(render(s,attack(s)),'--execute')).not.toContain('disabled');
  });
 }
 it('blocks execution during animation and when a selected weapon is no longer present',()=>{
  const s=fixture(1),a=attack(s);
  expect(buttonTag(render(s,a,true),'--execute')).toContain('disabled');
  expect(buttonTag(render(s,null,true),'choice-stage__retreat')).toContain('disabled');
  delete s.bag.pen;
  expect(buttonTag(render(s,a),'--execute')).toContain('disabled');
  expect(gameReducer(s,{type:'CHOOSE',choiceId:a.id,skillId:null})).toBe(s);
 });
});
