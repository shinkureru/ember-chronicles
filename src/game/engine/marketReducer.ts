import {getScheduledVendorId} from '../data/marketSchedule';
import {getVendorStockKey,marketSellPrice,vendorById} from '../data/marketVendors';
import {CARDS} from '../data/cards';
import {ATTACK_CARDS} from '../data/attacks';
import {ITEMS} from '../data/items';
import {bagWeight} from './rules';
import {awardExperience} from './progression';
import type {GameState} from '../types';
import type {GameAction} from './actions';

type DomainAction=Extract<GameAction,{type:'MARKET_BUY_ITEM'|'MARKET_SELL_ITEM'|'MARKET_SELL'|'MARKET_BUY'}>;
/** Internal domain handler: s is the reducer-owned draft, state is the untouched input.
 * Rejected actions return state; successful changes or existing feedback-only paths return s.
 * Never call this from UI or mutate the original state. */
export function resolveMarketAction(state:GameState,s:GameState,action:DomainAction):GameState{
  switch(action.type){
    case 'MARKET_BUY_ITEM':{
      if(s.mode==='adventure')return state;
      if(action.vendorId!==getScheduledVendorId(s.world.minute))return state;
      const vendor=vendorById(action.vendorId);
      const offer=vendor?.sellItems.find(x=>x.id===action.itemId),item=ITEMS[action.itemId];
      if(!vendor||!offer||!item)return state;
      const stockKey=getVendorStockKey(vendor.id,item.id);
      if((s.economy.marketStock[stockKey]??0)>=offer.stock||s.economy.coins<offer.price)return state;
      if(bagWeight(s.bag)+item.weight>15){s.lastEvent='背包已接近負重上限，現在裝不下這件商品。';return s;}
      s.economy.coins-=offer.price;
      s.economy.marketStock[stockKey]=(s.economy.marketStock[stockKey]??0)+1;
      s.economy.marketPurchases+=1;
      s.bag[item.id]=(s.bag[item.id]??0)+1;
      s.lastEvent=`我向「${vendor.name}」購買了「${item.name}」，花掉 ${offer.price} 枚舊幣。`;
      awardExperience(s,`market:buy-item:${vendor.id}:${item.id}`,3);
      return s;
    }
    case 'MARKET_SELL_ITEM':{
      if(s.mode==='adventure')return state;
      if(action.vendorId!==getScheduledVendorId(s.world.minute))return state;
      const vendor=vendorById(action.vendorId),item=ITEMS[action.itemId];
      if(!vendor||!item||!vendor.buyItems.includes(action.itemId))return state;
      if(s.protectedItems.includes(item.id)||Object.values(s.equipment).includes(item.id))return state;
      // Keep selected weapon cards functional; never silently sell a prepared weapon.
      if(s.attackDeck.some(id=>ATTACK_CARDS[id]?.requiredItemId===item.id)&&
        (s.warehouse[item.id]??0)+(s.bag[item.id]??0)<=1)return state;
      // The sell list is the backpack: a sale must never consume warehouse stock.
      if((s.bag[item.id]??0)<=0)return state;
      s.bag[item.id]=(s.bag[item.id]??0)-1;
      if(s.bag[item.id]===0)delete s.bag[item.id];
      const gain=marketSellPrice(item.id);
      s.economy.coins+=gain;
      s.economy.blackMarketFavor=Math.min(100,s.economy.blackMarketFavor+1);
      s.lastEvent=`我把「${item.name}」賣給「${vendor.name}」，得到 ${gain} 枚舊幣。`;
      awardExperience(s,`market:sell-item:${vendor.id}:${item.id}`,3);
      return s;
    }
    case 'MARKET_SELL':{
      if(s.mode==='adventure')return state;
      if(action.vendorId!==getScheduledVendorId(s.world.minute))return state;
      const vendor=vendorById(action.vendorId);
      if(!vendor||!vendor.cardIds.includes(action.cardId))return state;
      const card=CARDS[action.cardId],owned=s.ownedCards[action.cardId];
      if(!card||!owned||owned.copies<1)return state;
      const earnings=card.rarity==='normal'?18:card.rarity==='rare'?55:120;
      owned.copies-=1;s.economy.coins+=earnings;
      s.economy.blackMarketFavor=Math.min(100,s.economy.blackMarketFavor+(card.rarity==='normal'?2:5));
      s.lastEvent=`黑市收下了「${card.name}」重複卡，支付 ${earnings} 枚舊幣。`;
      awardExperience(s,`market:sell-card:${vendor.id}:${card.id}`,3);
      return s;
    }
    case 'MARKET_BUY':{
      if(s.mode==='adventure')return state;
      if(action.vendorId!==getScheduledVendorId(s.world.minute))return state;
      const vendor=vendorById(action.vendorId);
      if(!vendor||!vendor.cardIds.includes(action.cardId))return state;
      const card=CARDS[action.cardId];if(!card||!s.ownedCards[action.cardId])return state;
      const price=card.rarity==='normal'?360:card.rarity==='rare'?980:4000;
      if(s.economy.coins<price)return state;
      s.economy.coins-=price;s.economy.marketPurchases+=1;
      s.ownedCards[action.cardId]!.copies+=1;
      s.lastEvent=`我花了 ${price} 枚舊幣取得「${card.name}」重複卡。這筆錢本來可以換很多補給。`;
      awardExperience(s,`market:buy-card:${vendor.id}:${card.id}`,3);
      return s;
    }
  }
}
