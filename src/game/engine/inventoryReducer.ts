import {ITEMS} from '../data/items';
import {EQUIPMENT_SLOTS} from '../data/equipment';
import {bagWeight} from './rules';
import {previewConsumable} from './consumables';
import {awardExperience} from './progression';
import {applyHungerCost,HUNGER_FIELD_GEAR_COST} from './hungerCosts';
import type {GameState} from '../types';
import type {GameAction} from './actions';

type DomainAction=Extract<GameAction,{type:'EQUIP_ITEM'|'UNEQUIP_ITEM'|'PROTECT_ITEM'|'DEPOSIT_ITEM'|'WITHDRAW_ITEM'|'USE_ITEM'}>;
/** Internal domain handler: s is the reducer-owned draft, state is the untouched input.
 * Rejected actions return state; successful changes or existing feedback-only paths return s.
 * Never call this from UI or mutate the original state. */
export function resolveInventoryAction(state:GameState,s:GameState,action:DomainAction):GameState{
  switch(action.type){
    case 'EQUIP_ITEM':{
      if(s.mode==='result'||s.mode==='adventure'&&s.enemyCounter)return state;
      const hasBag=(s.bag[action.itemId]??0)>0,hasStock=s.mode==='home'&&(s.warehouse[action.itemId]??0)>0;
      if(!ITEMS[action.itemId]||(!hasBag&&!hasStock)||!EQUIPMENT_SLOTS.some(slot=>slot.id===action.slot&&slot.allowed.includes(action.itemId)))return state;
      if(Object.entries(s.equipment).some(([slot,id])=>slot!==action.slot&&id===action.itemId))return state;
      if(s.equipment[action.slot]===action.itemId)return state;
      if(!hasBag){
        if(bagWeight(s.bag)+ITEMS[action.itemId]!.weight>15){s.lastEvent='裝備後背包會超過負重上限，請先整理物品。';return s;}
        s.warehouse[action.itemId]=(s.warehouse[action.itemId]??0)-1;if(s.warehouse[action.itemId]===0)delete s.warehouse[action.itemId];
        s.bag[action.itemId]=(s.bag[action.itemId]??0)+1;
      }
      const previous=s.equipment[action.slot];
      s.equipment[action.slot]=action.itemId;
      if(previous&&!Object.values(s.equipment).includes(previous))s.protectedItems=s.protectedItems.filter(id=>id!==previous);
      if(!s.protectedItems.includes(action.itemId))s.protectedItems.push(action.itemId);
      s.lastEvent=`我將「${ITEMS[action.itemId]!.name}」指定為常用裝備。`;
      if(s.mode==='adventure')applyHungerCost(s,HUNGER_FIELD_GEAR_COST);
      return s;
    }
    case 'UNEQUIP_ITEM':{
      if(s.mode==='result'||s.mode==='adventure'&&s.enemyCounter)return state;
      const id=s.equipment[action.slot];if(!id)return state;
      s.equipment[action.slot]=null;
      if(!Object.values(s.equipment).includes(id))s.protectedItems=s.protectedItems.filter(item=>item!==id);
      s.lastEvent='我卸下了常用裝備。';
      if(s.mode==='adventure')applyHungerCost(s,HUNGER_FIELD_GEAR_COST);
      return s;
    }
    case 'PROTECT_ITEM':{
      if(Object.values(s.equipment).includes(action.itemId))return state;
      if((s.bag[action.itemId]??0)<=0 && (s.warehouse[action.itemId]??0)<=0)return state;
      if(s.protectedItems.includes(action.itemId))s.protectedItems=s.protectedItems.filter(id=>id!==action.itemId);
      else s.protectedItems.push(action.itemId);
      return s;
    }
    case 'DEPOSIT_ITEM':{
      if(s.mode!=='home')return state;
      const item=ITEMS[action.itemId];
      if(!item||(s.bag[action.itemId]??0)<=0)return state;
      if(Object.values(s.equipment).includes(action.itemId)){
        s.lastEvent='這件裝備目前正在穿戴，必須先卸下才能存進倉庫。';return s;
      }
      if(s.protectedItems.includes(action.itemId)){
        s.lastEvent='這是常用隨身物品。先取消常用標記，才能手動入倉。';return s;
      }
      if(bagWeight(s.warehouse)+item.weight>s.warehouseCapacity+1e-8){
        s.lastEvent='倉庫容量已滿。物品仍安全留在背包裡。';return s;
      }
      s.bag[action.itemId]=(s.bag[action.itemId]??0)-1;
      if(s.bag[action.itemId]===0)delete s.bag[action.itemId];
      s.warehouse[action.itemId]=(s.warehouse[action.itemId]??0)+1;
      s.lastEvent=`我把「${item.name}」存進了倉庫。`;
      return s;
    }
    case 'WITHDRAW_ITEM':{
      if((s.warehouse[action.itemId]??0)<=0||!ITEMS[action.itemId])return state;
      if(bagWeight(s.bag)+ITEMS[action.itemId]!.weight>15){s.lastEvent='目前背包負重不足，無法領出這件物品。';return s;}
      s.warehouse[action.itemId]=(s.warehouse[action.itemId]??0)-1;if(s.warehouse[action.itemId]===0)delete s.warehouse[action.itemId];
      s.bag[action.itemId]=(s.bag[action.itemId]??0)+1;
      s.lastEvent=`我從倉庫領出了「${ITEMS[action.itemId]!.name}」。`;return s;
    }
    case 'USE_ITEM':{
      if(s.mode==='result'||s.mode==='adventure'&&s.enemyCounter||(s.bag[action.itemId]??0)<=0)return state;
      const preview=previewConsumable(s,action.itemId);
      if(!preview?.canUse)return state;
      s.player=preview.player;s.conditions=preview.conditions;
      s.bag[action.itemId]=(s.bag[action.itemId]??0)-1;
      if(s.bag[action.itemId]===0)delete s.bag[action.itemId];
      s.lastEvent=`我使用了「${ITEMS[action.itemId]!.name}」：${preview.changes.map(x=>x.label+(x.amount>0?'+':'')+x.amount).join('、')}。`;
      awardExperience(s,`use:${action.itemId}`,1);
      return s;
    }
  }
}
