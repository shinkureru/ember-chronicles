import {CARDS,getUpgradeRequirement} from '../data/cards';
import {ATTACK_CARDS} from '../data/attacks';
import {allocatePoint} from './progression';
import type {GameState} from '../types';
import type {GameAction} from './actions';

type DomainAction=Extract<GameAction,{type:'ALLOCATE_POINT'|'UPGRADE_CARD'}>;
/** Internal domain handler: s is the reducer-owned draft, state is the untouched input.
 * Rejected actions return state; successful changes or existing feedback-only paths return s.
 * Never call this from UI or mutate the original state. */
export function resolveGrowthAction(state:GameState,s:GameState,action:DomainAction):GameState{
  switch(action.type){
    case 'ALLOCATE_POINT':{
      if(!allocatePoint(s,action.attribute))return state;
      s.lastEvent='我將升級獲得的一點能力點數投入了永久屬性。';
      return s;
    }
    case 'UPGRADE_CARD':{
      const card=CARDS[action.cardId]??ATTACK_CARDS[action.cardId];const owned=s.ownedCards[action.cardId];
      if(!card||!owned)return state;
      const cost=getUpgradeRequirement(card.rarity,owned.level);
      if(cost===null||owned.copies<cost)return state;
      owned.copies-=cost;owned.level+=1;
      s.lastEvent=`「${card.name}」已升級至 ${['','I','II','III','IV','V'][owned.level]}。`;
      return s;
    }
  }
}
