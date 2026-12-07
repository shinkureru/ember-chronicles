import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {gameReducer,type GameAction} from '../src/game/engine/resolve';
import {makeInitialState} from '../src/game/state/initial';
import {vendorById} from '../src/game/data/marketVendors';
import {getScheduledVendorId} from '../src/game/data/marketSchedule';
import {getUpgradeRequirement,CARDS} from '../src/game/data/cards';

const fresh=()=>{const s=makeInitialState('journalist');s.onboarding.shelter='warehouse';s.world.minute=8*60;return s};
function act(state:ReturnType<typeof fresh>,action:GameAction){
 const before=structuredClone(state);
 const next=gameReducer(state,action);
 expect(state).toEqual(before);
 return next;
}
describe('v0.8.62 core domain routing and immutable input',()=>{
 it('commits market purchase, stock and wallet atomically; stale vendor and insufficient coins preserve input identity',()=>{
  const state=fresh(),vendor=vendorById(getScheduledVendorId(state.world.minute))!,offer=vendor.sellItems[0]!;
  const action:GameAction={type:'MARKET_BUY_ITEM',vendorId:vendor.id,itemId:offer.id};
  const next=act(state,action);
  expect(next).not.toBe(state);expect(next.economy.coins).toBe(state.economy.coins-offer.price);
  expect(next.bag[offer.id]).toBe((state.bag[offer.id]??0)+1);
  expect(next.economy.marketStock[vendor.id+':'+offer.id]).toBe(1);
  expect(next.economy.marketPurchases).toBe(state.economy.marketPurchases+1);
  expect(act(state,{...action,vendorId:'invalid'})).toBe(state);
  const poor={...state,economy:{...state.economy,coins:0}};
  expect(act(poor,action)).toBe(poor);
 });
 it('preserves inventory, protected-item feedback and health across equipment and consumable actions',()=>{
  const state=fresh();state.player.health=3;state.bag.bandage=1;
  const healed=act(state,{type:'USE_ITEM',itemId:'bandage'});
  expect(healed.player.health).toBe(5);expect(healed.bag.bandage).toBeUndefined();
  expect(act(healed,{type:'USE_ITEM',itemId:'bandage'})).toBe(healed);
  const equipped=act(healed,{type:'EQUIP_ITEM',slot:'mainHand',itemId:'wrench'});
  expect(equipped.equipment.mainHand).toBe('wrench');expect(equipped.protectedItems).toContain('wrench');
  const denied=act(equipped,{type:'DEPOSIT_ITEM',itemId:'wrench'});
  expect(denied).not.toBe(equipped);expect(denied.bag).toEqual(equipped.bag);expect(denied.warehouse).toEqual(equipped.warehouse);
  expect(denied.lastEvent).toContain('卸下');
  const unequipped=act(denied,{type:'UNEQUIP_ITEM',slot:'mainHand'});
  const deposited=act(unequipped,{type:'DEPOSIT_ITEM',itemId:'wrench'});
  expect(deposited.bag.wrench).toBeUndefined();expect(deposited.warehouse.wrench).toBe(1);
 });
 it('keeps growth changes separate from coins and rejects insufficient copies',()=>{
  const state=fresh(),id=state.activeDeck[0]!,card=CARDS[id]!;
  const cost=getUpgradeRequirement(card.rarity,1)!;
  expect(act(state,{type:'UPGRADE_CARD',cardId:id})).toBe(state);
  state.ownedCards[id]!.copies=cost;
  const next=act(state,{type:'UPGRADE_CARD',cardId:id});
  expect(next.ownedCards[id]).toEqual({level:2,copies:0});
  expect(next.economy).toEqual(state.economy);
  expect(act(state,{type:'ALLOCATE_POINT',attribute:'mobility'})).toBe(state);
 });
 it('rejects unknown services and preserves dispatcher mission gates across domains',()=>{
  const state=fresh();
  expect(act(state,{type:'TOWN_SERVICE',serviceId:'missing'})).toBe(state);
  const mission=act(state,{type:'START_ATTEMPT'});
  expect(mission.mode).toBe('adventure');
  expect(act(mission,{type:'TOWN_ACCEPT_QUEST',questId:'missing'})).toBe(mission);
  expect(act(mission,{type:'MARKET_BUY_ITEM',vendorId:getScheduledVendorId(mission.world.minute),itemId:'wrench'})).toBe(mission);
  expect(act(mission,{type:'DEPOSIT_ITEM',itemId:'biscuit'})).toBe(mission);
 });
 it('retains public action type and single dispatcher clone without domain imports back into resolve',()=>{
  const read=(p:string)=>readFileSync(new URL('../src/game/engine/'+p,import.meta.url),'utf8');
  const entry=read('resolve.ts');
  expect(entry).toContain("export type {GameAction} from './actions'");
  expect(entry.match(/structuredClone\(state\)/g)).toHaveLength(1);
  for(const name of ['marketReducer','townReducer','inventoryReducer','growthReducer']){
   const domain=read(name+'.ts');
   expect(domain).not.toMatch(/from ['"]\.\/resolve['"]|structuredClone\(/);
   expect(entry).toContain("from './"+name+"'");
  }
 });
});
