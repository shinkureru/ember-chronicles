import type {AttributeId,ProfessionId,ShelterId} from '../types';

/** Public action contract; resolve.ts re-exports this type for existing callers. */
export type GameAction =
  | {type:'SELECT_PROFESSION';profession:ProfessionId}
  | {type:'ONBOARDING_STORY_NEXT'}
  | {type:'ONBOARDING_STORY_SKIP'}
  | {type:'ONBOARDING_TUTORIAL_NEXT'}
  | {type:'ONBOARDING_TUTORIAL_DEFEAT'}
  | {type:'ONBOARDING_SELECT_SHELTER';shelterId:ShelterId}
  /** Temporary furniture testing commands; all are free and allowed only at the warehouse home. */
  | {type:'SHELTER_DEMO_SET_ORDER';order:readonly string[]}
  | {type:'SHELTER_DEMO_ADD_NEXT'}
  | {type:'SHELTER_DEMO_TOGGLE';furnitureId:string}
  | {type:'SHELTER_DEMO_SET_OWNED';owned:readonly string[];order?:readonly string[]}
  | {type:'START_ATTEMPT'}
  | {type:'SELECT_STAGE';stageId:1|2}
  | {type:'WORLD_CLOCK_SYNC';nowMs?:number}
  | {type:'ENEMY_COUNTER_WINDUP'}
  | {type:'ENEMY_COUNTER_THROW'}
  | {type:'ENEMY_COUNTER_HIT'}
  | {type:'ENEMY_COUNTER_FINISH'}
  | {type:'PREPARE_ATTACK_CARD';cardId:string}
  | {type:'CHOOSE';choiceId:string;skillId:string|null}
  | {type:'RETREAT'}
  | {type:'RETURN_HUB'}
  | {type:'UPGRADE_CARD';cardId:string}
  | {type:'MARKET_SELL_ITEM';vendorId:string;itemId:string}
  | {type:'MARKET_BUY_ITEM';vendorId:string;itemId:string}
  | {type:'MARKET_SELL';vendorId:string;cardId:string}
  | {type:'MARKET_BUY';vendorId:string;cardId:string}
  | {type:'ALLOCATE_POINT';attribute:AttributeId}
  | {type:'REST_TOWN'}
  | {type:'TOWN_SERVICE';serviceId:string;attribute?:AttributeId;itemId?:string}
  | {type:'CLINIC_BUY_ITEM';itemId:string}
  | {type:'CLINIC_ACCEPT_DAILY'}
  | {type:'CLINIC_COMPLETE_DAILY'}
  | {type:'TOWN_ACCEPT_QUEST';questId:string}
  | {type:'TOWN_COMPLETE_QUEST';questId:string}
  | {type:'EQUIP_ITEM';slot:string;itemId:string}
  | {type:'UNEQUIP_ITEM';slot:string}
  | {type:'PROTECT_ITEM';itemId:string}
  | {type:'WITHDRAW_ITEM';itemId:string}
  | {type:'DEPOSIT_ITEM';itemId:string}
  | {type:'USE_ITEM';itemId:string}
  | {type:'DEBUG';patch:{kind:'health'|'stamina'|'courage'|'resource';value:number}}
  | {type:'RESET'};
